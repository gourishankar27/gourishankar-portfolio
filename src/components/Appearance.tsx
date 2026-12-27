import theme from "@/snapshot/theme.json";
import home from "@/snapshot/home.json";
// Values are bounded numbers, enum selections and six-digit colors in the snapshot.
export function Appearance() {
  const { desktop: d, mobile: m } = home;
  return (
    <style>{`
 :root:not([data-theme="light"]){--paper:${theme.background};--a:${theme.accent}}
 body{font-family:${theme.font},Arial,sans-serif}
 .wrap{max-width:${13.4 * theme.spacing}px}
 .photo img{transform-origin:${d.x}% ${d.y}%;object-position:${d.x}% ${d.y}%;transform:scale(${d.zoom / 100})}
 @media(max-width:760px){.hero .photo img{transform-origin:${m.x}% ${m.y}%;object-position:${m.x}% ${m.y}%;transform:scale(${m.zoom / 100})}}
 .sky{opacity:${theme.intensity / 100}}
 .sky .spark{opacity:${theme.motion / 100}}
 ${theme.motion === 0 ? "*,*:before,*:after{animation:none!important;transition:none!important}" : ""}
 ${theme.orbits ? "" : ".sky ellipse,.sky g[stroke] {display:none}"}
 ${theme.branding ? "" : ".brand svg{display:none}"}
 `}</style>
  );
}
