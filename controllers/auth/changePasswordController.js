const bcrypt = require("bcrypt");
const User = require("../../models/User");
const createHttpError = require("http-errors");

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword)
      return next(createHttpError(400, "Current password is required."));

    if (!newPassword)
      return next(createHttpError(400, "New password is required."));

    /**
     * Password requirements:
     * - Minimum 8 characters
     * - At least one uppercase letter
     * - At least one lowercase letter
     * - At least one number
     * - At least one special character
     */
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

    if (!passwordRegex.test(newPassword))
      return next(
        createHttpError(
          400,
          "New password must be at least 8 characters and contain at least one uppercase letter, one lowercase letter, one number, and one special character.",
        ),
      );

    if (currentPassword === newPassword)
      return next(
        createHttpError(
          400,
          "New password must be different from the current password.",
        ),
      );

    const user = await User.findById(req.user._id).select("+password");

    if (!user) return next(createHttpError(404, "User not found."));

    const currentPasswordValid = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!currentPasswordValid)
      return next(createHttpError(401, "Current password is incorrect."));

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    user.password = hashedPassword;

    // Invalidate all active sessions
    user.sessions = [];

    await user.save();

    res.status(200).json({
      status: "success",
      message: "Password changed successfully. Please log in again.",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { changePassword };
