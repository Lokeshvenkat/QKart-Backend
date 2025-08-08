const express = require("express");
const validate = require("../../middlewares/validate");
const authValidation = require("../../validations/auth.validation");
const authController = require("../../controllers/auth.controller");
const router = express.Router();

// Route to register a new user with validation middleware
router.post('/register', validate(authValidation.register), authController.register);

// Route to log in an existing user with validation middleware
router.post('/login', validate(authValidation.login), authController.login);

module.exports = router;

