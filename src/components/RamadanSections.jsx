import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  Minus,
  MoonStar,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Sun,
} from "lucide-react";
import duas from "../data/duas.js";

function readSaved(key, fallback) {
  try {
    const saved = window.localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function useSavedState(key, fallback) {
  const [value, setValue] = useState(() => readSaved(key, fallback));
  const [available, setAvailable] = useState(true);

  function save(nextValue) {
    setValue(nextValue);
    try {
      window.localStorage.setItem(key, JSON.stringify(nextValue));
      setAvailable(true);
    } catch {
      setAvailable(false);
    }
  }

  return [value, save, available];
}

function SectionReveal({ children, className = "", delay = 0, id }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.section
      id={id}
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.section>
  );
}

function toLocalDate(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

function formatHijri(date, offset) {
  const adjusted = new Date(`${date}T12:00:00`);
  adjusted.setDate(adjusted.getDate() + offset);
  const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatToParts(adjusted);
  const values = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const months = {
    Muharram: "Мухаррам",
    Safar: "Сафар",
    "Rabiʻ I": "Рабиул-аввал",
    "Rabiʻ II": "Рабиул-ахир",
    "Jumada I": "Жумадал-ула",
    "Jumada II": "Жумадал-ахира",
    Rajab: "Ражаб",
    Shaʻban: "Шаабан",
    Ramadan: "Рамазан",
    Shawwal: "Шаввал",
    "Dhuʻl-Qiʻdah": "Зулкаада",
    "Dhuʻl-Hijjah": "Зулхижжа",
  };
  return `${values.day} ${months[values.month] ?? values.month} ${values.year}-хижрий жыл`;
}

const prayerNames = [
  { key: "Fajr", label: "Багымдат" },
  { key: "Dhuhr", label: "Бешим" },
  { key: "Asr", label: "Аср" },
  { key: "Maghrib", label: "Шам" },
  { key: "Isha", label: "Куптан" },
];
const prayerCache = new Map();

function usePrayerTimes(city, date) {
  const [result, setResult] = useState({ timings: null, status: "loading" });

  useEffect(() => {
    const cacheKey = `${city}-${date}`;
    const cached = prayerCache.get(cacheKey);
    if (cached) {
      setResult({ timings: cached, status: "ready" });
      return undefined;
    }

    const controller = new AbortController();
    const requestId = window.setTimeout(async () => {
      setResult({ timings: null, status: "loading" });
      const [year, month, day] = date.split("-");
      const endpoint = new URL(`https://api.aladhan.com/v1/timingsByCity/${day}-${month}-${year}`);
      endpoint.search = new URLSearchParams({
        city,
        country: "Kyrgyzstan",
        method: "3",
      }).toString();

      try {
        const response = await fetch(endpoint, { signal: controller.signal });
        if (!response.ok) throw new Error("Prayer times request failed");
        const payload = await response.json();
        if (payload.code !== 200 || !payload.data?.timings) throw new Error("Prayer times unavailable");
        const timings = Object.fromEntries(prayerNames.map(({ key }) => [key, payload.data.timings[key]?.split(" ")[0] ?? "--:--"]));
        prayerCache.set(cacheKey, timings);
        setResult({ timings, status: "ready" });
      } catch {
        if (!controller.signal.aborted) setResult({ timings: null, status: "error" });
      }
    }, 220);

    return () => {
      window.clearTimeout(requestId);
      controller.abort();
    };
  }, [city, date]);

  return result;
}

export function HijriPrayerCalendar({ city, activeDay }) {
  const [calendarMode, setCalendarMode] = useState("hijri");
  const [offset, setOffset] = useState(0);
  const date = activeDay?.date ?? toLocalDate(new Date());
  const cityLabel = city === "Bishkek" ? "Бишкек" : "Ош";
  const prayerResult = usePrayerTimes(city, date);
  const prayerFallbacks = { Fajr: activeDay?.suhoor, Maghrib: activeDay?.iftar };

  return (
    <SectionReveal className="hijri-section" id="hijri-calendar">
      <div className="hijri-heading">
        <div>
          <span className="eyebrow"><span>01</span> · НАМАЗ ЖАНА КАЛЕНДАРЬ</span>
          <h2>Убакытты <em>тактаңыз.</em></h2>
        </div>
        <div className="calendar-mode" role="group" aria-label="Календарь түрү">
          <button type="button" className={calendarMode === "hijri" ? "mode-active" : ""} onClick={() => setCalendarMode("hijri")}>Хижра</button>
          <button type="button" className={calendarMode === "gregorian" ? "mode-active" : ""} onClick={() => setCalendarMode("gregorian")}>Милади</button>
        </div>
      </div>
      <div className="hijri-layout">
        <div className="hijri-date-panel">
          <div className="date-panel-top"><CalendarDays size={16} /><span>{calendarMode === "hijri" ? "ИСЛАМ КАЛЕНДАРЫ" : "ГРИГОРИЙ КАЛЕНДАРЫ"}</span></div>
          <div className="hijri-date-value">
            {calendarMode === "hijri"
              ? formatHijri(date, offset)
              : new Date(`${date}T12:00:00`).toLocaleDateString("ky-KG", { day: "numeric", month: "long", year: "numeric" })}
          </div>
          <div className="date-adjuster">
            <span>Күндү тууралоо</span>
            <div>
              <button type="button" aria-label="Бир күн артка жылдыруу" onClick={() => setOffset((value) => Math.max(-2, value - 1))}><Minus size={13} /></button>
              <strong>{offset > 0 ? `+${offset}` : offset} күн</strong>
              <button type="button" aria-label="Бир күн алдыга жылдыруу" onClick={() => setOffset((value) => Math.min(2, value + 1))}><Plus size={13} /></button>
            </div>
          </div>
          <p className="hijri-note"><CircleHelp size={13} /> Хижрий күн айдын көрүнүшүнө жана жергиликтүү чечимге жараша айырмаланышы мүмкүн.</p>
        </div>
        <div className="prayer-times-panel">
          <div className="prayer-panel-head"><div><span className="detail-kicker">БЕШ УБАК НАМАЗ</span><strong><Sun size={15} /> {cityLabel}</strong></div><span className="prayer-zone">UTC+6</span></div>
          <div className="prayer-time-list">
            {prayerNames.map((prayer) => (
              <div className="prayer-time-row" key={prayer.key}>
                <span>{prayer.label}</span>
                <strong>{prayerResult.timings?.[prayer.key] ?? prayerFallbacks[prayer.key] ?? "--:--"}</strong>
              </div>
            ))}
          </div>
          <p className="prayer-data-note">
            {prayerResult.status === "error"
              ? "Онлайн жадыбал жүктөлгөн жок. Так убакытты жергиликтүү муфтияттан текшериңиз."
              : "Мусулман дүйнөлүк лигасынын эсептөө усулу · жергиликтүү муфтияттын жадыбалы артыкчылыктуу."}
          </p>
        </div>
      </div>
    </SectionReveal>
  );
}

export function TarawihTasbih() {
  const [nights, saveNights, nightsSaved] = useSavedState("nur-tarawih-nights-v1", Array(30).fill(false));
  const [dhikr, setDhikr] = useState("Субханаллах");
  const [counts, saveCounts, countsSaved] = useSavedState("nur-tasbih-counts-v1", {});
  const dhikrList = ["Субханаллах", "Алхамдулиллах", "Аллаху акбар", "Астагфируллах", "Ла илаха иллаллах"];
  const count = counts[dhikr] ?? 0;
  const nightCount = nights.filter(Boolean).length;

  function increment() {
    const nextCounts = { ...counts, [dhikr]: count + 1 };
    saveCounts(nextCounts);
    if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(12);
  }

  return (
    <SectionReveal className="practice-section" id="tarawih">
      <div className="section-topline"><span className="eyebrow"><span>03</span> · ТҮНКҮ ИБАДАТ</span><span className="calendar-year">30 ТҮН · ТАРАВИХ · ЗИКР</span></div>
      <div className="practice-heading">
        <div><h2>Тынчтыкка<br /><em>жакын түндөр.</em></h2></div>
        <p>Таравих — Рамазан түндөрүндө куптан намазынан кийин окулуучу кошумча намаз. Аны жамаат менен же өз алдынча окуса болот.</p>
      </div>
      <div className="practice-layout">
        <div className="tarawih-card">
          <div className="practice-card-head"><span><MoonStar size={16} /> ТАРАВИХ НАМАЗЫ</span><strong>{nightCount}<i> / 30</i></strong></div>
          <p className="practice-card-copy">Окуган түндөрүңүздү белгилеп, ай боюгу руханий жолуңузду байкаңыз.</p>
          <div className="night-grid" aria-label="Таравихтин 30 түнү">
            {nights.map((done, index) => (
              <button
                type="button"
                className={`night-cell${done ? " night-done" : ""}`}
                key={index}
                aria-label={`${index + 1}-түн${done ? ", белгиленди" : ", белгилене элек"}`}
                aria-pressed={done}
                onClick={() => saveNights(nights.map((value, nightIndex) => nightIndex === index ? !value : value))}
              >
                {done ? <Check size={14} /> : String(index + 1).padStart(2, "0")}
              </button>
            ))}
          </div>
          <div className="practice-progress"><span style={{ width: `${(nightCount / 30) * 100}%` }} /></div>
          {!nightsSaved && <p className="storage-note">Сактоо жеткиликсиз: браузердин уруксаттарын текшериңиз.</p>}
        </div>

        <div className="tasbih-card">
          <div className="practice-card-head"><span><Sparkles size={16} /> ЗИКР ЭСЕПТЕГИЧ</span><span className="tasbih-saved">{countsSaved ? "САКТАЛДЫ" : "УБАКТЫЛУУ"}</span></div>
          <label className="detail-kicker" htmlFor="dhikr-select">ЗИКРДИ ТАНДАҢЫЗ</label>
          <div className="dhikr-select-wrap"><select id="dhikr-select" value={dhikr} onChange={(event) => setDhikr(event.target.value)}>{dhikrList.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></div>
          <button type="button" className="tasbih-counter" onClick={increment} aria-label={`${dhikr}, эсептегичти көбөйтүү. Учурда ${count}`}>
            <span className="tasbih-ring"><span className="tasbih-count" key={`${dhikr}-${count}`}>{count}</span><span className="tasbih-target">/ 33</span></span>
            <span className="tasbih-instruction">БАСЫП ЗИКР АЙТЫҢЫЗ</span>
          </button>
          <div className="tasbih-controls">
            <span>Ар бир басууда +1</span>
            <button type="button" onClick={() => saveCounts({ ...counts, [dhikr]: 0 })}><RotateCcw size={13} /> Кайра баштоо</button>
          </div>
          {!countsSaved && <p className="storage-note">Сактоо жеткиликсиз: браузердин уруксаттарын текшериңиз.</p>}
        </div>
      </div>
    </SectionReveal>
  );
}

export function QuranTracker() {
  const [juz, saveJuz, storageAvailable] = useSavedState("nur-quran-juz-v1", Array(30).fill(false));
  const completed = juz.filter(Boolean).length;
  const percentage = Math.round((completed / 30) * 100);

  return (
    <SectionReveal className="quran-section" id="quran">
      <div className="quran-copy">
        <span className="eyebrow"><span>04</span> · КУРАН ХАТМЫ</span>
        <h2>Ар бир барак —<br /><em>жүрөккө нур.</em></h2>
        <p>Окулган жуздарды белгилеп, Куран хатмын кайсы жерге чейин жеткиргениңизди көзөмөлдөңүз.</p>
        <div className="quran-progress-label"><strong>{percentage}%</strong><span>{completed} / 30 жуз</span></div>
        <div className="quran-progress"><span style={{ width: `${percentage}%` }} /></div>
        {!storageAvailable && <p className="storage-note">Сактоо жеткиликсиз: браузердин уруксаттарын текшериңиз.</p>}
      </div>
      <div className="juz-grid" aria-label="Курандын 30 жузу">
        {juz.map((read, index) => (
          <button type="button" className={`juz-cell${read ? " juz-read" : ""}`} key={index} aria-pressed={read} onClick={() => saveJuz(juz.map((value, itemIndex) => itemIndex === index ? !value : value))}>
            <span>{read ? <Check size={13} /> : String(index + 1).padStart(2, "0")}</span>
            <small>{index + 1}-жуз</small>
          </button>
        ))}
      </div>
    </SectionReveal>
  );
}

const dailyDeeds = [
  "Багымдат намазын өз убагында окуу",
  "Курандан бир бөлүк окуу",
  "Бир адамга жылуу сөз айтуу",
  "Дуба кылып, шүгүрчүлүк билдирүү",
  "Колдон келген жакшылыкты жасоо",
];

function DailyAmalForDate({ date }) {
  const [checked, saveChecked] = useSavedState(`nur-amal-${date}-v1`, Array(dailyDeeds.length).fill(false));
  const done = checked.filter(Boolean).length;

  return (
    <div className="amal-card" key={date}>
      <div className="amal-card-head"><div><span className="detail-kicker">{new Date(`${date}T12:00:00`).toLocaleDateString("ky-KG", { day: "numeric", month: "long" })}</span><strong>{done} / {dailyDeeds.length} аткарылды</strong></div><Sparkles size={18} /></div>
      <div className="amal-list">
        {dailyDeeds.map((deed, index) => (
          <label className={`amal-item${checked[index] ? " amal-checked" : ""}`} key={deed}>
            <input type="checkbox" checked={Boolean(checked[index])} onChange={() => saveChecked(checked.map((value, itemIndex) => itemIndex === index ? !value : value))} />
            <span className="custom-check">{checked[index] && <Check size={13} />}</span>
            <span>{deed}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function DailyAmal() {
  const date = toLocalDate(new Date());
  return (
    <SectionReveal className="amal-section" id="amal">
      <div className="amal-intro"><span className="eyebrow"><span>05</span> · КҮНҮМДҮК ЖАКШЫ АМАЛДАР</span><h2>Жакшылык —<br /><em>күн сайын.</em></h2><p>Бүгүнкү ниетиңизге бир кичинекей жакшы амал кошуңуз.</p></div>
      <DailyAmalForDate date={date} />
    </SectionReveal>
  );
}

function JournalForDate({ date, onDateChange }) {
  const [entry, saveEntry, available] = useSavedState(`nur-journal-${date}-v1`, { thought: "", goal: "", gratitude: "" });
  const [saved, setSaved] = useState(false);

  function update(field, value) {
    saveEntry({ ...entry, [field]: value });
    setSaved(false);
  }

  return (
    <form className="journal-form" onSubmit={(event) => { event.preventDefault(); saveEntry(entry); setSaved(true); }}>
      <div className="journal-date"><CalendarDays size={15} /><label htmlFor="journal-date">Күндү тандаңыз</label><input id="journal-date" type="date" value={date} onChange={(event) => onDateChange(event.target.value)} /></div>
      <label className="journal-field"><span>Ойлорум</span><textarea rows="3" value={entry.thought} onChange={(event) => update("thought", event.target.value)} placeholder="Бул күн жүрөгүмдө кандай эсте калды?" /></label>
      <label className="journal-field"><span>Ниетим жана максатым</span><textarea rows="2" value={entry.goal} onChange={(event) => update("goal", event.target.value)} placeholder="Эртең эмнеге көңүл бургум келет?" /></label>
      <label className="journal-field"><span>Шүгүрчүлүгүм</span><textarea rows="2" value={entry.gratitude} onChange={(event) => update("gratitude", event.target.value)} placeholder="Бүгүн кайсы жакшылыктарга шүгүр кылам?" /></label>
      <div className="journal-actions"><span>{!available ? "Сактагыч жеткиликсиз" : saved ? "Жазуу ушул түзмөктө сакталды" : "Жеке жазуу · ушул түзмөктө сакталат"}</span><button type="submit"><Save size={14} /> Сактоо</button></div>
    </form>
  );
}

export function DailyJournal() {
  const [date, setDate] = useState(() => toLocalDate(new Date()));
  return (
    <SectionReveal className="journal-section" id="journal">
      <div className="journal-heading"><span className="eyebrow"><span>06</span> · ЖЕКЕ КҮНДӨЛҮК</span><h2>Бул жылы Рамазанды<br /><em>кандай өткөрдүм?</em></h2><p>Ойлоруңузду, ниеттериңизди жана шүгүрчүлүгүңүздү күн сайын жазып туруңуз.</p></div>
      <JournalForDate key={date} date={date} onDateChange={setDate} />
    </SectionReveal>
  );
}

const hadiths = [
  {
    text: "Ким Рамазан түндөрүндө ыйман менен жана сообун Аллахтан үмүт кылып намаз окуса, мурдагы күнөөлөрү кечирилет.",
    source: "Сахих аль-Бухари, 2009",
    narrator: "Абу Хурайра (р.а.)",
  },
  {
    text: "Орозо — калкан. Орозо кармаган адам жаман сөз айтпасын жана урушпасын.",
    source: "Сахих аль-Бухари, 1904",
    narrator: "Абу Хурайра (р.а.)",
  },
  {
    text: "Орозо кармаган адамдын эки кубанычы бар: ооз ачкандагы кубанычы жана Раббисине жолуккандагы кубанычы.",
    source: "Сахих аль-Бухари, 1904; Сахих Муслим, 1151",
    narrator: "Абу Хурайра (р.а.)",
  },
];

function HadithCards() {
  return (
    <div className="hadith-grid">
      {hadiths.map((hadith, index) => (
        <article className="hadith-card" key={hadith.source}>
          <span className="hadith-number">0{index + 1} / ҮЧ ХАДИС</span>
          <p>«{hadith.text}»</p>
          <div><span>{hadith.narrator}</span><strong>{hadith.source}</strong></div>
        </article>
      ))}
    </div>
  );
}

export function DuaLibrary() {
  return (
    <SectionReveal className="dua-library-section" id="duas">
      <div className="section-topline"><span className="eyebrow"><span>02</span> · ДУАЛАР ЖАНА ХАДИСТЕР</span><span className="calendar-year">АРАБЧА · ОКУЛУШУ · КОТОРМОСУ</span></div>
      <div className="dua-library-heading"><h2>Тилден — <em>жүрөккө.</em></h2><p>Күндүн ар башка учурларында окула турган дубалар.</p></div>
      <div className="dua-library-grid">
        {duas.map((dua, index) => (
          <article className="dua-library-card" key={dua.id}>
            <div className="dua-library-top"><span>0{index + 1}</span><h3>{dua.id === "suhoor" ? "Ооз бекитүү" : dua.id === "iftar" ? "Ооз ачуу" : "Кадыр түн"}</h3></div>
            <p className="dua-library-arabic" lang="ar" dir="rtl">{dua.arabic}</p>
            <div className="dua-library-detail"><span>ОКУЛУШУ</span><p>{dua.transliteration}</p></div>
            <div className="dua-library-detail"><span>КЫРГЫЗЧА МААНИСИ</span><p>{dua.translation.kg}</p></div>
            {dua.id === "laylat-al-qadr" && <small className="dua-source">Айша энебизден риваят кылынган дуба · Жамиъ ат-Тирмизи, 3513</small>}
          </article>
        ))}
      </div>
      <div className="hadith-heading"><span className="eyebrow">РАМАЗАН ТУУРАЛУУ · САХИХ ХАДИСТЕР</span><p>Мааниси кыргызча берилди. Номер басылышына жараша айырмаланышы мүмкүн.</p></div>
      <HadithCards />
    </SectionReveal>
  );
}

export function RamadanGuide() {
  return (
    <SectionReveal className="ramadan-guide" id="ramadan-about">
      <div className="guide-title"><span className="eyebrow"><span>07</span> · РАМАЗАН ТУУРАЛУУ</span><h2>Сабыр. Ырайым.<br /><em>Жакшылык.</em></h2></div>
      <div className="guide-copy"><p>Рамазан — мусулмандар үчүн орозо, ибадат, Куран окуу жана кайрымдуулук менен өзүн тарбиялоонун ыйык айы. Орозо таң аткандан күн батканга чейин тамак-аштан жана суусундуктан тыйылууну, ошол эле учурда жакшы мүнөзгө умтулууну камтыйт.</p><div className="last-ten-card"><div className="last-ten-icon"><MoonStar size={21} /></div><div><span className="detail-kicker">РАМАЗАНДЫН АКЫРКЫ ОН ТҮНҮ</span><h3>Кадыр түндү издеп.</h3><p>Акыркы он түндү ибадат, дуба жана ой жүгүртүү менен өткөрүүгө аракет кылыңыз. Кадыр түн акыркы он түндүн так эмес түндөрүнөн изделет; так күнүн алдын ала белгилеп коюуга болбойт.</p><p className="qadr-dua">اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي</p><span className="qadr-translation">«Оо, Аллах! Сен кечиримдүүсүң, кечирүүнү сүйөсүң. Мени кечире көр.»</span></div></div></div>
    </SectionReveal>
  );
}