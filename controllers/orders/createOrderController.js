const Order = require("../../models/Order");
const Truck = require("../../models/Truck");
const createHttpError = require("http-errors");

async function createOrder(req, res, next) {
  try {
    const { item, destination, truck } = req.body;

    if (!item) return next(createHttpError(400, "Item is required."));

    if (
      !destination ||
      typeof destination.lat !== "number" ||
      typeof destination.lng !== "number"
    ) {
      return next(
        createHttpError(400, "Destination with valid lat and lng is required."),
      );
    }

    if (destination.lat < -90 || destination.lat > 90) {
      return next(createHttpError(400, "Latitude must be between -90 and 90."));
    }

    if (destination.lng < -180 || destination.lng > 180) {
      return next(
        createHttpError(400, "Longitude must be between -180 and 180."),
      );
    }

    if (truck) {
      const truckExists = await Truck.exists({
        _id: truck,
        owner: req.user._id,
      });

      if (!truckExists) return next(createHttpError(404, "Truck not found."));
    }

    const order = await Order.create({
      item,
      destination: {
        type: "Point",
        coordinates: [destination.lng, destination.lat],
      },
      user: req.user._id,
      truck,
      status: "created",
    });

    res.status(201).json({
      status: "success",
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { createOrder };
