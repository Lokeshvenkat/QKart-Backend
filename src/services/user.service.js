const { User } = require("../models");
const httpStatus = require("http-status");
const ApiError = require("../utils/ApiError");
const bcrypt = require("bcryptjs");

/**
 * Fetch user details by user ID
 * @param {ObjectId} id - User ID
 * @returns {Object} - User document
 */
const getUserById = async (id) => {
  const response = await User.findOne({ _id: id });
  return response;
};

/**
 * Fetch user details by email
 * @param {string} email - Email address
 * @returns {Object|null} - User document if found
 */
const getUserByEmail = async (email) => {
  const response = await User.findOne({ email });
  return response;
};

/**
 * Create a new user account
 * @param {Object} userBody - User data from request
 * @returns {Object} - Newly created user details (selected fields)
 */
const createUser = async (userBody) => {
  // Check if email is already taken
  if (await User.isEmailTaken(userBody.email)) {
    // Respond with error but using 200 OK intentionally (may want to change to 400)
    throw new ApiError(httpStatus.OK, "Email already taken");
  }

  // Hash the password before saving
  const hashedPassword = await bcrypt.hash(userBody.password, 10);

  // Create the user with hashed password
  const user = await User.create({ ...userBody, password: hashedPassword });

  // Return a trimmed response (do not return full user object or password)
  return {
    _id: user._id,
    email: user.email,
    name: user.name,
    walletMoney: parseInt(user.walletMoney),
  };
};

/**
 * Get only the user's address by ID
 * @param {ObjectId} id - User ID
 * @returns {Object} - Object with email and address
 */
const getUserAddressById = async (id) => {
  const user = await User.findOne({ _id: id }, { email: 1, address: 1 });
  return user;
};

/**
 * Update user's address and save
 * @param {Object} user - Mongoose User document
 * @param {string} newAddress - New address string
 * @returns {string} - Updated address
 */
const setAddress = async (user, newAddress) => {

  if (!newAddress || newAddress.length < 20) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Address must be at least 20 characters");
  }

  user.address = newAddress;
  await user.save();
  return user.address;
};

module.exports = {
  getUserAddressById,
  setAddress,
  getUserById,
  getUserByEmail,
  createUser,
};
