const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getActivities } = require('../controllers/activityController');

// Activity Routes
router.get('/', auth, getActivities);

module.exports = router;
