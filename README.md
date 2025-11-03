# 🔐 Login with Amazon Demo

A complete demonstration of Amazon Login (LWA) integration for web applications, featuring OAuth 2.0 authentication, token exchange, and user profile retrieval.

## 📋 Features

- ✅ Login with Amazon button integration
- ✅ OAuth 2.0 Authorization Code Grant flow
- ✅ HTTPS support with self-signed certificates
- ✅ Authorization code to access token exchange
- ✅ Refresh token support
- ✅ User profile retrieval (name, email, user_id)
- ✅ Complete JSON data export for database storage
- ✅ Modern, responsive UI
- ✅ Real-time progress tracking
- ✅ Error handling and validation

## 🚀 Quick Start

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Amazon Developer Account
- LWA Security Profile (Client ID & Client Secret)

### Installation

1. **Clone or navigate to the project directory:**
   ```bash
   cd login-with-amazon-demo
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Generate SSL certificates:**
   ```bash
   npm run generate-cert
   ```

4. **Configure environment variables:**
   
   Create a `.env` file in the root directory:
   ```env
   LWA_CLIENT_ID=your_client_id_here
   LWA_CLIENT_SECRET=your_client_secret_here
   PORT=3000
   REDIRECT_URI=https://localhost:3000/callback
   ```

5. **Start the server:**
   ```bash
   npm start
   ```

6. **Open your browser:**
   ```
   https://localhost:3000
   ```

## 🔧 Amazon Developer Console Setup

### Step 1: Create a Security Profile

1. Go to [Amazon Developer Console](https://developer.amazon.com/loginwithamazon/console/site/lwa/overview.html)
2. Click "Create a New Security Profile"
3. Fill in the required information:
   - **Security Profile Name:** My LWA Demo
   - **Security Profile Description:** Demo application for Login with Amazon
   - **Consent Privacy Notice URL:** Your privacy policy URL (or use a placeholder)

### Step 2: Configure Web Settings

1. Click on the gear icon next to your security profile
2. Select "Web Settings"
3. Click "Edit"
4. Add the following:
   - **Allowed Origins:** `https://localhost:3000`
   - **Allowed Return URLs:** `https://localhost:3000/callback`
5. Click "Save"

### Step 3: Get Your Credentials

1. In the security profile, click "Show Client ID and Client Secret"
2. Copy your **Client ID** and **Client Secret**
3. Add them to your `.env` file

## 📁 Project Structure

```
login-with-amazon-demo/
├── public/                    # Frontend files
│   ├── index.html            # Login page with LWA button
│   ├── callback.html         # Callback page (displays auth code)
│   └── result.html           # Results page (displays JSON data)
├── server/                    # Backend files
│   ├── server.js             # Express HTTPS server
│   └── lwa-service.js        # LWA token exchange & profile service
├── certs/                     # SSL certificates (generated)
│   ├── cert.pem
│   └── key.pem
├── generate-cert.js           # Certificate generation script
├── package.json
├── .env                       # Environment variables (create this)
└── README.md
```

## 🔒 Trusting the Self-Signed Certificate

### Chrome / Edge

1. Navigate to `https://localhost:3000`
2. Click "Advanced" or "Details"
3. Click "Proceed to localhost (unsafe)"

**OR**

1. Go to `chrome://settings/certificates`
2. Click "Authorities" tab
3. Click "Import"
4. Select `certs/cert.pem`
5. Check "Trust this certificate for identifying websites"
6. Click "OK"

### Firefox

1. Navigate to `https://localhost:3000`
2. Click "Advanced"
3. Click "Accept the Risk and Continue"

## 🔄 Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant Browser
    participant App
    participant Amazon

    User->>Browser: Click "Login with Amazon"
    Browser->>Amazon: Redirect to Amazon login
    User->>Amazon: Enter credentials
    Amazon->>App: Redirect with auth code
    App->>Amazon: Exchange code for tokens
    Amazon->>App: Return access & refresh tokens
    App->>Amazon: Request user profile
    Amazon->>App: Return user data
    App->>Browser: Display complete JSON
```

## 📡 API Endpoints

### `GET /api/client-id`
Returns the LWA Client ID for frontend initialization.

**Response:**
```json
{
  "clientId": "amzn1.application-oa2-client.xxxxx"
}
```

### `POST /api/exchange-token`
Exchanges authorization code for tokens and retrieves user profile.

**Request:**
```json
{
  "code": "ANX...authorization_code"
}
```

**Response:**
```json
{
  "timestamp": "2025-11-03T10:30:00.000Z",
  "authorization_code": "ANX...",
  "tokens": {
    "access_token": "Atza|...",
    "refresh_token": "Atzr|...",
    "token_type": "bearer",
    "expires_in": 3600
  },
  "user_profile": {
    "user_id": "amzn1.account.XXXXX",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### `POST /api/refresh-token`
Refreshes access token using refresh token.

**Request:**
```json
{
  "refresh_token": "Atzr|..."
}
```

**Response:**
```json
{
  "access_token": "Atza|...",
  "refresh_token": "Atzr|...",
  "token_type": "bearer",
  "expires_in": 3600
}
```

### `GET /health`
Health check endpoint.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2025-11-03T10:30:00.000Z",
  "environment": {
    "clientIdConfigured": true,
    "clientSecretConfigured": true,
    "redirectUri": "https://localhost:3000/callback"
  }
}
```

## 📊 JSON Data Structure

The complete JSON data structure returned after successful authentication:

```json
{
  "timestamp": "2025-11-03T10:30:00.000Z",
  "authorization_code": "ANX...code",
  "tokens": {
    "access_token": "Atza|IwEB...token",
    "refresh_token": "Atzr|IwEB...token",
    "token_type": "bearer",
    "expires_in": 3600
  },
  "user_profile": {
    "user_id": "amzn1.account.XXXXXXXXXXX",
    "name": "John Doe",
    "email": "john.doe@example.com"
  }
}
```

This JSON can be directly stored in your database for backend operations.

## 🛠️ Development

### Running in Development Mode

```bash
npm start
```

The server will start at `https://localhost:3000`

### Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `LWA_CLIENT_ID` | Amazon LWA Client ID | ✅ Yes | - |
| `LWA_CLIENT_SECRET` | Amazon LWA Client Secret | ✅ Yes | - |
| `PORT` | Server port | ⬜ No | 3000 |
| `REDIRECT_URI` | OAuth callback URI | ⬜ No | https://localhost:3000/callback |

### Scripts

- `npm start` - Start the HTTPS server
- `npm run generate-cert` - Generate self-signed SSL certificates

## 🐛 Troubleshooting

### "SSL certificates not found" error
Run `npm run generate-cert` to generate certificates.

### "LWA_CLIENT_ID not configured" error
Make sure you've created a `.env` file with your Amazon credentials.

### "Invalid redirect_uri" error from Amazon
Ensure the redirect URI in your `.env` file matches exactly what you configured in Amazon Developer Console (including the protocol, domain, and port).

### Certificate trust issues
Follow the certificate trust instructions for your browser above.

### "Failed to exchange authorization code" error
- Verify your Client ID and Client Secret are correct
- Ensure the redirect URI matches your Amazon console configuration
- Check that you're using HTTPS (not HTTP)

## 📚 References

- [Login with Amazon Documentation](https://developer.amazon.com/zh/docs/login-with-amazon/documentation-overview.html)
- [Authorization Code Grant](https://developer.amazon.com/zh/docs/login-with-amazon/authorization-code-grant.html)
- [JavaScript SDK Reference](https://developer.amazon.com/zh/docs/login-with-amazon/javascript-sdk-reference.html)
- [Obtain Customer Profile](https://developer.amazon.com/zh/docs/login-with-amazon/obtain-customer-profile.html)
- [Amazon Developer Console](https://developer.amazon.com/loginwithamazon/console/site/lwa/overview.html)

## 🔐 Security Considerations

- ✅ **HTTPS Only:** Amazon requires HTTPS for redirect URIs (even in development)
- ✅ **Client Secret Protection:** Never expose your client secret in frontend code
- ✅ **Environment Variables:** Store credentials in `.env` file (not in version control)
- ✅ **Token Storage:** In production, store tokens securely (encrypted database, secure cookies)
- ✅ **Token Expiration:** Access tokens expire after 1 hour; use refresh tokens to get new ones
- ⚠️ **Self-Signed Certificates:** Only use for development; get proper SSL certificates for production

## 🚀 Production Deployment

For production deployment:

1. **Get a proper SSL certificate** (Let's Encrypt, etc.)
2. **Update redirect URIs** to your production domain
3. **Use environment variables** from your hosting platform
4. **Implement proper session management**
5. **Add database integration** for storing user data
6. **Implement token refresh logic** for expired tokens
7. **Add proper error logging** and monitoring
8. **Follow Amazon's branding guidelines** for the Login button

## 📝 License

This is a demonstration project. Use it as a reference for implementing Login with Amazon in your own applications.

## 🤝 Support

For issues with:
- **This demo:** Check the troubleshooting section above
- **Amazon LWA:** Visit the [Amazon Developer Forums](https://forums.developer.amazon.com/)
- **API Documentation:** See the [Official LWA Docs](https://developer.amazon.com/docs/login-with-amazon/)

## ✨ Features to Add

Potential enhancements for your production application:

- [ ] Database integration (MongoDB, PostgreSQL, etc.)
- [ ] User session management
- [ ] Automatic token refresh
- [ ] User logout functionality
- [ ] Account linking with existing users
- [ ] Multi-region support (EU, JP, etc.)
- [ ] Rate limiting and request throttling
- [ ] Comprehensive error logging
- [ ] Unit and integration tests
- [ ] Docker containerization

---

**Built with ❤️ for Amazon Login integration**

