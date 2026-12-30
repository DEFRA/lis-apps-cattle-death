import { messageCode } from '@defra/lis-infra-ui-services/copy'
import { formatEarTag } from '@defra/lis-infra-ui-services/nunjucks/filters'

import { copy } from '#server/copy/index.js'
import { CHECK_PAGE } from '../check-return.js'
import { animalPagePath, newAnimalPath, submissionPath } from '../paths.js'
import { MAX_ANIMALS } from './limits.js'

const PAGE_TITLE = copy('LRS-3059') // LRS-3059 Report cattle deaths

const MESSAGE_CODES = {
  addAnother: {
    required: 'LRS-3060', // LRS-3060 Select yes to report more deaths, or no to continue
    noAnimals: 'LRS-3061', // LRS-3061 Add at least one animal before continuing
    tooMany: 'LRS-3062' // LRS-3062 You can add up to {max} animals to one report. Select no to continue
  },
  animals: {
    incomplete: 'LRS-3063' // LRS-3063 Complete all required animal details before continuing
  }
}

/**
 * @typedef {object} ListedAnimal
 * @property {string} animalId
 * @property {string} earTagNumber - as saved
 * @property {boolean} isReady - whether it is ready to send
 */

/**
 * @param {object} options
 * @param {object} options.request
 * @param {ListedAnimal[]} options.animals - in the order they were last saved
 * @param {string} [options.addAnother]
 * @param {{ field: string, code: string }[]} [options.errors]
 * @returns {object} the tag list view model
 */
export function buildViewModel({
  request,
  animals,
  addAnother = '',
  errors = []
}) {
  const { cph, submissionId } = request.params
  const items = animals.map(({ animalId, earTagNumber, isReady }) => ({
    id: `animal-${animalId}`,
    earTagNumber: formatEarTag(earTagNumber),
    // As designed, every animal opens its check animal details, which goes on
    // to the first page left to answer
    href: animalPagePath(cph, submissionId, animalId, CHECK_PAGE),
    isReady
  }))
  const firstNotReady = items.find((item) => !item.isReady)
  const messages = errors.map(({ field, code }) => ({
    field,
    text: copy(messageCode(MESSAGE_CODES, field, code), { max: MAX_ANIMALS })
  }))
  // The incomplete error is about an animal, not a field on this page, so it
  // links to the row link of the first animal to complete.
  const hrefOf = (field) =>
    field === 'animals' ? `#${firstNotReady.id}` : `#${field}`

  return {
    // LRS-3006 Error: {title}
    pageTitle: errors.length
      ? copy('LRS-3006', { title: PAGE_TITLE })
      : PAGE_TITLE,
    heading: PAGE_TITLE,
    // With no animals, back to where the first is added.
    backLinkHref:
      items.at(-1)?.href ?? newAnimalPath(cph, submissionId, 'is-registered'),
    formAction: submissionPath(cph, submissionId),
    animals: items,
    values: { addAnother },
    errorList: messages.map(({ field, text }) => ({
      text,
      href: hrefOf(field)
    })),
    fieldErrors: Object.fromEntries(
      messages.map(({ field, text }) => [field, { text }])
    )
  }
}
