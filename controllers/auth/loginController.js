const bcrypt = require("bcrypt");
const User = require("../../models/User");
const createHttpError = require("http-errors");
const { createSessionToken, hashSessionToken } = require("../../utils/session");

const SESSION_TTL_DAYS = process.env.SESSION_TTL_DAYS || 7;

async function login(req, res, next) {
  try {
    const { username, password } = req.body;

    if (!username) return next(createHttpError(400, "Username is required."));
    if (!password) return next(createHttpError(400, "Password is required."));

    /** Password requirements: 
      - Minimum 8 characters 
      - At least one uppercase letter 
      - At least one lowercase letter 
      - At least one number
    */
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

    if (!passwordRegex.test(password))
      return next(
        createHttpError(
          400,
          "Password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, one number, and one special character.",
        ),
      );

    const normalizedUsername = username.toLowerCase();

    const user = await User.findOne({ username: normalizedUsername }).select(
      "+password",
    );

    if (!user.username) return next(createHttpError(401, "Invalid username."));

    const passwordValid = await bcrypt.compare(password, user.password);

    if (!passwordValid) return next(createHttpError(401, "Invalid password."));

    const sessionToken = createSessionToken();

    const tokenHash = await hashSessionToken(sessionToken);

    const expiresAt = new Date(
      Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
    );

    user.sessions.push({
      tokenHash,
      expiresAt,
    });

    await user.save();

    res.status(200).json({
      status: "success",
      message: "User logged in successfully",
      data: {
        token: sessionToken,
        expiresAt,
        user: {
          id: user._id,
          fullname: user.fullname,
          username: user.username,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { login };
