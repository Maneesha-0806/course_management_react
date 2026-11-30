import { useState } from 'react';
import { useParams, Link as RouterLink, useNavigate } from 'react-router-dom';
import { useCourses } from '../context/CourseContext';
import { useAuth } from '../context/AuthContext';
import apiClient from '../services/apiClient';

const CourseDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { courses = [], loading, error } = useCourses() || {};
  const { user } = useAuth();
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [enrollError, setEnrollError] = useState('');
  const safeCourses = Array.isArray(courses) ? courses : [];

  if (loading) {
    return <div className="loading-state" role="status"><span className="spinner" aria-hidden="true" />Loading course details...</div>;
  }

  if (error) {
    return <main className="container container--md page page--center"><p className="text-danger" role="alert">{error}</p></main>;
  }

  const course = safeCourses.find((item) => String(item._id || item.id) === String(id));
  if (!course) {
    return (
      <main className="container container--md page page--center">
        <h1 className="page-title">Course Not Found</h1>
        <p className="page-subtitle">The course you are looking for does not exist.</p>
        <RouterLink className="button button--blue" to="/courses">Back to Catalog</RouterLink>
      </main>
    );
  }

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'student') {
      setEnrollError('Only student accounts can enroll in courses.');
      return;
    }

    setIsEnrolling(true);
    setEnrollError('');
    try {
      const courseId = course._id || course.id;
      const response = await apiClient.post('/enrollments', { courseId });
      navigate(`/enrollment-success?id=${encodeURIComponent(courseId)}`, {
        state: { message: response.data.message }
      });
    } catch (requestError) {
      console.error('Enrollment failed:', requestError);
      setEnrollError(requestError.response?.data?.message || 'Unable to enroll in this course.');
    } finally {
      setIsEnrolling(false);
    }
  };

  const courseTitle = course.title || course.courseName || 'Untitled Course';
  const courseDescription = course.description || course.overview || 'No course description available yet.';
  const modules = Array.isArray(course.modules) ? course.modules : [];

  return (
    <main className="container container--lg page">
      <div className="grid grid--main-aside">
        <section>
          <span className="badge badge--purple">{course.category || 'General'}</span>
          <h1 className="page-title" style={{ marginTop: '1rem' }}>{courseTitle}</h1>
          <p style={{ color: '#cbd5e1', fontSize: '1.15rem', lineHeight: 1.7 }}>{courseDescription}</p>
          <hr className="divider" style={{ marginBlock: '2rem' }} />
          <h2>Course Modules</h2>
          {modules.length ? (
            <div className="stack">
              {modules.map((module, index) => (
                <article className="card card__body" key={module.id || `${course._id || course.id}-module-${index}`}>
                  <div className="row row--between row--wrap">
                    <strong>{module.title || module}</strong>
                    {module.duration && <span className="badge">{module.duration}</span>}
                  </div>
                </article>
              ))}
            </div>
          ) : <p className="text-muted">No modules listed for this course yet.</p>}
        </section>
        <aside className="card card__body card--top-blue" style={{ alignSelf: 'start' }}>
          <div className="stack">
            <div><p className="text-muted">Instructor</p><strong>{course.instructor || 'Not assigned'}</strong></div>
            <div><p className="text-muted">Status</p><span className={`badge ${course.status === 'Active' ? 'badge--green' : ''}`}>{course.status || 'Active'}</span></div>
            {course.totalEnrolled && <div><p className="text-muted">Enrolled Students</p><strong>{course.totalEnrolled}</strong></div>}
            {user?.role === 'student' && <button className="button button--blue button--large button--full" type="button" onClick={handleEnroll} disabled={isEnrolling}>{isEnrolling ? 'Enrolling...' : 'Enroll Now'}</button>}
            {!user && <RouterLink className="button button--blue button--large button--full" to="/login">Sign in to Enroll</RouterLink>}
            {enrollError && <p className="alert" role="alert">{enrollError}</p>}
          </div>
        </aside>
      </div>
    </main>
  );
};

export default CourseDetails;
