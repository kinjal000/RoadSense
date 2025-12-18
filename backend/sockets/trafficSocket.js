const Road = require('../models/Road');
const startSpeedSimulator = require('../utils/speedSimulator');

let ioInstance = null;

function initTrafficSocket(server) {
  const { Server } = require('socket.io');

  const io = new Server(server, {
    
    cors: {
      origin: '*'
    }
  });

  ioInstance = io;

  console.log("Socket.IO initialized");

  // Start the traffic simulator when socket is ready
  startSpeedSimulator(io);

  return io;
}

module.exports = initTrafficSocket;
