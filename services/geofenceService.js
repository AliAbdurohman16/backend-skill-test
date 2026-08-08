const GeoEvent = require("../models/GeoEvent");
const { calculateDistanceInMeters } = require("../utils/geo");

const GEOFENCE_RADIUS_METERS = process.env.GEOFENCE_RADIUS_METERS || 100;

async function processGeofence({ truck, order }) {
  if (!order) return null;

  const [truckLng, truckLat] = truck.location.coordinates;
  const [destinationLng, destinationLat] = order.destination.coordinates;

  const distanceMeters = calculateDistanceInMeters(
    { lng: truckLng, lat: truckLat },
    { lng: destinationLng, lat: destinationLat },
  );

  const isInside = distanceMeters <= GEOFENCE_RADIUS_METERS;

  const previousEvent = await GeoEvent.findOne({
    truck: truck._id,
    order: order._id,
  }).sort({ createdAt: -1 });

  const wasInside = previousEvent?.type === "arrival";

  let eventType = null;

  if (isInside && !wasInside) eventType = "arrival";
  if (!isInside && wasInside) eventType = "departure";

  if (eventType) {
    await GeoEvent.create({
      truck: truck._id,
      order: order._id,
      type: eventType,
      distanceMeters,
    });
  }

  return { distanceMeters, isInside, eventType };
}

module.exports = { processGeofence, GEOFENCE_RADIUS_METERS };
