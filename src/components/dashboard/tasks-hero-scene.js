const INK = 'var(--art-ink)';
const FOREST = 'var(--art-forest)';
const SAGE = 'var(--art-sage)';
const SAGE_MID = 'var(--art-sage-mid)';
const SAGE_DEEP = 'var(--art-sage-deep)';
const LILAC = 'var(--art-lavender)';
const LILAC_PALE = 'var(--art-lavender-pale)';
const LILAC_MID = 'var(--art-lavender-mid)';
const PAPER = 'var(--art-paper)';
const WOOD = 'var(--art-wood)';
const WOOD_DARK = 'var(--art-wood-dark)';
const TERRA = 'var(--art-terra)';
const TERRA_PALE = 'var(--art-terra-pale)';
const SKIN = 'var(--art-skin-1)';
const SKIN_SHADOW = 'var(--art-skin-2)';
const HAIR = 'var(--art-hair-brown)';
const BLUSH = 'var(--art-blush)';

function Sparkle({ x, y, scale = 1, delay = '0s', color = LILAC }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        className="scene-sparkle"
        style={{ animationDelay: delay }}
        d="M0-10 2.4-2.4 10 0 2.4 2.4 0 10-2.4 2.4-10 0-2.4-2.4Z"
        fill={color}
      />
    </g>
  );
}

function ChecklistRow({ y, checked = false, delay = '0s' }) {
  return (
    <g>
      <rect
        x="330"
        y={y}
        width="19"
        height="19"
        rx="5.5"
        fill={checked ? SAGE_MID : PAPER}
        stroke={INK}
        strokeWidth="2"
      />
      {checked && (
        <path
          d={`M335 ${y + 9.5}l4 4 8-10`}
          className="scene-check"
          style={{ animationDelay: delay }}
          pathLength="1"
          stroke={FOREST}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      <path
        d={`M362 ${y + 5}h${checked ? 72 : 58}`}
        stroke={checked ? FOREST : INK}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity={checked ? 0.55 : 0.28}
      />
      <path
        d={`M362 ${y + 13}h${checked ? 46 : 66}`}
        stroke={LILAC_MID}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  );
}

export default function TasksHeroScene({ className = '' }) {
  return (
    <svg
      viewBox="0 0 520 360"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`tasks-hero-scene ${className}`}
    >
      <ellipse cx="268" cy="198" rx="238" ry="146" fill={LILAC_PALE} opacity="0.32" />
      <path
        d="M84 94c98-48 218-52 348-10"
        stroke={LILAC}
        strokeWidth="2"
        strokeDasharray="2 12"
        strokeLinecap="round"
        opacity="0.42"
      />
      <circle cx="102" cy="204" r="3" fill={LILAC} opacity="0.5" />
      <circle cx="446" cy="132" r="2.4" fill={FOREST} opacity="0.45" />
      <circle cx="482" cy="176" r="3.4" fill={TERRA} opacity="0.35" />

      <g>
        <circle cx="62" cy="76" r="30" fill={PAPER} stroke={INK} strokeWidth="2.4" />
        <circle cx="62" cy="76" r="22" stroke={LILAC} strokeWidth="1.4" strokeDasharray="2 6" opacity="0.5" />
        <path d="M62 76l-8-10M62 76l11-6" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="62" cy="76" r="2.6" fill={FOREST} />
        <path d="M31 62l4 4M93 62l-4 4" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      </g>

      <g className="scene-sticky-in">
        <g className="scene-sticky">
          <g transform="rotate(9 482 62)">
            <rect x="458" y="34" width="48" height="50" rx="6" fill={SAGE_MID} stroke={INK} strokeWidth="2" />
            <path d="M468 52h26M468 60h18" stroke={FOREST} strokeWidth="2" strokeLinecap="round" opacity="0.42" />
            <path d="M498 84l8-8v8Z" fill={PAPER} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          </g>
        </g>
      </g>

      <g className="scene-plant-in">
        <g className="scene-leaf">
          <path d="M88 278c-3-31 2-56 8-80" stroke={FOREST} strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M86 236c-15-2-24-10-28-25 15-2 25 6 30 19Z"
            fill={SAGE_DEEP}
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M92 220c12-5 20-14 22-28-14-1-24 8-28 21Z"
            fill={SAGE_MID}
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M100 196c4-14 14-22 28-23 0 14-10 24-25 26Z"
            fill={SAGE}
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M84 258c-12 1-21-5-26-16 12-3 21 2 26 10Z"
            fill={SAGE}
            stroke={INK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M57 277c-4-10-2-17 4-24" stroke={FOREST} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
        </g>
        <path
          d="M64 271h48l-5 29c-1 5-4 8-9 8H78c-5 0-8-3-9-8Z"
          fill={TERRA_PALE}
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <rect x="59" y="266" width="58" height="10" rx="5" fill={TERRA_PALE} stroke={INK} strokeWidth="2.2" />
        <path d="M68 281h40" stroke={TERRA} strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
      </g>

      <g className="scene-character-in">
        <g className="scene-character">
          <path
            d="M169 205C144 207 126 218 118 238c-7 15-9 38-10 60h142c-1-22-3-45-10-60-8-20-26-31-51-33-7 5-13 5-20 0Z"
            fill={SAGE}
            stroke={INK}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <path d="M168 187h24v27h-24Z" fill={SKIN} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M166 207c9 7 20 7 29 0" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.32" />
          <g className="scene-head">
            <circle cx="141" cy="158" r="7" fill={SKIN_SHADOW} stroke={INK} strokeWidth="2" />
            <circle cx="180" cy="153" r="41" fill={SKIN} stroke={INK} strokeWidth="2.6" />
            <path
              d="M140 149c-3-27 13-48 39-49 24-1 41 14 43 35 1 13-2 25-7 34-2-12-7-22-15-29-8 8-22 13-40 12-9 0-16-2-22-6 1 5 2 9 3 12Z"
              fill={HAIR}
              stroke={INK}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <circle cx="148" cy="104" r="15" fill={HAIR} stroke={INK} strokeWidth="2.4" />
            <circle cx="157" cy="115" r="4" fill={LILAC} stroke={INK} strokeWidth="1.6" />
            <path d="M159 118c9 4 15 10 18 18" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.25" />
            <circle className="scene-eye" cx="188" cy="158" r="2.8" fill={INK} />
            <circle className="scene-eye" cx="207" cy="158" r="2.8" fill={INK} />
            <path d="M190 175c5 4 12 4 17 0" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="169" cy="173" r="4.5" fill={BLUSH} opacity="0.42" />
            <circle cx="215" cy="173" r="4.5" fill={BLUSH} opacity="0.42" />
          </g>
          <path d="M204 216c7 2 12 5 16 9" stroke={INK} strokeWidth="2" strokeLinecap="round" opacity="0.18" />
        </g>
      </g>

      <ellipse cx="264" cy="350" rx="178" ry="8" fill={INK} opacity="0.05" />
      <path d="M62 318v30M458 318v30" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M58 318h8M454 318h8" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <rect x="24" y="298" width="472" height="20" rx="10" fill={WOOD} stroke={INK} strokeWidth="2.4" />
      <path d="M44 307h432" stroke={WOOD_DARK} strokeWidth="2" strokeLinecap="round" opacity="0.8" />

      <g className="scene-cup-in">
        <path
          className="scene-steam"
          style={{ animationDelay: '0s' }}
          d="M254 262c-6-8 5-13 0-21"
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.4"
        />
        <path
          className="scene-steam"
          style={{ animationDelay: '1.2s' }}
          d="M266 264c-5-7 5-12 0-19"
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.32"
        />
        <path
          d="M246 274h28l-3 23c-.5 3-2.5 4-5.5 4h-11c-3 0-5-1-5.5-4Z"
          fill={SAGE_MID}
          stroke={INK}
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
        <ellipse cx="260" cy="274" rx="15" ry="4.5" fill="var(--art-hair-brown)" stroke={INK} strokeWidth="2" />
        <path d="M274 280h5a7 7 0 0 1 0 13h-5" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M248 292h24" stroke={PAPER} strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      </g>

      <g className="scene-paper-in">
        <g transform="rotate(-2.4 393 178)">
          <rect
            x="294"
            y="70"
            width="178"
            height="220"
            rx="16"
            fill={LILAC_MID}
            stroke={INK}
            strokeWidth="2.4"
            transform="rotate(4 383 180)"
          />
          <rect x="304" y="62" width="178" height="224" rx="16" fill={PAPER} stroke={INK} strokeWidth="2.4" />
          <path d="M324 84h56" stroke={LILAC} strokeWidth="5" strokeLinecap="round" opacity="0.7" />
          <path d="M324 99h98" stroke={INK} strokeWidth="2.6" strokeLinecap="round" opacity="0.55" />
          <path d="M324 111h64" stroke={LILAC_MID} strokeWidth="2.2" strokeLinecap="round" />
          <ChecklistRow y={132} checked delay="1.05s" />
          <ChecklistRow y={160} checked delay="1.25s" />
          <ChecklistRow y={188} checked delay="1.45s" />
          <ChecklistRow y={216} />
          <path d="M340 252c9-5 18-3 24 4" stroke={FOREST} strokeWidth="2.2" strokeLinecap="round" opacity="0.4" />
        </g>
      </g>

      <g className="scene-sticker-in">
        <g className="scene-sticker">
          <g transform="rotate(-8 462 248)">
            <circle cx="462" cy="248" r="27" fill={LILAC} stroke={PAPER} strokeWidth="3.4" />
            <circle cx="462" cy="248" r="20" stroke={PAPER} strokeWidth="1.2" strokeDasharray="2 5" opacity="0.5" />
            <path d="m451 248 7 8 14-17" stroke={PAPER} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      </g>

      <g className="scene-arm-in">
        <path d="M213 226c17 1 31 6 44 13" stroke={INK} strokeWidth="23" strokeLinecap="round" />
        <path d="M213 226c17 1 31 6 44 13" stroke={SAGE} strokeWidth="17" strokeLinecap="round" />
        <path d="M252 238c19 3 38 9 56 16" stroke={INK} strokeWidth="16" strokeLinecap="round" />
        <path d="M252 238c19 3 38 9 56 16" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
        <circle cx="313" cy="254" r="9" fill={SKIN} stroke={INK} strokeWidth="2.4" />
        <path d="M309 247c5 2 8 5 9 9" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.3" />
      </g>

      <g className="scene-pencil-in">
        <g className="scene-pencil">
          <g transform="rotate(-34 314 254)">
            <rect x="314" y="247" width="62" height="14" rx="4" fill={LILAC_MID} stroke={INK} strokeWidth="2" />
            <path d="M376 247l18 7-18 7Z" fill={WOOD} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
            <path d="M390 252l6 2-6 2Z" fill={INK} />
            <path d="M328 247v14M336 250h18" stroke={LILAC} strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
            <rect x="306" y="247" width="10" height="14" rx="3" fill={TERRA} stroke={INK} strokeWidth="1.8" />
          </g>
        </g>
      </g>

      <Sparkle x={252} y={52} scale={0.9} delay="0s" />
      <Sparkle x={128} y={132} scale={0.58} delay="1.4s" color={FOREST} />
      <Sparkle x={462} y={128} scale={0.5} delay="2.2s" />
      <circle className="scene-sparkle" style={{ animationDelay: '0.8s' }} cx="292" cy="42" r="2.4" fill={LILAC} />
      <circle className="scene-sparkle" style={{ animationDelay: '2.8s' }} cx="490" cy="292" r="2.8" fill={FOREST} />
    </svg>
  );
}

export function TasksEmptyScene({ className = '' }) {
  return (
    <svg
      viewBox="0 0 300 210"
      fill="none"
      aria-hidden="true"
      focusable="false"
      className={`tasks-hero-scene tasks-empty-scene ${className}`}
    >
      <ellipse cx="152" cy="112" rx="130" ry="82" fill={LILAC_PALE} opacity="0.38" />
      <path
        d="M42 66c63-36 151-40 224-8"
        stroke={LILAC}
        strokeWidth="1.8"
        strokeDasharray="2 10"
        strokeLinecap="round"
        opacity="0.42"
      />

      <g className="scene-plant-in">
        <g className="scene-leaf">
          <path d="M44 174c-2-20 2-35 7-50" stroke={FOREST} strokeWidth="2" strokeLinecap="round" />
          <path
            d="M44 151c-10-1-17-7-20-17 10-1 17 4 20 13Z"
            fill={SAGE_MID}
            stroke={INK}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M49 140c8-4 13-10 14-20-9-1-16 5-19 14Z"
            fill={SAGE_DEEP}
            stroke={INK}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M54 126c3-9 9-14 18-15 0 9-6 16-16 18Z"
            fill={SAGE}
            stroke={INK}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </g>
        <path
          d="M28 169h32l-4 20c-.5 3-2.5 5-6 5H38c-3.5 0-5.5-2-6-5Z"
          fill={TERRA_PALE}
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="24" y="165" width="40" height="8" rx="4" fill={TERRA_PALE} stroke={INK} strokeWidth="2" />
      </g>

      <g className="scene-character-in">
        <g className="scene-character">
          <path
            d="M62 135c-13 4-22 15-26 29-2 9-3 18-3 26h92v-55H62Z"
            fill={SAGE}
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M78 130h16v15H78Z" fill={SKIN} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <g className="scene-head">
            <circle cx="86" cy="108" r="31" fill={SKIN} stroke={INK} strokeWidth="2.2" />
            <path
              d="M55 103c-2-20 10-35 29-36 18-1 30 10 32 26 1 10-1 19-5 26-2-9-5-16-11-22-7 6-17 9-30 9-7 0-12-1-16-4 1 4 1 7 1 9Z"
              fill={HAIR}
              stroke={INK}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <circle cx="62" cy="72" r="11" fill={HAIR} stroke={INK} strokeWidth="2" />
            <circle cx="69" cy="80" r="3" fill={LILAC} stroke={INK} strokeWidth="1.4" />
            <circle className="scene-eye" cx="92" cy="112" r="2.2" fill={INK} />
            <circle className="scene-eye" cx="106" cy="112" r="2.2" fill={INK} />
            <path d="M94 123c4 3 9 3 13 0" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="78" cy="121" r="3.4" fill={BLUSH} opacity="0.42" />
            <circle cx="113" cy="121" r="3.4" fill={BLUSH} opacity="0.42" />
          </g>
        </g>
      </g>

      <ellipse cx="156" cy="197" rx="110" ry="5" fill={INK} opacity="0.05" />
      <rect x="20" y="188" width="260" height="10" rx="5" fill={WOOD} stroke={INK} strokeWidth="2" />
      <path d="M42 198v8M258 198v8" stroke={INK} strokeWidth="2" strokeLinecap="round" />

      <g className="scene-sticky-in">
        <g className="scene-sticky">
          <g transform="rotate(8 265 28)">
            <rect x="246" y="6" width="38" height="42" rx="5" fill={SAGE_MID} stroke={INK} strokeWidth="1.8" />
            <path d="M255 20h20M255 27h13" stroke={FOREST} strokeWidth="1.8" strokeLinecap="round" opacity="0.42" />
          </g>
        </g>
      </g>

      <g className="scene-paper-in">
        <g transform="rotate(-2 198 105)">
          <rect
            x="134"
            y="28"
            width="146"
            height="160"
            rx="13"
            fill={LILAC_MID}
            stroke={INK}
            strokeWidth="2.2"
            transform="rotate(4 207 108)"
          />
          <rect x="124" y="22" width="146" height="164" rx="13" fill={PAPER} stroke={INK} strokeWidth="2.2" />
          <path d="M144 42h46" stroke={LILAC} strokeWidth="4" strokeLinecap="round" opacity="0.68" />
          <path d="M144 55h78" stroke={INK} strokeWidth="2.2" strokeLinecap="round" opacity="0.48" />
          <path d="M144 66h50" stroke={LILAC_MID} strokeWidth="2" strokeLinecap="round" />
          {[88, 113, 138, 163].map((y) => (
            <g key={y}>
              <rect x="146" y={y} width="17" height="17" rx="5" fill={PAPER} stroke={INK} strokeWidth="1.8" />
              <path
                d={`M174 ${y + 4}h64M174 ${y + 12}h44`}
                stroke={LILAC_MID}
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            </g>
          ))}
          <path d="M150 178c7-4 14-3 19 2" stroke={FOREST} strokeWidth="1.8" strokeLinecap="round" opacity="0.35" />
        </g>
      </g>

      <g className="scene-arm-in">
        <path d="M104 146c12-8 24-14 37-18" stroke={INK} strokeWidth="14" strokeLinecap="round" />
        <path d="M104 146c12-8 24-14 37-18" stroke={SKIN} strokeWidth="9" strokeLinecap="round" />
        <circle cx="144" cy="127" r="7" fill={SKIN} stroke={INK} strokeWidth="2" />
      </g>

      <Sparkle x={116} y={40} scale={0.65} delay="0s" />
      <Sparkle x={282} y={112} scale={0.45} delay="1.6s" />
      <Sparkle x={34} y={112} scale={0.4} delay="2.4s" color={FOREST} />
    </svg>
  );
}
