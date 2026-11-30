import { Link as RouterLink } from 'react-router-dom';

const CourseCard = ({ id, title, description, category, imageUrl }) => (
  <article className="course-card">
    {imageUrl ? (
      <img className="course-card__image" src={imageUrl} alt={title} />
    ) : (
      <div className="course-card__fallback" aria-label={`${title} course image`}>{title}</div>
    )}
    <div className="course-card__body">
      <span className="badge badge--purple">{category || 'General'}</span>
      <h2>{title}</h2>
      <p>{description}</p>
      <RouterLink className="button button--blue button--small" to={`/courses/${id}`}>View Details</RouterLink>
    </div>
  </article>
);

export default CourseCard;
