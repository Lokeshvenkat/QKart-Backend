const httpStatus = require("http-status");
const { userOne, userTwo } = require("../fixtures/user.fixture");
const { Cart } = require("../../src/models");
const { cartService } = require("../../src/services");
const {
  cartWithProductsUserOne,
  emptyCart,
  cartWithProductsUserTwo,
} = require("../fixtures/cart.fixture");
const ApiError = require("../../src/utils/ApiError");
const mockingoose = require("mockingoose").default;
const config = require("../config/config");

// Tests for the Cart layer
describe("Cart test", () => {
  // Reset any mocked objects after each individual test
  beforeEach(() => {
    mockingoose.resetAll();
  });

  // Tests for checkout functionality
  describe("Checkout", () => {
    // Test a specific scenario: cart is not present
    it("should throw 404 error if cart is not present", async () => {
      // Mock the Cart model to return `null` when `findOne` is called, simulating a missing cart
      mockingoose(Cart).toReturn(null, "findOne");

      // Call the checkout service with a user that has no cart
      const res = cartService.checkout(userOne);

      // Assert that an `ApiError` is thrown
      await expect(res).rejects.toThrow(ApiError);
      // Assert that the error object has a `statusCode` of 404 (NOT FOUND) and the correct message
      await expect(res).rejects.toEqual(
        expect.objectContaining({
          statusCode: httpStatus.NOT_FOUND,
          message: "User does not have a cart",
        })
      );
    });

    // Test a specific scenario: cart is empty
    it("should throw 400 error if user's cart doesn't have any product", async () => {
      // Mock the Cart model to return an `emptyCart` object when `findOne` is called
      mockingoose(Cart).toReturn(emptyCart, "findOne");

      // Call the checkout service with a user whose cart is empty
      const res = cartService.checkout(userOne);

      // Assert that an `ApiError` is thrown
      await expect(res).rejects.toThrow(ApiError);
      // Assert that the error object has a `statusCode` of 400 (BAD REQUEST)
      await expect(res).rejects.toEqual(
        expect.objectContaining({
          statusCode: httpStatus.BAD_REQUEST,
        })
      );
    });

    // Test a specific scenario: address is not set
    it("should throw 400 error if address is not set - when User.hasSetNonDefaultAddress() returns false", async () => {
      // Check that the user's address is the default address before the test
      expect(userTwo.address).toEqual(config.default_address);

      // Mock the Cart model to return a cart with products
      mockingoose(Cart).toReturn(cartWithProductsUserTwo, "findOne");

      // Create a mock function for the `hasSetNonDefaultAddress` method
      const hasSetNonDefaultAddressMock = jest.fn();
      userTwo.hasSetNonDefaultAddress =
        hasSetNonDefaultAddressMock.mockReturnValue(false); // Make the mock return `false`

      // Call the checkout service with a user who has no non-default address set
      const res = cartService.checkout(userTwo);

      // Assert that an `ApiError` is thrown
      await expect(res).rejects.toThrow(ApiError);
      // Assert that the error object has a `statusCode` of 400 (BAD REQUEST)
      await expect(res).rejects.toEqual(
        expect.objectContaining({ statusCode: httpStatus.BAD_REQUEST })
      );
    });

    // Test a specific scenario: insufficient wallet balance
    it("should throw 400 error if wallet balance is insufficient", async () => {
      // Mock the Cart model to return a cart with products
      mockingoose(Cart).toReturn(cartWithProductsUserOne, "findOne");

      // Create a new user object with a wallet balance of 0 to simulate insufficient funds
      const userOneWithZeroBalance = { ...userOne, walletMoney: 0 };

      // Create a mock function for the `hasSetNonDefaultAddress` method
      const hasSetNonDefaultAddressMock = jest.fn();
      userOneWithZeroBalance.hasSetNonDefaultAddress =
        hasSetNonDefaultAddressMock.mockReturnValue(true); // Make the mock return `true`

      // Call the checkout service with the user that has zero balance
      const res = cartService.checkout(userOneWithZeroBalance);

      // Assert that an `ApiError` is thrown
      await expect(res).rejects.toThrow(ApiError);
      // Assert that the error object has a `statusCode` of 400 (BAD REQUEST)
      await expect(res).rejects.toEqual(
        expect.objectContaining({ statusCode: httpStatus.BAD_REQUEST })
      );
    });

    // Test a specific scenario: successful checkout
    it("should update user balance and empty the cart on success", async () => {
      // Create a copy of the user object to avoid modifying the original fixture
      let userOneFinal = { ...userOne };

      // Mock the `save()` method on the user object since it's not a Mongoose model instance
      userOneFinal.save = jest.fn();

      // Create a mock function for the `hasSetNonDefaultAddress` method and make it return `true`
      const hasSetNonDefaultAddressMock = jest.fn();
      userOneFinal.hasSetNonDefaultAddress =
        hasSetNonDefaultAddressMock.mockReturnValue(true);

      // Define a mock function for `cart.save()`
      let cartSaveMock = (...args) => {
        // Assert that the cart was emptied (i.e., `cartItems` array has a length of 0)
        expect(args[0].cartItems.length).toEqual(0);
        return args[0];
      };

      // Mock the Cart model's `save` method to return the `cartSaveMock` object
      mockingoose(Cart).toReturn(cartSaveMock, "save");
      // Mock the Cart model's `findOne` method to return a cart with products
      mockingoose(Cart).toReturn(cartWithProductsUserOne, "findOne");

      // Call the method to be tested
      await cartService.checkout(userOneFinal);

      // Assert that the `hasSetNonDefaultAddress` method was called at least once
      expect(hasSetNonDefaultAddressMock.mock.calls.length).not.toBe(0);

      // Assert that the user's wallet balance was reduced after checkout
      expect(userOneFinal.walletMoney).toBeLessThan(userOne.walletMoney);
    });
  });
});
