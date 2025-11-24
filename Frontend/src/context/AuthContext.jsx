import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await api.get('/users/current-user');
      setUser(response.data.data);
    } catch (err) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const register = async (formData) => {
    try {
      setError(null);
      const data = new FormData();
      data.append('fullName', formData.fullName);
      data.append('username', formData.username);
      data.append('email', formData.email);
      data.append('password', formData.password);
      data.append('avatar', formData.avatar);
      if (formData.coverImage) data.append('coverImage', formData.coverImage);

      const response = await api.post('/users/register', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setUser(response.data.data);
      return response.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Registration failed';
      setError(message);
      throw new Error(message);
    }
  };

  const login = async (credentials) => {
    try {
      setError(null);
      const response = await api.post('/users/login', credentials);
      const { user: userData, accessToken } = response.data.data;
      localStorage.setItem('accessToken', accessToken);
      setUser(userData);
      return response.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed';
      setError(message);
      throw new Error(message);
    }
  };

  const logout = async () => {
    try {
      await api.post('/users/logout');
      setUser(null);
      localStorage.removeItem('accessToken');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const updateProfile = async (updateData) => {
    try {
      setError(null);
      const response = await api.patch('/users/update-profile', updateData);
      setUser(response.data.data);
      return response.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Update failed';
      setError(message);
      throw new Error(message);
    }
  };

  const updateAvatar = async (file) => {
    try {
      setError(null);
      const formData = new FormData();
      formData.append('avatar', file);

      const response = await api.patch('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setUser(response.data.data);
      return response.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Avatar update failed';
      setError(message);
      throw new Error(message);
    }
  };

  const updateCoverImage = async (file) => {
    try {
      setError(null);
      const formData = new FormData();
      formData.append('coverImage', file);

      const response = await api.patch('/users/cover-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setUser(response.data.data);
      return response.data.data;
    } catch (err) {
      const message = err.response?.data?.message || 'Cover image update failed';
      setError(message);
      throw new Error(message);
    }
  };

  const changePassword = async (oldPassword, newPassword) => {
    try {
      setError(null);
      await api.patch('/users/change-password', { oldPassword, newPassword });
      return true;
    } catch (err) {
      const message = err.response?.data?.message || 'Password change failed';
      setError(message);
      throw new Error(message);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        register,
        login,
        logout,
        updateProfile,
        updateAvatar,
        updateCoverImage,
        changePassword,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};