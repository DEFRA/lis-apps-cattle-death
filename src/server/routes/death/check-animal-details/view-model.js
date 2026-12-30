import { formatEarTag } from '@defra/lis-infra-ui-services/nunjucks/filters'
import { breedListText } from '@defra/lis-species-cattle'
import { format, parse } from 'date-fns'

import { copy } from '#server/copy/index.js'
import { DATE_FORMAT } from '#server/common/helpers/calendar-date.js'
import { deathReport } from '#server/journeys/death/report.js'
import { UNREGISTERED } from '#server/journeys/death/is-registered.js'
import { CHECK_PAGE, withReturnToCheck } from '../check-return.js'
import { animalPagePath } from '../paths.js'

/** @import { DraftDeath } from '#server/services/be4fe/animal.js' */

const PAGE_TITLE = copy('LRS-3049') // LRS-3049 Check animal details
const IS_REGISTERED_PAGE = 'is-registered'
const SHOWN_DATE_FORMAT = 'd MMMM yyyy'
const YES_NO_TEXT = {
  yes: copy('LRS-3014'), // LRS-3014 Yes
  no: copy('LRS-3015') // LRS-3015 No
}
const SEX_TEXT = {
  male: copy('LRS-3045'), // LRS-3045 Male
  female: copy('LRS-3046') // LRS-3046 Female
}

/**
 * @param {string} date - D/M/YYYY, as saved
 * @returns {string} e.g. "1 November 2026"
 */
function formatDate(date) {
  return format(parse(date, DATE_FORMAT, new Date()), SHOWN_DATE_FORMAT)
}

/**
 * @param {string} key
 * @param {string} value
 * @param {{ href: string, visuallyHiddenText: string }} change
 * @returns {object} a summary list row with a Change link
 */
function row(key, value, { href, visuallyHiddenText }) {
  return {
    key: { text: key },
    value: { text: value },
    actions: {
      // LRS-3050 Change
      items: [{ href, text: copy('LRS-3050'), visuallyHiddenText }]
    }
  }
}

/**
 * @param {DraftDeath} death - the saved animal
 * @param {(page: string, field: string) => string} changeHref - the Change
 *   link to a field on a page
 * @returns {object[]} every row of the summary list, in the prototype's
 *   order: an unregistered animal's birth details as well
 */
function summaryRows(death, changeHref) {
  const detailsPage = deathReport.nextPage(IS_REGISTERED_PAGE, death)
  const isUnregistered = death.isRegistered === UNREGISTERED
  const detail = (key, value, field, visuallyHiddenText) =>
    row(key, value, {
      href: changeHref(detailsPage, field),
      visuallyHiddenText
    })

  return [
    // LRS-3051 Animal registered on holding
    // LRS-3052 whether the animal is registered on holding
    row(copy('LRS-3051'), YES_NO_TEXT[death.isRegistered], {
      href: changeHref(IS_REGISTERED_PAGE, 'isRegistered'),
      visuallyHiddenText: copy('LRS-3052')
    }),
    // LRS-3024 Animal ear tag number
    // LRS-3053 animal ear tag number
    detail(
      copy('LRS-3024'),
      formatEarTag(death.earTagNumber),
      'earTagNumber',
      copy('LRS-3053')
    ),
    ...(isUnregistered
      ? [
          // LRS-3043 Date of birth
          // LRS-3054 date of birth
          detail(
            copy('LRS-3043'),
            formatDate(death.dateOfBirth),
            'dateOfBirth',
            copy('LRS-3054')
          )
        ]
      : []),
    // LRS-3026 Date of death
    // LRS-3055 date of death
    detail(
      copy('LRS-3026'),
      formatDate(death.dateOfDeath),
      'dateOfDeath',
      copy('LRS-3055')
    ),
    ...(isUnregistered
      ? [
          // LRS-3056 Sex
          // LRS-3057 sex
          detail(
            copy('LRS-3056'),
            SEX_TEXT[death.sex],
            'sex',
            copy('LRS-3057')
          ),
          // LRS-3047 Breed
          // LRS-3058 breed
          detail(
            copy('LRS-3047'),
            breedListText(death.breed),
            'breed',
            copy('LRS-3058')
          )
        ]
      : [])
  ]
}

/**
 * @param {object} options
 * @param {object} options.request
 * @param {DraftDeath} options.death - the saved animal, with every page
 *   answered
 * @returns {object} the check animal details view model
 */
export function buildViewModel({ request, death }) {
  const { cph, submissionId, animalId } = request.params
  const pagePath = (page) => animalPagePath(cph, submissionId, animalId, page)
  // A Change link opens the field it is about
  const changeHref = (page, field) =>
    `${withReturnToCheck(pagePath(page))}#${field}`

  return {
    pageTitle: PAGE_TITLE,
    heading: PAGE_TITLE,
    backLinkHref: pagePath(deathReport.nextPage(IS_REGISTERED_PAGE, death)),
    formAction: pagePath(CHECK_PAGE),
    rows: summaryRows(death, changeHref)
  }
}
