# Frontend-Backend Connection Guide

This guide explains how the frontend and backend are connected and how to verify the connection.

## ✅ What's Been Set Up

### 1. Backend CORS Configuration
- ✅ Updated to allow multiple frontend origins (5173, 8080, 3000)
- ✅ Allows credentials for authentication
- ✅ Development mode allows all origins

### 2. Frontend API Service
- ✅ Created `src/lib/api.ts` with all API endpoints
- ✅ Handles authentication tokens automatically
- ✅ TypeScript types for all API responses
- ✅ Error handling built-in

### 3. Authentication Context
- ✅ Created `src/contexts/AuthContext.tsx`
- ✅ Manages user state and authentication
- ✅ Automatically stores/retrieves tokens
- ✅ Provides `useAuth` hook for components

### 4. Updated Components
- ✅ Login page now uses real API
- ✅ App.tsx wrapped with AuthProvider

## 🔧 Configuration

### Backend (.env)
```env
PORT=5000
FRONTEND_URL=http://localhost:8080
# ... other variables
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 🚀 Testing the Connection

### Step 1: Start Backend
```bash
cd backend
npm run dev
```

You should see:
```
✅ MongoDB Connected Successfully!
Server running in development mode on port 5000
```

### Step 2: Start Frontend
```bash
cd carrymate-connect-main
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:8080/
```

### Step 3: Test Connection

#### Option A: Browser Console
1. Open http://localhost:8080
2. Open browser DevTools (F12)
3. Go to Console tab
4. Run:
```javascript
fetch('http://localhost:5000/api/health')
  .then(r => r.json())
  .then(console.log)
```

You should see:
```json
{
  "success": true,
  "message": "CarryMate Connect API is running",
  "timestamp": "..."
}
```

#### Option B: Test Login
1. Go to http://localhost:8080/login
2. Try logging in with test credentials
3. Check Network tab in DevTools to see API calls

#### Option C: Check Network Tab
1. Open DevTools → Network tab
2. Navigate to login page
3. Submit login form
4. You should see a request to `http://localhost:5000/api/auth/login`

## 📋 API Endpoints Available

All endpoints are available through the API service:

### Authentication
```typescript
import { authApi } from '@/lib/api';

// Register
await authApi.register({ email, password, firstName, lastName });

// Login
await authApi.login(email, password);

// Get current user
await authApi.getMe();

// Logout
authApi.logout();
```

### Travelers
```typescript
import { travelersApi } from '@/lib/api';

// Create traveler
await travelersApi.create({ ... });

// Get all travelers
await travelersApi.getAll();

// Get my trips
await travelersApi.getMyTrips();
```

### Package Requests
```typescript
import { requestsApi } from '@/lib/api';

// Create request
await requestsApi.create({ ... });

// Get all requests
await requestsApi.getAll();
```

### Matches
```typescript
import { matchesApi } from '@/lib/api';

// Get suggestions
await matchesApi.getSuggestions();

// Accept match
await matchesApi.accept(matchId, price);

// Send message
await matchesApi.sendMessage(matchId, message);
```

### Profile
```typescript
import { profileApi } from '@/lib/api';

// Get profile
await profileApi.get();

// Update profile
await profileApi.update({ firstName, lastName });
```

## 🔐 Authentication Flow

1. User logs in → `authApi.login()` called
2. Token received → Stored in localStorage
3. Token automatically added to all subsequent requests
4. User data stored in AuthContext
5. Components can access user via `useAuth()` hook

## 🐛 Troubleshooting

### CORS Error
**Error**: `Access to fetch at 'http://localhost:5000/api/...' from origin 'http://localhost:8080' has been blocked by CORS policy`

**Solution**:
1. Check backend is running
2. Verify CORS configuration in `server.js`
3. Check `.env` file has correct `FRONTEND_URL`

### 401 Unauthorized
**Error**: `Unauthorized` or `Not authorized to access this route`

**Solution**:
1. Check if user is logged in
2. Verify token is stored in localStorage
3. Token might be expired (24 hours)
4. Try logging in again

### Network Error
**Error**: `Network error occurred` or `Failed to fetch`

**Solution**:
1. Check backend is running on port 5000
2. Check frontend API URL in `.env` file
3. Verify no firewall blocking connection
4. Check browser console for detailed error

### Token Not Found
**Error**: User appears logged out after refresh

**Solution**:
1. Check localStorage has 'token' key
2. Verify AuthContext is loading token on mount
3. Check if token is being removed somewhere

## 📝 Next Steps

### Update Remaining Pages

1. **RegisterTraveler.tsx** - Update to use `travelersApi.create()`
2. **RegisterRequester.tsx** - Update to use `requestsApi.create()`
3. **Matching.tsx** - Update to use `matchesApi.getSuggestions()`
4. **Profile.tsx** - Update to use `profileApi.get()`

### Example: Update RegisterTraveler

```typescript
import { travelersApi } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const RegisterTraveler = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isAuthenticated) {
      toast.error('Please login first');
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      await travelersApi.create({
        currentCountry: formData.currentCountry,
        destinationCountry: formData.destinationCountry,
        travelDateFrom: formData.travelDateFrom,
        travelDateTo: formData.travelDateTo,
        maxSize: formData.maxSize as 'small' | 'medium' | 'large',
        maxWeight: Number(formData.maxWeight),
        compensation: Number(formData.compensation),
        spacePhoto: formData.spacePhoto,
      });
      
      toast.success('Registration submitted successfully!');
      navigate('/matching');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  // ... rest of component
};
```

## ✅ Verification Checklist

- [ ] Backend is running on port 5000
- [ ] Frontend is running on port 8080
- [ ] Health endpoint works: http://localhost:5000/api/health
- [ ] Frontend can call backend (check Network tab)
- [ ] Login works and token is stored
- [ ] Protected routes work with token
- [ ] No CORS errors in console
- [ ] API calls show in backend logs (morgan)

## 🎯 Summary

The frontend and backend are now connected! The connection includes:

1. ✅ CORS configured for multiple ports
2. ✅ API service with all endpoints
3. ✅ Authentication context and token management
4. ✅ Login page integrated with backend
5. ✅ TypeScript types for type safety

You can now:
- Login/Register users
- Make authenticated API calls
- Access user data throughout the app
- Build out remaining pages with API integration

Happy coding! 🚀

