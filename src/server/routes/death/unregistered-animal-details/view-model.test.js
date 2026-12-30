import { breedOptions } from '@defra/lis-species-cattle'
import { buildViewModel, formValuesFrom } from './view-model.js'

const REPORT_PATH = '/holdings/10/081/1234/cattle/death/7ZK-M3Q-A9D'
const NEW_ANIMAL = { cph: '10/081/1234', submissionId: '7ZK-M3Q-A9D' }
const SAVED_ANIMAL = { ...NEW_ANIMAL, animalId: 'UK123456401560' }
const BREED =
  'Enter the animal breed or breed code into the text box and select the correct one from the suggested options'
const values = {
  earTagNumber: 'UK123456401560',
  dateOfBirth: '1/11/2026',
  dateOfDeath: '3/11/2026',
  sex: 'female',
  breed: 'AA'
}

describe('unregistered animal details view model', () => {
  beforeEach(() => {
    vi.setSystemTime(new Date('2026-11-05T10:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('formValuesFrom()', () => {
    test('it keeps its answers and blanks the rest, dropping anything else', () => {
      // Arrange
      const answers = { earTagNumber: 'UK123456401560', isRegistered: 'no' }

      // Act
      const result = formValuesFrom(answers)

      // Assert
      expect(result).toEqual({
        earTagNumber: 'UK123456401560',
        dateOfBirth: '',
        dateOfDeath: '',
        sex: '',
        breed: ''
      })
    })
  })

  describe('buildViewModel()', () => {
    test('a new animal posts to its own page and goes back to whether it is registered', () => {
      // Arrange
      const request = { params: NEW_ANIMAL, query: {} }

      // Act
      const model = buildViewModel({ request, values, earTagItems: ['UK1'] })

      // Assert
      expect(model).toEqual({
        pageTitle: 'Animal details',
        heading: 'Animal details',
        backLinkHref: `${REPORT_PATH}/animals/is-registered?isRegistered=no`,
        formAction: `${REPORT_PATH}/animals/unregistered-animal-details`,
        values: { ...values, breed: 'Aberdeen Angus (AA)' },
        earTagItems: ['UK1'],
        breedItems: breedOptions.map(({ text }) => text),
        maxDate: '5/11/2026',
        errorList: [],
        fieldErrors: {}
      })
    })

    test('after a Change link a saved animal posts still marked and goes back to check animal details', () => {
      // Arrange
      const request = { params: SAVED_ANIMAL, query: { return: 'check' } }

      // Act
      const model = buildViewModel({ request, values, earTagItems: [] })

      // Assert
      expect(model.formAction).toBe(
        `${REPORT_PATH}/animals/UK123456401560/unregistered-animal-details?return=check`
      )
      expect(model.backLinkHref).toBe(
        `${REPORT_PATH}/animals/UK123456401560/check-animal-details`
      )
    })

    test('the ear tag required message is "Enter the animal ear tag number you are reporting"', () => {
      // Arrange
      const request = { params: NEW_ANIMAL, query: {} }
      const errors = [{ field: 'earTagNumber', code: 'required' }]

      // Act
      const model = buildViewModel({ request, values, earTagItems: [], errors })

      // Assert
      const text = 'Enter the animal ear tag number you are reporting'
      expect(model.errorList).toEqual([{ text, href: '#earTagNumber' }])
      expect(model.fieldErrors.earTagNumber).toEqual({ text })
    })

    test('it words each error in the summary, linked to its field, and on the field', () => {
      // Arrange
      const request = { params: NEW_ANIMAL, query: {} }
      const errors = [{ field: 'sex', code: 'required' }]

      // Act
      const model = buildViewModel({ request, values, earTagItems: [], errors })

      // Assert
      expect(model.pageTitle).toBe('Error: Animal details')
      expect(model.errorList).toEqual([
        { text: 'Select if the animal is male or female', href: '#sex' }
      ])
      expect(model.fieldErrors).toEqual({
        sex: { text: 'Select if the animal is male or female' }
      })
    })

    test('it shows a breed that is not a code as it was typed', () => {
      // Arrange
      const request = { params: NEW_ANIMAL, query: {} }

      // Act
      const model = buildViewModel({
        request,
        values: { ...values, breed: 'Not a breed' },
        earTagItems: []
      })

      // Assert
      expect(model.values.breed).toBe('Not a breed')
    })

    test('it shows again an ear tag number or breed that is too long, but not one far too long to show', () => {
      // Arrange
      const request = { params: NEW_ANIMAL, query: {} }
      const tooLong = {
        ...values,
        earTagNumber: '9'.repeat(16),
        breed: 'b'.repeat(51)
      }
      const farTooLong = {
        ...values,
        earTagNumber: '9'.repeat(257),
        breed: 'b'.repeat(257)
      }

      // Act
      const shown = buildViewModel({
        request,
        values: tooLong,
        earTagItems: []
      })
      const notShown = buildViewModel({
        request,
        values: farTooLong,
        earTagItems: []
      })

      // Assert
      expect(shown.values).toEqual(tooLong)
      expect(notShown.values).toEqual({
        ...values,
        earTagNumber: '',
        breed: ''
      })
    })

    test('it shows again an ear tag number and a breed of exactly 256 characters', () => {
      // Arrange
      const request = { params: NEW_ANIMAL, query: {} }
      const longest = {
        ...values,
        earTagNumber: '9'.repeat(256),
        breed: 'b'.repeat(256)
      }

      // Act
      const shown = buildViewModel({
        request,
        values: longest,
        earTagItems: []
      })

      // Assert
      expect(shown.values).toEqual(longest)
    })

    test.each([
      [
        'earTagNumber',
        'required',
        'Enter the animal ear tag number you are reporting'
      ],
      [
        'earTagNumber',
        'tooLong',
        'Animal ear tag number must be 15 characters or fewer'
      ],
      [
        'earTagNumber',
        'notAvailable',
        'Enter the animal ear tag number you are reporting'
      ],
      [
        'earTagNumber',
        'alreadyReported',
        'This animal ear tag number has already been added to this report'
      ],
      ['dateOfBirth', 'required', 'Enter the date the animal was born'],
      [
        'dateOfBirth',
        'invalid',
        'Date of birth must be a real date, for example 01/05/2026'
      ],
      ['dateOfBirth', 'future', 'Date of birth must be in the past'],
      ['dateOfDeath', 'required', 'Enter the date the animal died'],
      [
        'dateOfDeath',
        'invalid',
        'Date of death must be a real date, for example 01/05/2026'
      ],
      ['dateOfDeath', 'future', 'Date of death needs to be in the past'],
      [
        'dateOfDeath',
        'beforeBirth',
        'Date of death cannot be before the date of birth'
      ],
      ['sex', 'required', 'Select if the animal is male or female'],
      ['breed', 'required', BREED],
      ['breed', 'tooLong', 'Breed must be 50 characters or fewer'],
      ['breed', 'unknown', BREED]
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
        { field: 'earTagNumber', code: 'notOnHolding' },
        'cattle.death.error.unregisteredEarTagNumber.notOnHolding'
      ],
      [
        'an unknown field',
        { field: 'dam', code: 'required' },
        'cattle.death.error.dam.required'
      ],
      [
        'an inherited property name',
        { field: 'breed', code: 'toString' },
        'cattle.death.error.breed.toString'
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
