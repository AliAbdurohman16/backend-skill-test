const Order = require("../../models/Order");

async function getOrders(req, res, next) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const { status, item, createdAt } = req.query;
    const filter = { user: req.user._id };

    if (status) filter.status = status;
    if (item) filter.item = item;

    if (createdAt) {
      const date = new Date(createdAt);
      filter.createdAt = {
        $gte: new Date(date.setHours(0, 0, 0, 0)),
        $lte: new Date(date.setHours(23, 59, 59, 999)),
      };
    }

    const totalOrders = await Order.countDocuments(filter);

    const orders = await Order.find(filter)
      .populate("truck", "policeNumber truckType location")
      .sort({
        createdAt: -1,
      });

    const totalPages = Math.ceil(totalOrders / limit);

    const baseUrl = process.env.SERVER_URL + "/api/orders";

    const nextPage = page < totalPages ? page + 1 : null;
    const prevPage = page > 1 ? page - 1 : null;

    res.status(200).json({
      status: "success",
      message: "All orders retrieved successfully.",
      pagination: {
        totalOrders,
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
      data: orders,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getOrders };
