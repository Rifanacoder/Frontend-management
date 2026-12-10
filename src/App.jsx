
import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';
const API = 'https://student-management-system-g340.onrender.com/api/students';
function App() {
  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    age: '',
    course: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');

  const fetchStudents = async () => {
    try {
      const response = await axios.get(API);
      setStudents(response.data);
    } catch (error) {
      setMessage('Cannot connect to backend. Check your server.');
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const studentData = {
        ...form,
        age: Number(form.age)
      };

      if (editingId) {
        await axios.put(`${API}/update/${editingId}`, studentData);
        setMessage('Student updated successfully!');
      } else {
        await axios.post(`${API}/register`, studentData);
        setMessage('Student registered successfully!');
      }

      setForm({ name: '', email: '', age: '', course: '' });
      setEditingId(null);
      fetchStudents();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Operation failed!');
    }
  };

  const handleEdit = (student) => {
    setForm({
      name: student.name,
      email: student.email,
      age: student.age,
      course: student.course
    });
    setEditingId(student.id);
    setMessage('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this student?')) {
      return;
    }

    try {
      await axios.delete(`${API}/delete/${id}`);
      setMessage('Student deleted successfully!');
      fetchStudents();
    } catch (error) {
      setMessage('Unable to delete student.');
    }
  };

  const filteredStudents = students.filter((student) =>
    `${student.name} ${student.email} ${student.course}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="app">
      <header className="header">
        <h1>Student Management System</h1>
        <p>Manage your student records easily</p>
      </header>

      <main className="container">
        <section className="stats">
          <div className="stat-card">
            <h2>{students.length}</h2>
            <p>Total Students</p>
          </div>
          <div className="stat-card">
            <h2>{filteredStudents.length}</h2>
            <p>Displayed Students</p>
          </div>
        </section>

        <section className="form-card">
          <h2>{editingId ? 'Update Student' : 'Register New Student'}</h2>

          <form onSubmit={handleSubmit}>
            <input
              name="name"
              placeholder="Student Name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <input
              name="email"
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={handleChange}
              required
            />

            <input
              name="age"
              type="number"
              placeholder="Age"
              value={form.age}
              onChange={handleChange}
              min="1"
              required
            />

            <input
              name="course"
              placeholder="Course"
              value={form.course}
              onChange={handleChange}
              required
            />

            <button type="submit">
              {editingId ? 'Update Student' : 'Register Student'}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  setEditingId(null);
                  setForm({ name: '', email: '', age: '', course: '' });
                }}
              >
                Cancel
              </button>
            )}
          </form>

          {message && <p className="message">{message}</p>}
        </section>

        <section className="students-card">
          <h2>Student Details</h2>

          <input
            className="search"
            placeholder="Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="student-list">
            {filteredStudents.length === 0 ? (
              <p>No students found.</p>
            ) : (
              filteredStudents.map((student) => (
                <div className="student-item" key={student.id}>
                  <h3>{student.name}</h3>
                  <p><strong>ID:</strong> {student.id}</p>
                  <p><strong>Email:</strong> {student.email}</p>
                  <p><strong>Age:</strong> {student.age}</p>
                  <p><strong>Course:</strong> {student.course}</p>

                  <div className="actions">
                    <button onClick={() => handleEdit(student)}>
                      Edit
                    </button>
                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(student.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
