import { useState } from 'react';
import { useSubmissions } from '../context/SubmissionContext';

const AdminAssignments = () => {
  const { submissions = [], loading, gradeSubmission } = useSubmissions() || {};
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [grade, setGrade] = useState('');
  const [feedback, setFeedback] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const safeSubmissions = Array.isArray(submissions) ? submissions : [];

  const closeGrading = () => {
    setSelectedSubmission(null);
    setGrade('');
    setFeedback('');
    setError('');
  };

  const handleOpenGrading = (submission) => {
    setSelectedSubmission(submission);
    setGrade(submission?.grade || '');
    setFeedback(submission?.feedback || '');
    setError('');
  };

  const handleSaveGrade = async (event) => {
    event.preventDefault();
    if (!selectedSubmission) return;
    const trimmedGrade = grade.trim();
    const trimmedFeedback = feedback.trim();
    if (!trimmedGrade || !trimmedFeedback) {
      setError('Please provide both a grade and feedback before saving.');
      return;
    }

    setIsSaving(true);
    const result = await gradeSubmission(selectedSubmission._id, { grade: trimmedGrade, feedback: trimmedFeedback });
    setIsSaving(false);
    if (result.success) closeGrading();
    else setError(result.message || 'Failed to save grade. Please try again.');
  };

  if (loading) {
    return <div className="loading-state" role="status"><span className="spinner" aria-hidden="true" />Loading student submissions...</div>;
  }

  return (
    <main className="container container--xl page">
      <h1 className="page-title">Review Assignments</h1>
      <p className="page-subtitle">Evaluate student submissions and provide feedback.</p>
      <div className="table-wrap">
        <table className="data-table">
          <thead><tr><th>Student</th><th>Course</th><th>Assignment</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {safeSubmissions.length ? safeSubmissions.slice().reverse().map((submission) => (
              <tr key={submission._id}>
                <td><strong>{submission.student?.name || 'Unknown student'}</strong></td>
                <td>{submission.course?.title || 'Unassigned course'}</td>
                <td>
                  <strong>{submission.assignmentTitle || 'Untitled assignment'}</strong>
                  <div className="text-muted">Submitted: {submission.createdAt ? new Date(submission.createdAt).toLocaleDateString() : 'Date unavailable'}</div>
                </td>
                <td><span className={`badge ${submission.status === 'Graded' ? 'badge--green' : 'badge--amber'}`}>{submission.status || 'Pending'}</span></td>
                <td><button className="button button--small" type="button" onClick={() => handleOpenGrading(submission)}>{submission.status === 'Graded' ? 'Edit Grade' : 'Grade'}</button></td>
              </tr>
            )) : <tr><td colSpan={5} style={{ textAlign: 'center' }}>No submissions found.</td></tr>}
          </tbody>
        </table>
      </div>

      {selectedSubmission && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) closeGrading(); }}>
          <section className="modal" role="dialog" aria-modal="true" aria-labelledby="grading-title">
            <header className="modal__header">
              <h2 id="grading-title">Grade Submission</h2>
              <button className="button button--ghost" type="button" onClick={closeGrading} aria-label="Close grading dialog">Close</button>
            </header>
            <div className="card card__body" style={{ marginBlock: '1.25rem', whiteSpace: 'pre-wrap' }}>
              <strong className="text-muted">Student Submission</strong>
              <p>{selectedSubmission.content}</p>
            </div>
            <form className="form" onSubmit={handleSaveGrade}>
              <label className="field">
                <span>Grade / Score</span>
                <input className="input" placeholder="e.g., 95/100 or A" required value={grade} onChange={(event) => setGrade(event.target.value)} />
              </label>
              <label className="field">
                <span>Feedback</span>
                <textarea className="textarea" placeholder="Provide constructive feedback..." rows={4} required value={feedback} onChange={(event) => setFeedback(event.target.value)} />
              </label>
              {error && <p className="alert" role="alert">{error}</p>}
              <footer className="modal__footer">
                <button className="button button--ghost" type="button" onClick={closeGrading}>Cancel</button>
                <button className="button" type="submit" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Grade'}</button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </main>
  );
};

export default AdminAssignments;
