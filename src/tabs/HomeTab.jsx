import {
  ArrowDown,
  ChevronDown,
  MapPin,
  MoonStar,
} from "lucide-react";
import { motion } from "framer-motion";

export default function HomeTab({ Reveal, MoonScene, CountdownPanel, cities, city, setCity, calendar, navigateTo }) {
  return (
    <>
      <section className="hero-section" aria-labelledby="hero-title">
        <div className="hero-grid" />
        <MoonScene />
        <div className="hero-copy">
          <motion.div className="hero-overline" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.15 }}>
            <span className="overline-rule" />РУХАНИЙ ЖОЛ · 2026
          </motion.div>
          <h1 id="hero-title" className="text-2xl sm:text-4xl md:text-7xl" aria-label="Жүрөктөрдү нурга бөлөгөн ыйык ай">
            {["Жүрөктөрдү", "нурга бөлөгөн", "ыйык ай"].map((line, index) => (
              <motion.span className={index === 2 ? "hero-title-accent" : ""} key={line} initial={{ opacity: 0, y: 42, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.85, delay: 0.24 + index * 0.13, ease: [0.2, 0.75, 0.2, 1] }}>
                {line}
              </motion.span>
            ))}
          </h1>
          <motion.p className="hero-subtitle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.72 }}>
            Рамазан 2026 — руханий тазалануу жана береке мезгили
          </motion.p>
          <motion.a className="gold-button" href="#calendar" onClick={(event) => { event.preventDefault(); navigateTo("calendar"); }} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.9 }} onMouseMove={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            event.currentTarget.style.setProperty("--magnet-x", `${(event.clientX - bounds.left - bounds.width / 2) * 0.12}px`);
            event.currentTarget.style.setProperty("--magnet-y", `${(event.clientY - bounds.top - bounds.height / 2) * 0.18}px`);
          }} onMouseLeave={(event) => {
            event.currentTarget.style.setProperty("--magnet-x", "0px");
            event.currentTarget.style.setProperty("--magnet-y", "0px");
          }}>
            Орозо календарын көрүү <ArrowDown size={16} />
          </motion.a>
        </div>
        <div className="hero-index"><span>01</span> / 30 <i /></div>
        <div className="hero-note"><span className="live-indicator" /> БИШКЕК, КЫРГЫЗСТАН</div>
        <div className="hero-scroll" aria-hidden="true"><span /> ТӨМӨН ЖЫЛДЫРЫҢЫЗ</div>
      </section>

      <section className="ritual-section" id="countdown">
        <Reveal className="ritual-intro">
          <span className="eyebrow"><span>01</span> · БҮГҮНКҮ ЫРГАК</span>
          <h2>Күндүн <em>берекесине</em><br />жакындай бериңиз.</h2>
          <div className="city-select-wrap">
            <MapPin size={15} />
            <label className="sr-only" htmlFor="city">Шаарды тандоо</label>
            <select id="city" value={city} onChange={(event) => setCity(event.target.value)}>
              {cities.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
            <ChevronDown size={13} />
          </div>
        </Reveal>

        <CountdownPanel times={calendar[0] ?? { suhoor: "05:42", iftar: "18:26" }} cityLabel={cities.find((item) => item.value === city)?.label} />
      </section>

      <section className="closing-section" id="about">
        <div className="closing-mark"><MoonStar size={24} strokeWidth={1.2} /></div>
        <span>1447 һ. · РАМАЗАН АЙЫ</span>
        <p>Ар бир жүрөккө тынчтык,<br /><em>ар бир үйгө береке.</em></p>
      </section>
    </>
  );
}