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
  const title = copy('cattle.death.title.confirmation', { count: animalCount })

  return {
    pageTitle: title,
    heading: title,
    received: copy('cattle.death.body.confirmationReceived', {
      count: animalCount
    }),
    reviewed: copy('cattle.death.body.confirmationReviewed', {
      count: animalCount
    }),
    homeHref: holdingHomePath(request.params.cph)
  }
}
