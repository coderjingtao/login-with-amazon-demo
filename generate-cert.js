const selfsigned = require('selfsigned');
const fs = require('fs');
const path = require('path');

const certsDir = path.join(__dirname, 'certs');

// Ensure certs directory exists
if (!fs.existsSync(certsDir)) {
  fs.mkdirSync(certsDir, { recursive: true });
}

const certPath = path.join(certsDir, 'cert.pem');
const keyPath = path.join(certsDir, 'key.pem');

console.log('Generating self-signed SSL certificate for HTTPS...\n');

try {
  // Define certificate attributes
  const attrs = [
    { name: 'commonName', value: 'localhost' },
    { name: 'countryName', value: 'US' },
    { name: 'organizationName', value: 'LWA Demo' }
  ];

  // Generate self-signed certificate
  const pems = selfsigned.generate(attrs, {
    days: 365,
    keySize: 2048,
    algorithm: 'sha256',
    extensions: [
      {
        name: 'subjectAltName',
        altNames: [
          { type: 2, value: 'localhost' },
          { type: 7, ip: '127.0.0.1' }
        ]
      }
    ]
  });

  // Write certificate and private key to files
  fs.writeFileSync(certPath, pems.cert);
  fs.writeFileSync(keyPath, pems.private);

  console.log('✓ Certificate generated successfully!');
  console.log(`  - Certificate: ${certPath}`);
  console.log(`  - Private Key: ${keyPath}`);
  console.log('\n⚠ IMPORTANT: You need to trust this self-signed certificate in your browser.');
  console.log('  For Chrome/Edge: Navigate to chrome://settings/certificates and import cert.pem');
  console.log('  For Firefox: Accept the security exception when visiting https://localhost:3000\n');
} catch (error) {
  console.error('\n✗ Error generating certificate:', error.message);
  process.exit(1);
}

