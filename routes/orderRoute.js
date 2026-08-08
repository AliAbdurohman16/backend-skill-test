const express = require("express");
const authenticate = require("../middlewares/auth");
const {
  getOrders,
  getOrder,
  createOrder,
  updateOrder,
  updateOrderStatus,
  deleteOrder,
} = require("../controllers/orders");
const router = express.Router();

router.route("/").get(authenticate, getOrders);
router.route("/:id").get(authenticate, getOrder);
router.route("/").post(authenticate, createOrder);
router.route("/:id").patch(authenticate, updateOrder);
router.route("/:id").delete(authenticate, deleteOrder);
router.route("/:id/status").patch(authenticate, updateOrderStatus);

module.exports = router;
