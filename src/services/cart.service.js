const httpStatus = require("http-status");
const { Cart, Product, User } = require("../models");
const ApiError = require("../utils/ApiError");

// Function to get the cart for a specific user
const getCartByUser = async (user) => {
  // Find the cart associated with the user's email
  const cart = await Cart.findOne({ email: user.email });
  if (!cart) {
    // Throw an error if the user does not have a cart
    throw new ApiError(httpStatus.NOT_FOUND, "User does not have a cart");
  }
  return cart;
};

// Function to add a product to the user's cart
const addProductToCart = async (user, productId, quantity) => {
  // Find the user's cart
  let userCart = await Cart.findOne({ email: user.email });

  // If the user does not have a cart, create one
  if (!userCart) {
    try {
      userCart = await Cart.create({
        email: user.email,
        cartItems: [],
      });
      await userCart.save();
    } catch (error) {
      // Throw an error if something goes wrong while creating the cart
      throw new ApiError(
        httpStatus.INTERNAL_SERVER_ERROR,
        "Something went wrong while creating cart"
      );
    }
  }

  // Check if the cart is empty
  if (!userCart.cartItems.length === 0) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Bad Request");
  }

  // Check if the product is already in the cart
  const exist = userCart.cartItems.some((item) =>
    item.product._id.equals(productId)
  );
  if (exist) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Product already in cart");
  }

  // Find the product by ID
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Product doesn't exist in DB");
  }

  // Add the product to the cart
  userCart.cartItems.push({
    product: product,
    quantity: quantity,
  });

  // Save the updated cart
  userCart.save();
  return await userCart;
};

// Function to update the quantity of a product in the cart
const updateProductInCart = async (user, productId, quantity) => {
  try {
    // Find the user's cart
    const cart = await Cart.findOne({ email: user.email });
    if (!cart) {
      // Throw an error if the user does not have a cart
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "User does not have a cart. Use POST to create cart and add a product"
      );
    }

    // Find the product by ID
    const product = await Product.findOne({ _id: productId });
    if (!product) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Product doesn't exist in database"
      );
    }

    // Find the index of the product in the cart
    const productIndex = cart.cartItems.findIndex(
      (item) => item.product._id == productId
    );
    if (productIndex === -1) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Product not in cart");
    }

    // Update the quantity of the product
    cart.cartItems[productIndex].quantity = quantity;
    await cart.save();
    return cart;
  } catch (error) {
    // Throw any errors that occur
    throw error;
  }
};

// Function to delete a product from the cart
const deleteProductFromCart = async (user, productId) => {
  try {
    // Find the user's cart
    const cart = await Cart.findOne({ email: user.email });
    if (!cart) {
      // Throw an error if the user does not have a cart
      throw new ApiError(httpStatus.BAD_REQUEST, "User does not have a cart");
    }

    // Find the index of the product in the cart
    const productIndex = cart.cartItems.findIndex(
      (item) => item.product._id == productId
    );
    if (productIndex === -1) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Product not in cart");
    }

    // Remove the product from the cart
    cart.cartItems.splice(productIndex, 1);
    await cart.save();
  } catch (error) {
    // Throw any errors that occur
    throw error;
  }
};

// Function to handle the checkout process
const checkout = async (user) => {
  // Find the user's cart
  const cart = await Cart.findOne({ email: user.email });
  if (cart === null) {
    // Throw an error if the user does not have a cart
    throw new ApiError(httpStatus.NOT_FOUND, "User does not have a cart");
  }

  // Check if the cart is empty
  if (cart.cartItems.length === 0) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Cart does not have any products"
    );
  }

  // Check if the user has set a non-default address
  const hasSetNonDefaultAddress = await user.hasSetNonDefaultAddress();
  if (!hasSetNonDefaultAddress) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Address is not set");
  }

  // Calculate the total cost of the items in the cart
  const total = cart.cartItems.reduce((acc, item) => {
    acc = acc + item.product.cost * item.quantity;
    return acc;
  }, 0);

  // Check if the user has sufficient balance
  if (total > user.walletMoney) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User does not have sufficient balance");
  }

  // Deduct the total cost from the user's wallet
  user.walletMoney -= total;
  await user.save();

  // Clear the cart after successful checkout
  cart.cartItems = [];
  await cart.save();
};

// Export the functions to be used in other parts of the application
module.exports = {
  getCartByUser,
  addProductToCart,
  updateProductInCart,
  deleteProductFromCart,
  checkout,
};
