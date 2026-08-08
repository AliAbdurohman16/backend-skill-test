const User = require("../models/User");
const createHttpError = require("http-errors");
const { hashSessionToken } = require("../utils/session");

async function authenticate(req, res, next) {
  try {
    const authorization = req.get("Authorization");

    if (!authorization || !authorization.startsWith("Bearer "))
      return next(
        createHttpError(401, "Authorization header missing or invalid."),
      );

    const token = authorization.substring(7).trim();

    if (!token) return next(createHttpError(401, "Authentication required."));

    const tokenHash = await hashSessionToken(token);

    const user = await User.findOne({
      "sessions.tokenHash": tokenHash,
    });

    if (!user) return next(createHttpError(401, "Invalid or expired session."));

    const session = user.sessions.find((item) => item.tokenHash === tokenHash);

    if (!session)
      return next(createHttpError(401, "Invalid or expired session."));

    if (session.expiresAt <= new Date()) {
      user.sessions = user.sessions.filter(
        (item) => item.tokenHash !== tokenHash,
      );

      await user.save();

      return next(createHttpError(401, "Session has expired."));
    }

    session.lastUsedAt = new Date();

    await user.save();

    req.user = user;
    req.sessionTokenHash = tokenHash;

    next();
  } catch (error) {
    next(error);
  }
}

module.exports = authenticate;
