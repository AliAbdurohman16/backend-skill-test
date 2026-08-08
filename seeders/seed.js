require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const connectDB = require("../config/database");

const User = require("../models/User");
const Truck = require("../models/Truck");
const Order = require("../models/Order");

async function seed() {
  try {
    console.log("🌱 Starting database seed...");

    // ===========================
    // Connect to MongoDB
    // ===========================
    await connectDB();

    console.log("✅ MongoDB connected");

    // ===========================
    // Clear existing data
    // ===========================
    await Order.deleteMany({});
    await Truck.deleteMany({});
    await User.deleteMany({});

    console.log("🗑️ Existing data cleared");

    // ===========================
    // Password
    // ===========================
    const password = "Password123!";

    const hashedPassword = await bcrypt.hash(password, 12);

    // ===========================
    // Create Users
    // ===========================
    const users = await User.insertMany([
      {
        fullname: "Ali Abdurohman",
        username: "aliabdurohman",
        password: hashedPassword,
        sessions: [],
      },
      {
        fullname: "John Doe",
        username: "johndoe",
        password: hashedPassword,
        sessions: [],
      },
    ]);

    const [ali, john] = users;

    console.log(`👤 Created ${users.length} users`);

    // ===========================
    // Create Trucks
    // ===========================
    const trucks = await Truck.insertMany([
      {
        policeNumber: "B 4567 ABC",
        truckType: "Truck Container",
        location: {
          type: "Point",
          coordinates: [106.865, -6.1751],
        },
        owner: ali._id,
      },

      {
        policeNumber: "B 7890 XYZ",
        truckType: "Box Truck",
        location: {
          type: "Point",
          coordinates: [106.82, -6.19],
        },
        owner: ali._id,
      },

      {
        policeNumber: "D 1234 DEF",
        truckType: "Pickup Truck",
        location: {
          type: "Point",
          coordinates: [107.6098, -6.9147],
        },
        owner: john._id,
      },
    ]);

    const [aliTruck1, aliTruck2, johnTruck] = trucks;

    console.log(`🚚 Created ${trucks.length} trucks`);

    // ===========================
    // Create Orders
    // ===========================
    const orders = await Order.insertMany([
      {
        status: "created",
        item: "Electronic Equipment",
        destination: {
          type: "Point",
          coordinates: [106.865, -6.1751],
        },
        user: ali._id,
        truck: aliTruck1._id,
      },

      {
        status: "start",
        item: "Office Furniture",
        destination: {
          type: "Point",
          coordinates: [106.82, -6.19],
        },
        user: ali._id,
        truck: aliTruck2._id,
      },

      {
        status: "done",
        item: "Computer Equipment",
        destination: {
          type: "Point",
          coordinates: [106.8456, -6.2088],
        },
        user: ali._id,
        truck: aliTruck1._id,
      },

      {
        status: "created",
        item: "Industrial Equipment",
        destination: {
          type: "Point",
          coordinates: [107.6098, -6.9147],
        },
        user: john._id,
        truck: johnTruck._id,
      },
    ]);

    console.log(`📦 Created ${orders.length} orders`);

    // ===========================
    // Summary
    // ===========================
    console.log("\n=================================");
    console.log("🌱 Seed completed successfully");
    console.log("=================================");

    console.log("\nUsers:");
    console.log("1. aliabdurohman / Password123!");
    console.log("2. johndoe / Password123!");

    console.log("\nTrucks:");
    trucks.forEach((truck) => {
      console.log(`- ${truck.policeNumber} (${truck._id})`);
    });

    console.log("\nOrders:");
    orders.forEach((order) => {
      console.log(`- ${order.item} [${order.status}] (${order._id})`);
    });

    console.log("\n=================================");
  } catch (error) {
    console.error("❌ Seed failed:", error);

    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();

    console.log("🔌 MongoDB connection closed");
  }
}

seed();
