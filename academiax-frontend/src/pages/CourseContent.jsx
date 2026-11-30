import { useParams, Link as RouterLink } from 'react-router-dom';
import { useCourses } from '../context/CourseContext';
import { useEnrollments } from '../context/EnrollmentContext';

const CourseContent = () => {
  const { courseId } = useParams();
  const { courses = [], loading, error } = useCourses() || {};
  const { enrollments = [], loading: enrollmentsLoading } = useEnrollments() || {};

  if (loading || enrollmentsLoading) {
    return <div className="loading-state" role="status"><span className="spinner" aria-hidden="true" />Loading course content...</div>;
  }

  if (error) {
    return <main className="container page page--center"><p className="text-danger" role="alert">{error}</p></main>;
  }

  const course = courses.find((item) => String(item._id || item.id) === String(courseId));
  if (!course) {
    return (
      <main className="container container--md page page--center">
        <h1 className="page-title">Course Not Found</h1>
        <p className="page-subtitle">We couldn't find the learning content you requested.</p>
        <RouterLink className="button button--blue" to="/dashboard">Back to Dashboard</RouterLink>
      </main>
    );
  }

  const resolvedCourseId = course._id || course.id;
  const enrollment = enrollments.find((item) => String(item.course?._id || item.course?.id || item.course) === String(resolvedCourseId));
  if (!enrollment) {
    return (
      <main className="container container--md page page--center">
        <h1 className="page-title">Enrollment required</h1>
        <p className="page-subtitle">Enroll in this course before opening its learning roadmap.</p>
        <RouterLink className="button button--blue" to={`/courses/${resolvedCourseId}`}>View Course</RouterLink>
      </main>
    );
  }

  const progress = Math.min(Math.max(Number(enrollment.progress) || 0, 0), 100);
  const modules = Array.isArray(course.modules) ? course.modules : [];

  return (
    <main className="container container--xl page">
      <header className="row row--between row--start row--wrap" style={{ marginBottom: '2rem' }}>
        <div>
          <span className="badge badge--green">Active Enrollment</span>
          <h1 className="page-title" style={{ marginTop: '.8rem' }}>{course.title || course.courseName || 'Untitled Course'}</h1>
          <p className="text-muted">Instructor: {course.instructor || 'Instructor not assigned'}</p>
        </div>
        <RouterLink className="button button--outline" to={`/materials?course=${resolvedCourseId}`}>Course Materials</RouterLink>
      </header>
      <section className="card card__body" style={{ marginBottom: '2rem' }} aria-label="Course progress">
        <div className="row row--between">
          <strong>Course Progress</strong><strong>{progress}%</strong>
        </div>
        <div className="progress-track" style={{ marginTop: '.75rem' }}><span style={{ width: `${progress}%` }} /></div>
      </section>
      <hr className="divider" />
      <h2 style={{ marginBlock: '2rem 1rem' }}>Learning Roadmap</h2>
      <div className="stack">
        {modules.length > 0 ? modules.map((module, index) => {
          const moduleId = module.id || `m${index + 1}`;
          const moduleTitle = module.title || module;
          return (
            <article className="card card__body" key={moduleId}>
              <div className="row row--between row--wrap">
                <div>
                  <p className="text-muted"><strong>MODULE {index + 1}</strong>{module.duration && ` • ${module.duration}`}</p>
                  <h3>{moduleTitle}</h3>
                </div>
                <RouterLink className={`button ${index === 0 ? 'button--blue' : 'button--outline'}`} to={`/learning/${resolvedCourseId}/video/${moduleId}`}>
                  {index === 0 ? 'Resume' : 'Start'}
                </RouterLink>
              </div>
            </article>
          );
        }) : <div className="card card__body"><p className="text-muted">The instructor has not uploaded any modules yet.</p></div>}
      </div>
    </main>
  );
};

export default CourseContent;
