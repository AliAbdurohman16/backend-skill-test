const Truck = require("../../models/Truck");
const createHttpError = require("http-errors");

async function createTruck(req, res, next) {
  try {
    const { policeNumber, truckType, location } = req.body;

    if (!policeNumber)
      return next(createHttpError(400, "Police number is required."));

    if (!truckType)
      return next(createHttpError(400, "Truck type is required."));

    if (
      !location ||
      typeof location.lat !== "number" ||
      typeof location.lng !== "number"
    ) {
      return next(
        createHttpError(400, "Location with valid lat and lng is required."),
      );
    }

    if (location.lat < -90 || location.lat > 90) {
      return next(createHttpError(400, "Latitude must be between -90 and 90."));
    }

    if (location.lng < -180 || location.lng > 180) {
      return next(
        createHttpError(400, "Longitude must be between -180 and 180."),
      );
    }

    const truck = await Truck.create({
      policeNumber: policeNumber.toUpperCase(),
      truckType,
      location: {
        type: "Point",
        coordinates: [location.lng, location.lat],
      },
      owner: req.user._id,
    });

    res.status(201).json({
      status: "success",
      message: "Truck created successfully",
      data: truck,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { createTruck };
