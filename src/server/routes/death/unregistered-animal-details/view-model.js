import { errorMessages } from '@defra/lis-infra-ui-services/copy'
import { breedListText, breedOptions } from '@defra/lis-species-cattle'
import { format } from 'date-fns'

import { copy } from '#server/copy/index.js'
import { DATE_FORMAT, toUkDate } from '#server/common/helpers/calendar-date.js'
import { UNREGISTERED } from '#server/journeys/death/is-registered.js'
import { backLinkPath, keepReturn } from '../check-return.js'
import { echoed } from '../form-limits.js'
import { animalOrNewPath, isRegisteredPath } from '../paths.js'

/** @import { UnregisteredAnimalDetailsAnswers } from '#server/journeys/death/unregistered-animal-details.js' */

const PAGE_TITLE = copy('cattle.death.title.unregisteredAnimal')
const FIELDS = ['earTagNumber', 'dateOfBirth', 'dateOfDeath', 'sex', 'breed']
export const UNREGISTERED_DETAILS_PAGE = 'unregistered-animal-details'

/**
 * @param {object} answers
 * @returns {Required<UnregisteredAnimalDetailsAnswers>} each field's answer,
 *   blank when absent
 */
export function formValuesFrom(answers) {
  return /** @type {any} */ (
    Object.fromEntries(FIELDS.map((field) => [field, answers[field] ?? '']))
  )
}

/**
 * @param {object} options
 * @param {object} options.request
 * @param {Required<UnregisteredAnimalDetailsAnswers>} options.values
 * @param {string[]} options.earTagItems - the ear tags the animal can be
 *   given: the holding's unused ones, and the one it already has
 * @param {{ field: string, code: string }[]} [options.errors]
 * @returns {object} the unregistered animal details view model
 */
export function buildViewModel({ request, values, earTagItems, errors = [] }) {
  const { errorList, fieldErrors } = errorMessages(
    copy,
    'cattle.death.error',
    errors,
    { fields: { earTagNumber: 'unregisteredEarTagNumber' } }
  )

  return {
    pageTitle: errors.length
      ? copy('cattle.death.title.errorPrefix', { title: PAGE_TITLE })
      : PAGE_TITLE,
    heading: PAGE_TITLE,
    backLinkHref: backLinkPath(
      request,
      isRegisteredPath(request.params, UNREGISTERED)
    ),
    formAction: keepReturn(
      request,
      animalOrNewPath(request.params, UNREGISTERED_DETAILS_PAGE)
    ),
    values: {
      ...values,
      earTagNumber: echoed(values.earTagNumber),
      breed: breedListText(echoed(values.breed))
    },
    earTagItems,
    // The breed list as text, so that a breed typed some other way reaches
    // the server as typed
    breedItems: breedOptions.map(({ text }) => text),
    maxDate: format(toUkDate(new Date()), DATE_FORMAT),
    errorList,
    fieldErrors
  }
}
