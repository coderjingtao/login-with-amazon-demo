# 🔧 Troubleshooting Guide

## Common Issues and Solutions

### Issue: Stuck on "Redirecting to Amazon" after login

**Symptoms:**
- Click "Login with Amazon"
- Sign in successfully 
- Redirected back to `https://localhost:3000/` (main page)
- Page shows "Redirecting to Amazon" message

**Solution:** ✅ FIXED
This was caused by using the wrong authorization method. The code has been updated to use direct OAuth redirect instead of the SDK's authorize method.

**What was changed:**
- Changed from `amazon.Login.authorize()` to direct redirect to `https://www.amazon.com/ap/oa`
- Added proper state parameter for CSRF protection
- Now correctly redirects to callback page with authorization code

**Make sure:**
1. Restart your server: `npm start`
2. Clear your browser cache
3. Try the login flow again

---

### Issue: "Invalid redirect_uri" error from Amazon

**Symptoms:**
- Amazon shows an error page saying the redirect URI is invalid

**Solution:**
1. Check your Amazon Developer Console settings
2. Make sure the "Allowed Return URLs" includes EXACTLY: `https://localhost:3000/callback`
3. Make sure the "Allowed Origins" includes: `https://localhost:3000`
4. Check your `.env` file has: `REDIRECT_URI=https://localhost:3000/callback`
5. Restart the server after changes

**Important:** The redirect URI must match EXACTLY (including https, no trailing slash)

---

### Issue: "LWA_CLIENT_ID not configured"

**Symptoms:**
- Error message in browser console or on page

**Solution:**
1. Make sure you have a `.env` file in the project root
2. Check that it contains:
   ```
   LWA_CLIENT_ID=your_actual_client_id
   LWA_CLIENT_SECRET=your_actual_client_secret
   ```
3. No quotes around the values
4. No spaces around the `=` sign
5. Restart the server after creating/editing `.env`

---

### Issue: Certificate / HTTPS warnings

**Symptoms:**
- "Your connection is not private" or "Not secure" warning in browser

**Solution:**
This is expected with self-signed certificates. You have two options:

**Option 1: Accept the warning (easiest)**
- Click "Advanced" or "Details"
- Click "Proceed to localhost (unsafe)"

**Option 2: Trust the certificate permanently**

**Chrome/Edge:**
1. Go to `chrome://settings/certificates`
2. Click "Authorities" tab
3. Click "Import"
4. Select `certs/cert.pem` from your project
5. Check "Trust this certificate for identifying websites"
6. Restart browser

**Firefox:**
- Click "Advanced" → "Accept the Risk and Continue" on each visit

---

### Issue: "Failed to exchange authorization code"

**Symptoms:**
- Callback page shows error
- Token exchange fails

**Common Causes & Solutions:**

1. **Wrong Client Secret**
   - Double-check your `.env` file
   - Make sure you copied the full secret from Amazon Console
   - No extra spaces or line breaks

2. **Redirect URI mismatch**
   - The redirect URI in `.env` must match Amazon Console exactly
   - Should be: `https://localhost:3000/callback`

3. **Code already used**
   - Authorization codes are single-use only
   - Try logging in again to get a new code
   - Don't refresh the callback page (it will try to reuse the code)

4. **Expired code**
   - Authorization codes expire after a few minutes
   - Complete the flow more quickly
   - Try logging in again

---

### Issue: Server won't start - "SSL certificates not found"

**Symptoms:**
```
❌ ERROR: SSL certificates not found!
Please run: npm run generate-cert
```

**Solution:**
```bash
npm run generate-cert
```

Then start the server again:
```bash
npm start
```

---

### Issue: Server won't start - Port already in use

**Symptoms:**
```
Error: listen EADDRINUSE: address already in use :::3000
```

**Solution:**

**Option 1: Kill the process using port 3000**

Windows (PowerShell):
```powershell
netstat -ano | findstr :3000
taskkill /PID <PID_NUMBER> /F
```

**Option 2: Use a different port**

In your `.env` file:
```
PORT=3001
REDIRECT_URI=https://localhost:3001/callback
```

**Important:** Also update the redirect URI in Amazon Developer Console to match!

---

### Issue: "Invalid state parameter. Possible CSRF attack."

**Symptoms:**
- Error on callback page about invalid state

**Solution:**
1. Clear your browser's session storage
2. Go back to the main page
3. Try logging in again
4. Don't open multiple login tabs simultaneously

---

### Issue: No user profile data returned

**Symptoms:**
- Tokens received successfully
- But user_profile is empty or missing fields

**Possible Causes:**

1. **Incorrect scopes requested**
   - Make sure your code requests: `profile profile:user_id`
   - Check the authorization URL in browser console

2. **User denied permissions**
   - User must accept the permission request on Amazon's page
   - Try logging in again and click "Allow"

3. **Amazon account doesn't have required data**
   - User needs a name and email associated with their Amazon account

---

### Issue: Browser shows mixed content warning

**Symptoms:**
- Some resources not loading
- Mixed HTTP/HTTPS warnings

**Solution:**
- Make sure ALL URLs in the code use `https://` not `http://`
- Check the redirect URI in `.env` is `https://`
- Amazon's API and SDK URLs should all be HTTPS (they are by default)

---

### Issue: "Network request failed" or CORS errors

**Symptoms:**
- Can't connect to Amazon API
- CORS policy errors in console

**Common Causes:**

1. **Firewall or antivirus blocking requests**
   - Temporarily disable to test
   - Add exception for localhost

2. **Proxy or VPN interference**
   - Try without VPN
   - Check proxy settings

3. **Network connectivity issues**
   - Check internet connection
   - Try accessing https://www.amazon.com directly

---

### Issue: Getting tokens but can't access profile

**Symptoms:**
- Access token received
- Profile request returns 403 or 401

**Solution:**
1. Check the scope includes `profile` and `profile:user_id`
2. Make sure you're sending the token in the header correctly
3. Token might have expired (they last 1 hour)
4. Try the refresh token endpoint

---

## Debugging Tips

### Enable Detailed Logging

The server already logs detailed information. Check the console for:

```
=== Starting LWA Authentication ===
Authorization code received: ANX...
✓ Tokens received successfully
✓ User profile received successfully
=== Authentication Successful ===
```

### Check Browser Console

Press F12 and check the Console tab for:
- JavaScript errors
- Network request failures
- Authorization URL being constructed

### Verify Environment Variables

Check your configuration:
```bash
# Visit this URL in your browser:
https://localhost:3000/health
```

Should return:
```json
{
  "status": "ok",
  "environment": {
    "clientIdConfigured": true,
    "clientSecretConfigured": true,
    "redirectUri": "https://localhost:3000/callback"
  }
}
```

### Test Each Step Individually

1. **Test server is running:**
   ```
   https://localhost:3000
   ```

2. **Test client ID endpoint:**
   ```
   https://localhost:3000/api/client-id
   ```

3. **Check browser console for Client ID:**
   Should see: "Client ID loaded"

4. **Click button and check redirect:**
   Should go to `amazon.com` domain

5. **After login, check callback URL:**
   Should be: `https://localhost:3000/callback?code=ANX...&state=...`

---

## Still Having Issues?

### Collect Debug Information

1. Server console output
2. Browser console errors (F12)
3. Response from `/health` endpoint
4. Screenshot of error message
5. Your `.env` file (WITHOUT the actual secrets!)

### Check Amazon Console Configuration

1. Go to: https://developer.amazon.com/loginwithamazon/console
2. Find your Security Profile
3. Check Web Settings:
   - Allowed Origins should include: `https://localhost:3000`
   - Allowed Return URLs should include: `https://localhost:3000/callback`

### Verify Request Flow

Use browser DevTools (F12) → Network tab:
1. Click login button
2. Should see redirect to `amazon.com/ap/oa`
3. After login, should redirect to `localhost:3000/callback`
4. Should see POST to `/api/exchange-token`
5. Should see redirect to `/result.html`

---

## Quick Reset

If all else fails, try a complete reset:

```bash
# Stop the server (Ctrl+C)

# Clear certificates
rm -rf certs/*

# Regenerate certificates
npm run generate-cert

# Clear browser data for localhost
# (Browser settings → Clear browsing data → localhost only)

# Restart server
npm start

# Try logging in again
```

---

**Need more help?** Check the [README.md](./README.md) or [Amazon LWA Documentation](https://developer.amazon.com/docs/login-with-amazon/)

