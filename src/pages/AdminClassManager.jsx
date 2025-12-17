import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const AdminClassManager = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // Data State
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  // Bulk Selection State
  const [selectedStudentIds, setSelectedStudentIds] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  // UI State
  const [newClass, setNewClass] = useState({ className: '', subject: '', teacherId: '' });
  const [selectedClass, setSelectedClass] = useState(null);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [classReport, setClassReport] = useState(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);

  useEffect(() => { fetchAllData(); }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [c, t, s] = await Promise.all([api.get('/classes'), api.get('/api/admin/teachers'), api.get('/api/admin/students')]);
      setClasses(c.data); setTeachers(t.data); setStudents(s.data);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleCreateClass = async (e) => {
    e.preventDefault();
    if (!newClass.className || !newClass.teacherId) return;
    try {
      const res = await api.post('/api/admin/classes', newClass);
      setClasses([res.data, ...classes]);
      setNewClass({ className: '', subject: '', teacherId: '' });
      alert('Class created successfully');
    } catch (e) { alert('Failed to create class'); }
  };

  // --- NEW BULK LOGIC ---
  
  // 1. Filter students who are NOT in the class + match search term
  const getAvailableStudents = () => {
    if (!selectedClass) return [];
    return students.filter(s => {
       const notInClass = !selectedClass.students?.some(en => en._id === s._id);
       const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             s.rollNumber.toLowerCase().includes(searchTerm.toLowerCase());
       return notInClass && matchesSearch;
    });
  };

  // 2. Toggle Selection
  const toggleSelection = (id) => {
    if (selectedStudentIds.includes(id)) {
      setSelectedStudentIds(selectedStudentIds.filter(sid => sid !== id));
    } else {
      setSelectedStudentIds([...selectedStudentIds, id]);
    }
  };

  // 3. Select All Visible
  const selectAll = () => {
    const available = getAvailableStudents().map(s => s._id);
    // If all are already selected, deselect all. Otherwise, select all.
    const allSelected = available.every(id => selectedStudentIds.includes(id));
    
    if (allSelected) {
      setSelectedStudentIds(selectedStudentIds.filter(id => !available.includes(id)));
    } else {
      // Merge unique IDs
      const newSet = new Set([...selectedStudentIds, ...available]);
      setSelectedStudentIds(Array.from(newSet));
    }
  };

  // 4. Submit Bulk
  const handleBulkAdd = async () => {
     if (selectedStudentIds.length === 0) return;
     setBulkLoading(true);
     try {
        const res = await api.put(`/api/admin/classes/${selectedClass._id}/bulk-enroll`, { 
            studentIds: selectedStudentIds 
        });
        
        // Update local state
        setClasses(classes.map(c => c._id === selectedClass._id ? res.data : c));
        setSelectedClass(res.data);
        setSelectedStudentIds([]); // Clear selection
        setSearchTerm("");
        alert(`Successfully added ${selectedStudentIds.length} students!`);
     } catch (e) { 
        alert('Error adding students'); 
     } finally {
        setBulkLoading(false);
     }
  };

  const handleViewReport = async (classId) => {
    setReportLoading(true);
    try {
      const res = await api.get(`/api/admin/classes/${classId}/report`);
      setClassReport(res.data);
      setShowReportModal(true);
    } catch (error) {
      alert('Failed to load class report');
    } finally {
      setReportLoading(false);
    }
  };

  const handleRemoveStudent = async (studentId) => {
    if(!window.confirm("Remove this student from class?")) return;
    try {
        const res = await api.put(`/api/admin/classes/${selectedClass._id}/student`, { studentId, action: 'remove' });
        setClasses(classes.map(c => c._id === selectedClass._id ? res.data : c));
        setSelectedClass(res.data);
    } catch (e) { alert('Error removing student'); }
  };

  if (loading) return <div className="min-vh-100 bg-app d-flex align-items-center justify-content-center"><div className="spinner-border text-primary"></div></div>;

  return (
    <div className="min-vh-100 bg-app">
      <nav className="bg-white border-bottom px-4 py-3 d-flex justify-content-between align-items-center">
         <div className="d-flex align-items-center gap-3">
            <button onClick={() => navigate('/admin/dashboard')} className="btn btn-sm btn-light">← Back</button>
            <span className="fw-bold text-heading">Class Manager</span>
         </div>
         <span className="text-muted small">{user?.name}</span>
      </nav>

      <div className="container py-5">
         <div className="row g-4">
            {/* Create Class Form */}
            <div className="col-lg-4">
               <div className="card-pro p-4 sticky-top" style={{top: '20px'}}>
                  <h5 className="fw-bold text-heading mb-3">Create New Class</h5>
                  <form onSubmit={handleCreateClass}>
                     <div className="mb-3">
                        <label className="small fw-bold text-muted mb-1">Class Name</label>
                        <input type="text" className="input-pro" placeholder="e.g. CS-101" value={newClass.className} onChange={e => setNewClass({...newClass, className: e.target.value})} required />
                     </div>
                     <div className="mb-3">
                        <label className="small fw-bold text-muted mb-1">Subject</label>
                        <input type="text" className="input-pro" placeholder="e.g. Algorithms" value={newClass.subject} onChange={e => setNewClass({...newClass, subject: e.target.value})} required />
                     </div>
                     <div className="mb-4">
                        <label className="small fw-bold text-muted mb-1">Assign Teacher</label>
                        <select className="input-pro form-select" value={newClass.teacherId} onChange={e => setNewClass({...newClass, teacherId: e.target.value})} required>
                           <option value="">-- Select Teacher --</option>
                           {teachers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
                        </select>
                     </div>
                     <button type="submit" className="btn-pro-primary w-100">Create Class</button>
                  </form>
               </div>
            </div>

            {/* Class List */}
            <div className="col-lg-8">
               <h5 className="fw-bold text-heading mb-3">All Classes ({classes.length})</h5>
               {classes.length === 0 ? <p className="text-muted">No classes found.</p> : (
                  <div className="d-flex flex-column gap-3">
                     {classes.map(cls => (
                        <div key={cls._id} className="card-pro p-4">
                           <div className="d-flex justify-content-between align-items-start mb-3">
                              <div>
                                 <h5 className="fw-bold text-heading m-0">{cls.className}</h5>
                                 <p className="text-muted small m-0">{cls.subject}</p>
                              </div>
                              <span className="badge-pro badge-warning text-dark bg-opacity-10">{cls.students?.length || 0} Students</span>
                           </div>
                           
                           <div className="d-flex justify-content-between align-items-center pt-3 border-top">
                              <div className="d-flex align-items-center gap-2">
                                 <div className="bg-light rounded-circle p-1" style={{width: '32px', height: '32px', textAlign:'center'}}>👨‍🏫</div>
                                 <span className="small fw-bold text-muted">{cls.teacher?.name || 'Unassigned'}</span>
                              </div>
                              <div className="d-flex gap-2">
                                <button onClick={() => { setSelectedClass(cls); setSelectedStudentIds([]); setShowStudentModal(true); }} className="btn btn-sm btn-pro-outline">
                                   Manage Students
                                </button>
                                <button
                                  onClick={() => handleViewReport(cls._id)}
                                  disabled={reportLoading}
                                  className="btn btn-sm btn-professional-secondary"
                                >
                                  {reportLoading ? 'Loading...' : 'View Report'}
                                </button>
                              </div>
                           </div>
                        </div>
                     ))}
                  </div>
               )}
            </div>
         </div>
      </div>

      {/* --- CLASS REPORT MODAL --- */}
      {showReportModal && classReport && (
        <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center" style={{zIndex: 1050}}>
          <div className="card-professional p-0 shadow-lg w-100" style={{maxWidth: '1000px', height: '80vh'}}>
            <div className="p-4 border-bottom d-flex justify-content-between align-items-center bg-subtle">
              <div>
                <h5 className="fw-bold m-0 text-heading">{classReport.className} - Attendance Report</h5>
                <small className="text-muted">Subject: {classReport.subject} | Teacher: {classReport.teacher?.name}</small>
              </div>
              <button onClick={() => setShowReportModal(false)} className="btn-close"></button>
            </div>

            <div className="flex-grow-1 overflow-auto p-4">
              <div className="row mb-4">
                <div className="col-md-3">
                  <div className="card-professional p-3 text-center">
                    <div className="display-6 fw-bold text-primary">{classReport.totalSessions}</div>
                    <div className="text-muted small">Total Sessions</div>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="card-professional p-3 text-center">
                    <div className="display-6 fw-bold text-success">{classReport.students.length}</div>
                    <div className="text-muted small">Total Students</div>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="card-professional p-3 text-center">
                    <div className="display-6 fw-bold text-info">
                      {classReport.students.length > 0 ? Math.round((classReport.students.reduce((sum, s) => sum + s.percentage, 0) / classReport.students.length)) : 0}%
                    </div>
                    <div className="text-muted small">Avg Attendance</div>
                  </div>
                </div>
                <div className="col-md-3">
                  <div className="card-professional p-3 text-center">
                    <div className="display-6 fw-bold text-warning">
                      {classReport.students.filter(s => s.percentage >= 75).length}
                    </div>
                    <div className="text-muted small">Good Attendance (≥75%)</div>
                  </div>
                </div>
              </div>

              <h6 className="fw-bold text-heading mb-3">Student Attendance Details</h6>
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead className="table-light">
                    <tr>
                      <th>Roll No</th>
                      <th>Name</th>
                      <th>Present</th>
                      <th>Total</th>
                      <th>Percentage</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classReport.students.map(student => (
                      <tr key={student._id}>
                        <td className="fw-bold">{student.rollNumber}</td>
                        <td>{student.name}</td>
                        <td>{student.attendedSessions}</td>
                        <td>{student.totalSessions}</td>
                        <td>
                          <span className={`badge ${student.percentage >= 75 ? 'bg-success' : student.percentage >= 50 ? 'bg-warning' : 'bg-danger'}`}>
                            {student.percentage}%
                          </span>
                        </td>
                        <td>
                          <small className={`text-${student.percentage >= 75 ? 'success' : student.percentage >= 50 ? 'warning' : 'danger'}`}>
                            {student.percentage >= 75 ? 'Good' : student.percentage >= 50 ? 'Average' : 'Poor'}
                          </small>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- BULK STUDENT MODAL --- */}
      {showStudentModal && selectedClass && (
         <div className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-flex align-items-center justify-content-center" style={{zIndex: 1050}}>
            <div className="card-pro p-0 shadow-lg w-100 d-flex flex-column" style={{maxWidth: '900px', height: '80vh'}}>
               
               {/* Modal Header */}
               <div className="p-4 border-bottom d-flex justify-content-between align-items-center bg-subtle">
                  <div>
                    <h5 className="fw-bold m-0 text-heading">{selectedClass.className}: Enrollment Manager</h5>
                    <small className="text-muted">Total Enrolled: {selectedClass.students?.length || 0}</small>
                  </div>
                    <button onClick={() => setShowStudentModal(false)} className="btn-close"></button>
               </div>
               
               {/* Modal Body: Split View */}
               <div className="flex-grow-1 d-flex overflow-hidden">
                  
                  {/* LEFT: Available Students (Bulk Select) */}
                  <div className="w-50 border-end p-4 d-flex flex-column bg-light">
                     <h6 className="fw-bold text-uppercase small text-muted mb-3">Add New Students</h6>
                     
                     <div className="d-flex gap-2 mb-3">
                        <input 
                           type="text" 
                           className="input-pro form-control-sm" 
                           placeholder="Search name or roll number..." 
                           value={searchTerm}
                           onChange={(e) => setSearchTerm(e.target.value)}
                        />
                     </div>

                     <div className="d-flex justify-content-between align-items-center mb-2">
                        <small className="text-muted">{getAvailableStudents().length} Available</small>
                        <button onClick={selectAll} className="btn btn-link btn-sm text-decoration-none p-0">Select All</button>
                     </div>

                     <div className="flex-grow-1 overflow-auto border rounded bg-white">
                        {getAvailableStudents().map(s => (
                           <div 
                              key={s._id} 
                              onClick={() => toggleSelection(s._id)}
                              className={`p-2 border-bottom d-flex align-items-center gap-3 cursor-pointer ${selectedStudentIds.includes(s._id) ? 'bg-primary bg-opacity-10' : 'hover-bg-light'}`}
                           >
                              <input 
                                 type="checkbox" 
                                 checked={selectedStudentIds.includes(s._id)} 
                                 readOnly 
                                 style={{width: '18px', height: '18px'}}
                              />
                              <div className="small line-height-sm">
                                 <div className="fw-bold text-dark">{s.name}</div>
                                 <div className="text-muted" style={{fontSize: '0.75rem'}}>{s.rollNumber}</div>
                              </div>
                           </div>
                        ))}
                        {getAvailableStudents().length === 0 && (
                           <div className="text-center p-4 text-muted small">No matching students found.</div>
                        )}
                     </div>

                     <button 
                        onClick={handleBulkAdd} 
                        disabled={selectedStudentIds.length === 0 || bulkLoading}
                        className="btn-pro-primary w-100 mt-3"
                     >
                        {bulkLoading ? 'Adding...' : `Enroll Selected (${selectedStudentIds.length})`}
                     </button>
                  </div>

                  {/* RIGHT: Enrolled Students (View/Remove) */}
                  <div className="w-50 p-4 d-flex flex-column">
                     <h6 className="fw-bold text-uppercase small text-muted mb-3">Current Class List</h6>
                     
                     <div className="flex-grow-1 overflow-auto border rounded bg-white">
                        {selectedClass.students?.map(s => (
                           <div key={s._id} className="p-2 border-bottom d-flex justify-content-between align-items-center">
                              <div className="d-flex align-items-center gap-3">
                                 <div className="bg-success text-white rounded-circle d-flex align-items-center justify-content-center" style={{width: '30px', height: '30px', fontSize: '0.8rem'}}>
                                    {s.name.charAt(0)}
                                 </div>
                                 <div className="small line-height-sm">
                                    <div className="fw-bold text-dark">{s.name}</div>
                                    <div className="text-muted" style={{fontSize: '0.75rem'}}>{s.rollNumber}</div>
                                 </div>
                              </div>
                              <button 
                                 onClick={() => handleRemoveStudent(s._id)} 
                                 className="btn btn-sm text-danger hover-bg-danger"
                                 title="Remove Student"
                              >
                                 ✕
                              </button>
                           </div>
                        ))}
                        {(!selectedClass.students || selectedClass.students.length === 0) && (
                           <div className="text-center p-4 text-muted small">Class is empty. Add students from the left.</div>
                        )}
                     </div>
                  </div>

               </div>
            </div>
         </div>
      )}
    </div>
  );
};
export default AdminClassManager;