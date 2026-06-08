const jwt = require('jsonwebtoken');
const User = require('../models/User');
const logger = require('../utils/logger');


exports.protect = async (req, res, next) => {
  try {
    let token;

    
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
    }

   
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Fetch fresh user data — ensures token isn't for a deleted account
    const user = await User.findById(decoded.id).select('-password');
    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'User not found or account deactivated.',
      });
    }

    req.user = user; 
    next();
  } catch (error) {
    logger.error(`Auth error: ${error.message}`);

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ success: false, message: 'Invalid token.' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired. Please log in again.' });
    }

    res.status(500).json({ success: false, message: 'Authentication error.' });
  }
};

//
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this resource.`,
      });
    }
    next();
  };
};
