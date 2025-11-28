# API Testing Guide

This guide shows you multiple ways to test your CarryMate Connect API.

## 🚀 Quick Start

First, make sure your server is running:
```bash
npm run dev
```

You should see:
```
✅ MongoDB Connected Successfully!
Server running in development mode on port 5000
```

---

## Method 1: Using Browser (Easiest for GET requests)

### Test Health Endpoint
Open your browser and go to:
```
http://localhost:5000/api/health
```

You should see:
```json
{
  "success": true,
  "message": "CarryMate Connect API is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

---

## Method 2: Using cURL (Command Line)

### 1. Health Check
```bash
curl http://localhost:5000/api/health
```

### 2. Register a New User
```bash
curl -X POST http://localhost:5000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@example.com\",\"password\":\"test123\",\"firstName\":\"John\",\"lastName\":\"Doe\"}"
```

**Note**: On Windows CMD, use `^` for line continuation. On PowerShell or Git Bash, use `\` instead.

### 3. Login
```bash
curl -X POST http://localhost:5000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@example.com\",\"password\":\"test123\"}"
```

**Save the token** from the response for authenticated requests!

### 4. Get Current User (Protected Route)
```bash
curl http://localhost:5000/api/auth/me ^
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

Replace `YOUR_TOKEN_HERE` with the token from login response.

### 5. Create a Traveler Registration
```bash
curl -X POST http://localhost:5000/api/travelers ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer YOUR_TOKEN_HERE" ^
  -d "{\"currentCountry\":\"United States\",\"destinationCountry\":\"France\",\"travelDateFrom\":\"2024-03-15\",\"travelDateTo\":\"2024-03-20\",\"maxSize\":\"medium\",\"maxWeight\":5,\"compensation\":50}"
```

### 6. Create a Package Request
```bash
curl -X POST http://localhost:5000/api/requests ^
  -H "Content-Type: application/json" ^
  -H "Authorization: Bearer YOUR_TOKEN_HERE" ^
  -d "{\"itemDescription\":\"Electronics - Laptop\",\"originCountry\":\"United States\",\"destinationCountry\":\"France\",\"packageSize\":\"medium\",\"packageWeight\":3,\"budget\":75}"
```

### 7. Get All Travelers
```bash
curl http://localhost:5000/api/travelers
```

### 8. Get Match Suggestions
```bash
curl http://localhost:5000/api/matches/suggestions ^
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

---

## Method 3: Using Postman (Recommended for Complex Testing)

### Setup Postman

1. **Download Postman**: [https://www.postman.com/downloads/](https://www.postman.com/downloads/)

2. **Create a New Collection**: "CarryMate API"

3. **Set Base URL Variable**:
   - Go to Collection → Variables
   - Add variable: `base_url` = `http://localhost:5000/api`
   - Add variable: `token` = (leave empty, will be set after login)

### Test Endpoints in Postman

#### 1. Health Check
- **Method**: GET
- **URL**: `{{base_url}}/health`
- **Headers**: None

#### 2. Register User
- **Method**: POST
- **URL**: `{{base_url}}/auth/register`
- **Headers**: 
  - `Content-Type: application/json`
- **Body** (raw JSON):
```json
{
  "email": "test@example.com",
  "password": "test123",
  "firstName": "John",
  "lastName": "Doe",
  "phoneNumber": "+1234567890"
}
```

#### 3. Login
- **Method**: POST
- **URL**: `{{base_url}}/auth/login`
- **Headers**: 
  - `Content-Type: application/json`
- **Body** (raw JSON):
```json
{
  "email": "test@example.com",
  "password": "test123"
}
```

**After login, copy the token and set it in the `token` variable!**

#### 4. Get Current User
- **Method**: GET
- **URL**: `{{base_url}}/auth/me`
- **Headers**: 
  - `Authorization: Bearer {{token}}`

#### 5. Create Traveler
- **Method**: POST
- **URL**: `{{base_url}}/travelers`
- **Headers**: 
  - `Content-Type: application/json`
  - `Authorization: Bearer {{token}}`
- **Body** (raw JSON):
```json
{
  "currentCountry": "United States",
  "destinationCountry": "France",
  "travelDateFrom": "2024-03-15",
  "travelDateTo": "2024-03-20",
  "maxSize": "medium",
  "maxWeight": 5,
  "compensation": 50
}
```

#### 6. Create Package Request
- **Method**: POST
- **URL**: `{{base_url}}/requests`
- **Headers**: 
  - `Content-Type: application/json`
  - `Authorization: Bearer {{token}}`
- **Body** (raw JSON):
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

#### 7. Get Match Suggestions
- **Method**: GET
- **URL**: `{{base_url}}/matches/suggestions`
- **Headers**: 
  - `Authorization: Bearer {{token}}`

---

## Method 4: Using Insomnia (Alternative to Postman)

1. **Download Insomnia**: [https://insomnia.rest/download](https://insomnia.rest/download)

2. **Create a New Request Collection**

3. **Set Environment Variables**:
   - `base_url`: `http://localhost:5000/api`
   - `token`: (set after login)

4. **Use the same endpoints as Postman above**

---

## Method 5: Using VS Code REST Client Extension

### Install REST Client Extension

1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X)
3. Search for "REST Client" by Huachao Mao
4. Install it

### Create Test File

Create a file `api-tests.http` in your backend folder:

```http
### Variables
@baseUrl = http://localhost:5000/api
@token = 

### Health Check
GET {{baseUrl}}/health

### Register User
POST {{baseUrl}}/auth/register
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "test123",
  "firstName": "John",
  "lastName": "Doe"
}

### Login
POST {{baseUrl}}/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "test123"
}

### Get Current User (Copy token from login response and paste above)
GET {{baseUrl}}/auth/me
Authorization: Bearer {{token}}

### Create Traveler
POST {{baseUrl}}/travelers
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "currentCountry": "United States",
  "destinationCountry": "France",
  "travelDateFrom": "2024-03-15",
  "travelDateTo": "2024-03-20",
  "maxSize": "medium",
  "maxWeight": 5,
  "compensation": 50
}

### Create Package Request
POST {{baseUrl}}/requests
Content-Type: application/json
Authorization: Bearer {{token}}

{
  "itemDescription": "Electronics - Laptop",
  "originCountry": "United States",
  "destinationCountry": "France",
  "packageSize": "medium",
  "packageWeight": 3,
  "budget": 75
}

### Get All Travelers
GET {{baseUrl}}/travelers

### Get Match Suggestions
GET {{baseUrl}}/matches/suggestions
Authorization: Bearer {{token}}
```

Then click "Send Request" above each request!

---

## Method 6: Using PowerShell (Windows)

### Health Check
```powershell
Invoke-RestMethod -Uri "http://localhost:5000/api/health" -Method Get
```

### Register User
```powershell
$body = @{
    email = "test@example.com"
    password = "test123"
    firstName = "John"
    lastName = "Doe"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method Post -Body $body -ContentType "application/json"
```

### Login
```powershell
$body = @{
    email = "test@example.com"
    password = "test123"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method Post -Body $body -ContentType "application/json"
$token = $response.token
Write-Host "Token: $token"
```

### Get Current User
```powershell
$headers = @{
    Authorization = "Bearer $token"
}

Invoke-RestMethod -Uri "http://localhost:5000/api/auth/me" -Method Get -Headers $headers
```

---

## 📋 Complete API Endpoints List

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (Protected)

### Travelers
- `POST /api/travelers` - Create traveler registration (Protected)
- `GET /api/travelers` - Get all active travelers
- `GET /api/travelers/my-trips` - Get my trips (Protected)
- `PUT /api/travelers/:id` - Update traveler (Protected)
- `DELETE /api/travelers/:id` - Delete traveler (Protected)

### Package Requests
- `POST /api/requests` - Create package request (Protected)
- `GET /api/requests` - Get all package requests
- `GET /api/requests/my-requests` - Get my requests (Protected)
- `PUT /api/requests/:id` - Update request (Protected)
- `DELETE /api/requests/:id` - Cancel request (Protected)

### Matches
- `GET /api/matches/suggestions` - Get match suggestions (Protected)
- `POST /api/matches/:id/accept` - Accept match (Protected)
- `POST /api/matches/:id/reject` - Reject match (Protected)
- `GET /api/matches/my-matches` - Get my matches (Protected)
- `POST /api/matches/:id/message` - Send message (Protected)

### Profile
- `GET /api/profile` - Get profile with stats (Protected)
- `PUT /api/profile` - Update profile (Protected)

### Health
- `GET /api/health` - Health check

---

## 🔑 Authentication Flow

1. **Register** or **Login** to get a JWT token
2. **Copy the token** from the response
3. **Add token to headers** for protected routes:
   ```
   Authorization: Bearer YOUR_TOKEN_HERE
   ```

---

## ✅ Testing Checklist

- [ ] Server is running (`npm run dev`)
- [ ] Health endpoint works
- [ ] Can register a new user
- [ ] Can login and get token
- [ ] Can access protected routes with token
- [ ] Can create traveler registration
- [ ] Can create package request
- [ ] Can see match suggestions
- [ ] Can accept/reject matches

---

## 🐛 Troubleshooting

### "Cannot GET /api/..."
- Make sure server is running
- Check the URL is correct
- Verify the endpoint exists

### "Unauthorized" or "Not authorized"
- Make sure you're including the token in headers
- Check token format: `Bearer YOUR_TOKEN`
- Token might be expired (24 hours)

### "Validation failed"
- Check request body format
- Verify all required fields are present
- Check data types match requirements

### Connection refused
- Make sure server is running on port 5000
- Check if another process is using port 5000
- Verify MongoDB is connected

---

## 📚 Recommended Testing Order

1. **Health Check** - Verify server is running
2. **Register** - Create a test user
3. **Login** - Get authentication token
4. **Get Me** - Test protected route
5. **Create Traveler** - Test traveler creation
6. **Create Request** - Test package request creation
7. **Get Suggestions** - Test matching algorithm
8. **Accept Match** - Test match acceptance

Happy Testing! 🚀

