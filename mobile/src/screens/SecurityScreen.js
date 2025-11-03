import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { Text, Card, Button, Switch, Chip } from 'react-native-paper';
import { useAuth } from '../context/AuthContext';
import * as LocalAuthentication from 'expo-local-authentication';
import api from '../config/api';

const SecurityScreen = () => {
  const { user, enableBiometric, biometricEnabled } = useAuth();
  const [securityEvents, setSecurityEvents] = useState([]);
  const [securitySummary, setSecuritySummary] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [biometricSupported, setBiometricSupported] = useState(false);

  useEffect(() => {
    checkBiometricSupport();
    loadSecurityData();
  }, []);

  const checkBiometricSupport = async () => {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      setBiometricSupported(hasHardware && isEnrolled);
    } catch (error) {
      console.error('Biometric check error:', error);
    }
  };

  const loadSecurityData = async () => {
    try {
      const [eventsRes, summaryRes] = await Promise.all([
        api.get('/security/events?limit=20'),
        api.get('/security/summary'),
      ]);

      setSecurityEvents(eventsRes.data);
      setSecuritySummary(summaryRes.data);
    } catch (error) {
      console.error('Load security data error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadSecurityData();
  };

  const handleEnableBiometric = async () => {
    if (!biometricSupported) {
      Alert.alert('Not Supported', 'Biometric authentication is not available on this device');
      return;
    }

    const result = await enableBiometric();
    if (result.success) {
      Alert.alert('Success', 'Biometric authentication enabled');
    } else {
      Alert.alert('Error', result.message);
    }
  };

  const getEventSeverityColor = (severity) => {
    switch (severity) {
      case 'critical':
        return '#ef4444';
      case 'high':
        return '#f59e0b';
      case 'medium':
        return '#fbbf24';
      case 'low':
        return '#10b981';
      default:
        return '#666';
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.header}>
          <Text style={styles.title}>Security</Text>
        </View>

        <Card style={styles.card}>
          <Card.Content>
            <View style={styles.biometricSection}>
              <View style={styles.biometricInfo}>
                <Text style={styles.biometricTitle}>Biometric Authentication</Text>
                <Text style={styles.biometricSubtitle}>
                  Use fingerprint or face recognition to secure your account
                </Text>
              </View>
              {biometricEnabled ? (
                <Chip icon="checkmark-circle" style={styles.enabledChip}>
                  Enabled
                </Chip>
              ) : (
                <Button
                  mode="outlined"
                  onPress={handleEnableBiometric}
                  disabled={!biometricSupported}
                  icon="fingerprint"
                >
                  Enable
                </Button>
              )}
            </View>
          </Card.Content>
        </Card>

        {securitySummary && (
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.sectionTitle}>Security Summary</Text>
              <View style={styles.summaryGrid}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>{securitySummary.totalEvents}</Text>
                  <Text style={styles.summaryLabel}>Total Events</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={[styles.summaryValue, styles.suspiciousValue]}>
                    {securitySummary.suspiciousEvents}
                  </Text>
                  <Text style={styles.summaryLabel}>Suspicious</Text>
                </View>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryValue}>{securitySummary.recentFailedLogins}</Text>
                  <Text style={styles.summaryLabel}>Failed Logins (24h)</Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Security Events</Text>
          {securityEvents.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Card.Content>
                <Text style={styles.emptyText}>No security events</Text>
              </Card.Content>
            </Card>
          ) : (
            securityEvents.map((event) => (
              <Card key={event._id} style={styles.eventCard}>
                <Card.Content>
                  <View style={styles.eventHeader}>
                    <Text style={styles.eventType}>{event.eventType}</Text>
                    <Chip
                      style={[
                        styles.severityChip,
                        { backgroundColor: getEventSeverityColor(event.severity) + '20' },
                      ]}
                      textStyle={{ color: getEventSeverityColor(event.severity) }}
                    >
                      {event.severity}
                    </Chip>
                  </View>
                  <Text style={styles.eventDate}>
                    {new Date(event.createdAt).toLocaleString()}
                  </Text>
                  {event.ipAddress && (
                    <Text style={styles.eventDetail}>IP: {event.ipAddress}</Text>
                  )}
                </Card.Content>
              </Card>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 20,
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  card: {
    margin: 16,
    marginTop: 8,
    elevation: 2,
  },
  biometricSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  biometricInfo: {
    flex: 1,
    marginRight: 16,
  },
  biometricTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  biometricSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  enabledChip: {
    backgroundColor: '#d1fae5',
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  summaryGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  suspiciousValue: {
    color: '#ef4444',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  eventCard: {
    marginBottom: 12,
    elevation: 1,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  eventType: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  severityChip: {
    marginLeft: 8,
  },
  eventDate: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  eventDetail: {
    fontSize: 12,
    color: '#666',
  },
  emptyCard: {
    marginTop: 8,
    elevation: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    padding: 20,
  },
});

export default SecurityScreen;

