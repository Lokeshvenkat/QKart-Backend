const Joi = require("joi");
const { password } = require("./custom.validation");

/**
 * Validation schema for user registration
 * - email: required, must be valid email format
 * - password: required, validated using custom password validator
 * - name: required string
 */
const register = {
  body: Joi.object().keys({
    email: Joi.string().required().email(),
    password: Joi.string().required().custom(password),
    name: Joi.string().required(),
  }),
};

/**
 * Validation schema for user login
 * - email: required, must be valid email format
 * - password: required string (no custom validator used here)
 */
const login = {
  body: Joi.object().keys({
    email: Joi.string().required().email(),
    password: Joi.string().required(),
  }),
};

module.exports = {
  register,
  login,
};
