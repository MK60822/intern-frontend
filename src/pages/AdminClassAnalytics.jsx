import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';

const AdminClassAnalytics = () => {
  const { classId } = useParams();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, [classId]);

  const fetchAnalytics = async () => {
    try {
      const res = await api.get(`/admin/classes/${classId}/report`);
      setAnalytics(res.data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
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
          <button onClick={() => navigate('/admin/dashboard')} className="btn btn-sm btn-light">
            ← Back to Dashboard
          </button>
          <span className="fw-bold">Class Analytics: {analytics?.className}</span>
        </div>
      </nav>

      <div className="container py-4">
        {analytics && (
          <>
            {/* Summary Cards */}
            <div className="row g-4 mb-4">
              <div className="col-md-3">
                <div className="card text-center">
                  <div className="card-body">
                    <h3 className="text-primary">{analytics.totalSessions}</h3>
                    <p className="mb-0">Total Sessions</p>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card text-center">
                  <div className="card-body">
                    <h3 className="text-success">{analytics.students?.length || 0}</h3>
                    <p className="mb-0">Total Students</p>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card text-center">
                  <div className="card-body">
                    <h3 className="text-warning">
                      {analytics.students?.length > 0 
                        ? Math.round(analytics.students.reduce((sum, s) => sum + s.percentage, 0) / analytics.students.length)
                        : 0}%
                    </h3>
                    <p className="mb-0">Average Attendance</p>
                  </div>
                </div>
              </div>
              <div className="col-md-3">
                <div className="card text-center">
                  <div className="card-body">
                    <h3 className="text-info">{analytics.teacher?.name || 'Not Assigned'}</h3>
                    <p className="mb-0">Teacher</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Attendance Tracking Chart */}
            <div className="card mb-4">
              <div className="card-header">
                <h5 className="mb-0">Attendance Tracking Chart</h5>
              </div>
              <div className="card-body">
                <div className="d-flex align-items-end gap-2" style={{height: '200px', overflowX: 'auto'}}>
                  {analytics.students?.map((student, index) => {
                    const maxPercentage = Math.max(...(analytics.students?.map(s => s.percentage) || [100]));
                    const height = (student.percentage / maxPercentage) * 150;
                    return (
                      <div key={student._id} className="d-flex flex-column align-items-center" style={{minWidth: '80px'}}>
                        <div 
                          className={`rounded-top ${student.percentage >= 75 ? 'bg-success' : 'bg-danger'}`}
                          style={{
                            width: '60px',
                            height: `${height}px`,
                            minHeight: '10px'
                          }}
                        ></div>
                        <small className="text-muted mt-2 text-center" style={{fontSize: '10px'}}>
                          {student.name.split(' ')[0]}
                        </small>
                        <small className="fw-bold">{student.percentage}%</small>
                      </div>
                    );
                  }) || (
                    <div className="text-center w-100 py-4 text-muted">
                      No attendance data available
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Student Attendance Table */}
            <div className="card">
              <div className="card-header">
                <h5 className="mb-0">Detailed Attendance Report</h5>
              </div>
              <div className="card-body">
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Student Name</th>
                        <th>Roll Number</th>
                        <th>Sessions Attended</th>
                        <th>Attendance %</th>
                        <th>Progress Bar</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {analytics.students?.map(student => (
                        <tr key={student._id}>
                          <td>{student.name}</td>
                          <td>{student.rollNumber}</td>
                          <td>{student.attendedSessions}/{student.totalSessions}</td>
                          <td>
                            <span className="fw-bold">{student.percentage}%</span>
                          </td>
                          <td>
                            <div className="progress" style={{height: '20px'}}>
                              <div 
                                className={`progress-bar ${student.percentage >= 75 ? 'bg-success' : 'bg-danger'}`}
                                style={{width: `${student.percentage}%`}}
                              >
                                {student.percentage}%
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${student.percentage >= 75 ? 'bg-success' : 'bg-danger'}`}>
                              {student.percentage >= 75 ? 'Good' : 'At Risk'}
                            </span>
                          </td>
                        </tr>
                      )) || (
                        <tr>
                          <td colSpan="6" className="text-center">No students enrolled</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminClassAnalytics;