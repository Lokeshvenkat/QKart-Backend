const jwt = require("jsonwebtoken");
const config = require("../config/config");
const { tokenTypes } = require("../config/tokens");

/**
 * Generate a JWT token
 * @param {ObjectId} userId - MongoDB user ID
 * @param {number} expires - Expiration time in seconds (Unix timestamp)
 * @param {string} type - Token type (e.g., ACCESS)
 * @param {string} secret - Secret key to sign the token
 * @returns {string} - Signed JWT token
 */
const generateToken = (userId, expires, type, secret = config.jwt.secret) => {
  const payload = {
    sub: userId,          // Subject (user ID)
    type: type,           // Token type (ACCESS, REFRESH, etc.)
    exp: expires,         // Expiry time (Unix timestamp)
    iat: Date.now() / 1000, // Issued at (Unix timestamp in seconds)
  };

  // Sign the JWT token with the secret key
  const token = jwt.sign(payload, secret);
  return token;
};

/**
 * Generate authentication tokens for the user
 * @param {Object} user - User object
 * @returns {Object} - Access token and expiry info
 */
const generateAuthTokens = async (user) => {
  // Calculate expiration timestamp (in seconds)
  const expirationTime =
    Math.floor(Date.now() / 1000) + config.jwt.accessExpirationMinutes * 60;

  // Generate access token
  const accessToken = generateToken(
    user._id,
    expirationTime,
    tokenTypes.ACCESS
  );

  // Return the token and its expiration time
  const result = {
    access: {
      token: accessToken,
      expires: new Date(expirationTime * 1000), // Convert to JS Date
    },
  };
  return result;
};

module.exports = {
  generateToken,
  generateAuthTokens,
};
