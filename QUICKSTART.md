# HEAL-Fed Quick Start Guide

## 🚀 Getting Started in 5 Minutes

### Prerequisites Check

Before starting, ensure you have installed:

1. **Node.js** (v18 or higher)
   ```powershell
   node --version
   ```

2. **MongoDB** (v6 or higher)
   ```powershell
   mongod --version
   ```

3. **npm** or **yarn**
   ```powershell
   npm --version
   ```

---

## 📦 Installation

### Step 1: Install Server Dependencies

```powershell
cd d:\Projects\IDP2\server
npm install
```

### Step 2: Install Client Dependencies

```powershell
cd d:\Projects\IDP2\client
npm install
```

---

## ▶️ Running the Application

You'll need **3 terminal windows**:

### Terminal 1: Start MongoDB

```powershell
# Create data directory if it doesn't exist
mkdir C:\data\db

# Start MongoDB
mongod --dbpath C:\data\db
```

Leave this terminal running.

### Terminal 2: Start Server

```powershell
cd d:\Projects\IDP2\server
npm run dev
```

You should see:
```
🚀 HEAL-Fed Server running on port 5000
✅ MongoDB Connected
```

### Terminal 3: Start Client

```powershell
cd d:\Projects\IDP2\client
npm run dev
```

You should see:
```
  VITE v7.x.xx  ready in xxx ms

  ➜  Local:   http://localhost:5173/
```

---

## 🎉 Access the Application

Open your browser and go to:
```
http://localhost:5173
```

---

## 🧪 Testing with Sample Data

### Option 1: Generate Synthetic Data (Easiest)

1. Open the application
2. Register your institution
3. Go to **Data** tab
4. Click **"🧪 Generate Synthetic Data"**
5. Go to **Training** tab
6. Click **"🚀 Start Local Training"**

### Option 2: Upload CSV File

1. Prepare a CSV file with format:
   ```
   feature1,feature2,feature3,...,target
   0.5,0.3,0.7,...,1
   0.2,0.8,0.1,...,0
   ```

2. Go to **Data** tab
3. Click **"📤 Click to upload CSV file"**
4. Select your CSV file

---

## 🔧 Troubleshooting

### MongoDB Connection Error

**Problem:** `MongoNetworkError: connect ECONNREFUSED`

**Solution:**
```powershell
# Make sure MongoDB is running
mongod --dbpath C:\data\db
```

### Port Already in Use

**Problem:** `Error: listen EADDRINUSE: address already in use :::5000`

**Solution:**
```powershell
# Find and kill the process using port 5000
netstat -ano | findstr :5000
taskkill /PID <PID_NUMBER> /F
```

### TensorFlow.js WebGL Error

**Problem:** WebGL initialization failed

**Solution:**
- Update your graphics drivers
- Try a different browser (Chrome recommended)
- Check browser WebGL support at: https://get.webgl.org/

---

## 📊 Monitoring the System

### Check API Endpoints

```powershell
# Get system overview
curl http://localhost:5000/api/metrics/overview

# Get clients
curl http://localhost:5000/api/clients

# Get models
curl http://localhost:5000/api/models
```

### MongoDB Shell

```powershell
# Connect to MongoDB
mongosh

# Use the database
use heal-fed

# View clients
db.clients.find().pretty()

# View global models
db.globalmodels.find().pretty()

# View training rounds
db.trainingrounds.find().pretty()
```

---

## 🎯 Next Steps

1. **Week 1-2**: Familiarize yourself with the codebase
2. **Week 3-4**: Download real medical datasets (with proper permissions)
3. **Week 5-7**: Implement advanced FL features
4. **Week 8-10**: Add differential privacy optimizations
5. **Week 11-12**: Benchmark and document results

---

## 📚 Key Files to Explore

- **Server:**
  - `server/src/app.js` - Main server entry
  - `server/src/sockets/socketHandler.js` - FL communication logic
  - `server/src/services/aggregationService.js` - FedAvg implementation

- **Client:**
  - `client/src/services/tensorflowService.js` - ML operations
  - `client/src/services/socketService.js` - Server communication
  - `client/src/components/Training/Training.jsx` - Training UI

---

## 💡 Tips

1. **Multiple Clients**: Open multiple browser windows to simulate different hospitals
2. **Privacy Testing**: Monitor differential privacy parameters in training logs
3. **Performance**: Check TensorFlow memory usage in browser console
4. **Debugging**: Use browser DevTools and server logs

---

## 🐛 Common Issues

### 1. "Model not initialized" Error
**Solution:** Make sure you've uploaded data before training

### 2. Client not connecting to server
**Solution:** Check if server is running on port 5000

### 3. Training very slow
**Solution:** Reduce number of epochs or dataset size for testing

---

## 📞 Need Help?

- Check the [PROJECT_PLAN.md](PROJECT_PLAN.md) for detailed implementation guide
- Review [README.md](README.md) for architecture overview
- Check logs in `server/logs/` directory

---

## ✅ Verification Checklist

- [ ] MongoDB running
- [ ] Server running on port 5000
- [ ] Client running on port 5173
- [ ] Can access http://localhost:5173
- [ ] Can register institution
- [ ] Can upload/generate data
- [ ] Can start training
- [ ] Can see training progress

---

**You're all set! Start building your federated learning healthcare platform! 🏥🤖**
