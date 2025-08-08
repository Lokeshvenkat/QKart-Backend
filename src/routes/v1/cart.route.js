const express = require("express");
const validate = require("../../middlewares/validate");
const auth = require("../../middlewares/auth");
const cartValidation = require("../../validations/cart.validation");
const { cartController } = require("../../controllers/");

// Create a new router object to handle routes
const router = express.Router();

// Define a GET route for retrieving the cart
// This route uses the 'auth' middleware to ensure the user is authenticated
router.get("/", auth, cartController.getCart);

// Define a POST route for adding a product to the cart
// This route uses the 'auth' middleware for authentication and the 'validate' middleware
// to validate the request body against the 'addProductToCart' validation rules
router.post(
  "/",
  auth,
  validate(cartValidation.addProductToCart),
  cartController.addProductToCart
);

// Define a PUT route for updating a product in the cart
// Similar to the POST route, it uses 'auth' and 'validate' middlewares
router.put(
  "/",
  auth,
  validate(cartValidation.addProductToCart),
  cartController.updateProductInCart
);

// Define a PUT route for checking out the cart
// This route uses the 'auth' middleware to ensure the user is authenticated
router.put("/checkout", auth, cartController.checkout);

// Export the router to be used in other parts of the application
module.exports = router;
