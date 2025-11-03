import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Text, Card, Button } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api from '../config/api';

const DashboardScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { socket } = useSocket();
  const [accounts, setAccounts] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [totalBalance, setTotalBalance] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadData();
    
    if (socket) {
      socket.on('transaction-update', (data) => {
        loadData();
      });
      
      socket.on('notification', (data) => {
        // Handle push notification
        console.log('Notification received:', data);
      });
      
      return () => {
        socket.off('transaction-update');
        socket.off('notification');
      };
    }
  }, [socket]);

  const loadData = async () => {
    try {
      const [accountsRes, transactionsRes] = await Promise.all([
        api.get('/accounts'),
        api.get('/transactions?limit=5')
      ]);

      setAccounts(accountsRes.data);
      setRecentTransactions(transactionsRes.data);
      
      const total = accountsRes.data.reduce((sum, acc) => sum + acc.balance, 0);
      setTotalBalance(total);
    } catch (error) {
      console.error('Load data error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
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
          <Text style={styles.greeting}>Hello, {user?.fullName}</Text>
          <Text style={styles.subtitle}>Your Account Summary</Text>
        </View>

        <Card style={styles.balanceCard}>
          <Card.Content>
            <Text style={styles.balanceLabel}>Total Balance</Text>
            <Text style={styles.balanceAmount}>${totalBalance.toFixed(2)}</Text>
          </Card.Content>
        </Card>

        <View style={styles.quickActions}>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('Transfer')}
            style={styles.actionButton}
            icon="swap-horizontal"
          >
            Transfer
          </Button>
          <Button
            mode="contained"
            onPress={() => navigation.navigate('Payment')}
            style={styles.actionButton}
            icon="credit-card"
          >
            Pay
          </Button>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Accounts</Text>
          {accounts.map((account) => (
            <Card key={account._id} style={styles.accountCard}>
              <Card.Content>
                <View style={styles.accountRow}>
                  <View>
                    <Text style={styles.accountType}>
                      {account.accountType.charAt(0).toUpperCase() + account.accountType.slice(1)}
                    </Text>
                    <Text style={styles.accountNumber}>{account.accountNumber}</Text>
                  </View>
                  <Text style={styles.accountBalance}>
                    ${account.balance.toFixed(2)}
                  </Text>
                </View>
              </Card.Content>
            </Card>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
          {recentTransactions.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Card.Content>
                <Text style={styles.emptyText}>No transactions yet</Text>
              </Card.Content>
            </Card>
          ) : (
            recentTransactions.map((transaction) => (
              <Card key={transaction._id} style={styles.transactionCard}>
                <Card.Content>
                  <View style={styles.transactionRow}>
                    <View style={styles.transactionInfo}>
                      <Text style={styles.transactionDescription}>
                        {transaction.description}
                      </Text>
                      <Text style={styles.transactionDate}>
                        {new Date(transaction.createdAt).toLocaleDateString()}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.transactionAmount,
                        transaction.type === 'deposit' || transaction.type === 'transfer'
                          ? styles.positiveAmount
                          : styles.negativeAmount,
                      ]}
                    >
                      {transaction.type === 'deposit' || transaction.type === 'transfer'
                        ? '+'
                        : '-'}${transaction.amount.toFixed(2)}
                    </Text>
                  </View>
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
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  balanceCard: {
    margin: 20,
    backgroundColor: '#2563eb',
  },
  balanceLabel: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 8,
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 8,
  },
  section: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  accountCard: {
    marginBottom: 12,
    elevation: 2,
  },
  accountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  accountType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  accountNumber: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  accountBalance: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  transactionCard: {
    marginBottom: 8,
    elevation: 1,
  },
  transactionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  transactionDate: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  positiveAmount: {
    color: '#10b981',
  },
  negativeAmount: {
    color: '#ef4444',
  },
  emptyCard: {
    elevation: 1,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    padding: 20,
  },
});

export default DashboardScreen;

