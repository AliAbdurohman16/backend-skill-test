const Order = require("../../models/Order");
const createHttpError = require("http-errors");

const STATUS_TRANSITIONS = {
  created: "start",
  start: "done",
  done: null,
};

async function updateOrderStatus(req, res, next) {
  try {
    const { status } = req.body;

    if (!["created", "start", "done"].includes(status)) {
      return next(createHttpError(400, "Invalid order status."));
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!order) return next(createHttpError(404, "Order not found."));

    const expectedStatus = STATUS_TRANSITIONS[order.status];

    if (expectedStatus !== status) {
      return next(
        createHttpError(
          400,
          `Invalid status transition. Order status "${order.status}" can only change to "${expectedStatus}".`,
        ),
      );
    }

    order.status = status;

    await order.save();

    res.status(200).json({
      status: "success",
      message: "Order status updated successfully",
      data: order,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { updateOrderStatus };
