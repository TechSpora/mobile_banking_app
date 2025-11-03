import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Text, Card, Chip, SegmentedButtons } from 'react-native-paper';
import { useSocket } from '../context/SocketContext';
import api from '../config/api';

const TransactionsScreen = () => {
  const { socket } = useSocket();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadTransactions();
    
    if (socket) {
      socket.on('transaction-update', () => {
        loadTransactions();
      });
      
      return () => {
        socket.off('transaction-update');
      };
    }
  }, [socket, filter]);

  const loadTransactions = async () => {
    try {
      const response = await api.get('/transactions?limit=50');
      let filtered = response.data;
      
      if (filter !== 'all') {
        filtered = filtered.filter(t => t.type === filter);
      }
      
      setTransactions(filtered);
    } catch (error) {
      console.error('Load transactions error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadTransactions();
  };

  const getTransactionIcon = (type) => {
    switch (type) {
      case 'deposit':
        return 'arrow-down';
      case 'withdrawal':
        return 'arrow-up';
      case 'transfer':
        return 'swap-horizontal';
      case 'payment':
        return 'credit-card';
      default:
        return 'circle';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return '#10b981';
      case 'pending':
        return '#f59e0b';
      case 'failed':
        return '#ef4444';
      default:
        return '#666';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Transactions</Text>
        
        <SegmentedButtons
          value={filter}
          onValueChange={setFilter}
          buttons={[
            { value: 'all', label: 'All' },
            { value: 'deposit', label: 'Deposit' },
            { value: 'withdrawal', label: 'Withdraw' },
            { value: 'transfer', label: 'Transfer' },
          ]}
          style={styles.filter}
        />
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {transactions.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content>
              <Text style={styles.emptyText}>No transactions found</Text>
            </Card.Content>
          </Card>
        ) : (
          transactions.map((transaction) => (
            <Card key={transaction._id} style={styles.transactionCard}>
              <Card.Content>
                <View style={styles.transactionHeader}>
                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionDescription}>
                      {transaction.description}
                    </Text>
                    <View style={styles.transactionMeta}>
                      <Text style={styles.transactionDate}>
                        {new Date(transaction.createdAt).toLocaleDateString()}
                      </Text>
                      <Text style={styles.transactionTime}>
                        {new Date(transaction.createdAt).toLocaleTimeString()}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.transactionAmountContainer}>
                    <Text
                      style={[
                        styles.transactionAmount,
                        (transaction.type === 'deposit' || transaction.type === 'transfer')
                          ? styles.positiveAmount
                          : styles.negativeAmount,
                      ]}
                    >
                      {(transaction.type === 'deposit' || transaction.type === 'transfer')
                        ? '+'
                        : '-'}${transaction.amount.toFixed(2)}
                    </Text>
                  </View>
                </View>
                <View style={styles.transactionFooter}>
                  <Chip
                    icon={getTransactionIcon(transaction.type)}
                    style={styles.typeChip}
                  >
                    {transaction.type}
                  </Chip>
                  <Chip
                    style={[
                      styles.statusChip,
                      { backgroundColor: getStatusColor(transaction.status) + '20' },
                    ]}
                    textStyle={{ color: getStatusColor(transaction.status) }}
                  >
                    {transaction.status}
                  </Chip>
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
  header: {
    padding: 20,
    backgroundColor: '#ffffff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2563eb',
    marginBottom: 16,
  },
  filter: {
    marginTop: 8,
  },
  scrollView: {
    flex: 1,
  },
  transactionCard: {
    margin: 16,
    marginTop: 8,
    elevation: 2,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionDescription: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  transactionMeta: {
    flexDirection: 'row',
    gap: 12,
  },
  transactionDate: {
    fontSize: 12,
    color: '#666',
  },
  transactionTime: {
    fontSize: 12,
    color: '#666',
  },
  transactionAmountContainer: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  positiveAmount: {
    color: '#10b981',
  },
  negativeAmount: {
    color: '#ef4444',
  },
  transactionFooter: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  typeChip: {
    backgroundColor: '#e5e7eb',
  },
  statusChip: {
    marginLeft: 'auto',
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

export default TransactionsScreen;

