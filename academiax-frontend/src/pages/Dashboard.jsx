import { useContext } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useCourses } from '../context/CourseContext';
import { useEnrollments } from '../context/EnrollmentContext';
import { useSubmissions } from '../context/SubmissionContext';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const { courses } = useCourses();
  const { enrollments } = useEnrollments();
  const { submissions = [], loading: submissionsLoading } = useSubmissions() || {};
  const completedCourses = enrollments.filter((enrollment) => enrollment.status === 'Completed').length;
  const pendingAssignments = submissions.filter((submission) => submission.status === 'Pending').length;
  const activeEnrollment = enrollments.find((enrollment) => enrollment.status !== 'Completed');
  const enrolledCourseId = activeEnrollment?.course?._id || activeEnrollment?.course?.id || activeEnrollment?.course || activeEnrollment?.courseId;
  const activeCourse = courses.find((course) => String(course._id || course.id) === String(enrolledCourseId));
  const activeProgress = Math.min(Math.max(Number(activeEnrollment?.progress) || 0, 0), 100);

  return (
    <main className="container container--xl page">
      <header style={{ marginBottom: '2.5rem' }}>
        <span className="badge">Student Dashboard</span>
        <h1 className="page-title" style={{ marginTop: '.75rem' }}>Welcome back, {user?.name || 'Student'}</h1>
        <p className="page-subtitle" style={{ marginBottom: 0 }}>Here is your learning overview for today.</p>
      </header>
      <section className="grid grid--three" aria-label="Learning metrics">
        <article className="card card__body" style={{ borderTop: '4px solid #60a5fa' }}>
          <p className="text-muted">Enrolled Courses</p><strong style={{ fontSize: '2.5rem' }}>{enrollments.length}</strong>
        </article>
        <article className="card card__body" style={{ borderTop: '4px solid #2dd4bf' }}>
          <p className="text-muted">Pending Assignments</p><strong style={{ fontSize: '2.5rem' }}>{submissionsLoading ? '…' : pendingAssignments}</strong>
        </article>
        <article className="card card__body" style={{ borderTop: '4px solid #4ade80' }}>
          <p className="text-muted">Certificates</p><strong style={{ fontSize: '2.5rem' }}>{completedCourses}</strong>
        </article>
      </section>
      <section className="grid grid--main-aside" style={{ marginTop: '2.5rem' }}>
        <div>
          <h2>Continue Learning</h2>
          <article className="card card__body">
            {activeEnrollment && activeCourse ? (
              <>
                <div className="row row--between row--wrap">
                  <div>
                    <span className="badge badge--purple">{activeCourse.category}</span>
                    <h2>{activeCourse.title || activeCourse.courseName}</h2>
                    <p className="text-muted">Continue where you left off.</p>
                  </div>
                  <span className="badge badge--green">{activeProgress}% Complete</span>
                </div>
                <div className="progress-track" style={{ marginBlock: '1.25rem' }}><span style={{ width: `${activeProgress}%` }} /></div>
                <RouterLink className="button button--blue" to={`/learning/${activeCourse._id || activeCourse.id}`}>Resume Learning</RouterLink>
              </>
            ) : (
              <div className="page--center">
                <p className="text-muted">You are not enrolled in an active course yet.</p>
                <RouterLink className="button button--blue" to="/courses">Browse Courses</RouterLink>
              </div>
            )}
          </article>
        </div>
        <aside>
          <h2>Quick Actions</h2>
          <div className="card card__body stack">
            <RouterLink className="button button--ghost" to="/assignments">Submit an assignment</RouterLink>
            <hr className="divider" />
            <RouterLink className="button button--ghost" to="/notifications">View notifications</RouterLink>
            <hr className="divider" />
            <RouterLink className="button button--ghost" to="/progress">Review learning progress</RouterLink>
          </div>
        </aside>
      </section>
    </main>
  );
};

export default Dashboard;
