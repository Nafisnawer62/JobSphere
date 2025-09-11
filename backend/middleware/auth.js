const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from the token
      req.user = await User.findById(decoded.id).select('-password');

      // Check if user is banned
      if (req.user.status === 'banned') {
        return res.status(403).json({ 
          success: false,
          message: 'Your account has been banned. Please contact administrator.' 
        });
      }

      next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }
};

const employerOnly = (req, res, next) => {
  if (req.user && req.user.userType === 'employer') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Employers only.' });
  }
};

const adminOnly = (req, res, next) => {
  if (req.user && req.user.userType === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admins only.' });
  }
};

// Middleware to check if user is active (not banned)
const activeUserOnly = (req, res, next) => {
  if (req.user && req.user.status === 'active') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Account is banned.' });
  }
};

module.exports = { protect, employerOnly, adminOnly, activeUserOnly };
