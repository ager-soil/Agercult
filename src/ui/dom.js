// Tiny, XSS-safe DOM builder: strings always become text nodes.
import {
    createElement, Sun, Moon, SunMedium, MoonStar, CloudSun, CloudMoon, Cloud, CloudFog, CloudDrizzle, CloudRain,
    CloudRainWind, CloudSnow, CloudLightning, Sprout, Tractor, Wheat, CalendarDays, ScanLine, MessagesSquare, BookOpen,
    Settings, Map, Droplets, Wind, Bell, Languages, Plus, Trash2, Pencil, ChevronRight, LocateFixed, Search, Download,
    Upload, Sparkles, Mic, Send, Camera, Thermometer, Leaf, Bug, ClipboardList, ChartColumn, House, Menu, X, Check,
    TriangleAlert, Info, ShieldAlert, Sunrise, Sunset, Gauge, Printer, KeyRound, Lock, SprayCan, Shovel, Scissors,
    Coins, Scale, MapPin, Layers, RefreshCw, WifiOff, CircleCheck, Circle, Clock, Flower2, Waves, Snowflake, Flame,
    Globe, User, Trees, Navigation, Eraser, Mountain, Grid2x2
} from "lucide";

const ICONS = {
    Sun, Moon, SunMedium, MoonStar, CloudSun, CloudMoon, Cloud, CloudFog, CloudDrizzle, CloudRain, CloudRainWind, CloudSnow,
    CloudLightning, Sprout, Tractor, Wheat, CalendarDays, ScanLine, MessagesSquare, BookOpen, Settings, Map, Droplets, Wind,
    Bell, Languages, Plus, Trash2, Pencil, ChevronRight, LocateFixed, Search, Download, Upload, Sparkles, Mic, Send, Camera,
    Thermometer, Leaf, Bug, ClipboardList, ChartColumn, House, Menu, X, Check, TriangleAlert, Info, ShieldAlert, Sunrise,
    Sunset, Gauge, Printer, KeyRound, Lock, SprayCan, Shovel, Scissors, Coins, Scale, MapPin, Layers, RefreshCw, WifiOff,
    CircleCheck, Circle, Clock, Flower2, Waves, Snowflake, Flame, Globe, User, Trees, Navigation, Eraser, Mountain, Grid2x2
};

export function icon(name, { size = 20, cls = "" } = {}) {
    const node = ICONS[name] || Circle;
    const svg = createElement(node);
    svg.setAttribute("width", size);
    svg.setAttribute("height", size);
    svg.setAttribute("aria-hidden", "true");
    svg.classList.add("icon");
    if (cls) cls.split(" ").forEach(c => c && svg.classList.add(c));
    return svg;
}

export function h(tag, props = {}, ...children) {
    const el = document.createElement(tag);
    if (props === null || typeof props !== "object" || props instanceof Node || Array.isArray(props)) {
        children.unshift(props);
        props = {};
    }
    for (const [k, v] of Object.entries(props)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === "class") el.className = v;
        else if (k === "text") el.textContent = v;
        else if (k === "style" && typeof v === "object") Object.assign(el.style, v);
        else if (k === "dataset") Object.assign(el.dataset, v);
        else if (k === "on") for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
        else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
        else if (k === "value") el.value = v;
        else if (k === "checked" || k === "disabled" || k === "selected" || k === "hidden" || k === "required" || k === "multiple") el[k] = !!v;
        else el.setAttribute(k, v === true ? "" : v);
    }
    append(el, children);
    return el;
}

export function append(el, children) {
    for (const c of children.flat(Infinity)) {
        if (c === null || c === undefined || c === false) continue;
        el.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
}

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function mount(target, ...children) {
    target.replaceChildren();
    append(target, children);
    return target;
}

export function options(list, selected) {
    return list.map(([value, label]) => h("option", { value, selected: String(value) === String(selected) }, label));
}

export function debounce(fn, ms = 300) {
    let id;
    return (...args) => { clearTimeout(id); id = setTimeout(() => fn(...args), ms); };
}

export function download(filename, content, type = "text/plain") {
    const blob = content instanceof Blob ? content : new Blob([content], { type });
    const a = h("a", { href: URL.createObjectURL(blob), download: filename });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/** Runs fn once el is attached to the document (e.g. to initialise maps/charts). */
export function whenConnected(el, fn, tries = 120) {
    if (el.isConnected) { requestAnimationFrame(() => fn(el)); return; }
    if (tries <= 0) return;
    requestAnimationFrame(() => whenConnected(el, fn, tries - 1));
}
