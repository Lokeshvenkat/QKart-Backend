const httpStatus = require("http-status");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");
const { userService, tokenService } = require("../services");
const jwt = require("jsonwebtoken");
const config = require("../config/config");

/**
 * Get user by ID (only if the authenticated user is the same)
 * @param {Request} req
 * @param {Response} res
 * @returns {Promise<void>}
 */
 const getUser = catchAsync(async (req, res) => {
  const { userId } = req.params;
  const { q } = req.query;
  let userData;

  // Fetch address or full user details based on query param
  if (q === "address") {
    userData = await userService.getUserAddressById(userId);
  } else {
    userData = await userService.getUserById(userId);
  }

  // Verify JWT and check if requester is the same user
  const reqToken = req.headers.authorization.split(" ")[1];
  const decode = jwt.verify(reqToken, config.jwt.secret);
  if (decode.sub !== userId) {
    throw new ApiError(httpStatus.FORBIDDEN, "User not authorized");
  }

  // Send response based on what was requested
  if (userData) {
    if (q === "address") {
      res.status(httpStatus.OK).json({ address: userData.address });
    } else {
      res.status(httpStatus.OK).json(userData);
    }
  } else {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }
});

const setAddress = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.params.userId);
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  // Ensure the user making the request is the owner
  if (user.email != req.user.email) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      "User not authorized to access this resource"
    );
  }

  // Update and return the new address
  const address = await userService.setAddress(user, req.body.address);

  res.send({
    address: address,
  });
});

module.exports = {
  getUser,
  setAddress,
};
