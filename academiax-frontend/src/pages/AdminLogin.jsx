import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setError('');
    const result = await login(email, password, 'admin');
    setIsLoading(false);

    if (result.success) {
      navigate('/admin/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <main className="container container--sm page">
      <section className="card card__body card__body--large" style={{ borderTop: '4px solid #f87171' }}>
        <h1 className="page-title" style={{ textAlign: 'center', color: '#fca5a5', marginBottom: '1.5rem' }}>Faculty / Admin Login</h1>
        {error && <p className="alert" role="alert">{error}</p>}
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Institutional Email</span>
            <input className="input" type="email" autoComplete="email" placeholder="faculty@academiax.edu" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          <label className="field">
            <span>Password</span>
            <input className="input" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          </label>
          <button className="button button--danger button--full" type="submit" disabled={isLoading}>
            {isLoading ? 'Authenticating...' : 'Secure Login'}
          </button>
        </form>
        <div className="stack stack--small" style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '.9rem' }}>
          <p>New Faculty? <Link to="/admin/register">Register with Invite Code</Link></p>
          <p>Forgot password? <Link to="/forgot-password?role=admin">Reset here</Link></p>
          <hr className="divider" />
          <p>Student? <Link to="/login">Go to Student Login</Link></p>
        </div>
      </section>
    </main>
  );
};

export default AdminLogin;
