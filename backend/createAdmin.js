const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ userType: 'admin' });
    if (existingAdmin) {
      console.log('Admin already exists:');
      console.log('Email:', existingAdmin.email);
      console.log('Name:', existingAdmin.name);
      console.log('Status:', existingAdmin.status);
      
      // Delete existing admin and create new one
      await User.deleteOne({ userType: 'admin' });
      console.log('Existing admin deleted');
      
      // Create new admin
      const newAdmin = new User({
        name: 'Admin User',
        email: 'admin@jobsphere.com',
        password: 'admin123',
        userType: 'admin',
        status: 'active'
      });

      await newAdmin.save();
      console.log('NEW Admin user created!');
      console.log('Email: admin@jobsphere.com');
      console.log('Password: admin123');
    } else {
      // Create new admin user
      const admin = new User({
        name: 'Admin User',
        email: 'admin@jobsphere.com',
        password: 'admin123',
        userType: 'admin',
        status: 'active'
      });

      await admin.save();
      console.log('Admin user created successfully!');
      console.log('Email: admin@jobsphere.com');
      console.log('Password: admin123');
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

createAdmin();
