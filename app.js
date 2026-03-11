// Load environment variables from .env file
require('dotenv').config();

// Import required packages
const express = require('express');
const connectDB = require('./config/db');
const Employee = require('./models/Employee');

// Create an Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Tell Express to accept JSON data
app.use(express.json());

// Connect to MongoDB database
connectDB();

// ========================================
// 1. HOME PAGE - When user visits /
// ========================================
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Employee Management System',
    version: '1.0.0'
  });
});

// ========================================
// 2. CREATE A NEW EMPLOYEE - POST request
// ========================================
app.post('/employees', async (req, res) => {
  try {
    // Get data sent by user
    const fullName = req.body.fullName;
    const email = req.body.email;
    const phoneNumber = req.body.phoneNumber;
    const department = req.body.department;
    const designation = req.body.designation;
    const salary = req.body.salary;
    const dateOfJoining = req.body.dateOfJoining;
    const employmentType = req.body.employmentType;
    const status = req.body.status || 'Active';

    // Check if all required fields are filled
    if (!fullName || !email || !phoneNumber || !department || !designation || !salary || !dateOfJoining || !employmentType) {
      return res.status(400).json({
        message: 'Please fill all required fields'
      });
    }

    // Check if email already exists
    const exists = await Employee.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(400).json({
        message: 'This email already exists'
      });
    }

    // Create new employee object
    const newEmployee = new Employee({
      fullName,
      email,
      phoneNumber,
      department,
      designation,
      salary,
      dateOfJoining,
      employmentType,
      status
    });

    // Save to database
    const saved = await newEmployee.save();

    res.status(201).json({
      message: 'Employee created successfully',
      data: saved
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error creating employee',
      error: error.message
    });
  }
});

// ========================================
// 3. GET ALL EMPLOYEES - GET request
// ========================================
app.get('/employees', async (req, res) => {
  try {
    // Get all employees from database
    const employees = await Employee.find().sort({ createdAt: -1 });

    res.json({
      total: employees.length,
      data: employees
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching employees',
      error: error.message
    });
  }
});

// ========================================
// 4. GET ONE EMPLOYEE BY ID
// ========================================
app.get('/employees/:id', async (req, res) => {
  try {
    // Get ID from URL
    const employeeId = req.params.id;

    // Find employee by ID
    const employee = await Employee.findById(employeeId);

    // If not found
    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found'
      });
    }

    res.json({
      data: employee
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching employee',
      error: error.message
    });
  }
});

// ========================================
// 5. SEARCH EMPLOYEES BY NAME OR DEPARTMENT
// ========================================
app.get('/employees/search/:name', async (req, res) => {
  try {
    // Get search keyword from URL
    const searchKeyword = req.params.name;

    // Search by name or department
    const results = await Employee.find({
      $or: [
        { fullName: { $regex: searchKeyword, $options: 'i' } },
        { department: { $regex: searchKeyword, $options: 'i' } }
      ]
    });

    res.json({
      total: results.length,
      data: results
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error searching employees',
      error: error.message
    });
  }
});

// ========================================
// 6. UPDATE EMPLOYEE - PUT request
// ========================================
app.put('/employees/:id', async (req, res) => {
  try {
    // Get employee ID from URL
    const employeeId = req.params.id;

    // Find the employee first
    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found'
      });
    }

    // Update with new data
    const updated = await Employee.findByIdAndUpdate(
      employeeId,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Employee updated successfully',
      data: updated
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error updating employee',
      error: error.message
    });
  }
});

// ========================================
// 7. DELETE EMPLOYEE - DELETE request
// ========================================
app.delete('/employees/:id', async (req, res) => {
  try {
    // Get employee ID from URL
    const employeeId = req.params.id;

    // Find employee first
    const employee = await Employee.findById(employeeId);
    if (!employee) {
      return res.status(404).json({
        message: 'Employee not found'
      });
    }

    // Delete the employee
    await Employee.findByIdAndDelete(employeeId);

    res.json({
      message: 'Employee deleted successfully',
      deletedName: employee.fullName
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error deleting employee',
      error: error.message
    });
  }
});

// ========================================
// 8. HANDLE WRONG ROUTES (404 Error)
// ========================================
app.use((req, res) => {
  res.status(404).json({
    message: 'This route does not exist'
  });
});

// ========================================
// 9. START THE SERVER
// ========================================
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
