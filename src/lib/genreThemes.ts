import type { CSSProperties } from "react";

/**
 * Single source of truth for genre theming — consumed by <GenreTheme>
 * (shelf view) and <GenreBackdrop> (Discover ambient backdrop).
 *
 * Each backdrop is a layered animated SCENE — actual scenery silhouettes
 * (ruined arches, a valley of planted swords under an eclipse, a pixel
 * city street, scattered polaroids…) drawn as inline SVG data-URIs plus
 * gradient weather layers (fog, god-rays, light leaks). No raster
 * downloads: swap any `backgroundImage` for a real asset URL later with
 * no code changes. Tile widths divide 6000 so gt-bgx/gt-bgy drift loops
 * are seamless; all motion is background-position/transform/opacity and
 * dies under prefers-reduced-motion (globals.css). Ink/dim pairs clear
 * WCAG AA on their backgrounds, and the Discover view adds a scrim on
 * top (see discoverBackdropFor) so cards/text stay readable.
 */
export interface GenreTheme {
  tagline: string;
  bg: string;
  /** decorative scene layers rendered behind content */
  layers?: CSSProperties[];
  ink: string;
  dim: string;
  accent: string;
  onAccent: string;
  /** accent used AS text on bg when `accent` itself lacks contrast there */
  accentText?: string;
  light?: boolean;
  headingVar: string;
  bodyVar: string;
  headingClass?: string;
  spineFrame?: { color: string; width: number };
  /** override the Discover scrim (defaults derived from light/dark) */
  discoverScrim?: string;
}

/* ---------- shared texture tiles ---------- */

const grain =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")";

const puzzleTile =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'%3E%3Cpath d='M0 48h34a10 10 0 1 1 12 0h50M48 0v34a10 10 0 1 0 0 12v50' fill='none' stroke='%238fb8ff' stroke-width='1.5'/%3E%3C/svg%3E\")";

const pixelCloud =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='140' viewBox='0 0 220 140'%3E%3Cg fill='%23ffffff'%3E%3Crect x='20' y='40' width='16' height='16'/%3E%3Crect x='36' y='24' width='16' height='16'/%3E%3Crect x='52' y='24' width='16' height='16'/%3E%3Crect x='68' y='40' width='16' height='16'/%3E%3Crect x='20' y='56' width='64' height='16'/%3E%3C/g%3E%3C/svg%3E\")";

const carStrip =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='40' viewBox='0 0 260 40'%3E%3Cg fill='%23eef0f2'%3E%3Cpath d='M20 28c0-6 8-12 22-13l10-7h30l12 7c16 1 26 6 26 13z'/%3E%3Ccircle cx='45' cy='30' r='6'/%3E%3Ccircle cx='100' cy='30' r='6'/%3E%3C/g%3E%3C/svg%3E\")";

const vineTop =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='34' viewBox='0 0 120 34'%3E%3Cg fill='none' stroke='%23d9b45a' stroke-width='1.5'%3E%3Cpath d='M0 8q30 16 60 8t60 0'/%3E%3Cpath d='M18 12q3 8 -2 14M62 12q4 7 0 14M98 10q5 8 1 15' /%3E%3C/g%3E%3C/svg%3E\")";

/* ---------- scenery silhouettes ---------- */

// Valley of planted swords (Elden Ring reference)
const swordField =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='170' viewBox='0 0 400 170'%3E%3Cg fill='%234a3418'%3E%3Cg transform='rotate(-8 40 170)'%3E%3Crect x='37' y='40' width='6' height='130'/%3E%3Crect x='22' y='58' width='36' height='5'/%3E%3Ccircle cx='40' cy='52' r='5'/%3E%3C/g%3E%3Cg transform='rotate(5 110 170)'%3E%3Crect x='107' y='75' width='5' height='95'/%3E%3Crect x='95' y='89' width='29' height='4'/%3E%3C/g%3E%3Cg transform='rotate(-14 175 170)'%3E%3Crect x='172' y='25' width='7' height='145'/%3E%3Crect x='155' y='46' width='41' height='6'/%3E%3Ccircle cx='175' cy='38' r='6'/%3E%3C/g%3E%3Cg transform='rotate(10 245 170)'%3E%3Crect x='242' y='90' width='5' height='80'/%3E%3Crect x='231' y='102' width='27' height='4'/%3E%3C/g%3E%3Cg transform='rotate(-4 310 170)'%3E%3Crect x='307' y='55' width='6' height='115'/%3E%3Crect x='292' y='71' width='36' height='5'/%3E%3Ccircle cx='310' cy='64' r='5'/%3E%3C/g%3E%3Cg transform='rotate(16 370 170)'%3E%3Crect x='367' y='105' width='5' height='65'/%3E%3Crect x='357' y='116' width='25' height='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")";

// Distant mesa horizon behind the sword valley
const mesas =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='110' viewBox='0 0 600 110'%3E%3Cpath d='M0 110V64l38-18 22 12 30-26 44 20 26-8v18l36 4 20-22 48 14 34-20 40 26 28-6 24 14 38-24 42 18 26-10 34 22 36-12 34 18v26z' fill='%237a5a2c'/%3E%3C/svg%3E\")";

// Ruined arches & broken bridges, far band (Adventure reference)
const ruinsFar =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='170' viewBox='0 0 600 170'%3E%3Cg fill='%23122417'%3E%3Crect x='20' y='60' width='20' height='110'/%3E%3Crect x='16' y='52' width='28' height='10'/%3E%3Cpath d='M80 170V80a34 34 0 0 1 68 0v90h-16V84a18 18 0 0 0-36 0v86z'/%3E%3Crect x='190' y='40' width='16' height='130'/%3E%3Crect x='186' y='30' width='24' height='8'/%3E%3Cpath d='M250 170v-52h70l24-30v82z'/%3E%3Cpath d='M380 170V70a30 30 0 0 1 60 0v100h-14V74a16 16 0 0 0-32 0v96z'/%3E%3Crect x='480' y='84' width='18' height='86'/%3E%3Crect x='530' y='50' width='22' height='120'/%3E%3Crect x='525' y='40' width='32' height='9'/%3E%3C/g%3E%3C/svg%3E\")";

// Near ruins: mossy broken bridge span + column stubs
const ruinsNear =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='750' height='130' viewBox='0 0 750 130'%3E%3Cg fill='%23081209'%3E%3Cpath d='M0 130V70l90-14 60 18 30-8v64z'/%3E%3Cpath d='M240 130V96a26 26 0 0 1 52 0v34z'/%3E%3Cpath d='M330 130V60l48 10 74-22 58 26 40-12v68z'/%3E%3Cpath d='M580 130V88a30 30 0 0 1 60 0v42z'/%3E%3Crect x='680' y='58' width='26' height='72'/%3E%3Crect x='674' y='48' width='38' height='10'/%3E%3C/g%3E%3C/svg%3E\")";

// Pixel city street skyline with lit windows & signs (SFIII reference)
const cityline =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='230' viewBox='0 0 500 230'%3E%3Cg fill='%23271018'%3E%3Crect x='0' y='60' width='70' height='170'/%3E%3Crect x='80' y='110' width='55' height='120'/%3E%3Crect x='145' y='30' width='65' height='200'/%3E%3Crect x='220' y='140' width='48' height='90'/%3E%3Crect x='278' y='70' width='72' height='160'/%3E%3Crect x='360' y='120' width='50' height='110'/%3E%3Crect x='420' y='45' width='80' height='185'/%3E%3C/g%3E%3Cg fill='%23ffc93c' opacity='0.4'%3E%3Crect x='12' y='76' width='8' height='8'/%3E%3Crect x='34' y='96' width='8' height='8'/%3E%3Crect x='52' y='76' width='8' height='8'/%3E%3Crect x='158' y='48' width='9' height='9'/%3E%3Crect x='184' y='70' width='9' height='9'/%3E%3Crect x='158' y='96' width='9' height='9'/%3E%3Crect x='292' y='88' width='8' height='8'/%3E%3Crect x='318' y='110' width='8' height='8'/%3E%3Crect x='292' y='134' width='8' height='8'/%3E%3Crect x='436' y='60' width='9' height='9'/%3E%3Crect x='462' y='84' width='9' height='9'/%3E%3Crect x='436' y='108' width='9' height='9'/%3E%3C/g%3E%3Cg opacity='0.55'%3E%3Crect x='90' y='120' width='14' height='42' fill='%23d72638'/%3E%3Crect x='232' y='150' width='12' height='36' fill='%231f57d7'/%3E%3Crect x='372' y='130' width='13' height='40' fill='%23d72638'/%3E%3C/g%3E%3C/svg%3E\")";

// Weapon blueprint schematic (FPS reference)
const blueprint =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='140' viewBox='0 0 360 140'%3E%3Cg fill='none' stroke='%235fd3c2' stroke-width='1.5'%3E%3Cpath d='M20 60h180v22H80l-10 34H46l8-34H20z'/%3E%3Cpath d='M200 64h120l24 6v10l-24 6H200'/%3E%3Cpath d='M96 82h30l-6 26h-18z'/%3E%3Ccircle cx='150' cy='71' r='4'/%3E%3Cpath d='M20 40v-8m60 8v-8m120 8v-8m144 34h12' stroke-dasharray='3 3'/%3E%3Cpath d='M20 28h180' stroke-dasharray='3 3'/%3E%3C/g%3E%3C/svg%3E\")";

// Drifting monospace readouts (FPS)
const readouts =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='300' viewBox='0 0 200 300'%3E%3Cg fill='%235fd3c2' font-family='monospace' font-size='11'%3E%3Ctext x='12' y='40'%3E07.62-115%3C/text%3E%3Ctext x='96' y='120'%3E42.008%3C/text%3E%3Ctext x='20' y='210'%3EMAG//30%3C/text%3E%3Ctext x='104' y='274'%3E0.334s%3C/text%3E%3C/g%3E%3C/svg%3E\")";

// Scattered polaroid frames with tape corners (Indie reference)
const polaroids =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='420' viewBox='0 0 600 420'%3E%3Cg transform='rotate(-7 120 120)'%3E%3Crect x='60' y='60' width='120' height='142' fill='%23fdfaf2' stroke='%23d8d0c0'/%3E%3Crect x='68' y='68' width='104' height='104' fill='%23b8b0a0'/%3E%3Crect x='96' y='50' width='48' height='16' fill='%23e8e0cc' opacity='0.85' transform='rotate(4 120 58)'/%3E%3C/g%3E%3Cg transform='rotate(5 400 220)'%3E%3Crect x='340' y='150' width='120' height='142' fill='%23fdfaf2' stroke='%23d8d0c0'/%3E%3Crect x='348' y='158' width='104' height='104' fill='%23aca496'/%3E%3Crect x='376' y='140' width='48' height='16' fill='%23e8e0cc' opacity='0.85' transform='rotate(-6 400 148)'/%3E%3C/g%3E%3Cg transform='rotate(-3 200 340)'%3E%3Crect x='150' y='280' width='110' height='130' fill='%23fdfaf2' stroke='%23d8d0c0'/%3E%3Crect x='157' y='287' width='96' height='96' fill='%23c2baa8'/%3E%3C/g%3E%3C/svg%3E\")";

// Boarded fence + trash silhouettes for the alley floor (Horror reference)
const alleyBoards =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='120' viewBox='0 0 600 120'%3E%3Cg fill='%23070304'%3E%3Crect x='0' y='40' width='600' height='80'/%3E%3Cg transform='rotate(-12 60 120)'%3E%3Crect x='52' y='10' width='16' height='110'/%3E%3C/g%3E%3Cg transform='rotate(8 110 120)'%3E%3Crect x='102' y='24' width='14' height='96'/%3E%3C/g%3E%3Crect x='210' y='28' width='34' height='92' rx='4'/%3E%3Crect x='206' y='22' width='42' height='8' rx='3'/%3E%3Cg transform='rotate(-6 420 120)'%3E%3Crect x='412' y='16' width='15' height='104'/%3E%3C/g%3E%3Crect x='500' y='34' width='18' height='86'/%3E%3C/g%3E%3C/svg%3E\")";

// Dice & meeples along the table edge (Sim)
const tabletop =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='80' viewBox='0 0 400 80'%3E%3Cg%3E%3Crect x='30' y='30' width='40' height='40' rx='8' fill='%23f5e6d4' stroke='%235c2e20' stroke-width='2'/%3E%3Cg fill='%235c2e20'%3E%3Ccircle cx='42' cy='42' r='3.5'/%3E%3Ccircle cx='58' cy='42' r='3.5'/%3E%3Ccircle cx='42' cy='58' r='3.5'/%3E%3Ccircle cx='58' cy='58' r='3.5'/%3E%3Ccircle cx='50' cy='50' r='3.5'/%3E%3C/g%3E%3Cpath d='M170 70c0-10 8-12 8-20a10 10 0 1 1 20 0c0 8 8 10 8 20z' fill='%237a4636'/%3E%3Cpath d='M300 70c0-10 8-12 8-20a10 10 0 1 1 20 0c0 8 8 10 8 20z' fill='%23a4483c'/%3E%3C/g%3E%3C/svg%3E\")";

// Soft fog bank tile — drifts horizontally for mist
const fog = (rgba: string) =>
  `radial-gradient(ellipse 46% 46% at 50% 50%, ${rgba}, transparent 72%)`;

const themes: Record<string, GenreTheme> = {
  RPG: {
    tagline: "roll for initiative",
    bg: "linear-gradient(180deg, #ecdcb6 0%, #e2ce9f 100%)",
    layers: [
      // hand-drawn map: grid + compass-ring contours + dotted routes
      {
        backgroundImage:
          "repeating-linear-gradient(0deg, transparent 0 46px, rgba(70,70,42,0.1) 46px 47px), repeating-linear-gradient(90deg, transparent 0 46px, rgba(70,70,42,0.1) 46px 47px)",
      },
      {
        backgroundImage:
          "radial-gradient(circle at 15% 25%, transparent 0 56px, rgba(70,70,42,0.16) 56px 58px, transparent 58px 96px, rgba(70,70,42,0.12) 96px 98px, transparent 98px), radial-gradient(circle at 85% 62%, transparent 0 70px, rgba(70,70,42,0.14) 70px 72px, transparent 72px 120px, rgba(70,70,42,0.1) 120px 122px, transparent 122px)",
      },
      {
        backgroundImage:
          "repeating-linear-gradient(31deg, transparent 0 22px, rgba(70,70,42,0.3) 22px 26px, transparent 26px 52px)",
        backgroundSize: "1000px 100%",
        opacity: 0.35,
      },
      // the eclipse hanging over the valley
      {
        backgroundImage:
          "radial-gradient(circle at 72% 14%, transparent 0 38px, rgba(122,40,16,0.4) 40px 45px, transparent 48px), radial-gradient(circle 110px at 72% 14%, rgba(122,40,16,0.14), transparent 70%)",
        animation: "gt-pulse 12s ease-in-out infinite",
        ["--pulse-max" as string]: 1,
        ["--pulse-min" as string]: 0.55,
      },
      // distant mesas on the horizon
      {
        backgroundImage: mesas,
        backgroundSize: "600px 110px",
        backgroundRepeat: "repeat-x",
        backgroundPosition: "bottom 130px center",
        opacity: 0.3,
      },
      // the valley of planted swords
      {
        backgroundImage: swordField,
        backgroundSize: "400px 170px",
        backgroundRepeat: "repeat-x",
        backgroundPosition: "bottom",
        opacity: 0.4,
      },
      // mist rolling between the blades, two directions
      {
        backgroundImage: fog("rgba(122,74,20,0.1)"),
        backgroundSize: "600px 220px",
        backgroundPositionY: "bottom",
        animation: "gt-bgx 240s linear infinite",
      },
      {
        backgroundImage: fog("rgba(255,246,224,0.5)"),
        backgroundSize: "750px 200px",
        backgroundPositionY: "bottom",
        animation: "gt-bgx-rev 320s linear infinite",
      },
      { backgroundImage: grain, opacity: 0.05 },
    ],
    ink: "#2b2214",
    dim: "#5c4a2e",
    accent: "#7a4a14",
    onAccent: "#f3e6c8",
    light: true,
    headingVar: "var(--font-cinzel)",
    bodyVar: "var(--font-lora)",
  },
  FPS: {
    tagline: "check your corners",
    bg: "linear-gradient(180deg, #0e141b 0%, #131c24 100%)",
    layers: [
      {
        backgroundImage:
          "repeating-linear-gradient(0deg, transparent 0 39px, rgba(95,211,194,0.08) 39px 40px), repeating-linear-gradient(90deg, transparent 0 39px, rgba(95,211,194,0.08) 39px 40px)",
      },
      // weapon blueprint pinned upper-right
      {
        backgroundImage: blueprint,
        backgroundSize: "360px 140px",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 6% top 22%",
        opacity: 0.3,
      },
      // monospace readouts drifting up the left margin
      {
        backgroundImage: readouts,
        backgroundSize: "200px 300px",
        backgroundRepeat: "repeat",
        backgroundPosition: "left 4% top",
        opacity: 0.14,
        animation: "gt-bgy-rise 120s linear infinite",
      },
      // scanline flicker sweeping up
      {
        backgroundImage:
          "linear-gradient(180deg, transparent 0 47%, rgba(95,211,194,0.14) 49%, rgba(95,211,194,0.03) 52%, transparent 55%)",
        backgroundSize: "100% 600px",
        backgroundRepeat: "repeat-y",
        animation: "gt-bgy-rise 40s linear infinite",
      },
      {
        backgroundImage:
          "radial-gradient(circle 2.5px at 12% 18%, rgba(95,211,194,0.9), transparent 4px), radial-gradient(circle 2.5px at 88% 82%, rgba(95,211,194,0.8), transparent 4px)",
        animation: "gt-pulse 3.5s ease-in-out infinite",
        ["--pulse-max" as string]: 0.7,
        ["--pulse-min" as string]: 0.1,
      },
    ],
    ink: "#e3ebf2",
    dim: "#9fb0bd",
    accent: "#5fd3c2",
    onAccent: "#0e141b",
    headingVar: "var(--font-rajdhani)",
    bodyVar: "var(--font-inter)",
    headingClass: "uppercase tracking-widest",
  },
  Indie: {
    tagline: "shot on film, made with feelings",
    bg: "#f5f0e4",
    layers: [
      // loose scatter of taped-up polaroids
      {
        backgroundImage: polaroids,
        backgroundSize: "600px 420px",
        opacity: 0.4,
      },
      // jittering film grain (steps = projector judder)
      {
        backgroundImage: grain,
        backgroundSize: "120px 120px",
        opacity: 0.09,
        animation: "gt-bgx 2s steps(6) infinite",
      },
      // warm light-leak sweeping across the frame
      {
        backgroundImage:
          "linear-gradient(100deg, transparent 25%, rgba(255,180,120,0.16) 45% 55%, transparent 75%)",
        backgroundSize: "70% 100%",
        backgroundRepeat: "no-repeat",
        animation: "gt-sweep 21s ease-in-out infinite",
      },
    ],
    ink: "#322e26",
    dim: "#6b6456",
    accent: "#b03a28",
    onAccent: "#f5f0e4",
    light: true,
    headingVar: "var(--font-caveat)",
    bodyVar: "var(--font-nunito)",
    spineFrame: { color: "#fdfaf2", width: 6 },
  },
  Horror: {
    tagline: "the fog remembers you",
    bg: "radial-gradient(130% 110% at 50% 0%, #170608 0%, #0b0405 60%, #070203 100%)",
    layers: [
      // chain-link fence catching what little light there is
      {
        backgroundImage:
          "repeating-linear-gradient(55deg, transparent 0 25px, rgba(170,175,190,0.06) 25px 26px), repeating-linear-gradient(-55deg, transparent 0 25px, rgba(170,175,190,0.06) 25px 26px)",
      },
      // boarded fence, trash cans, planks along the alley floor
      {
        backgroundImage: alleyBoards,
        backgroundSize: "600px 120px",
        backgroundRepeat: "repeat-x",
        backgroundPosition: "bottom",
        opacity: 0.8,
      },
      // cold light spilling from the far end of the alley
      {
        backgroundImage:
          "radial-gradient(ellipse 30% 55% at 62% 60%, rgba(120,150,180,0.07), transparent 70%)",
      },
      // fog crawling both directions
      {
        backgroundImage: fog("rgba(232,222,222,0.07)"),
        backgroundSize: "600px 260px",
        backgroundPositionY: "70%",
        animation: "gt-bgx 200s linear infinite",
      },
      {
        backgroundImage: fog("rgba(150,30,40,0.08)"),
        backgroundSize: "750px 300px",
        backgroundPositionY: "90%",
        animation: "gt-bgx-rev 280s linear infinite",
      },
      // guttering vignette — the lights aren't stable here
      {
        backgroundImage:
          "radial-gradient(ellipse 75% 60% at 50% 45%, transparent 40%, rgba(0,0,0,0.5) 100%)",
        animation: "gt-flicker 9s linear infinite",
      },
      // blood bleeding in from the top edge
      {
        backgroundImage:
          "radial-gradient(70px 14px at 15% 0%, #74070d 55%, transparent 62%), radial-gradient(110px 20px at 48% 0%, #5c060b 55%, transparent 62%), radial-gradient(60px 26px at 82% 0%, #74070d 55%, transparent 62%)",
        opacity: 0.85,
      },
    ],
    ink: "#f0e6e6",
    dim: "#b3a0a0",
    accent: "#d64550",
    onAccent: "#12060a",
    headingVar: "var(--font-metal-mania)",
    bodyVar: "var(--font-inter)",
    headingClass: "tracking-wide",
  },
  Platformer: {
    tagline: "hold jump to jump higher",
    bg: "#5c94fc",
    layers: [
      {
        backgroundImage: pixelCloud,
        backgroundSize: "500px 320px",
        backgroundPosition: "0 40px",
        opacity: 0.75,
        animation: "gt-bgx-rev 260s linear infinite",
      },
      {
        backgroundImage: pixelCloud,
        backgroundSize: "300px 200px",
        backgroundPosition: "180px 160px",
        opacity: 0.45,
        animation: "gt-bgx-rev 160s linear infinite",
      },
      {
        backgroundImage:
          "radial-gradient(circle 3px at 22% 35%, rgba(255,212,0,0.9), transparent 5px), radial-gradient(circle 2px at 78% 22%, rgba(255,212,0,0.8), transparent 4px)",
        backgroundSize: "375px 400px",
        animation: "gt-pulse 2.8s ease-in-out infinite",
        ["--pulse-max" as string]: 0.8,
        ["--pulse-min" as string]: 0.15,
      },
      {
        backgroundImage:
          "linear-gradient(#b5502a 0 44px, #7a3418 44px 48px), repeating-linear-gradient(90deg, transparent 0 44px, #7a3418 44px 48px)",
        backgroundSize: "96px 48px, 96px 48px",
        backgroundPosition: "bottom, bottom",
        backgroundRepeat: "repeat-x",
        opacity: 0.9,
      },
    ],
    ink: "#0c2a52",
    dim: "#123a6b",
    accent: "#ffd400",
    onAccent: "#31250a",
    accentText: "#0c2a52",
    light: true,
    headingVar: "var(--font-press-start)",
    bodyVar: "var(--font-vt323)",
    headingClass: "uppercase",
  },
  Strategy: {
    tagline: "three turns ahead",
    bg: "linear-gradient(180deg, #12161f 0%, #171c28 100%)",
    layers: [
      // faint chessboard underlay
      {
        backgroundImage:
          "repeating-conic-gradient(rgba(143,184,255,0.05) 0% 25%, transparent 0% 50%)",
        backgroundSize: "150px 150px",
      },
      // puzzle lattice creeping sideways
      {
        backgroundImage: puzzleTile,
        backgroundSize: "120px 120px",
        opacity: 0.07,
        animation: "gt-bgx 600s linear infinite",
      },
      // synapse glow spots breathing
      {
        backgroundImage:
          "radial-gradient(circle 100px at 25% 30%, rgba(143,184,255,0.1), transparent 70%), radial-gradient(circle 130px at 75% 70%, rgba(143,184,255,0.08), transparent 70%)",
        backgroundSize: "750px 600px",
        animation: "gt-pulse 11s ease-in-out infinite",
        ["--pulse-max" as string]: 0.9,
        ["--pulse-min" as string]: 0.3,
      },
    ],
    ink: "#dfe5f0",
    dim: "#a4aec2",
    accent: "#8fb8ff",
    onAccent: "#10141d",
    headingVar: "var(--font-orbitron)",
    bodyVar: "var(--font-inter)",
    headingClass: "uppercase tracking-wide",
  },
  Racing: {
    tagline: "final lap · no brakes",
    bg: "linear-gradient(180deg, #2a2a2e 0%, #202024 100%)",
    layers: [
      // checkered band along the top edge
      {
        backgroundImage:
          "repeating-conic-gradient(#eef0f2 0% 25%, #131316 0% 50%)",
        backgroundSize: "24px 24px",
        backgroundPosition: "top",
        backgroundRepeat: "repeat-x",
        opacity: 0.55,
        maskImage: "linear-gradient(black 24px, transparent 24px)",
        WebkitMaskImage: "linear-gradient(black 24px, transparent 24px)",
      },
      // speed lines streaking across the middle
      {
        backgroundImage:
          "repeating-linear-gradient(100deg, transparent 0 120px, rgba(238,240,242,0.08) 120px 121px, transparent 121px 180px, rgba(255,90,60,0.07) 180px 181px, transparent 181px 300px)",
        backgroundSize: "300px 100%",
        animation: "gt-bgx-rev 9s linear infinite",
      },
      // traffic running the bottom edge
      {
        backgroundImage: carStrip,
        backgroundSize: "250px 38px",
        backgroundPosition: "bottom 26px center",
        backgroundRepeat: "repeat-x",
        opacity: 0.18,
        animation: "gt-bgx-rev 110s linear infinite",
      },
      // finish-line band
      {
        backgroundImage:
          "repeating-conic-gradient(#eef0f2 0% 25%, #131316 0% 50%)",
        backgroundSize: "24px 24px",
        backgroundPosition: "bottom",
        backgroundRepeat: "repeat-x",
        opacity: 0.8,
        maskImage:
          "linear-gradient(transparent calc(100% - 24px), black calc(100% - 24px))",
        WebkitMaskImage:
          "linear-gradient(transparent calc(100% - 24px), black calc(100% - 24px))",
      },
    ],
    ink: "#eef0f2",
    dim: "#a8adb5",
    accent: "#ff5a3c",
    onAccent: "#1c0d08",
    headingVar: "var(--font-titillium)",
    bodyVar: "var(--font-roboto)",
    headingClass: "uppercase tracking-wide italic",
  },
  Fighting: {
    tagline: "round one — fight",
    bg: "#140a12",
    layers: [
      // dueling VS color blocks, pulsing against each other
      {
        backgroundImage:
          "linear-gradient(105deg, rgba(215,38,56,0.34) 0 36%, transparent 36%)",
        animation: "gt-pulse 5s ease-in-out infinite",
        ["--pulse-max" as string]: 1,
        ["--pulse-min" as string]: 0.45,
      },
      {
        backgroundImage:
          "linear-gradient(105deg, transparent 0 64%, rgba(31,87,215,0.34) 64% 100%)",
        animation: "gt-pulse 5s ease-in-out infinite",
        animationDelay: "2.5s",
        ["--pulse-max" as string]: 1,
        ["--pulse-min" as string]: 0.45,
      },
      // the street: pixel skyline with lit windows and hanging signs
      {
        backgroundImage: cityline,
        backgroundSize: "500px 230px",
        backgroundRepeat: "repeat-x",
        backgroundPosition: "bottom",
        opacity: 0.55,
      },
      // energy streaks slicing through
      {
        backgroundImage:
          "repeating-linear-gradient(65deg, transparent 0 140px, rgba(255,201,60,0.1) 140px 142px, transparent 142px 300px)",
        backgroundSize: "300px 100%",
        animation: "gt-bgx 24s linear infinite",
      },
      // arcade scan dots
      {
        backgroundImage:
          "radial-gradient(rgba(255,201,60,0.12) 1px, transparent 1px)",
        backgroundSize: "18px 18px",
      },
    ],
    ink: "#f4ecec",
    dim: "#bda8b2",
    accent: "#ffc93c",
    onAccent: "#241608",
    headingVar: "var(--font-press-start)",
    bodyVar: "var(--font-rubik)",
    headingClass: "uppercase",
  },
  Adventure: {
    tagline: "the ruins were left for you",
    bg: "linear-gradient(180deg, #1a2f21 0%, #14251a 55%, #0f1d14 100%)",
    layers: [
      // far ruins emerging from the haze
      {
        backgroundImage: ruinsFar,
        backgroundSize: "600px 170px",
        backgroundRepeat: "repeat-x",
        backgroundPosition: "bottom 90px center",
        opacity: 0.55,
      },
      // mist sliding between the two ruin bands
      {
        backgroundImage: fog("rgba(230,236,217,0.08)"),
        backgroundSize: "600px 240px",
        backgroundPositionY: "bottom",
        animation: "gt-bgx 220s linear infinite",
      },
      // near ruins: mossy broken bridge span
      {
        backgroundImage: ruinsNear,
        backgroundSize: "750px 130px",
        backgroundRepeat: "repeat-x",
        backgroundPosition: "bottom",
        opacity: 0.9,
      },
      // dappled god-rays through the canopy
      {
        backgroundImage:
          "linear-gradient(110deg, transparent 30%, rgba(217,180,90,0.1) 46% 50%, transparent 62%, rgba(217,180,90,0.06) 70% 73%, transparent 82%)",
        backgroundSize: "80% 100%",
        backgroundRepeat: "no-repeat",
        animation: "gt-sweep 34s ease-in-out infinite",
      },
      // fireflies rising + twinkling
      {
        backgroundImage:
          "radial-gradient(circle 2px at 30% 70%, rgba(217,224,120,0.7), transparent 4px), radial-gradient(circle 1.5px at 65% 40%, rgba(217,224,120,0.6), transparent 3px)",
        backgroundSize: "300px 400px",
        animation: "gt-bgy-rise 300s linear infinite",
      },
      {
        backgroundImage:
          "radial-gradient(circle 2px at 80% 25%, rgba(217,224,120,0.7), transparent 4px), radial-gradient(circle 1.5px at 15% 55%, rgba(217,224,120,0.55), transparent 3px)",
        backgroundSize: "375px 500px",
        animation: "gt-pulse 6s ease-in-out infinite",
        ["--pulse-max" as string]: 0.8,
        ["--pulse-min" as string]: 0.15,
      },
      // vines along the top
      {
        backgroundImage: vineTop,
        backgroundSize: "120px 34px",
        backgroundRepeat: "repeat-x",
        backgroundPosition: "top",
        opacity: 0.35,
      },
    ],
    ink: "#e6ecd9",
    dim: "#a3b393",
    accent: "#d9b45a",
    onAccent: "#1b1408",
    headingVar: "var(--font-cinzel-decorative)",
    bodyVar: "var(--font-merriweather)",
  },
  Sim: {
    tagline: "everything in its right place",
    bg: "linear-gradient(180deg, #d9a86e 0%, #c99a63 100%)",
    layers: [
      {
        backgroundImage:
          "repeating-linear-gradient(90deg, rgba(70,40,16,0.14) 0 2px, transparent 2px 34px), repeating-linear-gradient(90deg, transparent 0 118px, rgba(70,40,16,0.1) 118px 122px)",
      },
      // dice and meeples resting along the table edge
      {
        backgroundImage: tabletop,
        backgroundSize: "400px 80px",
        backgroundRepeat: "repeat-x",
        backgroundPosition: "bottom 8px center",
        opacity: 0.4,
      },
      // warm lamp pool
      {
        backgroundImage:
          "radial-gradient(ellipse 55% 45% at 70% 20%, rgba(255,220,160,0.25), transparent 70%)",
      },
      // afternoon light sliding across the table
      {
        backgroundImage:
          "linear-gradient(100deg, transparent 30%, rgba(255,240,215,0.22) 47% 53%, transparent 70%)",
        backgroundSize: "70% 100%",
        backgroundRepeat: "no-repeat",
        animation: "gt-sweep 28s ease-in-out infinite",
      },
      // lazy dust motes
      {
        backgroundImage:
          "radial-gradient(circle 1.5px at 40% 60%, rgba(255,244,225,0.7), transparent 3px), radial-gradient(circle 2px at 75% 25%, rgba(255,244,225,0.6), transparent 4px)",
        backgroundSize: "300px 600px",
        animation: "gt-bgy-rise 480s linear infinite",
      },
    ],
    ink: "#2e1c0c",
    dim: "#5c4630",
    accent: "#a4483c",
    onAccent: "#f5e6d4",
    accentText: "#7a2c22",
    light: true,
    headingVar: "var(--font-fredoka)",
    bodyVar: "var(--font-nunito-sans)",
  },
  Sandbox: {
    tagline: "no objectives, no wrong answers",
    bg: "linear-gradient(160deg, #ffe1ec 0%, #e3ecff 45%, #ddf5e4 100%)",
    layers: [
      // pastel blobs slowly bobbing around each other
      {
        backgroundImage:
          "radial-gradient(340px 260px at 12% 20%, rgba(255,170,200,0.35), transparent 70%), radial-gradient(380px 300px at 40% 95%, rgba(160,230,180,0.35), transparent 70%)",
        animation: "gt-float 22s ease-in-out infinite",
      },
      {
        backgroundImage:
          "radial-gradient(420px 300px at 88% 30%, rgba(160,190,255,0.35), transparent 70%), radial-gradient(260px 220px at 75% 80%, rgba(255,220,150,0.3), transparent 70%)",
        animation: "gt-float 31s ease-in-out infinite",
        animationDelay: "-14s",
      },
      // drifting rounded voxel blocks
      {
        backgroundImage:
          "linear-gradient(rgba(255,255,255,0.35), rgba(255,255,255,0.35))",
        backgroundSize: "56px 56px",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "18% 30%",
        borderRadius: "12px",
        animation: "gt-float 26s ease-in-out infinite",
        opacity: 0.6,
      },
    ],
    ink: "#3a3452",
    dim: "#635c80",
    accent: "#7a4fc0",
    onAccent: "#f3edff",
    light: true,
    headingVar: "var(--font-baloo)",
    bodyVar: "var(--font-quicksand)",
  },
};

/**
 * Uniform dark palette shared by every genre. Per-genre fonts + taglines
 * stay (nice type identity), but color/background/frame are identical so
 * all shelves read the same simple off-black look. Ink/dim clear WCAG AA
 * on the off-black backdrop; the warm accent doubles as the firefly glow.
 */
const DARK = {
  bg: "#f3e3b2", // vanilla
  ink: "#310f10", // bean
  dim: "#46462a", // dark green
  accent: "#74070d", // blood red
  onAccent: "#f3e3b2", // vanilla text on the blood-red accent
  accentText: "#74070d", // blood red used as text on vanilla
  light: true as const,
  spineFrame: undefined,
  layers: undefined,
  discoverScrim: undefined,
  // one heading font for every genre — the 'respawned.' logo face (Fraunces)
  headingVar: "var(--font-display)",
  headingClass: undefined,
};

export function themeForGenre(genre: string): GenreTheme {
  const base = themes[genre] ?? {
    tagline: "unfiled shard",
    bg: "#0b0b0e",
    ink: "#ece7de",
    dim: "#94908a",
    accent: "#e0c15a",
    onAccent: "#0b0b0e",
    headingVar: "var(--font-display)",
    bodyVar: "var(--font-body)",
  };
  // Keep the genre's fonts/tagline/heading-case; force the uniform palette.
  return { ...base, ...DARK };
}

/* ---------- Discover ambient backdrop (shared, genre-agnostic) ---------- */

export interface DiscoverBackdropSpec {
  bg: string;
  layers: CSSProperties[];
  /** scrim painted between backdrop and content for legibility */
  scrim: string;
}

// Off-black base with drifting, twinkling fireflies — the one backdrop
// used behind every genre. All motion is background-position/opacity based
// and disabled under prefers-reduced-motion (globals.css).
const FIREFLY_BACKDROP: DiscoverBackdropSpec = {
  bg: "#f3e3b2", // vanilla
  layers: [
    // gentle vanilla vignette for depth (never flat)
    {
      backgroundImage:
        "radial-gradient(120% 95% at 50% 25%, #f8eecb 0%, #f0dfa8 55%, #e6d29a 100%)",
    },
    // near fireflies — larger, darker green motes floating up
    {
      backgroundImage:
        "radial-gradient(circle 2.4px at 14% 30%, rgba(70,70,42,0.9), transparent 5px), radial-gradient(circle 2px at 62% 18%, rgba(70,70,42,0.8), transparent 4px), radial-gradient(circle 2.6px at 84% 60%, rgba(70,70,42,0.85), transparent 5px), radial-gradient(circle 2px at 38% 74%, rgba(70,70,42,0.78), transparent 4px)",
      backgroundSize: "500px 500px",
      animation: "gt-bgy-rise 90s linear infinite, gt-pulse 5.5s ease-in-out infinite",
      ["--pulse-max" as string]: 0.85,
      ["--pulse-min" as string]: 0.35,
    },
    // far fireflies — smaller, dimmer green, drifting diagonally
    {
      backgroundImage:
        "radial-gradient(circle 1.5px at 26% 50%, rgba(70,70,42,0.6), transparent 3px), radial-gradient(circle 1.5px at 72% 40%, rgba(60,64,40,0.55), transparent 3px), radial-gradient(circle 1.2px at 48% 84%, rgba(70,70,42,0.5), transparent 3px), radial-gradient(circle 1.5px at 92% 22%, rgba(70,70,42,0.5), transparent 3px), radial-gradient(circle 1.2px at 8% 66%, rgba(60,64,40,0.45), transparent 3px)",
      backgroundSize: "400px 600px",
      animation: "gt-firefly-drift 140s linear infinite, gt-pulse 8s ease-in-out infinite",
      ["--pulse-max" as string]: 0.7,
      ["--pulse-min" as string]: 0.22,
    },
    // a couple of soft dark-green blooms, slow breathing
    {
      backgroundImage:
        "radial-gradient(circle 60px at 20% 65%, rgba(70,70,42,0.06), transparent 70%), radial-gradient(circle 80px at 80% 35%, rgba(70,70,42,0.05), transparent 70%)",
      animation: "gt-pulse 11s ease-in-out infinite",
      ["--pulse-max" as string]: 0.9,
      ["--pulse-min" as string]: 0.35,
    },
  ],
  scrim: "linear-gradient(rgba(243,227,178,0.25), rgba(243,227,178,0.45))",
};

// genre param kept so callers/config can diverge later without a code change
export function discoverBackdropFor(genre: string): DiscoverBackdropSpec {
  void genre;
  return FIREFLY_BACKDROP;
}
