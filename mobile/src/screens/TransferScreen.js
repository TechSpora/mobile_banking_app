import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Text, TextInput, Button, Card } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useSocket } from '../context/SocketContext';
import api from '../config/api';

const TransferScreen = () => {
  const navigation = useNavigation();
  const { socket } = useSocket();
  const [accounts, setAccounts] = useState([]);
  const [fromAccountId, setFromAccountId] = useState('');
  const [toAccountNumber, setToAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      const response = await api.get('/accounts');
      setAccounts(response.data);
      if (response.data.length > 0) {
        setFromAccountId(response.data[0]._id);
      }
    } catch (error) {
      console.error('Load accounts error:', error);
    }
  };

  const handleTransfer = async () => {
    if (!fromAccountId || !toAccountNumber || !amount || !description) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const transferAmount = parseFloat(amount);
    if (isNaN(transferAmount) || transferAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    const selectedAccount = accounts.find(acc => acc._id === fromAccountId);
    if (selectedAccount && selectedAccount.balance < transferAmount) {
      Alert.alert('Error', 'Insufficient funds');
      return;
    }

    setLoading(true);
    try {
      await api.post('/transactions/transfer', {
        fromAccountId,
        toAccountNumber,
        amount: transferAmount,
        description,
      });

      Alert.alert('Success', 'Transfer completed successfully', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Transfer Money</Text>
        </View>

        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.label}>From Account</Text>
            {accounts.map((account) => (
              <Button
                key={account._id}
                mode={fromAccountId === account._id ? 'contained' : 'outlined'}
                onPress={() => setFromAccountId(account._id)}
                style={styles.accountButton}
              >
                {account.accountType} - {account.accountNumber} (${account.balance.toFixed(2)})
              </Button>
            ))}

            <TextInput
              label="To Account Number"
              value={toAccountNumber}
              onChangeText={setToAccountNumber}
              mode="outlined"
              style={styles.input}
              placeholder="Enter recipient account number"
            />

            <TextInput
              label="Amount"
              value={amount}
              onChangeText={setAmount}
              mode="outlined"
              keyboardType="decimal-pad"
              style={styles.input}
              placeholder="0.00"
            />

            <TextInput
              label="Description"
              value={description}
              onChangeText={setDescription}
              mode="outlined"
              multiline
              numberOfLines={3}
              style={styles.input}
              placeholder="Add a note for this transfer"
            />

            <Button
              mode="contained"
              onPress={handleTransfer}
              loading={loading}
              disabled={loading}
              style={styles.button}
            >
              Transfer
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  card: {
    elevation: 4,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
    marginTop: 8,
  },
  accountButton: {
    marginBottom: 8,
  },
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
  },
});

export default TransferScreen;

