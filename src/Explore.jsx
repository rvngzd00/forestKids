import React, {
  lazy,
  Suspense,
  useRef,
  useState,
  useEffect,
  useCallback,
  Component,
} from "react";
import {
  Gamepad2,
  CakeSlice,
  Shapes,
  Trees,
  ZoomIn,
  ZoomOut,
  Hand,
  Box,
  Images,
  Orbit,
} from "lucide-react";
const Scene = lazy(() => import("./Scene"));
const icons = [Shapes, Gamepad2, CakeSlice];
class SceneBoundary extends Component {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}
export default function Explore({ t, paused }) {
  const [zone, setZone] = useState(0),
    [angle, setAngle] = useState(-0.38),
    [scale, setScale] = useState(1);
  const [load, setLoad] = useState(false),
    [ready, setReady] = useState(false),
    [broken, setBroken] = useState(false);
  const stage = useRef(),
    drag = useRef();
  const fail = useCallback(() => {
    setBroken(true);
    setReady(false);
  }, []);
  const activate = useCallback(() => {
    const probe = document.createElement("canvas").getContext("webgl2");
    if (probe) {
      probe.getExtension("WEBGL_lose_context")?.loseContext();
      setLoad(true);
    } else fail();
  }, [fail]);
  const show = useCallback(() => setReady(true), []);
  useEffect(() => {
    if (load || paused || broken) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) activate();
      },
      { rootMargin: "120px" },
    );
    obs.observe(stage.current);
    return () => obs.disconnect();
  }, [load, paused, activate, broken]);
  function start(e) {
    if (!ready) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, angle };
  }
  function move(e) {
    if (drag.current)
      setAngle(drag.current.angle + (e.clientX - drag.current.x) * 0.011);
  }
  return (
    <section id="telpa">
      <div className="shell block explore">
        <div className="roomTitle">
          <span className="tag">
            <Trees />
            {t.world}
          </span>
          <h2>{t.room}</h2>
        </div>
        <div className="stage" ref={stage}>
          <div
            className="track"
            onPointerDown={start}
            onPointerMove={move}
            onLostPointerCapture={() => (drag.current = null)}
          >
            {!ready && (
              <img
                alt={t.model}
                src={"/room" + zone + ".webp"}
                loading="lazy"
              />
            )}
            {load && !broken && (
              <SceneBoundary fail={fail}>
                <Suspense fallback={null}>
                  <Scene
                    index={zone}
                    angle={angle}
                    scale={scale}
                    fail={fail}
                    onReady={show}
                  />
                </Suspense>
              </SceneBoundary>
            )}
          </div>
          <div className="control">
            {ready ? (
              <>
                <span>
                  <Hand />
                  {t.spin}
                </span>
                <button
                  className="round"
                  onClick={() => setAngle(angle + 0.62)}
                  aria-label={t.turn}
                >
                  <Orbit />
                </button>
                <button
                  className="round"
                  onClick={() => setScale(scale - 0.15)}
                  disabled={scale < 0.76}
                  aria-label={t.out}
                >
                  <ZoomOut />
                </button>
                <button
                  className="round"
                  onClick={() => setScale(scale + 0.15)}
                  disabled={scale > 1.41}
                  aria-label={t.zoom}
                >
                  <ZoomIn />
                </button>
              </>
            ) : !load && !broken ? (
              <button className="btn light" onClick={activate}>
                <Box />
                {t.play}
              </button>
            ) : (
              <span>
                <Box />
                {t.still}
              </span>
            )}
          </div>
        </div>
        <div className="zoneText">
          <div className="zones">
            {t.zones.map(([name], i) => {
              const Icon = icons[i];
              return (
                <button
                  key={i}
                  aria-pressed={i === zone}
                  onClick={() => {
                    setZone(i);
                    setAngle(-0.38);
                    setScale(1);
                  }}
                >
                  <Icon />
                  {name}
                </button>
              );
            })}
          </div>
          <p aria-live="polite">{t.zones[zone][1]}</p>
          <a
            className="btn light"
            href="https://bernusvetki.lv/lv/listing/forest-kids-svetku-telpa-zolitude"
            rel="noreferrer"
            target="_blank"
          >
            <Images />
            {t.photo}
          </a>
          <small>{t.model}</small>
        </div>
      </div>
    </section>
  );
}
