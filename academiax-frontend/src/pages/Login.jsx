import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email, password, 'student');
    setLoading(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <main className="container container--sm page">
      <section className="card card__body card__body--large">
        <h1 className="page-title" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Student Login</h1>
        {error && <p className="alert" role="alert">{error}</p>}
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Email</span>
            <input className="input" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="student@example.com" />
          </label>
          <label className="field">
            <span>Password</span>
            <input className="input" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" />
          </label>
          <button className="button button--blue button--full" type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Log In'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginBottom: 0 }}>
          Need an account? <RouterLink to="/register">Register</RouterLink>
        </p>
      </section>
    </main>
  );
}

export default Login;
