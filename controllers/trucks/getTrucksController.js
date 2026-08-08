const Truck = require("../../models/Truck");

async function getTrucks(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { policeNumber, truckType, createdAt } = req.query;
    const filter = { owner: req.user._id };

    if (policeNumber) filter.policeNumber = policeNumber;
    if (truckType) filter.truckType = truckType;

    if (createdAt) {
      const date = new Date(createdAt);
      filter.createdAt = {
        $gte: new Date(date.setHours(0, 0, 0, 0)),
        $lte: new Date(date.setHours(23, 59, 59, 999)),
      };
    }

    const totalTrucks = await Truck.countDocuments(filter);

    const trucks = await Truck.find(filter).sort({
      createdAt: -1,
    });

    const totalPages = Math.ceil(totalTrucks / limit);

    const baseUrl = process.env.SERVER_URL + "/api/trucks";

    const nextPage = page < totalPages ? page + 1 : null;
    const prevPage = page > 1 ? page - 1 : null;

    res.status(200).json({
      status: "success",
      message: "All trucks retrieved successfully.",
      pagination: {
        totalTrucks,
        currentPage: page,
        totalPages,
        limit,
        hasNextPage: nextPage !== null,
        hasPrevPage: prevPage !== null,
        nextPageUrl: nextPage
          ? `${baseUrl}?page=${nextPage}&limit=${limit}`
          : null,
        prevPageUrl: prevPage
          ? `${baseUrl}?page=${prevPage}&limit=${limit}`
          : null,
      },
      data: trucks,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getTrucks };
