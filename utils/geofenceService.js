const GeoEvent = require("../models/GeoEvent");
const { calculateDistanceInMeters } = require("../utils/geo");

const GEOFENCE_RADIUS_METERS = 100;

async function processGeofence({ truck, order }) {
  const [truckLng, truckLat] = truck.location.coordinates;

  const [destinationLng, destinationLat] = order.destination.coordinates;

  const distanceMeters = calculateDistanceInMeters(
    {
      lat: truckLat,
      lng: truckLng,
    },
    {
      lat: destinationLat,
      lng: destinationLng,
    },
  );

  const isInside = distanceMeters <= GEOFENCE_RADIUS_METERS;

  const previousEvent = await GeoEvent.findOne({
    truck: truck._id,
    order: order._id,
  }).sort({
    createdAt: -1,
  });

  const wasInside = previousEvent?.type === "arrival";

  let event = null;

  if (isInside && !wasInside) {
    event = await GeoEvent.create({
      truck: truck._id,
      order: order._id,
      type: "arrival",
      distanceMeters,
      location: truck.location,
    });
  }

  if (!isInside && wasInside) {
    event = await GeoEvent.create({
      truck: truck._id,
      order: order._id,
      type: "departure",
      distanceMeters,
      location: truck.location,
    });
  }

  return {
    event,
    insideGeofence: isInside,
    radiusMeters: GEOFENCE_RADIUS_METERS,
    distanceMeters: Number(distanceMeters.toFixed(2)),
  };
}

module.exports = {
  processGeofence,
  GEOFENCE_RADIUS_METERS,
};
