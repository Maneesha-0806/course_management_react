import { Link } from 'react-router-dom';

const NotFound = () => (
  <main className="container container--sm page page--center">
    <h1 className="page-title">Page not found</h1>
    <p className="page-subtitle">The page you requested does not exist.</p>
    <Link className="button" to="/">Return home</Link>
  </main>
);

export default NotFound;
