const express = require('express');
const router = express.Router();
const {
  getMonitors,
  createMonitor,
  deleteMonitor,
  triggerCheck,
  getMonitorChecks,
} = require('../controllers/monitorController');

router.route('/').get(getMonitors).post(createMonitor);
router.route('/:id').delete(deleteMonitor);
router.route('/:id/check').post(triggerCheck);
router.route('/:id/checks').get(getMonitorChecks);

module.exports = router;
