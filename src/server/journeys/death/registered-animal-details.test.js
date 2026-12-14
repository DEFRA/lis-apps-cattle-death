import { asHeld } from './registered-animal-details.js'
import { deathReport } from './report.js'

const NOW = new Date('2026-11-05T10:00:00Z')
const holdingCattle = [
  { earTagNumber: 'UK123456301550' },
  { earTagNumber: 'UK123456301551' }
]
const validAnswers = {
  earTagNumber: 'UK123456301550',
  dateOfDeath: '1/11/2026'
}

/**
 * @param {object} answers
 * @param {string[]} [reportedEarTags]
 * @returns {{ errors: object[] }} what the registered animal details rules
 *   make of the answers for a new registered animal
 */
function validate(answers, reportedEarTags = []) {
  return deathReport.validateStep(
    'registered-animal-details',
    { isRegistered: 'yes' },
    answers,
    { holdingCattle, reportedEarTags }
  )
}

describe('registered animal details rules', () => {
  beforeEach(() => {
    vi.setSystemTime(NOW)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test.each([
    ['as listed', 'UK123456301550'],
    ['in lower case with spaces', 'uk 123456 301550']
  ])(
    'it takes a living animal of the holding typed %s',
    (_description, earTagNumber) => {
      // Arrange
      const answers = { ...validAnswers, earTagNumber }

      // Act
      const { errors } = validate(answers)

      // Assert
      expect(errors).toEqual([])
    }
  )

  test.each([
    ['is not one of the holding', 'UK999999999999', [], 'notOnHolding'],
    [
      'is of another animal in the report',
      'UK123456301551',
      ['UK123456301551'],
      'alreadyReported'
    ],
    [
      'is of another animal in the report, typed in lower case with spaces',
      'uk 123456 301551',
      ['UK123456301551'],
      'alreadyReported'
    ],
    [
      'is of an unregistered animal in the report',
      'UK123456401560',
      ['UK123456401560'],
      'alreadyReported'
    ]
  ])(
    'it refuses an ear tag number that %s',
    (_description, earTagNumber, reportedEarTags, code) => {
      // Arrange
      const answers = { ...validAnswers, earTagNumber }

      // Act
      const { errors } = validate(answers, reportedEarTags)

      // Assert
      expect(errors).toEqual([{ field: 'earTagNumber', code }])
    }
  )

  test.each([
    ['16 characters', '9'.repeat(16)],
    ['16 characters typed with spaces', 'UK 123456 30155011'],
    [
      'over 30 characters as typed with spaces',
      'U  K  1  2  3  4  5  6  3  0  1  5  5  0'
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
    expect(errors).toEqual([{ field: 'earTagNumber', code: 'notOnHolding' }])
  })

  test('it takes an ear tag number of the holding typed with a space after each character', () => {
    // Arrange
    const answers = {
      ...validAnswers,
      earTagNumber: 'U K 1 2 3 4 5 6 3 0 1 5 5 0'
    }

    // Act
    const { errors } = validate(answers)

    // Assert
    expect(errors).toEqual([])
  })

  test('it refuses an ear tag number that is too long for its length, before asking whether it is in the report or on the holding', () => {
    // Arrange
    const earTagNumber = 'UK12345630155011'
    const answers = { ...validAnswers, earTagNumber }

    // Act
    const { errors } = validate(answers, [earTagNumber])

    // Assert
    expect(errors).toEqual([{ field: 'earTagNumber', code: 'tooLong' }])
  })

  test('it asks for both answers when neither is given', () => {
    // Arrange
    const answers = { earTagNumber: ' ', dateOfDeath: '' }

    // Act
    const { errors } = validate(answers)

    // Assert
    expect(errors).toEqual([
      { field: 'earTagNumber', code: 'required' },
      { field: 'dateOfDeath', code: 'required' }
    ])
  })

  test.each([
    ['6/11/2026', 'future'],
    ['30/2/2026', 'invalid']
  ])('it refuses a date of death of %j', (dateOfDeath, code) => {
    // Arrange
    const answers = { ...validAnswers, dateOfDeath }

    // Act
    const { errors } = validate(answers)

    // Assert
    expect(errors).toEqual([{ field: 'dateOfDeath', code }])
  })

  test('it holds a registered animal back until its details are saved', () => {
    // Arrange
    const death = { isRegistered: 'yes' }

    // Act
    const page = deathReport.firstUnansweredPage(death)

    // Assert
    expect(page).toBe('registered-animal-details')
  })
})

describe('asHeld()', () => {
  test('it gives the ear tag number in capitals with no spaces', () => {
    // Arrange
    const answers = { ...validAnswers, earTagNumber: 'uk 123456 301550' }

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
    const answers = { ...validAnswers, earTagNumber: 'uk 123456 30155011' }

    // Act
    const result = asHeld(answers)

    // Assert
    expect(result).toEqual(answers)
  })
})
