# Project Structure

## Complete Banking App Structure

```
banking_app/
├── server/                          # Backend Node.js server
│   ├── config/                      # Configuration files
│   │   ├── database.js              # MongoDB connection
│   │   └── stripe.js                # Stripe configuration
│   ├── models/                      # MongoDB models (Mongoose)
│   │   ├── User.js                  # User model
│   │   ├── Account.js               # Account model
│   │   ├── Transaction.js            # Transaction model
│   │   └── SecurityEvent.js         # Security events model
│   ├── routes/                      # API routes
│   │   ├── auth.js                  # Authentication routes
│   │   ├── accounts.js              # Account management routes
│   │   ├── transactions.js           # Transaction routes
│   │   ├── security.js              # Security monitoring routes
│   │   └── notifications.js         # Push notification routes
│   ├── middleware/                   # Express middleware
│   │   └── auth.js                   # JWT authentication middleware
│   ├── utils/                        # Utility functions
│   │   └── security.js               # Security utilities
│   └── index.js                      # Server entry point
│
├── mobile/                           # React Native mobile app
│   ├── src/
│   │   ├── screens/                  # App screens
│   │   │   ├── SplashScreen.js       # Splash/loading screen
│   │   │   ├── LoginScreen.js        # Login screen
│   │   │   ├── RegisterScreen.js     # Registration screen
│   │   │   ├── DashboardScreen.js    # Main dashboard
│   │   │   ├── AccountsScreen.js     # Accounts list
│   │   │   ├── TransactionsScreen.js # Transaction history
│   │   │   ├── SecurityScreen.js     # Security settings
│   │   │   ├── ProfileScreen.js      # User profile
│   │   │   ├── TransferScreen.js     # Money transfer
│   │   │   └── PaymentScreen.js      # Stripe payment
│   │   ├── context/                  # React contexts
│   │   │   ├── AuthContext.js        # Authentication context
│   │   │   └── SocketContext.js      # Socket.IO context
│   │   └── config/                   # App configuration
│   │       ├── api.js                # API client (Axios)
│   │       └── constants.js          # App constants
│   ├── App.js                        # App entry point
│   ├── app.json                      # Expo configuration
│   ├── babel.config.js               # Babel configuration
│   └── package.json                  # Mobile app dependencies
│
├── package.json                      # Root package.json
├── .gitignore                        # Git ignore file
├── .env.example                      # Environment variables example
├── README.md                         # Main documentation
├── SETUP.md                          # Setup guide
└── PROJECT_STRUCTURE.md              # This file
```

## Key Components

### Backend (Server)

#### Models
- **User**: Stores user authentication and profile data
- **Account**: Manages user bank accounts (checking, savings, credit)
- **Transaction**: Records all financial transactions
- **SecurityEvent**: Logs security-related events and activities

#### Routes
- **Auth**: User registration, login, biometric authentication
- **Accounts**: Account CRUD operations, balance queries
- **Transactions**: Deposit, withdrawal, transfer, payment processing
- **Security**: Security event monitoring, suspicious activity detection
- **Notifications**: Push notification management

#### Middleware
- **Auth**: JWT token verification and user authentication

#### Utils
- **Security**: Security event logging, suspicious activity detection

### Frontend (Mobile)

#### Screens
- **Splash**: Initial loading screen
- **Login/Register**: Authentication screens with biometric support
- **Dashboard**: Main screen showing account summary and recent transactions
- **Accounts**: List all user accounts with balances
- **Transactions**: Transaction history with filtering
- **Security**: Security settings and event monitoring
- **Profile**: User profile management
- **Transfer**: Money transfer between accounts
- **Payment**: Stripe payment processing

#### Contexts
- **AuthContext**: Manages user authentication state
- **SocketContext**: Handles real-time Socket.IO connections

#### Config
- **API**: Axios instance with interceptors
- **Constants**: App-wide constants (colors, etc.)

## Data Flow

### Authentication Flow
1. User registers/logs in
2. Server validates credentials
3. JWT token generated and sent to client
4. Token stored in AsyncStorage
5. Token included in all API requests

### Transaction Flow
1. User initiates transaction
2. Frontend sends request to backend
3. Backend validates and processes transaction
4. Database updated
5. Socket.IO emits real-time update
6. Frontend receives update and refreshes UI

### Biometric Flow
1. User enables biometric in Security screen
2. Biometric ID stored locally
3. Login screen checks for biometric support
4. User authenticates with biometric
5. Biometric ID sent to backend for verification
6. Server validates and returns JWT token

### Security Monitoring Flow
1. All security events logged to database
2. Security service monitors for suspicious patterns
3. Alerts generated for high-risk activities
4. Users can view events in Security screen
5. Events can be resolved/marked as reviewed

## Technology Stack

### Backend
- **Express.js**: Web framework
- **MongoDB/Mongoose**: Database and ODM
- **Socket.IO**: Real-time communication
- **JWT**: Authentication tokens
- **bcrypt**: Password hashing
- **Stripe**: Payment processing
- **Helmet**: Security headers
- **express-rate-limit**: Rate limiting

### Frontend
- **React Native**: Mobile framework
- **Expo**: Development platform
- **React Navigation**: Navigation
- **React Native Paper**: UI components
- **Expo Local Authentication**: Biometric auth
- **Axios**: HTTP client
- **Socket.IO Client**: WebSocket client
- **Stripe React Native**: Payment SDK

## Security Features

1. **JWT Authentication**: Secure token-based auth
2. **Password Hashing**: bcrypt for password security
3. **Rate Limiting**: Prevents brute force attacks
4. **Account Lockout**: Locks account after failed attempts
5. **Security Event Logging**: Comprehensive audit trail
6. **Biometric Authentication**: Enhanced security
7. **Helmet.js**: Security headers
8. **Input Validation**: Express-validator
9. **CORS**: Configured CORS policy
10. **HTTPS Ready**: Production-ready security

## Real-time Features

1. **Transaction Updates**: Real-time transaction notifications
2. **Socket.IO**: WebSocket connections
3. **Push Notifications**: Server-to-client messaging
4. **Live Dashboard**: Auto-updating dashboard

## Payment Integration

1. **Stripe SDK**: React Native Stripe integration
2. **Payment Processing**: Server-side payment handling
3. **Transaction Records**: All payments logged
4. **Secure Token Handling**: Secure payment flow

