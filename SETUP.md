# Setup Guide

## Prerequisites

1. **Node.js** (v14 or higher)
2. **MongoDB** (local or cloud instance like MongoDB Atlas)
3. **Stripe Account** (for payment processing)
4. **Expo CLI** (`npm install -g expo-cli`)
5. **Expo Go App** (for testing on mobile devices)

## Backend Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/banking_app
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
```

### 3. Start MongoDB

If using local MongoDB:
```bash
mongod
```

Or use MongoDB Atlas (cloud) and update `MONGODB_URI` in `.env`.

### 4. Run the Server

Development mode:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

Server will run on `http://localhost:5000`

## Mobile App Setup

### 1. Install Dependencies

```bash
cd mobile
npm install
```

### 2. Update API Configuration

Edit `mobile/src/config/api.js` and update the API URL:

```javascript
const API_BASE_URL = 'http://YOUR_COMPUTER_IP:5000/api';
// Example: 'http://192.168.1.100:5000/api'
```

Also update `mobile/src/context/SocketContext.js`:

```javascript
const SOCKET_URL_DEV = 'http://YOUR_COMPUTER_IP:5000';
```

**Important:** Use your computer's local IP address, not `localhost`, when testing on a physical device.

### 3. Run the Mobile App

```bash
npm start
```

This will start the Expo development server and display a QR code.

### 4. Test on Device

1. Install **Expo Go** app on your phone:
   - iOS: [App Store](https://apps.apple.com/app/expo-go/id982107779)
   - Android: [Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)

2. Scan the QR code with:
   - **iOS**: Camera app
   - **Android**: Expo Go app

### 5. Build for Production

For Android:
```bash
expo build:android
```

For iOS:
```bash
expo build:ios
```

## Testing

### Test Authentication

1. Register a new account
2. Login with credentials
3. Enable biometric authentication (if supported on device)

### Test Transactions

1. Create a transaction (deposit/withdrawal)
2. Transfer money between accounts
3. Check real-time updates in dashboard

### Test Security

1. Attempt multiple failed logins (account should lock after 5 attempts)
2. Check security events in Security screen
3. Monitor suspicious activities

## Troubleshooting

### Backend Issues

**MongoDB Connection Error:**
- Ensure MongoDB is running
- Check `MONGODB_URI` in `.env`
- Verify MongoDB port (default: 27017)

**Port Already in Use:**
- Change `PORT` in `.env`
- Or kill the process using port 5000

### Mobile App Issues

**Cannot Connect to API:**
- Verify API URL in `mobile/src/config/api.js`
- Check if backend server is running
- Ensure device and computer are on same network
- For Android emulator, use `10.0.2.2` instead of localhost
- For iOS simulator, use `localhost` or `127.0.0.1`

**Biometric Not Working:**
- Ensure device supports biometrics (fingerprint/face ID)
- Check if biometric is enrolled on device
- Verify app permissions in device settings

**Socket.IO Connection Issues:**
- Check Socket.IO URL in `mobile/src/context/SocketContext.js`
- Ensure Socket.IO server is running on backend
- Check firewall settings

## Production Deployment

### Backend

1. Set `NODE_ENV=production`
2. Use strong JWT secret
3. Enable HTTPS
4. Use MongoDB Atlas (cloud)
5. Deploy to cloud service (Heroku, AWS, etc.)

### Mobile App

1. Update API URLs to production
2. Build production app:
   ```bash
   expo build:android
   expo build:ios
   ```
3. Submit to app stores

## Security Checklist

- [ ] Change all default secrets
- [ ] Enable HTTPS in production
- [ ] Use strong JWT secret (at least 32 characters)
- [ ] Configure CORS properly
- [ ] Set up rate limiting
- [ ] Enable security headers (Helmet.js)
- [ ] Validate all inputs
- [ ] Hash passwords (bcrypt)
- [ ] Monitor security events
- [ ] Regular security audits

## Support

For issues or questions:
1. Check the README.md
2. Review error logs
3. Check GitHub issues (if applicable)
4. Contact support

