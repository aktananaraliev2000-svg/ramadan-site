import { MapPin, MoonStar, Sparkles, Sun } from "lucide-react";
import { HijriPrayerCalendar } from "../components/RamadanSections.jsx";

export default function CalendarTab({ Reveal, city, activeDay, calendar, selectedDay, setSelectedDay, cities, dayDua, subPage }) {
  return (
    <>
      <HijriPrayerCalendar city={city} activeDay={activeDay} />
      <section className="calendar-section" id="calendar">
        <div className="section-topline"><span className="eyebrow"><span>02</span> · ОРОЗО КАЛЕНДАРЫ</span><span className="calendar-year">РАМАЗАН · 1447 һ.</span></div>
        <Reveal className="calendar-heading">
          <div><h2>Отуз күн.<br /><em>Бир ниет.</em></h2></div>
          <div className="calendar-heading-aside">
            <p>Ар бир күндү аң-сезим менен тосуп, жүрөккө жакын дубаны тандаңыз.</p>
            <div className="city-caption"><MapPin size={14} /> {cities.find((item) => item.value === city)?.label} · Кыргызстан</div>
          </div>
        </Reveal>
        <Reveal className="calendar-board" delay={0.08}>
          <div className="calendar-board-head"><span>РАМАЗАН КҮНҮ</span><span>ТАНДАЛГАН КҮН</span></div>
          <div className="day-grid">
            {calendar.map((day) => (
              <button className={`day-tile${selectedDay === day.day ? " day-tile-active" : ""}`} key={day.day} type="button" onFocus={() => setSelectedDay(day.day)} onMouseEnter={() => setSelectedDay(day.day)} onClick={() => setSelectedDay(day.day)} aria-label={`${day.day}-күн, ооз бекитүү ${day.suhoor}, ооз ачуу ${day.iftar}`} aria-pressed={selectedDay === day.day}>
                <span className="tile-number">{String(day.day).padStart(2, "0")}</span>
                <span className="tile-date">{new Date(`${day.date}T12:00:00`).toLocaleDateString("ky-KG", { day: "numeric", month: "short" })}</span>
              </button>
            ))}
          </div>
          <div className="selected-day-panel" key={activeDay?.day}>
            <div className="selected-day-meta">
              <span className="selected-day-number">{String(activeDay?.day ?? 1).padStart(2, "0")}</span>
              <div><span className="detail-kicker">ТАНДАЛГАН КҮН</span><strong>{new Date(`${activeDay?.date}T12:00:00`).toLocaleDateString("ky-KG", { day: "numeric", month: "long" })}</strong></div>
            </div>
            <div className="selected-times">
              <div><span><MoonStar size={14} /> Ооз бекитүү</span><strong>{activeDay?.suhoor}</strong></div>
              <div><span><Sun size={14} /> Ооз ачуу</span><strong>{activeDay?.iftar}</strong></div>
            </div>
            <div className="selected-dua"><span className="detail-kicker">КҮНДҮН ДУАСЫ</span><p lang="ar" dir="rtl">{dayDua.arabic}</p><p>{dayDua.kyrgyz}</p></div>
          </div>
        </Reveal>
        <p className="schedule-disclaimer"><Sparkles size={14} /> Убакыттар болжолдуу үлгү катары берилди. Так маалыматты жергиликтүү муфтияттан текшериңиз.</p>
      </section>
    </>
  );
}