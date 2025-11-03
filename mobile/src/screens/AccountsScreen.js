import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Text, Card, Button, FAB } from 'react-native-paper';
import api from '../config/api';

const AccountsScreen = () => {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      const response = await api.get('/accounts');
      setAccounts(response.data);
    } catch (error) {
      console.error('Load accounts error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadAccounts();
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
          <Text style={styles.title}>My Accounts</Text>
        </View>

        {accounts.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Text style={styles.emptyText}>No accounts found</Text>
            </Card.Content>
          </Card>
        ) : (
          accounts.map((account) => (
            <Card key={account._id} style={styles.accountCard}>
              <Card.Content>
                <View style={styles.accountHeader}>
                  <View>
                    <Text style={styles.accountType}>
                      {account.accountType.charAt(0).toUpperCase() +
                        account.accountType.slice(1)}
                    </Text>
                    <Text style={styles.accountNumber}>{account.accountNumber}</Text>
                  </View>
                  <Text style={styles.accountBalance}>
                    ${account.balance.toFixed(2)}
                  </Text>
                </View>
                <View style={styles.accountFooter}>
                  <Text style={styles.currency}>{account.currency}</Text>
                  <Text
                    style={[
                      styles.status,
                      account.isActive ? styles.activeStatus : styles.inactiveStatus,
                    ]}
                  >
                    {account.isActive ? 'Active' : 'Inactive'}
                  </Text>
                </View>
              </Card.Content>
            </Card>
          ))
        )}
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
  accountCard: {
    margin: 16,
    elevation: 3,
  },
  accountHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  accountType: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  accountNumber: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  accountBalance: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  accountFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e5e5',
  },
  currency: {
    fontSize: 12,
    color: '#666',
  },
  status: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  activeStatus: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
  },
  inactiveStatus: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
  },
  emptyCard: {
    margin: 16,
    elevation: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    padding: 20,
  },
});

export default AccountsScreen;

