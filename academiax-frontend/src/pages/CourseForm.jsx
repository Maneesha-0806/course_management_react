import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link as RouterLink } from 'react-router-dom';
import { useCourses } from '../context/CourseContext';

const CourseForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { courses, addCourse, updateCourse } = useCourses();
  const isEditMode = Boolean(id);
  const [formData, setFormData] = useState({ title: '', category: '', instructor: '', description: '', status: 'Active' });
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (isEditMode && courses.length > 0) {
      const courseToEdit = courses.find((course) => String(course._id || course.id) === String(id));
      if (courseToEdit) {
        // The edit record arrives asynchronously after the initial render.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setFormData({
          title: courseToEdit.title || courseToEdit.courseName || '',
          category: courseToEdit.category || '',
          instructor: courseToEdit.instructor || '',
          description: courseToEdit.description || '',
          status: courseToEdit.status || 'Active'
        });
      }
    }
  }, [id, courses, isEditMode]);

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaveError('');
    setIsSaving(true);
    const result = isEditMode ? await updateCourse(id, formData) : await addCourse(formData);
    setIsSaving(false);

    if (result?.success) navigate('/admin/courses');
    else setSaveError(result?.message || 'Failed to save course. Please check your inputs.');
  };

  return (
    <main className="container container--md page">
      <header className="row row--between row--wrap" style={{ marginBottom: '1.5rem' }}>
        <h1 className="page-title">{isEditMode ? 'Edit Course' : 'Create New Course'}</h1>
        <RouterLink className="button button--outline" to="/admin/courses">Cancel</RouterLink>
      </header>
      <section className="card card__body card--top-accent">
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Course Title</span>
            <input className="input" name="title" value={formData.title} onChange={handleChange} placeholder="e.g., React Fundamentals" required maxLength={120} />
          </label>
          <label className="field">
            <span>Category</span>
            <input className="input" name="category" value={formData.category} onChange={handleChange} placeholder="e.g., Web Development" required maxLength={80} />
          </label>
          <label className="field">
            <span>Instructor</span>
            <input className="input" name="instructor" value={formData.instructor} onChange={handleChange} placeholder="e.g., Dr. Smith" required maxLength={100} />
          </label>
          <label className="field">
            <span>Description</span>
            <textarea className="textarea" name="description" value={formData.description} onChange={handleChange} placeholder="Course overview..." rows={4} required maxLength={2000} />
          </label>
          <label className="field">
            <span>Status</span>
            <select className="select" name="status" value={formData.status} onChange={handleChange}>
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
            </select>
          </label>
          {saveError && <p className="alert" role="alert">{saveError}</p>}
          <button className="button button--full" type="submit" disabled={isSaving}>{isSaving ? 'Saving...' : isEditMode ? 'Update Course' : 'Publish Course'}</button>
        </form>
      </section>
    </main>
  );
};

export default CourseForm;
