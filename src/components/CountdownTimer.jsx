import { useEffect, useState } from "react";

function getNextEvent(times, now = new Date()) {
  const events = [
    { key: "suhoor", time: times.suhoor },
    { key: "iftar", time: times.iftar },
  ]
    .map((event) => {
      const [hours, minutes] = event.time.split(":").map(Number);
      const at = new Date(now);
      at.setHours(hours, minutes, 0, 0);
      if (at <= now) at.setDate(at.getDate() + 1);
      return { ...event, at };
    })
    .sort((left, right) => left.at - right.at);

  return events[0];
}

function CountdownTimer({ lang, t, times }) {
  const [now, setNow] = useState(() => new Date());
  const event = getNextEvent(times, now);
  const remaining = Math.max(0, event.at.getTime() - now.getTime());
  const totalSeconds = Math.floor(remaining / 1000);
  const units = [
    { value: Math.floor(totalSeconds / 3600), label: t.hours },
    { value: Math.floor((totalSeconds % 3600) / 60), label: t.minutes },
    { value: totalSeconds % 60, label: t.seconds },
  ];
  const eventLabel =
    event.key === "suhoor" ? t.countdownSuhoor : t.countdownIftar;

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  return (
    <section
      className="countdown-panel"
      aria-live="polite"
      aria-label={eventLabel}
    >
      <div className="countdown-caption">
        <span className="live-dot" />
        <span>{t.nextEvent}</span>
      </div>
      <div className="countdown-label">{eventLabel}</div>
      <div className="countdown-units">
        {units.map((unit) => (
          <div className="countdown-unit" key={unit.label}>
            <strong>{String(unit.value).padStart(2, "0")}</strong>
            <span>{unit.label}</span>
          </div>
        ))}
      </div>
      <div className="countdown-event-time">
        <span>{lang === "ru" ? "Начало в" : "Башталат"}</span>
        <strong>{event.time}</strong>
      </div>
    </section>
  );
}

export default CountdownTimer;
