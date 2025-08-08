const mongoose = require("mongoose");
// NOTE - This uses the "validator" npm library, not your custom validator middleware
const validator = require("validator");
const config = require("../config/config");
const bcrypt = require("bcryptjs");

// Define the User schema
const userSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      validate(value) {
        if (!validator.isEmail(value)) {
          throw new Error("Invalid Email");
        }
      },
    },
    password: {
      type: String,
      required: true,
      trim: true,
      minlength: 8, // Fixed typo from minength
      validate(value) {
        if (!value.match(/\d/) || !value.match(/[a-zA-Z]/)) {
          throw new Error("Password must contain at least one letter and one number");
        }
      },
    },
    walletMoney: {
      type: Number,
      required: true,
      default: config.default_wallet_money,
    },
    address: {
      type: String,
      default: config.default_address,
    },
  },
  {
    timestamps: true, // Adds createdAt and updatedAt fields automatically
  }
);

// Static method to check if email is already taken
userSchema.statics.isEmailTaken = async function (email) {
  const result = await this.findOne({ email: email });
  return result;
};

// Instance method to compare passwords
userSchema.methods.isPasswordMatch = async function (password) {
  return bcrypt.compare(password, this.password);
};

// Instance method to check if user has updated address
userSchema.methods.hasSetNonDefaultAddress = async function () {
  return this.address !== config.default_address;
};

// Create User model
const User = mongoose.model("user", userSchema);

module.exports = {
  User,
  userSchema,
};
