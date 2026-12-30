import { messageCode } from '@defra/lis-infra-ui-services/copy'

import { copy } from '#server/copy/index.js'
import { backLinkPath, keepReturn } from '../check-return.js'
import {
  animalPagePath,
  holdingOverviewPath,
  newAnimalPath,
  submissionPath
} from '../paths.js'

/** @import { IsRegisteredAnswers } from '#server/journeys/death/is-registered.js' */

const PAGE_TITLE = copy('LRS-3011') // LRS-3011 Is the animal registered on your holding?
export const IS_REGISTERED_PAGE = 'is-registered'

const MESSAGE_CODES = {
  isRegistered: {
    required: 'LRS-3012' // LRS-3012 Select if the animal is already registered to your holding
  }
}

/**
 * @param {object} answers
 * @returns {Required<IsRegisteredAnswers>} the answer, blank when absent
 */
export function formValuesFrom(answers) {
  return { isRegistered: answers.isRegistered ?? '' }
}

/**
 * @param {object} options
 * @param {object} options.request
 * @param {Required<IsRegisteredAnswers>} options.values
 * @param {{ field: string, code: string }[]} [options.errors]
 * @param {boolean} [options.isFirstAnimal] - whether the page is where the
 *   report starts: a new animal, in a report with none
 * @returns {object} the is the animal registered view model
 */
export function buildViewModel({
  request,
  values,
  errors = [],
  isFirstAnimal = false
}) {
  const { cph, submissionId, animalId } = request.params
  const messages = errors.map(({ field, code }) => ({
    field,
    text: copy(messageCode(MESSAGE_CODES, field, code))
  }))
  const errorList = messages.map(({ field, text }) => ({
    text,
    href: `#${field}`
  }))
  const fieldErrors = Object.fromEntries(
    messages.map(({ field, text }) => [field, { text }])
  )

  return {
    // LRS-3006 Error: {title}
    pageTitle: errors.length
      ? copy('LRS-3006', { title: PAGE_TITLE })
      : PAGE_TITLE,
    heading: PAGE_TITLE,
    // The first animal is where the report starts, from the holding; any
    // other is reached from the list of animals.
    backLinkHref: backLinkPath(
      request,
      isFirstAnimal
        ? holdingOverviewPath(cph)
        : submissionPath(cph, submissionId)
    ),
    formAction: animalId
      ? keepReturn(
          request,
          animalPagePath(cph, submissionId, animalId, IS_REGISTERED_PAGE)
        )
      : newAnimalPath(cph, submissionId, IS_REGISTERED_PAGE),
    values,
    errorList,
    fieldErrors
  }
}
