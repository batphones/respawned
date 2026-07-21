/**
 * Genre-theme fonts, all self-hosted via next/font/google.
 *
 * `preload: false` on every family: the CSS @font-face rules ship, but
 * a font file only downloads when a rendered element actually uses it —
 * so visiting the Horror shelf pulls Metal Mania + Inter, nothing else.
 * Exposed as CSS variables consumed through the GenreTheme wrapper.
 */
import {
  Cinzel,
  Cinzel_Decorative,
  Lora,
  Rajdhani,
  Inter,
  Caveat,
  Nunito,
  Nunito_Sans,
  Metal_Mania,
  Press_Start_2P,
  VT323,
  Orbitron,
  Titillium_Web,
  Roboto,
  Rubik,
  Merriweather,
  Fredoka,
  Baloo_2,
  Quicksand,
  Special_Elite,
} from "next/font/google";

const cinzel = Cinzel({ subsets: ["latin"], variable: "--font-cinzel", preload: false });
const cinzelDecorative = Cinzel_Decorative({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-cinzel-decorative", preload: false });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", preload: false });
const rajdhani = Rajdhani({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-rajdhani", preload: false });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", preload: false });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", preload: false });
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", preload: false });
const nunitoSans = Nunito_Sans({ subsets: ["latin"], variable: "--font-nunito-sans", preload: false });
const metalMania = Metal_Mania({ subsets: ["latin"], weight: "400", variable: "--font-metal-mania", preload: false });
const pressStart = Press_Start_2P({ subsets: ["latin"], weight: "400", variable: "--font-press-start", preload: false });
const vt323 = VT323({ subsets: ["latin"], weight: "400", variable: "--font-vt323", preload: false });
const orbitron = Orbitron({ subsets: ["latin"], variable: "--font-orbitron", preload: false });
const titillium = Titillium_Web({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-titillium", preload: false });
const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-roboto", preload: false });
const rubik = Rubik({ subsets: ["latin"], variable: "--font-rubik", preload: false });
const merriweather = Merriweather({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-merriweather", preload: false });
const fredoka = Fredoka({ subsets: ["latin"], variable: "--font-fredoka", preload: false });
const baloo = Baloo_2({ subsets: ["latin"], variable: "--font-baloo", preload: false });
const quicksand = Quicksand({ subsets: ["latin"], variable: "--font-quicksand", preload: false });
const specialElite = Special_Elite({ subsets: ["latin"], weight: "400", variable: "--font-special-elite", preload: false });

/** Class string that mounts every theme font's CSS variable. */
export const themeFontVars = [
  cinzel,
  cinzelDecorative,
  lora,
  rajdhani,
  inter,
  caveat,
  nunito,
  nunitoSans,
  metalMania,
  pressStart,
  vt323,
  orbitron,
  titillium,
  roboto,
  rubik,
  merriweather,
  fredoka,
  baloo,
  quicksand,
  specialElite,
]
  .map((f) => f.variable)
  .join(" ");
