import { useState, useEffect } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useCourses } from '../context/CourseContext';
import { useSubmissions } from '../context/SubmissionContext';
import apiClient from '../services/apiClient';

const AdminDashboard = () => {
  const { courses = [], loading: coursesLoading } = useCourses() || {};
  const { submissions = [], loading: submissionsLoading } = useSubmissions() || {};
  const [totalEnrollments, setTotalEnrollments] = useState(0);
  const [enrollmentsLoading, setEnrollmentsLoading] = useState(true);
  const [enrollmentsError, setEnrollmentsError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const fetchAllEnrollments = async () => {
      try {
        const response = await apiClient.get('/enrollments');
        if (isMounted) setTotalEnrollments((response.data.enrollments || []).length);
      } catch (error) {
        console.error('Failed to fetch global enrollments:', error);
        if (isMounted) setEnrollmentsError('Unable to load enrollment totals.');
      } finally {
        if (isMounted) setEnrollmentsLoading(false);
      }
    };
    fetchAllEnrollments();
    return () => { isMounted = false; };
  }, []);

  if (coursesLoading || submissionsLoading || enrollmentsLoading) {
    return <div className="loading-state" role="status"><span className="spinner" aria-hidden="true" />Loading dashboard metrics...</div>;
  }

  const safeCourses = Array.isArray(courses) ? courses : [];
  const safeSubmissions = Array.isArray(submissions) ? submissions : [];
  const pendingSubmissions = safeSubmissions.filter((submission) => submission?.status === 'Pending');

  return (
    <main className="container container--xl page">
      <header className="row row--between row--wrap" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="page-title">Faculty Dashboard</h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>Welcome back! Here is what's happening across your courses today.</p>
        </div>
        <RouterLink className="button" to="/admin/courses/new">+ Create Course</RouterLink>
      </header>
      {enrollmentsError && <p className="alert" role="alert">{enrollmentsError}</p>}
      <section className="grid grid--three" aria-label="Dashboard metrics">
        <article className="card card__body" style={{ borderTop: '4px solid #3b82f6' }}>
          <p className="text-muted">Total Courses</p><strong style={{ fontSize: '2.5rem' }}>{safeCourses.length}</strong>
        </article>
        <article className="card card__body" style={{ borderTop: '4px solid #2dd4bf' }}>
          <p className="text-muted">Active Enrollments</p><strong style={{ fontSize: '2.5rem' }}>{totalEnrollments}</strong>
        </article>
        <article className="card card__body" style={{ borderTop: `4px solid ${pendingSubmissions.length ? '#fbbf24' : '#4ade80'}` }}>
          <p className="text-muted">Pending Grading</p><strong style={{ fontSize: '2.5rem' }}>{pendingSubmissions.length}</strong>
        </article>
      </section>
      <section className="grid grid--main-aside" style={{ marginTop: '2.5rem' }}>
        <div>
          <h2>Needs Attention</h2>
          <div className="stack">
            {pendingSubmissions.length ? pendingSubmissions.slice(0, 5).reverse().map((submission) => (
              <article className="card card__body" key={submission._id || submission.id}>
                <div className="row row--between row--wrap">
                  <div>
                    <span className="badge badge--amber">Requires Grading</span>
                    <h3>{submission.assignmentTitle}</h3>
                    <p className="text-muted">Submitted by <strong>{submission.student}</strong> in {submission.course}</p>
                  </div>
                  <RouterLink className="button button--small" to="/admin/assignments">Review &amp; Grade</RouterLink>
                </div>
              </article>
            )) : (
              <div className="card card__body"><strong className="text-success">All caught up!</strong><p className="text-muted">There are no assignments waiting to be graded.</p></div>
            )}
          </div>
        </div>
        <aside>
          <h2>Quick Links</h2>
          <div className="card card__body stack">
            <RouterLink className="button button--ghost" to="/admin/courses">Manage Course Catalog</RouterLink>
            <hr className="divider" />
            <RouterLink className="button button--ghost" to="/admin/assignments">View All Submissions</RouterLink>
          </div>
        </aside>
      </section>
    </main>
  );
};

export default AdminDashboard;
