const Joi = require("joi");
const { objectId } = require("./custom.validation");

const getUser = {
  params: Joi.object().keys({
    userId: Joi.string()
      .length(24)
      .hex()
      .required()
      .messages({
        'string.length': 'Invalid userId: Must be 24 characters',
        'string.hex': 'Invalid userId: Must be hexadecimal',
      }),
  }),
  query: Joi.object().keys({
    q: Joi.string().valid('address'), 
  }),
};

const setAddress = {
  params: Joi.object().keys({
    userId: Joi.string()
      .length(24)
      .hex()
      .required()
      .messages({
        'string.length': 'Invalid userId: Must be 24 characters',
        'string.hex': 'Invalid userId: Must be hexadecimal',
      }),
  }),
  body: Joi.object().keys({
    address: Joi.string()
      .min(20)
      .required()
      .messages({
        'string.min': 'Address should be at least 20 characters long',
        'any.required': 'Address is required',
      }),
  }),
};

module.exports = {
  getUser,
  setAddress,
};
