const { Strategy: JwtStrategy, ExtractJwt } = require("passport-jwt");
const config = require("./config");
const { tokenTypes } = require("./tokens");
const { User } = require("../models");

// Define JWT strategy options
const jwtOptions = {
  secretOrKey: config.jwt.secret, // Secret key to verify JWT signature
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), // Extract token from Authorization header as a Bearer token
};

// JWT verification function used by Passport
const jwtVerify = async (payload, done) => {
  try {
    // Ensure the token is of type 'ACCESS'
    if (payload.type !== tokenTypes.ACCESS) {
      return done(null, false, { message: "Invalid token type" });
    }

    // Look up the user based on the token's subject (sub)
    const user = await User.findById(payload.sub);

    // If user doesn't exist, authentication fails
    if (!user) {
      return done(null, false, { message: "User not found" });
    }

    // If everything is valid, return the user
    return done(null, user);
  } catch (error) {
    // Handle unexpected errors
    return done(error, false);
  }
};

// Create a new JWT strategy using the options and verification function
const jwtStrategy = new JwtStrategy(jwtOptions, jwtVerify);

// Export the strategy to be used in Passport middleware
module.exports = {
  jwtStrategy,
};
