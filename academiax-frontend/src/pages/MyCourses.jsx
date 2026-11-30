import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import apiClient from '../services/apiClient';

const MyCourses = () => {
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let isMounted = true;
    async function fetchMyCourses() {
      try {
        const response = await apiClient.get('/enrollments/my-courses');
        if (isMounted) setEnrollments(response.data.enrollments || []);
      } catch (requestError) {
        console.error('Failed to load enrolled courses:', requestError);
        if (isMounted) setError('Unable to load enrolled courses.');
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchMyCourses();
    return () => { isMounted = false; };
  }, []);

  const handleUnenroll = async (courseId) => {
    if (!window.confirm('Are you sure you want to unenroll from this course?')) return;
    try {
      await apiClient.delete(`/enrollments/${courseId}`);
      setEnrollments((previous) => previous.filter((enrollment) => (
        String(enrollment.course?._id || enrollment.course?.id || enrollment.course) !== String(courseId)
      )));
      setNotice('Successfully unenrolled from the course.');
      setError('');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to unenroll from this course.');
      setNotice('');
    }
  };

  if (loading) {
    return <div className="loading-state" role="status"><span className="spinner" aria-hidden="true" />Loading your learning profile...</div>;
  }

  if (error && enrollments.length === 0) {
    return <main className="container container--xl page page--center"><p className="text-danger" role="alert">{error}</p></main>;
  }

  return (
    <main className="container container--xl page">
      <h1 className="page-title">My Courses</h1>
      <p className="page-subtitle">Track your progress and continue learning.</p>
      {error && <p className="alert" role="alert">{error}</p>}
      {notice && <p className="alert alert--success" role="status">{notice}</p>}
      {enrollments.length ? (
        <div className="grid grid--three">
          {enrollments.map((enrollment) => {
            const course = enrollment.course;
            const courseId = course?._id || course?.id;
            const courseTitle = course?.title || course?.courseName || 'Course unavailable';
            return (
              <article className="card card__body card--top-accent" key={enrollment._id}>
                <div className="row row--between row--wrap">
                  <span className={`badge ${enrollment.status === 'completed' ? 'badge--green' : ''}`}>{enrollment.status || 'active'}</span>
                  <span className="text-muted">{enrollment.enrolledAt ? new Date(enrollment.enrolledAt).toLocaleDateString() : 'Recently enrolled'}</span>
                </div>
                <p className="text-muted">{course?.category || 'General'}</p>
                <h2>{courseTitle}</h2>
                <div className="stack">
                  <RouterLink className="button" aria-disabled={!courseId} to={courseId ? `/learning/${courseId}` : '/my-courses'}>Continue Learning</RouterLink>
                  <button className="button button--outline" type="button" disabled={!courseId} onClick={() => handleUnenroll(courseId)}>Unenroll</button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="card card__body page--center surface-light">
          <p className="text-muted">You haven't enrolled in any courses yet.</p>
          <RouterLink className="button button--blue" to="/courses">Browse Catalog</RouterLink>
        </div>
      )}
    </main>
  );
};

export default MyCourses;
