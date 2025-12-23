const ActivityLog = require('../models/ActivityLog');

const logActivity = async (userId, action, details = {}) => {
    try {
        await ActivityLog.create({
            user: userId,
            action,
            details
        });
    } catch (err) {
        console.error('Failed to log activity:', err.message);
        // We don't want to fail the request if logging fails, just log the error
    }
};

module.exports = logActivity;
