import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const AdminRegister = () => {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');

  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validation check for institutional email requirement
    if (!email.trim().toLowerCase().endsWith('@academiax.edu')) {
      setError('Administrator registration requires a valid @academiax.edu email address.');
      return;
    }

    // Send facultyKey so the Express backend assigns role: "faculty"
    const result = await register({
      name,
      email,
      password,
      facultyKey: inviteCode
    });

    if (result.success) {
      navigate('/admin/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <main className="container container--md page">
      <section className="card card__body card__body--large" style={{ borderTop: '4px solid #f87171' }}>
        <h1 className="page-title" style={{ textAlign: 'center', color: '#fca5a5', marginBottom: '2rem' }}>
          Faculty Registration
        </h1>

        {error && (
          <p className="alert" role="alert">{error}</p>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form">
            <label className="field">
              <span>Full Name</span>
              <input className="input" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="field">
              <span>Institutional Email</span>
              <input className="input" type="email" autoComplete="email" placeholder="name@academiax.edu" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>
            <label className="field">
              <span>Invite Code</span>
              <input className="input" type="password" autoComplete="off" placeholder="Provided by department head" required value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} />
            </label>
            <label className="field">
              <span>Password</span>
              <input className="input" type="password" autoComplete="new-password" minLength={12} maxLength={72} required value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <button className="button button--danger button--full" type="submit">
              Register as Faculty
            </button>
          </div>
        </form>
        <p className="text-muted" style={{ textAlign: 'center', marginTop: '1.25rem', fontSize: '.9rem' }}>
          Already registered? <Link to="/admin/login">Login here</Link>
        </p>
      </section>
    </main>
  );
};

export default AdminRegister;