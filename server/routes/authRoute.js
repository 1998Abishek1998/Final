const express = require("express");
const router = express.Router();
const Joi = require("joi");
const validator = require("express-joi-validation").createValidator({});
const { register, login } = require("../controllers/authController.js");

// stripUnknown drops extra fields such as a client-sent "role" before the controller sees them.
const opts = { joi: { stripUnknown: true } };

const registerSchema = Joi.object({
  name: Joi.string().trim().min(4).max(50).required(),
  username: Joi.string().trim().min(3).max(20).required(),
  location: Joi.string().trim().max(20).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
  companyId: Joi.string().hex().length(24).required(),
});

// "email" may also hold a username: the login controller accepts either.
const loginSchema = Joi.object({
  email: Joi.string().trim().max(254).required(),
  password: Joi.string().min(6).max(128).required(),
});

router.route("/register").post(validator.body(registerSchema, opts), register);
router.route("/login").post(validator.body(loginSchema, opts), login);

module.exports = router;
