import { useState } from 'react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import { useCourses } from '../context/CourseContext';
import { useEnrollments } from '../context/EnrollmentContext';

const VideoPlayer = () => {
  const { courseId, moduleId } = useParams();
  const navigate = useNavigate();
  const { courses, loading: coursesLoading } = useCourses();
  const { enrollments, loading: enrollmentsLoading, updateEnrollmentProgress } = useEnrollments();
  const [isCompleting, setIsCompleting] = useState(false);
  const [error, setError] = useState('');

  if (coursesLoading || enrollmentsLoading) {
    return <div className="loading-state" role="status"><span className="spinner" aria-hidden="true" />Loading module...</div>;
  }

  const course = courses.find((item) => String(item._id || item.id) === String(courseId));
  const enrollment = enrollments.find((item) => String(item.course?._id || item.course?.id || item.course) === String(courseId));
  if (!course || !enrollment) {
    return (
      <main className="container container--md page page--center">
        <h1 className="page-title">Access Denied</h1>
        <p className="page-subtitle">You must be enrolled in this course to view its content.</p>
        <RouterLink className="button button--blue" to="/courses">Browse Catalog</RouterLink>
      </main>
    );
  }

  const modules = Array.isArray(course.modules) ? course.modules : [];
  const moduleIndex = modules.findIndex((module, index) => (
    (typeof module === 'object' && module.id === moduleId) || `m${index + 1}` === moduleId
  ));
  if (moduleIndex < 0) {
    return (
      <main className="container container--md page page--center">
        <h1 className="page-title">Module Not Found</h1>
        <p className="page-subtitle">This course does not contain the requested module.</p>
        <RouterLink className="button button--blue" to={`/learning/${course._id || course.id}`}>Back to Roadmap</RouterLink>
      </main>
    );
  }

  const currentModule = modules[moduleIndex];
  const moduleTitle = currentModule?.title || currentModule || 'Video Lesson';

  const handleMarkComplete = async () => {
    setIsCompleting(true);
    setError('');
    const totalModules = modules.length || 1;
    const completedLessons = Math.min(Math.ceil((Number(enrollment.progress) / 100) * totalModules) + 1, totalModules);
    try {
      const progress = await updateEnrollmentProgress(courseId, completedLessons, totalModules);
      if (!progress) {
        setError('Unable to save your progress. Please try again.');
        return;
      }
      navigate(`/learning/${course._id || course.id}`);
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <main className="container container--lg page">
      <RouterLink className="button button--link" to={`/learning/${course._id || course.id}`}>&larr; Back to {course.title || course.courseName}</RouterLink>
      <article className="card" style={{ marginTop: '1.25rem' }}>
        <div className="video-frame" aria-label="Simulated video playback">
          <div><p style={{ fontSize: '3rem', margin: 0 }}>▶</p><h2>{moduleTitle}</h2><p className="text-muted">Simulated Video Playback</p></div>
        </div>
        <div className="card__body">
          <div className="row row--between row--wrap">
            <div>
              <p className="text-muted">Module {moduleIndex + 1}</p>
              <h1>{moduleTitle}</h1>
            </div>
            <button className="button button--large" type="button" onClick={handleMarkComplete} disabled={isCompleting}>{isCompleting ? 'Saving...' : 'Mark Module Complete'}</button>
          </div>
          {error && <p className="alert" role="alert">{error}</p>}
          <hr className="divider" style={{ marginBlock: '1.5rem' }} />
          <h2>Module Overview</h2>
          <p className="text-muted">
            In this lesson, we will cover the foundational concepts of {moduleTitle}. Make sure to take notes and follow along with the provided examples. Once you have finished, mark the module complete to update your course progress.
          </p>
        </div>
      </article>
    </main>
  );
};

export default VideoPlayer;
