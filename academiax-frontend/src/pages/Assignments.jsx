import { useState } from 'react';
import { useEnrollments } from '../context/EnrollmentContext';
import { useCourses } from '../context/CourseContext';
import { useSubmissions } from '../context/SubmissionContext';

const Assignments = () => {
  const { enrollments, loading: enrollmentsLoading } = useEnrollments();
  const { courses, loading: coursesLoading } = useCourses();
  const { submissions, loading: submissionsLoading, error: submissionsError, addSubmission } = useSubmissions();
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [assignmentTitle, setAssignmentTitle] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (enrollmentsLoading || coursesLoading || submissionsLoading) {
    return <div className="loading-state" role="status"><span className="spinner" aria-hidden="true" />Loading your assignments...</div>;
  }

  const enrolledCourses = enrollments
    .map((enrollment) => enrollment.course || courses.find(
      (course) => String(course._id || course.id) === String(enrollment.course)
    ))
    .filter(Boolean);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setSuccessMessage('');
    setIsSubmitting(true);
    const result = await addSubmission({ courseId: selectedCourseId, assignmentTitle, content });
    setIsSubmitting(false);

    if (result.success) {
      setSelectedCourseId('');
      setAssignmentTitle('');
      setContent('');
      setSuccessMessage('Assignment submitted successfully.');
    } else {
      setFormError(result.message || 'Unable to submit assignment.');
    }
  };

  return (
    <main className="container container--xl page">
      <h1 className="page-title">Assignments</h1>
      <p className="page-subtitle">Submit your coursework and view past grades.</p>
      {submissionsError && <p className="alert" role="alert">{submissionsError}</p>}
      <div className="grid grid--two">
        <section className="card card__body card--top-blue">
          <h2>Submit New Assignment</h2>
          {enrolledCourses.length === 0 ? (
            <p className="text-danger">You must be enrolled in a course to submit assignments.</p>
          ) : (
            <form className="form" onSubmit={handleSubmit}>
              <label className="field">
                <span>Select Course</span>
                <select className="select" required value={selectedCourseId} onChange={(event) => setSelectedCourseId(event.target.value)}>
                  <option value="">Choose a course</option>
                  {enrolledCourses.map((course) => (
                    <option key={course._id || course.id} value={course._id || course.id}>{course.title || course.courseName}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Assignment Title</span>
                <input className="input" required placeholder="e.g., Build a REST API" value={assignmentTitle} onChange={(event) => setAssignmentTitle(event.target.value)} />
              </label>
              <label className="field">
                <span>Submission Content or Link</span>
                <textarea className="textarea" required rows={5} placeholder="Paste your code, text, or a link to your repository..." value={content} onChange={(event) => setContent(event.target.value)} />
              </label>
              {formError && <p className="alert" role="alert">{formError}</p>}
              {successMessage && <p className="alert alert--success" role="status">{successMessage}</p>}
              <button className="button button--blue button--full" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Submitting...' : 'Submit Assignment'}</button>
            </form>
          )}
        </section>
        <section>
          <h2>Submission History</h2>
          <div className="stack">
            {submissions.length ? submissions.slice().reverse().map((submission) => (
              <article className="card card__body" key={submission._id}>
                <div className="row row--between row--wrap">
                  <span className={`badge ${submission.status === 'Graded' ? 'badge--green' : 'badge--amber'}`}>{submission.status}</span>
                  <span className="text-muted">{new Date(submission.createdAt).toLocaleDateString()}</span>
                </div>
                <h3>{submission.assignmentTitle}</h3>
                <p className="text-muted">{submission.course?.title || 'Course unavailable'}</p>
                {submission.status === 'Graded' && (
                  <div className="card card__body" style={{ background: '#0f172a' }}>
                    <strong>Grade: {submission.grade}</strong>
                    <p>Feedback: {submission.feedback}</p>
                  </div>
                )}
              </article>
            )) : <div className="card card__body"><p className="text-muted">You haven't submitted any assignments yet.</p></div>}
          </div>
        </section>
      </div>
    </main>
  );
};

export default Assignments;
