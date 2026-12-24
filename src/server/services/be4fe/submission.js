/*
 * A holding's death report (its "submission"), as the cattle-death BE4FE
 * holds it.
 */
import { submissions } from '#server/services/be4fe/client.js'

/** @import Boom from '@hapi/boom' */
/** @import { ReportKey } from './client.js' */

export { SUBMITTED_STATUS } from '@defra/lis-hubs-infra-core'

/**
 * @param {{ cph: string }} holding
 * @returns {Promise<{ submissionId: string, createdDate: string, animalCount: number } | null>}
 *   the report the user has not sent, or null when there is none
 */
export async function getDraftReport({ cph }) {
  const draft = await submissions.getDraft({ cph })

  if (!draft) {
    return null
  }

  return {
    submissionId: draft.submissionId,
    createdDate: draft.createdDate,
    animalCount: draft.animals.length
  }
}

/**
 * Starts an empty report, deleting the one the user has not sent.
 * @param {{ cph: string }} holding
 * @returns {Promise<{ submissionId: string }>} the new report
 */
export async function startNewReport({ cph }) {
  const { submissionId } = await submissions.replaceDraft({ cph })

  return { submissionId }
}

/**
 * @param {ReportKey} key
 * @returns {Promise<{ submissionId: string, status: string, animals: { animalId: string, earTagNumber: string }[] }>}
 *   the report and its animals, in the order they were last saved; an
 *   animal's ear tag number is its id
 * @throws {Boom.Boom} not found, for a report the BE4FE does not hold under
 *   the holding
 */
export async function getSubmission({ cph, submissionId }) {
  const submission = await submissions.getSubmission({ cph, submissionId })

  return {
    submissionId: submission.submissionId,
    status: submission.status,
    animals: submission.animals.map(({ animalId }) => ({
      animalId,
      earTagNumber: animalId
    }))
  }
}

/**
 * Sends the report: the BE4FE keeps it unsent if it cannot.
 * @param {ReportKey} key
 * @returns {Promise<void>}
 * @throws {Boom.Boom} not found, for a report the BE4FE does not hold under
 *   the holding
 */
export async function submitReport({ cph, submissionId }) {
  await submissions.submit({ cph, submissionId })
}
