import { useSearchParams, Link } from 'react-router-dom';
import { useEnrollments } from '../context/EnrollmentContext';
import { useCourses } from '../context/CourseContext';

const courseMaterials = {
  fs202: { title: 'Full Stack Development', materials: ['React setup guide', 'REST API checklist', 'MongoDB schema worksheet'] },
  '6OqU1TM2-fw': { title: 'Data Structures', materials: ['Complexity reference sheet', 'Tree traversal exercises', 'Graph algorithms worksheet'] }
};

const CourseMaterials = () => {
  const [searchParams] = useSearchParams();
  const courseId = searchParams.get('course');
  const { enrollments, loading } = useEnrollments();
  const { courses = [], loading: coursesLoading } = useCourses() || {};
  const courseRecord = courses.find((item) => String(item._id || item.id) === String(courseId));
  const staticMaterials = courseMaterials[courseId];
  const course = staticMaterials || (courseRecord && {
    title: courseRecord.title || courseRecord.courseName,
    materials: ['Course overview', 'Learning roadmap', 'Practice exercises']
  });
  const isEnrolled = enrollments.some((enrollment) => (
    String(enrollment.course?._id || enrollment.course?.id || enrollment.course) === String(courseId)
  ));

  if (loading || coursesLoading) {
    return <div className="loading-state" role="status"><span className="spinner" aria-hidden="true" />Loading materials...</div>;
  }

  if (!course || !isEnrolled) {
    return (
      <main className="container container--md page page--center">
        <h1 className="page-title">{course ? 'Enrollment required' : 'Materials not found'}</h1>
        <p className="page-subtitle">Choose an enrolled course from your learning roadmap to view its materials.</p>
        <Link className="button" to="/my-courses">Back to My Courses</Link>
      </main>
    );
  }

  return (
    <main className="container container--lg page">
      <Link className="button button--link" to={`/learning/${courseId}`}>Back to Roadmap</Link>
      <h1 className="page-title" style={{ marginTop: '1.5rem' }}>{course.title} Materials</h1>
      <p className="page-subtitle">Reference files and worksheets for this course.</p>
      <ul className="card" style={{ listStyle: 'none', padding: 0 }}>
        {course.materials.map((material) => (
          <li className="row row--between row--wrap" key={material} style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>
            <span>{material}</span>
            <button className="button button--outline button--small" type="button" disabled title="Download links are not configured for this item">Download soon</button>
          </li>
        ))}
      </ul>
      <p className="text-muted">These entries are placeholders; downloadable files must be uploaded and linked before launch.</p>
    </main>
  );
};

export default CourseMaterials;
