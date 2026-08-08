module.exports = {
  ...require("./getTrucksController"),
  ...require("./createTruckController"),
  ...require("./getTruckController"),
  ...require("./updateTruckController"),
  ...require("./deleteTruckController"),
  ...require("./updateTruckLocationController"),
  ...require("./getTruckOrderDistanceController"),
};
