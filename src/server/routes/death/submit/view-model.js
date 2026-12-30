import { copy } from '#server/copy/index.js'
import { submissionPagePath, submissionPath } from '../paths.js'

const PAGE_TITLE = copy('LRS-3072') // LRS-3072 Now send your cattle death report
export const SUBMIT_PAGE = 'submit'

/**
 * @param {object} options
 * @param {object} options.request
 * @returns {object} the send death report view model
 */
export function buildViewModel({ request }) {
  const { cph, submissionId } = request.params

  return {
    pageTitle: PAGE_TITLE,
    heading: PAGE_TITLE,
    backLinkHref: submissionPath(cph, submissionId),
    formAction: submissionPagePath(cph, submissionId, SUBMIT_PAGE)
  }
}
