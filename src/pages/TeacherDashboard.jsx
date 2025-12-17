import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';
import { io } from 'socket.io-client';

const TeacherDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState('');
  const [classReport, setClassReport] = useState(null);
  const [generatedCode, setGeneratedCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [liveAttendance, setLiveAttendance] = useState([]);
  const [socket, setSocket] = useState(null);

  useEffect(() => { fetchClasses(); }, []);
  useEffect(() => { if (selectedClassId) { handleFetchReport(); setGeneratedCode(''); } }, [selectedClassId]);

  // Socket.IO setup for real-time updates
  useEffect(() => {
    if (user) {
      const newSocket = io('http://localhost:5000', {
        auth: { token: localStorage.getItem('token') }
      });

      newSocket.on('attendance-marked', (data) => {
        setLiveAttendance(prev => [data, ...prev.slice(0, 9)]); // Keep last 10 updates
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    }
  }, [user]);

  const fetchClasses = async () => { try { const res = await api.get('/teacher/my-classes'); setClasses(res.data); } catch (e) { console.error(e); } };
  const handleGenerateCode = async () => {
    if (!selectedClassId) return;
    setLoading(true);
    try { 
      const res = await api.post('/teacher/generate-code', { classId: selectedClassId }); 
      setGeneratedCode(res.data.code);
      console.log('Session started successfully:', res.data);
    } 
    catch (e) { 
      console.error('Error generating code:', e.response?.data || e.message);
      alert('Error generating code: ' + (e.response?.data?.message || 'Server error'));
    } finally { 
      setLoading(false); 
    }
  };
  const handleFetchReport = async () => { try { const res = await api.get(`/teacher/class-report/${selectedClassId}`); setClassReport(res.data); } catch (e) { console.error(e); } };

  return (
    <div className="min-vh-100 bg-app">
      {/* Creative Navbar */}
      <nav className="nav-creative">
        <div className="container-fluid d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-3">
             <div className="d-flex align-items-center gap-3">
               <div className="bg-primary rounded-circle d-flex align-items-center justify-content-center pulse" style={{width: '36px', height: '36px', boxShadow: 'var(--shadow-glow)'}}>
                 <span className="text-white fw-bold" style={{fontSize: '1rem'}}>Q</span>
               </div>
               <div className="fw-bold fs-4" style={{background: 'var(--gradient-primary)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text'}}>QuickMark</div>
             </div>
             <span className="text-muted fw-normal" style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>/ Teacher Dashboard</span>
          </div>
          <div className="d-flex align-items-center gap-3">
             <div className="text-end d-none d-md-block">
                <div className="fw-bold" style={{color: 'var(--text-main)', fontSize: '0.9rem'}}>{user?.name}</div>
                <div className="text-muted" style={{fontSize: '0.75rem', color: 'var(--text-muted)'}}>Instructor</div>
             </div>
             <button onClick={() => { logout(); navigate('/'); }} className="btn-creative-secondary btn-sm">Sign Out</button>
          </div>
        </div>
      </nav>

      <div className="container py-5">
        <div className="row g-4">
          {/* Sidebar / Controls */}
          <div className="col-lg-3">
             <div className="card-professional p-4 mb-4 sticky-top fade-in-up" style={{top: '100px'}}>
                <h6 className="fw-semibold text-uppercase mb-4" style={{color: 'var(--text-accent)', fontSize: '0.8rem', letterSpacing: '0.1em'}}>Classroom Controls</h6>

                <div className="form-group-elite mb-4">
                  <label className="form-label-elite" style={{color: 'var(--text-secondary)'}}>Select Active Class</label>
                  <select className="input-professional form-select" value={selectedClassId} onChange={e => setSelectedClassId(e.target.value)}>
                    <option value="">-- Select Class --</option>
                    {classes.map(c => <option key={c._id} value={c._id}>{c.className}</option>)}
                  </select>
                </div>

                <button onClick={handleGenerateCode} disabled={!selectedClassId || loading} className="btn-professional-primary w-100 mb-4">
                   {loading ? (
                     <span className="d-flex align-items-center justify-content-center gap-3">
                       <div className="loading-professional"></div>
                       <span>Generating...</span>
                     </span>
                   ) : 'Start Live Session'}
                </button>
                <button onClick={() => navigate('/teacher/analytics')} className="btn-professional-secondary w-100">View Analytics</button>

                {generatedCode && (
                  <div className="mt-4 p-4 bg-dark text-white rounded-3 text-center shadow-lg-soft">
                     <div className="text-uppercase small opacity-50 mb-1">Session Code</div>
                     <div className="display-4 fw-bold text-mono letter-spacing-2">{generatedCode}</div>
                     <div className="mt-3">
                        <button onClick={() => navigate('/teacher/qr-session', { state: { code: generatedCode, ...classReport } })} className="btn btn-sm btn-light w-100 fw-bold">
                           Launch Projector View ↗
                        </button>
                     </div>
                  </div>
                )}
             </div>
          </div>

          {/* Main Data Area */}
          <div className="col-lg-9">
             {/* Live Attendance Updates */}
             {liveAttendance.length > 0 && (
               <div className="dashboard-card mb-4 slide-in-right">
                 <div className="p-4 border-bottom" style={{borderColor: 'var(--border-subtle)'}}>
                   <h6 className="fw-bold m-0 text-heading" style={{color: 'var(--primary)'}}>Live Attendance Updates</h6>
                 </div>
                 <div className="p-4">
                   {liveAttendance.slice(0, 5).map((update, index) => (
                     <div key={index} className="d-flex align-items-center justify-content-between py-3 border-bottom fade-in-up" style={{
                       borderColor: 'var(--border-subtle)',
                       animationDelay: `${index * 0.1}s`
                     }}>
                       <div>
                             <span className="fw-bold" style={{color: 'var(--text-main)'}}>{update.studentName}</span>
                         <span className="text-muted ms-2" style={{fontSize: '0.875rem'}}>({update.rollNumber})</span>
                       </div>
                       <div className="text-end">
                         <small className="text-muted" style={{fontSize: '0.75rem'}}>{new Date(update.timestamp).toLocaleTimeString()}</small>
                         <div className="badge-elite badge-success ms-2">Present</div>
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
             )}

             <div className="dashboard-card h-100 fade-in-up">
                <div className="p-4 border-bottom d-flex justify-content-between align-items-center" style={{borderColor: 'var(--border-subtle)'}}>
                   <h5 className="fw-bold m-0 text-heading" style={{color: 'var(--primary)'}}>Attendance Report</h5>
                   {classReport && <span className="badge-elite badge-info">{classReport.students.length} Students</span>}
                </div>
                
                <div className="p-0">
                  {!selectedClassId ? (
                    <div className="text-center py-5 text-muted">
                       <p className="mb-0">Select a class from the sidebar to view data.</p>
                    </div>
                  ) : !classReport ? (
                    <div className="text-center py-5"><div className="spinner-border text-primary"></div></div>
                  ) : (
                    <div className="table-responsive">
                       <table className="table table-hover mb-0 align-middle">
                          <thead className="bg-subtle text-muted small text-uppercase">
                             <tr>
                                <th className="ps-4 py-3 border-0">Student Name</th>
                                <th className="py-3 border-0">Contact</th>
                                <th className="py-3 border-0 text-center">Attendance %</th>
                                <th className="pe-4 py-3 border-0 text-end">Status</th>
                             </tr>
                          </thead>
                          <tbody>
                             {classReport.students.map(s => (
                                <tr key={s._id}>
                                   <td className="ps-4">
                                      <div className="fw-bold text-dark">{s.name}</div>
                                      <div className="small text-muted text-mono">{s.rollNumber}</div>
                                   </td>
                                   <td><div className="small text-muted">{s.email}</div></td>
                                   <td className="text-center">
                                      <span className="fw-bold">{s.percentage}%</span>
                                   </td>
                                   <td className="pe-4 text-end">
                                      {s.percentage >= 75 
                                        ? <span className="badge-pro badge-success">Good</span> 
                                        : <span className="badge-pro badge-danger">At Risk</span>
                                      }
                                   </td>
                                </tr>
                             ))}
                          </tbody>
                       </table>
                    </div>
                  )}
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default TeacherDashboard;