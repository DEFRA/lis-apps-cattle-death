import { buildViewModel, formValuesFrom } from './view-model.js'

const REPORT_PATH = '/holdings/10/081/1234/cattle/death/7ZK-M3Q-A9D'
const NEW_ANIMAL = { cph: '10/081/1234', submissionId: '7ZK-M3Q-A9D' }
const SAVED_ANIMAL = { ...NEW_ANIMAL, animalId: 'UK123456301550' }
const values = { earTagNumber: 'UK123456301550', dateOfDeath: '1/11/2026' }

describe('registered animal details view model', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date('2026-11-05T10:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('formValuesFrom()', () => {
    test('it keeps its answers and blanks the rest, dropping anything else', () => {
      // Arrange
      const answers = { earTagNumber: 'UK123456301550', sex: 'male' }

      // Act
      const result = formValuesFrom(answers)

      // Assert
      expect(result).toEqual({
        earTagNumber: 'UK123456301550',
        dateOfDeath: ''
      })
    })
  })

  describe('buildViewModel()', () => {
    test('a new animal posts to its own page and goes back to whether it is registered', () => {
      // Arrange
      const request = { params: NEW_ANIMAL, query: {} }

      // Act
      const model = buildViewModel({
        request,
        values,
        earTagItems: ['UK123456301550']
      })

      // Assert
      expect(model).toEqual({
        pageTitle: 'Animal details',
        heading: 'Animal details',
        backLinkHref: `${REPORT_PATH}/animals/is-registered?isRegistered=yes`,
        formAction: `${REPORT_PATH}/animals/registered-animal-details`,
        values,
        earTagItems: ['UK123456301550'],
        maxDateOfDeath: '5/11/2026',
        errorList: [],
        fieldErrors: {}
      })
    })

    test('a saved animal posts to its page and goes back to its is-registered', () => {
      // Arrange
      const request = { params: SAVED_ANIMAL, query: {} }

      // Act
      const model = buildViewModel({ request, values, earTagItems: [] })

      // Assert
      expect(model.formAction).toBe(
        `${REPORT_PATH}/animals/UK123456301550/registered-animal-details`
      )
      expect(model.backLinkHref).toBe(
        `${REPORT_PATH}/animals/UK123456301550/is-registered?isRegistered=yes`
      )
    })

    test('after a Change link it posts still marked and goes back to check animal details', () => {
      // Arrange
      const request = { params: SAVED_ANIMAL, query: { return: 'check' } }

      // Act
      const model = buildViewModel({ request, values, earTagItems: [] })

      // Assert
      expect(model.formAction).toBe(
        `${REPORT_PATH}/animals/UK123456301550/registered-animal-details?return=check`
      )
      expect(model.backLinkHref).toBe(
        `${REPORT_PATH}/animals/UK123456301550/check-animal-details`
      )
    })

    test('the ear tag required message is "Enter all or part of the animal ear tag number you are reporting"', () => {
      // Arrange
      const request = { params: NEW_ANIMAL, query: {} }
      const errors = [{ field: 'earTagNumber', code: 'required' }]

      // Act
      const model = buildViewModel({ request, values, earTagItems: [], errors })

      // Assert
      const text =
        'Enter all or part of the animal ear tag number you are reporting'
      expect(model.errorList).toEqual([{ text, href: '#earTagNumber' }])
      expect(model.fieldErrors.earTagNumber).toEqual({ text })
    })

    test('it words each error in the summary, linked to its field, and on the field', () => {
      // Arrange
      const request = { params: NEW_ANIMAL, query: {} }
      const errors = [
        { field: 'earTagNumber', code: 'required' },
        { field: 'dateOfDeath', code: 'future' }
      ]

      // Act
      const model = buildViewModel({ request, values, earTagItems: [], errors })

      // Assert
      expect(model.pageTitle).toBe('Error: Animal details')
      expect(model.errorList).toEqual([
        {
          text: 'Enter all or part of the animal ear tag number you are reporting',
          href: '#earTagNumber'
        },
        {
          text: 'Date of death needs to be in the past',
          href: '#dateOfDeath'
        }
      ])
      expect(model.fieldErrors).toEqual({
        earTagNumber: {
          text: 'Enter all or part of the animal ear tag number you are reporting'
        },
        dateOfDeath: { text: 'Date of death needs to be in the past' }
      })
    })

    test('it shows again an ear tag number that is too long, but not one far too long to show', () => {
      // Arrange
      const request = { params: NEW_ANIMAL, query: {} }
      const tooLong = '9'.repeat(16)
      const farTooLong = '9'.repeat(257)

      // Act
      const shown = buildViewModel({
        request,
        values: { ...values, earTagNumber: tooLong },
        earTagItems: []
      })
      const notShown = buildViewModel({
        request,
        values: { ...values, earTagNumber: farTooLong },
        earTagItems: []
      })

      // Assert
      expect(shown.values).toEqual({ ...values, earTagNumber: tooLong })
      expect(notShown.values).toEqual({ ...values, earTagNumber: '' })
    })

    test('it shows again an ear tag number of exactly 256 characters', () => {
      // Arrange
      const request = { params: NEW_ANIMAL, query: {} }
      const longest = '9'.repeat(256)

      // Act
      const shown = buildViewModel({
        request,
        values: { ...values, earTagNumber: longest },
        earTagItems: []
      })

      // Assert
      expect(shown.values).toEqual({ ...values, earTagNumber: longest })
    })

    test.each([
      [
        'earTagNumber',
        'required',
        'Enter all or part of the animal ear tag number you are reporting'
      ],
      [
        'earTagNumber',
        'tooLong',
        'Animal ear tag number must be 15 characters or fewer'
      ],
      [
        'earTagNumber',
        'notOnHolding',
        'This animal does not appear to be registered to your holding. If you believe this is incorrect, contact BCMS'
      ],
      [
        'earTagNumber',
        'alreadyReported',
        'This animal ear tag number has already been added to this report'
      ],
      ['dateOfDeath', 'required', 'Enter the date the animal died'],
      [
        'dateOfDeath',
        'invalid',
        'Date of death must be a real date, for example 01/05/2026'
      ],
      ['dateOfDeath', 'future', 'Date of death needs to be in the past']
    ])('it words %s %s', (field, code, expected) => {
      // Arrange
      const request = { params: NEW_ANIMAL, query: {} }
      const errors = [{ field, code }]

      // Act
      const model = buildViewModel({ request, values, earTagItems: [], errors })

      // Assert
      expect(model.errorList.map(({ text }) => text)).toEqual([expected])
      expect(model.fieldErrors).toEqual({ [field]: { text: expected } })
    })

    test.each([
      [
        'an unknown code',
        { field: 'earTagNumber', code: 'notAvailable' },
        'cattle.death.error.registeredEarTagNumber.notAvailable'
      ],
      [
        'an unknown field',
        { field: 'dam', code: 'required' },
        'cattle.death.error.dam.required'
      ],
      [
        'an inherited property name',
        { field: 'dateOfDeath', code: 'toString' },
        'cattle.death.error.dateOfDeath.toString'
      ]
    ])('it throws for %s', (_description, unworded, key) => {
      // Arrange
      const request = { params: NEW_ANIMAL, query: {} }
      let error

      // Act
      try {
        buildViewModel({ request, values, earTagItems: [], errors: [unworded] })
      } catch (e) {
        error = e
      }

      // Assert
      expect(error).toBeInstanceOf(Error)
      expect(error.message).toBe(`No copy for ${key}`)
    })
  })
})
