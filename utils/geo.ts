import { GeoLocation } from '../types';

/**
 * Calculates the distance between two coordinates in meters.
 * Uses the Haversine formula.
 */
export const calculateDistanceMeters = (
  loc1: GeoLocation,
  loc2: GeoLocation
): number => {
  const R = 6371e3; // Earth's radius in meters
  const lat1 = (loc1.lat * Math.PI) / 180;
  const lat2 = (loc2.lat * Math.PI) / 180;
  const deltaLat = ((loc2.lat - loc1.lat) * Math.PI) / 180;
  const deltaLng = ((loc2.lng - loc1.lng) * Math.PI) / 180;

  const a =
    Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2) +
    Math.cos(lat1) *
      Math.cos(lat2) *
      Math.sin(deltaLng / 2) *
      Math.sin(deltaLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
};

/**
 * Checks if a location is within a project's radius.
 */
export const isWithinPerimeter = (
  userLoc: GeoLocation,
  projectLoc: GeoLocation,
  radius: number
): boolean => {
  const distance = calculateDistanceMeters(userLoc, projectLoc);
  return distance <= radius;
};