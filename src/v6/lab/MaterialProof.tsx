import { useState, type CSSProperties } from 'react';

/** One directional light across the cobalt grip. Pure CSS: gradients and a shadow computed from the angle. */
export function MaterialProof() {
  const [angle, setAngle] = useState(135);
  const [height, setHeight] = useState(55);
  const rad = (angle * Math.PI) / 180;
  const len = 4 + (100 - height) / 9; // lower light, longer shadow
  const style = {
    '--light': `${angle + 90}deg`,
    '--sx': `${(-Math.cos(rad) * len).toFixed(1)}px`,
    '--sy': `${(Math.sin(rad) * len).toFixed(1)}px`,
    '--blur': `${(4 + len * 0.8).toFixed(1)}px`,
    '--spec': `${(0.25 + height / 250).toFixed(2)}`,
  } as CSSProperties;
  return (
    <div className="mp">
      <div className="mp-stage" style={style}>
        <div className="mp-grip" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="mp-sun" aria-hidden="true" style={{ transform: `rotate(${-angle}deg) translateX(min(30vw, 104px))` }} />
      </div>
      <div className="mp-controls">
        <label>
          Light direction <output>{angle}°</output>
          <input type="range" min={0} max={359} value={angle} onChange={(e) => setAngle(+e.target.value)} />
        </label>
        <label>
          Light height <output>{height}°</output>
          <input type="range" min={15} max={85} value={height} onChange={(e) => setHeight(+e.target.value)} />
        </label>
        <button
          type="button"
          className="chip chip-quiet"
          onClick={() => {
            setAngle(135);
            setHeight(55);
          }}
        >
          Reset
        </button>
      </div>
    </div>
  );
}
