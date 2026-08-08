const express = require("express");
const authenticate = require("../middlewares/auth");
const {
  getTrucks,
  getTruck,
  getTruckOrderDistance,
  createTruck,
  updateTruck,
  updateTruckLocation,
  deleteTruck,
} = require("../controllers/trucks");
const router = express.Router();

router.route("/").get(authenticate, getTrucks);
router.route("/:id").get(authenticate, getTruck);
router.route("/").post(authenticate, createTruck);
router.route("/:id").patch(authenticate, updateTruck);
router.route("/:id").delete(authenticate, deleteTruck);
router.route("/:id/location").patch(authenticate, updateTruckLocation);
router
  .route("/:truckId/orders/:orderId/distance")
  .get(authenticate, getTruckOrderDistance);

module.exports = router;
