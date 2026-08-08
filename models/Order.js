const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ["created", "start", "done"],
      default: "created",
      required: true,
    },
    item: {
      type: String,
      required: true,
    },
    destination: {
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

          message: "Destination coordinates must be [lng, lat].",
        },
      },
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    truck: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Truck",
      default: null,
      index: true,
    },
  },
  { timestamps: true },
);

// Geospatial index
orderSchema.index({ destination: "2dsphere" });

module.exports = mongoose.model("Order", orderSchema);
