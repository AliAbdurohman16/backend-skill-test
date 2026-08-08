const bcrypt = require("bcrypt");
const User = require("../../models/User");
const createHttpError = require("http-errors");

async function register(req, res, next) {
  try {
    const { fullname, username, password } = req.body;

    if (!fullname) return next(createHttpError(400, "Fullname is required."));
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

    const existingUser = await User.exists({ username: normalizedUsername });

    if (existingUser)
      return next(createHttpError(409, "Username is already taken."));

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullname,
      username: normalizedUsername,
      password: hashedPassword,
    });

    res.status(201).json({
      status: "success",
      message: "User registered successfully",
      data: {
        id: user._id,
        fullname: user.fullname,
        username: user.username,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { register };
