async function logout(req, res, next) {
  try {
    req.user.sessions = req.user.sessions.filter(
      (session) => session.tokenHash !== req.sessionTokenHash,
    );

    await req.user.save();

    res.status(200).json({
      status: "success",
      message: "User logged out successfully",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { logout };
