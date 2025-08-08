const mongoose = require("mongoose");
const { productSchema } = require("./product.model");
const config = require("../config/config");

// Define the schema for the cart using Mongoose
const cartSchema = mongoose.Schema(
  {
    // Email of the user associated with the cart
    email: {
      type: String,
      required: true, // This field is required
      unique: true, // This field must be unique across all documents
    },
    // Array of items in the cart
    cartItems: [
      {
        product: productSchema, // Embedded product schema for each item
        quantity: Number, // Quantity of the product
      },
    ],
    // Payment option for the cart, defaults to the value specified in config
    paymentOption: {
      type: String,
      default: config.default_payment_option,
    },
  },
  {
    timestamps: false, // Do not add createdAt and updatedAt timestamp fields
  }
);
const Cart = mongoose.model('Cart', cartSchema);
module.exports.Cart = Cart;
