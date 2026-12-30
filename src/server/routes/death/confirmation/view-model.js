import { copy } from '#server/copy/index.js'
import { holdingHomePath } from '../paths.js'

export const CONFIRMATION_PAGE = 'confirmation'

/**
 * @param {object} options
 * @param {object} options.request
 * @param {number} options.animalCount - how many animals the report sent
 * @returns {object} the death report sent view model
 */
export function buildViewModel({ request, animalCount }) {
  // LRS-3075 {count, plural, one {{count} death reported} other {{count} deaths reported}}
  const title = copy('LRS-3075', { count: animalCount })

  return {
    pageTitle: title,
    heading: title,
    // LRS-3076 {count, plural, one {We have received your death report.} other {We...
    received: copy('LRS-3076', { count: animalCount }),
    // LRS-3077 {count, plural, one {You will receive an email once your report has been...
    reviewed: copy('LRS-3077', { count: animalCount }),
    homeHref: holdingHomePath(request.params.cph)
  }
}
