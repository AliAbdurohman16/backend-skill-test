const Order = require("../../models/Order");
const Truck = require("../../models/Truck");
const createHttpError = require("http-errors");
const { calculateDistanceInMeters } = require("../../utils/geo");

async function getTruckOrderDistance(req, res, next) {
  try {
    const truck = await Truck.findOne({
      _id: req.params.truckId,
      owner: req.user._id,
    });

    if (!truck) return next(createHttpError(404, "Truck not found."));

    const order = await Order.findOne({
      _id: req.params.orderId,
      user: req.user._id,
    });

    if (!order) return next(createHttpError(404, "Order not found."));

    const [truckLng, truckLat] = truck.location.coordinates;

    const [destinationLng, destinationLat] = order.destination.coordinates;

    const distanceMeters = calculateDistanceInMeters(
      {
        lng: truckLng,
        lat: truckLat,
      },
      {
        lng: destinationLng,
        lat: destinationLat,
      },
    );

    res.status(200).json({
      status: "success",
      message:
        "Distance between truck and order destination calculated successfully.",
      data: {
        truckId: truck._id,
        orderId: order._id,
        distance: {
          meters: Number(distanceMeters.toFixed(2)),
          kilometers: Number((distanceMeters / 1000).toFixed(3)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getTruckOrderDistance };
