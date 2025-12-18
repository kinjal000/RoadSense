import { io } from 'socket.io-client';

// Socket.io server URL (same as backend)
const SOCKET_URL = 'http://localhost:4000';

// Singleton socket instance
let socket = null;

// Get or create socket connection
export const getSocket = () => {
  if (!socket) {
    // Create new socket with WebSocket transport
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });

    // Connection event handlers (for debugging)
    socket.on('connect', () => console.log('Socket connected:', socket.id));
    socket.on('disconnect', () => console.log('Socket disconnected'));
    socket.on('connect_error', (err) => console.error('Socket error:', err));
  }
  return socket;
};

// Disconnect and cleanup socket
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
