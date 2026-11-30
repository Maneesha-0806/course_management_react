import { Link, useSearchParams } from 'react-router-dom';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const isAdmin = searchParams.get('role') === 'admin';
  const loginRoute = isAdmin ? '/admin/login' : '/login';

  return (
    <main className="container container--sm page">
      <section className="card card__body card__body--large page--center" style={isAdmin ? { borderTop: '4px solid #f87171' } : undefined}>
        {isAdmin && <span className="badge badge--red">Faculty Portal</span>}
        <h1 className="page-title" style={{ marginTop: '1rem' }}>Reset Password</h1>
        <p className="alert" role="alert">
          This reset link is not valid. Password reset tokens and email delivery are not configured for this application.
        </p>
        <Link className="button button--full" to={loginRoute}>Back to Login</Link>
      </section>
    </main>
  );
};

export default ResetPassword;
