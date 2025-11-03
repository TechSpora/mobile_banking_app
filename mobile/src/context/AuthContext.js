import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import api from '../config/api';

const AuthContext = createContext({});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  useEffect(() => {
    loadUser();
    checkBiometricSupport();
  }, []);

  const loadUser = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      const userData = await AsyncStorage.getItem('user');
      
      if (token && userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        setBiometricEnabled(parsedUser.biometricEnabled || false);
      }
    } catch (error) {
      console.error('Load user error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const checkBiometricSupport = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      return compatible && enrolled;
    } catch (error) {
      console.error('Biometric check error:', error);
      return false;
    }
  };

  const login = async (email, password) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token, user: userData } = response.data;
      
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      setBiometricEnabled(userData.biometricEnabled || false);
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed'
      };
    }
  };

  const register = async (email, password, fullName, phone) => {
    try {
      const response = await api.post('/auth/register', {
        email,
        password,
        fullName,
        phone
      });
      
      const { token, user: userData } = response.data;
      
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
      setBiometricEnabled(userData.biometricEnabled || false);
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed'
      };
    }
  };

  const biometricLogin = async () => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Authenticate to access your account',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false,
      });

      if (result.success) {
        // Get biometric ID from secure storage
        const biometricId = await AsyncStorage.getItem('biometricId');
        if (biometricId) {
          const response = await api.post('/auth/biometric-auth', {
            biometricId,
            deviceToken: await AsyncStorage.getItem('deviceToken')
          });
          
          const { token, user: userData } = response.data;
          
          await AsyncStorage.setItem('token', token);
          await AsyncStorage.setItem('user', JSON.stringify(userData));
          
          setUser(userData);
          
          return { success: true };
        }
      }
      
      return { success: false, message: 'Biometric authentication failed' };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Biometric authentication failed'
      };
    }
  };

  const enableBiometric = async () => {
    try {
      const biometricId = `biometric_${Date.now()}_${Math.random()}`;
      await AsyncStorage.setItem('biometricId', biometricId);
      
      await api.post('/auth/enable-biometric', { biometricId });
      
      const updatedUser = { ...user, biometricEnabled: true };
      await AsyncStorage.setItem('user', JSON.stringify(updatedUser));
      
      setUser(updatedUser);
      setBiometricEnabled(true);
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to enable biometric'
      };
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
      setUser(null);
      setBiometricEnabled(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        biometricEnabled,
        login,
        register,
        biometricLogin,
        enableBiometric,
        logout,
        checkBiometricSupport
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

