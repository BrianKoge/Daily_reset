export default function WeeklyChart({ days }) {
  return (
    <div className="weekly-chart" role="img" aria-label="Habit completion over the last seven days">
      {days.map((day) => (
        <div className="chart-day" key={day.date} title={`${day.label}: ${day.percentage}% complete`}>
          <span className="chart-value">{day.percentage}%</span>
          <div className="bar-track"><div className={`chart-bar ${day.isToday ? 'today' : ''}`} style={{ height: `${Math.max(day.percentage, 3)}%` }} /></div>
          <span className="chart-label">{day.label}</span>
        </div>
      ))}
    </div>
  )
}

