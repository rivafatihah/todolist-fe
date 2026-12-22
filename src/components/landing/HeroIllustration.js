export const INK = 'var(--art-ink)';
export const FOREST = 'var(--art-forest)';
export const SAGE = 'var(--art-sage)';
export const SAGE_MID = 'var(--art-sage-mid)';
export const SAGE_DEEP = 'var(--art-sage-deep)';
export const LAVENDER = 'var(--art-lavender)';
export const LAVENDER_PALE = 'var(--art-lavender-pale)';
export const LAVENDER_MID = 'var(--art-lavender-mid)';
export const PAPER = 'var(--art-paper)';
export const CREAM = 'var(--art-cream)';
export const TERRA = 'var(--art-terra)';
export const TERRA_PALE = 'var(--art-terra-pale)';
export const WOOD = 'var(--art-wood)';
export const WOOD_DARK = 'var(--art-wood-dark)';
export const SKIN_1 = 'var(--art-skin-1)';
export const SKIN_2 = 'var(--art-skin-2)';
export const SKIN_3 = 'var(--art-skin-3)';
export const HAIR_DARK = 'var(--art-hair-dark)';
export const HAIR_BROWN = 'var(--art-hair-brown)';
export const HAIR_AUBURN = 'var(--art-hair-auburn)';
export const BLUSH = 'var(--art-blush)';

export function Eyes() {
  return (
    <g fill={INK}>
      <circle className="hero-eye" cx="-11" cy="7" r="2.4" />
      <circle className="hero-eye" cx="11" cy="7" r="2.4" />
    </g>
  );
}

function Glasses() {
  return (
    <g stroke={INK} strokeWidth="2" fill="none" strokeLinecap="round">
      <circle cx="-11" cy="7" r="8" />
      <circle cx="11" cy="7" r="8" />
      <path d="M-3 7h6M-19 5l-9-3M19 5l9-3" />
    </g>
  );
}

export function Figure({
  x,
  y,
  scale = 1,
  skin = SKIN_1,
  shirt = SAGE,
  hair,
  glasses = false,
  arms = null,
  accessory = null,
  mouth = 'M-6 25 Q0 31 6 25',
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M-14 42h28v28h-28z"
        fill={skin}
        stroke={INK}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M-62 112C-54 80-30 66 0 66s54 14 62 46l8 88H-70z"
        fill={shirt}
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      <path
        d="M-40-2c-4-44 18-62 40-62s44 18 40 62c-2 32-20 52-40 52S-38 30-40-2z"
        fill={skin}
        stroke={INK}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {hair}
      {glasses ? <Glasses /> : <Eyes />}
      <path d={mouth} stroke={INK} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <circle cx="-23" cy="20" r="3.4" fill={BLUSH} opacity="0.45" />
      <circle cx="23" cy="20" r="3.4" fill={BLUSH} opacity="0.45" />
      {accessory}
      {arms}
    </g>
  );
}

export function Sparkle({ x, y, scale = 1, color = LAVENDER }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M0-10 2.4-2.4 10 0 2.4 2.4 0 10-2.4 2.4-10 0-2.4-2.4Z"
      fill={color}
      opacity="0.75"
    />
  );
}

export function Steam({ x, y, scale = 1 }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      className="hero-steam"
      d="M0 0c-7-9 7-15 0-24M10 2c-6-8 6-13 0-21"
      stroke={INK}
      strokeWidth="1.8"
      strokeLinecap="round"
      fill="none"
      opacity="0.55"
    />
  );
}

export function Coffee({ x, y, scale = 1, fill = PAPER }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Steam x={2} y={-14} scale={0.9} />
      <path
        d="M-14-2h28l-4 30a6 6 0 0 1-6 5h-8a6 6 0 0 1-6-5z"
        fill={fill}
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M14 4h6a7 7 0 0 1 0 14h-5" stroke={INK} strokeWidth="2.2" fill="none" />
      <path d="M-9 8h16" stroke={SAGE_MID} strokeWidth="3" strokeLinecap="round" />
    </g>
  );
}

export function OpenNotebook({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path
        d="M-58-16c18-6 39-6 58 0 19-6 40-6 58 0l-4 34c-18-5-37-5-54 0-17-5-36-5-54 0z"
        fill={PAPER}
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M0-16v34" stroke={INK} strokeWidth="2" />
      <path d="M-44-6h28M-44 2h24M-44 10h20M20-6h26M20 2h22M20 10h18" stroke={LAVENDER_MID} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

export function Plant({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-4 6c-2-20 0-36 6-50" stroke={FOREST} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <path d="M0-18c-14-2-22-12-24-26 14-2 24 6 28 20z" fill={SAGE_DEEP} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M4-30c4-14 14-22 28-22 0 14-10 24-24 26z" fill={SAGE_MID} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M2-6c-12 2-22-2-28-12 10-6 20-4 26 4z" fill={SAGE} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M-18 6h36l-5 34a7 7 0 0 1-7 6h-12a7 7 0 0 1-7-6z" fill={TERRA_PALE} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M-19 12h38" stroke={TERRA} strokeWidth="2.4" />
    </g>
  );
}

function Laptop({ x, y, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-62 0h124l10 34H-72z" fill={LAVENDER_PALE} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
      <path d="M-52-48h104a8 8 0 0 1 8 8v40h-120v-40a8 8 0 0 1 8-8z" fill={LAVENDER_MID} stroke={INK} strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx="0" cy="-24" r="9" fill={LAVENDER} opacity="0.85" />
      <path d="M-34 8h68" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

export function CurlyHair({ color = HAIR_DARK }) {
  return (
    <g fill={color} stroke={INK} strokeWidth="2.3" strokeLinejoin="round">
      <path d="M-42-6c-4-46 20-64 42-64s46 18 42 64c-1 14-3 24-7 30-3-12-5-22-11-32-8 8-18 10-26 6-8-4-14-10-18-16-6 12-10 24-12 42-5-6-9-16-10-30z" />
      <circle cx="-39" cy="-26" r="13" />
      <circle cx="39" cy="-26" r="13" />
      <circle cx="0" cy="-64" r="14" />
      <circle cx="-20" cy="-58" r="11" />
      <circle cx="20" cy="-58" r="11" />
    </g>
  );
}

export function WavyHair() {
  return (
    <g fill={HAIR_AUBURN} stroke={INK} strokeWidth="2.3" strokeLinejoin="round">
      <path d="M-44 10c-4-60 20-82 44-82s48 22 44 82l4 50c-8 4-14-4-16-16l2-48c-4 14-10 20-16 22 4-12 4-24 0-34-8 10-18 14-28 10-8-4-14-10-18-18-2 12-4 26-5 38l-1 30c-2 12-8 20-14 16z" />
      <path d="M-24-54c14-12 34-14 48-4" fill="none" stroke={INK} strokeWidth="1.8" opacity="0.3" />
    </g>
  );
}

export function BunHair() {
  return (
    <g fill={HAIR_DARK} stroke={INK} strokeWidth="2.3" strokeLinejoin="round">
      <circle cx="0" cy="-80" r="20" />
      <path d="M-40-8c-4-42 16-58 40-58s44 16 40 58c-2 14-6 24-10 28-2-12-4-20-10-28-8 10-18 14-28 10-8-4-14-10-18-16-4 10-6 20-8 34-4-4-8-14-6-28z" />
      <path d="M-20-80c12-12 28-12 40 0" fill="none" stroke={INK} strokeWidth="2.2" />
    </g>
  );
}

export function ShortHair({ color = HAIR_BROWN }) {
  return (
    <g fill={color} stroke={INK} strokeWidth="2.3" strokeLinejoin="round">
      <path d="M-40-4c-4-46 18-60 40-60s44 14 40 60c-2 10-4 16-8 20-2-12-4-20-10-26-8 8-18 10-28 12-6 2-12 0-16-6-4 8-8 18-10 26-4-6-7-12-8-26z" />
      <path d="M-18-52c10-6 26-6 36 0" fill="none" stroke={INK} strokeWidth="1.8" opacity="0.3" />
    </g>
  );
}

export function BeanieHair() {
  return (
    <g>
      <path
        d="M-38-14c-4-40 16-58 38-58s42 18 38 58z"
        fill={LAVENDER_MID}
        stroke={INK}
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <path d="M-40-16h80" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M-26-30c10-10 42-10 52 0" fill="none" stroke={LAVENDER} strokeWidth="2" strokeLinecap="round" />
      <circle cx="0" cy="-76" r="7" fill={LAVENDER} stroke={INK} strokeWidth="2" />
    </g>
  );
}

export function Headphones() {
  return (
    <g>
      <path d="M-36 96c0-22 16-34 36-34s36 12 36 34" fill="none" stroke={FOREST} strokeWidth="5" strokeLinecap="round" />
      <rect x="-46" y="88" width="16" height="24" rx="7" fill={LAVENDER} stroke={INK} strokeWidth="2" />
      <rect x="30" y="88" width="16" height="24" rx="7" fill={LAVENDER} stroke={INK} strokeWidth="2" />
    </g>
  );
}

export function Pencil({ x, y, rotate = 0, scale = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${scale})`}>
      <path d="M0 0h34l7 5-7 5H0z" fill={PAPER} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M34 0l10 5-10 5z" fill={TERRA} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M3 3h8" stroke={LAVENDER} strokeWidth="1.8" strokeLinecap="round" />
    </g>
  );
}

function DesktopScene() {
  return (
    <svg
      viewBox="0 0 1600 620"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
      className="h-full w-full"
    >
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M-100 328C90 250 250 190 470 218c220 28 290 132 510 116 200-14 320-114 480-120 90-4 160 18 240 46"
          stroke={LAVENDER_PALE}
          strokeWidth="88"
          opacity="0.6"
        />
        <path
          d="M-90 424c210-36 330-112 528-96 182 14 262 102 462 86 180-14 280-94 460-98 120-2 220 34 330 64"
          stroke={SAGE}
          strokeWidth="110"
          opacity="0.92"
        />
        <path
          d="M-100 328C90 250 250 190 470 218c220 28 290 132 510 116 200-14 320-114 480-120"
          stroke={FOREST}
          strokeWidth="2.4"
          opacity="0.22"
          strokeDasharray="3 16"
        />
        <path
          d="M-90 424c210-36 330-112 528-96 182 14 262 102 462 86 180-14 280-94 460-98"
          stroke={LAVENDER}
          strokeWidth="2.2"
          opacity="0.22"
          strokeDasharray="2 12"
        />
        <path
          d="M1430 296c-56-46-44-124 34-128 72-4 92 82 12 104-50 14-88-28-76-64"
          stroke={SAGE}
          strokeWidth="24"
          opacity="0.9"
        />
        <path
          d="M212 280c-46-38-36-100 24-104 58-4 74 66 10 84-40 11-70-24-60-52"
          stroke={LAVENDER_PALE}
          strokeWidth="18"
          opacity="0.95"
        />
      </g>

      <g>
        <g transform="rotate(-7 170 205)">
          <rect x="72" y="92" width="182" height="214" rx="7" fill={PAPER} stroke={INK} strokeWidth="2.4" />
          <path d="M96 132h116" stroke={FOREST} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M96 150h136M96 168h118" stroke={LAVENDER_MID} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="96" y="192" width="18" height="18" rx="4" fill={SAGE_MID} stroke={INK} strokeWidth="1.8" />
          <path d="M100 201l4 4 8-10" stroke={FOREST} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M124 202h92" stroke={INK} strokeWidth="2.2" strokeLinecap="round" opacity="0.4" />
          <rect x="96" y="226" width="18" height="18" rx="4" fill={PAPER} stroke={INK} strokeWidth="1.8" />
          <path d="M124 236h80" stroke={INK} strokeWidth="2.2" strokeLinecap="round" opacity="0.4" />
          <path d="M96 272h108" stroke={SAGE_DEEP} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M96 288h72" stroke={SAGE_DEEP} strokeWidth="2.6" strokeLinecap="round" opacity="0.7" />
        </g>

        <g transform="rotate(8 1390 200)">
          <rect x="1288" y="104" width="196" height="170" rx="7" fill={LAVENDER_PALE} stroke={INK} strokeWidth="2.4" />
          <path d="M1312 140h100" stroke={LAVENDER} strokeWidth="3" strokeLinecap="round" />
          <path d="M1312 158h144M1312 176h120M1312 194h138" stroke={PAPER} strokeWidth="3.4" strokeLinecap="round" />
          <circle cx="1330" cy="230" r="8" fill={SAGE_MID} stroke={INK} strokeWidth="1.8" />
          <path d="M1352 232h88" stroke={PAPER} strokeWidth="3.2" strokeLinecap="round" />
        </g>

        <g transform="rotate(6 300 358)">
          <rect x="250" y="322" width="100" height="76" rx="5" fill={SAGE_MID} stroke={INK} strokeWidth="2.2" />
          <path d="M266 342h66M266 356h52M266 370h60" stroke={FOREST} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        </g>

        <g transform="rotate(-5 1444 328)">
          <rect x="1400" y="298" width="88" height="70" rx="5" fill={PAPER} stroke={INK} strokeWidth="2.2" />
          <path d="M1416 318h54M1416 332h42M1416 346h50" stroke={LAVENDER} strokeWidth="2" strokeLinecap="round" opacity="0.65" />
        </g>
      </g>

      <Figure x={150} y={312} scale={1} skin={SKIN_2} shirt={SAGE_MID} hair={<CurlyHair />}>
        <g strokeLinecap="round" fill="none">
          <path d="M-48 104c-26-16-38-42-32-66" stroke={INK} strokeWidth="25" />
          <path d="M-48 104c-26-16-38-42-32-66" stroke={SKIN_2} strokeWidth="20" />
          <path d="M-48 104c-12-8-20-18-25-30" stroke={INK} strokeWidth="25" />
          <path d="M-48 104c-12-8-20-18-25-30" stroke={SAGE_MID} strokeWidth="21" />
          <circle cx="-82" cy="34" r="11" fill={SKIN_2} stroke={INK} strokeWidth="2.4" />
        </g>
        <Sparkle x={-116} y={8} scale={0.9} color={FOREST} />
      </Figure>

      <Figure x={322} y={346} scale={0.95} skin={SKIN_3} shirt={LAVENDER_MID} hair={<WavyHair />}>
        <g strokeLinecap="round" fill="none">
          <path d="M42 102c18-22 24-42 22-62" stroke={INK} strokeWidth="24" />
          <path d="M42 102c18-22 24-42 22-62" stroke={SKIN_3} strokeWidth="19" />
          <path d="M42 102c10-12 16-24 18-36" stroke={INK} strokeWidth="24" />
          <path d="M42 102c10-12 16-24 18-36" stroke={LAVENDER_MID} strokeWidth="20" />
          <circle cx="66" cy="34" r="10" fill={SKIN_3} stroke={INK} strokeWidth="2.4" />
        </g>
        <Pencil x={54} y={22} rotate={-36} scale={0.9} />
      </Figure>

      <Figure x={1262} y={316} scale={1} skin={SKIN_1} shirt={TERRA_PALE} hair={<BunHair />}>
        <g strokeLinecap="round" fill="none">
          <path d="M46 108c14-6 22-16 26-28" stroke={INK} strokeWidth="24" />
          <path d="M46 108c14-6 22-16 26-28" stroke={SKIN_1} strokeWidth="19" />
          <path d="M46 108c8-2 14-8 18-14" stroke={INK} strokeWidth="24" />
          <path d="M46 108c8-2 14-8 18-14" stroke={TERRA_PALE} strokeWidth="20" />
          <circle cx="76" cy="74" r="10" fill={SKIN_1} stroke={INK} strokeWidth="2.4" />
        </g>
        <Coffee x={94} y={78} scale={0.8} fill={CREAM} />
      </Figure>

      <Figure
        x={1432}
        y={340}
        scale={0.95}
        skin={SKIN_2}
        shirt={SAGE_DEEP}
        hair={<ShortHair />}
        glasses
        accessory={<Headphones />}
      >
        <g strokeLinecap="round" fill="none">
          <path d="M-42 102c-12-18-14-34-8-48" stroke={INK} strokeWidth="23" />
          <path d="M-42 102c-12-18-14-34-8-48" stroke={SKIN_2} strokeWidth="18" />
          <path d="M-42 102c-8-10-12-20-12-30" stroke={INK} strokeWidth="23" />
          <path d="M-42 102c-8-10-12-20-12-30" stroke={SAGE_DEEP} strokeWidth="19" />
          <circle cx="-50" cy="48" r="9" fill={SKIN_2} stroke={INK} strokeWidth="2.4" />
        </g>
      </Figure>

      <Figure x={1552} y={368} scale={0.85} skin={SKIN_3} shirt={CREAM} hair={<BeanieHair />}>
        <g strokeLinecap="round" fill="none">
          <path d="M-40 104c-8 14-12 28-12 40" stroke={INK} strokeWidth="22" />
          <path d="M-40 104c-8 14-12 28-12 40" stroke={SKIN_3} strokeWidth="17" />
          <path d="M-40 104c-4 8-8 16-10 24" stroke={INK} strokeWidth="22" />
          <path d="M-40 104c-4 8-8 16-10 24" stroke={CREAM} strokeWidth="18" />
        </g>
      </Figure>

      <g>
        <path d="M-40 466H1640v82H-40z" fill={WOOD} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M-40 466H1640" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
        <path d="M-40 548H1640v72H-40z" fill={WOOD_DARK} stroke={INK} strokeWidth="2.8" strokeLinejoin="round" />
        <path d="M-40 481H1640" stroke={SAGE} strokeWidth="7" opacity="0.75" />
        <path d="M70 585h160M310 585h180M1420 585h160" stroke={INK} strokeWidth="1.8" strokeLinecap="round" opacity="0.18" />
        <path d="M120 570h220M1240 570h240" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.12" />
      </g>

      <g>
        <Laptop x={310} y={462} scale={0.82} />
        <Coffee x={92} y={456} scale={0.95} />
        <g>
          <path d="M16 458h84v10H16zM24 448h68v10H24z" fill={LAVENDER_PALE} stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M28 470h60" stroke={LAVENDER} strokeWidth="2.2" strokeLinecap="round" />
        </g>
        <Plant x={1390} y={456} scale={1} />
        <Coffee x={1222} y={452} scale={0.9} fill={SAGE_MID} />
        <OpenNotebook x={1510} y={496} scale={0.9} />
        <g>
          <path d="M1480 470h58" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
          <Pencil x={1486} y={462} rotate={-8} scale={0.8} />
        </g>
        <OpenNotebook x={780} y={506} scale={1.25} />
        <Coffee x={966} y={470} scale={1.05} />
        <Plant x={1090} y={470} scale={0.78} />
        <g transform="rotate(-4 640 512)">
          <rect x="600" y="492" width="64" height="52" rx="4" fill={SAGE_MID} stroke={INK} strokeWidth="2" />
          <path d="M612 508h38M612 520h28" stroke={FOREST} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        </g>
      </g>

      <g>
        <Sparkle x={70} y={250} scale={0.7} color={FOREST} />
        <Sparkle x={1210} y={192} scale={0.8} color={LAVENDER} />
        <Sparkle x={1520} y={220} scale={0.6} color={FOREST} />
        <Sparkle x={360} y={440} scale={0.55} color={LAVENDER} />
        <circle cx="244" cy="120" r="4" fill={LAVENDER} opacity="0.6" />
        <circle cx="1338" cy="330" r="4.5" fill={FOREST} opacity="0.45" />
        <path d="M400 160c14-10 28-12 44-6" stroke={TERRA} strokeWidth="2" strokeLinecap="round" opacity="0.55" />
        <path d="M1180 260c12 8 24 10 38 6" stroke={FOREST} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
        <path d="M40 392c16-4 30-2 42 6" stroke={LAVENDER} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        <path d="M1548 402c-14 4-26 2-36-6" stroke={FOREST} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      </g>
    </svg>
  );
}

function MobileScene() {
  return (
    <svg
      viewBox="0 0 760 420"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
      className="h-full w-full"
    >
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M-40 190c110-50 180-82 280-66 100 16 140 84 240 72 90-10 140-66 220-68 44-1 84 14 120 30"
          stroke={LAVENDER_PALE}
          strokeWidth="46"
          opacity="0.6"
        />
        <path
          d="M-30 262c100-26 160-70 256-58 92 12 128 66 224 56 84-8 130-56 206-58 52-1 96 16 138 34"
          stroke={SAGE}
          strokeWidth="58"
          opacity="0.92"
        />
        <path
          d="M-40 190c110-50 180-82 280-66 100 16 140 84 240 72 90-10 140-66 220-68"
          stroke={FOREST}
          strokeWidth="2"
          opacity="0.22"
          strokeDasharray="2 12"
        />
      </g>

      <g transform="rotate(-7 100 96)">
        <rect x="44" y="44" width="112" height="126" rx="5" fill={PAPER} stroke={INK} strokeWidth="2.2" />
        <path d="M60 68h66" stroke={FOREST} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M60 82h78M60 96h62" stroke={LAVENDER_MID} strokeWidth="2.2" strokeLinecap="round" />
        <rect x="60" y="112" width="13" height="13" rx="3" fill={SAGE_MID} stroke={INK} strokeWidth="1.6" />
        <path d="M63 118l3 3 6-7" stroke={FOREST} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M60 140h58" stroke={SAGE_DEEP} strokeWidth="2.2" strokeLinecap="round" />
      </g>

      <g transform="rotate(7 664 110)">
        <rect x="608" y="58" width="104" height="92" rx="5" fill={LAVENDER_PALE} stroke={INK} strokeWidth="2.2" />
        <path d="M622 82h64" stroke={LAVENDER} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M622 96h74M622 110h58" stroke={PAPER} strokeWidth="2.8" strokeLinecap="round" />
      </g>

      <Figure x={128} y={214} scale={0.72} skin={SKIN_2} shirt={SAGE_MID} hair={<CurlyHair />}>
        <g strokeLinecap="round" fill="none">
          <path d="M-48 104c-18-12-26-30-22-48" stroke={INK} strokeWidth="25" />
          <path d="M-48 104c-18-12-26-30-22-48" stroke={SKIN_2} strokeWidth="20" />
          <path d="M-48 104c-8-6-14-14-18-22" stroke={INK} strokeWidth="25" />
          <path d="M-48 104c-8-6-14-14-18-22" stroke={SAGE_MID} strokeWidth="21" />
          <circle cx="-72" cy="54" r="10" fill={SKIN_2} stroke={INK} strokeWidth="2.4" />
        </g>
      </Figure>

      <Figure x={382} y={226} scale={0.74} skin={SKIN_1} shirt={TERRA_PALE} hair={<BunHair />}>
        <g strokeLinecap="round" fill="none">
          <path d="M44 106c12-4 18-12 22-22" stroke={INK} strokeWidth="24" />
          <path d="M44 106c12-4 18-12 22-22" stroke={SKIN_1} strokeWidth="19" />
          <path d="M44 106c6-2 12-6 15-12" stroke={INK} strokeWidth="24" />
          <path d="M44 106c6-2 12-6 15-12" stroke={TERRA_PALE} strokeWidth="20" />
          <circle cx="68" cy="80" r="9" fill={SKIN_1} stroke={INK} strokeWidth="2.4" />
        </g>
        <Coffee x={84} y={82} scale={0.7} fill={CREAM} />
      </Figure>

      <Figure x={636} y={220} scale={0.72} skin={SKIN_3} shirt={LAVENDER_MID} hair={<BeanieHair />} glasses>
        <g strokeLinecap="round" fill="none">
          <path d="M-44 104c-8 10-14 22-16 32" stroke={INK} strokeWidth="23" />
          <path d="M-44 104c-8 10-14 22-16 32" stroke={SKIN_3} strokeWidth="18" />
          <path d="M-44 104c-4 6-8 12-10 18" stroke={INK} strokeWidth="23" />
          <path d="M-44 104c-4 6-8 12-10 18" stroke={LAVENDER_MID} strokeWidth="19" />
        </g>
      </Figure>

      <g>
        <path d="M-30 304H790v60H-30z" fill={WOOD} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M-30 304H790" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M-30 364H790v66H-30z" fill={WOOD_DARK} stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M-30 316H790" stroke={SAGE} strokeWidth="6" opacity="0.75" />
      </g>

      <g>
        <Laptop x={214} y={300} scale={0.62} />
        <Coffee x={70} y={296} scale={0.78} />
        <Coffee x={506} y={294} scale={0.8} fill={SAGE_MID} />
        <Plant x={700} y={296} scale={0.68} />
        <OpenNotebook x={420} y={340} scale={0.95} />
        <g transform="rotate(-4 300 348)">
          <rect x="272" y="330" width="52" height="42" rx="4" fill={SAGE_MID} stroke={INK} strokeWidth="2" />
          <path d="M282 344h32M282 354h22" stroke={FOREST} strokeWidth="2" strokeLinecap="round" opacity="0.5" />
        </g>
      </g>

      <g>
        <Sparkle x={54} y={250} scale={0.55} color={FOREST} />
        <Sparkle x={590} y={168} scale={0.6} color={LAVENDER} />
        <Sparkle x={734} y={244} scale={0.5} color={FOREST} />
        <circle cx="340" cy="88" r="3.5" fill={LAVENDER} opacity="0.6" />
        <path d="M520 170c10 6 20 8 30 5" stroke={FOREST} strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
        <path d="M142 166c-10 6-18 8-28 5" stroke={LAVENDER} strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
      </g>
    </svg>
  );
}

export default function HeroIllustration({ variant = 'desktop', className = '' }) {
  return (
    <div className={className}>
      {variant === 'mobile' ? <MobileScene /> : <DesktopScene />}
    </div>
  );
}
