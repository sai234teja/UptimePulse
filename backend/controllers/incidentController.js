const Incident = require('../models/Incident');

// @desc   Get all incidents
// @route  GET /api/incidents
exports.getIncidents = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status && ['OPEN', 'RESOLVED'].includes(req.query.status.toUpperCase())) {
      filter.status = req.query.status.toUpperCase();
    }

    const incidents = await Incident.find(filter)
      .populate('monitorId', 'name url status')
      .sort({ startedAt: -1 });

    res.json({ success: true, count: incidents.length, data: incidents });
  } catch (err) {
    next(err);
  }
};
