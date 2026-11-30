import { useContext } from 'react';
import { useParams, Link as RouterLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useCourses } from '../context/CourseContext';
import { useEnrollments } from '../context/EnrollmentContext';

const Certificate = () => {
  const { courseId } = useParams();
  const { user } = useContext(AuthContext);
  const { courses, loading: coursesLoading } = useCourses();
  const { enrollments, loading: enrollmentsLoading } = useEnrollments();

  if (coursesLoading || enrollmentsLoading) {
    return <div className="loading-state" role="status"><span className="spinner" aria-hidden="true" />Verifying completion status...</div>;
  }

  const course = courses.find((item) => String(item._id || item.id) === String(courseId));
  const enrollment = enrollments.find((item) => String(item.course?._id || item.course?.id || item.course) === String(courseId));

  if (!course || !enrollment) {
    return (
      <main className="container container--md page page--center">
        <h1 className="page-title">Record Not Found</h1>
        <p className="page-subtitle">We couldn't find an enrollment record for this course.</p>
        <RouterLink className="button button--blue" to="/my-courses">Back to My Courses</RouterLink>
      </main>
    );
  }

  if (Number(enrollment.progress) < 100) {
    return (
      <main className="container container--md page page--center">
        <h1 className="page-title">Certificate Not Available</h1>
        <p className="page-subtitle">You must complete 100% of the course modules to earn your certificate.</p>
        <RouterLink className="button" to={`/learning/${course._id || course.id}`}>Continue Learning</RouterLink>
      </main>
    );
  }

  const completionDate = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <main className="container container--lg page">
      <div className="no-print">
        <RouterLink className="button button--ghost" to="/my-courses">&larr; Back to Dashboard</RouterLink>
        <button className="button" type="button" onClick={() => window.print()}>Download / Print PDF</button>
      </div>
      <section id="certificate-container" className="certificate">
        <p style={{ color: '#0f766e', fontSize: '1.5rem', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase' }}>AcademiaX</p>
        <h1 style={{ fontFamily: 'Georgia, serif', fontSize: 'clamp(2rem, 5vw, 3rem)' }}>Certificate of Completion</h1>
        <p style={{ fontSize: '1.25rem', fontStyle: 'italic' }}>This is to proudly certify that</p>
        <h2 style={{ color: '#2563eb', fontSize: 'clamp(1.7rem, 4vw, 2.5rem)', textDecoration: 'underline', overflowWrap: 'anywhere' }}>{user?.name || 'Student Name'}</h2>
        <p style={{ fontSize: '1.25rem', fontStyle: 'italic' }}>has successfully completed the course</p>
        <h2>{course.title || course.courseName}</h2>
        <p>Demonstrating proficiency in {course.category} by completing all required modules, assessments, and learning objectives.</p>
        <hr className="divider" />
        <div className="grid grid--two" style={{ marginTop: '2rem' }}>
          <div><strong>{completionDate}</strong><hr className="divider" /><span>Date Completed</span></div>
          <div><strong>{course.instructor}</strong><hr className="divider" /><span>Lead Instructor</span></div>
        </div>
      </section>
    </main>
  );
};

export default Certificate;
