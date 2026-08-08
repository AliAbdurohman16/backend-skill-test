const mongoose = require("mongoose");

const truckSchema = new mongoose.Schema(
  {
    policeNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },
    truckType: {
      type: String,
      required: true,
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: function (value) {
            return (
              value.length === 2 &&
              value[0] >= -180 &&
              value[0] <= 180 &&
              value[1] >= -90 &&
              value[1] <= 90
            );
          },

          message: "Location coordinates must be [lng, lat].",
        },
      },
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true },
);

// Geospatial index
truckSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Truck", truckSchema);
