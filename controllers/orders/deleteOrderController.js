const Order = require("../../models/Order");
const createHttpError = require("http-errors");

async function deleteOrder(req, res, next) {
  try {
    const order = await Order.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!order) return next(createHttpError(404, "Order not found."));

    res.status(200).json({
      status: "success",
      message: "Order deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { deleteOrder };
