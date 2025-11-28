# Backend Specification for Package Delivery Matching Platform

## Overview
This document outlines the backend requirements for a platform that connects travelers with people who need packages delivered. The backend should be built with **Node.js** and **MongoDB**.

## Technology Stack
- **Runtime**: Node.js (v18+)
- **Database**: MongoDB
- **Authentication**: JWT (JSON Web Tokens)
- **Framework**: Express.js (recommended)

---

## Database Schema (MongoDB Collections)

### 1. Users Collection
```javascript
{
  _id: ObjectId,
  email: String (unique, required),
  password: String (hashed, required),
  firstName: String,
  lastName: String,
  phoneNumber: String,
  createdAt: Date,
  updatedAt: Date
}
```

### 2. Travelers Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: Users),
  currentCountry: String (required),
  destinationCountry: String (required),
  travelDateFrom: Date (required),
  travelDateTo: Date (required),
  maxSize: String (required), // e.g., "small", "medium", "large"
  maxWeight: Number (required), // in kg
  compensation: Number (required), // desired compensation amount
  spacePhoto: String, // URL to uploaded photo (optional)
  status: String (enum: ["active", "inactive", "completed"]),
  createdAt: Date,
  updatedAt: Date
}
```

### 3. Package Requests Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: Users),
  itemDescription: String (required),
  originCountry: String (required),
  destinationCountry: String (required),
  packageSize: String (required), // e.g., "small", "medium", "large"
  packageWeight: Number (required), // in kg
  budget: Number (required), // willing to pay amount
  status: String (enum: ["pending", "matched", "in_transit", "delivered", "cancelled"]),
  createdAt: Date,
  updatedAt: Date
}
```

### 4. Matches Collection
```javascript
{
  _id: ObjectId,
  travelerId: ObjectId (ref: Travelers),
  requesterId: ObjectId (ref: Users),
  packageRequestId: ObjectId (ref: PackageRequests),
  matchScore: Number, // algorithm-based compatibility score
  status: String (enum: ["suggested", "accepted", "rejected", "completed"]),
  negotiatedPrice: Number,
  messages: [{
    senderId: ObjectId,
    message: String,
    timestamp: Date
  }],
  createdAt: Date,
  updatedAt: Date
}
```

---

## API Endpoints

### Authentication Endpoints

#### POST `/api/auth/register`
**Description**: Register a new user  
**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890"
}
```
**Response**: 
```json
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "_id": "user_id",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

#### POST `/api/auth/login`
**Description**: Login existing user  
**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```
**Response**: Same as register

#### GET `/api/auth/me`
**Description**: Get current user profile  
**Headers**: `Authorization: Bearer {token}`  
**Response**:
```json
{
  "user": {
    "_id": "user_id",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "phoneNumber": "+1234567890"
  }
}
```

---

### Traveler Endpoints

#### POST `/api/travelers`
**Description**: Register as a traveler  
**Headers**: `Authorization: Bearer {token}`  
**Request Body**:
```json
{
  "currentCountry": "United States",
  "destinationCountry": "France",
  "travelDateFrom": "2024-03-15",
  "travelDateTo": "2024-03-20",
  "maxSize": "medium",
  "maxWeight": 5,
  "compensation": 50,
  "spacePhoto": "url_to_photo"
}
```
**Response**:
```json
{
  "success": true,
  "traveler": { /* traveler object */ }
}
```

#### GET `/api/travelers`
**Description**: Get all active travelers (with filters)  
**Query Params**: 
- `destinationCountry` (optional)
- `travelDateFrom` (optional)
- `travelDateTo` (optional)

#### GET `/api/travelers/my-trips`
**Description**: Get logged-in user's traveler registrations  
**Headers**: `Authorization: Bearer {token}`

#### PUT `/api/travelers/:id`
**Description**: Update traveler registration  
**Headers**: `Authorization: Bearer {token}`

#### DELETE `/api/travelers/:id`
**Description**: Delete traveler registration  
**Headers**: `Authorization: Bearer {token}`

---

### Package Request Endpoints

#### POST `/api/requests`
**Description**: Create a package delivery request  
**Headers**: `Authorization: Bearer {token}`  
**Request Body**:
```json
{
  "itemDescription": "Electronics - Laptop",
  "originCountry": "United States",
  "destinationCountry": "France",
  "packageSize": "medium",
  "packageWeight": 3,
  "budget": 75
}
```

#### GET `/api/requests`
**Description**: Get all package requests (with filters)  
**Query Params**: 
- `originCountry` (optional)
- `destinationCountry` (optional)
- `status` (optional)

#### GET `/api/requests/my-requests`
**Description**: Get logged-in user's package requests  
**Headers**: `Authorization: Bearer {token}`

#### PUT `/api/requests/:id`
**Description**: Update package request  
**Headers**: `Authorization: Bearer {token}`

#### DELETE `/api/requests/:id`
**Description**: Cancel package request  
**Headers**: `Authorization: Bearer {token}`

---

### Matching Endpoints

#### GET `/api/matches/suggestions`
**Description**: Get suggested matches for current user  
**Headers**: `Authorization: Bearer {token}`  
**Response**:
```json
{
  "matches": [
    {
      "_id": "match_id",
      "traveler": { /* traveler details */ },
      "packageRequest": { /* package details */ },
      "matchScore": 85,
      "compatibilityReasons": [
        "Same route",
        "Travel dates align",
        "Package fits capacity"
      ]
    }
  ]
}
```

#### POST `/api/matches/:id/accept`
**Description**: Accept a match suggestion  
**Headers**: `Authorization: Bearer {token}`

#### POST `/api/matches/:id/reject`
**Description**: Reject a match suggestion  
**Headers**: `Authorization: Bearer {token}`

#### GET `/api/matches/my-matches`
**Description**: Get user's accepted matches  
**Headers**: `Authorization: Bearer {token}`

#### POST `/api/matches/:id/message`
**Description**: Send a message in a match  
**Headers**: `Authorization: Bearer {token}`  
**Request Body**:
```json
{
  "message": "Hi, when can we arrange pickup?"
}
```

---

### Profile Endpoints

#### GET `/api/profile`
**Description**: Get user profile with stats  
**Headers**: `Authorization: Bearer {token}`  
**Response**:
```json
{
  "user": { /* user details */ },
  "stats": {
    "totalTrips": 5,
    "totalRequests": 3,
    "completedDeliveries": 4,
    "rating": 4.8
  }
}
```

#### PUT `/api/profile`
**Description**: Update user profile  
**Headers**: `Authorization: Bearer {token}`  
**Request Body**:
```json
{
  "firstName": "John",
  "lastName": "Smith",
  "phoneNumber": "+1234567890"
}
```

---

## Matching Algorithm Requirements

The backend should implement a matching algorithm that considers:

1. **Route Compatibility**: Origin and destination countries must match
2. **Date Compatibility**: Package request dates should align with travel dates
3. **Size & Weight Constraints**: Package must fit traveler's capacity
4. **Budget Compatibility**: Budget should be >= compensation expectation
5. **User Ratings**: Prioritize users with better ratings (future feature)

**Suggested Match Score Formula**:
```
matchScore = (routeMatch * 40) + (dateCompatibility * 30) + (budgetMatch * 20) + (capacityMatch * 10)
```

---

## Security Requirements

1. **Password Hashing**: Use bcrypt with minimum 10 salt rounds
2. **JWT Tokens**: 
   - Access tokens expire in 24 hours
   - Store user ID and email in token payload
3. **Input Validation**: Validate all inputs (use libraries like Joi or express-validator)
4. **Rate Limiting**: Implement rate limiting on auth endpoints (e.g., 5 login attempts per 15 minutes)
5. **CORS**: Configure CORS to accept requests from your frontend domain
6. **Environment Variables**: Store sensitive data (DB connection, JWT secret) in .env

---

## File Upload Requirements

For traveler space photos:
- Accept image files (jpg, png, webp)
- Max file size: 5MB
- Store in cloud storage (AWS S3, Cloudinary, or MongoDB GridFS)
- Return public URL to frontend

---

## Error Response Format

All errors should follow this format:
```json
{
  "success": false,
  "error": {
    "message": "Human-readable error message",
    "code": "ERROR_CODE",
    "details": {} // optional additional details
  }
}
```

---

## Environment Variables (.env)

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/package-delivery
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=24h
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## Recommended NPM Packages

```json
{
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^8.0.0",
    "bcryptjs": "^2.4.3",
    "jsonwebtoken": "^9.0.0",
    "cors": "^2.8.5",
    "dotenv": "^16.0.3",
    "express-validator": "^7.0.0",
    "express-rate-limit": "^7.0.0",
    "multer": "^1.4.5-lts.1",
    "cloudinary": "^1.40.0"
  },
  "devDependencies": {
    "nodemon": "^3.0.0"
  }
}
```

---

## Testing Requirements

Backend should include:
1. Unit tests for matching algorithm
2. Integration tests for API endpoints
3. Authentication middleware tests
4. Database connection tests

Use Jest or Mocha for testing.

---

## Deployment Notes

- Deploy on platforms like Heroku, Railway, Render, or DigitalOcean
- Use MongoDB Atlas for cloud database
- Set up CI/CD pipeline (GitHub Actions recommended)
- Enable HTTPS in production
- Set up logging (Winston or Morgan)
- Monitor with tools like PM2 or New Relic

---

## Future Enhancements to Consider

1. Real-time chat using Socket.io
2. Payment integration (Stripe)
3. Rating/review system
4. Email notifications (SendGrid/Nodemailer)
5. SMS notifications (Twilio)
6. Admin dashboard
7. Package tracking
8. Insurance options
9. Dispute resolution system
10. Multi-language support

---

## Questions for Clarification

Before starting development, the backend developer should clarify:

1. Should travelers be able to create multiple trips simultaneously?
2. Can one package request match with multiple travelers?
3. What happens when a match is accepted? Should other suggestions be automatically rejected?
4. Should there be a verification process for users?
5. What payment method will be used?
6. Do you need real-time notifications?
7. Should there be an admin role for moderation?

---

## Contact & Collaboration

When implementing, maintain clear communication about:
- API base URL for frontend integration
- Any changes to response formats
- New endpoints added
- Breaking changes to existing endpoints
