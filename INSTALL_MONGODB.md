# 🔧 MongoDB Installation Guide for Windows

## MongoDB is Required!

HEAL-Fed requires MongoDB to store model data, client information, and training rounds.

---

## Option 1: Install MongoDB Community Edition (Recommended)

### Step 1: Download MongoDB

1. Go to: https://www.mongodb.com/try/download/community
2. Select:
   - **Version**: 7.0.x (or latest)
   - **Platform**: Windows x64
   - **Package**: MSI
3. Click **Download**

### Step 2: Install MongoDB

1. Run the downloaded `.msi` installer
2. Choose **Complete** installation
3. **Important:** Check **"Install MongoDB as a Service"**
4. **Important:** Check **"Install MongoDB Compass"** (GUI tool)
5. Click **Next** through the installation
6. Click **Install**

### Step 3: Verify Installation

Open PowerShell and run:
```powershell
mongod --version
```

You should see:
```
db version v7.0.x
...
```

### Step 4: Create Data Directory

MongoDB needs a directory to store data:

```powershell
mkdir C:\data\db
```

### Step 5: Start MongoDB

MongoDB should start automatically as a Windows Service.

To verify:
```powershell
# Check if MongoDB service is running
Get-Service -Name MongoDB

# Or start manually
net start MongoDB
```

---

## Option 2: Use MongoDB Atlas (Cloud - Free Tier)

If you don't want to install locally, use MongoDB's cloud service:

### Step 1: Create Atlas Account

1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Sign up for free

### Step 2: Create Cluster

1. Click **"Build a Database"**
2. Choose **M0 (Free Forever)** tier
3. Select a cloud provider and region (nearest to you)
4. Click **"Create"**

### Step 3: Get Connection String

1. Click **"Connect"**
2. Add your current IP address to whitelist
3. Create database user (username + password)
4. Choose **"Connect your application"**
5. Copy the connection string

Example:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/heal-fed?retryWrites=true&w=majority
```

### Step 4: Update .env

Edit `server/.env`:
```
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/heal-fed?retryWrites=true&w=majority
```

Replace `username` and `password` with your credentials.

---

## Option 3: Use Docker (Advanced)

If you have Docker installed:

```powershell
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

---

## Verification

### Test Connection

```powershell
# Install MongoDB Shell (if not installed)
# Download from: https://www.mongodb.com/try/download/shell

mongosh

# You should see:
# Current Mongosh Log ID: ...
# Connecting to: mongodb://127.0.0.1:27017/
```

### Create Test Database

```powershell
# In mongosh:
use heal-fed
db.test.insertOne({name: "test"})
db.test.find()

# Should return your test document
```

---

## Next Steps After MongoDB Installation

1. **Restart your terminal** to refresh environment variables
2. **Verify installation**:
   ```powershell
   mongod --version
   ```

3. **Start MongoDB** (if not running as service):
   ```powershell
   mongod --dbpath C:\data\db
   ```

4. **Continue with HEAL-Fed setup**:
   - Go back to [QUICKSTART.md](QUICKSTART.md)
   - Skip to "Step 2: Start Server"

---

## Common Issues

### Issue: "mongod is not recognized"

**Solution:**
1. Add MongoDB to PATH:
   - Search "Environment Variables" in Windows
   - Edit "Path" in System Variables
   - Add: `C:\Program Files\MongoDB\Server\7.0\bin`
   - Restart terminal

### Issue: "Data directory not found"

**Solution:**
```powershell
mkdir C:\data\db
```

### Issue: "Address already in use"

**Solution:**
Another process is using port 27017
```powershell
# Find the process
netstat -ano | findstr :27017

# Kill it
taskkill /PID <PID> /F
```

### Issue: "Access denied"

**Solution:**
Run PowerShell as Administrator

---

## MongoDB Compass (GUI Tool)

MongoDB Compass provides a visual interface:

1. Open **MongoDB Compass**
2. Connection string: `mongodb://localhost:27017`
3. Click **Connect**
4. Browse your `heal-fed` database

---

## Alternative: Using MongoDB in WSL (Windows Subsystem for Linux)

If you have WSL installed:

```bash
# In WSL terminal
sudo apt update
sudo apt install mongodb
sudo service mongodb start
```

Then use connection string:
```
mongodb://localhost:27017/heal-fed
```

---

## Quick Reference

### Start MongoDB Service
```powershell
net start MongoDB
```

### Stop MongoDB Service
```powershell
net stop MongoDB
```

### Check MongoDB Status
```powershell
Get-Service -Name MongoDB
```

### Connect with Shell
```powershell
mongosh
```

### View Databases
```javascript
show dbs
```

### Use HEAL-Fed Database
```javascript
use heal-fed
show collections
```

---

## 🎯 You're Ready!

Once MongoDB is installed and running:

1. ✅ MongoDB installed
2. ✅ MongoDB service running
3. ✅ Can connect with mongosh

**Return to [QUICKSTART.md](QUICKSTART.md) to continue!**

---

**Need more help? Check MongoDB's official documentation:**
https://www.mongodb.com/docs/manual/installation/
