// Animated SVG growth ring showing progress to maturity, with stage ticks.
import { t, fmtNum } from "../i18n/index.js";

const NS = "http://www.w3.org/2000/svg";
const svgEl = (tag, attrs) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
};

export function stageRing(crop, est, { size = 120 } = {}) {
    const r = 46, c = 2 * Math.PI * r;
    const svg = svgEl("svg", { viewBox: "0 0 120 120", width: size, height: size, class: "stage-ring", role: "img" });
    const pct = Math.round((est.progress || 0) * 100);
    svg.setAttribute("aria-label", `${t(`crops.${crop.key}`)} — ${est.stageKey ? t(`stages.${est.stageKey}`) : t("cycle.planned")} ${pct}%`);
    svg.append(svgEl("circle", { cx: 60, cy: 60, r, class: "ring-track" }));
    const arc = svgEl("circle", { cx: 60, cy: 60, r, class: "ring-fill", "stroke-dasharray": `${c}`, "stroke-dashoffset": `${c}`, transform: "rotate(-90 60 60)" });
    svg.append(arc);
    // Stage ticks
    for (const s of crop.stages.slice(1)) {
        const a = (s.gdd / crop.maturityGdd) * 2 * Math.PI - Math.PI / 2;
        svg.append(svgEl("line", {
            x1: 60 + Math.cos(a) * 40, y1: 60 + Math.sin(a) * 40, x2: 60 + Math.cos(a) * 52, y2: 60 + Math.sin(a) * 52,
            class: `ring-tick ${s.gdd <= est.gdd ? "done" : ""}`
        }));
    }
    const label = svgEl("text", { x: 60, y: 58, class: "ring-pct", "text-anchor": "middle" });
    label.textContent = `${fmtNum(pct, { maximumFractionDigits: 0 })}%`;
    const sub = svgEl("text", { x: 60, y: 76, class: "ring-sub", "text-anchor": "middle" });
    sub.textContent = t("cycle.toMaturity");
    svg.append(label, sub);
    requestAnimationFrame(() => requestAnimationFrame(() => arc.setAttribute("stroke-dashoffset", `${c * (1 - (est.progress || 0))}`)));
    return svg;
}
