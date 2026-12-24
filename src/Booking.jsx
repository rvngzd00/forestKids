import React, { useEffect, useRef, useState } from "react";
import {
  X,
  Plus,
  Minus,
  Mail,
  CalendarDays,
  UsersRound,
  Copy,
  Check,
  CalendarCheck,
  CalendarPlus,
  CalendarMinus,
  PenLine,
} from "lucide-react";
import {
  dayMs,
  rigaToday,
  tierOf,
  firstDay,
  monthAt,
  mail,
  prices,
} from "./dates";

function Calendar({ lang, day, select, t, today }) {
  const [month, change] = useState(monthAt(day));
  const format = (ms, options) =>
    new Date(ms).toLocaleDateString(lang, { timeZone: "UTC", ...options });
  const offset = (new Date(month).getUTCDay() + 6) % 7;
  const days = (monthAt(month, 1) - month) / dayMs;
  function shift(n) {
    const next = monthAt(month, n);
    change(next);
    select(Math.max(today, next));
  }
  return (
    <div className="calendar">
      <div className="month">
        <button
          className="round"
          disabled={month <= monthAt(today)}
          aria-label={t.prev}
          onClick={() => shift(-1)}
        >
          <CalendarMinus />
        </button>
        <strong aria-live="polite">
          {format(month, { month: "long", year: "numeric" })}
        </strong>
        <button className="round" aria-label={t.next} onClick={() => shift(1)}>
          <CalendarPlus />
        </button>
      </div>
      <div className="days" role="radiogroup" aria-label={t.when}>
        {Array.from({ length: 7 }, (_, i) => (
          <span key={i}>
            {lang === "lv"
              ? ["Pr", "Ot", "Tr", "Ce", "Pk", "Se", "Sv"][i]
              : format(month + (i - offset) * dayMs, { weekday: "short" })}
          </span>
        ))}
        {Array.from({ length: days }, (_, i) => {
          const value = month + i * dayMs;
          return (
            <label key={i} style={i === 0 ? { gridColumn: offset + 1 } : {}}>
              <input
                type="radio"
                name="date"
                disabled={value < today}
                checked={value === day}
                onChange={() => select(value)}
                aria-label={format(value, { dateStyle: "full" })}
              />
              <span>{i + 1}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
export default function Booking({ lang, t, tier, close }) {
  const dialog = useRef(),
    field = useRef();
  const [today] = useState(() => rigaToday());
  const [day, select] = useState(() => firstDay(today, tier));
  const [guests, setGuests] = useState(10),
    [draft, setDraft] = useState(false),
    [copied, setCopied] = useState("");
  const date = new Date(day).toLocaleDateString(lang, {
    dateStyle: "long",
    timeZone: "UTC",
  });
  const price = prices[tierOf(day)] + " €";
  const body = [
    t.message,
    "",
    t.when + " – " + date,
    t.guests + " – " + guests,
    t.estimate + " – " + price + " / " + t.duration,
  ].join("\n");
  const link =
    "mailto:" +
    mail +
    "?subject=" +
    encodeURIComponent(t.subject + " · " + date) +
    "&body=" +
    encodeURIComponent(body);
  useEffect(() => {
    const el = dialog.current;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => {
    dialog.current.scrollTop = 0;
    dialog.current.querySelector(".close").focus({ preventScroll: true });
  }, [draft]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(body);
      setCopied(t.copied);
    } catch {
      field.current.select();
      setCopied(t.manual);
    }
  }
  return (
    <dialog
      ref={dialog}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
      aria-labelledby="bookTitle"
    >
      <div className="booking">
        <div className="month">
          <h2 id="bookTitle">{draft ? t.draft : t.date}</h2>
          <button className="round close" aria-label={t.close} onClick={close}>
            <X />
          </button>
        </div>
        {draft ? (
          <>
            <p>{t.review}</p>
            <a className="email" href={link}>
              <Mail />
              {mail}
            </a>
            <textarea aria-label={t.draft} readOnly ref={field} value={body} />
            <button className="btn light" onClick={copy}>
              {copied ? <Check /> : <Copy />}
              <span aria-live="polite">{copied || t.clip}</span>
            </button>
            <a className="btn primary" href={link}>
              <Mail />
              {t.email}
            </a>
            <button
              className="edit"
              onClick={() => {
                setCopied("");
                setDraft(false);
              }}
            >
              <PenLine />
              {t.back}
            </button>
          </>
        ) : (
          <>
            <Calendar {...{ day, select, lang, t, today }} />
            <div className="month guest">
              <span>
                <UsersRound />
                {t.guests}
              </span>
              <button
                className="round"
                onClick={() => setGuests(guests - 1)}
                aria-label={t.guests + " −1"}
                disabled={guests === 1}
              >
                <Minus />
              </button>
              <strong aria-live="polite">{guests}</strong>
              <button
                className="round"
                onClick={() => setGuests(guests + 1)}
                aria-label={t.guests + " +1"}
                disabled={guests === 20}
              >
                <Plus />
              </button>
            </div>
            <div className="summary" aria-live="polite">
              <div>
                <CalendarDays />
                {date}
              </div>
              <strong>{price}</strong>
              <div>
                {t.duration} · {t.estimate}
              </div>
            </div>
            <p>{t.note}</p>
            <button className="btn primary" onClick={() => setDraft(true)}>
              <CalendarCheck />
              {t.send}
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}
