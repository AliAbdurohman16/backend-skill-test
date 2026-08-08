const Order = require("../../models/Order");
const Truck = require("../../models/Truck");
const createHttpError = require("http-errors");
const { processGeofence } = require("../../services/geofenceService");

async function updateTruckLocation(req, res, next) {
  try {
    const { lat, lng } = req.body;

    if (typeof lat !== "number" || typeof lng !== "number")
      return next(createHttpError(400, "Valid lat and lng are required."));

    if (lat < -90 || lat > 90)
      return next(createHttpError(400, "Latitude must be between -90 and 90."));

    if (lng < -180 || lng > 180)
      return next(
        createHttpError(400, "Longitude must be between -180 and 180."),
      );

    const truck = await Truck.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!truck) return next(createHttpError(404, "Truck not found."));

    truck.location = {
      type: "Point",
      coordinates: [lng, lat],
    };

    await truck.save();

    const order = await Order.findOne({
      truck: truck._id,
      status: {
        $ne: "done",
      },
    }).sort({
      createdAt: -1,
    });

    let geofence = null;

    if (order) geofence = await processGeofence({ truck, order });

    res.status(200).json({
      status: "success",
      message: "Truck location updated successfully",
      data: {
        truck,
        order: {
          id: order._id,
          status: order.status,
        },
        geofence,
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { updateTruckLocation };
