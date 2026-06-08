const express = require('express');
const router = express.Router();
const { getAllUsers, toggleUserStatus, getStats } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes: must be logged in AND have admin role
router.use(protect);
router.use(authorize('admin'));

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Admin-only management endpoints
 */

/**
 * @swagger
 * /api/v1/admin/stats:
 *   get:
 *     summary: Get system-wide stats
 *     tags: [Admin]
 *     responses:
 *       200:
 *         description: Dashboard statistics
 *       403:
 *         description: Admin access required
 */
router.get('/stats', getStats);

/**
 * @swagger
 * /api/v1/admin/users:
 *   get:
 *     summary: Get all registered users
 *     tags: [Admin]
 *     responses:
 *       200:
 *         description: All users list
 */
router.get('/users', getAllUsers);

/**
 * @swagger
 * /api/v1/admin/users/{id}/toggle:
 *   patch:
 *     summary: Activate or deactivate a user
 *     tags: [Admin]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: User status toggled
 */
router.patch('/users/:id/toggle', toggleUserStatus);

module.exports = router;
