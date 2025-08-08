const httpStatus = require("http-status");
const userService = require("./user.service");
const ApiError = require("../utils/ApiError");

/**
 * Login user using email and password
 * @param {string} email - User's email
 * @param {string} password - User's password
 * @returns {Promise<Object>} - Returns the user object if credentials are valid
 * @throws {ApiError} - If credentials are invalid
 */
const loginUserWithEmailAndPassword = async (email, password) => {
  // Fetch user by email
  const user = await userService.getUserByEmail(email);

  // If user doesn't exist or password doesn't match, throw Unauthorized error
  if (!user || !(await user.isPasswordMatch(password))) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Incorrect Credentials");
  }

  // Return user object
  return user;
};

module.exports = {
  loginUserWithEmailAndPassword,
};
