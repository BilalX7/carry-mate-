# CarryMate Connect Backend

Backend API for CarryMate Connect - A platform that connects travelers with people who need packages delivered.

## Technology Stack

- **Runtime**: Node.js (v18+)
- **Database**: MongoDB
- **Framework**: Express.js
- **Authentication**: JWT (JSON Web Tokens)
- **File Upload**: Cloudinary (via Multer)

## Features

- User authentication and authorization
- Traveler registration and management
- Package request creation and management
- Intelligent matching algorithm
- Match acceptance/rejection
- In-match messaging
- User profile management
- File upload for traveler space photos

## Project Structure

```
backend/
├── config/           # Configuration files (database, cloudinary)
├── controllers/      # Route controllers
├── middlewares/      # Custom middlewares (auth, validation, error handling, upload)
├── models/           # MongoDB models
├── routes/           # API routes
├── utils/            # Utility functions (token generation, matching algorithm)
├── server.js         # Main server file
└── package.json      # Dependencies
```

## Installation

1. **Clone the repository** (if applicable) or navigate to the backend directory

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env` file in the root directory with the following variables:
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

4. **Start MongoDB**:
   Make sure MongoDB is running on your system or use MongoDB Atlas connection string.

5. **Run the server**:
   ```bash
   # Development mode (with nodemon)
   npm run dev

   # Production mode
   npm start
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile

### Travelers
- `POST /api/travelers` - Register as a traveler
- `GET /api/travelers` - Get all active travelers (with filters)
- `GET /api/travelers/my-trips` - Get logged-in user's traveler registrations
- `PUT /api/travelers/:id` - Update traveler registration
- `DELETE /api/travelers/:id` - Delete traveler registration

### Package Requests
- `POST /api/requests` - Create a package delivery request
- `GET /api/requests` - Get all package requests (with filters)
- `GET /api/requests/my-requests` - Get logged-in user's package requests
- `PUT /api/requests/:id` - Update package request
- `DELETE /api/requests/:id` - Cancel package request

### Matches
- `GET /api/matches/suggestions` - Get suggested matches for current user
- `POST /api/matches/:id/accept` - Accept a match suggestion
- `POST /api/matches/:id/reject` - Reject a match suggestion
- `GET /api/matches/my-matches` - Get user's accepted matches
- `POST /api/matches/:id/message` - Send a message in a match

### Profile
- `GET /api/profile` - Get user profile with stats
- `PUT /api/profile` - Update user profile

### Health Check
- `GET /api/health` - Check API health status

## Matching Algorithm

The matching algorithm considers:
1. **Route Compatibility** (40 points): Origin and destination countries must match
2. **Date Compatibility** (30 points): Package request dates should align with travel dates
3. **Budget Compatibility** (20 points): Budget should be >= compensation expectation
4. **Capacity Compatibility** (10 points): Package must fit traveler's capacity

Matches are only created if the total score is >= 50.

## Security Features

- Password hashing using bcrypt (10 salt rounds)
- JWT token-based authentication
- Rate limiting on auth endpoints (5 attempts per 15 minutes)
- Input validation using express-validator
- CORS configuration
- Environment variables for sensitive data

## File Upload

Traveler space photos are uploaded to Cloudinary:
- Supported formats: JPG, JPEG, PNG, WEBP
- Max file size: 5MB
- Automatic image optimization

## Error Handling

All errors follow a consistent format:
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

## Development

### Running in Development Mode
```bash
npm run dev
```

This uses `nodemon` to automatically restart the server on file changes.

### Environment Variables

Make sure to set up all required environment variables in your `.env` file. See the installation section for the complete list.

## Testing

Run tests with:
```bash
npm test
```

## Deployment

### Recommended Platforms
- Heroku
- Railway
- Render
- DigitalOcean

### Database
- Use MongoDB Atlas for cloud database

### Environment Variables
Make sure to set all environment variables in your deployment platform.

### HTTPS
Enable HTTPS in production for secure API communication.

## Future Enhancements

- Real-time chat using Socket.io
- Payment integration (Stripe)
- Rating/review system
- Email notifications
- SMS notifications
- Admin dashboard
- Package tracking
- Insurance options
- Dispute resolution system
- Multi-language support

## License

ISC

## Support

For issues or questions, please contact the development team.

