# HEAL-Fed: Decentralized Federated Learning Platform
## Project Plan & Implementation Guide

---

## 🎯 Project Overview

**HEAL-Fed** is a Decentralized Federated Learning Platform for Multi-Institutional Respiratory and Cardiac Risk Stratification using the MERN stack.

### Core Objectives
1. Build a privacy-preserving ML platform using Federated Learning
2. Enable collaborative model training without sharing raw patient data
3. Implement Differential Privacy for mathematical privacy guarantees
4. Support heterogeneous medical data (EHR, IoMT sensors)

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           HEAL-Fed Architecture                              │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐                   │
│  │   Client 1   │    │   Client 2   │    │   Client N   │                   │
│  │  (Hospital)  │    │   (Clinic)   │    │  (Wearable)  │                   │
│  │              │    │              │    │              │                   │
│  │ ┌──────────┐ │    │ ┌──────────┐ │    │ ┌──────────┐ │                   │
│  │ │ Local    │ │    │ │ Local    │ │    │ │ Local    │ │                   │
│  │ │ Dataset  │ │    │ │ Dataset  │ │    │ │ Dataset  │ │                   │
│  │ └────┬─────┘ │    │ └────┬─────┘ │    │ └────┬─────┘ │                   │
│  │      │       │    │      │       │    │      │       │                   │
│  │ ┌────▼─────┐ │    │ ┌────▼─────┐ │    │ ┌────▼─────┐ │                   │
│  │ │TensorFlow│ │    │ │TensorFlow│ │    │ │TensorFlow│ │                   │
│  │ │   .js    │ │    │ │   .js    │ │    │ │   .js    │ │                   │
│  │ │ Training │ │    │ │ Training │ │    │ │ Training │ │                   │
│  │ └────┬─────┘ │    │ └────┬─────┘ │    │ └────┬─────┘ │                   │
│  │      │       │    │      │       │    │      │       │                   │
│  │ ┌────▼─────┐ │    │ ┌────▼─────┐ │    │ ┌────▼─────┐ │                   │
│  │ │Diff.Priv │ │    │ │Diff.Priv │ │    │ │Diff.Priv │ │                   │
│  │ │ + Noise  │ │    │ │ + Noise  │ │    │ │ + Noise  │ │                   │
│  │ └────┬─────┘ │    │ └────┬─────┘ │    │ └────┬─────┘ │                   │
│  └──────┼───────┘    └──────┼───────┘    └──────┼───────┘                   │
│         │                   │                   │                            │
│         │    Socket.io      │    Socket.io      │    Socket.io               │
│         │    (Weights)      │    (Weights)      │    (Weights)               │
│         │                   │                   │                            │
│         └───────────────────┼───────────────────┘                            │
│                             │                                                │
│                    ┌────────▼────────┐                                       │
│                    │                 │                                       │
│                    │   Aggregation   │                                       │
│                    │     Server      │                                       │
│                    │   (Node.js/     │                                       │
│                    │    Express)     │                                       │
│                    │                 │                                       │
│                    └────────┬────────┘                                       │
│                             │                                                │
│                    ┌────────▼────────┐                                       │
│                    │                 │                                       │
│                    │    MongoDB      │                                       │
│                    │  (Model Store   │                                       │
│                    │  + Metadata)    │                                       │
│                    │                 │                                       │
│                    └─────────────────┘                                       │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 📂 Project Structure

```
HEAL-Fed/
├── client/                          # React Frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard/           # Main dashboard
│   │   │   ├── Training/            # Local training UI
│   │   │   ├── DataUpload/          # Data ingestion
│   │   │   ├── ModelViewer/         # Model visualization
│   │   │   └── Analytics/           # Performance metrics
│   │   ├── services/
│   │   │   ├── tensorflowService.js # TF.js model operations
│   │   │   ├── socketService.js     # Socket.io client
│   │   │   ├── fhirService.js       # FHIR data standardization
│   │   │   └── privacyService.js    # Differential privacy
│   │   ├── hooks/
│   │   │   ├── useTraining.js       # Training state management
│   │   │   └── useFederated.js      # FL coordination
│   │   ├── utils/
│   │   │   ├── dataPreprocessing.js # Data normalization
│   │   │   └── weightSerialization.js # Weight conversion
│   │   ├── App.jsx
│   │   └── index.jsx
│   └── package.json
│
├── server/                          # Node.js Backend
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js          # MongoDB connection
│   │   │   └── server.js            # Express config
│   │   ├── controllers/
│   │   │   ├── modelController.js   # Model CRUD
│   │   │   ├── clientController.js  # Client management
│   │   │   └── metricsController.js # Performance tracking
│   │   ├── models/
│   │   │   ├── GlobalModel.js       # Model schema
│   │   │   ├── Client.js            # Client schema
│   │   │   └── TrainingRound.js     # Round metadata
│   │   ├── services/
│   │   │   ├── aggregationService.js # FedAvg implementation
│   │   │   ├── tensorflowService.js  # Server-side TF
│   │   │   └── encryptionService.js  # Data encryption
│   │   ├── sockets/
│   │   │   ├── socketHandler.js     # Socket.io events
│   │   │   └── roomManager.js       # Client rooms
│   │   ├── middleware/
│   │   │   ├── auth.js              # Authentication
│   │   │   └── validation.js        # Input validation
│   │   ├── routes/
│   │   │   ├── modelRoutes.js
│   │   │   ├── clientRoutes.js
│   │   │   └── metricsRoutes.js
│   │   └── app.js
│   └── package.json
│
├── shared/                          # Shared utilities
│   ├── modelArchitectures/          # Model definitions
│   │   ├── cardiacRiskModel.js
│   │   └── copdSeverityModel.js
│   ├── constants/
│   │   └── federatedConfig.js
│   └── types/                       # TypeScript types
│       └── index.d.ts
│
├── data/                            # Sample datasets
│   ├── sample_cardiac.csv
│   ├── sample_respiratory.csv
│   └── README.md
│
├── docs/                            # Documentation
│   ├── API.md
│   ├── FHIR_INTEGRATION.md
│   └── PRIVACY_IMPLEMENTATION.md
│
├── scripts/                         # Utility scripts
│   ├── generateSampleData.js
│   └── simulateClients.js
│
├── docker-compose.yml               # Container orchestration
├── .env.example
├── .gitignore
├── PROJECT_PLAN.md
└── README.md
```

---

## 📅 12-Week Implementation Roadmap

### Phase 1: Foundations (Weeks 1-3)

#### Week 1: Environment Setup & TensorFlow.js Basics
- [ ] Initialize MERN project structure
- [ ] Install dependencies (React, Express, MongoDB, TensorFlow.js)
- [ ] Create basic model architecture in TensorFlow.js
- [ ] Build simple neural network for testing

**Deliverables:**
- Working MERN skeleton
- Basic TF.js model running in browser

#### Week 2: Data Acquisition & FHIR Standardization
- [ ] Download datasets (MIMIC-IV, Kaggle Respiratory)
- [ ] Implement FHIR data parser
- [ ] Create data preprocessing pipeline
- [ ] Build data validation utilities

**Datasets to Use:**
- [Heart Disease UCI](https://www.kaggle.com/datasets/ronitf/heart-disease-uci)
- [COPD Severity](https://www.kaggle.com/datasets/sooyoungher/copd-severity)
- [Respiratory Sound Database](https://www.kaggle.com/datasets/vbookshelf/respiratory-sound-database)

#### Week 3: Data Partitioning & Client Simulation
- [ ] Partition data into "client shards"
- [ ] Create Non-IID data distributions
- [ ] Build data loading utilities
- [ ] EDA and visualization

---

### Phase 2: Core FL Logic (Weeks 4-7)

#### Week 4: Client-Side Training
- [ ] React training component
- [ ] Local data loading in browser
- [ ] TensorFlow.js training loop
- [ ] Progress visualization

#### Week 5: Real-Time Communication
- [ ] Socket.io server setup
- [ ] Client connection management
- [ ] Heartbeat mechanism
- [ ] Connection state handling

#### Week 6: Weight Serialization
- [ ] Model weight extraction
- [ ] Float32Array conversion
- [ ] Efficient transmission format
- [ ] Weight reconstruction

#### Week 7: Aggregation Server
- [ ] FedAvg algorithm implementation
- [ ] Weighted averaging based on sample sizes
- [ ] Model broadcasting
- [ ] Round management

---

### Phase 3: Advanced Features (Weeks 8-10)

#### Week 8: Secure Storage
- [ ] MongoDB schema design
- [ ] Model versioning
- [ ] Encryption configuration
- [ ] Audit logging

#### Week 9: Differential Privacy
- [ ] Gradient clipping implementation
- [ ] Gaussian noise addition
- [ ] Privacy budget (ε) tracking
- [ ] Utility-privacy tradeoff tuning

#### Week 10: Non-IID Optimization
- [ ] Cluster detection
- [ ] Adaptive weighting
- [ ] Personalized FL
- [ ] Model ensemble strategies

---

### Phase 4: Validation (Weeks 11-12)

#### Week 11: Benchmarking
- [ ] Local-only baseline
- [ ] Centralized baseline
- [ ] Federated performance
- [ ] Communication efficiency

#### Week 12: Documentation & Demo
- [ ] Final dashboard polish
- [ ] API documentation
- [ ] Demo video
- [ ] Project report

---

## 🔧 Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | React 18 + Vite | Client UI |
| ML Client | TensorFlow.js | Browser-based training |
| Communication | Socket.io | Real-time weight transfer |
| Backend | Node.js + Express | Aggregation server |
| ML Server | @tensorflow/tfjs-node | Server-side model ops |
| Database | MongoDB | Model & metadata storage |
| Privacy | Custom DP Layer | Differential privacy |
| Data Format | FHIR R4 | Healthcare interoperability |

---

## 📊 Evaluation Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| ROC-AUC | > 0.85 | Disease classification accuracy |
| F1-Score | > 0.80 | Precision-recall balance |
| Communication Rounds | < 100 | Training efficiency |
| Privacy Budget (ε) | < 1.0 | Mathematical privacy |
| Latency | < 2s | Weight transmission time |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- MongoDB 6+
- npm or yarn

### Quick Start Commands
```bash
# Clone and setup
cd d:\Projects\IDP2

# Install server dependencies
cd server && npm install

# Install client dependencies  
cd ../client && npm install

# Start MongoDB (ensure it's running)
# Start development servers
npm run dev
```

---

## 📚 Key Algorithms

### Federated Averaging (FedAvg)
```
Algorithm FedAvg:
1. Server initializes global model w₀
2. For each round t = 1, 2, ...
   a. Server selects subset of K clients
   b. Server broadcasts wₜ to selected clients
   c. Each client k:
      - Updates local model on local data
      - Computes gradient update: Δwₖ = wₖ - wₜ
   d. Server aggregates: wₜ₊₁ = wₜ + Σₖ (nₖ/n) × Δwₖ
3. Return final global model
```

### Differential Privacy
```
Algorithm DP-SGD:
1. Clip per-sample gradients: gᵢ = gᵢ / max(1, ||gᵢ||₂/C)
2. Add noise: g̃ = (Σᵢ gᵢ + N(0, σ²C²I)) / batch_size
3. Update weights: w = w - η × g̃
```

---

## 📖 References

1. McMahan et al., "Communication-Efficient Learning of Deep Networks from Decentralized Data" (2017)
2. Rieke et al., "The future of digital health with federated learning" (2020)
3. Xu et al., "Federated Learning for Healthcare Informatics" (2021)

---

## ⚠️ Important Notes

- Always use synthetic/public datasets for development
- Never use real patient data without proper IRB approval
- Implement proper encryption for any deployed system
- Consider HIPAA/GDPR compliance requirements
