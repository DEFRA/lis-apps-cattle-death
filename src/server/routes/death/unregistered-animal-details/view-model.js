import { messageCode } from '@defra/lis-infra-ui-services/copy'
import { breedListText, breedOptions } from '@defra/lis-species-cattle'
import { format } from 'date-fns'

import { copy } from '#server/copy/index.js'
import { DATE_FORMAT, toUkDate } from '#server/common/helpers/calendar-date.js'
import { UNREGISTERED } from '#server/journeys/death/is-registered.js'
import { backLinkPath, keepReturn } from '../check-return.js'
import { echoed } from '../form-limits.js'
import { animalOrNewPath, isRegisteredPath } from '../paths.js'

/** @import { UnregisteredAnimalDetailsAnswers } from '#server/journeys/death/unregistered-animal-details.js' */

const PAGE_TITLE = copy('LRS-3016') // LRS-3016 Animal details
const FIELDS = ['earTagNumber', 'dateOfBirth', 'dateOfDeath', 'sex', 'breed']
export const UNREGISTERED_DETAILS_PAGE = 'unregistered-animal-details'

const MESSAGE_CODES = {
  earTagNumber: {
    required: 'LRS-3028', // LRS-3028 Enter the animal ear tag number you are reporting
    tooLong: 'LRS-3029', // LRS-3029 Animal ear tag number must be 15 characters or fewer
    notAvailable: 'LRS-3030', // LRS-3030 Enter the animal ear tag number you are reporting
    alreadyReported: 'LRS-3031' // LRS-3031 This animal ear tag number has already been added to this report
  },
  dateOfBirth: {
    required: 'LRS-3032', // LRS-3032 Enter the date the animal was born
    invalid: 'LRS-3033', // LRS-3033 Date of birth must be a real date, for example 01/05/2026
    future: 'LRS-3034' // LRS-3034 Date of birth must be in the past
  },
  dateOfDeath: {
    required: 'LRS-3035', // LRS-3035 Enter the date the animal died
    invalid: 'LRS-3036', // LRS-3036 Date of death must be a real date, for example 01/05/2026
    future: 'LRS-3037', // LRS-3037 Date of death needs to be in the past
    beforeBirth: 'LRS-3038' // LRS-3038 Date of death cannot be before the date of birth
  },
  sex: {
    required: 'LRS-3039' // LRS-3039 Select if the animal is male or female
  },
  breed: {
    required: 'LRS-3040', // LRS-3040 Enter the animal breed or breed code into the text box and select the...
    tooLong: 'LRS-3041', // LRS-3041 Breed must be 50 characters or fewer
    unknown: 'LRS-3042' // LRS-3042 Enter the animal breed or breed code into the text box and select the...
  }
}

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
