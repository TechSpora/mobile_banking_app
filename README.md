# Mobile Banking App

A secure mobile banking application built with React Native and Node.js, featuring biometric authentication, real-time transactions, and advanced security monitoring.

## Features

### 🔐 Biometric Authentication
- Fingerprint and Face ID support
- Secure local authentication
- Device-based biometric storage

### 💳 Real-time Transactions
- Deposit, withdrawal, and transfer operations
- Real-time transaction updates via WebSocket
- Transaction history with filtering

### 🔔 Push Notifications
- Real-time transaction notifications
- Security alerts
- Account activity updates

### 🛡️ Security Monitoring
- Security event logging
- Suspicious activity detection
- Failed login attempt tracking
- Account lockout protection

### 💰 Stripe Integration
- Payment processing
- Secure payment handling
- Transaction records

## Technologies

### Backend
- **Node.js** - Server runtime
- **Express** - Web framework
- **MongoDB** - Database
- **Socket.IO** - Real-time communication
- **Stripe** - Payment processing
- **JWT** - Authentication
- **bcrypt** - Password hashing

### Frontend
- **React Native** - Mobile framework
- **Expo** - Development platform
- **React Navigation** - Navigation
- **Expo Local Authentication** - Biometric auth
- **React Native Paper** - UI components
- **Axios** - HTTP client
- **Socket.IO Client** - WebSocket client
- **Stripe React Native** - Payment SDK

## Project Structure

```
banking_app/
├── server/                 # Backend server
│   ├── config/            # Configuration files
│   ├── models/            # Database models
│   ├── routes/            # API routes
│   ├── middleware/        # Express middleware
│   ├── utils/             # Utility functions
│   └── index.js           # Server entry point
├── mobile/                # React Native app
│   ├── src/
│   │   ├── screens/       # App screens
│   │   ├── context/       # React contexts
│   │   └── config/        # App configuration
│   ├── App.js             # App entry point
│   └── package.json
├── package.json
└── README.md
```

## Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- Stripe account (for payment processing)
- Expo CLI (`npm install -g expo-cli`)

### Backend Setup

1. Navigate to project root:
```bash
cd banking_app
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file:
```bash
cp .env.example .env
```

4. Update `.env` with your configuration:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/banking_app
JWT_SECRET=your-secret-key
STRIPE_SECRET_KEY=your-stripe-secret-key
```

5. Start MongoDB (if running locally)

6. Start the server:
```bash
npm run dev
```

The server will run on `http://localhost:5000`

### Mobile App Setup

1. Navigate to mobile directory:
```bash
cd mobile
```

2. Install dependencies:
```bash
npm install
```

3. Update API URL in `mobile/src/config/api.js`:
```javascript
const API_BASE_URL = 'http://YOUR_IP_ADDRESS:5000/api';
```

4. Start Expo development server:
```bash
npm start
```

5. Scan QR code with Expo Go app (iOS/Android)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/biometric-auth` - Biometric authentication
- `POST /api/auth/enable-biometric` - Enable biometric auth
- `GET /api/auth/me` - Get current user

### Accounts
- `GET /api/accounts` - Get user accounts
- `GET /api/accounts/:id` - Get account by ID
- `POST /api/accounts` - Create new account
- `GET /api/accounts/:id/balance` - Get account balance

### Transactions
- `GET /api/transactions` - Get transactions
- `GET /api/transactions/:id` - Get transaction by ID
- `POST /api/transactions` - Create transaction
- `POST /api/transactions/transfer` - Transfer money
- `POST /api/transactions/payment` - Process Stripe payment

### Security
- `GET /api/security/events` - Get security events
- `GET /api/security/suspicious` - Get suspicious activities
- `GET /api/security/summary` - Get security summary
- `PATCH /api/security/events/:id/resolve` - Resolve security event

### Notifications
- `POST /api/notifications/device-token` - Update device token
- `POST /api/notifications/send` - Send notification

## Features in Detail

### Biometric Authentication
1. User enables biometric in Security screen
2. Biometric ID stored securely on device
3. Login screen shows biometric option if enabled
4. Local authentication verified before API call

### Real-time Transactions
- Socket.IO connection established on login
- Real-time transaction updates sent to connected clients
- Dashboard updates automatically when transactions occur
- Transaction history syncs in real-time

### Security Monitoring
- All login attempts logged
- Failed login attempts tracked
- Account locked after 5 failed attempts
- Suspicious activity detection
- Security event timeline

### Stripe Integration
- Payment intents created on backend
- Stripe React Native SDK for payments
- Secure token handling
- Transaction records stored

## Development

### Running in Development Mode

**Backend:**
```bash
npm run dev
```

**Mobile:**
```bash
cd mobile && npm start
```

### Production Build

**Backend:**
- Set `NODE_ENV=production`
- Update environment variables
- Use process manager (PM2 recommended)

**Mobile:**
```bash
cd mobile
expo build:android  # or expo build:ios
```

## Security Best Practices

1. **Never commit `.env` files**
2. **Use strong JWT secrets in production**
3. **Enable HTTPS in production**
4. **Implement rate limiting (already included)**
5. **Use Helmet.js for security headers (already included)**
6. **Validate all user inputs (already implemented)**
7. **Hash passwords (bcrypt already implemented)**
8. **Monitor security events regularly**

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## License

This project is licensed under the ISC License.

## Support

For support, email support@bankingapp.com or open an issue in the repository.

## Acknowledgments

- React Native community
- Expo team
- Stripe for payment processing
- All open-source contributors

