import * as submissionClient from '#server/services/be4fe/submission.js'
import {
  startReportController,
  startReportSubmitController
} from './controller.js'

vi.mock('#server/services/be4fe/submission.js')

const CPH = '10/081/1234'
const TEMPLATE = 'death/start/index'
const DEATH = '/holdings/10/081/1234/cattle/death'
const NEW_ANIMAL = `${DEATH}/8AL-N4R-B2E/animals/is-registered`
const draft = {
  submissionId: '7ZK-M3Q-A9D',
  createdDate: '2026-11-13T10:00:00Z',
  animalCount: 1
}

const mocks = {
  getDraftReport: vi.mocked(submissionClient.getDraftReport),
  startNewReport: vi.mocked(submissionClient.startNewReport)
}

/**
 * @returns {{ h: object, response: object }} a response toolkit whose view
 *   responses record the status code set on them
 */
function toolkit() {
  const response = { code: vi.fn() }
  response.code.mockReturnValue(response)
  const h = {
    view: vi.fn().mockReturnValue(response),
    redirect: vi.fn().mockReturnValue('redirected')
  }
  return { h, response }
}

/**
 * @param {string} startOrContinue - the option chosen
 * @returns {object} a post of the page's form
 */
function post(startOrContinue) {
  return { params: { cph: CPH }, payload: { startOrContinue } }
}

describe('start or continue controllers', () => {
  beforeEach(() => {
    mocks.startNewReport.mockResolvedValue({
      submissionId: '8AL-N4R-B2E'
    })
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  describe('GET', () => {
    const request = { params: { cph: CPH } }

    test('it shows the page for a draft with an animal', async () => {
      // Arrange
      const { h, response } = toolkit()
      mocks.getDraftReport.mockResolvedValueOnce(draft)

      // Act
      const result = await startReportController.handler(request, h)

      // Assert
      expect(mocks.getDraftReport).toHaveBeenCalledWith({ cph: CPH })
      expect(h.view).toHaveBeenCalledWith(
        TEMPLATE,
        expect.objectContaining({
          pageTitle: 'Start or continue death report',
          dateStartedHint: 'Date started: 13 Nov 2026',
          values: { startOrContinue: '' },
          errorList: []
        })
      )
      expect(result).toBe(response)
      expect(mocks.startNewReport).not.toHaveBeenCalled()
    })

    test.each([
      [
        'it replaces a draft with no animal and redirects',
        { ...draft, animalCount: 0 }
      ],
      ['it starts a draft when there is none and redirects', null]
    ])(
      '%s to whether a new animal is registered',
      async (_description, found) => {
        // Arrange
        const { h } = toolkit()
        mocks.getDraftReport.mockResolvedValueOnce(found)

        // Act
        const result = await startReportController.handler(request, h)

        // Assert
        expect(mocks.startNewReport).toHaveBeenCalledWith({ cph: CPH })
        expect(h.redirect).toHaveBeenCalledWith(NEW_ANIMAL)
        expect(h.view).not.toHaveBeenCalled()
        expect(result).toBe('redirected')
      }
    )

    test('it rethrows a BE4FE failure', async () => {
      // Arrange
      const { h } = toolkit()
      const failure = new Error('503 - Service unavailable')
      mocks.getDraftReport.mockRejectedValueOnce(failure)

      // Act
      let error
      try {
        await startReportController.handler(request, h)
      } catch (e) {
        error = e
      }

      // Assert
      expect(error).toBe(failure)
      expect(mocks.startNewReport).not.toHaveBeenCalled()
      expect(h.redirect).not.toHaveBeenCalled()
    })
  })

  describe('POST', () => {
    test('it replaces the draft and redirects to whether a new animal is registered for Start new, without reading the draft', async () => {
      // Arrange
      const { h } = toolkit()

      // Act
      const result = await startReportSubmitController.handler(post('new'), h)

      // Assert
      expect(mocks.startNewReport).toHaveBeenCalledWith({ cph: CPH })
      expect(mocks.getDraftReport).not.toHaveBeenCalled()
      expect(h.redirect).toHaveBeenCalledWith(NEW_ANIMAL)
      expect(result).toBe('redirected')
    })

    test('it redirects to the progress tracker for Continue draft', async () => {
      // Arrange
      const { h } = toolkit()
      mocks.getDraftReport.mockResolvedValueOnce(draft)

      // Act
      const result = await startReportSubmitController.handler(
        post('continue'),
        h
      )

      // Assert
      expect(h.redirect).toHaveBeenCalledWith(`${DEATH}/7ZK-M3Q-A9D`)
      expect(result).toBe('redirected')
      expect(mocks.startNewReport).not.toHaveBeenCalled()
    })

    test.each([
      ['it shows the page again with the error and a 400', 'nothing', ''],
      ['it treats an unknown value as nothing chosen', 'maybe', 'maybe']
    ])('%s when %s is chosen', async (_description, _choice, value) => {
      // Arrange
      const { h, response } = toolkit()
      mocks.getDraftReport.mockResolvedValueOnce(draft)

      // Act
      const result = await startReportSubmitController.handler(post(value), h)

      // Assert
      expect(h.view).toHaveBeenCalledWith(
        TEMPLATE,
        expect.objectContaining({
          pageTitle: 'Error: Start or continue death report',
          values: { startOrContinue: '' },
          errorList: [
            {
              text: 'Select if you want to start a new death report or continue your draft death report',
              href: '#startOrContinue'
            }
          ]
        })
      )
      expect(response.code).toHaveBeenCalledWith(400)
      expect(result).toBe(response)
      expect(mocks.startNewReport).not.toHaveBeenCalled()
    })

    test.each([
      ['before Continue draft', 'continue', null],
      ['and nothing is chosen', '', null],
      [
        'to one with no animal before Continue draft',
        'continue',
        { ...draft, animalCount: 0 }
      ]
    ])(
      'it starts a new report when the draft has gone %s',
      async (_description, value, found) => {
        // Arrange
        const { h } = toolkit()
        mocks.getDraftReport.mockResolvedValueOnce(found)

        // Act
        const result = await startReportSubmitController.handler(post(value), h)

        // Assert
        expect(mocks.startNewReport).toHaveBeenCalledWith({ cph: CPH })
        expect(h.redirect).toHaveBeenCalledWith(NEW_ANIMAL)
        expect(h.view).not.toHaveBeenCalled()
        expect(result).toBe('redirected')
      }
    )

    test.each([
      ['a conflict', '409 - Conflict'],
      ['an outage', '503 - Service unavailable']
    ])('it rethrows a BE4FE failure: %s', async (_description, message) => {
      // Arrange
      const { h } = toolkit()
      const failure = new Error(message)
      mocks.startNewReport.mockReset()
      mocks.startNewReport.mockRejectedValueOnce(failure)

      // Act
      let error
      try {
        await startReportSubmitController.handler(post('new'), h)
      } catch (e) {
        error = e
      }

      // Assert
      expect(error).toBe(failure)
      expect(h.redirect).not.toHaveBeenCalled()
    })
  })
})
