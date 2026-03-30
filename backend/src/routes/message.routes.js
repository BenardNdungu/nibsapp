const express = require('express');
const { protect } = require('../middleware/auth.middleware');

const router = express.Router();

// Placeholder - implement later
router.get('/', protect, (req, res) => {
    res.json({ success: true, message: 'Messages endpoint - coming soon' });
});

module.exports = router;