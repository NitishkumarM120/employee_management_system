const mongoose = require('mongoose');
const Employee = require('../models/Employee');
const connectDB = require('../config/db');

// Sample departments from schema enum
const departments = ['Engineering', 'HR', 'Sales', 'Marketing', 'Finance', 'Operations', 'IT', 'Support'];

// Generate 50 unique employees with varied realistic data
const employees = [];

// Names, designations, salary ranges tailored per department
const nameData = [
  { name: 'John Smith', emailBase: 'john.smith' },
  { name: 'Sarah Johnson', emailBase: 'sarah.johnson' },
  { name: 'Mike Davis', emailBase: 'mike.davis' },
  { name: 'Emily Wilson', emailBase: 'emily.wilson' },
  { name: 'David Brown', emailBase: 'david.brown' },
  { name: 'Lisa Garcia', emailBase: 'lisa.garcia' },
  { name: 'Robert Martinez', emailBase: 'robert.martinez' },
  { name: 'Jennifer Lee', emailBase: 'jennifer.lee' },
  { name: 'James Taylor', emailBase: 'james.taylor' },
  { name: 'Maria Anderson', emailBase: 'maria.anderson' },
  { name: 'Christopher Thomas', emailBase: 'christopher.thomas' },
  { name: 'Amanda Jackson', emailBase: 'amanda.jackson' },
  { name: 'Daniel White', emailBase: 'daniel.white' },
  { name: 'Jessica Harris', emailBase: 'jessica.harris' },
  { name: 'Matthew Clark', emailBase: 'matthew.clark' },
  { name: 'Ashley Lewis', emailBase: 'ashley.lewis' },
  { name: 'Joseph Walker', emailBase: 'joseph.walker' },
  { name: 'Michelle Hall', emailBase: 'michelle.hall' },
  { name: 'Anthony Allen', emailBase: 'anthony.allen' },
  { name: 'Nicole Young', emailBase: 'nicole.young' },
  { name: 'Kevin King', emailBase: 'kevin.king' },
  { name: 'Stephanie Wright', emailBase: 'stephanie.wright' },
  { name: 'Brian Lopez', emailBase: 'brian.lopez' },
  { name: 'Heather Hill', emailBase: 'heather.hill' },
  { name: 'Steven Scott', emailBase: 'steven.scott' },
  { name: 'Rachel Green', emailBase: 'rachel.green' },
  { name: 'Mark Adams', emailBase: 'mark.adams' },
  { name: 'Tiffany Baker', emailBase: 'tiffany.baker' },
  { name: 'Justin Gonzalez', emailBase: 'justin.gonzalez' },
  { name: 'Melissa Nelson', emailBase: 'melissa.nelson' },
  { name: 'Patrick Carter', emailBase: 'patrick.carter' },
  { name: 'Kimberly Mitchell', emailBase: 'kimberly.mitchell' },
  { name: 'Gregory Perez', emailBase: 'gregory.perez' },
  { name: 'Cynthia Roberts', emailBase: 'cynthia.roberts' },
  { name: 'Raymond Turner', emailBase: 'raymond.turner' },
  { name: 'Angela Phillips', emailBase: 'angela.phillips' },
  { name: 'Ryan Campbell', emailBase: 'ryan.campbell' },
  { name: 'Rebecca Parker', emailBase: 'rebecca.parker' },
  { name: 'Louis Evans', emailBase: 'louis.evans' },
  { name: 'Deborah Edwards', emailBase: 'deborah.edwards' },
  { name: 'Jonathan Collins', emailBase: 'jonathan.collins' },
  { name: 'Frances Stewart', emailBase: 'frances.stewart' },
  { name: 'Adam Sanchez', emailBase: 'adam.sanchez' },
  { name: 'Gloria Morris', emailBase: 'gloria.morris' },
  { name: 'Peter Rogers', emailBase: 'peter.rogers' },
  { name: 'Marie Reed', emailBase: 'marie.reed' },
  { name: 'Paul Cook', emailBase: 'paul.cook' },
  { name: 'Diana Bailey', emailBase: 'diana.bailey' },
  { name: 'Carl Rivera', emailBase: 'carl.rivera' },
  { name: 'Julie Cooper', emailBase: 'julie.cooper' }
];

// Designations per department
const designations = {
  Engineering: ['Software Engineer', 'Senior Developer', 'DevOps Engineer', 'QA Engineer', 'Frontend Developer'],
  HR: ['HR Manager', 'Recruiter', 'Talent Acquisition', 'HR Specialist'],
  Sales: ['Sales Manager', 'Account Executive', 'Sales Representative', 'Business Development'],
  Marketing: ['Marketing Manager', 'Content Marketer', 'Digital Marketer', 'SEO Specialist'],
  Finance: ['Accountant', 'Financial Analyst', 'Controller', 'Treasurer'],
  Operations: ['Operations Manager', 'Logistics Coordinator', 'Supply Chain Manager'],
  IT: ['System Administrator', 'Network Engineer', 'IT Support', 'Database Admin'],
  Support: ['Customer Support', 'Technical Support', 'Helpdesk Analyst']
};

// Salary ranges (min-max)
const salaryRanges = {
  Engineering: [70000, 150000],
  HR: [50000, 90000],
  Sales: [60000, 120000],
  Marketing: [55000, 95000],
  Finance: [65000, 110000],
  Operations: [55000, 100000],
  IT: [60000, 110000],
  Support: [45000, 75000]
};

// Generate employees
for (let i = 0; i < 50; i++) {
  const deptIndex = Math.floor(i / 6) % departments.length; // ~6 per department
  const dept = departments[deptIndex];
  const personIndex = i % nameData.length;
  const nameDataItem = nameData[personIndex];
  
  const salaryRange = salaryRanges[dept];
  const expRange = Math.min(25, i + 1); // 1-25 years
  
  const randomSalary = Math.floor(Math.random() * (salaryRange[1] - salaryRange[0]) + salaryRange[0]);
  const randomPhone = `555-${Math.floor(Math.random() * 900 + 1000)}`;
  const randomDoJ = new Date(2020 + Math.floor(Math.random() * 5), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1);
  
  employees.push({
    employeeId: `EMP${String(i + 1).padStart(3, '0')}`,
    name: nameDataItem.name,
    email: `${nameDataItem.emailBase}${i + 1}@ems.com`,
    phone: randomPhone,
    department: dept,
    designation: designations[dept][Math.floor(Math.random() * designations[dept].length)],
    salary: randomSalary,
    experience: Math.floor(Math.random() * expRange) + 1,
    attendance: Math.floor(Math.random() * 15) + 85, // 85-99%
    taskCompletionRate: Math.floor(Math.random() * 20) + 80, // 80-99%
    overtime: Math.floor(Math.random() * 50), // 0-49 hours
    previousRating: Number((Math.random() * 4 + 1).toFixed(1)), // 1.0-5.0
    dateOfJoining: randomDoJ
  });
}

const seedEmployees = async () => {
  try {
    await connectDB();
    console.log('Connected to DB');
    
    // Clear existing employees (optional - comment out if you want to append)
    await Employee.deleteMany({});
    console.log('Cleared existing employees');
    
    // Bulk insert
    const inserted = await Employee.insertMany(employees);
    console.log(`✅ Successfully inserted ${inserted.length} employees`);
    
    // Verify
    const count = await Employee.countDocuments();
    console.log(`Total employees in DB: ${count}`);
    
    mongoose.connection.close();
  } catch (error) {
    console.error('❌ Error seeding employees:', error.message);
    mongoose.connection.close();
  }
};

module.exports = seedEmployees;

