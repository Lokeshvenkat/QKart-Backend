const express = require("express");
const userRoute = require("./user.route");
const authRoute = require("./auth.route");
const productRoute = require("./product.route");

const router = express.Router();

// Route for product-related endpoints
router.use("/products", productRoute);

// Route for authentication (register, login)
router.use("/auth", authRoute);

// Route for user-related actions
router.use("/users", userRoute);

router.use('/cart', cartRoute);

