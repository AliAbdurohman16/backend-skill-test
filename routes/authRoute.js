const express = require("express");
const authenticate = require("../middlewares/auth");
const {
  register,
  login,
  logout,
  changePassword,
} = require("../controllers/auth");
const router = express.Router();

router.route("/register").post(register);
router.route("/login").post(login);
router.route("/logout").post(authenticate, logout);
router.route("/users/password").patch(authenticate, changePassword);

module.exports = router;
