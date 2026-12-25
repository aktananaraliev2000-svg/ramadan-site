import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import {
  BookOpen,
  CalendarDays,
  Clock3,
  Heart,
  House,
  ListChecks,
  Menu,
  MoonStar,
  NotebookPen,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import * as THREE from "three";
import schedule from "./data/schedule.js";
const HomeTab = lazy(() => import("./tabs/HomeTab.jsx"));
const QuranTab = lazy(() => import("./tabs/QuranTab.jsx"));
const CalendarTab = lazy(() => import("./tabs/CalendarTab.jsx"));
const WorshipTab = lazy(() => import("./tabs/WorshipTab.jsx"));
const AmalTab = lazy(() => import("./tabs/AmalTab.jsx"));
const DuasTab = lazy(() => import("./tabs/DuasTab.jsx"));
const JournalTab = lazy(() => import("./tabs/JournalTab.jsx"));
const RamadanTab = lazy(() => import("./tabs/RamadanTab.jsx"));
const HadithTab = lazy(() => import("./tabs/HadithTab.jsx"));

const cities = [
  { value: "Bishkek", label: "Бишкек" },
  { value: "Osh", label: "Ош" },
];

const navigationItems = [
  { id: "home", label: "Башкы бет", icon: House, subPage: null },
  { id: "quran", label: "Куран", icon: BookOpen, subPage: null },
  { id: "calendar", label: "Календарь", icon: CalendarDays, subPage: "calendar" },
  { id: "prayer", label: "Намаз", icon: Clock3, subPage: "prayer" },
  { id: "dhikr", label: "Зикр", icon: MoonStar, subPage: "dhikr" },
  { id: "tarawih", label: "Таравих", icon: MoonStar, subPage: "tarawih" },
  { id: "hadith", label: "Хадистер", icon: NotebookPen, subPage: null },
  { id: "hatm", label: "Хатм", icon: ListChecks, subPage: "hatm" },
  { id: "amal", label: "Амалдар", icon: ListChecks, subPage: "amal" },
  { id: "duas", label: "Дубалар", icon: Sparkles, subPage: null },
  { id: "sadaqa", label: "Садака", icon: Heart, subPage: "sadaqa" },
  { id: "journal", label: "Жеке күндөлүк", icon: NotebookPen, subPage: null },
];

const dayDua = {
  arabic: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْهُدَى وَالتُّقَى وَالْعَفَافَ وَالْغِنَى",
  kyrgyz:
    "Оо, Аллахым! Сенден туура жолду, такыбалыкты, аруулукту жана кең пейилдикти сурайм.",
};

function makeCalendar(city) {
  const firstDay = schedule[city]?.[0];
  if (!firstDay) return [];

  const start = new Date(2026, 1, 19);
  const [suhoorHour, suhoorMinute] = firstDay.suhoor.split(":").map(Number);
  const [iftarHour, iftarMinute] = firstDay.iftar.split(":").map(Number);

  return Array.from({ length: 30 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    const dateKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");
    const daySuhoor = new Date(2026, 1, 19, suhoorHour, suhoorMinute - index);
    const dayIftar = new Date(2026, 1, 19, iftarHour, iftarMinute + index);

    return {
      day: index + 1,
      date: dateKey,
      suhoor: `${String(daySuhoor.getHours()).padStart(2, "0")}:${String(daySuhoor.getMinutes()).padStart(2, "0")}`,
      iftar: `${String(dayIftar.getHours()).padStart(2, "0")}:${String(dayIftar.getMinutes()).padStart(2, "0")}`,
    };
  });
}

function Reveal({ children, className = "", delay = 0 }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.75, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}

function MoonScene() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, 9.5);
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      return undefined;
    }
    renderer.setPixelRatio(Math.max(1, Math.min(window.devicePixelRatio || 1, 1.5)));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    scene.add(new THREE.AmbientLight(0xffe6b7, 1.5));
    const keyLight = new THREE.PointLight(0xffc15a, 25, 16);
    keyLight.position.set(-2.2, 2.5, 4);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(0x5cae8c, 12, 12);
    rimLight.position.set(3, -1.5, 1);
    scene.add(rimLight);

    const centerpiece = new THREE.Group();
    centerpiece.position.set(1.25, 0.05, 0);
    scene.add(centerpiece);

    const moon = new THREE.Group();
    centerpiece.add(moon);
    const gold = new THREE.MeshStandardMaterial({
      color: 0xf6c76d,
      emissive: 0xb86a18,
      emissiveIntensity: 0.42,
      metalness: 0.5,
      roughness: 0.28,
    });
    const dark = new THREE.MeshStandardMaterial({
      color: 0x071512,
      roughness: 0.82,
    });
    const crescent = new THREE.Mesh(new THREE.SphereGeometry(1.12, 32, 32), gold);
    crescent.scale.set(0.82, 0.82, 0.42);
    moon.add(crescent);
    const shadow = new THREE.Mesh(new THREE.SphereGeometry(1.04, 32, 32), dark);
    shadow.position.set(0.48, 0.19, 0.19);
    shadow.scale.set(0.82, 0.82, 0.44);
    moon.add(shadow);

    const orbit = new THREE.Mesh(
      new THREE.TorusGeometry(1.76, 0.012, 6, 96),
      new THREE.MeshBasicMaterial({ color: 0xd9ae63, transparent: true, opacity: 0.52 }),
    );
    orbit.rotation.set(0.72, 0.26, -0.5);
    centerpiece.add(orbit);

    const lantern = new THREE.Group();
    lantern.position.set(1.18, -1.72, 0.25);
    centerpiece.add(lantern);
    const frameMaterial = new THREE.MeshStandardMaterial({
      color: 0xd9a94f,
      emissive: 0x9b5416,
      emissiveIntensity: 0.75,
      metalness: 0.72,
      roughness: 0.3,
    });
    const lanternBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.3, 0.72, 6, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xe7b657, wireframe: true, transparent: true, opacity: 0.84 }),
    );
    lantern.add(lanternBody);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.3, 6), frameMaterial);
    cap.position.y = 0.49;
    lantern.add(cap);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.22, 0.12, 6), frameMaterial);
    base.position.y = -0.42;
    lantern.add(base);
    const lanternLight = new THREE.PointLight(0xffb94f, 4.5, 3.2);
    lanternLight.position.y = -0.05;
    lantern.add(lanternLight);

    const starPositions = new Float32Array(72 * 3);
    for (let index = 0; index < 72; index += 1) {
      starPositions[index * 3] = (Math.random() - 0.5) * 11;
      starPositions[index * 3 + 1] = (Math.random() - 0.5) * 7;
      starPositions[index * 3 + 2] = -1 - Math.random() * 4;
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(
      starGeometry,
      new THREE.PointsMaterial({ color: 0xf4d9a5, size: 0.018, transparent: true, opacity: 0.7 }),
    );
    scene.add(stars);

    const pointer = { x: 0, y: 0 };
    const onPointerMove = (event) => {
      const bounds = canvas.getBoundingClientRect();
      pointer.x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
      pointer.y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
    };
    const onResize = () => {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      camera.aspect = bounds.width / bounds.height;
      camera.updateProjectionMatrix();
      centerpiece.position.x = bounds.width < 640 ? 0.12 : 1.25;
      centerpiece.scale.setScalar(bounds.width < 640 ? 0.7 : 1);
      renderer.setSize(bounds.width, bounds.height, false);
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(canvas);
    onResize();
    canvas.addEventListener("pointermove", onPointerMove);

    let frameId;
    const animate = (time) => {
      frameId = requestAnimationFrame(animate);
      centerpiece.rotation.y += (pointer.x * 0.12 - centerpiece.rotation.y) * 0.025;
      centerpiece.rotation.x += (-pointer.y * 0.09 - centerpiece.rotation.x) * 0.025;
      moon.rotation.y = Math.sin(time * 0.00022) * 0.06;
      lantern.rotation.y = Math.sin(time * 0.0007) * 0.08;
      stars.rotation.y += 0.00008;
      renderer.render(scene, camera);
    };
    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
      renderer.dispose();
    };
  }, []);

  return <canvas className="moon-scene" ref={canvasRef} aria-hidden="true" />;
}

function useCountdown(times) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const events = [
    { key: "suhoor", time: times.suhoor },
    { key: "iftar", time: times.iftar },
  ].map((event) => {
    const [hours, minutes] = event.time.split(":").map(Number);
    const at = new Date(now);
    at.setHours(hours, minutes, 0, 0);
    if (at <= now) at.setDate(at.getDate() + 1);
    return { ...event, at };
  }).sort((left, right) => left.at - right.at);

  const next = events[0];
  const previous = events[1];
  const previousAt = new Date(previous.at);
  if (previousAt >= next.at) previousAt.setDate(previousAt.getDate() - 1);
  const total = Math.max(1, next.at.getTime() - previousAt.getTime());
  const remaining = Math.max(0, next.at.getTime() - now.getTime());
  const totalSeconds = Math.floor(remaining / 1000);

  return {
    event: next,
    progress: Math.max(0, Math.min(1, 1 - remaining / total)),
    units: [
      Math.floor(totalSeconds / 3600),
      Math.floor((totalSeconds % 3600) / 60),
      totalSeconds % 60,
    ],
  };
}

function CountdownPanel({ times, cityLabel }) {
  const countdown = useCountdown(times);
  const eventLabels = { suhoor: "Ооз бекитүү", iftar: "Ооз ачуу" };
  const eventTimes = countdown.units.map((value, index) => ({
    value: String(value).padStart(2, "0"),
    label: ["саат", "мүнөт", "секунд"][index],
  }));

  return (
    <Reveal className="countdown-card" delay={0.1}>
      <div className="countdown-card-head">
        <div className="countdown-status"><span className="live-indicator" /> КИЙИНКИ УБАКЫТКА ЧЕЙИН</div>
        <Clock3 size={17} />
      </div>
      <div className="countdown-main">
        <div>
          <span className="countdown-event">{eventLabels[countdown.event.key]}</span>
          <div className="countdown-units" aria-live="polite" aria-label={`${eventLabels[countdown.event.key]} убактысына чейин`}>
            {eventTimes.map((unit) => (
              <div className="time-unit" key={unit.label}>
                <strong>{unit.value}</strong><span>{unit.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="progress-ring" style={{ "--progress": `${countdown.progress * 100}%` }}>
          <div className="ring-center"><Sun size={21} strokeWidth={1.35} /><span>{countdown.event.time}</span></div>
        </div>
      </div>
      <div className="countdown-card-foot"><span>Жергиликтүү убакыт</span><span>{cityLabel} · UTC+6</span></div>
    </Reveal>
  );
}

function App() {
  const [activePage, setActivePage] = useState("home");
  const [subPage, setSubPage] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const [rotation, setRotation] = useState(0);
  const angleStep = 360 / navigationItems.length; // Add rotation state
  const [isMobile, setIsMobile] = useState(() => window.matchMedia("(max-width: 767px)").matches);
  const touchStartY = useRef(null);
  const [city, setCity] = useState("Bishkek");
  const [selectedDay, setSelectedDay] = useState(1);
  const [pledge, setPledge] = useState(() => {
    try {
      return Number(window.localStorage.getItem("ramadan-sadaqa-total")) || 0;
    } catch {
      return 0;
    }
  });
  const [amount, setAmount] = useState("100");
  const [savedToday, setSavedToday] = useState(false);
  const [addedAmount, setAddedAmount] = useState(0);
  const calendar = makeCalendar(city);
  const activeDay = calendar[selectedDay - 1] ?? calendar[0];

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 0.9 });
    let frameId;
    const raf = (time) => {
      lenis.raf(time);
      frameId = requestAnimationFrame(raf);
    };
    frameId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(frameId);
      lenis.destroy();
    };
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const updateViewport = () => setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener("change", updateViewport);
    return () => mediaQuery.removeEventListener("change", updateViewport);
  }, []);

  useEffect(() => {
    let frameId;
    const onPointerMove = (event) => {
      cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        document.documentElement.style.setProperty("--pointer-x", `${event.clientX}px`);
        document.documentElement.style.setProperty("--pointer-y", `${event.clientY}px`);
      });
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  function addSadaqa() {
    const contribution = Math.max(1, Math.round(Number(amount) || 0));
    const nextTotal = pledge + contribution;
    setPledge(nextTotal);
    setAddedAmount(contribution);
    setSavedToday(true);
    try {
      window.localStorage.setItem("ramadan-sadaqa-total", String(nextTotal));
    } catch {
      setSavedToday(false);
    }
  }

  const activeNavigationItem = navigationItems.find((item) => item.id === activePage);

  function navigateTo(page, sub = null) {
    setActivePage(page);
    setSubPage(sub);
    setNavOpen(false);
    const index = navigationItems.findIndex(item => item.id === page);
    setRotation(-index * angleStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className={`experience min-h-screen ${activePage === "quran" ? "quran-active" : ""}`}>
      <header className="topbar">
        <button className="wordmark" type="button" onClick={() => navigateTo("home")} aria-label="Башкы бет">
          <span className="wordmark-symbol"><MoonStar size={21} strokeWidth={1.4} /></span>
          <span>НУР<span className="wordmark-dot">.</span></span>
        </button>
        <div className="page-context"><span>РАМАЗАН · 1447 һ.</span><strong>{activeNavigationItem?.label}</strong></div>
        <span className="topbar-location"><span className="live-indicator" /> КЫРГЫЗСТАН</span>
      </header>

      <div
        className="orbit-container"
        onWheel={(event) => setRotation((value) => Math.max(-180, Math.min(0, value + event.deltaY * 0.05)))}
        onTouchStart={(event) => { touchStartY.current = event.touches[0]?.clientY ?? null; }}
        onTouchMove={(event) => {
          const currentY = event.touches[0]?.clientY;
          if (currentY === undefined || touchStartY.current === null) return;
          const delta = touchStartY.current - currentY;
          if (delta === 0) return;
          setRotation((value) => Math.max(-180, Math.min(180, value + delta * 0.25)));
          touchStartY.current = currentY;
        }}
        onTouchEnd={() => { touchStartY.current = null; }}
        onTouchCancel={() => { touchStartY.current = null; }}
      >
          <div className="orbit-line" aria-hidden="true" />
          <div className="active-indicator" />
          {navigationItems.map(({ id, label, subPage: itemSubPage }, index) => {
              const angle = (index * angleStep + rotation) * (Math.PI / 180);
              const centerX = isMobile ? -250 : -400;
              const radius = isMobile ? 140 : 220;
              const x = centerX + radius * Math.cos(angle);
              const y = radius * Math.sin(angle);
              const isActive = activePage === id;
              return (
                <motion.button
                  key={id}
                  className={`orbit-item ${isActive ? 'active' : ''} text-xs px-3.5 py-1.5 whitespace-nowrap`}
                  style={{ position: 'fixed', left: `${x + (isMobile ? 140 : 260)}px`, top: `calc(50% + ${y}px)`, transform: 'translateY(-50%)' }}
                  onClick={() => navigateTo(id, itemSubPage)}
                  animate={{ scale: isActive ? 1 : 0.85, opacity: isActive ? 1 : 0.5 }}
                  transition={{ type: 'spring', stiffness: 15, damping: 22, mass: 2 }}
                >
                  {label}
                </motion.button>
              );
          })}
      </div>

      <main className="screen-stage">
        <AnimatePresence mode="wait">
          <motion.div 
            className="active-screen" 
            key={activePage}
            initial={{ opacity: 0, scale: 0.94, filter: 'blur(12px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.94, filter: 'blur(12px)' }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <Suspense fallback={<div className="tab-loading">Бөлүм жүктөлүүдө...</div>}>
              {activePage === "home" && <HomeTab Reveal={Reveal} MoonScene={MoonScene} CountdownPanel={CountdownPanel} cities={cities} city={city} setCity={setCity} calendar={calendar} navigateTo={navigateTo} />}
              {activePage === "quran" && <QuranTab />}
              {activePage === "calendar" && <CalendarTab Reveal={Reveal} city={city} activeDay={activeDay} calendar={calendar} selectedDay={selectedDay} setSelectedDay={setSelectedDay} cities={cities} dayDua={dayDua} subPage={subPage} />}
              {activePage === "worship" && <WorshipTab subPage={subPage} />}
              {activePage === "hadith" && <HadithTab />}
              {activePage === "amal" && <AmalTab subPage={subPage} />}
              {activePage === "duas" && <DuasTab />}
              {activePage === "journal" && <JournalTab />}
              {activePage === "ramadan" && <RamadanTab Reveal={Reveal} pledge={pledge} amount={amount} setAmount={setAmount} savedToday={savedToday} addedAmount={addedAmount} addSadaqa={addSadaqa} subPage={subPage} />}
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="site-footer">
        <button className="wordmark footer-wordmark" type="button" onClick={() => navigateTo("home")}><span className="wordmark-symbol"><MoonStar size={18} strokeWidth={1.4} /></span><span>НУР<span className="wordmark-dot">.</span></span></button>
        <span>РАМАЗАН 2026 · КЫРГЫЗСТАН</span>
        <span className="footer-current">{activeNavigationItem?.label}</span>
      </footer>
    </div>
  );
}

export default App;
