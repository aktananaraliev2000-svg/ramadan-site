function DailySchedule({ lang, t, city, onCityChange, cities, entry }) {
  return (
    <section className="today-panel" aria-labelledby="today-heading">
      <div className="panel-heading">
        <div>
          <span className="section-kicker">
            {t.dayOfRamadan} {String(entry.day).padStart(2, "0")}
          </span>
          <h2 id="today-heading">{t.today}</h2>
        </div>
        <label className="city-picker">
          <span className="sr-only">{t.selectCity}</span>
          <select
            value={city}
            onChange={(event) => onCityChange(event.target.value)}
          >
            {cities.map((cityOption) => (
              <option value={cityOption.value} key={cityOption.value}>
                {cityOption.label}
              </option>
            ))}
          </select>
          <span className="select-chevron" aria-hidden="true">
            ⌄
          </span>
        </label>
      </div>
      <div className="today-date">
        <span className="calendar-icon" aria-hidden="true">
          ▦
        </span>
        <time dateTime={entry.date}>
          {new Date(`${entry.date}T12:00:00`).toLocaleDateString(
            lang === "ru" ? "ru-RU" : "ky-KG",
            { day: "numeric", month: "long", year: "numeric" },
          )}
        </time>
      </div>
      <div className="prayer-times">
        <div className="prayer-time suhoor-time">
          <span className="time-symbol" aria-hidden="true">
            ◒
          </span>
          <div>
            <span>{t.suhoor}</span>
            <strong>{entry.suhoor}</strong>
          </div>
        </div>
        <div className="prayer-divider" />
        <div className="prayer-time iftar-time">
          <span className="time-symbol" aria-hidden="true">
            ◉
          </span>
          <div>
            <span>{t.iftar}</span>
            <strong>{entry.iftar}</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DailySchedule;
