import { buildViewModel } from './view-model.js'

const request = { params: { cph: '10/081/1234' } }
const draft = {
  submissionId: '7ZK-M3Q-A9D',
  createdDate: '2026-11-13T10:00:00Z',
  animalCount: 1
}
const noneChosen = [{ field: 'startOrContinue', code: 'required' }]

describe('buildViewModel()', () => {
  test('it titles and heads the page Start or continue death report', () => {
    // Act
    const result = buildViewModel({ request, draft })

    // Assert
    expect(result.pageTitle).toBe('Start or continue death report')
    expect(result.heading).toBe('Start or continue death report')
  })

  test('it words the notice and the options, with none chosen and no errors', () => {
    // Act
    const result = buildViewModel({ request, draft })

    // Assert
    expect(result).toMatchObject({
      notice:
        'If you start a new death report, your previous draft will be deleted.',
      startNewLabel: 'Start new death report',
      continueLabel: 'Continue draft death report',
      values: { startOrContinue: '' },
      errorList: [],
      fieldErrors: {}
    })
  })

  test('it puts Error: before the title when there are errors', () => {
    // Act
    const result = buildViewModel({ request, draft, errors: noneChosen })

    // Assert
    expect(result.pageTitle).toBe('Error: Start or continue death report')
    expect(result.heading).toBe('Start or continue death report')
  })

  test.each([
    ['2026-06-30T23:30:00Z', 'Date started: 1 Jul 2026'],
    ['2026-11-13T10:00:00Z', 'Date started: 13 Nov 2026']
  ])(
    'it shows the date the draft was started (%s) on the UK clock as d MMM yyyy',
    (createdDate, expected) => {
      // Act
      const result = buildViewModel({
        request,
        draft: { ...draft, createdDate }
      })

      // Assert
      expect(result.dateStartedHint).toBe(expected)
    }
  )

  test('its Back link is the holding overview', () => {
    // Act
    const result = buildViewModel({ request, draft })

    // Assert
    expect(result.backLinkHref).toBe('/holdings/10/081/1234')
  })

  test('its form posts to the entry address', () => {
    // Act
    const result = buildViewModel({ request, draft })

    // Assert
    expect(result.formAction).toBe('/holdings/10/081/1234/cattle/death')
  })

  test('it links the error to the first radio', () => {
    // Arrange
    const text =
      'Select if you want to start a new death report or continue your draft death report'

    // Act
    const result = buildViewModel({ request, draft, errors: noneChosen })

    // Assert
    expect(result.errorList).toEqual([{ text, href: '#startOrContinue' }])
    expect(result.fieldErrors).toEqual({ startOrContinue: { text } })
  })

  test.each([
    [
      'startOrContinue',
      'required',
      'Select if you want to start a new death report or continue your draft death report'
    ]
  ])('it words %s %s', (field, code, expected) => {
    // Arrange
    const errors = [{ field, code }]

    // Act
    const model = buildViewModel({ request, draft, errors })

    // Assert
    expect(model.errorList.map(({ text }) => text)).toEqual([expected])
    expect(model.fieldErrors).toEqual({ [field]: { text: expected } })
  })

  test.each([
    ['an unknown field', { field: 'damType', code: 'required' }],
    ['an unknown code', { field: 'startOrContinue', code: 'unknown' }],
    [
      'an inherited property name',
      { field: 'startOrContinue', code: 'toString' }
    ]
  ])('it throws for %s', (_description, unworded) => {
    // Arrange
    let error

    // Act
    try {
      buildViewModel({ request, draft, errors: [unworded] })
    } catch (e) {
      error = e
    }

    // Assert
    expect(error).toBeInstanceOf(Error)
    expect(error.message).toBe(
      `No copy for cattle.death.error.${unworded.field}.${unworded.code}`
    )
  })
})
