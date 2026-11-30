import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import apiClient from '../services/apiClient';
import { useCourses } from '../context/CourseContext';

const CourseRoster = () => {
  const { id } = useParams();
  const { courses = [] } = useCourses() || {};
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const safeCourses = Array.isArray(courses) ? courses : [];
  const course = safeCourses.find((item) => String(item._id || item.id) === String(id));
  const courseTitle = course?.title || course?.courseName || 'Course Details';

  useEffect(() => {
    let isMounted = true;
    const fetchRoster = async () => {
      try {
        setLoading(true);
        const [enrollmentsResponse, progressResponse] = await Promise.all([
          apiClient.get('/enrollments', { params: { courseId: id } }),
          apiClient.get('/progress', { params: { courseId: id } })
        ]);
        const progressByStudent = new Map((progressResponse.data.progress || []).map((item) => [
          String(item.student?._id || item.student),
          item.progressPercentage
        ]));
        const roster = (enrollmentsResponse.data.enrollments || []).map((enrollment) => {
          const student = enrollment.student;
          const progress = Number(progressByStudent.get(String(student?._id))) || 0;
          return {
            id: enrollment._id,
            name: student?.name || 'Student unavailable',
            email: student?.email || 'Email unavailable',
            date: enrollment.enrolledAt || enrollment.createdAt || null,
            progress: Math.min(Math.max(progress, 0), 100)
          };
        });
        if (isMounted) {
          setStudents(roster);
          setError('');
        }
      } catch (fetchError) {
        console.error('Failed to fetch roster:', fetchError);
        if (isMounted) {
          setStudents([]);
          setError('Unable to load this course roster.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchRoster();
    return () => { isMounted = false; };
  }, [id]);

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredStudents = students.filter((student) => (
    !normalizedSearch ||
    String(student.name || '').toLowerCase().includes(normalizedSearch) ||
    String(student.email || '').toLowerCase().includes(normalizedSearch)
  ));

  const handleDropStudent = async (studentId, studentName) => {
    if (!window.confirm(`Are you sure you want to remove ${studentName} from this course?`)) return;
    try {
      await apiClient.delete(`/enrollments/admin/${studentId}`);
      setStudents((previous) => previous.filter((student) => student.id !== studentId));
      setError('');
    } catch (deleteError) {
      console.error('Failed to remove student:', deleteError);
      setError(deleteError.response?.data?.message || 'Unable to remove this student.');
    }
  };

  return (
    <main className="container container--xl page">
      <header className="row row--between row--wrap" style={{ marginBottom: '2rem' }}>
        <div>
          <span className="badge badge--red">Faculty Portal</span>
          <h1 className="page-title" style={{ marginTop: '.7rem' }}>Student Roster</h1>
          <p className="text-muted">{courseTitle} ({String(id || 'unknown').toUpperCase()})</p>
        </div>
        <Link className="button button--outline" to="/admin/courses">Back to Catalog</Link>
      </header>
      <section className="card">
        <div className="row row--between row--wrap" style={{ padding: '1.25rem' }}>
          <input className="input" style={{ maxWidth: '32rem' }} aria-label="Search students" placeholder="Search students by name or email..." value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} />
          <strong>Total Enrolled: {students.length}</strong>
        </div>
        {error && <p className="alert" role="alert" style={{ marginInline: '1.25rem' }}>{error}</p>}
        {loading ? (
          <div className="loading-state" role="status"><span className="spinner" aria-hidden="true" />Loading roster...</div>
        ) : (
          <div className="table-wrap" style={{ border: 0, borderRadius: 0 }}>
            <table className="data-table">
              <thead><tr><th>Student Name</th><th>Email Address</th><th>Enrollment Date</th><th>Course Progress</th><th>Actions</th></tr></thead>
              <tbody>
                {filteredStudents.length ? filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td><strong>{student.name}</strong></td>
                    <td>{student.email}</td>
                    <td>{student.date ? new Date(student.date).toLocaleDateString() : 'Not available'}</td>
                    <td style={{ minWidth: 180 }}>
                      <div className="row row--between"><span>{student.progress}%</span>{student.progress === 100 && <span className="badge badge--green">Complete</span>}</div>
                      <div className="progress-track" style={{ marginTop: '.4rem' }}><span style={{ width: `${student.progress}%`, background: student.progress === 100 ? '#4ade80' : undefined }} /></div>
                    </td>
                    <td><button className="button button--danger button--small" type="button" onClick={() => handleDropStudent(student.id, student.name)} aria-label={`Drop ${student.name}`}>Drop Student</button></td>
                  </tr>
                )) : (
                  <tr><td colSpan={5} style={{ textAlign: 'center', paddingBlock: '3rem' }}>{searchTerm ? `No students found matching "${searchTerm}"` : 'No students are enrolled in this course yet.'}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
};

export default CourseRoster;
