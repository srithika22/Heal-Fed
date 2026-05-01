# HEAL-Fed: Decentralized Federated Learning Platform

Healthcare Empowered Adaptive Learning - Federated Edition

## 🎯 Overview

HEAL-Fed is a privacy-preserving distributed deep learning platform for multi-institutional medical data collaboration. Built with the MERN stack, it enables hospitals and clinics to collaboratively train AI models for respiratory and cardiac risk stratification without sharing sensitive patient data.

## ✨ Key Features

### Core Federated Learning
- **Federated Learning**: Train models collaboratively without centralizing data
- **Differential Privacy**: Mathematical privacy guarantees (ε monitoring)
- **Real-time Training**: Browser-based ML with TensorFlow.js
- **Secure Aggregation**: Encrypted weight transfer via Socket.io

### 🎯 Advanced Features (NEW!)

#### Training & Visualization
- 📊 **Real-Time Training Charts** - Live accuracy/loss visualization with Recharts
- 📜 **Training History Timeline** - Complete audit trail of all FL rounds with improvement tracking
- 🔬 **Model Comparison Tool** - Side-by-side local vs global model evaluation
- 💾 **Export Functionality** - Download training reports (JSON) and metrics (CSV)

#### Privacy & Compliance
- 🔒 **Privacy Budget Tracker** - Real-time epsilon consumption monitoring with attack probability calculations
- 🛡️ **Privacy Level Indicators** - Color-coded privacy status (Excellent → Critical)
- 📈 **Cumulative Privacy Chart** - Visual tracking of differential privacy consumption

#### Data Quality & Analysis
- 📈 **Data Quality Analyzer** - Automated quality checks (class balance, sample size, missing values, feature variance)
- 📊 **Feature Statistics** - Mean, std dev, min, max, median for all features
- 🎯 **Quality Score** - 0-100% dataset quality rating with actionable recommendations

#### Real Medical Data
- 📚 **UCI Heart Disease Dataset** - Pre-loaded real clinical data (70 samples, 13 features)
- 🏥 **Clinical Features** - Age, BP, cholesterol, ECG, heart rate, and more
- ✅ **Normalized Data** - Production-ready medical dataset for realistic training

#### User Experience
- 🔔 **Browser Notifications** - Training completion, model updates, error alerts
- 🏆 **Client Leaderboard** - Ranked participants with contribution metrics
- 📊 **Performance Dashboard** - Real-time metrics and global statistics
- 🎨 **Professional UI** - Gradient designs, hover effects, responsive layouts

### Integration & Standards
- **FHIR Integration**: Standardized healthcare data interoperability
- **Non-IID Optimization**: Handles heterogeneous medical data distributions

## 🏗️ Architecture

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Hospital A │     │  Clinic B   │     │  Wearable C │
│  (Client)   │     │  (Client)   │     │  (Client)   │
│  React +TF  │     │  React +TF  │     │  React +TF  │
└──────┬──────┘     └──────┬──────┘     └──────┬──────┘
       │                   │                   │
       │      Socket.io (Encrypted Weights)    │
       └───────────────────┼───────────────────┘
                           │
                  ┌────────▼────────┐
                  │  Aggregation    │
                  │  Server         │
                  │  (Node.js)      │
                  └────────┬────────┘
                           │
                  ┌────────▼────────┐
                  │  MongoDB        │
                  │  (Models +      │
                  │   Metadata)     │
                  └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- MongoDB 6+
- npm or yarn

### Installation

```bash
# Clone the repository
cd d:\Projects\IDP2

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install

# Setup environment variables
cp .env.example .env
# Edit .env with your MongoDB URI and configuration
```

### Running the Application

**Terminal 1 - Start MongoDB:**
```bash
# Windows
mongod --dbpath C:\data\db

# Linux/Mac
mongod --dbpath /data/db
```

**Terminal 2 - Start Server:**
```bash
cd server
npm run dev
```

**Terminal 3 - Start Client:**
```bash
cd client
npm run dev
```

Access the application at `http://localhost:5173`

## 📁 Project Structure

```
HEAL-Fed/
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # UI components
│   │   │   ├── Dashboard/           # Main dashboard
│   │   │   ├── Training/            # Training interface
│   │   │   ├── DataUpload/          # Data management
│   │   │   ├── Charts/              # TrainingChart (NEW)
│   │   │   ├── Leaderboard/         # ClientLeaderboard (NEW)
│   │   │   ├── Comparison/          # ModelComparison (NEW)
│   │   │   ├── History/             # TrainingHistory (NEW)
│   │   │   ├── Privacy/             # PrivacyBudgetTracker (NEW)
│   │   │   ├── Notifications/       # NotificationManager (NEW)
│   │   │   ├── RealDataset/         # RealDatasetLoader (NEW)
│   │   │   └── DataQuality/         # DataQualityAnalyzer (NEW)
│   │   ├── services/    # TF.js & Socket.io
│   │   ├── utils/       # Helper functions (exportUtils)
│   │   └── App.jsx      # Main app with routing
│   └── package.json
├── server/              # Node.js backend
│   ├── src/
│   │   ├── models/      # MongoDB schemas (GlobalModel, Client, TrainingRound)
│   │   ├── services/    # Business logic (aggregationService)
│   │   ├── sockets/     # Socket.io handlers
│   │   ├── routes/      # API routes (models, clients, metrics)
│   │   ├── config/      # Database & logger config
│   │   └── app.js       # Express + Socket.io server
│   └── package.json
├── data/                # Sample datasets
├── FEATURES.md          # Comprehensive feature documentation (NEW)
├── README.md            # This file
└── PROJECT_PLAN.md      # 12-week development roadmap
```

## 🔬 Datasets

Download and place in the `data/` directory:

1. **Heart Disease UCI**: [Kaggle Link](https://www.kaggle.com/datasets/ronitf/heart-disease-uci)
2. **COPD Severity**: [Kaggle Link](https://www.kaggle.com/datasets/sooyoungher/copd-severity)
3. **Respiratory Sounds**: [Kaggle Link](https://www.kaggle.com/datasets/vbookshelf/respiratory-sound-database)

## 📊 Evaluation Metrics

| Metric | Target | Description |
|--------|--------|-------------|
| ROC-AUC | > 0.85 | Classification accuracy |
| F1-Score | > 0.80 | Precision-recall balance |
| Communication Rounds | < 100 | Training efficiency |
| Privacy Budget (ε) | < 1.0 | Privacy guarantee |

## 🔐 Privacy & Security

- **Differential Privacy**: Gaussian noise addition with gradient clipping
- **Encrypted Communication**: TLS for Socket.io connections
- **MongoDB Encryption**: Queryable encryption for model storage
- **HIPAA Compliance Ready**: Built with healthcare regulations in mind

## 📚 Documentation

- **[FEATURES.md](FEATURES.md)** - Complete guide to all platform features (NEW!)
- [Project Plan](PROJECT_PLAN.md) - Complete 12-week roadmap
- [Quick Start](QUICKSTART.md) - Fast setup guide
- [Setup Guide](SETUP_COMPLETE.md) - Detailed installation instructions

### Navigation Guide

**Navigation Tabs:**
- 📊 **Dashboard** - Overview and system status
- 📁 **Data** - Dataset upload, real dataset loader, quality analysis
- 🏋️ **Training** - Local model training with real-time visualization
- 📜 **History** - Complete timeline of all training rounds
- 🔒 **Privacy** - Privacy budget tracking and epsilon monitoring
- 🏆 **Leaderboard** - Client rankings and contribution metrics

### Feature Highlights

For detailed feature documentation, see **[FEATURES.md](FEATURES.md)** including:
- Training visualization and real-time charts
- Privacy budget tracker with epsilon consumption
- Data quality analyzer with automated checks
- UCI Heart Disease real dataset
- Training history timeline
- Browser notifications
- Export functionality (JSON/CSV)
- Client leaderboard system

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18.3+ with Vite 7.3+
- **ML Library**: TensorFlow.js 4.22+ (browser-based training)
- **Visualization**: Recharts 3.7+ (charts and graphs)
- **Real-time**: Socket.io-client 4.8+
- **HTTP**: Axios (REST API calls)
- **Styling**: CSS3 with gradient designs

### Backend
- **Runtime**: Node.js 18+ with Express 4.18
- **Real-time**: Socket.io 4.7+
- **Database**: MongoDB with Mongoose 8.2+
- **Privacy**: Custom Differential Privacy implementation
- **Logging**: Winston
- **Security**: Helmet, CORS

### Key Libraries
- **@tensorflow/tfjs** - Browser ML training
- **recharts** - Data visualization
- **socket.io** - Real-time bidirectional communication
- **mongoose** - MongoDB object modeling
- **winston** - Professional logging

### Features Implemented
- ✅ Federated Averaging (FedAvg) algorithm
- ✅ Differential Privacy (DP-SGD with gradient clipping)
- ✅ Real-time weight aggregation
- ✅ Privacy budget tracking
- ✅ Data quality analysis
- ✅ Training history persistence
- ✅ Browser notifications (Web Notifications API)

## 📈 Roadmap

- [x] Week 1: Environment setup
- [x] Week 2: Data preparation (In Progress)
- [ ] Week 3: Client simulation
- [ ] Week 4-7: Core FL implementation
- [ ] Week 8-10: Advanced features
- [ ] Week 11-12: Evaluation & documentation

## 🤝 Contributing

This is an academic project. For collaboration:

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Open a Pull Request

## ⚠️ Disclaimer

This is an educational project using synthetic/public datasets. **DO NOT use real patient data without:**

- Institutional Review Board (IRB) approval
- HIPAA compliance certification
- Proper legal and ethical clearances
- Production-grade security audit

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

- Federated Learning research by McMahan et al.
- Healthcare AI community
- Open-source medical datasets

---

**For detailed implementation guidance, see [PROJECT_PLAN.md](PROJECT_PLAN.md)**
