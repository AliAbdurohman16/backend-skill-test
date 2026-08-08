require("dotenv").config();

process.env.TIME_ZONE = process.env.TIME_ZONE || "UTC";

const config = Object.freeze({
  port: process.env.PORT || 3000,
  databaseURI:
    process.env.MONGODB_URI || "mongodb://localhost:27017/skill-test",
  nodeEnv: process.env.NODE_ENV || "development",
});

module.exports = config;
