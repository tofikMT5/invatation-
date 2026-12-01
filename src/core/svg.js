// Vector ornaments drawn in code: jewelled band + frame, seal, bangle stands, icons.
const dataUrl = (svg) => `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, " ").trim())}")`;

const GEMS = `
  <radialGradient id='r' cx='.35' cy='.3' r='.8'><stop offset='0' stop-color='#FF9AAA'/><stop offset='.5' stop-color='#B3152F'/><stop offset='1' stop-color='#5C0A18'/></radialGradient>
  <radialGradient id='e' cx='.35' cy='.3' r='.8'><stop offset='0' stop-color='#8DF5CC'/><stop offset='.5' stop-color='#0F8F66'/><stop offset='1' stop-color='#05402D'/></radialGradient>
  <radialGradient id='p' cx='.35' cy='.3' r='.8'><stop offset='0' stop-color='#FFFFFF'/><stop offset='.6' stop-color='#F3E9D2'/><stop offset='1' stop-color='#B9A987'/></radialGradient>`;

/** thin gold strip with ruby / pearl / emerald studs - section dividers */
export const bandURL = () =>
  dataUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='64' height='20' viewBox='0 0 64 20'>
  <defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'>
    <stop offset='0' stop-color='#5E4513'/><stop offset='.12' stop-color='#C9A13A'/><stop offset='.4' stop-color='#FFF1B8'/>
    <stop offset='.62' stop-color='#E7C469'/><stop offset='.88' stop-color='#9A7420'/><stop offset='1' stop-color='#4A350E'/></linearGradient>${GEMS}</defs>
  <rect width='64' height='20' fill='url(#g)'/>
  <rect y='2.2' width='64' height='.7' fill='#4A350E' opacity='.5'/><rect y='17.1' width='64' height='.7' fill='#4A350E' opacity='.5'/>
  <g stroke='#6E5216' stroke-width='.7'>
    <circle cx='8' cy='10' r='4.3' fill='url(#r)'/><circle cx='24' cy='10' r='3.4' fill='url(#p)'/>
    <circle cx='40' cy='10' r='4.3' fill='url(#e)'/><circle cx='56' cy='10' r='3.4' fill='url(#p)'/></g>
  <g fill='#FFF8D6' opacity='.9'><circle cx='6.8' cy='8.7' r='.9'/><circle cx='38.8' cy='8.7' r='.9'/></g>
  <path d='M16 10l2-2.2 2 2.2-2 2.2zM48 10l2-2.2 2 2.2-2 2.2z' fill='#6E5216' opacity='.55'/></svg>`);

/** 54x54 border-image: 18px jewelled gold frame (slice 18) */
export const frameURL = () =>
  dataUrl(`<svg xmlns='http://www.w3.org/2000/svg' width='54' height='54' viewBox='0 0 54 54'>
  <defs><linearGradient id='gv' x1='0' y1='0' x2='0' y2='1'>
    <stop offset='0' stop-color='#8A6A22'/><stop offset='.25' stop-color='#E7C469'/><stop offset='.5' stop-color='#FFF1B8'/>
    <stop offset='.75' stop-color='#D4AF37'/><stop offset='1' stop-color='#7A5A18'/></linearGradient>${GEMS}</defs>
  <path fill-rule='evenodd' d='M0 0H54V54H0Z M18 18V36H36V18Z' fill='url(#gv)'/>
  <path fill-rule='evenodd' d='M1.2 1.2H52.8V52.8H1.2Z M16.8 16.8V37.2H37.2V16.8Z' fill='none' stroke='#5E4513' stroke-width='.7' opacity='.7'/>
  <path fill-rule='evenodd' d='M3.6 3.6H50.4V50.4H3.6Z M14.4 14.4V39.6H39.6V14.4Z' fill='none' stroke='#FFF4C8' stroke-width='.5' opacity='.55'/>
  <g stroke='#6E5216' stroke-width='.6'>
    <circle cx='27' cy='9' r='3.5' fill='url(#e)'/><circle cx='27' cy='45' r='3.5' fill='url(#e)'/>
    <circle cx='9' cy='27' r='3.5' fill='url(#e)'/><circle cx='45' cy='27' r='3.5' fill='url(#e)'/>
    <circle cx='9' cy='9' r='5' fill='url(#r)'/><circle cx='45' cy='9' r='5' fill='url(#r)'/>
    <circle cx='9' cy='45' r='5' fill='url(#r)'/><circle cx='45' cy='45' r='5' fill='url(#r)'/></g>
  <g fill='#FFF8D6' opacity='.85'><circle cx='7.6' cy='7.6' r='1.2'/><circle cx='43.6' cy='7.6' r='1.2'/><circle cx='7.6' cy='43.6' r='1.2'/><circle cx='43.6' cy='43.6' r='1.2'/></g></svg>`);

/** round gold seal with the couple's monogram (unique gradient ids per instance) */
let sealCount = 0;
export const sealSVG = (mono) => {
  const u = ++sealCount;
  return `
<svg class="seal-svg" viewBox="0 0 120 120" aria-hidden="true">
  <defs>
    <radialGradient id="sg1_${u}" cx=".38" cy=".32" r=".9"><stop offset="0" stop-color="#FFF3C4"/><stop offset=".35" stop-color="#E7C469"/><stop offset=".75" stop-color="#B68A24"/><stop offset="1" stop-color="#6E5216"/></radialGradient>
    <radialGradient id="sg2_${u}" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#FFF8DA"/><stop offset=".5" stop-color="#EBCB78"/><stop offset="1" stop-color="#A57C1E"/></radialGradient>
    <radialGradient id="sge_${u}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8DF5CC"/><stop offset=".5" stop-color="#0F8F66"/><stop offset="1" stop-color="#05402D"/></radialGradient>
    <radialGradient id="sgp_${u}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#F3E9D2"/><stop offset="1" stop-color="#B9A987"/></radialGradient>
  </defs>
  <circle cx="60" cy="60" r="58" fill="url(#sg1_${u})"/>
  <circle cx="60" cy="60" r="55.5" fill="none" stroke="#FFF4C8" stroke-opacity=".6" stroke-width=".8"/>
  <circle cx="60" cy="60" r="50" fill="none" stroke="#5E4513" stroke-opacity=".6" stroke-width=".8"/>
  ${Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const x = 60 + Math.sin(a) * 45;
    const y = 60 - Math.cos(a) * 45;
    return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${i % 2 ? 3 : 3.9}" fill="url(#${i % 2 ? "sgp_" : "sge_"}${u})" stroke="#6E5216" stroke-width=".6"/>`;
  }).join("")}
  <circle cx="60" cy="60" r="35" fill="url(#sg2_${u})" stroke="#7A5A18" stroke-width="1"/>
  <circle cx="60" cy="60" r="31.5" fill="none" stroke="#FFF8DA" stroke-opacity=".75" stroke-width=".7"/>
  <text x="60" y="70.6" text-anchor="middle" font-family="Pinyon Script, cursive" font-size="31" fill="#FFF3C4" opacity=".85">${mono}</text>
  <text x="60" y="69.4" text-anchor="middle" font-family="Pinyon Script, cursive" font-size="31" fill="#5A400C">${mono}</text>
</svg>`;
};

/** a bangle stand: the glass ring slides down the rod when `.on` is set on the root */
export function standSVG(kind, id) {
  const P =
    kind === "ruby"
      ? { a: "#3A040E", b: "#8E1B2F", c: "#D44863", d: "#7A1226", e: "#2E030B", hl: "#FFD3DA" }
      : { a: "#04402E", b: "#0F8F66", c: "#8DF5CC", d: "#0C7554", e: "#033224", hl: "#E4FFF3" };
  return `
<svg class="stand" viewBox="0 0 120 160" aria-hidden="true">
  <defs>
    <linearGradient id="rod${id}" x1="0" x2="1"><stop offset="0" stop-color="#7A5A18"/><stop offset=".4" stop-color="#FFF1B8"/><stop offset=".7" stop-color="#D4AF37"/><stop offset="1" stop-color="#6E5216"/></linearGradient>
    <radialGradient id="base${id}" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#FFF1B8"/><stop offset=".55" stop-color="#C9A13A"/><stop offset="1" stop-color="#6E5216"/></radialGradient>
    <radialGradient id="fin${id}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${P.c}"/><stop offset=".55" stop-color="${P.b}"/><stop offset="1" stop-color="${P.e}"/></radialGradient>
    <linearGradient id="gl${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${P.a}"/><stop offset=".3" stop-color="${P.d}"/><stop offset=".62" stop-color="${P.c}"/><stop offset=".85" stop-color="${P.b}"/><stop offset="1" stop-color="${P.e}"/></linearGradient>
    <clipPath id="up${id}"><rect x="-60" y="-40" width="120" height="40"/></clipPath>
    <clipPath id="lo${id}"><rect x="-60" y="0" width="120" height="40"/></clipPath>
    <g id="ring${id}">
      <path fill-rule="evenodd" d="M-38 0a38 13 0 1 0 76 0a38 13 0 1 0 -76 0Z M-31 -2a31 8.6 0 1 0 62 0a31 8.6 0 1 0 -62 0Z" fill="url(#gl${id})"/>
      <ellipse cx="0" cy="-2" rx="31" ry="8.6" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="1.2"/>
      <ellipse cx="0" cy="-.8" rx="34.6" ry="10.9" fill="none" stroke="#F6DD9A" stroke-width=".9" stroke-dasharray="1.1 2.4" stroke-linecap="round"/>
      <ellipse cx="0" cy="0" rx="36.8" ry="12.3" fill="none" stroke="#E7C469" stroke-opacity=".85" stroke-width=".5"/>
      <path d="M-30 7.4Q-17 12.4 -3 11.9" fill="none" stroke="${P.hl}" stroke-opacity=".75" stroke-width="1.5" stroke-linecap="round"/>
      <path d="M17 11.2Q27 9.4 33 5.2" fill="none" stroke="${P.hl}" stroke-opacity=".5" stroke-width="1" stroke-linecap="round"/>
      <path d="M-33 -4Q-24 -10.5 -12 -11.4" fill="none" stroke="${P.hl}" stroke-opacity=".35" stroke-width=".9" stroke-linecap="round"/>
    </g>
  </defs>
  <ellipse cx="60" cy="150" rx="40" ry="8" fill="#000" opacity=".28"/>
  <ellipse cx="60" cy="144" rx="38" ry="9.5" fill="url(#base${id})" stroke="#5E4513" stroke-width=".6"/>
  <ellipse cx="60" cy="141.6" rx="30" ry="6" fill="none" stroke="#FFF4C8" stroke-opacity=".6" stroke-width=".6"/>
  <g transform="translate(60 0)"><g class="float"><g class="slide"><use href="#ring${id}" y="0" clip-path="url(#up${id})"/></g></g></g>
  <rect x="56.6" y="40" width="6.8" height="104" rx="2" fill="url(#rod${id})"/>
  <circle cx="60" cy="35" r="6.4" fill="url(#fin${id})" stroke="#6E5216" stroke-width=".7"/>
  <circle cx="58" cy="33" r="1.6" fill="#fff" opacity=".8"/>
  <path d="M60 27l2.2-5-2.2-3-2.2 3z" fill="url(#rod${id})"/>
  <g transform="translate(60 0)"><g class="float"><g class="slide"><use href="#ring${id}" y="0" clip-path="url(#lo${id})"/></g></g></g>
</svg>`;
}

const I = (p, extra = "") => `<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${p}</svg>`;
export const icons = {
  soundOn: I('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/>'),
  soundOff: I('<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9.5l4 5M21 9.5l-4 5"/>'),
  chevron: I('<path d="M6 9l6 6 6-6"/>'),
  pin: I('<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/>'),
  cal: I('<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  share: I('<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12"/>'),
  replay: I('<path d="M4 12a8 8 0 1 0 2.6-5.9"/><path d="M4 4v4.5h4.5"/>'),
  minus: I('<path d="M6 12h12"/>'),
  plus: I('<path d="M12 6v12M6 12h12"/>'),
  check: I('<path d="M5 12.5l4.5 4.5L19 7.5"/>')
};
