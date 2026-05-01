/**
 * ExportResults - Download training metrics and model data
 */

export const exportToJSON = (data, filename = 'heal-fed-results.json') => {
  const dataStr = JSON.stringify(data, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportToCSV = (data, filename = 'heal-fed-metrics.csv') => {
  if (!data || data.length === 0) {
    alert('No data to export');
    return;
  }

  // Convert array of objects to CSV
  const headers = Object.keys(data[0]);
  const csvRows = [];
  
  // Add headers
  csvRows.push(headers.join(','));
  
  // Add data rows
  for (const row of data) {
    const values = headers.map(header => {
      const value = row[header];
      // Escape values containing commas or quotes
      return typeof value === 'string' && (value.includes(',') || value.includes('"'))
        ? `"${value.replace(/"/g, '""')}"`
        : value;
    });
    csvRows.push(values.join(','));
  }
  
  const csvContent = csvRows.join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const exportTrainingReport = (trainingData) => {
  const {
    clientId,
    institutionName,
    trainingProgress,
    localMetrics,
    globalMetrics,
    predictionSummary,
    timestamp = new Date().toISOString()
  } = trainingData;

  const report = {
    metadata: {
      clientId,
      institutionName,
      timestamp,
      totalEpochs: trainingProgress.length
    },
    localModel: {
      finalAccuracy: localMetrics?.accuracy,
      finalLoss: localMetrics?.loss,
      epochs: trainingProgress
    },
    globalModel: globalMetrics ? {
      accuracy: globalMetrics.accuracy,
      loss: globalMetrics.loss,
      improvement: {
        accuracyDelta: globalMetrics.accuracy - (localMetrics?.accuracy || 0),
        lossDelta: (localMetrics?.loss || 0) - globalMetrics.loss
      }
    } : null,
    privacySettings: {
      differentialPrivacy: true,
      epsilon: 1.0,
      method: 'DP-SGD'
    },
    predictionOutput: predictionSummary ? {
      totalPredictions: predictionSummary.totalCount,
      correctPredictions: predictionSummary.correctCount,
      predictionAccuracy: predictionSummary.accuracy,
      confusionSummary: {
        truePositive: predictionSummary.truePositive,
        trueNegative: predictionSummary.trueNegative,
        falsePositive: predictionSummary.falsePositive,
        falseNegative: predictionSummary.falseNegative
      }
    } : null
  };

  const filename = `HEAL-Fed_Report_${clientId}_${Date.now()}.json`;
  exportToJSON(report, filename);
};

export const exportMetricsCSV = (trainingProgress) => {
  if (!trainingProgress || trainingProgress.length === 0) {
    alert('No training metrics to export');
    return;
  }

  const csvData = trainingProgress.map((epoch, index) => ({
    epoch: index + 1,
    loss: epoch.loss,
    accuracy: epoch.accuracy,
    valLoss: epoch.valLoss,
    valAccuracy: epoch.valAccuracy
  }));

  const filename = `HEAL-Fed_Metrics_${Date.now()}.csv`;
  exportToCSV(csvData, filename);
};
