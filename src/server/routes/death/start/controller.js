import { statusCodes } from '@defra/lis-infra-ui-services/status-codes'

import * as submissionClient from '#server/services/be4fe/submission.js'
import { newAnimalPath, submissionPath } from '../paths.js'
import { holdingOf } from '../report-key.js'
import { CONTINUE_DRAFT, START_NEW, buildViewModel } from './view-model.js'

/** @import { Request, ResponseObject, ResponseToolkit } from '@hapi/hapi' */

const TEMPLATE = 'death/start/index'
const FIRST_PAGE = 'is-registered'

/**
 * Replaces any draft the user has on the holding with an empty one.
 * @param {Request} request - the Hapi request
 * @param {ResponseToolkit} h - the Hapi response toolkit
 * @returns {Promise<ResponseObject>} a redirect to whether its first animal
 *   is registered
 */
async function startNew(request, h) {
  const { cph } = request.params
  const { submissionId } = await submissionClient.startNewReport(
    holdingOf(request)
  )

  return h.redirect(newAnimalPath(cph, submissionId, FIRST_PAGE))
}

/**
 * @param {{ animalCount: number } | null} draft
 * @returns {boolean} whether there is anything saved to continue
 */
function hasSavedAnimal(draft) {
  return draft !== null && draft.animalCount > 0
}

export const startReportController = {
  /**
   * Handles the request and returns the response.
   *
   * @param {Request} request - the Hapi request
   * @param {ResponseToolkit} h - the Hapi response toolkit
   * @returns {Promise<ResponseObject>} the response
   */
  async handler(request, h) {
    const draft = await submissionClient.getDraftReport(holdingOf(request))

    if (!hasSavedAnimal(draft)) {
      return startNew(request, h)
    }

    return h.view(TEMPLATE, buildViewModel({ request, draft }))
  }
}

export const startReportSubmitController = {
  /**
   * Handles the request and returns the response.
   *
   * @param {Request} request - the Hapi request
   * @param {ResponseToolkit} h - the Hapi response toolkit
   * @returns {Promise<ResponseObject>} the response
   */
  async handler(request, h) {
    const { cph } = request.params
    const { startOrContinue } = request.payload

    if (startOrContinue === START_NEW) {
      return startNew(request, h)
    }

    const draft = await submissionClient.getDraftReport(holdingOf(request))

    // Sent or replaced, in another tab say, since the page was shown
    if (!hasSavedAnimal(draft)) {
      return startNew(request, h)
    }

    if (startOrContinue === CONTINUE_DRAFT) {
      return h.redirect(submissionPath(cph, draft.submissionId))
    }

    return h
      .view(
        TEMPLATE,
        buildViewModel({
          request,
          draft,
          errors: [{ field: 'startOrContinue', code: 'required' }]
        })
      )
      .code(statusCodes.badRequest)
  }
}
