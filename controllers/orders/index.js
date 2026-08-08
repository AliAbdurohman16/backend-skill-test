module.exports = {
  ...require("./getOrdersController"),
  ...require("./createOrderController"),
  ...require("./getOrderController"),
  ...require("./updateOrderController"),
  ...require("./deleteOrderController"),
  ...require("./updateOrderStatusController"),
};
