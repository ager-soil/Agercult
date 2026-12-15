// Leaflet map with satellite + street layers, a farm pin and (optionally)
// Geoman polygon drawing for plot boundaries. Loaded lazily.
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import area from "@turf/area";
import { t } from "../i18n/index.js";

let geomanLoaded = null;
// Geoman attaches map.pm when a map is constructed, so load it before createMap().
export async function loadGeoman() {
    if (!geomanLoaded) {
        window.L = L;
        geomanLoaded = Promise.all([import("@geoman-io/leaflet-geoman-free"), import("@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css")]);
    }
    return geomanLoaded;
}

export const DEFAULT_CENTER = [22.5, 79.0]; // India

export function pinIcon(cls = "") {
    return L.divIcon({ className: `map-pin ${cls}`, html: '<span></span>', iconSize: [30, 42], iconAnchor: [15, 40] });
}

export function createMap(el, { lat, lon, zoom = 15, interactive = true } = {}) {
    const center = lat != null ? [lat, lon] : DEFAULT_CENTER;
    const map = L.map(el, {
        center, zoom: lat != null ? zoom : 5, zoomControl: interactive, attributionControl: true,
        dragging: interactive, scrollWheelZoom: false, doubleClickZoom: interactive, touchZoom: interactive, keyboard: interactive
    });
    const satellite = L.layerGroup([
        L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", {
            maxZoom: 19, attribution: "Imagery © Esri, Maxar, Earthstar Geographics"
        }),
        L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19 })
    ]);
    const street = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    });
    satellite.addTo(map);
    if (interactive) L.control.layers({ [t("map.satellite")]: satellite, [t("map.street")]: street }, {}, { position: "topright" }).addTo(map);
    // Leaflet measures the container on creation; re-measure once it is laid out.
    setTimeout(() => map.invalidateSize(), 50);
    return map;
}

export function geometryAreaSqm(geojson) {
    try { return Math.round(area(geojson)); } catch { return 0; }
}

/** Enables drawing / editing polygons. onCreate(geojson, areaSqm, layer). */
export async function enableDrawing(map, { onCreate, onEdit } = {}) {
    await loadGeoman();
    if (!map.pm) map.pm = new L.PM.Map(map); // map was created before Geoman loaded
    map.pm.setLang?.("en");
    map.pm.addControls({
        position: "topleft", drawMarker: false, drawCircleMarker: false, drawPolyline: false, drawCircle: false,
        drawText: false, cutPolygon: false, rotateMode: false, drawRectangle: true, drawPolygon: true,
        editMode: true, dragMode: false, removalMode: false
    });
    map.pm.setGlobalOptions({ pathOptions: { color: "#facc15", weight: 3, fillOpacity: 0.15 } });
    map.on("pm:create", e => {
        const gj = e.layer.toGeoJSON();
        onCreate?.(gj, geometryAreaSqm(gj), e.layer);
    });
    if (onEdit) {
        map.on("pm:globaleditmodetoggled", e => {
            if (e.enabled) return;
            map.eachLayer(layer => {
                if (layer.options?.plotId) {
                    const gj = layer.toGeoJSON();
                    onEdit(layer.options.plotId, gj, geometryAreaSqm(gj));
                }
            });
        });
    }
}

export function addPlotLayer(map, field, { color = "#facc15", onClick } = {}) {
    if (!field.geometry) return null;
    const layer = L.geoJSON(field.geometry, { style: { color, weight: 3, fillOpacity: 0.18 } });
    layer.eachLayer(l => { l.options.plotId = field.id; });
    layer.bindTooltip(field.name, { permanent: true, direction: "center", className: "plot-label" });
    if (onClick) layer.on("click", () => onClick(field));
    layer.addTo(map);
    return layer;
}

export { L };
