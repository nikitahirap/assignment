const User = require('../models/User');
const Task = require('../models/Task');

// ─── Get All Users (Admin only) ───────────────────────────────────────────────
// GET /api/v1/admin/users
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find({}).select('-password').sort('-createdAt');

    res.status(200).json({
      success: true,
      data: { users, total: users.length },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Toggle User Active Status (Admin only) ───────────────────────────────────
// PATCH /api/v1/admin/users/:id/toggle
exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    // Prevent admin from deactivating themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'Cannot change your own account status' });
    }

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'}`,
      data: { user: { id: user._id, email: user.email, isActive: user.isActive } },
    });
  } catch (error) {
    next(error);
  }
};

// ─── Dashboard Stats (Admin only) ────────────────────────────────────────────
// GET /api/v1/admin/stats
exports.getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalTasks, tasksByStatus] = await Promise.all([
      User.countDocuments({}),
      Task.countDocuments({}),
      // MongoDB aggregation — group tasks by status field
      Task.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    ]);

    // Shape aggregation result into clean object: { todo: 5, done: 10 }
    const statusBreakdown = tasksByStatus.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    res.status(200).json({
      success: true,
      data: { totalUsers, totalTasks, tasksByStatus: statusBreakdown },
    });
  } catch (error) {
    next(error);
  }
};
