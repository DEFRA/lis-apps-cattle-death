import { errorMessages } from '@defra/lis-infra-ui-services/copy'
import { format } from 'date-fns'

import { copy } from '#server/copy/index.js'
import { DATE_FORMAT, toUkDate } from '#server/common/helpers/calendar-date.js'
import { REGISTERED } from '#server/journeys/death/is-registered.js'
import { backLinkPath, keepReturn } from '../check-return.js'
import { echoed } from '../form-limits.js'
import { animalOrNewPath, isRegisteredPath } from '../paths.js'

/** @import { RegisteredAnimalDetailsAnswers } from '#server/journeys/death/registered-animal-details.js' */

const PAGE_TITLE = copy('cattle.death.title.registeredAnimal')
const FIELDS = ['earTagNumber', 'dateOfDeath']
export const REGISTERED_DETAILS_PAGE = 'registered-animal-details'

/**
 * @param {object} answers
 * @returns {Required<RegisteredAnimalDetailsAnswers>} each field's answer,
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
 * @param {Required<RegisteredAnimalDetailsAnswers>} options.values
 * @param {string[]} options.earTagItems - the ear tags of the holding's
 *   living cattle not already in the report
 * @param {{ field: string, code: string }[]} [options.errors]
 * @returns {object} the registered animal details view model
 */
export function buildViewModel({ request, values, earTagItems, errors = [] }) {
  const { errorList, fieldErrors } = errorMessages(
    copy,
    'cattle.death.error',
    errors,
    { fields: { earTagNumber: 'registeredEarTagNumber' } }
  )

  return {
    pageTitle: errors.length
      ? copy('cattle.death.title.errorPrefix', { title: PAGE_TITLE })
      : PAGE_TITLE,
    heading: PAGE_TITLE,
    backLinkHref: backLinkPath(
      request,
      isRegisteredPath(request.params, REGISTERED)
    ),
    formAction: keepReturn(
      request,
      animalOrNewPath(request.params, REGISTERED_DETAILS_PAGE)
    ),
    values: { ...values, earTagNumber: echoed(values.earTagNumber) },
    earTagItems,
    maxDateOfDeath: format(toUkDate(new Date()), DATE_FORMAT),
    errorList,
    fieldErrors
  }
}
