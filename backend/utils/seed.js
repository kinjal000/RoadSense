require('dotenv').config();
const mongoose = require('mongoose');
const Road = require('../models/Road');

const MONGO = process.env.MONGODB_URI;

const sampleRoads = [
  {
    name: "Highway A1",
    coordinates: [
      [19.123, 72.835],
      [19.124, 72.836],
      [19.125, 72.837]
    ]
  },
  {
    name: "City Road 2",
    coordinates: [
      [19.130, 72.830],
      [19.131, 72.831]
    ]
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGO);
    console.log("Connected to DB");

    await Road.deleteMany();
    console.log("Old roads removed");

    await Road.insertMany(sampleRoads);
    console.log("Inserted sample roads");

    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
}

seed();
