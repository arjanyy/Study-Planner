import { useEffect, useState } from 'react'
import { courses, MAX_ECTS } from './courses'
import CourseCard from './components/CourseCard'

const STORAGE_KEY = 'study-planner:selected'

// Bonus: rikthen planin nga localStorage, por vetëm nëse të dhënat janë të vlefshme
function loadSavedPlan() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!Array.isArray(saved)) return []

    const valid = saved.filter(
      (id, i) => saved.indexOf(id) === i && courses.some((c) => c.id === id)
    )
    const total = valid.reduce(
      (sum, id) => sum + courses.find((c) => c.id === id).ects,
      0
    )
    return total <= MAX_ECTS ? valid : []
  } catch {
    return []
  }
}

function App() {
  const [selectedIds, setSelectedIds] = useState(loadSavedPlan)
  const [query, setQuery] = useState('')

  // --- Vlera të llogaritura nga state-i (nuk ruhen veçmas) ---
  const selectedCourses = courses.filter((c) => selectedIds.includes(c.id))
  const totalEcts = selectedCourses.reduce((sum, c) => sum + c.ects, 0)
  const remainingEcts = MAX_ECTS - totalEcts

  const normalizedQuery = query.trim().toLowerCase()
  const visibleCourses = courses.filter(
    (c) =>
      c.title.toLowerCase().includes(normalizedQuery) ||
      c.id.toLowerCase().includes(normalizedQuery)
  )

  // A do ta kalonte limitin nëse e shtojmë këtë lëndë?
  const exceedsLimit = (course) => totalEcts + course.ects > MAX_ECTS

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(selectedIds))
    } catch {
      // nëse localStorage nuk punon, aplikacioni vazhdon pa ruajtje
    }
  }, [selectedIds])

  function handleToggle(id) {
    const course = courses.find((c) => c.id === id)
    if (!course) return

    setSelectedIds((prev) => {
      // Heqja lejohet gjithmonë
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id)
      }

      // Validimi edhe në logjikë, jo vetëm te butoni i çaktivizuar
      const prevTotal = courses
        .filter((c) => prev.includes(c.id))
        .reduce((sum, c) => sum + c.ects, 0)
      if (prevTotal + course.ects > MAX_ECTS) {
        return prev
      }

      return [...prev, id]
    })
  }

  function handleClearPlan() {
    setSelectedIds([])
  }

  return (
    <main className="app">
      <header className="app__header">
        <h1>Planifikuesi i studimeve</h1>
        <p className="app__lead">
          Zgjidh lëndët për semestrin. Mund të mbledhësh deri në {MAX_ECTS} ECTS.
        </p>
      </header>

      <section className="summary" aria-live="polite">
        <div className="summary__item">
          <span className="summary__value">{selectedCourses.length}</span>
          <span className="summary__label">lëndë të zgjedhura</span>
        </div>
        <div className="summary__item">
          <span className="summary__value">
            {totalEcts} / {MAX_ECTS}
          </span>
          <span className="summary__label">ECTS gjithsej</span>
        </div>
        <div className="summary__item">
          <span className="summary__value">{remainingEcts}</span>
          <span className="summary__label">ECTS të mbetura</span>
        </div>
        <button
          type="button"
          className="summary__clear"
          onClick={handleClearPlan}
          disabled={selectedIds.length === 0}
        >
          Fshi planin
        </button>
      </section>

      <div className="search">
        <label htmlFor="search-input">Kërko lëndë</label>
        <input
          id="search-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Shkruaj titullin ose kodin, p.sh. www"
        />
        {query !== '' && (
          <button
            type="button"
            className="search__clear"
            onClick={() => setQuery('')}
          >
            Pastro kërkimin
          </button>
        )}
      </div>

      {visibleCourses.length === 0 ? (
        <p className="empty">Nuk u gjet asnjë lëndë për “{query.trim()}”.</p>
      ) : (
        <ul className="course-list">
          {visibleCourses.map((course) => {
            const isSelected = selectedIds.includes(course.id)
            return (
              <CourseCard
                key={course.id}
                course={course}
                isSelected={isSelected}
                isBlocked={!isSelected && exceedsLimit(course)}
                onToggle={handleToggle}
              />
            )
          })}
        </ul>
      )}
    </main>
  )
}

export default App
