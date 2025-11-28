# Database Check Guide

## Overview
This guide will help you check if your MongoDB database tables (collections) are created and if data is being saved.

## Prerequisites
- MongoDB installed and running (local or MongoDB Atlas)
- Backend server running
- MongoDB connection string/credentials

---

## Method 1: Using MongoDB Compass (GUI - Recommended)

### Step 1: Install MongoDB Compass
Download from: https://www.mongodb.com/try/download/compass

### Step 2: Connect to Your Database
1. Open MongoDB Compass
2. Enter your connection string:
   - **Local**: `mongodb://localhost:27017`
   - **MongoDB Atlas**: Your connection string from Atlas dashboard
3. Click "Connect"

### Step 3: Check Collections
1. In the left sidebar, you should see your database name
2. Click on it to expand
3. Look for these collections:
   - ✅ `users` - User accounts
   - ✅ `travelers` - Traveler registrations
   - ✅ `packagerequests` or `requests` - Package requests
   - ✅ `matches` - Match records

### Step 4: Check Data
1. Click on each collection
2. You should see documents (records) if data has been saved
3. Check the count at the top of each collection

---

## Method 2: Using MongoDB Shell (Command Line)

### Step 1: Open MongoDB Shell
```bash
mongosh
# or for older versions
mongo
```

### Step 2: Connect to Your Database
```javascript
// For local MongoDB
use package-delivery

// For MongoDB Atlas (replace with your connection string)
mongosh "mongodb+srv://username:password@cluster.mongodb.net/package-delivery"
```

### Step 3: List All Collections
```javascript
show collections
```

Expected output:
```
users
travelers
packagerequests
matches
```

### Step 4: Check Collection Counts
```javascript
// Count documents in each collection
db.users.countDocuments()
db.travelers.countDocuments()
db.packagerequests.countDocuments()
db.matches.countDocuments()
```

### Step 5: View Sample Documents
```javascript
// View all users
db.users.find().pretty()

// View all travelers
db.travelers.find().pretty()

// View all package requests
db.packagerequests.find().pretty()

// View all matches
db.matches.find().pretty()
```

### Step 6: View Specific User's Data
```javascript
// Find a user by email
db.users.findOne({ email: "your-email@example.com" })

// Find travelers by user ID
db.travelers.find({ userId: ObjectId("user_id_here") })

// Find requests by user ID
db.packagerequests.find({ userId: ObjectId("user_id_here") })
```

---

## Method 3: Check Backend Code

### Step 1: Locate Your Backend Project
Your backend should be in a separate folder/project. Look for:
- `server/` folder
- `backend/` folder
- Or a separate repository

### Step 2: Check Database Models/Schemas
Look for files like:
- `models/User.js` or `models/User.ts`
- `models/Traveler.js` or `models/Traveler.ts`
- `models/PackageRequest.js` or `models/PackageRequest.ts`
- `models/Match.js` or `models/Match.ts`

These files should define Mongoose schemas like:
```javascript
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  firstName: String,
  lastName: String,
  phoneNumber: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
```

### Step 3: Check Database Connection
Look for a file like `config/database.js` or `db/connection.js`:
```javascript
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log('MongoDB connected'))
.catch(err => console.error('MongoDB connection error:', err));
```

### Step 4: Check API Routes
Verify that your backend has routes that create data:
- `POST /api/auth/register` - Creates users
- `POST /api/travelers` - Creates travelers
- `POST /api/requests` - Creates package requests

---

## Method 4: Test API Endpoints Directly

### Step 1: Check if Backend is Running
```bash
# Check if backend is running on port 5000
curl http://localhost:5000/api/health
# or
curl http://localhost:5000/api
```

### Step 2: Test Registration Endpoint
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test123",
    "firstName": "Test",
    "lastName": "User"
  }'
```

### Step 3: Check Response
If successful, you should get a response with a token and user data.

---

## Troubleshooting

### Issue: No Collections Found
**Solution**: 
- Collections are created automatically when first document is inserted
- Make sure your backend is actually saving data
- Check backend logs for errors

### Issue: Collections Exist But No Data
**Possible Causes**:
1. Backend not saving data properly
2. Wrong database being used
3. Data being saved to different database

**Solution**:
- Check backend logs
- Verify database connection string in backend `.env` file
- Test API endpoints to see if they return errors

### Issue: Can't Connect to MongoDB
**Solution**:
- Check if MongoDB is running: `mongod --version`
- Verify connection string
- Check firewall settings
- For MongoDB Atlas: Check IP whitelist

---

## Quick Verification Checklist

- [ ] MongoDB is running (local or Atlas)
- [ ] Backend server is running
- [ ] Database connection is established (check backend logs)
- [ ] Collections exist in database
- [ ] Can see data in collections after registration
- [ ] API endpoints return success responses

---

## Expected Collections Structure

### Users Collection
```json
{
  "_id": ObjectId("..."),
  "email": "user@example.com",
  "password": "$2b$10$...", // hashed
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890",
  "createdAt": ISODate("2024-01-01T00:00:00Z"),
  "updatedAt": ISODate("2024-01-01T00:00:00Z")
}
```

### Travelers Collection
```json
{
  "_id": ObjectId("..."),
  "userId": ObjectId("..."), // reference to users
  "currentCountry": "United States",
  "destinationCountry": "France",
  "travelDateFrom": ISODate("2024-03-15T00:00:00Z"),
  "travelDateTo": ISODate("2024-03-20T00:00:00Z"),
  "maxSize": "medium",
  "maxWeight": 5,
  "compensation": 50,
  "status": "active",
  "createdAt": ISODate("2024-01-01T00:00:00Z"),
  "updatedAt": ISODate("2024-01-01T00:00:00Z")
}
```

### Package Requests Collection
```json
{
  "_id": ObjectId("..."),
  "userId": ObjectId("..."), // reference to users
  "itemDescription": "Electronics",
  "originCountry": "United States",
  "destinationCountry": "France",
  "packageSize": "medium",
  "packageWeight": 3,
  "budget": 75,
  "status": "pending",
  "createdAt": ISODate("2024-01-01T00:00:00Z"),
  "updatedAt": ISODate("2024-01-01T00:00:00Z")
}
```

---

## Next Steps

1. **If collections don't exist**: Your backend needs to be set up first
2. **If collections exist but empty**: Test your registration/creation endpoints
3. **If data exists**: Great! Your backend is working correctly

---

## Need Help?

If you're still having issues:
1. Check your backend server logs for errors
2. Verify your MongoDB connection string
3. Make sure your backend models match the schema in BACKEND_SPECIFICATION.md
4. Test API endpoints using Postman or curl

