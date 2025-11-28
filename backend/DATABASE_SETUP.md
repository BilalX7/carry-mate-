# Database Setup Guide for CarryMate Connect Backend

This guide will help you set up MongoDB and connect it to your backend application.

## Option 1: MongoDB Atlas (Cloud Database - Recommended for Development & Production)

MongoDB Atlas is a cloud-hosted MongoDB service that's free to start and easy to set up.

### Step 1: Create a MongoDB Atlas Account

1. Go to [https://www.mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register)
2. Sign up for a free account (or log in if you already have one)

### Step 2: Create a New Cluster

1. After logging in, click **"Build a Database"** or **"Create"** button
2. Choose the **FREE** tier (M0 Sandbox)
3. Select a cloud provider and region (choose one closest to you)
4. Click **"Create Cluster"**
5. Wait 3-5 minutes for the cluster to be created

### Step 3: Create Database User

1. In the Security section, click **"Database Access"** (or you'll be prompted during setup)
2. Click **"Add New Database User"**
3. Choose **"Password"** authentication method
4. Enter a username (e.g., `carrymate_user`)
5. Enter a strong password (save this securely!)
6. Under "Database User Privileges", select **"Atlas admin"** or **"Read and write to any database"**
7. Click **"Add User"**

### Step 4: Configure Network Access

1. In the Security section, click **"Network Access"**
2. Click **"Add IP Address"**
3. For development, click **"Allow Access from Anywhere"** (adds `0.0.0.0/0`)
   - **Note**: For production, restrict this to your server's IP address
4. Click **"Confirm"**

### Step 5: Get Connection String

1. Click **"Database"** in the left sidebar
2. Click **"Connect"** on your cluster
3. Choose **"Connect your application"**
4. Select **"Node.js"** as the driver and version **4.1 or later**
5. Copy the connection string (it will look like):
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### Step 6: Update .env File

1. Open your `.env` file in the backend directory
2. Replace the `MONGODB_URI` with your connection string:
   ```env
   MONGODB_URI=mongodb+srv://carrymate_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/package-delivery?retryWrites=true&w=majority
   ```
   - Replace `YOUR_PASSWORD` with the password you created in Step 3
   - Replace `cluster0.xxxxx` with your actual cluster name
   - The `/package-delivery` part is the database name (you can change it)

### Step 7: Test Connection

1. Make sure your `.env` file is saved
2. Start your backend server:
   ```bash
   npm run dev
   ```
3. You should see: `MongoDB Connected: ...` in the console
4. If you see an error, check:
   - Your password is correct (URL-encode special characters if needed)
   - Network access is configured correctly
   - The connection string is correct

---

## Option 2: Local MongoDB Installation

If you prefer to run MongoDB locally on your machine.

### Step 1: Install MongoDB

#### Windows:
1. Download MongoDB Community Server from [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)
2. Run the installer
3. Choose "Complete" installation
4. Install MongoDB as a Windows Service (recommended)
5. Install MongoDB Compass (GUI tool - optional but helpful)

#### macOS:
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

#### Linux (Ubuntu/Debian):
```bash
# Import MongoDB public GPG key
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -

# Create list file
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Update and install
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

### Step 2: Verify MongoDB is Running

#### Windows:
- Check Services (services.msc) for "MongoDB" service
- Or open Command Prompt and run: `mongod --version`

#### macOS/Linux:
```bash
# Check if MongoDB is running
brew services list  # macOS
# or
sudo systemctl status mongod  # Linux

# Start if not running
brew services start mongodb-community  # macOS
# or
sudo systemctl start mongod  # Linux
```

### Step 3: Update .env File

Your `.env` file should already have the local connection string:
```env
MONGODB_URI=mongodb://localhost:27017/package-delivery
```

This is correct for local MongoDB. The database name is `package-delivery`.

### Step 4: Test Connection

1. Make sure MongoDB is running
2. Start your backend server:
   ```bash
   npm run dev
   ```
3. You should see: `MongoDB Connected: 127.0.0.1:27017` in the console

---

## Troubleshooting

### Connection Timeout (MongoDB Atlas)
- Check that your IP address is whitelisted in Network Access
- Verify your password doesn't contain special characters that need URL encoding
- Try using the connection string with `&ssl=true` parameter

### Connection Refused (Local MongoDB)
- Make sure MongoDB service is running
- Check if MongoDB is listening on port 27017:
  ```bash
  # Windows
  netstat -an | findstr 27017
  
  # macOS/Linux
  lsof -i :27017
  ```
- Try restarting MongoDB service

### Authentication Failed
- Double-check your username and password
- For MongoDB Atlas, make sure you're using the database user credentials, not your Atlas account credentials
- URL-encode special characters in password (e.g., `@` becomes `%40`)

### Database Name
- The database will be created automatically when you first connect
- You can change the database name in the connection string (the part after the last `/`)

---

## Next Steps

Once your database is connected:

1. **Test the API**: Try registering a user via `POST /api/auth/register`
2. **Check MongoDB**: Use MongoDB Compass or Atlas UI to see your collections
3. **Verify Collections**: After creating some data, you should see:
   - `users` collection
   - `travelers` collection
   - `packagerequests` collection
   - `matches` collection

## Recommended Tools

- **MongoDB Compass**: GUI tool for viewing and managing your database (free)
- **Postman/Insomnia**: For testing API endpoints
- **MongoDB Atlas UI**: Built-in web interface for cloud databases

---

## Security Notes

1. **Never commit your `.env` file** to version control (it's already in `.gitignore`)
2. **Use strong passwords** for database users
3. **Restrict IP access** in production (don't use `0.0.0.0/0`)
4. **Rotate JWT_SECRET** in production (use a long, random string)
5. **Use environment-specific `.env` files** for different environments


tjBq8pvsrjBBFPrj
bilalkoubar014_db_user
Koubar1234