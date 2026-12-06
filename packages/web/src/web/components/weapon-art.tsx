import type { Weapon } from "../game/weapons";
import { assetsFor } from "../game/assets";
export function WeaponArt({ weapon: w, large = false }: { weapon: Weapon; large?: boolean }) {
  const pistol = w.category === "Pistols";
  const bow = w.kind === "Bow" || w.kind === "Crossbow";
  const v = w.variant;
  const photo = assetsFor(w).photo;
  if (photo) return <figure className={large ? "weapon-photo large" : "weapon-photo"}>
    <img src={photo.path} alt={`${photo.identity} — real photograph${photo.match === "family" ? ", family reference" : ""}`} loading="lazy" />
    <figcaption>{photo.match === "family" ? "Family photo" : "Real photo"} · {photo.identity}</figcaption>
  </figure>;
  return (
    <figure className="schematic-art">
    <svg
      viewBox="0 0 300 110"
      className={large ? "weapon-art large" : "weapon-art"}
      aria-label={`${w.name} silhouette`}
    >
      <defs>
        <linearGradient id={`metal-${w.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={w.color} />
          <stop offset="1" stopColor="#4a504d" />
        </linearGradient>
      </defs>
      <g stroke="#171a19" strokeWidth="2" strokeLinejoin="round" fill={`url(#metal-${w.id})`}>
        {bow ? (
          w.kind === "Bow" ? (
            <>
              <path
                d={`M115 12 Q${195 + v * 10} 55 115 100 L125 92 Q${174 + v * 10} 55 125 20 Z`}
              />
              <path d="M117 12 L102 55 L117 100" fill="none" stroke="#9a9f92" strokeWidth="1" />
              <path d="M85 55 H223 M219 52 L229 55 L219 58" stroke="#a5ab98" />
              <rect x="148" y="41" width="10" height="28" rx="3" />
              {v === 1 && (
                <>
                  <circle cx="119" cy="15" r="9" fill="#414845" />
                  <circle cx="119" cy="96" r="9" fill="#414845" />
                </>
              )}
            </>
          ) : (
            <>
              <path d="M55 57 L72 41 H191 V56 H109 L85 81 H53 Z" />
              <path d="M151 13 Q203 51 151 95 L171 83 Q208 53 170 27 Z" />
              <path d="M150 13 L116 52 L150 95" fill="none" stroke="#919a88" />
              <path d="M94 49 H239" stroke="#b9b5a1" />
            </>
          )
        ) : pistol ? (
          <>
            <path
              d={`M97 31 H${203 + v * 8} L${213 + v * 8} 46 H119 L106 86 H80 L92 49 H85 V35 Z`}
            />
            <path d="M92 52 L119 53 L107 87 H81 Z" fill="#303633" />
            <rect x="117" y="35" width={80 + v * 8} height="9" fill="#7c817b" />
            {v === 4 && <circle cx="137" cy="48" r="15" fill="#505951" />}
            <path d="M114 52 Q135 69 138 50" fill="none" />
          </>
        ) : (
          <>
            <path
              d={`M20 40 L66 45 L82 34 H160 L177 39 H${226 + v * 2} V54 H158 L131 59 H80 L62 67 L20 69 Z`}
            />
            <path d="M78 54 L102 57 L93 87 H75 Z" fill="#343b36" />
            <path d={`M117 56 L${139 + (v % 3) * 4} 56 L145 86 L122 82 Z`} fill="#414943" />
            <path d="M81 52 Q94 70 105 53" fill="none" />
            <rect x="160" y="37" width={57 + (v % 4) * 6} height="17" rx="2" />
            <path d={`M${215 + (v % 4) * 6} 41 H274 V48 H218`} fill="#424a44" />
            <rect x="271" y="39" width="13" height="10" />
            <path
              d="M84 30 H153 M178 31 V37 M254 35 V41"
              fill="none"
              stroke="#919887"
              strokeWidth="3"
            />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <path key={i} d={`M${169 + i * 7} 41 V50`} stroke="#2d3430" />
            ))}
            {w.category === "Sniper rifles" && (
              <>
                <rect x="103" y="15" width="66" height="14" rx="7" fill="#434b44" />
                <path d="M119 28 V35 M153 28 V35" strokeWidth="4" />
              </>
            )}
            {w.category === "Machine guns" && (
              <rect x="110" y="52" width="45" height="33" rx="2" fill="#646d54" />
            )}
            {w.category === "Shotguns" && (
              <rect x="169" y="53" width="57" height="9" rx="3" fill="#3b433c" />
            )}
          </>
        )}
      </g>
    </svg>
    <figcaption>Photo unavailable · schematic illustration</figcaption>
    </figure>
  );
}
