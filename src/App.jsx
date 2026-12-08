import { useState } from 'react';
import Header from './components/Header.jsx';
import CountdownTimer from './components/CountdownTimer.jsx';
import DailySchedule from './components/DailySchedule.jsx';
import DuaCard from './components/DuaCard.jsx';
import Footer from './components/Footer.jsx';
import schedule from './data/schedule.js';
import duas from './data/duas.js';
import kg from './locales/kg.js';
import ru from './locales/ru.js';

const translations = { kg, ru };
const cities = [
  { value: 'Bishkek', label: 'Бишкек' },
  { value: 'Osh', label: 'Ош' },
];

function App() {
  const [lang, setLang] = useState(() => {
    const savedLang = window.localStorage.getItem('ramadan-lang');
    return savedLang === 'kg' || savedLang === 'ru' ? savedLang : 'ru';
  });
  const [city, setCity] = useState('Bishkek');
  const t = translations[lang];
  const entries = schedule[city];
  const todayEntry = entries.find((entry) => entry.date === new Date().toISOString().slice(0, 10)) ?? entries[0];

  function changeLanguage(nextLang) {
    window.localStorage.setItem('ramadan-lang', nextLang);
    setLang(nextLang);
  }

  return (
    <div className="app-shell" id="home">
      <div className="page-wrap">
        <Header lang={lang} onLangChange={changeLanguage} t={t} />
        <main>
          <section className="hero" aria-labelledby="hero-title">
            <div className="hero-copy">
              <div className="eyebrow"><span />{t.eyebrow}</div>
              <h1 id="hero-title">{t.heroTitle.split('\n').map((line, index) => <span key={line}>{index > 0 && <br />}{line}</span>)}</h1>
              <p>{t.heroBody}</p>
              <a className="hero-link" href="#schedule">{t.nav.schedule}<span aria-hidden="true">↘</span></a>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="moon-orbit"><div className="moon-shape" /></div>
              <span className="star star-one">✳</span>
              <span className="star star-two">✦</span>
              <span className="art-caption">1447 AH <i /> RAMADAN</span>
              <div className="art-line" />
            </div>
          </section>

          <section className="dashboard-grid" id="schedule">
            <DailySchedule lang={lang} t={t} city={city} onCityChange={setCity} cities={cities} entry={todayEntry} />
            <CountdownTimer lang={lang} t={t} times={todayEntry} />
          </section>

          <section className="schedule-section">
            <div className="section-heading">
              <div><span className="section-kicker">{city === 'Bishkek' ? 'БИШКЕК' : 'ОШ'} · РАМАДАН 1447</span><h2>{t.scheduleTitle}</h2></div>
              <p>{t.scheduleSubtitle}</p>
            </div>
            <div className="schedule-table-wrap">
              <table className="schedule-table">
                <thead><tr><th>{t.day}</th><th>{t.date}</th><th>{t.suhoor}</th><th>{t.iftar}</th></tr></thead>
                <tbody>{entries.map((entry) => (
                  <tr key={entry.day} className={entry.day === todayEntry.day ? 'current-row' : ''}>
                    <td><span className="day-badge">{String(entry.day).padStart(2, '0')}</span></td>
                    <td>{new Date(`${entry.date}T12:00:00`).toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'ky-KG', { day: 'numeric', month: 'long' })}</td>
                    <td className="table-time">{entry.suhoor}</td>
                    <td className="table-time">{entry.iftar}</td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
            <p className="demo-note"><span aria-hidden="true">i</span>{t.note}</p>
          </section>

          <section className="duas-section" id="duas">
            <div className="section-heading">
              <div><span className="section-kicker">НИЯТ · ДУА</span><h2>{t.duasTitle}</h2></div>
              <p>{t.duasSubtitle}</p>
            </div>
            <div className="duas-grid">
              {duas.map((dua, index) => (
                <DuaCard key={dua.id} dua={dua} title={dua.id === 'suhoor' ? t.niyyah : t.iftarDua} t={t} lang={lang} number={index + 1} />
              ))}
            </div>
          </section>

          <section className="closing-note" id="about">
            <span className="closing-moon" aria-hidden="true">☾</span>
            <p>{t.footerLine}</p>
            <span className="closing-rule" />
          </section>
        </main>
        <Footer t={t} />
      </div>
    </div>
  );
}

export default App;
