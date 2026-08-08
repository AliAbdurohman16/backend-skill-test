const { distance } = require("@turf/distance");
const { point } = require("@turf/helpers");

function calculateDistanceInMeters(from, to) {
  const fromPoint = point([from.lng, from.lat]);

  const toPoint = point([to.lng, to.lat]);

  return distance(fromPoint, toPoint, { units: "kilometers" }) * 1000;
}

module.exports = {
  calculateDistanceInMeters,
};
