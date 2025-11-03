const axios = require('axios');

/**
 * LWA (Login with Amazon) Service
 * Handles token exchange and user profile retrieval
 */

const LWA_TOKEN_URL = 'https://api.amazon.com/auth/o2/token';
const LWA_PROFILE_URL = 'https://api.amazon.com/user/profile';

/**
 * Exchange authorization code for access and refresh tokens
 * Reference: https://developer.amazon.com/zh/docs/login-with-amazon/authorization-code-grant.html
 * 
 * @param {string} code - Authorization code from Amazon
 * @param {string} clientId - LWA Client ID
 * @param {string} clientSecret - LWA Client Secret
 * @param {string} redirectUri - Redirect URI used in authorization
 * @returns {Object} Token response containing access_token, refresh_token, token_type, expires_in
 */
async function exchangeCodeForTokens(code, clientId, clientSecret, redirectUri) {
    try {
        const params = new URLSearchParams({
            grant_type: 'authorization_code',
            code: code,
            client_id: clientId,
            client_secret: clientSecret,
            redirect_uri: redirectUri
        });

        console.log('Exchanging authorization code for tokens...');
        console.log('Token URL:', LWA_TOKEN_URL);
        console.log('Client ID:', clientId.substring(0, 20) + '...');
        console.log('Redirect URI:', redirectUri);
        
        const response = await axios.post(LWA_TOKEN_URL, params.toString(), {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            timeout: 30000 // 30 second timeout
        });

        console.log('✓ Tokens received successfully');
        
        return {
            access_token: response.data.access_token,
            refresh_token: response.data.refresh_token,
            token_type: response.data.token_type,
            expires_in: response.data.expires_in
        };
    } catch (error) {
        console.error('❌ Error exchanging code for tokens');
        console.error('Error details:', {
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: error.response?.data,
            message: error.message
        });
        
        // Provide more specific error messages
        if (error.code === 'ECONNREFUSED') {
            throw new Error('Cannot connect to Amazon API. Check your internet connection.');
        }
        if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
            throw new Error('Request to Amazon API timed out. Please try again.');
        }
        
        const errorMsg = error.response?.data?.error_description || 
                        error.response?.data?.error || 
                        error.message ||
                        'Failed to exchange authorization code for tokens';
        
        throw new Error(errorMsg);
    }
}

/**
 * Get user profile information using access token
 * Reference: https://developer.amazon.com/zh/docs/login-with-amazon/obtain-customer-profile.html
 * 
 * @param {string} accessToken - Access token from token exchange
 * @returns {Object} User profile containing user_id, name, email
 */
async function getUserProfile(accessToken) {
    try {
        console.log('Fetching user profile...');
        console.log('Profile URL:', LWA_PROFILE_URL);
        
        const response = await axios.get(LWA_PROFILE_URL, {
            headers: {
                'Authorization': `Bearer ${accessToken}`,
                'x-amz-access-token': accessToken
            },
            timeout: 30000 // 30 second timeout
        });

        console.log('✓ User profile received successfully');
        console.log('User ID:', response.data.user_id);

        return {
            user_id: response.data.user_id,
            name: response.data.name,
            email: response.data.email
        };
    } catch (error) {
        console.error('❌ Error fetching user profile');
        console.error('Error details:', {
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: error.response?.data,
            message: error.message
        });
        
        if (error.code === 'ECONNREFUSED') {
            throw new Error('Cannot connect to Amazon API. Check your internet connection.');
        }
        if (error.code === 'ETIMEDOUT' || error.code === 'ECONNABORTED') {
            throw new Error('Request to Amazon API timed out. Please try again.');
        }
        
        const errorMsg = error.response?.data?.error_description || 
                        error.response?.data?.error || 
                        error.message ||
                        'Failed to retrieve user profile';
        
        throw new Error(errorMsg);
    }
}

/**
 * Refresh access token using refresh token
 * 
 * @param {string} refreshToken - Refresh token from initial token exchange
 * @param {string} clientId - LWA Client ID
 * @param {string} clientSecret - LWA Client Secret
 * @returns {Object} New token response
 */
async function refreshAccessToken(refreshToken, clientId, clientSecret) {
    try {
        const params = new URLSearchParams({
            grant_type: 'refresh_token',
            refresh_token: refreshToken,
            client_id: clientId,
            client_secret: clientSecret
        });

        console.log('Refreshing access token...');
        
        const response = await axios.post(LWA_TOKEN_URL, params.toString(), {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });

        console.log('✓ Access token refreshed successfully');
        
        return {
            access_token: response.data.access_token,
            refresh_token: response.data.refresh_token,
            token_type: response.data.token_type,
            expires_in: response.data.expires_in
        };
    } catch (error) {
        console.error('Error refreshing token:', error.response?.data || error.message);
        throw new Error(
            error.response?.data?.error_description || 
            error.response?.data?.error || 
            'Failed to refresh access token'
        );
    }
}

/**
 * Complete LWA authentication flow
 * Exchanges code for tokens and retrieves user profile
 * 
 * @param {string} code - Authorization code from Amazon
 * @param {string} clientId - LWA Client ID
 * @param {string} clientSecret - LWA Client Secret
 * @param {string} redirectUri - Redirect URI used in authorization
 * @returns {Object} Complete user data including tokens and profile
 */
async function completeAuthentication(code, clientId, clientSecret, redirectUri) {
    try {
        // Step 1: Exchange code for tokens
        const tokens = await exchangeCodeForTokens(code, clientId, clientSecret, redirectUri);
        
        // Step 2: Get user profile using access token
        const profile = await getUserProfile(tokens.access_token);
        
        // Step 3: Create complete user data object
        const completeData = createCompleteUserData(code, tokens, profile);
        
        console.log('✓ Authentication complete!');
        console.log('User:', profile.email || profile.name);
        
        return completeData;
    } catch (error) {
        console.error('Authentication error:', error.message);
        throw error;
    }
}

/**
 * Create a complete user data object combining all information
 * This is the JSON format that will be stored in the database
 * 
 * @param {string} authCode - Authorization code
 * @param {Object} tokens - Token information
 * @param {Object} profile - User profile information
 * @returns {Object} Complete user data in JSON format
 */
function createCompleteUserData(authCode, tokens, profile) {
    return {
        timestamp: new Date().toISOString(),
        authorization_code: authCode,
        tokens: {
            access_token: tokens.access_token,
            refresh_token: tokens.refresh_token,
            token_type: tokens.token_type,
            expires_in: tokens.expires_in
        },
        user_profile: {
            user_id: profile.user_id,
            name: profile.name,
            email: profile.email
        }
    };
}

module.exports = {
    exchangeCodeForTokens,
    getUserProfile,
    refreshAccessToken,
    completeAuthentication,
    createCompleteUserData
};

