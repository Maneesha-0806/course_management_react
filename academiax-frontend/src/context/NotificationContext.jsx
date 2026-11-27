/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import apiClient from '../services/apiClient';
import { createSocket } from '../services/socketClient';
import { AuthContext } from './AuthContext';

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let socket;
    if (!user) {
      setNotifications([]);
      setLoading(false);
      return undefined;
    }

    const fetchNotifications = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get('/notifications');
        setNotifications(response.data.notifications || []);
        setError('');
      } catch (requestError) {
        console.error('Failed to fetch notifications:', requestError);
        setError('Unable to load notifications.');
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
    socket = createSocket();
    socket.on('notification:received', (notification) => {
      setNotifications((previous) => [notification, ...previous]);
    });

    return () => socket.disconnect();
  }, [user]);

  const markAsRead = async (id) => {
    try {
      const response = await apiClient.patch(`/notifications/${id}/read`);
      setNotifications((previous) => previous.map((notification) => (
        notification._id === id ? response.data.notification : notification
      )));
    } catch (requestError) {
      console.error('Failed to mark notification as read:', requestError);
    }
  };

  return (
    <NotificationContext.Provider value={{ notifications, loading, error, markAsRead }}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
