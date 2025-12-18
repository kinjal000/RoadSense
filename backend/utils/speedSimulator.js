// backend/utils/speedSimulator.js

const Road = require("../models/Road");
const {
  generateNextSpeed,
  getCongestionLevel
} = require("./trafficEngine");

module.exports = function startSpeedSimulator(io) {
  console.log("Traffic simulation engine started");

  const SAVE_INTERVAL = 5; // persist history every 5 ticks
  let tick = 0;

  setInterval(async () => {
    try {
      const roads = await Road.find();
      const bulkOps = [];

      for (const road of roads) {
        const oldSpeed = road.currentSpeed || 40;
        const newSpeed = generateNextSpeed(oldSpeed);
        const congestion = getCongestionLevel(newSpeed);

        // Emit LIVE update (real-time)
        io.emit("speedUpdate", {
          roadId: road._id,
          speed: newSpeed,
          congestionLevel: congestion,
          timestamp: new Date()
        });

        // Prepare DB update
        const update = {
          currentSpeed: newSpeed,
          congestionLevel: congestion
        };

        // Save history periodically
        if (tick % SAVE_INTERVAL === 0) {
          update.$push = {
            history: {
              speed: newSpeed,
              congestionLevel: congestion,
              timestamp: new Date()
            }
          };
        }

        bulkOps.push({
          updateOne: {
            filter: { _id: road._id },
            update
          }
        });
      }

      if (bulkOps.length) {
        await Road.bulkWrite(bulkOps, { ordered: false });
      }

      tick++;
    } catch (err) {
      console.error("Traffic simulator error:", err);
    }
  }, Number(process.env.SIMULATOR_INTERVAL_MS || 2000));
};
