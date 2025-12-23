const ActivityLog = require('../models/ActivityLog');

exports.getActivities = async (req, res) => {
    try {
        const logs = await ActivityLog.find({ user: req.user.id })
            .sort({ timestamp: -1 });
        res.json(logs);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
