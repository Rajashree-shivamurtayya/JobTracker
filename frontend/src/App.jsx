import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = 'http://localhost:5000/api/jobs';

const INITIAL_FORM = {
  company: '',
  role: '',
  status: 'Applied',
  appliedDate: new Date().toISOString().split('T')[0],
  salary: '',
  jobUrl: '',
  notes: '',
};

const STATUS_OPTIONS = ['Applied', 'Interview', 'Offer', 'Rejected'];

function App() {
  const [jobs, setJobs] = useState([]);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await axios.get(API_URL);
      const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setJobs(list);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load jobs. Ensure backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const stats = useMemo(() => {
    return {
      Total: jobs.length,
      Applied: jobs.filter((j) => j.status === 'Applied').length,
      Interview: jobs.filter((j) => j.status === 'Interview').length,
      Offer: jobs.filter((j) => j.status === 'Offer').length,
      Rejected: jobs.filter((j) => j.status === 'Rejected').length,
    };
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesStatus = statusFilter === 'All' || job.status === statusFilter;
      const term = searchTerm.toLowerCase();
      const matchesSearch =
        job.company.toLowerCase().includes(term) ||
        job.role.toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }, [jobs, searchTerm, statusFilter]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.company.trim() || !formData.role.trim()) {
      setError('Company name and Job role are required.');
      return;
    }

    const company = formData.company.trim().toLowerCase();
    const role = formData.role.trim().toLowerCase();
    const duplicate = jobs.some(
      (job) =>
        job._id !== editingId &&
        job.company.trim().toLowerCase() === company &&
        job.role.trim().toLowerCase() === role
    );
    if (duplicate) {
      setError('An application for this company and role already exists.');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        ...formData,
        company: formData.company.trim(),
        role: formData.role.trim(),
        salary: formData.salary.trim(),
        jobUrl: formData.jobUrl.trim(),
        notes: formData.notes.trim(),
      };

      if (editingId) {
        const res = await axios.put(`${API_URL}/${editingId}`, payload);
        const updated = res.data?.data || res.data;
        setJobs((prev) => prev.map((j) => (j._id === editingId ? updated : j)));
        setEditingId(null);
      } else {
        const res = await axios.post(API_URL, payload);
        const created = res.data?.data || res.data;
        setJobs((prev) => [created, ...prev]);
      }
      setFormData(INITIAL_FORM);
    } catch (err) {
      setError(err.response?.data?.message || 'Validation failed. Check URL format and required fields.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (job) => {
    setEditingId(job._id);
    setError('');
    setFormData({
      company: job.company || '',
      role: job.role || '',
      status: job.status || 'Applied',
      appliedDate: job.appliedDate ? job.appliedDate.split('T')[0] : '',
      salary: job.salary || '',
      jobUrl: job.jobUrl || '',
      notes: job.notes || '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickStatusChange = async (id, newStatus) => {
    try {
      setError('');
      const res = await axios.put(`${API_URL}/${id}`, { status: newStatus });
      const updated = res.data?.data || res.data;
      setJobs((prev) => prev.map((j) => (j._id === id ? updated : j)));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job application?')) return;
    try {
      setError('');
      await axios.delete(`${API_URL}/${id}`);
      setJobs((prev) => prev.filter((j) => j._id !== id));
      if (editingId === id) {
        setEditingId(null);
        setFormData(INITIAL_FORM);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete job.');
    }
  };

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>JobTracker</h1>
          <p className="subtitle">Track and manage your job applications in one place</p>
        </div>
      </header>

      {error && <div className="error-banner">{error}</div>}

      <section className="stats-grid">
        {Object.entries(stats).map(([label, count]) => (
          <div key={label} className={`stat-card stat-${label.toLowerCase()}`}>
            <span className="stat-count">{count}</span>
            <span className="stat-label">{label}</span>
          </div>
        ))}
      </section>

      <section className="card">
        <h2>{editingId ? 'Edit Application' : 'Add New Application'}</h2>
        <form onSubmit={handleSubmit} className="job-form">
          <div className="form-grid">
            <input
              type="text"
              name="company"
              placeholder="Company Name *"
              value={formData.company}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="role"
              placeholder="Job Role (e.g. MERN Developer) *"
              value={formData.role}
              onChange={handleChange}
              required
            />
            <select name="status" value={formData.status} onChange={handleChange}>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <input
              type="date"
              name="appliedDate"
              value={formData.appliedDate}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="salary"
              placeholder="Salary / CTC (optional)"
              value={formData.salary}
              onChange={handleChange}
            />
            <input
              type="url"
              name="jobUrl"
              placeholder="Job Link https://... (optional)"
              value={formData.jobUrl}
              onChange={handleChange}
            />
          </div>
          <textarea
            name="notes"
            placeholder="Notes (interview rounds, referral info, key skills...)"
            rows="2"
            value={formData.notes}
            onChange={handleChange}
          />
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : editingId ? 'Update Application' : 'Add Application'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setFormData(INITIAL_FORM);
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="filter-bar">
        <input
          type="text"
          placeholder="Search by company or role..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <div className="filter-pills">
          {['All', ...STATUS_OPTIONS].map((st) => (
            <button
              key={st}
              type="button"
              className={`pill ${statusFilter === st ? 'active' : ''}`}
              onClick={() => setStatusFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>
      </section>

      <section className="jobs-list">
        {loading ? (
          <p className="empty-state">Loading applications...</p>
        ) : filteredJobs.length === 0 ? (
          <p className="empty-state">No job applications found. Add one above to get started!</p>
        ) : (
          filteredJobs.map((job) => (
            <div key={job._id} className="job-card">
              <div className="job-main">
                <div className="job-title-row">
                  <h3>{job.role}</h3>
                  <span className={`badge badge-${job.status.toLowerCase()}`}>{job.status}</span>
                </div>
                <p className="company-name">
                  {job.company}
                  {job.salary ? ` • ${job.salary}` : ''}
                </p>
                <p className="meta">
                  Applied: {new Date(job.appliedDate).toLocaleDateString()}
                  {job.jobUrl && (
                    <>
                      {' • '}
                      <a href={job.jobUrl} target="_blank" rel="noreferrer">
                        Job Posting ↗
                      </a>
                    </>
                  )}
                </p>
                {job.notes && <p className="notes">{job.notes}</p>}
              </div>

              <div className="job-actions">
                <select
                  aria-label="Quick status update"
                  value={job.status}
                  onChange={(e) => handleQuickStatusChange(job._id, e.target.value)}
                  className="status-select"
                >
                                    {STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <button type="button" className="btn-edit" onClick={() => handleEdit(job)}>
                  Edit
                </button>
                <button type="button" className="btn-delete" onClick={() => handleDelete(job._id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default App;

