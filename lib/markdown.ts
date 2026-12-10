import { marked, Renderer } from "marked";

const renderer = new Renderer();
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
renderer.image = ({ href, title, text }) =>
  `<img src="${esc(href)}" alt="${esc(text)}"${title ? ` title="${esc(title)}"` : ""} loading="lazy" decoding="async" />`;

export function renderMarkdown(md: string) {
  return marked.parse(md, { async: false, gfm: true, breaks: true, renderer }) as string;
}

export function renderContent(content: string, format?: string) {
  if (format !== "html") return renderMarkdown(content);
  // Admin-authored HTML from the editor: drop scripts/handlers defensively, lazy-load images.
  return content
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/<img(?![^>]*loading=)/gi, '<img loading="lazy" decoding="async"');
}
