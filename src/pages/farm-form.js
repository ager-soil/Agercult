// Create / edit a farm with location-aware setup.
import { h, icon, mount, options, whenConnected, debounce } from "../ui/dom.js";
import { t, getLanguage, fmtNum } from "../i18n/index.js";
import { db, createFarm, now, getSetting, setSetting } from "../db.js";
import { setCurrentFarm, emit } from "../store.js";
import { navigate } from "../router.js";
import { pageHeader, btn } from "../components/common.js";
import { field, openModal, toast } from "../components/feedback.js";
import { getDevicePosition, searchPlaces, reverseGeocode } from "../services/geo.js";
import { fetchSoil } from "../services/soil.js";
import { AREA_UNITS, convertArea } from "../engine/yield.js";
import { TEXTURE_KEYS } from "../engine/soil.js";

export const IRRIGATION = ["rainfed", "canal", "borewell", "openWell", "drip", "sprinkler", "pond", "river"];
export const OWNERSHIP = ["owned", "leased", "shared", "community"];

async function askLocationConsent() {
    if (await getSetting("locationConsent", false)) return true;
    const ok = await openModal({
        title: t("location.consentTitle"),
        sheet: false,
        build: close => [
            h("div", { class: "consent" },
                h("div", { class: "consent-icon" }, icon("LocateFixed", { size: 28 })),
                h("p", {}, t("location.consentBody")),
                h("ul", { class: "consent-list" },
                    h("li", {}, icon("CloudSun", { size: 16 }), t("location.use1")),
                    h("li", {}, icon("Mountain", { size: 16 }), t("location.use2")),
                    h("li", {}, icon("Map", { size: 16 }), t("location.use3")),
                    h("li", {}, icon("Lock", { size: 16 }), t("location.privacy")))),
            h("div", { class: "modal-actions" },
                h("button", { class: "btn btn-ghost", type: "button", onclick: () => close(false) }, t("location.notNow")),
                h("button", { class: "btn btn-primary", type: "button", onclick: () => close(true) }, t("location.allow")))
        ]
    });
    if (ok) await setSetting("locationConsent", true);
    return !!ok;
}

export async function render(ctx) {
    const editing = ctx.params.id ? await db.farms.get(Number(ctx.params.id)) : null;
    const farm = editing || { areaUnit: (await getSetting("areaUnit", "acre")) };
    let point = farm.lat != null ? { lat: farm.lat, lon: farm.lon } : null;
    let soil = farm.soil || null;
    let map = null, marker = null, mapLib = null;

    const f = {
        name: h("input", { class: "input", required: true, maxlength: 80, value: farm.name || "", placeholder: t("farm.namePlaceholder") }),
        growingMethod: h("select", { class: "input" }, options([
            ["soil", t("farm.soilBased")], ["hydroponics", t("farm.hydroponics")], ["aeroponics", t("farm.aeroponics")],
            ["substrate", t("farm.substrate")], ["mixed", t("farm.mixed")]
        ], farm.growingMethod || "soil")),
        hydroponicSystem: h("select", { class: "input" }, options([
            ["dwc", t("farm.dwc")], ["nft", t("farm.nft")], ["ebbFlow", t("farm.ebbFlow")], ["drip", t("farm.drip")],
            ["wick", t("farm.wick")], ["other", t("farm.other")]
        ], farm.hydroponicSystem || "dwc")),
        area: h("input", { class: "input", type: "number", min: 0, step: "any", value: farm.area ?? "" }),
        unit: h("select", { class: "input" }, options(Object.keys(AREA_UNITS).map(u => [u, t(`units.${u}`)]), farm.areaUnit || "acre")),
        soilType: h("select", { class: "input" }, h("option", { value: "" }, t("common.notSure")), options(TEXTURE_KEYS.map(k => [k, t(`soil.${k}`)]), farm.soilType)),
        irrigation: h("select", { class: "input" }, h("option", { value: "" }, "—"), options(IRRIGATION.map(k => [k, t(`irrigation.${k}`)]), farm.irrigation)),
        ownership: h("select", { class: "input" }, h("option", { value: "" }, "—"), options(OWNERSHIP.map(k => [k, t(`ownership.${k}`)]), farm.ownership)),
        address: h("input", { class: "input", maxlength: 200, value: farm.address || "", placeholder: t("farm.addressPlaceholder") }),
        notes: h("textarea", { class: "input", rows: 2, maxlength: 1000 }, farm.notes || "")
    };

    const hydroponicSystemField = field(t("farm.hydroponicSystem"), f.hydroponicSystem);
    hydroponicSystemField.hidden = f.growingMethod.value !== "hydroponics";
    f.growingMethod.addEventListener("change", () => {
        hydroponicSystemField.hidden = f.growingMethod.value !== "hydroponics";
    });

    const status = h("div", { class: "loc-status" });
    const soilBox = h("div", { class: "soil-box" });
    const searchInput = h("input", { class: "input", type: "search", placeholder: t("location.searchPlaceholder"), autocomplete: "off" });
    const results = h("ul", { class: "search-results", role: "listbox" });
    const mapEl = h("div", { class: "map map-lg" });

    const renderSoil = () => {
        if (!soil) { mount(soilBox, ""); return; }
        mount(soilBox, h("div", { class: "soil-card" },
            h("div", { class: "soil-head" }, icon("Mountain", { size: 18 }), h("strong", {}, t("soil.detected")), h("small", { class: "muted" }, soil.source)),
            h("div", { class: "soil-stats" },
                soil.texture ? h("span", {}, t("soil.texture"), ": ", h("strong", {}, t(`soil.${soil.texture}`))) : null,
                soil.ph ? h("span", {}, "pH ", h("strong", {}, fmtNum(soil.ph, { maximumFractionDigits: 1 })), soil.phClass ? ` (${t(`soil.ph_${soil.phClass}`)})` : "") : null,
                soil.soc != null ? h("span", {}, t("soil.organicCarbon"), ": ", h("strong", {}, `${fmtNum(soil.soc)} g/kg`)) : null,
                soil.clay != null ? h("span", {}, `${t("soil.clayPct")} ${fmtNum(soil.clay, { maximumFractionDigits: 0 })}% · ${t("soil.sandPct")} ${fmtNum(soil.sand, { maximumFractionDigits: 0 })}% · ${t("soil.siltPct")} ${fmtNum(soil.silt, { maximumFractionDigits: 0 })}%`) : null),
            soil.texture ? h("button", { type: "button", class: "btn btn-sm", onclick: () => { f.soilType.value = soil.texture; toast(t("soil.applied"), "success"); } }, icon("Check", { size: 14 }), t("soil.apply")) : null,
            h("small", { class: "muted" }, t("soil.disclaimer"))));
    };
    renderSoil();

    async function setPoint(lat, lon, { fly = true, label } = {}) {
        point = { lat, lon };
        mount(status, icon("MapPin", { size: 16 }), " ", `${lat.toFixed(5)}, ${lon.toFixed(5)}`);
        if (map && mapLib) {
            if (!marker) {
                marker = mapLib.L.marker([lat, lon], { draggable: true, icon: mapLib.pinIcon() }).addTo(map);
                marker.on("dragend", () => { const p = marker.getLatLng(); setPoint(p.lat, p.lng, { fly: false }); });
            } else marker.setLatLng([lat, lon]);
            if (fly) map.flyTo([lat, lon], 16, { duration: 0.8 });
        }
        if (label && !f.address.value) f.address.value = label;
        const lang = getLanguage().split("-")[0];
        reverseGeocode(lat, lon, lang).then(addr => {
            if (addr && point?.lat === lat) {
                f.address.value = addr.short;
                status.append(h("span", { class: "muted" }, ` · ${addr.short}`));
            }
        });
        mount(soilBox, h("p", { class: "muted small" }, icon("RefreshCw", { size: 14, cls: "spin" }), " ", t("soil.loading")));
        fetchSoil(lat, lon).then(s => { soil = s; renderSoil(); }).catch(() => { mount(soilBox, h("p", { class: "muted small" }, t("soil.unavailable"))); });
    }

    const useMyLocation = async () => {
        if (!(await askLocationConsent())) return;
        mount(status, icon("RefreshCw", { size: 16, cls: "spin" }), " ", t("location.locating"));
        try {
            const pos = await getDevicePosition();
            await setPoint(pos.lat, pos.lon);
            toast(t("location.found", { m: fmtNum(pos.accuracy, { maximumFractionDigits: 0 }) }), "success");
        } catch (err) {
            mount(status, icon("TriangleAlert", { size: 16 }), " ", t(err.code === "DENIED" ? "location.denied" : "location.unavailable"));
        }
    };

    const doSearch = debounce(async () => {
        const q = searchInput.value;
        if (q.trim().length < 2) { results.replaceChildren(); return; }
        try {
            const list = await searchPlaces(q, getLanguage().split("-")[0]);
            mount(results, list.length ? list.map(p => h("li", {},
                h("button", { type: "button", onclick: () => { results.replaceChildren(); searchInput.value = p.label; setPoint(p.lat, p.lon, { label: p.label }); } },
                    icon("MapPin", { size: 14 }), p.label))) : h("li", { class: "muted" }, t("location.noResults")));
        } catch { mount(results, h("li", { class: "muted" }, t("weather.unavailable"))); }
    }, 350);
    searchInput.addEventListener("input", doSearch);

    whenConnected(mapEl, async () => {
        mapLib = await import("../components/map.js");
        map = mapLib.createMap(mapEl, point || {});
        map.on("click", e => setPoint(e.latlng.lat, e.latlng.lng, { fly: false }));
        if (point) {
            marker = mapLib.L.marker([point.lat, point.lon], { draggable: true, icon: mapLib.pinIcon() }).addTo(map);
            marker.on("dragend", () => { const p = marker.getLatLng(); setPoint(p.lat, p.lng, { fly: false }); });
        }
        ctx.onCleanup(() => map.remove());
    });

    const form = h("form", {
        class: "form-grid",
        onsubmit: async e => {
            e.preventDefault();
            const area = f.area.value === "" ? null : Number(f.area.value);
            const record = {
                name: f.name.value.trim(), growingMethod: f.growingMethod.value,
                hydroponicSystem: f.growingMethod.value === "hydroponics" ? f.hydroponicSystem.value : null,
                area, areaUnit: f.unit.value,
                areaSqm: area ? Math.round(convertArea(area, f.unit.value, "sqm")) : 0,
                soilType: f.soilType.value || null, irrigation: f.irrigation.value || null, ownership: f.ownership.value || null,
                address: f.address.value.trim(), notes: f.notes.value.trim(),
                lat: point?.lat ?? null, lon: point?.lon ?? null, soil, updatedAt: now()
            };
            if (!record.name) return;
            await setSetting("areaUnit", record.areaUnit);
            let id;
            if (editing) {
                await db.farms.update(editing.id, record);
                id = editing.id;
            } else {
                id = await createFarm({ ...record, defaultPlotName: t("plot.defaultName", { n: 1 }) });
                await setCurrentFarm(id);
            }
            toast(t("farm.saved"), "success");
            emit("datachange");
            navigate(`/farms/${id}`);
        }
    },
        h("section", { class: "card" },
            h("h2", {}, icon("LocateFixed", { size: 20 }), " ", t("location.title")),
            h("p", { class: "muted" }, t("location.intro")),
            h("div", { class: "loc-actions" },
                btn(t("location.useMine"), useMyLocation, { iconName: "Navigation", cls: "btn btn-primary" }),
                h("div", { class: "search-wrap" }, icon("Search", { size: 18 }), searchInput, results)),
            mapEl,
            h("p", { class: "muted small" }, t("location.mapHint")),
            status, soilBox),
        h("section", { class: "card" },
            h("h2", {}, icon("Tractor", { size: 20 }), " ", t("farm.details")),
            field(t("farm.name"), f.name),
            field(t("farm.growingMethod"), f.growingMethod),
            hydroponicSystemField,
            field(t("farm.address"), f.address),
            h("div", { class: "row-2" }, field(t("farm.area"), f.area), field(t("farm.areaUnit"), f.unit, f.unit.value === "bigha" || f.unit.value === "katha" ? t("units.bighaNote") : null)),
            h("div", { class: "row-2" }, field(t("farm.soilType"), f.soilType), field(t("farm.irrigation"), f.irrigation)),
            field(t("farm.ownership"), f.ownership),
            field(t("farm.notes"), f.notes)),
        h("div", { class: "form-actions" },
            h("a", { class: "btn btn-ghost", href: editing ? `#/farms/${editing.id}` : "#/farms" }, t("common.cancel")),
            h("button", { type: "submit", class: "btn btn-primary btn-lg" }, icon("Check", { size: 18 }), t(editing ? "common.save" : "farm.create"))));

    return h("div", { class: "page page-narrow" },
        pageHeader(editing ? t("farm.editTitle") : t("farm.newTitle"), t("farm.newSubtitle")),
        form);
}
