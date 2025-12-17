import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import api from '../services/api';

const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  
  const [newClass, setNewClass] = useState({ className: '', subject: '', teacherId: '' });
  const [newTeacher, setNewTeacher] = useState({ name: '', email: '', password: '' });
  const [addStudent, setAddStudent] = useState({ studentId: '', classId: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [c, t, s] = await Promise.all([
        api.get('/classes'),
        api.get('/admin/teachers'), 
        api.get('/admin/students')
      ]);
      setClasses(c.data);
      setTeachers(t.data);
      setStudents(s.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleCreateClass = async () => {
    if (!newClass.className || !newClass.subject) return;
    setLoading(true);
    try {
      await api.post('/admin/classes', newClass);
      setMessage('Class created successfully!');
      setNewClass({ className: '', subject: '', teacherId: '' });
      fetchData();
    } catch (error) {
      setMessage('Failed to create class');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeacher = async () => {
    if (!newTeacher.name || !newTeacher.email || !newTeacher.password) return;
    setLoading(true);
    try {
      await api.post('/admin/teachers', newTeacher);
      setMessage('Teacher created successfully!');
      setNewTeacher({ name: '', email: '', password: '' });
      fetchData();
    } catch (error) {
      setMessage('Failed to create teacher');
    } finally {
      setLoading(false);
    }
  };

  const handleAddStudentToClass = async () => {
    if (!addStudent.studentId || !addStudent.classId) return;
    setLoading(true);
    try {
      await api.put(`/admin/students/${addStudent.studentId}/change-class`, {
        newClassId: addStudent.classId,
        removeFromCurrent: false
      });
      setMessage('Student added to class successfully!');
      setAddStudent({ studentId: '', classId: '' });
      fetchData();
    } catch (error) {
      setMessage('Failed to add student to class');
    } finally {
      setLoading(false);
    }
  };

  const viewClassAnalytics = (classId) => {
    navigate(`/admin/class-analytics/${classId}`);
  };

  return (
    <div className="min-vh-100 bg-app">
      <nav className="bg-dark text-white px-4 py-3 d-flex justify-content-between align-items-center">
        <span className="fw-bold fs-5">Admin Dashboard</span>
        <button onClick={() => { logout(); navigate('/'); }} className="btn btn-sm btn-outline-light">
          Logout
        </button>
      </nav>

      <div className="container py-4">
        {message && (
          <div className={`alert ${message.includes('success') ? 'alert-success' : 'alert-danger'}`}>
            {message}
          </div>
        )}

        {/* Database Summary */}
        <div className="row g-4 mb-4">
          <div className="col-md-4">
            <div className="card text-center">
              <div className="card-body">
                <h3 className="text-primary">{classes.length}</h3>
                <p className="mb-0">Total Classes</p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card text-center">
              <div className="card-body">
                <h3 className="text-success">{teachers.length}</h3>
                <p className="mb-0">Total Teachers</p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card text-center">
              <div className="card-body">
                <h3 className="text-warning">{students.length}</h3>
                <p className="mb-0">Total Students</p>
              </div>
            </div>
          </div>
        </div>

        {/* Create New Class */}
        <div className="card mb-4">
          <div className="card-header">
            <h5 className="mb-0">Create New Class</h5>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Class Name (e.g., 10A)"
                  value={newClass.className}
                  onChange={(e) => setNewClass({...newClass, className: e.target.value})}
                />
              </div>
              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Subject (e.g., Mathematics)"
                  value={newClass.subject}
                  onChange={(e) => setNewClass({...newClass, subject: e.target.value})}
                />
              </div>
              <div className="col-md-4">
                <select
                  className="form-select"
                  value={newClass.teacherId}
                  onChange={(e) => setNewClass({...newClass, teacherId: e.target.value})}
                >
                  <option value="">Select Teacher (Optional)</option>
                  {teachers.map(teacher => (
                    <option key={teacher._id} value={teacher._id}>
                      {teacher.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12">
                <button
                  onClick={handleCreateClass}
                  disabled={loading}
                  className="btn btn-primary"
                >
                  {loading ? 'Creating...' : 'Create Class'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Create New Teacher */}
        <div className="card mb-4">
          <div className="card-header">
            <h5 className="mb-0">Create New Teacher</h5>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-4">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Teacher Name"
                  value={newTeacher.name}
                  onChange={(e) => setNewTeacher({...newTeacher, name: e.target.value})}
                />
              </div>
              <div className="col-md-4">
                <input
                  type="email"
                  className="form-control"
                  placeholder="Email"
                  value={newTeacher.email}
                  onChange={(e) => setNewTeacher({...newTeacher, email: e.target.value})}
                />
              </div>
              <div className="col-md-4">
                <input
                  type="password"
                  className="form-control"
                  placeholder="Password"
                  value={newTeacher.password}
                  onChange={(e) => setNewTeacher({...newTeacher, password: e.target.value})}
                />
              </div>
              <div className="col-12">
                <button
                  onClick={handleCreateTeacher}
                  disabled={loading}
                  className="btn btn-success"
                >
                  {loading ? 'Creating...' : 'Create Teacher'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Add Student to Class */}
        <div className="card mb-4">
          <div className="card-header">
            <h5 className="mb-0">Add Student to Class</h5>
          </div>
          <div className="card-body">
            <div className="row g-3">
              <div className="col-md-6">
                <select
                  className="form-select"
                  value={addStudent.studentId}
                  onChange={(e) => setAddStudent({...addStudent, studentId: e.target.value})}
                >
                  <option value="">Select Student</option>
                  {students.map(student => (
                    <option key={student._id} value={student._id}>
                      {student.name} ({student.rollNumber})
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <select
                  className="form-select"
                  value={addStudent.classId}
                  onChange={(e) => setAddStudent({...addStudent, classId: e.target.value})}
                >
                  <option value="">Select Class</option>
                  {classes.map(cls => (
                    <option key={cls._id} value={cls._id}>
                      {cls.className} - {cls.subject}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-12">
                <button
                  onClick={handleAddStudentToClass}
                  disabled={loading}
                  className="btn btn-warning"
                >
                  {loading ? 'Adding...' : 'Add Student to Class'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Class Analytics */}
        <div className="card">
          <div className="card-header">
            <h5 className="mb-0">Class Attendance Analytics</h5>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>Class Name</th>
                    <th>Subject</th>
                    <th>Teacher</th>
                    <th>Students</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {classes.map(cls => (
                    <tr key={cls._id}>
                      <td>{cls.className}</td>
                      <td>{cls.subject}</td>
                      <td>{cls.teacher?.name || 'Not Assigned'}</td>
                      <td>{cls.students?.length || 0}</td>
                      <td>
                        <button
                          onClick={() => viewClassAnalytics(cls._id)}
                          className="btn btn-sm btn-info"
                        >
                          View Analytics
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;