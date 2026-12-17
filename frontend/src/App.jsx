import { useEffect, useState } from 'react';
import {
  getMonitors,
  createMonitor,
  deleteMonitor,
  triggerCheck,
  getIncidents,
} from './api';
import './App.css';

function App() {
  const [monitors, setMonitors] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [checkingId, setCheckingId] = useState(null);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      setError('');
      const [mRes, iRes] = await Promise.all([getMonitors(), getIncidents()]);
      setMonitors(mRes.data.data || []);
      setIncidents(iRes.data.data || []);
    } catch (err) {
      setError('Failed to connect to backend (http://localhost:5000).');
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !url.trim()) return;
    setLoading(true);
    try {
      await createMonitor({ name: name.trim(), url: url.trim() });
      setName('');
      setUrl('');
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add monitor');
    } finally {
      setLoading(false);
    }
  };

  const handleCheck = async (id) => {
    setCheckingId(id);
    setError('');
    try {
      await triggerCheck(id);
      await fetchData();
    } catch {
      setError('Health check failed');
    } finally {
      setCheckingId(null);
    }
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await deleteMonitor(id);
      await fetchData();
    } catch {
      setError('Failed to delete monitor');
    }
  };

  const upCount = monitors.filter((m) => m.status === 'UP').length;
  const downCount = monitors.filter((m) => m.status === 'DOWN').length;
  const openIncidents = incidents.filter((i) => i.status === 'OPEN').length;

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>UptimePulse</h1>
          <p className="subtitle">API Health Monitor &amp; Incident Tracker</p>
        </div>
        <button className="btn btn-secondary" onClick={fetchData}>
          Refresh
        </button>
      </header>

      <section className="stats">
        <div className="stat-card">
          <span>Total Monitors</span>
          <strong>{monitors.length}</strong>
        </div>
        <div className="stat-card up">
          <span>UP</span>
          <strong>{upCount}</strong>
        </div>
        <div className="stat-card down">
          <span>DOWN</span>
          <strong>{downCount}</strong>
        </div>
        <div className="stat-card warn">
          <span>Open Incidents</span>
          <strong>{openIncidents}</strong>
        </div>
      </section>

      <section className="card">
        <h2>Add Monitor</h2>
        <form className="add-form" onSubmit={handleAdd}>
          <input
            type="text"
            placeholder="Name (e.g. GitHub API)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="url"
            placeholder="https://api.github.com"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            required
          />
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Adding...' : 'Add & Check'}
          </button>
        </form>
        {error && <p className="error-msg">{error}</p>}
      </section>

      <section className="card">
        <h2>Monitors</h2>
        {monitors.length === 0 ? (
          <p className="empty">No monitors yet. Add a public URL above to start monitoring.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>URL</th>
                  <th>Status</th>
                  <th>Code</th>
                  <th>Latency</th>
                  <th>Last Checked</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {monitors.map((m) => (
                  <tr key={m._id}>
                    <td><strong>{m.name}</strong></td>
                    <td className="url-cell">{m.url}</td>
                    <td>
                      <span className={`badge ${m.status.toLowerCase()}`}>
                        {m.status}
                      </span>
                    </td>
                    <td>{m.lastStatusCode ?? '-'}</td>
                    <td>{m.lastResponseTimeMs != null ? `${m.lastResponseTimeMs} ms` : '-'}</td>
                    <td>
                      {m.lastCheckedAt
                        ? new Date(m.lastCheckedAt).toLocaleTimeString()
                        : 'Pending'}
                    </td>
                    <td className="actions">
                      <button
                        className="btn btn-sm btn-secondary"
                        onClick={() => handleCheck(m._id)}
                        disabled={checkingId === m._id}
                      >
                        {checkingId === m._id ? 'Checking...' : 'Check Now'}
                      </button>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(m._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Incidents</h2>
        {incidents.length === 0 ? (
          <p className="empty">No incidents recorded yet.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Monitor</th>
                  <th>Status</th>
                  <th>Reason</th>
                  <th>Started</th>
                  <th>Resolved</th>
                </tr>
              </thead>
              <tbody>
                {incidents.map((inc) => (
                  <tr key={inc._id}>
                    <td><strong>{inc.monitorId?.name || 'Deleted Monitor'}</strong></td>
                    <td>
                      <span className={`badge ${inc.status === 'OPEN' ? 'down' : 'up'}`}>
                        {inc.status}
                      </span>
                    </td>
                    <td>{inc.reason}</td>
                    <td>{new Date(inc.startedAt).toLocaleString()}</td>
                    <td>
                      {inc.resolvedAt
                        ? new Date(inc.resolvedAt).toLocaleString()
                        : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default App;
