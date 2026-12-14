import { deathReport } from './report.js'
import { asHeld } from './unregistered-animal-details.js'

const NOW = new Date('2026-11-05T10:00:00Z')
const UNUSED = ['UK123456401560', 'UK123456401561']
const validAnswers = {
  earTagNumber: 'UK123456401560',
  dateOfBirth: '1/11/2026',
  dateOfDeath: '3/11/2026',
  sex: 'female',
  breed: 'AA'
}

/**
 * @param {object} answers
 * @param {object} [saved] - the animal as saved
 * @param {string[]} [reportedEarTags]
 * @returns {{ errors: object[] }} what the unregistered animal details rules
 *   make of the answers
 */
function validate(
  answers,
  saved = { isRegistered: 'no' },
  reportedEarTags = []
) {
  return deathReport.validateStep(
    'unregistered-animal-details',
    saved,
    answers,
    { unusedEarTags: UNUSED, reportedEarTags }
  )
}

describe('unregistered animal details rules', () => {
  beforeEach(() => {
    vi.setSystemTime(NOW)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test.each([
    ['valid answers', validAnswers],
    [
      'a tag typed in lower case with spaces',
      { ...validAnswers, earTagNumber: 'uk 123456 401561' }
    ],
    [
      'a birth and death on the same day',
      { ...validAnswers, dateOfDeath: '1/11/2026' }
    ]
  ])('it takes %s', (_description, answers) => {
    // Arrange
    // Act
    const { errors } = validate(answers)

    // Assert
    expect(errors).toEqual([])
  })

  test('it takes the ear tag the animal already has, which is no longer unused', () => {
    // Arrange
    const saved = { isRegistered: 'no', earTagNumber: 'UK123456401569' }
    const answers = { ...validAnswers, earTagNumber: 'UK123456401569' }

    // Act
    const { errors } = validate(answers, saved)

    // Assert
    expect(errors).toEqual([])
  })

  test('it refuses an ear tag that is not one of the unused ones', () => {
    // Arrange
    const answers = { ...validAnswers, earTagNumber: 'UK123456301550' }

    // Act
    const { errors } = validate(answers)

    // Assert
    expect(errors).toEqual([{ field: 'earTagNumber', code: 'notAvailable' }])
  })

  test('it refuses an ear tag of another animal in the report', () => {
    // Arrange
    const answers = { ...validAnswers, earTagNumber: 'uk 123456 401561' }

    // Act
    const { errors } = validate(answers, undefined, ['UK123456401561'])

    // Assert
    expect(errors).toEqual([{ field: 'earTagNumber', code: 'alreadyReported' }])
  })

  test('it asks for every answer left blank, in the order of the page', () => {
    // Arrange
    const answers = {
      earTagNumber: '',
      dateOfBirth: '',
      dateOfDeath: '',
      sex: '',
      breed: ''
    }

    // Act
    const { errors } = validate(answers)

    // Assert
    expect(errors).toEqual([
      { field: 'earTagNumber', code: 'required' },
      { field: 'dateOfBirth', code: 'required' },
      { field: 'dateOfDeath', code: 'required' },
      { field: 'sex', code: 'required' },
      { field: 'breed', code: 'required' }
    ])
  })

  test.each([
    [
      'a future date of birth',
      { dateOfBirth: '6/11/2026', dateOfDeath: '6/11/2026' },
      [
        { field: 'dateOfBirth', code: 'future' },
        { field: 'dateOfDeath', code: 'future' }
      ]
    ],
    [
      'a date of death before birth',
      { dateOfDeath: '31/10/2026' },
      [{ field: 'dateOfDeath', code: 'beforeBirth' }]
    ],
    [
      'dates that are not real',
      { dateOfBirth: '30/2/2026', dateOfDeath: '1/13/2026' },
      [
        { field: 'dateOfBirth', code: 'invalid' },
        { field: 'dateOfDeath', code: 'invalid' }
      ]
    ],
    [
      'a sex other than male or female',
      { sex: 'other' },
      [{ field: 'sex', code: 'required' }]
    ],
    [
      'a breed that is not a code',
      { breed: 'Aberdeen Angus' },
      [{ field: 'breed', code: 'unknown' }]
    ]
  ])('it refuses %s', (_description, changed, expected) => {
    // Arrange
    const answers = { ...validAnswers, ...changed }

    // Act
    const { errors } = validate(answers)

    // Assert
    expect(errors).toEqual(expected)
  })

  test('it does not judge the date of death against a date of birth that is not a date', () => {
    // Arrange
    const answers = { ...validAnswers, dateOfBirth: 'soon' }

    // Act
    const { errors } = validate(answers)

    // Assert
    expect(errors).toEqual([{ field: 'dateOfBirth', code: 'invalid' }])
  })

  test.each([
    ['16 characters', '9'.repeat(16)],
    ['16 characters typed with spaces', 'UK 123456 40156011'],
    [
      'over 30 characters as typed with spaces',
      'U  K  1  2  3  4  5  6  4  0  1  5  6  0'
    ]
  ])(
    'it refuses an ear tag number of %s for its length',
    (_description, earTagNumber) => {
      // Arrange
      const answers = { ...validAnswers, earTagNumber }

      // Act
      const { errors } = validate(answers)

      // Assert
      expect(errors).toEqual([{ field: 'earTagNumber', code: 'tooLong' }])
    }
  )

  test('it does not refuse an ear tag number of 15 characters for its length', () => {
    // Arrange
    const answers = { ...validAnswers, earTagNumber: '9'.repeat(15) }

    // Act
    const { errors } = validate(answers)

    // Assert
    expect(errors).toEqual([{ field: 'earTagNumber', code: 'notAvailable' }])
  })

  test('it refuses an ear tag number that is too long for its length, before asking whether it is in the report or available', () => {
    // Arrange
    const earTagNumber = 'UK12345640156011'
    const answers = { ...validAnswers, earTagNumber }

    // Act
    const { errors } = validate(answers, { isRegistered: 'no' }, [earTagNumber])

    // Assert
    expect(errors).toEqual([{ field: 'earTagNumber', code: 'tooLong' }])
  })

  test('it refuses a breed that is too long for its length, before asking whether it is a breed', () => {
    // Arrange
    const answers = { ...validAnswers, breed: 'a'.repeat(51) }

    // Act
    const { errors } = validate(answers)

    // Assert
    expect(errors).toEqual([{ field: 'breed', code: 'tooLong' }])
  })

  test('it does not refuse a breed of 50 characters for its length', () => {
    // Arrange
    const answers = { ...validAnswers, breed: 'a'.repeat(50) }

    // Act
    const { errors } = validate(answers)

    // Assert
    expect(errors).toEqual([{ field: 'breed', code: 'unknown' }])
  })

  test('it does not count the spaces a breed is typed with towards its length', () => {
    // Arrange
    const answers = { ...validAnswers, breed: `Not${' '.repeat(60)}a breed` }

    // Act
    const { errors } = validate(answers)

    // Assert
    expect(errors).toEqual([{ field: 'breed', code: 'unknown' }])
  })
})

describe('asHeld()', () => {
  test('it gives the breed as its code', () => {
    // Arrange
    const answers = { ...validAnswers, breed: 'Aberdeen Angus (AA)' }

    // Act
    const result = asHeld(answers)

    // Assert
    expect(result).toEqual(validAnswers)
  })

  test('it gives the ear tag number in capitals with no spaces', () => {
    // Arrange
    const answers = { ...validAnswers, earTagNumber: 'uk 123456 401560' }

    // Act
    const result = asHeld(answers)

    // Assert
    expect(result).toEqual(validAnswers)
  })

  test('it leaves a blank ear tag number blank', () => {
    // Arrange
    const answers = { ...validAnswers, earTagNumber: '' }

    // Act
    const result = asHeld(answers)

    // Assert
    expect(result.earTagNumber).toBe('')
  })

  test('it leaves as typed an ear tag number that is too long', () => {
    // Arrange
    const answers = { ...validAnswers, earTagNumber: 'uk 123456 40156011' }

    // Act
    const result = asHeld(answers)

    // Assert
    expect(result).toEqual(answers)
  })

  test('it leaves as typed a breed that names none', () => {
    // Arrange
    const answers = { ...validAnswers, breed: 'b'.repeat(51) }

    // Act
    const result = asHeld(answers)

    // Assert
    expect(result).toEqual(answers)
  })
})
