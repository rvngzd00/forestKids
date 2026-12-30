import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  CalendarDays,
  Globe,
  MapPin,
  Box,
  Shapes,
  ContactRound,
  CircleHelp,
  Ticket,
  Menu,
  X,
  Pause,
  Play,
  Leaf,
  Check,
  Phone,
  Mail,
  MapPinned,
  Plus,
  Minus,
  Sprout,
  PartyPopper,
  CalendarHeart,
  Sun,
  Clock3,
  MessagesSquare,
  BookOpen,
} from "lucide-react";
import { copy, languages } from "./content";
import { address, mail, prices } from "./dates";
import Booking from "./Booking";
import Explore from "./Explore";
import "@fontsource-variable/fredoka";
import "@fontsource-variable/nunito";
import "./style.css";

const elements = ["telpa", "cenas", "jautajumi", "kontakti"];
const icons = [Shapes, Ticket, CircleHelp, ContactRound];
const mapUrl =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(address);
function Brand() {
  return (
    <a className="brand" href="#top" lang="en">
      <img src="/trees.svg" alt="" width="58" height="54" />
      <span>
        Forest <b>Kids</b>
      </span>
    </a>
  );
}
function Header({ lang, setLang, t, book }) {
  const [open, setOpen] = useState("");
  const head = useRef(),
    menu = useRef(),
    globe = useRef();
  useEffect(() => {
    if (!open) return;
    function leave(e) {
      if (!head.current.contains(e.target)) setOpen("");
    }
    function key(e) {
      if (e.key === "Escape") {
        setOpen("");
        (open === "menu" ? menu : globe).current.focus();
      }
    }
    document.addEventListener("pointerdown", leave);
    document.addEventListener("focusin", leave);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", leave);
      document.removeEventListener("focusin", leave);
      document.removeEventListener("keydown", key);
    };
  }, [open]);
  return (
    <header
      ref={head}
      onClick={(e) => {
        if (e.target.closest("a")) setOpen("");
      }}
    >
      <div className="shell bar">
        <Brand />
        <button
          className="menu round"
          ref={menu}
          aria-expanded={open === "menu"}
          aria-label={t.menu}
          onClick={() => setOpen(open === "menu" ? "" : "menu")}
        >
          {open === "menu" ? <X /> : <Menu />}
        </button>
        <nav className={open === "menu" ? "show" : ""}>
          {t.nav.map((name, i) => {
            const Icon = icons[i];
            return (
              <a key={i} href={"#" + elements[i]}>
                <Icon />
                {name}
              </a>
            );
          })}
        </nav>
        <div className="languages">
          <button
            ref={globe}
            aria-expanded={open === "lang"}
            aria-label={
              lang.toUpperCase() + " · " + t.language + " " + languages[lang]
            }
            onClick={() => setOpen(open === "lang" ? "" : "lang")}
          >
            <Globe />
            {lang.toUpperCase()}
          </button>
          {open === "lang" && (
            <div>
              {Object.entries(languages).map(([id, name]) => (
                <button
                  key={id}
                  lang={id}
                  aria-pressed={lang === id}
                  onClick={() => {
                    setLang(id);
                    setOpen("");
                    globe.current.focus();
                  }}
                >
                  {id === lang ? <Check /> : <Globe />}
                  {name}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          className="btn primary"
          onClick={() => {
            setOpen("");
            book();
          }}
        >
          <CalendarDays />
          {t.book}
        </button>
      </div>
    </header>
  );
}
function Hero({ t, book, paused, toggle }) {
  const sky = useRef();
  function move(e) {
    if (!paused && e.pointerType === "mouse") {
      sky.current.style.setProperty(
        "--tilt",
        (e.clientX / window.innerWidth - 0.5) * 22 + "px",
      );
    }
  }
  return (
    <>
      <section className="hero" ref={sky} onPointerMove={move}>
        <picture>
          <source media="(max-width: 700px)" srcSet="/fox.webp" />
          <img src="/forest.webp" fetchPriority="high" alt="" />
        </picture>
        <div className="air" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i
              key={i}
              style={{
                "--n": i,
                left: ((i * 17) % 58) + 41 + "%",
                top: ((i * 41) % 84) + 6 + "%",
              }}
            />
          ))}
        </div>
        <div className="shell heroContent">
          <a className="pin" href="#kontakti">
            <MapPin />
            {t.location}
          </a>
          <h1 lang="en">
            <span>
              Forest
              <svg viewBox="0 0 75 70" fill="none" aria-hidden="true">
                <path d="M5 43Q-1 5 31 1Q35 31 5 43" fill="#699636" />
                <path d="M15 54Q31 25 68 35Q59 61 15 54" fill="#96b945" />
              </svg>
            </span>{" "}
            <b>
              Kids
              <svg viewBox="0 0 62 70" aria-hidden="true">
                <path
                  d="M8 28Q10 10 16 6Q24 1 24 11L13 30Q8 34 8 28M23 39Q43 18 49 24Q56 30 27 44Q21 45 23 39M25 55Q59 51 56 62Q54 69 25 60Q21 58 25 55"
                  fill="#ffb632"
                />
              </svg>
            </b>
          </h1>
          <p>{t.intro}</p>
          <div className="actions">
            <button className="btn primary" onClick={() => book()}>
              <CalendarDays />
              {t.date}
            </button>
            <a className="btn light" href="#telpa">
              <Box />
              {t.explore}
            </a>
          </div>
        </div>
        <button
          className="round motion"
          onClick={toggle}
          aria-label={paused ? t.resume : t.pause}
        >
          {paused ? <Play /> : <Pause />}
        </button>
        <svg
          className="wave"
          viewBox="0 0 1440 60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M0 24Q116 52 262 26 T600 31 T960 24 T1250 29 Q1350 44 1440 12V60H0Z" />
        </svg>
      </section>
      <div className="shell stats">
        {t.stats.map(([value, label], i) => (
          <div key={i}>
            <img
              src={"/" + ["house", "balloons", "time", "car"][i] + ".webp"}
              alt=""
            />
            <div>
              <strong>{value}</strong>
              {label}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
function Details({ t, book }) {
  return (
    <>
      <section id="cenas" className="block shell prices">
        <img className="gifts" src="/gifts.webp" loading="lazy" alt="" />
        <span className="tag">
          <PartyPopper />
          {t.plans}
        </span>
        <h2>{t.price}</h2>
        <div className="plans">
          {t.days.map((days, i) => (
            <div key={i}>
              <div>
                <h3>
                  {i ? <CalendarHeart /> : <Sun />}
                  {days}
                </h3>
                <span>
                  <Clock3 />
                  {t.duration}
                </span>
              </div>
              <strong>{prices[i]} €</strong>
              <button className="btn primary" onClick={() => book(i)}>
                <CalendarDays />
                {t.choose}
              </button>
            </div>
          ))}
        </div>
        <p>{t.note}</p>
      </section>
      <section id="jautajumi" className="faq">
        <div className="block shell">
          <div>
            <span className="tag">
              <MessagesSquare />
              {t.nav[2]}
            </span>
            <h2>{t.faq}</h2>
            <img
              className="hedgehog"
              src="/hedgehog.webp"
              loading="lazy"
              alt=""
            />
          </div>
          <div>
            {t.questions.map(([q, a], i) => (
              <details key={i} name="faq">
                <summary>
                  <CircleHelp />
                  {q}
                  <Plus />
                  <Minus />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
function Footer({ t }) {
  return (
    <footer id="kontakti">
      <div className="shell">
        <div className="contacts">
          <div>
            <span className="tag">
              <Sprout />
              {t.nav[3]}
            </span>
            <h2>{t.contact}</h2>
            <a href={mapUrl} target="_blank" rel="noreferrer">
              <MapPinned />
              {address}
            </a>
          </div>
          <div>
            <a href="tel:+37128910092">
              <Phone />
              +371 28 910 092
            </a>
            <a href={"mailto:" + mail}>
              <Mail />
              {mail}
            </a>
          </div>
          <div>
            <a
              href="https://www.instagram.com/forestkidslv/"
              target="_blank"
              rel="noreferrer"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r=".6" />
              </svg>
              Instagram
            </a>
            <a
              href="https://www.facebook.com/ForestKidslv/"
              target="_blank"
              rel="noreferrer"
            >
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M14 22v-9h3l.6-3.5H14V7q0-2 2-2h2V2h-3q-5 0-5 5v2.5H7V13h3v9Z" />
              </svg>
              Facebook
            </a>
          </div>
        </div>
        <div className="credits">
          <a href="#top">
            <Leaf />
            Forest Kids
          </a>
          <small><a className="creator-link" href="https://rvngzd.com/" target="_blank" rel="noopener noreferrer">CRAFTED BY RVNGZD ©</a></small>
        </div>
      </div>
    </footer>
  );
}
function App() {
  const [lang, setLang] = useState("lv");
  const [booking, setBooking] = useState(null);
  const [paused, setPaused] = useState(
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const t = copy[lang];
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = "Forest Kids · " + t.nav[0] + " · " + t.location;
  }, [lang, t]);
  const book = (tier = -1) => setBooking(tier);
  return (
    <div id="top" className={paused ? "paused" : ""}>
      <a className="skip" href="#main">
        <BookOpen />
        {t.skip}
      </a>
      <Header {...{ lang, setLang, t, book }} />
      <main id="main">
        <Hero {...{ t, book, paused }} toggle={() => setPaused(!paused)} />
        <Explore {...{ t, paused }} />
        <Details {...{ t, book }} />
      </main>
      <Footer t={t} />
      {booking !== null && (
        <Booking
          {...{ lang, t }}
          tier={booking}
          close={() => setBooking(null)}
        />
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
