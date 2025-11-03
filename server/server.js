require('dotenv').config();
const express = require('express');
const https = require('https');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const lwaService = require('./lwa-service');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

// Logging middleware
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// ============================================
// API Endpoints
// ============================================

/**
 * GET /api/client-id
 * Returns the LWA Client ID for frontend initialization
 */
app.get('/api/client-id', (req, res) => {
    const clientId = process.env.LWA_CLIENT_ID;
    
    if (!clientId) {
        return res.status(500).json({
            error: 'LWA_CLIENT_ID not configured',
            message: 'Please set LWA_CLIENT_ID in your .env file'
        });
    }
    
    res.json({ clientId });
});

/**
 * POST /api/exchange-token
 * Exchanges authorization code for tokens and retrieves user profile
 * 
 * Request body:
 * {
 *   "code": "authorization_code_from_amazon"
 * }
 * 
 * Response:
 * {
 *   "timestamp": "ISO timestamp",
 *   "authorization_code": "code",
 *   "tokens": { access_token, refresh_token, token_type, expires_in },
 *   "user_profile": { user_id, name, email }
 * }
 */
app.post('/api/exchange-token', async (req, res) => {
    try {
        const { code } = req.body;
        
        if (!code) {
            return res.status(400).json({
                error: 'missing_code',
                message: 'Authorization code is required'
            });
        }
        
        // Validate environment variables
        const clientId = process.env.LWA_CLIENT_ID;
        const clientSecret = process.env.LWA_CLIENT_SECRET;
        const redirectUri = process.env.REDIRECT_URI || 'https://localhost:3000/callback';
        
        if (!clientId || !clientSecret) {
            return res.status(500).json({
                error: 'configuration_error',
                message: 'LWA credentials not properly configured. Please check your .env file.'
            });
        }
        
        console.log('\n=== Starting LWA Authentication ===');
        console.log('Authorization code received:', code.substring(0, 20) + '...');
        
        // Complete authentication flow (exchange token + get profile)
        const userData = await lwaService.completeAuthentication(
            code,
            clientId,
            clientSecret,
            redirectUri
        );
        
        console.log('=== Authentication Successful ===\n');
        
        // Return complete user data
        res.json(userData);
        
    } catch (error) {
        console.error('\n=== Authentication Failed ===');
        console.error('Error:', error.message);
        console.error('================================\n');
        
        res.status(500).json({
            error: 'authentication_failed',
            message: error.message
        });
    }
});

/**
 * POST /api/refresh-token
 * Refreshes access token using refresh token
 * 
 * Request body:
 * {
 *   "refresh_token": "refresh_token_from_amazon"
 * }
 */
app.post('/api/refresh-token', async (req, res) => {
    try {
        const { refresh_token } = req.body;
        
        if (!refresh_token) {
            return res.status(400).json({
                error: 'missing_refresh_token',
                message: 'Refresh token is required'
            });
        }
        
        const clientId = process.env.LWA_CLIENT_ID;
        const clientSecret = process.env.LWA_CLIENT_SECRET;
        
        if (!clientId || !clientSecret) {
            return res.status(500).json({
                error: 'configuration_error',
                message: 'LWA credentials not properly configured'
            });
        }
        
        const tokens = await lwaService.refreshAccessToken(
            refresh_token,
            clientId,
            clientSecret
        );
        
        res.json(tokens);
        
    } catch (error) {
        console.error('Token refresh error:', error.message);
        res.status(500).json({
            error: 'refresh_failed',
            message: error.message
        });
    }
});

/**
 * GET /
 * Serve the login page
 */
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

/**
 * GET /callback
 * Serve the callback page
 */
app.get('/callback', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/callback.html'));
});

/**
 * GET /result.html
 * Serve the results page
 */
app.get('/result.html', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/result.html'));
});

/**
 * Health check endpoint
 */
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: {
            clientIdConfigured: !!process.env.LWA_CLIENT_ID,
            clientSecretConfigured: !!process.env.LWA_CLIENT_SECRET,
            redirectUri: process.env.REDIRECT_URI || 'https://localhost:3000/callback'
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        error: 'not_found',
        message: 'The requested resource was not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Server error:', err);
    res.status(500).json({
        error: 'internal_server_error',
        message: 'An unexpected error occurred'
    });
});

// ============================================
// HTTPS Server Setup
// ============================================

// Load SSL certificates
const certPath = path.join(__dirname, '../certs/cert.pem');
const keyPath = path.join(__dirname, '../certs/key.pem');

// Check if certificates exist
if (!fs.existsSync(certPath) || !fs.existsSync(keyPath)) {
    console.error('\n❌ ERROR: SSL certificates not found!');
    console.error('Please run: npm run generate-cert\n');
    process.exit(1);
}

const httpsOptions = {
    key: fs.readFileSync(keyPath),
    cert: fs.readFileSync(certPath)
};

// Create HTTPS server
const server = https.createServer(httpsOptions, app);

server.listen(PORT, () => {
    console.log('\n╔════════════════════════════════════════════════════════════════╗');
    console.log('║                                                                ║');
    console.log('║          🚀 Login with Amazon Demo Server Running 🚀          ║');
    console.log('║                                                                ║');
    console.log('╚════════════════════════════════════════════════════════════════╝\n');
    console.log(`  🌐 Server URL:     https://localhost:${PORT}`);
    console.log(`  📝 Callback URL:   https://localhost:${PORT}/callback`);
    console.log(`  🏥 Health Check:   https://localhost:${PORT}/health`);
    console.log('\n  ⚙️  Configuration:');
    console.log(`     Client ID:      ${process.env.LWA_CLIENT_ID ? '✓ Configured' : '✗ Not configured'}`);
    console.log(`     Client Secret:  ${process.env.LWA_CLIENT_SECRET ? '✓ Configured' : '✗ Not configured'}`);
    console.log('\n  ⚠️  IMPORTANT:');
    console.log('     Make sure to trust the self-signed certificate in your browser');
    console.log('     and configure the redirect URI in Amazon Developer Console:');
    console.log(`     https://localhost:${PORT}/callback`);
    console.log('\n═══════════════════════════════════════════════════════════════════\n');
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('\n\nSIGTERM signal received: closing HTTPS server');
    server.close(() => {
        console.log('HTTPS server closed');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('\n\n👋 Shutting down server...');
    server.close(() => {
        console.log('Server stopped');
        process.exit(0);
    });
});

module.exports = app;

