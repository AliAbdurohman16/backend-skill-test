const Order = require("../../models/Order");
const createHttpError = require("http-errors");

async function getOrder(req, res, next) {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    })
      .populate("truck", "policeNumber truckType location")
      .sort({
        createdAt: -1,
      });

    if (!order) return next(createHttpError(404, "Order not found."));

    res.status(200).json({
      status: "success",
      message: "Order retrieved successfully.",
      data: order,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getOrder };
