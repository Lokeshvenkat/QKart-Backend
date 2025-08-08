const passport = require("passport");
const httpStatus = require("http-status");
const ApiError = require("../utils/ApiError");

const verifyCallback = (req, resolve, reject) => async (err, user, info) => {
  if (err || !user) {
    let message = "Please authenticate";
    if (info) {
      switch (info.message) {
        case "No auth token":
        case "jwt malformed":
        case "invalid signature":
        case "jwt expired":
        case "User not found":
          message = "Please authenticate";
          break;
        default:
          message = info.message;
      }
    }
    return reject(new ApiError(httpStatus.UNAUTHORIZED, message));
  }

  req.user = user;
  resolve();
};

const auth = async (req, res, next) => {
  return new Promise((resolve, reject) => {
    passport.authenticate(
      "jwt",
      { session: false },
      verifyCallback(req, resolve, reject)
    )(req, res, next);
  })
    .then(() => next())
    .catch((err) => next(err));
};

module.exports = auth;
