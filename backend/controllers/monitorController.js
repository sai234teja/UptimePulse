const Monitor = require('../models/Monitor');
const Check = require('../models/Check');
const Incident = require('../models/Incident');
const { isBlockedHost, checkMonitor } = require('../services/healthChecker');

// @desc   Get all monitors
// @route  GET /api/monitors
exports.getMonitors = async (req, res, next) => {
  try {
    const monitors = await Monitor.find().sort({ createdAt: -1 });
    res.json({ success: true, count: monitors.length, data: monitors });
  } catch (err) {
    next(err);
  }
};

// @desc   Add a new monitor
// @route  POST /api/monitors
exports.createMonitor = async (req, res, next) => {
  try {
    const { name, url } = req.body;
    if (!name || !url) {
      res.status(400);
      return next(new Error('Name and URL are required'));
    }

    if (isBlockedHost(url)) {
      res.status(400);
      return next(new Error('Invalid URL. Only public http/https URLs are allowed.'));
    }

    const monitor = await Monitor.create({ name: name.trim(), url: url.trim() });
    // Run first check immediately
    const checked = await checkMonitor(monitor);
    res.status(201).json({ success: true, data: checked });
  } catch (err) {
    next(err);
  }
};

// @desc   Delete a monitor and its logs
// @route  DELETE /api/monitors/:id
exports.deleteMonitor = async (req, res, next) => {
  try {
    const monitor = await Monitor.findById(req.params.id);
    if (!monitor) {
      res.status(404);
      return next(new Error('Monitor not found'));
    }

    await Check.deleteMany({ monitorId: monitor._id });
    await Incident.deleteMany({ monitorId: monitor._id });
    await monitor.deleteOne();

    res.json({ success: true, message: 'Monitor deleted' });
  } catch (err) {
    next(err);
  }
};

// @desc   Manually trigger a check for one monitor
// @route  POST /api/monitors/:id/check
exports.triggerCheck = async (req, res, next) => {
  try {
    const monitor = await Monitor.findById(req.params.id);
    if (!monitor) {
      res.status(404);
      return next(new Error('Monitor not found'));
    }

    const updated = await checkMonitor(monitor);
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

// @desc   Get recent checks for a monitor
// @route  GET /api/monitors/:id/checks
exports.getMonitorChecks = async (req, res, next) => {
  try {
    const checks = await Check.find({ monitorId: req.params.id })
      .sort({ checkedAt: -1 })
      .limit(20);
    res.json({ success: true, count: checks.length, data: checks });
  } catch (err) {
    next(err);
  }
};
