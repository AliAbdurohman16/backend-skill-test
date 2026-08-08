const Truck = require("../../models/Truck");
const createHttpError = require("http-errors");

async function deleteTruck(req, res, next) {
  try {
    const truck = await Truck.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!truck) return next(createHttpError(404, "Truck not found."));

    res.status(200).json({
      status: "success",
      message: "Truck deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { deleteTruck };
