# Sample Datasets for HEAL-Fed

This directory contains sample datasets for testing the federated learning platform.

## ⚠️ Important Notice

**DO NOT use real patient data without:**
- Institutional Review Board (IRB) approval
- HIPAA compliance certification
- Proper data use agreements
- Ethical clearances

## 📊 Recommended Public Datasets

### 1. Heart Disease UCI
- **Source**: [Kaggle](https://www.kaggle.com/datasets/ronitf/heart-disease-uci)
- **Samples**: 303
- **Features**: 13
- **Task**: Binary classification (heart disease presence)
- **Format**: CSV

**Download Instructions:**
```bash
# Download from Kaggle (requires Kaggle account)
# Place as: data/heart_disease.csv
```

### 2. Diabetes Dataset
- **Source**: [Kaggle](https://www.kaggle.com/datasets/uciml/pima-indians-diabetes-database)
- **Samples**: 768
- **Features**: 8
- **Task**: Binary classification (diabetes)
- **Format**: CSV

### 3. COPD Severity
- **Source**: [Kaggle](https://www.kaggle.com/datasets/sooyoungher/copd-severity)
- **Samples**: Varies
- **Features**: Multiple clinical indicators
- **Task**: Multi-class classification
- **Format**: CSV

## 🧪 Synthetic Data Generator

The platform includes a built-in synthetic data generator for testing:

1. Go to the **Data** tab in the client
2. Click **"🧪 Generate Synthetic Data"**
3. This creates 100 samples with 13 features

## 📝 CSV Format Requirements

Your CSV files should follow this format:

```csv
feature1,feature2,feature3,...,featureN,target
0.5,0.3,0.7,...,0.2,1
0.2,0.8,0.1,...,0.9,0
...
```

**Requirements:**
- All columns except last must be numerical features
- Last column must be the target/label (0 or 1 for binary classification)
- No missing values
- No header row with non-numeric values (or manually add headers)

## 🔄 Data Partitioning for Federated Learning

To simulate multiple clients with heterogeneous data:

```javascript
// Example: Split data into 3 clients
const client1_data = fullData.slice(0, 100);
const client2_data = fullData.slice(100, 200);
const client3_data = fullData.slice(200, 303);
```

## 🔐 Privacy Considerations

- All data remains on the client device
- Only model weights are transmitted
- Differential privacy is applied before transmission
- No raw data is ever sent to the server

## 📦 Sample Data Files

Place your downloaded datasets here:
```
data/
├── heart_disease.csv
├── diabetes.csv
├── copd_severity.csv
└── README.md (this file)
```

## 🎯 Example Data Loading Code

```javascript
// In DataUpload component
const handleFileUpload = async (event) => {
  const file = event.target.files[0];
  const text = await file.text();
  const parsedData = parseCSV(text);
  // Process and store locally
};
```

## 📈 Data Statistics

After uploading, check:
- Number of samples
- Number of features
- Class distribution
- Missing values
- Data types

## 🔬 Research Datasets

For advanced research, consider:

1. **MIMIC-IV** (requires credentialed access)
   - Critical care data
   - Requires PhysioNet account
   - [https://physionet.org/](https://physionet.org/)

2. **UK Biobank** (requires application)
   - Large-scale biomedical data
   - Requires research proposal
   - [https://www.ukbiobank.ac.uk/](https://www.ukbiobank.ac.uk/)

## ⚖️ Ethical Guidelines

1. Always obtain proper permissions
2. Follow data use agreements
3. Implement proper privacy measures
4. Document data sources
5. Comply with local regulations (HIPAA, GDPR, etc.)

---

**Remember: This is for educational purposes. Real deployment requires comprehensive compliance and ethical review.**
