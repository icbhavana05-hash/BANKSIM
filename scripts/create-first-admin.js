// Script to create the first admin account
// Run with: node scripts/create-first-admin.js

const { MongoClient } = require('mongodb');
const fs = require('fs');
const path = require('path');

// Read .env file
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf-8');
  envContent.split('\n').forEach(line => {
    const [key, ...valueParts] = line.split('=');
    if (key && valueParts.length > 0) {
      process.env[key.trim()] = valueParts.join('=').trim();
    }
  });
}

const uri = process.env.MONGO_URI;
const dbName = process.env.MONGO_DB || 'banksim';

if (!uri) {
  console.error('❌ MONGO_URI not found in .env');
  process.exit(1);
}

async function createFirstAdmin() {
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB');
    
    const db = client.db(dbName);
    const adminsCol = db.collection('admins');
    
    // Check if any admin exists
    const existingAdmin = await adminsCol.findOne({});
    if (existingAdmin) {
      console.log('⚠️  Admin accounts already exist. Use the Admin Management page to create more.');
      return;
    }
    
    // Create first super admin
    const firstAdmin = {
      username: 'admin',
      password: 'admin123', // Change this in production!
      email: 'admin@banksim.com',
      fullName: 'System Administrator',
      role: 'super-admin',
      isActive: true,
      createdAt: new Date(),
    };
    
    await adminsCol.insertOne(firstAdmin);
    
    console.log('\n✅ First admin account created successfully!');
    console.log('\n📝 Login Credentials:');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('\n⚠️  IMPORTANT: Change the password after first login!\n');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.close();
  }
}

createFirstAdmin();
