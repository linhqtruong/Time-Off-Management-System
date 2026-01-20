import { useState } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';

export default function Home() {
  const router = useRouter();
  const [workerId, setWorkerId] = useState('');
  const [managerId, setManagerId] = useState('');

  return (
    <>
      <Head>
        <title>SafeStreets - Time Off Management</title>
        <meta name="description" content="Vacation request management system" />
      </Head>

      <div className="container">
        <main className="main">
          <h1 className="title">SafeStreets Time Off Management</h1>
          <p className="description">
            Manage vacation requests and approvals for your team
          </p>

          <div className="grid">
            <div className="card">
              <h2>Worker Portal</h2>
              <p>View your vacation requests and remaining days</p>
              <div className="input-group">
                <input
                  type="number"
                  placeholder="Enter Worker ID"
                  value={workerId}
                  onChange={(e) => setWorkerId(e.target.value)}
                  className="input"
                />
                <button
                  type="button"
                  className={`button ${!workerId ? 'disabled' : ''}`}
                  onClick={() => {
                    if (!workerId) {
                      alert('Please enter a Worker ID first!');
                    } else {
                      router.push(`/worker/${workerId}`);
                    }
                  }}
                >
                  Go to Worker Dashboard
                </button>
              </div>
              <p className="hint">Use IDs: 1, 2, or 3</p>
            </div>

            <div className="card">
              <h2>Manager Portal</h2>
              <p>Review and approve vacation requests</p>
              <div className="input-group">
                <input
                  type="number"
                  placeholder="Enter Manager ID"
                  value={managerId}
                  onChange={(e) => setManagerId(e.target.value)}
                  className="input"
                />
                <button
                  type="button"
                  className={`button ${!managerId ? 'disabled' : ''}`}
                  onClick={() => {
                    if (!managerId) {
                      alert('Please enter a Manager ID first!');
                    } else {
                      router.push(`/manager/${managerId}`);
                    }
                  }}
                >
                  Go to Manager Dashboard
                </button>
              </div>
              <p className="hint">Use IDs: 4 or 5</p>
            </div>
          </div>
        </main>

        <style jsx>{`
          .container {
            min-height: 100vh;
            padding: 0 0.5rem;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          }

          .main {
            padding: 5rem 0;
            flex: 1;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            max-width: 1200px;
            width: 100%;
          }

          .title {
            margin: 0;
            line-height: 1.15;
            font-size: 4rem;
            color: white;
            text-align: center;
            margin-bottom: 1rem;
          }

          .description {
            line-height: 1.5;
            font-size: 1.5rem;
            color: rgba(255, 255, 255, 0.9);
            text-align: center;
            margin-bottom: 3rem;
          }

          .grid {
            display: flex;
            align-items: center;
            justify-content: center;
            flex-wrap: wrap;
            max-width: 1000px;
            gap: 2rem;
          }

          .card {
            margin: 1rem;
            padding: 2rem;
            text-align: left;
            color: inherit;
            text-decoration: none;
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 10px;
            transition: transform 0.2s, box-shadow 0.2s;
            background: white;
            min-width: 400px;
          }

          .card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
          }

          .card h2 {
            margin: 0 0 1rem 0;
            font-size: 2rem;
            color: #333;
          }

          .card p {
            margin: 0 0 1.5rem 0;
            font-size: 1rem;
            line-height: 1.5;
            color: #666;
          }

          .input-group {
            display: flex;
            flex-direction: column;
            gap: 1rem;
          }

          .input {
            padding: 0.75rem;
            font-size: 1rem;
            border: 1px solid #ddd;
            border-radius: 5px;
          }

          .button {
            padding: 1rem 2rem !important;
            font-size: 1.1rem !important;
            font-weight: 700 !important;
            font-family: inherit !important;
            background: #667eea !important;
            color: white !important;
            border: 2px solid #5568d3 !important;
            border-radius: 10px !important;
            cursor: pointer !important;
            text-align: center !important;
            text-decoration: none !important;
            transition: all 0.3s ease !important;
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4) !important;
            display: block !important;
            width: 100% !important;
            text-transform: uppercase !important;
            letter-spacing: 0.5px !important;
            appearance: none !important;
            -webkit-appearance: none !important;
            -moz-appearance: none !important;
          }

          .button:hover:not(.disabled) {
            background: #5568d3 !important;
            box-shadow: 0 4px 8px rgba(102, 126, 234, 0.4) !important;
            transform: translateY(-1px) !important;
          }

          .button:active:not(.disabled) {
            transform: translateY(0) !important;
            box-shadow: 0 2px 4px rgba(102, 126, 234, 0.3) !important;
          }

          .button.disabled {
            background: #ccc !important;
            color: #999 !important;
            cursor: not-allowed !important;
            box-shadow: none !important;
          }

          .button.disabled:hover {
            transform: none !important;
            background: #ccc !important;
          }

          a.button {
            padding: 0.875rem 1.75rem !important;
            font-size: 1rem !important;
            font-weight: 600 !important;
            background: #667eea !important;
            color: white !important;
            border: none !important;
            border-radius: 8px !important;
            cursor: pointer !important;
            text-align: center !important;
            text-decoration: none !important;
            transition: all 0.2s ease !important;
            box-shadow: 0 2px 4px rgba(102, 126, 234, 0.3) !important;
            display: block !important;
            width: 100% !important;
          }

          a.button:hover:not(.disabled) {
            background: #5568d3 !important;
            box-shadow: 0 4px 8px rgba(102, 126, 234, 0.4) !important;
            transform: translateY(-1px) !important;
          }

          a.button.disabled {
            background: #ccc !important;
            color: #999 !important;
            cursor: not-allowed !important;
            box-shadow: none !important;
          }

          .hint {
            margin-top: 0.5rem;
            font-size: 0.875rem;
            color: #999;
          }
        `}</style>
      </div>
    </>
  );
}
