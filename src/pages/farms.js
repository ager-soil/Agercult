import { h, icon, mount } from "../ui/dom.js";
import { t, fmtNum } from "../i18n/index.js";
import { db } from "../db.js";
import { store, setCurrentFarm } from "../store.js";
import { pageHeader, linkBtn, cropName, weatherIcon } from "../components/common.js";
import { emptyState } from "../components/feedback.js";
import { getForecast } from "../services/weather.js";
import { convertArea } from "../engine/yield.js";
import { link } from "../router.js";

export async function render() {
    const farms = await db.farms.orderBy("createdAt").toArray();
    const header = pageHeader(t("farm.title"), t("farm.subtitle"), linkBtn("/farms/new", t("farm.add"), "Plus"));
    if (!farms.length) {
        return h("div", { class: "page" }, header, emptyState("Tractor", t("farm.emptyTitle"), t("farm.emptyText"), linkBtn("/farms/new", t("farm.add"), "Plus")));
    }
    const cards = await Promise.all(farms.map(async farm => {
        const [cycles, fields] = await Promise.all([
            db.cycles.where("farmId").equals(farm.id).filter(c => c.status !== "closed").toArray(),
            db.fields.where("farmId").equals(farm.id).count()
        ]);
        const wx = h("div", { class: "farm-card-wx" });
        if (farm.lat != null) {
            getForecast(farm.lat, farm.lon).then(f => {
                if (!f?.current) return;
                mount(wx, weatherIcon(f.current.code, f.current.isDay, 22), h("strong", {}, `${fmtNum(f.current.temp, { maximumFractionDigits: 0 })}°`));
            }).catch(() => {});
        }
        const isCurrent = farm.id === store.farmId;
        return h("article", { class: `farm-card ${isCurrent ? "current" : ""}` },
            h("a", { href: link(`/farms/${farm.id}`), class: "farm-card-main" },
                h("div", { class: "farm-card-top" },
                    h("div", { class: "farm-avatar" }, icon("Tractor", { size: 22 })),
                    h("div", { class: "farm-card-title" }, h("h3", {}, farm.name), h("p", { class: "muted small" }, farm.address || t("farm.noLocation"))),
                    wx),
                h("div", { class: "farm-card-stats" },
                    h("span", {}, icon("Grid2x2", { size: 14 }), " ", t("farm.plotsCount", { count: fmtNum(fields) })),
                    farm.area ? h("span", {}, icon("Scale", { size: 14 }), " ", `${fmtNum(farm.area)} ${t(`units.${farm.areaUnit || "acre"}`)}`) : null,
                    farm.soilType ? h("span", {}, icon("Mountain", { size: 14 }), " ", t(`soil.${farm.soilType}`)) : null),
                h("div", { class: "chips" }, cycles.length
                    ? cycles.map(c => h("span", { class: "chip" }, icon("Sprout", { size: 14 }), cropName(c.crop)))
                    : h("span", { class: "muted small" }, t("farm.noActiveCrops")))),
            h("div", { class: "farm-card-foot" },
                isCurrent
                    ? h("span", { class: "pill pill-success" }, icon("Check", { size: 14 }), t("farm.current"))
                    : h("button", { class: "btn btn-sm btn-ghost", onclick: () => setCurrentFarm(farm.id) }, t("farm.makeCurrent")),
                h("a", { class: "btn btn-sm", href: link(`/cycles/new?farm=${farm.id}`) }, icon("Plus", { size: 14 }), t("cycle.add"))));
    }));
    const total = farms.reduce((s, f) => s + (convertArea(Number(f.area) || 0, f.areaUnit || "acre", "acre") || 0), 0);
    return h("div", { class: "page" }, header,
        h("p", { class: "muted" }, t("farm.summary", { count: fmtNum(farms.length), area: fmtNum(total, { maximumFractionDigits: 2 }) })),
        h("div", { class: "farm-grid" }, cards));
}
