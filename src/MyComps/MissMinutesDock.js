import React, { useEffect, useRef, useState } from "react";
import { MM_POKE_EVENT, pokeMissMinutes } from "../missMinutes/events";
import { VARIANT_EVENT } from "../theme";
import MissMinutes from "./MissMinutes";

/**
 * Miss Minutes in the bottom-right corner. Click her and she hops or takes
 * a little walk. She only speaks when Variant (Loki) mode switches, with one
 * short line that goes away by itself. Motion is CSS (.mm-motion in App.css)
 * and is off for reduced motion.
 */
const MOVE_MS = 1100;
const LINE_MS = 5000;

const MissMinutesDock = () => {
  const [move, setMove] = useState({ name: "idle", key: 0 });
  const [line, setLine] = useState("");
  const moveTimer = useRef(null);
  const lineTimer = useRef(null);
  const pokes = useRef(0);

  useEffect(() => {
    const act = (name) => {
      window.clearTimeout(moveTimer.current);
      setMove((m) => ({ name, key: m.key + 1 }));
      moveTimer.current = window.setTimeout(
        () => setMove((m) => ({ name: "idle", key: m.key + 1 })),
        MOVE_MS
      );
    };
    const onPoke = () => {
      act(pokes.current % 2 ? "walk" : "hop");
      pokes.current += 1;
    };
    const onVariant = (e) => {
      act("hop");
      setLine(
        e.detail
          ? "Nexus event detected! There's a Loki on the loose."
          : "Timeline restored. For all time. Always."
      );
      window.clearTimeout(lineTimer.current);
      lineTimer.current = window.setTimeout(() => setLine(""), LINE_MS);
    };
    window.addEventListener(MM_POKE_EVENT, onPoke);
    window.addEventListener(VARIANT_EVENT, onVariant);
    return () => {
      window.removeEventListener(MM_POKE_EVENT, onPoke);
      window.removeEventListener(VARIANT_EVENT, onVariant);
      window.clearTimeout(moveTimer.current);
      window.clearTimeout(lineTimer.current);
    };
  }, []);

  return (
    <div className="mm-dock">
      <div role="status">{line && <p className="mm-line">{line}</p>}</div>
      <button
        type="button"
        className="mm-dock-btn"
        onClick={pokeMissMinutes}
        aria-label="Miss Minutes"
      >
        <span className="mm-figure">
          <span className={"mm-motion is-" + move.name} key={move.key}>
            <span className="mm-scale">
              <MissMinutes />
            </span>
          </span>
        </span>
      </button>
    </div>
  );
};

export default MissMinutesDock;
