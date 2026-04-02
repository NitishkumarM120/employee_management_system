const axios = require('axios');

// @desc    Get performance prediction
// @route   POST /api/ml/predict
// @access  Private
exports.predict = async (req, res) => {
  try {
    const { experience, salary, department, attendance, taskCompletionRate, overtime, previousRating } = req.body;

    if (!experience || !salary || !department) {
      return res.status(400).json({ message: 'Experience, salary, and department are required' });
    }

    const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:5001';
    
    const response = await axios.post(`${mlServiceUrl}/predict`, {
      experience,
      salary,
      department,
      attendance: attendance || 0,
      taskCompletionRate: taskCompletionRate || 0,
      overtime: overtime || 0,
      previousRating: previousRating || 0
    }, {
      timeout: 30000
    });

    res.json(response.data);
  } catch (error) {
    console.error('ML Prediction Error:', error.message);
    res.status(500).json({ 
      message: 'ML service unavailable. Please try again later.',
      error: error.message 
    });
  }
};

// @desc    Compare ML algorithms
// @route   POST /api/ml/compare
// @access  Private
exports.compare = async (req, res) => {
  try {
    const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:5001';
    
    const response = await axios.post(`${mlServiceUrl}/compare`, {}, {
      timeout: 60000
    });

    res.json(response.data);
  } catch (error) {
    console.error('ML Comparison Error:', error.message);
    res.status(500).json({ 
      message: 'ML comparison service unavailable. Please try again later.',
      error: error.message 
    });
  }
};

// @desc    Train ML models
// @route   POST /api/ml/train
// @access  Private
exports.train = async (req, res) => {
  try {
    const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:5001';
    
    const response = await axios.post(`${mlServiceUrl}/train`, {}, {
      timeout: 120000
    });

    res.json(response.data);
  } catch (error) {
    console.error('ML Training Error:', error.message);
    res.status(500).json({ 
      message: 'ML training service unavailable. Please try again later.',
      error: error.message 
    });
  }
};

// @desc    Get ML service status
// @route   GET /api/ml/status
// @access  Private
exports.getStatus = async (req, res) => {
  try {
    const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:5001';
    
    const response = await axios.get(`${mlServiceUrl}/status`, {
      timeout: 5000
    });

    res.json(response.data);
  } catch (error) {
    res.status(200).json({ 
      status: 'unavailable',
      message: 'ML service is not running'
    });
  }
};
