const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  employeeId: {
    type: String,
    required: [true, 'Employee ID is required'],
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  phone: {
    type: String,
    required: [true, 'Phone is required'],
    trim: true
  },
  department: {
    type: String,
    required: [true, 'Department is required'],
    enum: ['Engineering', 'HR', 'Sales', 'Marketing', 'Finance', 'Operations', 'IT', 'Support']
  },
  designation: {
    type: String,
    required: [true, 'Designation is required'],
    trim: true
  },
  salary: {
    type: Number,
    required: [true, 'Salary is required'],
    min: 0
  },
  experience: {
    type: Number,
    required: [true, 'Experience is required'],
    min: 0
  },
  // Performance Metrics (target-based fields)
  attendance: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  taskCompletionRate: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  overtime: {
    type: Number,
    default: 0,
    min: 0
  },
  previousRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  dateOfJoining: {
    type: Date,
    required: [true, 'Date of joining is required']
  },
  // AI Prediction fields
  performancePrediction: {
    category: {
      type: String,
      enum: ['High Performer', 'Medium Performer', 'Low Performer', 'Not Predicted'],
      default: 'Not Predicted'
    },
    confidence: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    predictedAt: {
      type: Date
    },
    modelUsed: {
      type: String,
      default: ''
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update timestamp on save
employeeSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for search
employeeSchema.index({ name: 'text', email: 'text', department: 'text' });

module.exports = mongoose.model('Employee', employeeSchema);
