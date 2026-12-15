import { h, icon, mount, whenConnected } from "../ui/dom.js";
import { t, fmtNum, fmtDay } from "../i18n/index.js";
import { db, deleteFarm, deleteField, now } from "../db.js";
import { store, setCurrentFarm, emit } from "../store.js";
import { navigate, link } from "../router.js";
import { pageHeader, linkBtn, btn, cropName, stageName, weatherNow, forecastStrip, ACTIVITY_ICON, kpi } from "../components/common.js";
import { confirmDialog, promptDialog, emptyState, skeleton, toast } from "../components/feedback.js";
import { stageRing } from "../components/stage-ring.js";
import { stageFor } from "../services/intel.js";
import { getForecast } from "../services/weather.js";
import { convertArea, summarizeCycle } from "../engine/yield.js";
import { openLogForm } from "../components/forms.js";

const TABS = ["overview", "plots", "crops", "history"];
const acres = sqm => fmtNum(convertArea(sqm || 0, "sqm", "acre"), { maximumFractionDigits: 2 });

export async function render(ctx) {
    const id = Number(ctx.params.id);
    const farm = await db.farms.get(id);
    if (!farm) return emptyState("Tractor", t("farm.notFound"), "", linkBtn("/farms", t("nav.farms")));
    const tab = TABS.includes(ctx.query.tab) ? ctx.query.tab : "overview";

    const header = pageHeader(farm.name, farm.address || t("farm.noLocation"),
        farm.id !== store.farmId ? btn(t("farm.makeCurrent"), () => setCurrentFarm(farm.id), { iconName: "Check", cls: "btn btn-ghost" }) : null,
        linkBtn(`/farms/${farm.id}/edit`, t("common.edit"), "Pencil", "btn"),
        btn("", async () => {
            if (!(await confirmDialog(t("farm.deleteConfirm", { name: farm.name }), { danger: true, okLabel: t("common.delete") }))) return;
            await deleteFarm(farm.id);
            if (store.farmId === farm.id) await setCurrentFarm((await db.farms.toCollection().first())?.id ?? null);
            toast(t("farm.deleted"), "success");
            navigate("/farms");
        }, { iconName: "Trash2", cls: "btn btn-danger-ghost", "aria-label": t("common.delete") }));

    const tabs = h("div", { class: "tabs", role: "tablist" }, TABS.map(k =>
        h("a", { href: link(`/farms/${farm.id}?tab=${k}`), class: `tab ${k === tab ? "active" : ""}`, role: "tab", "aria-selected": String(k === tab) }, t(`farmTabs.${k}`))));

    const body = await ({ overview, plots, crops, history })[tab](farm, ctx);
    return h("div", { class: "page" }, header, tabs, body);
}

async function overview(farm) {
    const wx = h("div", {}, skeleton(2));
    if (farm.lat != null) {
        getForecast(farm.lat, farm.lon).then(f => mount(wx, weatherNow(f), forecastStrip(f.daily))).catch(() => mount(wx, h("p", { class: "muted" }, t("weather.unavailable"))));
    } else mount(wx, h("p", { class: "muted" }, t("farm.noLocation"), " ", h("a", { href: link(`/farms/${farm.id}/edit`), class: "link" }, t("farm.addLocation"))));

    const [cycles, logs, harvests] = await Promise.all([
        db.cycles.where("farmId").equals(farm.id).toArray(),
        db.logs.where("farmId").equals(farm.id).toArray(),
        db.harvests.where("farmId").equals(farm.id).toArray()
    ]);
    const sum = summarizeCycle({ logs, harvests });
    const s = farm.soil;
    const info = [
        ["farm.area", farm.area ? `${fmtNum(farm.area)} ${t(`units.${farm.areaUnit || "acre"}`)}` : "—"],
        ["farm.soilType", farm.soilType ? t(`soil.${farm.soilType}`) : "—"],
        ["farm.irrigation", farm.irrigation ? t(`irrigation.${farm.irrigation}`) : "—"],
        ["farm.ownership", farm.ownership ? t(`ownership.${farm.ownership}`) : "—"],
        ["farm.coordinates", farm.lat != null ? `${farm.lat.toFixed(4)}, ${farm.lon.toFixed(4)}` : "—"]
    ];
    return h("div", { class: "grid-2" },
        h("section", { class: "card" }, h("h2", {}, t("weather.now")), wx),
        h("section", { class: "card" },
            h("h2", {}, t("farm.profile")),
            h("dl", { class: "info-list" }, info.flatMap(([k, v]) => [h("dt", {}, t(k)), h("dd", {}, v)])),
            s ? h("div", { class: "soil-card mt" },
                h("div", { class: "soil-head" }, icon("Mountain", { size: 18 }), h("strong", {}, t("soil.detected"))),
                h("div", { class: "soil-stats" },
                    s.texture ? h("span", {}, t("soil.texture"), ": ", h("strong", {}, t(`soil.${s.texture}`))) : null,
                    s.ph ? h("span", {}, "pH ", h("strong", {}, fmtNum(s.ph))) : null,
                    s.soc != null ? h("span", {}, t("soil.organicCarbon"), ": ", h("strong", {}, `${fmtNum(s.soc)} g/kg`)) : null)) : null,
            farm.notes ? h("p", { class: "muted mt" }, farm.notes) : null),
        h("section", { class: "card span-2" },
            h("h2", {}, t("yield.title")),
            h("div", { class: "kpis" },
                kpi(t("yield.cycles"), fmtNum(cycles.length), "Sprout"),
                kpi(t("yield.harvested"), `${fmtNum(sum.totalKg / 100)} ${t("units.quintal")}`, "Wheat"),
                kpi(t("yield.cost"), fmtNum(sum.cost, { style: "currency", currency: "INR", maximumFractionDigits: 0 }), "Coins"),
                kpi(t("yield.profit"), fmtNum(sum.profit, { style: "currency", currency: "INR", maximumFractionDigits: 0 }), "ChartColumn", sum.profit >= 0 ? "good" : "bad"))));
}

async function plots(farm, ctx) {
    const fields = await db.fields.where("farmId").equals(farm.id).toArray();
    const mapEl = h("div", { class: "map map-lg" });
    const list = h("div", { class: "plot-list" });

    const renderList = async () => {
        const rows = await db.fields.where("farmId").equals(farm.id).toArray();
        mount(list, rows.map(f => h("div", { class: "plot-row" },
            h("div", { class: "plot-swatch", style: { background: f.geometry ? "#facc15" : "var(--line)" } }),
            h("div", { class: "grow" }, h("strong", {}, f.name), h("small", { class: "muted" }, ` · ${acres(f.areaSqm)} ${t("units.acre")} · ${fmtNum((f.areaSqm || 0) / 10000, { maximumFractionDigits: 3 })} ${t("units.hectare")}`),
                f.geometry ? null : h("small", { class: "muted" }, ` · ${t("plot.noBoundary")}`)),
            h("button", {
                class: "icon-btn", "aria-label": t("common.rename"), onclick: async () => {
                    const name = await promptDialog(t("plot.rename"), { placeholder: f.name });
                    if (name?.trim()) { await db.fields.update(f.id, { name: name.trim() }); renderList(); }
                }
            }, icon("Pencil", { size: 16 })),
            h("button", {
                class: "icon-btn", "aria-label": t("plot.setArea"), title: t("plot.setArea"), onclick: async () => {
                    const v = await promptDialog(t("plot.areaAcres"), { type: "number", placeholder: acres(f.areaSqm) });
                    if (v && Number(v) > 0) { await db.fields.update(f.id, { areaSqm: Math.round(convertArea(Number(v), "acre", "sqm")) }); renderList(); }
                }
            }, icon("Scale", { size: 16 })),
            rows.length > 1 ? h("button", {
                class: "icon-btn danger", "aria-label": t("common.delete"), onclick: async () => {
                    if (!(await confirmDialog(t("plot.deleteConfirm", { name: f.name }), { danger: true }))) return;
                    await deleteField(f.id); ctx.rerender();
                }
            }, icon("Trash2", { size: 16 })) : null)));
    };
    renderList();

    whenConnected(mapEl, async () => {
        const m = await import("../components/map.js");
        await m.loadGeoman();
        const map = m.createMap(mapEl, farm.lat != null ? { lat: farm.lat, lon: farm.lon, zoom: 17 } : {});
        ctx.onCleanup(() => map.remove());
        if (farm.lat != null) m.L.marker([farm.lat, farm.lon], { icon: m.pinIcon() }).addTo(map);
        const layers = fields.map(f => m.addPlotLayer(map, f)).filter(Boolean);
        if (layers.length) map.fitBounds(m.L.featureGroup(layers).getBounds().pad(0.3));
        await m.enableDrawing(map, {
            onCreate: async (geojson, areaSqm, layer) => {
                const unnamed = fields.find(f => !f.geometry && fields.length === 1);
                const defaultName = unnamed ? unnamed.name : t("plot.defaultName", { n: fields.length + 1 });
                const name = (await promptDialog(t("plot.namePrompt", { area: acres(areaSqm) }), { placeholder: defaultName })) ?? null;
                if (name === null) { map.removeLayer(layer); return; }
                if (unnamed) {
                    // First boundary drawn: attach it to the default plot.
                    await db.fields.update(unnamed.id, { geometry: geojson, areaSqm, name: name.trim() || unnamed.name });
                    unnamed.geometry = geojson;
                } else {
                    const id = await db.fields.add({ farmId: farm.id, name: name.trim() || defaultName, geometry: geojson, areaSqm, createdAt: now() });
                    fields.push({ id, geometry: geojson });
                }
                map.removeLayer(layer);
                toast(t("plot.saved", { area: acres(areaSqm) }), "success");
                ctx.rerender();
            },
            onEdit: async (plotId, geojson, areaSqm) => {
                await db.fields.update(plotId, { geometry: geojson, areaSqm });
                renderList();
            }
        });
    });

    return h("div", { class: "grid-2 plots-layout" },
        h("section", { class: "card span-2" },
            h("div", { class: "card-head" }, h("h2", {}, t("plot.mapTitle")), h("small", { class: "muted" }, t("plot.drawHint"))),
            mapEl),
        h("section", { class: "card span-2" },
            h("div", { class: "card-head" }, h("h2", {}, t("plot.listTitle")),
                btn(t("plot.addNoMap"), async () => {
                    const name = await promptDialog(t("plot.namePromptSimple"), { placeholder: t("plot.defaultName", { n: fields.length + 1 }) });
                    if (name === null) return;
                    await db.fields.add({ farmId: farm.id, name: name.trim() || t("plot.defaultName", { n: fields.length + 1 }), geometry: null, areaSqm: 0, createdAt: now() });
                    renderList();
                }, { iconName: "Plus", cls: "btn btn-sm" })),
            list));
}

async function crops(farm) {
    const cycles = await db.cycles.where("farmId").equals(farm.id).reverse().sortBy("sowingDate");
    const fields = Object.fromEntries((await db.fields.where("farmId").equals(farm.id).toArray()).map(f => [f.id, f]));
    const add = linkBtn(`/cycles/new?farm=${farm.id}`, t("cycle.add"), "Plus");
    if (!cycles.length) return emptyState("Sprout", t("dash.noCropsTitle"), t("dash.noCropsText"), add);
    const active = cycles.filter(c => c.status !== "closed");
    const closed = cycles.filter(c => c.status === "closed");
    const card = c => {
        const ringBox = h("div", { class: "ring-slot" });
        stageFor(c, farm).then(s => { if (s) mount(ringBox, stageRing(s.crop, s.est, { size: 84 })); });
        return h("a", { class: "crop-card", href: link(`/cycles/${c.id}`) }, ringBox,
            h("div", { class: "crop-card-body" },
                h("h3", {}, cropName(c.crop), c.variety ? h("small", {}, ` · ${c.variety}`) : null),
                h("p", { class: "small muted" }, `${fields[c.fieldId]?.name || "—"} · ${t(`season.${c.season || "kharif"}`)} · ${fmtDay(c.sowingDate)}`),
                c.status === "closed" ? h("span", { class: "pill" }, t("cycle.closed")) : null));
    };
    return h("div", {},
        h("div", { class: "section-head" }, h("h2", {}, t("cycle.active")), add),
        active.length ? h("div", { class: "crop-cards" }, active.map(card)) : h("p", { class: "muted" }, t("farm.noActiveCrops")),
        closed.length ? [h("h2", { class: "mt" }, t("cycle.past")), h("div", { class: "crop-cards" }, closed.map(card))] : null);
}

async function history(farm) {
    const logs = await db.logs.where("farmId").equals(farm.id).reverse().sortBy("date");
    const cycles = Object.fromEntries((await db.cycles.where("farmId").equals(farm.id).toArray()).map(c => [c.id, c]));
    return h("section", { class: "card" },
        h("div", { class: "card-head" }, h("h2", {}, t("log.history")),
            h("div", { class: "row-actions" },
                btn(t("log.add"), async () => { if (await openLogForm({ farmId: farm.id })) emit("datachange"); }, { iconName: "Plus", cls: "btn btn-sm btn-primary" }),
                h("a", { class: "btn btn-sm", href: link(`/logs?farm=${farm.id}`) }, t("common.viewAll")))),
        logs.length ? h("ol", { class: "timeline" }, logs.slice(0, 30).map(l => h("li", {},
            h("span", { class: "tl-dot" }, icon(ACTIVITY_ICON[l.type] || "ClipboardList", { size: 14 })),
            h("div", {}, h("strong", {}, t(`activity.${l.type}`)), cycles[l.cycleId] ? h("span", { class: "muted" }, ` · ${cropName(cycles[l.cycleId].crop)}`) : null,
                h("div", { class: "small muted" }, fmtDay(l.date), l.product ? ` · ${l.product}` : "", l.notes ? ` · ${l.notes}` : "")))))
            : h("p", { class: "muted" }, t("log.empty")));
}
