const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      unique: true,
      sparse: true,
      required: false
    },
    fullName: {
      type: String,
      required: [true, 'Full Name is required'],
      trim: true,
      minlength: [2, 'Full Name must have at least 2 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
        'Please provide a valid email address'
      ]
    },
    phoneNumber: {
      type: String,
      required: [true, 'Phone Number is required'],
      match: [/^[0-9]{10}$/, 'Phone number must be 10 digits']
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      enum: ['HR', 'IT', 'Finance', 'Marketing', 'Sales', 'Operations']
    },
    designation: {
      type: String,
      required: [true, 'Designation is required'],
      trim: true
    },
    salary: {
      type: Number,
      required: [true, 'Salary is required'],
      min: [1, 'Salary must be a positive number']
    },
    dateOfJoining: {
      type: Date,
      required: [true, 'Date of Joining is required']
    },
    employmentType: {
      type: String,
      required: [true, 'Employment Type is required'],
      enum: ['Full-time', 'Part-time', 'Contract']
    },
    status: {
      type: String,
      enum: ['Active', 'Inactive'],
      default: 'Active'
    }
  },
  {
    timestamps: true
  }
);

// Auto-generate Employee ID before saving
employeeSchema.pre('save', async function (next) {
  if (!this.employeeId) {
    const count = await this.constructor.countDocuments();
    this.employeeId = `EMP${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Employee', employeeSchema);
