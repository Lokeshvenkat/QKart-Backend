const request = require("supertest");
const httpStatus = require("http-status");
const app = require("../../src/app");
const setupTestDB = require("../utils/setupTestDB");
const { Cart } = require("../../src/models");
const { userOne, userTwo, insertUsers } = require("../fixtures/user.fixture");
const {
  cartWithProductsUserOne,
  cartWithProductsUserTwo,
  emptyCart,
  insertCart,
} = require("../fixtures/cart.fixture");
const {
  userOneAccessToken,
  userTwoAccessToken,
} = require("../fixtures/token.fixture");
const config = require("../config/config");

// Setup a separate test database for these tests
setupTestDB();

// Describe block for all tests related to the cart routes
describe("Cart routes", () => {
  // Describe block for tests specifically about the checkout endpoint
  describe("Checkout", () => {
    // Test case: should return 401 if the access token is not provided
    it("should return 401 if access token is missing", async () => {
      // Insert a sample user into the test database
      await insertUsers([userOne]);
      // Insert a sample cart for that user
      await insertCart([emptyCart]);

      // Simulate a PUT request to the checkout endpoint without an authorization header
      const res = await request(app).put(`/v1/cart/checkout`).send();

      // Assert that the response status code is 401 (UNAUTHORIZED)
      expect(res.status).toEqual(httpStatus.UNAUTHORIZED);
    });

    // Test case: should return 400 if the user's cart is empty
    it("should return 400 if cart is empty", async () => {
      // Insert a sample user and an empty cart into the database
      await insertUsers([userOne]);
      await insertCart([emptyCart]);

      // Simulate a PUT request to the checkout endpoint with a valid access token but an empty cart
      const res = await request(app)
        .put(`/v1/cart/checkout`)
        .set("Authorization", `Bearer ${userOneAccessToken}`)
        .send();

      // Assert that the response status code is 400 (BAD_REQUEST)
      expect(res.status).toEqual(httpStatus.BAD_REQUEST);
    });

    // Test case: should return 400 if the user's address is the default address
    it("should return 400 if user's address is not set", async () => {
      // Assert that the user's address is the default one before starting the test
      expect(userTwo.address).toEqual(config.default_address);

      // Insert a user with the default address and a populated cart
      await insertUsers([userTwo]);
      await insertCart([cartWithProductsUserTwo]);

      // Simulate a PUT request to checkout with a user who hasn't set a non-default address
      const res = await request(app)
        .put(`/v1/cart/checkout`)
        .set("Authorization", `Bearer ${userTwoAccessToken}`)
        .send();

      // Assert that the response status code is 400 (BAD_REQUEST)
      expect(res.status).toEqual(httpStatus.BAD_REQUEST);
    });

    // Test case: should return 400 if the user has insufficient wallet balance
    it("should return 400 if not enough wallet balance", async () => {
      // Create a user object with a wallet balance of 0 to simulate insufficient funds
      const userOneWithZeroBalance = { ...userOne, walletMoney: 0 };
      await insertUsers([userOneWithZeroBalance]);
      // Insert a cart with products
      await insertCart([cartWithProductsUserOne]);

      // Simulate a PUT request to checkout with a user who has insufficient funds
      const res = await request(app)
        .put(`/v1/cart/checkout`)
        .set("Authorization", `Bearer ${userOneAccessToken}`)
        .send();

      // Assert that the response status code is 400 (BAD_REQUEST)
      expect(res.status).toEqual(httpStatus.BAD_REQUEST);
    });

    // Test case: should return 204 and empty the cart if the checkout is successful
    it("should return 204 if cart is valid", async () => {
      // Insert a user with sufficient balance and a populated cart
      await insertUsers([userOne]);
      await insertCart([cartWithProductsUserOne]);

      // Simulate a successful PUT request to checkout
      const res = await request(app)
        .put(`/v1/cart/checkout`)
        .set("Authorization", `Bearer ${userOneAccessToken}`)
        .send();

      // Assert that the response status code is 204 (NO CONTENT)
      expect(res.status).toEqual(httpStatus.NO_CONTENT);
      
      // Fetch the cart from the database to verify changes
      const databaseCart = await Cart.findOne({ email: userOne.email });
      // Assert that the cart still exists
      expect(databaseCart).toBeDefined();
      // Assert that the cart's `cartItems` array is now empty
      expect(databaseCart.cartItems.length).toEqual(0);
    });
  });
});
