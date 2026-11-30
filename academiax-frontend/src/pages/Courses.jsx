import { useCourses } from '../context/CourseContext';
import CourseCard from '../components/CourseCard';

function Courses() {
  const { courses, loading, error } = useCourses();

  if (loading) {
    return <div className="loading-state" role="status"><span className="spinner" aria-hidden="true" />Loading course catalog...</div>;
  }

  if (error) {
    return <main className="container page page--center"><p className="text-danger" role="alert">{error}</p></main>;
  }

  return (
    <main className="container container--xl page">
      <h1 className="page-title">Course Catalog</h1>
      <p className="page-subtitle">Discover and enroll in our latest courses.</p>
      {courses.length > 0 ? (
        <div className="grid grid--three">
          {courses.map((course) => (
            <CourseCard
              key={course._id || course.id}
              id={course._id || course.id}
              title={course.title || course.courseName}
              description={course.description || course.overview}
              category={course.category}
              imageUrl={course.image || course.imageUrl}
            />
          ))}
        </div>
      ) : (
        <div className="card card__body page--center surface-light">
          <p>No courses available at the moment.</p>
        </div>
      )}
    </main>
  );
}

export default Courses;
