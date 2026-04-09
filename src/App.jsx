import { useEffect, useMemo, useState } from 'react'
import './App.css'

const WEEK_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const HOLIDAY_MARKERS = {
  '1-1': "New Year's Day",
  '2-14': "Valentine's Day",
  '8-15': 'Independence Day (IN)',
  '10-2': 'Gandhi Jayanti',
  '12-25': 'Christmas',
}

function toIsoDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function fromIsoDate(value) {
  if (!value) {
    return null
  }

  const [year, month, day] = value.split('-').map(Number)
  if (!year || !month || !day) {
    return null
  }

  return new Date(year, month - 1, day)
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function buildMonthGrid(viewMonth) {
  const first = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), 1)
  const start = new Date(first)
  start.setDate(first.getDate() - first.getDay())

  const days = []
  for (let i = 0; i < 42; i += 1) {
    const current = new Date(start)
    current.setDate(start.getDate() + i)
    days.push(current)
  }

  return days
}

function compareDateOnly(a, b) {
  const aValue = new Date(a.getFullYear(), a.getMonth(), a.getDate()).getTime()
  const bValue = new Date(b.getFullYear(), b.getMonth(), b.getDate()).getTime()
  return aValue - bValue
}

function formatRangeLabel(startDate, endDate) {
  if (!startDate) {
    return 'No date range selected'
  }

  const formatter = new Intl.DateTimeFormat('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })

  if (!endDate) {
    return `Start: ${formatter.format(startDate)} (pick an end date)`
  }

  return `${formatter.format(startDate)} to ${formatter.format(endDate)}`
}

function createRangeKey(startDate, endDate) {
  if (!startDate || !endDate) {
    return ''
  }

  return `${toIsoDate(startDate)}|${toIsoDate(endDate)}`
}

function loadInitialState() {
  const fallbackMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  const fallback = {
    viewMonth: fallbackMonth,
    selectedStart: null,
    selectedEnd: null,
    monthNotes: {},
    rangeNotes: {},
  }

  if (typeof window === 'undefined') {
    return fallback
  }

  const raw = localStorage.getItem('wall-calendar-state-v1')
  if (!raw) {
    return fallback
  }

  try {
    const parsed = JSON.parse(raw)
    const parsedMonth = fromIsoDate(parsed.viewMonthIso)

    return {
      viewMonth: parsedMonth
        ? new Date(parsedMonth.getFullYear(), parsedMonth.getMonth(), 1)
        : fallbackMonth,
      selectedStart: fromIsoDate(parsed.selectedStartIso),
      selectedEnd: fromIsoDate(parsed.selectedEndIso),
      monthNotes: parsed.monthNotes && typeof parsed.monthNotes === 'object' ? parsed.monthNotes : {},
      rangeNotes: parsed.rangeNotes && typeof parsed.rangeNotes === 'object' ? parsed.rangeNotes : {},
    }
  } catch {
    return fallback
  }
}

function App() {
  const [initialState] = useState(loadInitialState)
  const [viewMonth, setViewMonth] = useState(initialState.viewMonth)
  const [selectedStart, setSelectedStart] = useState(initialState.selectedStart)
  const [selectedEnd, setSelectedEnd] = useState(initialState.selectedEnd)
  const [monthNotes, setMonthNotes] = useState(initialState.monthNotes)
  const [rangeNotes, setRangeNotes] = useState(initialState.rangeNotes)

  useEffect(() => {
    const payload = {
      viewMonthIso: toIsoDate(viewMonth),
      selectedStartIso: selectedStart ? toIsoDate(selectedStart) : null,
      selectedEndIso: selectedEnd ? toIsoDate(selectedEnd) : null,
      monthNotes,
      rangeNotes,
    }

    localStorage.setItem('wall-calendar-state-v1', JSON.stringify(payload))
  }, [monthNotes, rangeNotes, selectedEnd, selectedStart, viewMonth])

  const gridDays = useMemo(() => buildMonthGrid(viewMonth), [viewMonth])
  const todayIso = toIsoDate(new Date())

  const currentMonthKey = monthKey(viewMonth)
  const rangeKey = createRangeKey(selectedStart, selectedEnd)

  const activeMonthNote = monthNotes[currentMonthKey] ?? ''
  const activeRangeNote = rangeNotes[rangeKey] ?? ''

  const heroImageUrl =
    'https://images.unsplash.com/photo-1511193311914-0346f16efe90?auto=format&fit=crop&w=1200&q=80'

  const seasonLabel = useMemo(() => {
    const month = viewMonth.getMonth()
    if (month >= 2 && month <= 4) {
      return 'Spring Mood'
    }
    if (month >= 5 && month <= 7) {
      return 'Summer Glow'
    }
    if (month >= 8 && month <= 10) {
      return 'Autumn Notes'
    }
    return 'Winter Calm'
  }, [viewMonth])

  const handleDaySelect = (date) => {
    if (!selectedStart || (selectedStart && selectedEnd)) {
      setSelectedStart(date)
      setSelectedEnd(null)
      return
    }

    if (compareDateOnly(date, selectedStart) < 0) {
      setSelectedEnd(selectedStart)
      setSelectedStart(date)
      return
    }

    setSelectedEnd(date)
  }

  const shiftMonth = (offset) => {
    setViewMonth((previous) => new Date(previous.getFullYear(), previous.getMonth() + offset, 1))
  }

  const clearRange = () => {
    setSelectedStart(null)
    setSelectedEnd(null)
  }

  const jumpToToday = () => {
    const today = new Date()
    setViewMonth(new Date(today.getFullYear(), today.getMonth(), 1))
  }

  return (
    <div className="calendar-page">
      <div className="page-glow" aria-hidden="true" />
      <main className="wall-calendar">
        <section className="calendar-panel" aria-label="Calendar">
          <div className="hero-block">
            <img src={heroImageUrl} alt="Desk with a paper calendar and coffee" className="hero-image" />
            <div className="hero-overlay">
              <p className="season-pill">{seasonLabel}</p>
              <h1>{MONTH_NAMES[viewMonth.getMonth()]}</h1>
              <p>{viewMonth.getFullYear()} planner</p>
            </div>
          </div>

          <div className="calendar-controls">
            <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month">
              Previous
            </button>
            <p className="month-label">
              {MONTH_NAMES[viewMonth.getMonth()]} {viewMonth.getFullYear()}
            </p>
            <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month">
              Next
            </button>
          </div>

          <div className="week-header" role="row">
            {WEEK_DAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>

          <div className="month-grid" role="grid" aria-label="Calendar day selector">
            {gridDays.map((day) => {
              const sameMonth = day.getMonth() === viewMonth.getMonth()
              const isToday = toIsoDate(day) === todayIso
              const isStart = Boolean(selectedStart && compareDateOnly(day, selectedStart) === 0)
              const isEnd = Boolean(selectedEnd && compareDateOnly(day, selectedEnd) === 0)
              const inRange =
                Boolean(selectedStart && selectedEnd) &&
                compareDateOnly(day, selectedStart) > 0 &&
                compareDateOnly(day, selectedEnd) < 0

              const holidayText = HOLIDAY_MARKERS[`${day.getMonth() + 1}-${day.getDate()}`]

              return (
                <button
                  type="button"
                  key={toIsoDate(day)}
                  className={[
                    'day-cell',
                    sameMonth ? '' : 'adjacent-month',
                    isToday ? 'today' : '',
                    isStart ? 'start' : '',
                    isEnd ? 'end' : '',
                    inRange ? 'in-range' : '',
                  ]
                    .filter(Boolean)
                    .join(' ')}
                  onClick={() => handleDaySelect(day)}
                  aria-label={`${day.toDateString()}${holidayText ? `, ${holidayText}` : ''}`}
                >
                  <span className="day-number">{day.getDate()}</span>
                  {holidayText ? <span className="holiday-dot" title={holidayText} /> : null}
                </button>
              )
            })}
          </div>
        </section>

        <aside className="notes-panel" aria-label="Notes panel">
          <section className="notes-card">
            <div className="card-heading">
              <h2>Selected Range</h2>
              <p>{formatRangeLabel(selectedStart, selectedEnd)}</p>
            </div>

            <div className="range-actions">
              <button type="button" onClick={jumpToToday}>
                Go to current month
              </button>
              <button type="button" onClick={clearRange}>
                Clear selection
              </button>
            </div>
          </section>

          <section className="notes-card">
            <div className="card-heading">
              <h2>Monthly Notes</h2>
              <p>Personal reminders for {MONTH_NAMES[viewMonth.getMonth()]}</p>
            </div>
            <textarea
              value={activeMonthNote}
              onChange={(event) => {
                const value = event.target.value
                setMonthNotes((previous) => ({
                  ...previous,
                  [currentMonthKey]: value,
                }))
              }}
              placeholder="Write your monthly goals, meetings, or highlights here..."
              rows={6}
            />
          </section>

          <section className="notes-card">
            <div className="card-heading">
              <h2>Range Notes</h2>
              <p>Add details tied to the currently selected date range.</p>
            </div>
            <textarea
              value={activeRangeNote}
              onChange={(event) => {
                if (!rangeKey) {
                  return
                }

                const value = event.target.value
                setRangeNotes((previous) => ({
                  ...previous,
                  [rangeKey]: value,
                }))
              }}
              placeholder={
                rangeKey
                  ? 'Plan tasks, trips, or event details for this selected range...'
                  : 'Select both start and end dates to activate range notes.'
              }
              rows={6}
              disabled={!rangeKey}
            />
          </section>
        </aside>
      </main>
    </div>
  )
}

export default App
