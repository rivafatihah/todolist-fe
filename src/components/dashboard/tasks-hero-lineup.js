import {
  Coffee,
  CREAM,
  CurlyHair,
  BeanieHair,
  BunHair,
  Figure,
  Headphones,
  INK,
  FOREST,
  LAVENDER,
  LAVENDER_MID,
  LAVENDER_PALE,
  OpenNotebook,
  PAPER,
  Pencil,
  Plant,
  SAGE,
  SAGE_DEEP,
  SAGE_MID,
  ShortHair,
  SKIN_1,
  SKIN_2,
  SKIN_3,
  Sparkle,
  TERRA,
  TERRA_PALE,
  WavyHair,
} from '../landing/HeroIllustration';

function Stage({ id, shadow = 46, children }) {
  return (
    <svg
      viewBox="0 0 150 200"
      fill="none"
      aria-hidden="true"
      focusable="false"
      preserveAspectRatio="xMidYMax meet"
      className={`tasks-lineup-character tasks-lineup-character-${id}`}
    >
      <ellipse cx="75" cy="194" rx={shadow} ry="5.5" fill={INK} opacity="0.06" />
      <g className="tasks-lineup-body">{children}</g>
    </svg>
  );
}

function LineupBackdrop() {
  return (
    <div className="tasks-lineup-backdrop" aria-hidden="true">
      <svg
        viewBox="0 0 1200 240"
        fill="none"
        preserveAspectRatio="xMidYMax slice"
        className="tasks-lineup-backdrop-art"
      >
        <defs>
          <linearGradient
            id="tasks-lineup-floor-fade"
            x1="600"
            y1="188"
            x2="600"
            y2="240"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor={SAGE} stopOpacity="0" />
            <stop offset="0.55" stopColor={SAGE} stopOpacity="0.46" />
            <stop offset="1" stopColor={SAGE_MID} stopOpacity="0.86" />
          </linearGradient>
        </defs>

        <rect width="1200" height="240" fill="url(#tasks-lineup-floor-fade)" />

        <path
          d="M332 240V126C332 53 452 12 600 12s268 41 268 114v114Z"
          fill={PAPER}
          fillOpacity="0.35"
        />
        <circle cx="600" cy="108" r="56" fill={LAVENDER_PALE} opacity="0.62" />
        <path
          d="M364 240V136C364 78 474 44 600 44s236 34 236 92v104"
          stroke={LAVENDER}
          strokeOpacity="0.18"
          strokeWidth="1.8"
          strokeDasharray="2 10"
          strokeLinecap="round"
        />

        <path
          d="M125 204c155-6 315-9 475-9s320 3 475 9"
          stroke={LAVENDER}
          strokeOpacity="0.22"
          strokeWidth="2"
          strokeDasharray="2 13"
          strokeLinecap="round"
        />

        <ellipse cx="600" cy="229" rx="438" ry="18" fill={SAGE} fillOpacity="0.62" />
        <path
          d="M174 229c140-4 283-6 426-6s286 2 426 6"
          stroke={FOREST}
          strokeOpacity="0.14"
          strokeWidth="2"
          strokeLinecap="round"
        />

        <g className="tasks-lineup-backdrop-side" opacity="0.58">
          <Plant x={130} y={192} scale={0.95} />
        </g>
        <g className="tasks-lineup-backdrop-side" opacity="0.58">
          <Plant x={1065} y={194} scale={0.82} />
        </g>

        <g className="tasks-lineup-backdrop-side" transform="rotate(-5 168 62)" opacity="0.66">
          <rect
            x="136"
            y="34"
            width="64"
            height="58"
            rx="5"
            fill={PAPER}
            stroke={INK}
            strokeOpacity="0.16"
            strokeWidth="2"
          />
          <circle cx="154" cy="54" r="5" fill={TERRA_PALE} />
          <path
            d="M146 74c9-12 18-13 26-4 7-8 16-7 21 4"
            stroke={SAGE_DEEP}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <rect x="158" y="27" width="22" height="10" rx="2" fill={LAVENDER_MID} fillOpacity="0.8" />
        </g>

        <g className="tasks-lineup-bg-sparkle">
          <Sparkle x={238} y={86} scale={0.9} color={LAVENDER} />
        </g>
        <g className="tasks-lineup-bg-sparkle" style={{ animationDelay: '2.4s' }}>
          <Sparkle x={956} y={128} scale={0.72} color={FOREST} />
        </g>
        <circle cx="1076" cy="106" r="2.4" fill={LAVENDER} opacity="0.35" />
        <circle cx="252" cy="152" r="2.2" fill={TERRA} opacity="0.4" />
      </svg>
    </div>
  );
}

function CurlyCharacter() {
  return (
    <Stage id={1} shadow={44}>
      <g className="tasks-lineup-sparkle" style={{ animationDelay: '0.8s' }}>
        <Sparkle x={123} y={30} scale={0.7} color={LAVENDER} />
      </g>
      <g className="tasks-lineup-plant">
        <Plant x={130} y={174} scale={0.42} />
      </g>
      <Figure
        x={75}
        y={58}
        scale={0.64}
        skin={SKIN_2}
        shirt={SAGE_MID}
        hair={<CurlyHair />}
        arms={
          <>
            <g strokeLinecap="round" fill="none">
              <path d="M-48 104c-26-16-38-42-32-66" stroke={INK} strokeWidth="25" />
              <path d="M-48 104c-26-16-38-42-32-66" stroke={SKIN_2} strokeWidth="20" />
              <path d="M-48 104c-12-8-20-18-25-30" stroke={INK} strokeWidth="25" />
              <path d="M-48 104c-12-8-20-18-25-30" stroke={SAGE_MID} strokeWidth="21" />
              <circle cx="-82" cy="34" r="11" fill={SKIN_2} stroke={INK} strokeWidth="2.4" />
            </g>
            <g className="tasks-lineup-pencil">
              <Pencil x={-96} y={26} rotate={-58} scale={0.7} />
            </g>
          </>
        }
      />
    </Stage>
  );
}

function WavyCharacter() {
  return (
    <Stage id={2} shadow={48}>
      <g className="tasks-lineup-sparkle" style={{ animationDelay: '2.1s' }}>
        <Sparkle x={25} y={26} scale={0.78} color={FOREST} />
      </g>
      <circle cx="20" cy="128" r="2.6" fill={LAVENDER} opacity="0.45" />
      <Figure
        x={75}
        y={60}
        scale={0.63}
        skin={SKIN_3}
        shirt={LAVENDER_MID}
        hair={<WavyHair />}
        arms={
          <>
            <g strokeLinecap="round" fill="none">
              <path d="M46 108c14-6 22-16 26-28" stroke={INK} strokeWidth="24" />
              <path d="M46 108c14-6 22-16 26-28" stroke={SKIN_3} strokeWidth="19" />
              <path d="M46 108c8-2 14-8 18-14" stroke={INK} strokeWidth="24" />
              <path d="M46 108c8-2 14-8 18-14" stroke={LAVENDER_MID} strokeWidth="20" />
              <circle cx="76" cy="74" r="10" fill={SKIN_3} stroke={INK} strokeWidth="2.4" />
            </g>
            <Coffee x={104} y={84} scale={0.74} fill={CREAM} />
          </>
        }
      />
    </Stage>
  );
}

function BunCharacter() {
  return (
    <Stage id={3} shadow={46}>
      <g className="tasks-lineup-sparkle" style={{ animationDelay: '1.4s' }}>
        <Sparkle x={129} y={34} scale={0.64} color={TERRA} />
      </g>
      <Figure
        x={75}
        y={66}
        scale={0.58}
        skin={SKIN_1}
        shirt={TERRA_PALE}
        hair={<BunHair />}
        accessory={<OpenNotebook x={0} y={136} scale={0.62} />}
        arms={
          <>
            <g strokeLinecap="round" fill="none">
              <path d="M-46 112c-4 8-6 16-4 24" stroke={INK} strokeWidth="23" />
              <path d="M-46 112c-4 8-6 16-4 24" stroke={SKIN_1} strokeWidth="18" />
              <path d="M46 112c4 8 6 16 4 24" stroke={INK} strokeWidth="23" />
              <path d="M46 112c4 8 6 16 4 24" stroke={SKIN_1} strokeWidth="18" />
              <circle cx="-38" cy="138" r="9" fill={SKIN_1} stroke={INK} strokeWidth="2.2" />
              <circle cx="38" cy="138" r="9" fill={SKIN_1} stroke={INK} strokeWidth="2.2" />
            </g>
            <g className="tasks-lineup-pencil">
              <Pencil x={42} y={126} rotate={-52} scale={0.6} />
            </g>
          </>
        }
      />
    </Stage>
  );
}

function ShortHairCharacter() {
  return (
    <Stage id={4} shadow={46}>
      <g transform="rotate(7 126 38)">
        <rect x="111" y="20" width="30" height="33" rx="4" fill={SAGE_MID} stroke={INK} strokeWidth="2" />
        <path d="M117 30h18M117 36h13" stroke={SAGE_DEEP} strokeWidth="2" strokeLinecap="round" />
      </g>
      <g className="tasks-lineup-sparkle" style={{ animationDelay: '0.3s' }}>
        <Sparkle x={25} y={42} scale={0.58} color={LAVENDER} />
      </g>
      <Figure
        x={75}
        y={52}
        scale={0.64}
        skin={SKIN_2}
        shirt={SAGE_DEEP}
        hair={<ShortHair />}
        glasses
        accessory={<Headphones />}
        arms={
          <g strokeLinecap="round" fill="none">
            <path d="M-44 106c-16-8-26-20-30-34" stroke={INK} strokeWidth="23" />
            <path d="M-44 106c-16-8-26-20-30-34" stroke={SKIN_2} strokeWidth="18" />
            <circle cx="-77" cy="68" r="9" fill={SKIN_2} stroke={INK} strokeWidth="2.2" />
          </g>
        }
      />
    </Stage>
  );
}

function BeanieCharacter() {
  return (
    <Stage id={5} shadow={42}>
      <g className="tasks-lineup-plant">
        <Plant x={124} y={176} scale={0.4} />
      </g>
      <g className="tasks-lineup-sparkle" style={{ animationDelay: '2.6s' }}>
        <Sparkle x={20} y={30} scale={0.62} color={FOREST} />
      </g>
      <Figure
        x={75}
        y={60}
        scale={0.62}
        skin={SKIN_3}
        shirt={SAGE}
        hair={<BeanieHair />}
        arms={
          <g strokeLinecap="round" fill="none">
            <path d="M-40 106c-8 14-12 28-12 40" stroke={INK} strokeWidth="22" />
            <path d="M-40 106c-8 14-12 28-12 40" stroke={SKIN_3} strokeWidth="17" />
            <path d="M-40 106c-4 8-8 16-10 24" stroke={INK} strokeWidth="22" />
            <path d="M-40 106c-4 8-8 16-10 24" stroke={SAGE} strokeWidth="18" />
          </g>
        }
      />
    </Stage>
  );
}

export default function TasksHeroLineup() {
  return (
    <div className="tasks-lineup">
      <LineupBackdrop />
      <CurlyCharacter />
      <WavyCharacter />
      <BunCharacter />
      <ShortHairCharacter />
      <BeanieCharacter />
    </div>
  );
}
