const Employee = require('../models/Employee');
const axios = require('axios');

// @desc    Get all employees
// @route   GET /api/employees
// @access  Private
exports.getEmployees = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      department,
      designation,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      export: isExport = false
    } = req.query;

    const parsedLimit = parseInt(limit);
    const finalLimit = isExport ? 0 : parsedLimit; // 0 means no limit

    // Build query
    let query = {};

    // Search functionality
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by department
    if (department) {
      query.department = department;
    }

    // Filter by designation
    if (designation) {
      query.designation = { $regex: designation, $options: 'i' };
    }

    // Sort
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    // Pagination
    const skip = isExport ? 0 : (page - 1) * finalLimit;

    // Execute query
    const employees = await Employee.find(query)
      .sort(sort)
      .skip(skip)
      .limit(finalLimit || undefined);

    // Get total count
    const total = await Employee.countDocuments(query);

    res.json({
      employees,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single employee
// @route   GET /api/employees/:id
// @access  Private
exports.getEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new employee
// @route   POST /api/employees
// @access  Private
exports.createEmployee = async (req, res) => {
  try {
    const { employeeId, email } = req.body;

    // Check if employee ID exists
    const employeeIdExists = await Employee.findOne({ employeeId });
    if (employeeIdExists) {
      return res.status(400).json({ message: 'Employee ID already exists' });
    }

    // Check if email exists
    const emailExists = await Employee.findOne({ email });
    if (emailExists) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    // Create employee
    const employee = await Employee.create(req.body);

    // Try to get AI prediction
    try {
      const prediction = await getPerformancePrediction(req.body);
      if (prediction) {
        employee.performancePrediction = {
          category: prediction.category,
          confidence: prediction.confidence,
          predictedAt: new Date(),
          modelUsed: prediction.model
        };
        await employee.save();
      }
    } catch (predError) {
      console.log('Prediction not available:', predError.message);
    }

    res.status(201).json(employee);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private
exports.updateEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    // Check if employee ID is being changed and if it already exists
    if (req.body.employeeId && req.body.employeeId !== employee.employeeId) {
      const employeeIdExists = await Employee.findOne({ employeeId: req.body.employeeId });
      if (employeeIdExists) {
        return res.status(400).json({ message: 'Employee ID already exists' });
      }
    }

    // Check if email is being changed and if it already exists
    if (req.body.email && req.body.email !== employee.email) {
      const emailExists = await Employee.findOne({ email: req.body.email });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already exists' });
      }
    }

    // Update employee
    const updatedEmployee = await Employee.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    // Try to get AI prediction if relevant fields changed
    const predictionFields = ['experience', 'salary', 'department', 'attendance', 'taskCompletionRate', 'overtime', 'previousRating'];
    const shouldPredict = predictionFields.some(field => req.body[field] !== undefined);

    if (shouldPredict) {
      try {
        const updatedData = { ...employee.toObject(), ...req.body };
        const prediction = await getPerformancePrediction(updatedData);
        if (prediction) {
          updatedEmployee.performancePrediction = {
            category: prediction.category,
            confidence: prediction.confidence,
            predictedAt: new Date(),
            modelUsed: prediction.model
          };
          await updatedEmployee.save();
        }
      } catch (predError) {
        console.log('Prediction not available:', predError.message);
      }
    }

    res.json(updatedEmployee);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete employee
// @route   DELETE /api/employees/:id
// @access  Private
exports.deleteEmployee = async (req, res) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return res.status(404).json({ message: 'Employee not found' });
    }

    await Employee.findByIdAndDelete(req.params.id);

    res.json({ message: 'Employee removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get employee statistics
// @route   GET /api/employees/stats
// @access  Private
exports.getEmployeeStats = async (req, res) => {
  try {
    const totalEmployees = await Employee.countDocuments();

    // Department-wise count
    const departmentStats = await Employee.aggregate([
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 }
        }
      }
    ]);

    // Average salary
    const salaryStats = await Employee.aggregate([
      {
        $group: {
          _id: null,
          avgSalary: { $avg: '$salary' },
          minSalary: { $min: '$salary' },
          maxSalary: { $max: '$salary' }
        }
      }
    ]);

    // Performance distribution
    const performanceStats = await Employee.aggregate([
      {
        $group: {
          _id: '$performancePrediction.category',
          count: { $sum: 1 }
        }
      }
    ]);

    // Designation-wise count
    const designationStats = await Employee.aggregate([
      {
        $group: {
          _id: '$designation',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    res.json({
      totalEmployees,
      departmentStats: departmentStats.map(d => ({ department: d._id, count: d.count })),
      avgSalary: salaryStats[0]?.avgSalary || 0,
      minSalary: salaryStats[0]?.minSalary || 0,
      maxSalary: salaryStats[0]?.maxSalary || 0,
      performanceStats: performanceStats.map(p => ({ category: p._id, count: p.count })),
      designationStats: designationStats.map(d => ({ designation: d._id, count: d.count }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Helper function to get prediction from ML service
const getPerformancePrediction = async (employeeData) => {
  try {
    const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:5001';
    const response = await axios.post(`${mlServiceUrl}/predict`, {
      experience: employeeData.experience,
      salary: employeeData.salary,
      department: employeeData.department,
      attendance: employeeData.attendance || 0,
      taskCompletionRate: employeeData.taskCompletionRate || 0,
      overtime: employeeData.overtime || 0,
      previousRating: employeeData.previousRating || 0
    }, {
      timeout: 5000
    });
    return response.data;
  } catch (error) {
    throw new Error('ML service unavailable');
  }
};
