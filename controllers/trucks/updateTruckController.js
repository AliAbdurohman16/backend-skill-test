const Truck = require("../../models/Truck");
const createHttpError = require("http-errors");

async function updateTruck(req, res, next) {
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

    const truck = await Truck.findOne({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!truck) return next(createHttpError(404, "Truck not found."));

    truck.policeNumber = policeNumber.toUpperCase();
    truck.truckType = truckType;
    truck.location = {
      type: "Point",
      coordinates: [location.lng, location.lat],
    };

    await truck.save();

    res.status(200).json({
      status: "success",
      message: "Truck updated successfully.",
      data: truck,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { updateTruck };
