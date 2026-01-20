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
  author_name?: string;
  author_email?: string;
  resolved_by_name?: string;
}

export default function ManagerDashboard() {
  const router = useRouter();
  const { id } = router.query;
  const [activeTab, setActiveTab] = useState<'overview' | 'overlapping' | 'employees'>('overview');
  const [requests, setRequests] = useState<VacationRequest[]>([]);
  const [overlapping, setOverlapping] = useState<VacationRequest[][]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [selectedEmployee, setSelectedEmployee] = useState<number | null>(null);
  const [employeeData, setEmployeeData] = useState<any>(null);
  const [filter, setFilter] = useState<'all' | 'approved' | 'pending'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      if (activeTab === 'overview') {
        fetchRequests();
      } else if (activeTab === 'overlapping') {
        fetchOverlapping();
      } else if (activeTab === 'employees') {
        fetchEmployees();
      }
    }
  }, [id, activeTab, filter]);

  useEffect(() => {
    if (selectedEmployee) {
      fetchEmployeeData(selectedEmployee);
    }
  }, [selectedEmployee]);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const statusParam = filter === 'all' ? '' : `&status=${filter}`;
      const response = await fetch(`/api/managers/requests?${statusParam}`);
      const data = await response.json();
      setRequests(data.requests || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching requests:', err);
      setLoading(false);
    }
  };

  const fetchOverlapping = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/managers/overlapping');
      const data = await response.json();
      setOverlapping(data.overlaps || []);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching overlapping requests:', err);
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      // For simplicity, we'll use a hardcoded list of workers
      // In production, this would come from the database
      setEmployees([
        { id: 1, name: 'John Doe', email: 'john.doe@safestreets.com' },
        { id: 2, name: 'Jane Smith', email: 'jane.smith@safestreets.com' },
        { id: 3, name: 'Bob Johnson', email: 'bob.johnson@safestreets.com' },
      ]);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching employees:', err);
      setLoading(false);
    }
  };

  const fetchEmployeeData = async (employeeId: number) => {
    try {
      const response = await fetch(`/api/managers/employees/${employeeId}`);
      const data = await response.json();
      setEmployeeData(data);
    } catch (err) {
      console.error('Error fetching employee data:', err);
    }
  };

  const handleApproveReject = async (requestId: number, status: 'approved' | 'rejected') => {
    try {
      const response = await fetch(`/api/managers/requests/${requestId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          managerId: parseInt(id as string),
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || 'Failed to process request');
        return;
      }

      // Refresh the current view
      if (activeTab === 'overview') {
        fetchRequests();
      } else if (activeTab === 'employees' && selectedEmployee) {
        fetchEmployeeData(selectedEmployee);
      }
    } catch (err) {
      alert('Error processing request');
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
        <title>Manager Dashboard - SafeStreets</title>
      </Head>

      <div className="container">
        <header className="header">
          <Link href="/" className="back-link">
            ← Back to Home
          </Link>
          <h1>Manager Dashboard</h1>
        </header>

        <div className="tabs">
          <button
            className={activeTab === 'overview' ? 'active' : ''}
            onClick={() => setActiveTab('overview')}
          >
            All Requests
          </button>
          <button
            className={activeTab === 'overlapping' ? 'active' : ''}
            onClick={() => setActiveTab('overlapping')}
          >
            Overlapping Requests
          </button>
          <button
            className={activeTab === 'employees' ? 'active' : ''}
            onClick={() => setActiveTab('employees')}
          >
            Employee Overview
          </button>
        </div>

        {activeTab === 'overview' && (
          <div>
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
                      <div>
                        <span
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor(request.status) }}
                        >
                          {request.status.toUpperCase()}
                        </span>
                        <span className="request-id">#{request.id}</span>
                      </div>
                      {request.status === 'pending' && (
                        <div className="actions">
                          <button
                            className="btn-approve"
                            onClick={() => handleApproveReject(request.id, 'approved')}
                          >
                            Approve
                          </button>
                          <button
                            className="btn-reject"
                            onClick={() => handleApproveReject(request.id, 'rejected')}
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                    <div className="request-info">
                      <div>
                        <strong>Employee:</strong> {request.author_name} ({request.author_email})
                      </div>
                      <div className="request-dates">
                        <div>
                          <strong>Start:</strong> {formatDate(request.vacation_start_date)}
                        </div>
                        <div>
                          <strong>End:</strong> {formatDate(request.vacation_end_date)}
                        </div>
                      </div>
                      {request.resolved_by_name && (
                        <div>
                          <strong>Resolved by:</strong> {request.resolved_by_name}
                        </div>
                      )}
                    </div>
                    <div className="request-meta">
                      <small>Created: {formatDate(request.request_created_at)}</small>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'overlapping' && (
          <div>
            {loading ? (
              <p>Loading...</p>
            ) : overlapping.length === 0 ? (
              <p>No overlapping requests found</p>
            ) : (
              overlapping.map((group, index) => (
                <div key={index} className="overlap-group">
                  <h3>Overlap Group {index + 1}</h3>
                  {group.map((request) => (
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
                      <div className="request-info">
                        <div>
                          <strong>Employee:</strong> {(request as any).author_name} ({(request as any).author_email})
                        </div>
                        <div className="request-dates">
                          <div>
                            <strong>Start:</strong> {formatDate(request.vacation_start_date)}
                          </div>
                          <div>
                            <strong>End:</strong> {formatDate(request.vacation_end_date)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'employees' && (
          <div className="employees-section">
            <div className="employee-list">
              <h2>Select Employee</h2>
              {loading ? (
                <p>Loading...</p>
              ) : (
                employees.map((employee) => (
                  <button
                    key={employee.id}
                    className={`employee-button ${selectedEmployee === employee.id ? 'active' : ''}`}
                    onClick={() => setSelectedEmployee(employee.id)}
                  >
                    {employee.name}
                  </button>
                ))
              )}
            </div>

            {employeeData && (
              <div className="employee-details">
                <h2>{employeeData.employee.name}</h2>
                <div className="stats-grid">
                  <div className="stat-card">
                    <h3>Total Requests</h3>
                    <p>{employeeData.statistics.totalRequests}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Approved</h3>
                    <p>{employeeData.statistics.approved}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Pending</h3>
                    <p>{employeeData.statistics.pending}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Rejected</h3>
                    <p>{employeeData.statistics.rejected}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Used Days</h3>
                    <p>{employeeData.statistics.usedDays}</p>
                  </div>
                  <div className="stat-card">
                    <h3>Remaining Days</h3>
                    <p>{employeeData.statistics.remainingDays}</p>
                  </div>
                </div>

                <h3>All Requests</h3>
                <div className="requests">
                  {employeeData.requests.map((request: VacationRequest) => (
                    <div key={request.id} className="request-card">
                      <div className="request-header">
                        <span
                          className="status-badge"
                          style={{ backgroundColor: getStatusColor(request.status) }}
                        >
                          {request.status.toUpperCase()}
                        </span>
                        <span className="request-id">#{request.id}</span>
                        {request.status === 'pending' && (
                          <div className="actions">
                            <button
                              className="btn-approve"
                              onClick={() => handleApproveReject(request.id, 'approved')}
                            >
                              Approve
                            </button>
                            <button
                              className="btn-reject"
                              onClick={() => handleApproveReject(request.id, 'rejected')}
                            >
                              Reject
                            </button>
                          </div>
                        )}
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
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        .container {
          min-height: 100vh;
          padding: 2rem;
          max-width: 1400px;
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

        .tabs {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
          border-bottom: 2px solid #ddd;
        }

        .tabs button {
          padding: 1rem 2rem;
          border: none;
          background: transparent;
          cursor: pointer;
          font-size: 1rem;
          border-bottom: 3px solid transparent;
          margin-bottom: -2px;
        }

        .tabs button.active {
          border-bottom-color: #667eea;
          color: #667eea;
          font-weight: 600;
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
          margin-right: 0.5rem;
        }

        .request-id {
          color: #666;
          font-size: 0.875rem;
        }

        .actions {
          display: flex;
          gap: 0.5rem;
        }

        .btn-approve,
        .btn-reject {
          padding: 0.5rem 1rem;
          border: none;
          border-radius: 5px;
          cursor: pointer;
          font-size: 0.875rem;
        }

        .btn-approve {
          background: #10b981;
          color: white;
        }

        .btn-reject {
          background: #ef4444;
          color: white;
        }

        .btn-approve:hover {
          background: #059669;
        }

        .btn-reject:hover {
          background: #dc2626;
        }

        .request-info {
          margin-bottom: 0.5rem;
        }

        .request-dates {
          display: flex;
          gap: 2rem;
          margin-top: 0.5rem;
        }

        .request-meta {
          color: #999;
          font-size: 0.875rem;
        }

        .overlap-group {
          margin-bottom: 2rem;
          padding: 1.5rem;
          background: white;
          border-radius: 10px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .overlap-group h3 {
          margin-bottom: 1rem;
          color: #f59e0b;
        }

        .employees-section {
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: 2rem;
        }

        .employee-list {
          background: white;
          padding: 1.5rem;
          border-radius: 10px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          height: fit-content;
        }

        .employee-button {
          display: block;
          width: 100%;
          padding: 0.75rem;
          margin-bottom: 0.5rem;
          border: 1px solid #ddd;
          background: white;
          border-radius: 5px;
          cursor: pointer;
          text-align: left;
        }

        .employee-button.active {
          background: #667eea;
          color: white;
          border-color: #667eea;
        }

        .employee-details {
          background: white;
          padding: 2rem;
          border-radius: 10px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 1rem;
          margin: 1.5rem 0;
        }

        .stat-card {
          padding: 1rem;
          background: #f5f5f5;
          border-radius: 5px;
          text-align: center;
        }

        .stat-card h3 {
          margin: 0 0 0.5rem 0;
          font-size: 0.875rem;
          color: #666;
        }

        .stat-card p {
          margin: 0;
          font-size: 2rem;
          font-weight: bold;
          color: #667eea;
        }
      `}</style>
    </>
  );
}
