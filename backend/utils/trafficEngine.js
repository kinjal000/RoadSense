// backend/utils/trafficEngine.js

/**
 * This module represents the core traffic logic.
 * It simulates realistic traffic behavior using
 * state-based speed evolution.
 */

function clampSpeed(speed) {
  return Math.max(5, Math.min(speed, 80));
}

function getCongestionLevel(speed) {
  if (speed >= 45) return "GREEN";
  if (speed >= 25) return "YELLOW";
  return "RED";
}

function generateNextSpeed(previousSpeed) {
  const delta = Math.floor(Math.random() * 9) - 4; // -4 to +4
  const next = Math.round(previousSpeed * 0.6 + (previousSpeed + delta) * 0.4);
  return clampSpeed(next);
}

module.exports = {
  generateNextSpeed,
  getCongestionLevel
};
