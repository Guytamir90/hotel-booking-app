import test from "node:test";
import assert from "node:assert";
import { validateNumericId } from "../src/middlewares/validateId.middleware.js";

test("valid id should continue to next middleware", () => {
  const req = {
    params: {
      id: "5",
    },
  };

  const res = {};

  let receivedError;

  const next = (error) => {
    receivedError = error;
  };

  validateNumericId(req, res, next);

  assert.strictEqual(receivedError, undefined);
  assert.strictEqual(req.validatedId, 5);
});

test("negative id should return an error", () => {
  const req = {
    params: {
      id: "-3",
    },
  };

  const res = {};

  let receivedError;

  const next = (error) => {
    receivedError = error;
  };

  validateNumericId(req, res, next);

  assert.strictEqual(receivedError.message, "Id must be a positive number");
  assert.strictEqual(receivedError.statusCode, 400);
});

test("non-numeric id should return an error", () => {
  const req = {
    params: {
      id: "abc",
    },
  };

  const res = {};

  let receivedError;

  const next = (error) => {
    receivedError = error;
  };

  validateNumericId(req, res, next);

  assert.strictEqual(receivedError.message, "Id must be a positive number");
  assert.strictEqual(receivedError.statusCode, 400);
});
