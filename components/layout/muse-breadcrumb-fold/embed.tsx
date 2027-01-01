import type { CSSProperties } from "react"
import { createRoot, type Root } from "react-dom/client"
import {
  BreadcrumbFold,
  type BreadcrumbFoldScheme,
  type BreadcrumbFoldSeparator,
  type BreadcrumbItem,
} from "./BreadcrumbFold"

/**
 * <md-muse-breadcrumb-fold data-props='{"items":[{"id":"root","label":"全部文件"}]}'></md-muse-breadcrumb-fold>
 * Props via attributes or data-props JSON / setProps():
 * items, maxVisible, expanded, scheme, separator, label.
 * Listen for `breadcrumb-navigate` (detail: { item, index }) and
 * `breadcrumb-expand` (detail: { expanded }).
 */
const SCHEMES: BreadcrumbFoldScheme[] = ["slate", "forest", "plum"]

class BreadcrumbFoldElement extends HTMLElement {
  static observedAttributes = ["data-props", "max-visible", "scheme", "separator", "label"]
  private root?: Root
  private propsValue: Record<string, unknown> = {}
  private cachedItems: BreadcrumbItem[] = []

  get props() { return this.propsValue }
  set props(next: Record<string, unknown>) { this.propsValue = next ?? {}; this.renderCrumb() }
  setProps(next: Record<string, unknown>, reset = false) {
    this.propsValue = reset ? next ?? {} : { ...this.propsValue, ...next }
    this.renderCrumb()
  }

  private parsed(): Record<string, unknown> {
    try { return { ...JSON.parse(this.getAttribute("data-props") || "{}"), ...this.propsValue } }
    catch { return this.propsValue }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderCrumb() }
  attributeChangedCallback() { this.renderCrumb() }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }

  private renderCrumb() {
    if (!this.root) return
    const p = this.parsed()
    const rawItems = Array.isArray(p.items) ? p.items : []
    const items: BreadcrumbItem[] = rawItems
      .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
      .map((x, i) => ({
        id: typeof x.id === "string" ? x.id : `crumb-${i}`,
        label: typeof x.label === "string" ? x.label : String(x.label ?? ""),
        href: typeof x.href === "string" ? x.href : undefined,
      }))
      .filter(x => x.label.length > 0)
    // Tuning panels may replace data-props with tuning fields only; keep
    // the last real items so scheme/maxVisible/separator edits still apply.
    if (items.length > 0) this.cachedItems = items
    if (this.cachedItems.length === 0) return
    const schemeRaw = typeof p.scheme === "string" ? p.scheme : this.getAttribute("scheme")
    const scheme = SCHEMES.includes(schemeRaw as BreadcrumbFoldScheme)
      ? (schemeRaw as BreadcrumbFoldScheme)
      : "slate"
    const sepRaw = typeof p.separator === "string" ? p.separator : this.getAttribute("separator")
    const separator: BreadcrumbFoldSeparator = sepRaw === "slash" ? "slash" : "chevron"
    const mvRaw = typeof p.maxVisible === "number" ? p.maxVisible : Number(this.getAttribute("max-visible"))
    const vars: Record<string, string> = {}
    for (let i = 0; i < this.style.length; i++) {
      const name = this.style[i]
      if (name.startsWith("--md-crumb-")) vars[name] = this.style.getPropertyValue(name)
    }
    this.root.render(
      <BreadcrumbFold
        items={this.cachedItems}
        maxVisible={Number.isFinite(mvRaw) && mvRaw > 0 ? mvRaw : 4}
        expanded={typeof p.expanded === "boolean" ? p.expanded : undefined}
        scheme={scheme}
        separator={separator}
        label={typeof p.label === "string" ? p.label : this.getAttribute("label") || undefined}
        style={vars as CSSProperties}
        onNavigate={(item, index) =>
          this.dispatchEvent(new CustomEvent("breadcrumb-navigate", {
            bubbles: true, detail: { item, index },
          }))}
        onExpandChange={expanded =>
          this.dispatchEvent(new CustomEvent("breadcrumb-expand", {
            bubbles: true, detail: { expanded },
          }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-breadcrumb-fold")) {
  customElements.define("md-muse-breadcrumb-fold", BreadcrumbFoldElement)
}
