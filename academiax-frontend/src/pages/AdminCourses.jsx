import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useCourses } from '../context/CourseContext';
import { useAuth } from '../context/AuthContext';

const AdminCourses = () => {
  const { courses, loading, deleteCourse } = useCourses();
  const { user } = useAuth();
  const [error, setError] = useState('');
  const canManageCourses = user?.role === 'admin' || user?.role === 'faculty';

  const handleDelete = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      const result = await deleteCourse(id);
      if (!result.success) setError(result.message || 'Unable to delete this course.');
      else setError('');
    }
  };

  if (loading) {
    return <div className="loading-state" role="status"><span className="spinner" aria-hidden="true" />Loading courses...</div>;
  }

  return (
    <main className="container container--xl page">
      <div className="row row--between row--wrap" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Manage Courses</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>Create, edit, and remove courses from the catalog.</p>
        </div>
        {canManageCourses && <RouterLink className="button" to="/admin/courses/new">+ Add New Course</RouterLink>}
      </div>
      {error && <p className="alert" role="alert">{error}</p>}
      <div className="table-wrap surface-light">
        <table className="data-table">
          <thead><tr><th>Course Title</th><th>Category</th><th>Instructor</th><th>Status</th>{canManageCourses && <th>Actions</th>}</tr></thead>
          <tbody>
            {courses.length > 0 ? courses.map((course) => {
              const courseId = course._id || course.id;
              return (
                <tr key={courseId}>
                  <td><strong>{course.title || course.courseName || 'Untitled Course'}</strong></td>
                  <td>{course.category || 'General'}</td>
                  <td>{course.instructor || 'Not assigned'}</td>
                  <td><span className={`badge ${course.status === 'Active' ? 'badge--green' : ''}`}>{course.status || 'Active'}</span></td>
                  {canManageCourses && (
                    <td>
                      <div className="row row--wrap">
                        <RouterLink className="button button--blue button--small" to={`/admin/courses/${courseId}/edit`}>Edit</RouterLink>
                        <button className="button button--danger button--small" type="button" onClick={() => handleDelete(courseId, course.title || course.courseName)}>Delete</button>
                      </div>
                    </td>
                  )}
                </tr>
              );
            }) : (
              <tr><td colSpan={canManageCourses ? 5 : 4} style={{ textAlign: 'center' }}>No courses found in the database.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
};

export default AdminCourses;
