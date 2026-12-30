import { messageCode } from '@defra/lis-infra-ui-services/copy'
import { format } from 'date-fns'

import { copy } from '#server/copy/index.js'
import { toUkDate } from '#server/common/helpers/calendar-date.js'
import { holdingOverviewPath, deathPath } from '../paths.js'

const PAGE_TITLE = copy('LRS-3001') // LRS-3001 Start or continue death report

export const START_NEW = 'new'
export const CONTINUE_DRAFT = 'continue'

const MESSAGE_CODES = {
  startOrContinue: {
    required: 'LRS-3007' // LRS-3007 Select if you want to start a new death report or continue your draft...
  }
}

/**
 * @param {object} options
 * @param {object} options.request
 * @param {{ createdDate: string }} options.draft - the draft to continue
 * @param {string} [options.startOrContinue] - the option chosen
 * @param {{ field: string, code: string }[]} [options.errors]
 * @returns {object} the start or continue view model
 */
export function buildViewModel({
  request,
  draft,
  startOrContinue = '',
  errors = []
}) {
  const { cph } = request.params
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
  const dateStarted = format(
    toUkDate(new Date(draft.createdDate)),
    'd MMM yyyy'
  )

  return {
    // LRS-3006 Error: {title}
    pageTitle: errors.length
      ? copy('LRS-3006', { title: PAGE_TITLE })
      : PAGE_TITLE,
    heading: PAGE_TITLE,
    // LRS-3002 If you start a new death report, your previous draft will be deleted.
    notice: copy('LRS-3002'),
    // LRS-3003 Start new death report
    startNewLabel: copy('LRS-3003'),
    // LRS-3004 Continue draft death report
    continueLabel: copy('LRS-3004'),
    // LRS-3005 Date started: {date}
    dateStartedHint: copy('LRS-3005', { date: dateStarted }),
    backLinkHref: holdingOverviewPath(cph),
    formAction: deathPath(cph),
    values: { startOrContinue },
    errorList,
    fieldErrors
  }
}
