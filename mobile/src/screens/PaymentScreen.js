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
// import { useStripe } from '@stripe/stripe-react-native';
// Note: Stripe integration requires additional setup
import { useSocket } from '../context/SocketContext';
import api from '../config/api';

const PaymentScreen = () => {
  const navigation = useNavigation();
  // const { initPaymentSheet, presentPaymentSheet } = useStripe();
  // Note: Uncomment when Stripe is properly configured
  const { socket } = useSocket();
  const [accounts, setAccounts] = useState([]);
  const [accountId, setAccountId] = useState('');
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
        setAccountId(response.data[0]._id);
      }
    } catch (error) {
      console.error('Load accounts error:', error);
    }
  };

  const handlePayment = async () => {
    if (!accountId || !amount || !description) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const paymentAmount = parseFloat(amount);
    if (isNaN(paymentAmount) || paymentAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    setLoading(true);
    try {
      // In a real implementation, you would create a payment intent on the server
      // and then use Stripe's payment sheet. For now, we'll use a simplified flow
      
      // Note: This is a simplified example. In production, you should:
      // 1. Create a payment intent on your backend
      // 2. Initialize the payment sheet with the client secret
      // 3. Present the payment sheet
      // 4. Confirm the payment on your backend

      Alert.alert(
        'Payment Processing',
        'Stripe integration requires backend setup. Please implement payment intent creation on your server.',
        [{ text: 'OK' }]
      );

      // Example simplified flow (replace with actual Stripe integration)
      /*
      const { error } = await presentPaymentSheet();
      
      if (error) {
        Alert.alert('Error', error.message);
      } else {
        // Process payment on backend
        await api.post('/transactions/payment', {
          accountId,
          amount: paymentAmount,
          description,
          token: 'stripe_token_here', // Get from Stripe
        });

        Alert.alert('Success', 'Payment completed successfully', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      }
      */
    } catch (error) {
      Alert.alert('Error', error.response?.data?.message || 'Payment failed');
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
          <Text style={styles.title}>Make Payment</Text>
        </View>

        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.label}>Account</Text>
            {accounts.map((account) => (
              <Button
                key={account._id}
                mode={accountId === account._id ? 'contained' : 'outlined'}
                onPress={() => setAccountId(account._id)}
                style={styles.accountButton}
              >
                {account.accountType} - {account.accountNumber} (${account.balance.toFixed(2)})
              </Button>
            ))}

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
              placeholder="Payment description"
            />

            <Button
              mode="contained"
              onPress={handlePayment}
              loading={loading}
              disabled={loading}
              style={styles.button}
            >
              Pay with Stripe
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

export default PaymentScreen;

