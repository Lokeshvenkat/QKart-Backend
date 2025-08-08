const express = require("express");
const userController = require("../../controllers/user.controller");
const catchAsync = require("../../utils/catchAsync");
const validate = require("../../middlewares/validate");
const userValidation = require("../../validations/user.validation");
const auth = require("../../middlewares/auth");

const router = express.Router();

// GET /v1/users/:userId with request validation
router.get(
  "/:userId",
  auth,
  validate(userValidation.getUser),
  catchAsync(userController.getUser)
);

router.put(
  "/:userId",
  auth,
  validate(userValidation.setAddress),
  catchAsync(userController.setAddress)
);

module.exports = router;
