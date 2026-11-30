import Joi from 'joi'

import { plainEarTag } from '#server/common/helpers/ear-tag.js'

export const REQUIRED = 'required'
export const TOO_LONG = 'tooLong'

// The longest an ear tag number may be, not counting the spaces it is typed
// with
const MAX_EAR_TAG_LENGTH = 15
// The longest it may be as typed: a space after each of its characters
const MAX_TYPED_EAR_TAG_LENGTH = 30

/**
 * @returns {Joi.StringSchema} an answer that must be given: a blank one, or
 *   one of only spaces, counts as not given
 */
export function answer() {
  return Joi.string()
    .trim()
    .empty(Joi.string().allow('').pattern(/^\s*$/))
    .required()
}

/**
 * @param {string} typed - an ear tag number as typed
 * @returns {boolean} true for one too long to be an ear tag number, however
 *   it is spaced
 */
export function isTooLongEarTagNumber(typed) {
  return (
    plainEarTag(typed).length > MAX_EAR_TAG_LENGTH ||
    typed.length > MAX_TYPED_EAR_TAG_LENGTH
  )
}

/**
 * @param {Joi.CustomValidator<string>} whichAnimal - a Joi rule for which
 *   animal's ear tag number it may be
 * @returns {Joi.StringSchema} an ear tag number that must be given. One too
 *   long is refused for its length alone, without asking which animal it
 *   is.
 */
export function earTagNumberAnswer(whichAnimal) {
  return answer().custom((value, helpers) =>
    isTooLongEarTagNumber(value)
      ? helpers.message(TOO_LONG)
      : whichAnimal(value, helpers)
  )
}
