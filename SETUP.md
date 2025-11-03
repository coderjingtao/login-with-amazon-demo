# 🚀 Quick Setup Guide

Follow these steps to get your Login with Amazon demo up and running.

## Step 1: Create Environment File

Create a `.env` file in the root directory of the project with the following content:

```env
# Amazon LWA Credentials
LWA_CLIENT_ID=your_client_id_here
LWA_CLIENT_SECRET=your_client_secret_here

# Server Configuration
PORT=3000
REDIRECT_URI=https://localhost:3000/callback
```

## Step 2: Register Your Application with Amazon

1. **Go to Amazon Developer Console:**
   - Visit: https://developer.amazon.com/loginwithamazon/console/site/lwa/overview.html
   - Sign in with your Amazon Developer account

2. **Create a Security Profile:**
   - Click "Create a New Security Profile"
   - Fill in:
     - **Security Profile Name:** Login with Amazon Demo
     - **Security Profile Description:** Demo application for testing LWA integration
     - **Consent Privacy Notice URL:** http://example.com/privacy (or your actual URL)
   - Click "Save"

3. **Get Your Credentials:**
   - Find your newly created security profile
   - Click "Show Client ID and Client Secret"
   - Copy the **Client ID** and **Client Secret**
   - Paste them into your `.env` file

4. **Configure Web Settings:**
   - Click the gear icon next to your security profile
   - Select "Web Settings"
   - Click "Edit"
   - Add:
     - **Allowed Origins:** `https://localhost:3000`
     - **Allowed Return URLs:** `https://localhost:3000/callback`
   - Click "Save"

## Step 3: Install Dependencies

```bash
npm install
```

## Step 4: Generate SSL Certificates

Amazon requires HTTPS even for localhost development:

```bash
npm run generate-cert
```

This will create self-signed certificates in the `certs/` directory.

## Step 5: Trust the Certificate in Your Browser

### Chrome / Edge:
1. Navigate to `https://localhost:3000`
2. Click "Advanced" or "Not secure"
3. Click "Proceed to localhost (unsafe)"

**OR** Import the certificate:
1. Go to `chrome://settings/certificates`
2. Click "Authorities" tab
3. Click "Import"
4. Select `certs/cert.pem`
5. Check "Trust this certificate for identifying websites"
6. Click "OK"

### Firefox:
1. Navigate to `https://localhost:3000`
2. Click "Advanced"
3. Click "Accept the Risk and Continue"

## Step 6: Start the Server

```bash
npm start
```

You should see:
```
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║          🚀 Login with Amazon Demo Server Running 🚀          ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝

  🌐 Server URL:     https://localhost:3000
  📝 Callback URL:   https://localhost:3000/callback
  🏥 Health Check:   https://localhost:3000/health

  ⚙️  Configuration:
     Client ID:      ✓ Configured
     Client Secret:  ✓ Configured
```

## Step 7: Test the Application

1. Open your browser and go to: `https://localhost:3000`
2. Click the "Login with Amazon" button
3. Sign in with your Amazon account
4. Authorize the application
5. You'll be redirected back to see your user data in JSON format!

## ✅ Verification Checklist

Before testing, make sure:

- [ ] `.env` file exists with valid `LWA_CLIENT_ID` and `LWA_CLIENT_SECRET`
- [ ] SSL certificates generated in `certs/` directory
- [ ] Allowed Origins includes `https://localhost:3000`
- [ ] Allowed Return URLs includes `https://localhost:3000/callback`
- [ ] Server is running at `https://localhost:3000`
- [ ] Certificate is trusted in your browser (or security warning accepted)

## 🐛 Common Issues

### Issue: "LWA_CLIENT_ID not configured"
**Solution:** Make sure you created the `.env` file with your credentials.

### Issue: "Invalid redirect_uri" from Amazon
**Solution:** Ensure the redirect URI in Amazon Console exactly matches: `https://localhost:3000/callback`

### Issue: Browser shows "Your connection is not private"
**Solution:** This is expected with self-signed certificates. Click "Advanced" and proceed, or import the certificate.

### Issue: "SSL certificates not found"
**Solution:** Run `npm run generate-cert` to generate the certificates.

## 📞 Need Help?

- Check the main [README.md](./README.md) for detailed documentation
- Review the [Troubleshooting section](./README.md#-troubleshooting)
- Visit [Amazon Developer Forums](https://forums.developer.amazon.com/)

---

**Happy coding! 🎉**

