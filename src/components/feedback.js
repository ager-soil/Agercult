// Toasts, modal dialogs and confirm/prompt replacements.
import { h, icon } from "../ui/dom.js";
import { t } from "../i18n/index.js";

export function toast(message, kind = "info", ms = 3500) {
    let host = document.getElementById("toasts");
    if (!host) { host = h("div", { id: "toasts", "aria-live": "polite" }); document.body.appendChild(host); }
    const ic = { success: "CircleCheck", error: "TriangleAlert", warning: "TriangleAlert", info: "Info" }[kind] || "Info";
    const node = h("div", { class: `toast toast-${kind}`, role: kind === "error" ? "alert" : "status" }, icon(ic, { size: 18 }), h("span", {}, message));
    host.appendChild(node);
    setTimeout(() => { node.classList.add("leaving"); setTimeout(() => node.remove(), 300); }, ms);
}

/**
 * Opens a modal dialog. `build(close)` returns the body content.
 * Resolves with the value passed to close().
 */
export function openModal({ title, build, wide = false, sheet = true }) {
    return new Promise(resolve => {
        const dialog = h("dialog", { class: `modal ${wide ? "modal-wide" : ""} ${sheet ? "modal-sheet" : ""}` });
        const close = value => {
            dialog.classList.add("closing");
            setTimeout(() => { dialog.close(); dialog.remove(); resolve(value); }, 180);
        };
        const header = h("header", { class: "modal-header" },
            h("h2", {}, title),
            h("button", { class: "icon-btn", type: "button", "aria-label": t("common.close"), onclick: () => close(undefined) }, icon("X"))
        );
        const body = h("div", { class: "modal-body" });
        dialog.append(header, body);
        const content = build(close, body);
        if (content) body.append(...[content].flat());
        dialog.addEventListener("cancel", e => { e.preventDefault(); close(undefined); });
        dialog.addEventListener("click", e => { if (e.target === dialog) close(undefined); });
        document.body.appendChild(dialog);
        dialog.showModal();
        const focusable = body.querySelector("input, select, textarea, button");
        focusable?.focus();
    });
}

export function confirmDialog(message, { danger = false, okLabel } = {}) {
    return openModal({
        title: t("common.confirm"),
        sheet: false,
        build: close => [
            h("p", { class: "modal-message" }, message),
            h("div", { class: "modal-actions" },
                h("button", { class: "btn btn-ghost", type: "button", onclick: () => close(false) }, t("common.cancel")),
                h("button", { class: `btn ${danger ? "btn-danger" : "btn-primary"}`, type: "button", onclick: () => close(true) }, okLabel || t("common.ok")))
        ]
    }).then(v => !!v);
}

export function promptDialog(message, { type = "text", placeholder = "", okLabel } = {}) {
    return openModal({
        title: message,
        sheet: false,
        build: close => {
            const input = h("input", { type, placeholder, class: "input", autocomplete: "off" });
            const form = h("form", { onsubmit: e => { e.preventDefault(); close(input.value); } },
                input,
                h("div", { class: "modal-actions" },
                    h("button", { class: "btn btn-ghost", type: "button", onclick: () => close(null) }, t("common.cancel")),
                    h("button", { class: "btn btn-primary", type: "submit" }, okLabel || t("common.ok"))));
            return form;
        }
    }).then(v => (v === undefined ? null : v));
}

export function emptyState(iconName, title, text, action) {
    return h("div", { class: "empty" },
        h("div", { class: "empty-icon" }, icon(iconName, { size: 32 })),
        h("h3", {}, title),
        text ? h("p", {}, text) : null,
        action || null);
}

export function skeleton(lines = 3) {
    return h("div", { class: "skeleton-block" }, Array.from({ length: lines }, (_, i) => h("div", { class: "skeleton", style: { width: `${90 - i * 15}%` } })));
}

export function field(label, control, hint) {
    const id = control.id || `f${Math.random().toString(36).slice(2, 8)}`;
    control.id = id;
    return h("label", { class: "field", for: id }, h("span", { class: "field-label" }, label), control, hint ? h("small", { class: "field-hint" }, hint) : null);
}
