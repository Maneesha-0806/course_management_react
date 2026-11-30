import { Link } from 'react-router-dom';

const Home = () => (
  <main className="container container--xl page">
    <section className="hero">
      <h1>Welcome to AcademiaX</h1>
      <p className="page-subtitle" style={{ fontSize: '1.15rem', marginTop: '1rem' }}>
        Your course management and learning platform.
      </p>
      <div className="row row--wrap" style={{ justifyContent: 'center', marginTop: '2rem' }}>
        <Link className="button button--large" to="/courses">Browse Courses</Link>
        <Link className="button button--outline button--large" to="/register">Join Now</Link>
      </div>
    </section>
    <section className="feature-grid" aria-label="Platform features">
      <article>
        <h2>Learn Anywhere</h2>
        <p className="text-muted">Access your materials on any device.</p>
      </article>
      <article>
        <h2>Expert Faculty</h2>
        <p className="text-muted">Learn from the best in the industry.</p>
      </article>
      <article>
        <h2>Track Progress</h2>
        <p className="text-muted">Monitor your academic journey effortlessly.</p>
      </article>
    </section>
  </main>
);

export default Home;
