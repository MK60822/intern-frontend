import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const Analytics = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get('/teacher/analytics');
      setAnalyticsData(res.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderSessionChart = () => {
    if (!analyticsData?.sessionData) return null;

    const maxAttendance = Math.max(...analyticsData.sessionData.map(s => s.attendance));
    
    return (
      <div className="card-pro p-4">
        <h5 className="fw-bold mb-4">Session Attendance Trends</h5>
        <div className="d-flex align-items-end gap-2" style={{height: '200px'}}>
          {analyticsData.sessionData.map((session, index) => {
            const height = (session.attendance / maxAttendance) * 150;
            return (
              <div key={index} className="d-flex flex-column align-items-center">
                <div 
                  className="bg-primary rounded-top"
                  style={{
                    width: '40px',
                    height: `${height}px`,
                    minHeight: '10px'
                  }}
                ></div>
                <small className="text-muted mt-2" style={{fontSize: '10px'}}>
                  {new Date(session.date).toLocaleDateString()}
                </small>
                <small className="fw-bold">{session.attendance}</small>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-vh-100 bg-app d-flex align-items-center justify-content-center">
        <div className="spinner-border text-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-vh-100 bg-app">
      <nav className="bg-white border-bottom px-4 py-3">
         <div className="d-flex align-items-center gap-3">
            <button onClick={() => navigate(-1)} className="btn btn-sm btn-light">← Back</button>
            <span className="fw-bold text-heading">Analytics Dashboard</span>
         </div>
      </nav>

      <div className="container py-4">
        <div className="row g-4">
          {/* Summary Cards */}
          <div className="col-md-3">
            <div className="card-pro p-4 text-center">
              <div className="h2 fw-bold text-primary mb-1">
                {analyticsData?.totalSessions || 0}
              </div>
              <div className="small text-muted">Total Sessions</div>
            </div>
          </div>
          
          <div className="col-md-3">
            <div className="card-pro p-4 text-center">
              <div className="h2 fw-bold text-success mb-1">
                {analyticsData?.totalStudents || 0}
              </div>
              <div className="small text-muted">Total Students</div>
            </div>
          </div>
          
          <div className="col-md-3">
            <div className="card-pro p-4 text-center">
              <div className="h2 fw-bold text-warning mb-1">
                {analyticsData?.avgAttendance || 0}%
              </div>
              <div className="small text-muted">Avg Attendance</div>
            </div>
          </div>
          
          <div className="col-md-3">
            <div className="card-pro p-4 text-center">
              <div className="h2 fw-bold text-info mb-1">
                {analyticsData?.activeClasses || 0}
              </div>
              <div className="small text-muted">Active Classes</div>
            </div>
          </div>

          {/* Session Chart */}
          <div className="col-12">
            {renderSessionChart()}
          </div>

          {/* Recent Sessions Table */}
          <div className="col-12">
            <div className="card-pro">
              <div className="p-4 border-bottom">
                <h5 className="fw-bold m-0">Recent Sessions</h5>
              </div>
              <div className="table-responsive">
                <table className="table table-hover mb-0">
                  <thead className="bg-subtle">
                    <tr>
                      <th className="ps-4 py-3">Date</th>
                      <th className="py-3">Class</th>
                      <th className="py-3">Subject</th>
                      <th className="py-3 text-center">Attendance</th>
                      <th className="pe-4 py-3 text-end">Rate</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analyticsData?.recentSessions?.map((session, index) => (
                      <tr key={index}>
                        <td className="ps-4">
                          {new Date(session.date).toLocaleDateString()}
                        </td>
                        <td>{session.className}</td>
                        <td>{session.subject}</td>
                        <td className="text-center">
                          <span className="fw-bold">{session.attendance}</span>
                          <span className="text-muted">/{session.totalStudents}</span>
                        </td>
                        <td className="pe-4 text-end">
                          <span className={`badge ${session.rate >= 75 ? 'bg-success' : 'bg-warning'}`}>
                            {session.rate}%
                          </span>
                        </td>
                      </tr>
                    )) || (
                      <tr>
                        <td colSpan="5" className="text-center py-4 text-muted">
                          No session data available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;