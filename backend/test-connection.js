/**
 * Database Connection Test Script
 * Run this to verify your MongoDB connection is working
 * Usage: node test-connection.js
 */

require('dotenv').config();
const mongoose = require('mongoose');

async function testConnection() {
  console.log('🔍 Testing MongoDB Connection...\n');
  
  // Check if MONGODB_URI is set
  if (!process.env.MONGODB_URI) {
    console.error('❌ ERROR: MONGODB_URI is not set in .env file');
    process.exit(1);
  }

  console.log('📋 Connection Details:');
  // Mask password in connection string for security
  const maskedUri = process.env.MONGODB_URI.replace(/:[^:@]+@/, ':****@');
  console.log(`   URI: ${maskedUri}\n`);

  try {
    // Attempt connection
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log('✅ SUCCESS: MongoDB Connected!');
    console.log(`   Host: ${conn.connection.host}`);
    console.log(`   Database: ${conn.connection.name}`);
    console.log(`   Ready State: ${conn.connection.readyState === 1 ? 'Connected' : 'Not Connected'}\n`);

    // Test a simple operation
    const collections = await conn.connection.db.listCollections().toArray();
    console.log(`📊 Collections in database: ${collections.length}`);
    if (collections.length > 0) {
      console.log('   Collections:', collections.map(c => c.name).join(', '));
    } else {
      console.log('   (No collections yet - this is normal for a new database)');
    }

    // Close connection
    await mongoose.connection.close();
    console.log('\n✅ Connection test completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ FAILED: MongoDB Connection Error');
    console.error(`   Error: ${error.message}\n`);

    // Provide helpful troubleshooting tips
    console.log('🔧 Troubleshooting Tips:');
    
    if (error.message.includes('authentication failed')) {
      console.log('   1. Check your username and password in MONGODB_URI');
      console.log('   2. Make sure you\'re using the database user credentials, not your Atlas account');
      console.log('   3. URL-encode special characters in password (e.g., @ becomes %40)');
    } else if (error.message.includes('ENOTFOUND') || error.message.includes('getaddrinfo')) {
      console.log('   1. Check your cluster URL in MONGODB_URI');
      console.log('   2. Verify the cluster name is correct');
    } else if (error.message.includes('IP') || error.message.includes('whitelist')) {
      console.log('   1. Go to MongoDB Atlas → Network Access');
      console.log('   2. Add your current IP address or use 0.0.0.0/0 for development');
    } else if (error.message.includes('timeout')) {
      console.log('   1. Check your internet connection');
      console.log('   2. Verify your IP is whitelisted in MongoDB Atlas');
      console.log('   3. Check if your firewall is blocking the connection');
    }

    process.exit(1);
  }
}

// Run the test
testConnection();

