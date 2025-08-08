
const httpStatus = require("http-status"); 
const catchAsync = require("../utils/catchAsync"); 
const { cartService } = require("../services"); 

// Async function to get the cart for a user
const getCart = catchAsync(async (req, res) => {
  // Retrieve the cart for the user making the request
  const cart = await cartService.getCartByUser(req.user);
  // Send the cart as a response
  res.send(cart);
});

// Async function to add a product to the cart
const addProductToCart = catchAsync(async (req, res) => {
  // Add a product to the user's cart with the specified product ID and quantity
  const cart = await cartService.addProductToCart(
    req.user,
    req.body.productId,
    req.body.quantity
  );
  // Send a response with CREATED status and the updated cart
  res.status(httpStatus.CREATED).send(cart);
});

// Async function to update the quantity of a product in the cart
const updateProductInCart = catchAsync(async (req, res) => {
  // Extract productId and quantity from the request body
  const { productId, quantity } = req.body;

  // If the quantity is zero, delete the product from the cart
  if (quantity === 0) {
    await cartService.deleteProductFromCart(req.user, productId);
    return res.status(httpStatus.NO_CONTENT).send();
  }

  // Update the product quantity in the cart
  const cart = await cartService.updateProductInCart(
    req.user,
    productId,
    quantity
  );

  // Send a response with OK status and the updated cart
  res.status(httpStatus.OK).send(cart);
});

// Async function to handle the checkout process
const checkout = catchAsync(async (req, res) => {
  // Process the checkout for the user
  await cartService.checkout(req.user);
  // Send a response with NO_CONTENT status
  return res.status(httpStatus.NO_CONTENT).send();
});

// Export the functions to be used in other parts of the application
module.exports = {
  getCart,
  addProductToCart,
  updateProductInCart,
  checkout,
};
