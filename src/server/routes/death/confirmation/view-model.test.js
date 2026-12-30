import { buildViewModel } from './view-model.js'

const request = { params: { cph: '10/081/1234', submissionId: '7ZK-M3Q-A9D' } }

describe('death report sent view model', () => {
  test.each([
    [
      1,
      '1 death reported',
      'We have received your death report. You will also receive a confirmation email.',
      'You will receive an email once your report has been reviewed if it is successful or we require further information.'
    ],
    [
      2,
      '2 deaths reported',
      'We have received your death reports. You will also receive a confirmation email.',
      'You will receive an email once your reports have been reviewed if it is successful or we require further information.'
    ]
  ])(
    'it confirms %i animals as %j',
    (animalCount, title, received, reviewed) => {
      // Arrange
      // Act
      const model = buildViewModel({ request, animalCount })

      // Assert
      expect(model).toEqual({
        pageTitle: title,
        heading: title,
        received,
        reviewed,
        homeHref: '/holdings/10/081/1234/cattle'
      })
    }
  )
})
