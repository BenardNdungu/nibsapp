const express = require('express');
const {
    updateProfile,
    getUserById,
    searchUsers,
    getLeaderboard,
    getNotifications,
    markNotificationRead,
    getStats,
    getTrending
} = require('../controllers/user.controller');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

router.put('/profile', protect, updateProfile);
router.get('/stats', protect, getStats);
router.get('/trending', protect, getTrending);
router.get('/search', protect, searchUsers);
router.get('/leaderboard', protect, getLeaderboard);
router.get('/notifications', protect, getNotifications);
router.put('/notifications/:id/read', protect, markNotificationRead);
router.get('/:id', protect, getUserById);

module.exports = router;