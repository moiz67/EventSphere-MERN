import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user, token } = useAuth();
  const userId = user?._id;

  useEffect(() => {
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    const configuredSocketUrl = import.meta.env.VITE_SOCKET_URL?.trim();
    const apiUrl = import.meta.env.VITE_API_URL?.trim()?.replace(/\/api\/?$/, '');
    const socketUrl = configuredSocketUrl || apiUrl || (isLocal ? `http://${window.location.hostname}:5000` : null);

    // Never fall back to the Vercel frontend origin in production.
    if (!socketUrl) {
      console.error('Socket.IO URL is missing. Set VITE_SOCKET_URL to your backend URL.');
      setSocket(null);
      return;
    }

    const newSocket = io(socketUrl, {
      auth: { token: token || localStorage.getItem('eventsphere_token') },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      timeout: 10000
    });

    newSocket.on('connect', () => {
      if (userId) {
        newSocket.emit('join_user', userId);
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [userId, token]);

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
