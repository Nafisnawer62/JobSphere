const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const createAdminUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@jobsphere.com' });
    if (existingAdmin) {
      console.log('Deleting existing admin user...');
      await User.deleteOne({ email: 'admin@jobsphere.com' });
    }

    // Create admin user (password will be hashed by pre-save middleware)
    const adminUser = new User({
      name: 'Admin User',
      email: 'admin@jobsphere.com',
      password: 'admin123',
      userType: 'admin',
      status: 'active'
    });

    await adminUser.save();
    console.log('Admin user created successfully!');
    console.log('Email: admin@jobsphere.com');
    console.log('Password: admin123');
    console.log('User Type:', adminUser.userType);
    console.log('Status:', adminUser.status);
    console.log('User ID:', adminUser._id);

    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
};

createAdminUser();
