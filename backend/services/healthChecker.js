const axios = require('axios');
const Monitor = require('../models/Monitor');
const Check = require('../models/Check');
const Incident = require('../models/Incident');

// Block localhost and private IP ranges (basic SSRF protection)
const isBlockedHost = (urlString) => {
  try {
    const parsed = new URL(urlString);
    if (!['http:', 'https:'].includes(parsed.protocol)) return true;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
    host.startsWith('127.') ||
    host.startsWith('169.254.') ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return true;
    }
    return false;
  } catch {
    return true;
  }
};

const checkMonitor = async (monitor) => {
  const startTime = Date.now();
  let status = 'DOWN';
  let statusCode = null;
  let errorMessage = null;

  try {
    if (isBlockedHost(monitor.url)) {
      throw new Error('Blocked host (SSRF protection)');
    }
    const response = await axios.get(monitor.url, {
      timeout: 5000,
      maxRedirects: 0,
      validateStatus: () => true, // handle all HTTP status codes cleanly
    });

    statusCode = response.status;
    if (statusCode >= 200 && statusCode < 400) {
      status = 'UP';
    } else {
      status = 'DOWN';
      errorMessage = `HTTP ${statusCode}`;
    }
  } catch (err) {
    status = 'DOWN';
    errorMessage = err.code === 'ECONNABORTED' ? 'Request timeout (5s)' : err.message;
  }

  const responseTimeMs = Date.now() - startTime;
  const now = new Date();

  // Save check log
  await Check.create({
    monitorId: monitor._id,
    status,
    statusCode,
    responseTimeMs,
    errorMessage,
    checkedAt: now,
  });

  // Update monitor snapshot
  monitor.status = status;
  monitor.lastStatusCode = statusCode;
  monitor.lastResponseTimeMs = responseTimeMs;
  monitor.lastCheckedAt = now;
  await monitor.save();

  // Auto-open or auto-resolve Incident
  const openIncident = await Incident.findOne({ monitorId: monitor._id, status: 'OPEN' });

  if (status === 'DOWN' && !openIncident) {
    try {
      await Incident.create({
        monitorId: monitor._id,
        status: 'OPEN',
        reason: errorMessage || 'Endpoint unreachable',
        startedAt: now,
      });
    } catch (err) {
      if (err.code !== 11000) throw err;
    }
  } else if (status === 'UP' && openIncident) {
    openIncident.status = 'RESOLVED';
    openIncident.resolvedAt = now;
    await openIncident.save();
  }

  return monitor;
};

const runAllChecks = async () => {
  const monitors = await Monitor.find();
  for (const monitor of monitors) {
    try {
      await checkMonitor(monitor);
    } catch (err) {
      console.error(`Check skipped/failed for ${monitor.url}:`, err.message);
    }
  }
};

module.exports = { isBlockedHost, checkMonitor, runAllChecks };

