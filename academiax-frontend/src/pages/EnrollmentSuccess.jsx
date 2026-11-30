import { useSearchParams, Link } from 'react-router-dom';

const EnrollmentSuccess = () => {
  const [searchParams] = useSearchParams();
  const courseId = searchParams.get('id');

  return (
    <main className="container container--md page">
      <section className="card card__body card__body--large page--center">
        <p className="text-success" style={{ fontSize: '3rem', margin: 0 }} aria-label="Success">✓</p>
        <h1 className="page-title">Enrollment Successful!</h1>
        <p className="page-subtitle">You are now officially enrolled in the course. Your learning materials, roadmap, and assignments have been unlocked.</p>
        <div className="row row--wrap" style={{ justifyContent: 'center' }}>
          {courseId ? <Link className="button button--large" to={`/learning/${courseId}`}>Start Learning Now</Link> : <Link className="button button--large" to="/courses">Browse Courses</Link>}
          <Link className="button button--outline button--large" to="/my-courses">View My Courses</Link>
        </div>
      </section>
    </main>
  );
};

export default EnrollmentSuccess;
