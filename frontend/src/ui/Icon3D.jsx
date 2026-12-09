import { useId } from "react";

// Soft, puffy "3D" icons drawn in SVG: a lit top, a deeper base, a gloss highlight and a
// ground shadow. Pure SVG, so they stay sharp, weigh almost nothing and theme cleanly.
// Every icon is decorative (aria-hidden); the text next to it carries the meaning.

const PALETTE = {
  coral:  ["#FF9A8C", "#F0533F", "#C93A2A"],
  indigo: ["#8CA2FF", "#4057E3", "#2A3BB0"],
  mint:   ["#7FE3B4", "#1FB57A", "#13865A"],
  sun:    ["#FFE08A", "#F5B417", "#C98A05"],
  lilac:  ["#C9B4FF", "#8A63F0", "#6643C9"],
  sky:    ["#93DBFF", "#2AA5E8", "#1679B5"],
  peach:  ["#FFC59E", "#F7883F", "#C9601F"],
  green:  ["#8EEBA6", "#25C35A", "#178E3F"],
};

// Each shape: [tone, body, details]. body is drawn with the gradient; details in white or dark.
const SHAPES = {
  notice: ["coral",
    <rect x="10" y="18" width="44" height="31" rx="7" />,
    <>
      <path d="M12 22l20 14 20-14" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="38" r="5.5" fill="#FFD3CC" stroke="#fff" strokeWidth="1.5" />
    </>],
  fir: ["indigo",
    <path d="M32 9l19 7v13c0 12-8 21-19 25-11-4-19-13-19-25V16z" />,
    <path d="M32 21l3.2 6.6 7.2 1-5.2 5 1.3 7.2L32 37.4l-6.5 3.4 1.3-7.2-5.2-5 7.2-1z" fill="#fff" fillOpacity=".92" />],
  tenant: ["peach",
    <path d="M12 30L32 13l20 17v19a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" />,
    <>
      <rect x="26" y="36" width="12" height="17" rx="3" fill="#fff" fillOpacity=".9" />
      <circle cx="35" cy="45" r="1.6" fill="#C9601F" />
    </>],
  cheque: ["mint",
    <rect x="8" y="19" width="48" height="28" rx="6" />,
    <>
      <text x="17" y="40" fontSize="17" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">₹</text>
      <path d="M31 30h17M31 37h11" stroke="#fff" strokeOpacity=".85" strokeWidth="3" strokeLinecap="round" />
    </>],
  consumer: ["lilac",
    <path d="M14 23h36l-3 27a4 4 0 0 1-4 3.6H21a4 4 0 0 1-4-3.6z" />,
    <path d="M24 27v-6a8 8 0 0 1 16 0v6" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="3.2" strokeLinecap="round" />],
  deadline: ["sun",
    <rect x="11" y="15" width="42" height="38" rx="8" />,
    <>
      <rect x="11" y="15" width="42" height="11" rx="5" fill="#fff" fillOpacity=".35" />
      <path d="M22 11v8M42 11v8" stroke="#8A5E00" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M24 39l5 5 11-11" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" />
    </>],
  aid: ["coral",
    <path d="M32 52S10 39 10 24.5A11 11 0 0 1 32 19a11 11 0 0 1 22 5.5C54 39 32 52 32 52z" />,
    <path d="M32 26v13M25.5 32.5h13" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />],
  convert: ["indigo",
    <rect x="9" y="14" width="46" height="36" rx="9" />,
    <>
      <path d="M19 26h22l-5-5M45 38H23l5 5" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </>],
  rights: ["sun",
    <path d="M32 12v34M18 52h28M14 22h36" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />,
    <>
      <path d="M8 36l6-14 6 14a6 6 0 0 1-12 0zM44 36l6-14 6 14a6 6 0 0 1-12 0z" fill="#fff" fillOpacity=".9" />
      <circle cx="32" cy="12" r="4" fill="#fff" />
    </>],
  templates: ["sky",
    <path d="M17 9h21l11 11v31a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4z" />,
    <>
      <path d="M38 9v11h11" fill="#fff" fillOpacity=".45" />
      <path d="M21 31h18M21 38h18M21 45h11" stroke="#fff" strokeOpacity=".9" strokeWidth="3" strokeLinecap="round" />
    </>],
  student: ["indigo",
    <path d="M32 14L6 26l26 12 26-12z" />,
    <>
      <path d="M16 31v10c0 4 7.2 8 16 8s16-4 16-8V31l-16 7.5z" fill="#fff" fillOpacity=".88" />
      <path d="M55 27v13" stroke="#F5B417" strokeWidth="3" strokeLinecap="round" />
      <circle cx="55" cy="42" r="3" fill="#F5B417" />
    </>],
  compare: ["sky",
    <><rect x="7" y="14" width="23" height="36" rx="6" /><rect x="34" y="14" width="23" height="36" rx="6" /></>,
    <path d="M12 24h13M12 31h9M39 24h13M39 31h9" stroke="#fff" strokeOpacity=".9" strokeWidth="3" strokeLinecap="round" />],
  argument: ["lilac",
    <path d="M10 15h30a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H24l-9 8v-8h-5a5 5 0 0 1-5-5V20a5 5 0 0 1 5-5z" />,
    <>
      <path d="M48 27h6a5 5 0 0 1 5 5v11a5 5 0 0 1-5 5h-2v6l-7-6h-7" fill="#fff" fillOpacity=".55" />
      <path d="M14 25h22M14 31h14" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
    </>],
  statutes: ["mint",
    <path d="M12 14a4 4 0 0 1 4-4h32v44H16a4 4 0 0 1-4-4z" />,
    <>
      <path d="M12 46a4 4 0 0 1 4-4h32" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3" />
      <text x="22" y="34" fontSize="18" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">§</text>
    </>],
  cases: ["peach",
    <rect x="8" y="21" width="48" height="31" rx="7" />,
    <>
      <path d="M24 21v-4a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v4" fill="none" stroke="currentColor" strokeWidth="3.4" />
      <rect x="8" y="31" width="48" height="5" fill="#fff" fillOpacity=".35" />
      <rect x="28" y="29" width="8" height="9" rx="2" fill="#fff" />
    </>],
  games: ["sun",
    <path d="M20 12h24v12a12 12 0 0 1-24 0z" />,
    <>
      <path d="M20 16h-6a6 6 0 0 0 6 10M44 16h6a6 6 0 0 1-6 10" fill="none" stroke="currentColor" strokeWidth="3.4" />
      <path d="M28 44h8v6h-8zM22 52h20" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M32 17l2 4.2 4.6.6-3.3 3.2.8 4.6L32 27.4l-4.1 2.2.8-4.6-3.3-3.2 4.6-.6z" fill="#fff" />
    </>],
  whatsapp: ["green",
    <path d="M32 9a22 22 0 0 0-18.8 33.4L10 54l12-3.1A22 22 0 1 0 32 9z" />,
    <path d="M25 22c-1.5 0-3 1.6-3 4 0 6 7.5 15 15.5 15 2.6 0 4-1.6 4-3v-2.2l-5-2-2.2 2.2c-2.6-1-5.8-4.2-6.8-6.8l2.2-2.2-2-5z" fill="#fff" />],
  fraud: ["coral",
    <rect x="17" y="7" width="30" height="50" rx="7" />,
    <>
      <rect x="21" y="13" width="22" height="34" rx="3" fill="#fff" fillOpacity=".88" />
      <path d="M32 21v12" stroke="#C93A2A" strokeWidth="3.6" strokeLinecap="round" />
      <circle cx="32" cy="39.5" r="2.2" fill="#C93A2A" />
    </>],
  family: ["peach",
    <><circle cx="22" cy="20" r="8" /><circle cx="42" cy="22" r="7" /><path d="M8 50c0-9 6.3-15 14-15s14 6 14 15zM30 50c1-7.5 5.6-12 12-12s12 4.5 12 12z" /></>,
    <path d="M18 19a4 4 0 0 1 4-3" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2.4" strokeLinecap="round" />],
  job: ["sky",
    <rect x="9" y="22" width="46" height="30" rx="7" />,
    <>
      <path d="M25 22v-5a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5" fill="none" stroke="currentColor" strokeWidth="3.4" />
      <path d="M9 33h46" stroke="#fff" strokeOpacity=".5" strokeWidth="3" />
    </>],
};


export default function Icon3D({ name, size = 56, className = "" }) {
  const uid = useId().replace(/:/g, "");
  const shape = SHAPES[name] || SHAPES.rights;
  const [tone, body, details] = shape;
  const [hi, mid, lo] = PALETTE[tone];
  const g = `g${uid}`, s = `s${uid}`;
  return (
    <svg
      className={`icon3d ${className}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      focusable="false"
      style={{ color: lo }}
    >
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor={hi} />
          <stop offset="0.55" stopColor={mid} />
          <stop offset="1" stopColor={lo} />
        </linearGradient>
        <radialGradient id={s} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={lo} stopOpacity=".35" />
          <stop offset="1" stopColor={lo} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="58.5" rx="21" ry="3.6" fill={`url(#${s})`} />
      <g fill={`url(#${g})`} stroke={`url(#${g})`} strokeWidth="0">{body}</g>
      <g>{details}</g>
      <ellipse cx="24" cy="17" rx="9" ry="3.2" fill="#fff" opacity=".32" transform="rotate(-18 24 17)" />
    </svg>
  );
}
