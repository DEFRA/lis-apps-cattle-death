import { messageCode } from '@defra/lis-infra-ui-services/copy'
import { format } from 'date-fns'

import { copy } from '#server/copy/index.js'
import { DATE_FORMAT, toUkDate } from '#server/common/helpers/calendar-date.js'
import { REGISTERED } from '#server/journeys/death/is-registered.js'
import { backLinkPath, keepReturn } from '../check-return.js'
import { echoed } from '../form-limits.js'
import { animalOrNewPath, isRegisteredPath } from '../paths.js'

/** @import { RegisteredAnimalDetailsAnswers } from '#server/journeys/death/registered-animal-details.js' */

const PAGE_TITLE = copy('LRS-3016') // LRS-3016 Animal details
const FIELDS = ['earTagNumber', 'dateOfDeath']
export const REGISTERED_DETAILS_PAGE = 'registered-animal-details'

const MESSAGE_CODES = {
  earTagNumber: {
    required: 'LRS-3017', // LRS-3017 Enter all or part of the animal ear tag number you are reporting
    tooLong: 'LRS-3018', // LRS-3018 Animal ear tag number must be 15 characters or fewer
    notOnHolding: 'LRS-3019', // LRS-3019 This animal does not appear to be registered to your holding. If you...
    alreadyReported: 'LRS-3020' // LRS-3020 This animal ear tag number has already been added to this report
  },
  dateOfDeath: {
    required: 'LRS-3021', // LRS-3021 Enter the date the animal died
    invalid: 'LRS-3022', // LRS-3022 Date of death must be a real date, for example 01/05/2026
    future: 'LRS-3023' // LRS-3023 Date of death needs to be in the past
  }
}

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
