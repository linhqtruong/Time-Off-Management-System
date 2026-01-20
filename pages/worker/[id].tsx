import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';

interface VacationRequest {
  id: number;
  author: number;
  status: 'approved' | 'rejected' | 'pending';
  resolved_by: number | null;
  request_created_at: string;
  vacation_start_date: string;
  vacation_end_date: string;
}

export default function WorkerDashboard() {
  const router = useRouter();
  const { id } = router.query;
  const [requests, setRequests] = useState<VacationRequest[]>([]);
  const [remainingDays, setRemainingDays] = useState<number | null>(null);
  const [filter, setFilter] = useState<'all' | 'approved' | 'pending' | 'rejected'>('all');
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newRequest, setNewRequest] = useState({ startDate: '', endDate: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      fetchRequests();
      fetchRemainingDays();
    }
  }, [id, filter]);

  const fetchRequests = async () => {
    try {
      const statusParam = filter === 'all' ? '' : `&status=${filter}`;
      const response = await fetch(`/api/workers/requests?workerId=${id}${statusParam}`);
      const data = await response.json();
      setRequests(data.requests || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching requests:', err);
      setLoading(false);
    }
  };

  const fetchRemainingDays = async () => {
    try {
      const response = await fetch(`/api/workers/remaining-days?workerId=${id}`);
      const data = await response.json();
      setRemainingDays(data.remainingDays);
    } catch (err) {
      console.error('Error fetching remaining days:', err);
    }
  };

  const handleCreateRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const response = await fetch('/api/workers/requests/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workerId: parseInt(id as string),
          vacationStartDate: newRequest.startDate,
          vacationEndDate: newRequest.endDate,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Failed to create request');
        return;
      }

      setNewRequest({ startDate: '', endDate: '' });
      setShowCreateForm(false);
      fetchRequests();
      fetchRemainingDays();
    } catch (err) {
      setError('Error creating request');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return '#10b981';
      case 'rejected':
        return '#ef4444';
      case 'pending':
        return '#f59e0b';
      default:
        return '#6b7280';
    }
  };

  return (
    <>
      <Head>
        <title>Worker Dashboard - SafeStreets</title>
      </Head>

      <div className="container">
        <header className="header">
          <Link href="/" className="back-link">
            ← Back to Home
          </Link>
          <h1>Worker Dashboard</h1>
        </header>

        <div className="stats-card">
          <div className="stat">
            <h3>Remaining Vacation Days</h3>
            <p className="stat-value">{remainingDays ?? '...'}</p>
            <p className="stat-label">out of 30 days</p>
          </div>
        </div>

        <div className="actions">
          <button onClick={() => setShowCreateForm(!showCreateForm)} className="btn-primary">
            {showCreateForm ? 'Cancel' : '+ New Request'}
          </button>
        </div>

        {showCreateForm && (
          <div className="form-card">
            <h2>Create Vacation Request</h2>
            {error && <div className="error">{error}</div>}
            <form onSubmit={handleCreateRequest}>
              <div className="form-group">
                <label>Start Date</label>
                <input
                  type="date"
                  value={newRequest.startDate}
                  onChange={(e) => setNewRequest({ ...newRequest, startDate: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>End Date</label>
                <input
                  type="date"
                  value={newRequest.endDate}
                  onChange={(e) => setNewRequest({ ...newRequest, endDate: e.target.value })}
                  required
                />
              </div>
              <button type="submit" className="btn-primary">
                Submit Request
              </button>
            </form>
          </div>
        )}

        <div className="filters">
          <button
            className={filter === 'all' ? 'active' : ''}
            onClick={() => setFilter('all')}
          >
            All
          </button>
          <button
            className={filter === 'pending' ? 'active' : ''}
            onClick={() => setFilter('pending')}
          >
            Pending
          </button>
          <button
            className={filter === 'approved' ? 'active' : ''}
            onClick={() => setFilter('approved')}
          >
            Approved
          </button>
          <button
            className={filter === 'rejected' ? 'active' : ''}
            onClick={() => setFilter('rejected')}
          >
            Rejected
          </button>
        </div>

        <div className="requests">
          {loading ? (
            <p>Loading...</p>
          ) : requests.length === 0 ? (
            <p>No requests found</p>
          ) : (
            requests.map((request) => (
              <div key={request.id} className="request-card">
                <div className="request-header">
                  <span
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(request.status) }}
                  >
                    {request.status.toUpperCase()}
                  </span>
                  <span className="request-id">#{request.id}</span>
                </div>
                <div className="request-dates">
                  <div>
                    <strong>Start:</strong> {formatDate(request.vacation_start_date)}
                  </div>
                  <div>
                    <strong>End:</strong> {formatDate(request.vacation_end_date)}
                  </div>
                </div>
                <div className="request-meta">
                  <small>Created: {formatDate(request.request_created_at)}</small>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <style jsx>{`
        .container {
          min-height: 100vh;
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
          background: #f5f5f5;
        }

        .header {
          margin-bottom: 2rem;
        }

        .back-link {
          color: #667eea;
          text-decoration: none;
          margin-bottom: 1rem;
          display: inline-block;
        }

        .stats-card {
          background: white;
          padding: 2rem;
          border-radius: 10px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          margin-bottom: 2rem;
        }

        .stat {
          text-align: center;
        }

        .stat-value {
          font-size: 3rem;
          font-weight: bold;
          color: #667eea;
          margin: 0.5rem 0;
        }

        .stat-label {
          color: #666;
          margin: 0;
        }

        .actions {
          margin-bottom: 2rem;
        }

        .btn-primary {
          background: #667eea;
          color: white;
          border: none;
          padding: 0.75rem 1.5rem;
          border-radius: 5px;
          cursor: pointer;
          font-size: 1rem;
        }

        .btn-primary:hover {
          background: #5568d3;
        }

        .form-card {
          background: white;
          padding: 2rem;
          border-radius: 10px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          margin-bottom: 2rem;
        }

        .form-group {
          margin-bottom: 1rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 500;
        }

        .form-group input {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #ddd;
          border-radius: 5px;
          font-size: 1rem;
        }

        .error {
          background: #fee;
          color: #c33;
          padding: 1rem;
          border-radius: 5px;
          margin-bottom: 1rem;
        }

        .filters {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .filters button {
          padding: 0.5rem 1rem;
          border: 1px solid #ddd;
          background: white;
          border-radius: 5px;
          cursor: pointer;
        }

        .filters button.active {
          background: #667eea;
          color: white;
          border-color: #667eea;
        }

        .requests {
          display: grid;
          gap: 1rem;
        }

        .request-card {
          background: white;
          padding: 1.5rem;
          border-radius: 10px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .request-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .status-badge {
          color: white;
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 500;
        }

        .request-id {
          color: #666;
          font-size: 0.875rem;
        }

        .request-dates {
          display: flex;
          gap: 2rem;
          margin-bottom: 0.5rem;
        }

        .request-meta {
          color: #999;
          font-size: 0.875rem;
        }
      `}</style>
    </>
  );
}
