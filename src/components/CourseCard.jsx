// Kartela e një lënde. Gjithçka vjen nga App përmes props.
function CourseCard({ course, isSelected, isBlocked, onToggle }) {
  const cardClass = [
    'course-card',
    isSelected ? 'course-card--selected' : '',
    isBlocked ? 'course-card--blocked' : '',
  ].join(' ').trim()

  return (
    <li className={cardClass}>
      <div className="course-card__top">
        <span className="course-card__code">{course.id}</span>
        <span className="course-card__ects">{course.ects} ECTS</span>
      </div>

      <h3 className="course-card__title">{course.title}</h3>

      <button
        type="button"
        className="course-card__btn"
        onClick={() => onToggle(course.id)}
        disabled={isBlocked}
        aria-pressed={isSelected}
      >
        {isSelected ? 'Hiq' : 'Shto'}
      </button>

      {isBlocked && (
        <p className="course-card__note">Tejkalon limitin prej 18 ECTS</p>
      )}
    </li>
  )
}

export default CourseCard
