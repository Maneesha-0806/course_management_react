import { Link, useSearchParams } from 'react-router-dom';

const ForgotPassword = () => {
  const [searchParams] = useSearchParams();
  const isAdmin = searchParams.get('role') === 'admin';
  const loginRoute = isAdmin ? '/admin/login' : '/login';

  return (
    <main className="container container--sm page">
      <section className="card card__body card__body--large page--center" style={isAdmin ? { borderTop: '4px solid #f87171' } : undefined}>
        {isAdmin && <span className="badge badge--red">Faculty Portal</span>}
        <h1 className="page-title" style={{ marginTop: '1rem' }}>Password Recovery</h1>
        <p className="alert" role="status">
          Self-service password recovery is not configured. No recovery email is sent and passwords cannot be changed from this page.
        </p>
        <p className="text-muted">Contact your system administrator to recover access.</p>
        <Link className="button button--full" to={loginRoute}>Back to Login</Link>
      </section>
    </main>
  );
};

export default ForgotPassword;
