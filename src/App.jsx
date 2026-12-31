import { useState } from 'react';
import './App.css';
import InstallButton from './src/InstallButton';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'https://report-87re.onrender.com'
).replace(/\/+$/, '');
const API_KEY = import.meta.env.VITE_REPORT_API_KEY || '';

export default function App() {
  const [form, setForm] = useState({
    title: '',
    author: '',
    father_name: '',
    blood_group: '',
    report_date: '',
    department: '',
    summary: '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleDownload(e) {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const response = await fetch(`${API_BASE_URL}/api/reports/pdf`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-API-Key': API_KEY,
        },
        body: JSON.stringify(form),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        setMessage({
          type: 'error',
          text: errorData.message || `Request failed (${response.status})`,
        });
        return;
      }

      const disposition = response.headers.get('Content-Disposition') || '';
      const match = disposition.match(/filename="?([^";]+)"?/i);
      const fileName = match?.[1] || `report_${Date.now()}.pdf`;

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      setMessage({ type: 'success', text: `Downloaded ${fileName}` });
    } catch {
      setMessage({ type: 'error', text: 'Network or CORS error calling Laravel.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <main className="card">
        <InstallButton />

        <div className="header">
          <h1>Report PDF Generator</h1>
          <p>Enter the report details below to generate and download a formatted PDF.</p>
        </div>

        <form className="form" onSubmit={handleDownload}>
          <div className="field full">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Enter report title"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="author">Name</label>
            <input
              id="author"
              name="author"
              value={form.author}
              onChange={handleChange}
              placeholder="Enter full name"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="father_name">Father Name</label>
            <input
              id="father_name"
              name="father_name"
              value={form.father_name}
              onChange={handleChange}
              placeholder="Enter father's name"
            />
          </div>

          <div className="field">
            <label htmlFor="blood_group">Blood Group</label>
            <input
              id="blood_group"
              name="blood_group"
              value={form.blood_group}
              onChange={handleChange}
              placeholder="Enter blood group (e.g. O+, A-)"
            />
          </div>

          <div className="field">
            <label htmlFor="report_date">Date</label>
            <input
              id="report_date"
              type="date"
              name="report_date"
              value={form.report_date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="field full">
            <label htmlFor="department">Department</label>
            <input
              id="department"
              name="department"
              value={form.department}
              onChange={handleChange}
              placeholder="Enter department"
            />
          </div>

          <div className="field full">
            <label htmlFor="summary">Summary</label>
            <textarea
              id="summary"
              name="summary"
              value={form.summary}
              onChange={handleChange}
              placeholder="Enter summary details"
              required
            />
          </div>

          <div className="actions">
            <span className={`status ${message.type}`}>{message.text}</span>
            <button className="btn" type="submit" disabled={loading}>
              {loading ? 'Generating PDF...' : 'Download PDF'}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
