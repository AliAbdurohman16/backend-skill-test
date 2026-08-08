const express = require("express");
const router = express.Router();

router.get("/", (req, res) => {
  res.json({ message: "Hello welcome to Skill Test!" });
});

router.use("/api/auth", require("../routes/authRoute"));
router.use("/api/orders", require("../routes/orderRoute"));
router.use("/api/trucks", require("../routes/truckRoute"));

module.exports = router;
