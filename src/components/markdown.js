// Renders AI replies as sanitised Markdown (the only place HTML is generated
// from model output; DOMPurify strips scripts, handlers and unsafe URLs).
import { marked } from "marked";
import DOMPurify from "dompurify";

marked.setOptions({ gfm: true, breaks: true });

export function renderMarkdown(text) {
    const html = DOMPurify.sanitize(marked.parse(String(text || "")), {
        ALLOWED_TAGS: ["p", "br", "strong", "em", "b", "i", "ul", "ol", "li", "h3", "h4", "h5", "blockquote", "code", "pre", "table", "thead", "tbody", "tr", "th", "td", "hr", "a"],
        ALLOWED_ATTR: ["href"]
    });
    const tpl = document.createElement("template");
    tpl.innerHTML = html;
    tpl.content.querySelectorAll("a").forEach(a => { a.target = "_blank"; a.rel = "noopener noreferrer"; });
    return tpl.content;
}
