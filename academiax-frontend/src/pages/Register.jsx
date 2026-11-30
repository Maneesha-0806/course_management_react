import { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Register() {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', department: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    const result = await register(formData);
    setLoading(false);

    if (result.success) {
      setSuccess('Registration successful! You can now log in.');
      setTimeout(() => navigate('/login'), 2000);
    } else {
      setError(result.message);
    }
  };

  return (
    <main className="container container--sm page">
      <section className="card card__body card__body--large">
        <h1 className="page-title" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>Student Registration</h1>
        {error && <p className="alert" role="alert">{error}</p>}
        {success && <p className="alert alert--success" role="status">{success}</p>}
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Full Name</span>
            <input className="input" name="name" autoComplete="name" required value={formData.name} onChange={handleChange} placeholder="John Doe" />
          </label>
          <label className="field">
            <span>Email</span>
            <input className="input" name="email" type="email" autoComplete="email" required value={formData.email} onChange={handleChange} placeholder="student@example.com" />
          </label>
          <label className="field">
            <span>Password</span>
            <input className="input" name="password" type="password" autoComplete="new-password" minLength={12} maxLength={72} required value={formData.password} onChange={handleChange} placeholder="Min 12 characters" />
          </label>
          <label className="field">
            <span>Department</span>
            <input className="input" name="department" required value={formData.department} onChange={handleChange} placeholder="Computer Science" />
          </label>
          <button className="button button--blue button--full" type="submit" disabled={loading}>
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p style={{ textAlign: 'center', marginBottom: 0 }}>
          Already have an account? <RouterLink to="/login">Log In</RouterLink>
        </p>
      </section>
    </main>
  );
}

export default Register;
