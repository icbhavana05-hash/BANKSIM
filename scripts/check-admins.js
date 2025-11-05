// Script to check admin accounts in database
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

async function checkAdmins() {
  const client = new MongoClient(uri);
  
  try {
    await client.connect();
    console.log('✅ Connected to MongoDB\n');
    
    const db = client.db(dbName);
    const adminsCol = db.collection('admins');
    
    const admins = await adminsCol.find({}).toArray();
    
    if (admins.length === 0) {
      console.log('❌ No admin accounts found in database');
    } else {
      console.log(`Found ${admins.length} admin account(s):\n`);
      admins.forEach((admin, index) => {
        console.log(`Admin ${index + 1}:`);
        console.log(`  ID: ${admin._id}`);
        console.log(`  Username: "${admin.username}"`);
        console.log(`  Password: "${admin.password}"`);
        console.log(`  Email: ${admin.email}`);
        console.log(`  Full Name: ${admin.fullName}`);
        console.log(`  Role: ${admin.role}`);
        console.log(`  Active: ${admin.isActive}`);
        console.log(`  Created: ${admin.createdAt}`);
        console.log('');
      });
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.close();
  }
}

checkAdmins();
