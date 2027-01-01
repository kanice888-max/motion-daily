import type { CSSProperties } from "react"
import { createRoot, type Root } from "react-dom/client"
import {
  SortGlide,
  type SortGlideColumn,
  type SortGlideDir,
  type SortGlideRow,
  type SortGlideScheme,
} from "./SortGlide"

/**
 * <md-muse-sort-glide data-props='{"columns":[...],"rows":[...]}'></md-muse-sort-glide>
 * Props via data-props JSON / setProps(): columns, rows, caption, sortKey,
 * sortDir, scheme, density, duration, showRank, emptyText.
 * Listen for `sort-change` (detail: { key, dir, order }).
 * Call el.replay() to flip the current sort and watch the rows glide.
 */
const SCHEMES: SortGlideScheme[] = ["ledger", "ink", "pine"]

class SortGlideElement extends HTMLElement {
  static observedAttributes = ["data-props"]
  private root?: Root
  private propsValue: Record<string, unknown> = {}
  private sortState: { key: string; dir: SortGlideDir } | null = null
  private lastPropsSortKey: string | null = null
  private cachedData: { columns?: SortGlideColumn[]; rows?: SortGlideRow[]; caption?: string } = {}
  private lastDuration: number | null = null

  get props() { return this.propsValue }
  set props(next: Record<string, unknown>) {
    this.propsValue = next ?? {}
    this.renderTable()
  }
  setProps(next: Record<string, unknown>, reset = false) {
    this.propsValue = reset ? next ?? {} : { ...this.propsValue, ...next }
    this.renderTable()
  }
  replay() {
    if (this.sortState) {
      this.sortState = {
        key: this.sortState.key,
        dir: this.sortState.dir === "desc" ? "asc" : "desc",
      }
      this.renderTable()
    }
  }

  private parsed(): Record<string, unknown> {
    try { return { ...JSON.parse(this.getAttribute("data-props") || "{}"), ...this.propsValue } }
    catch { return this.propsValue }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderTable() }
  attributeChangedCallback() { this.renderTable() }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }

  private renderTable() {
    if (!this.root) return
    const p = this.parsed()
    // Tuning panels may replace data-props with tuning fields only; keep
    // the last real columns/rows so the table never freezes.
    if (Array.isArray(p.columns) && p.columns.length > 0) {
      this.cachedData.columns = p.columns as SortGlideColumn[]
    }
    if (Array.isArray(p.rows)) this.cachedData.rows = p.rows as SortGlideRow[]
    if (typeof p.caption === "string") this.cachedData.caption = p.caption
    const columns = this.cachedData.columns ?? []
    const rows = this.cachedData.rows ?? []
    if (columns.length === 0) return
    const duration = typeof p.duration === "number" && p.duration > 0 ? p.duration : 550
    // Duration only shows while rows glide: flip the sort so tuning is visible.
    if (this.lastDuration !== null && duration !== this.lastDuration && this.sortState) {
      this.sortState = {
        key: this.sortState.key,
        dir: this.sortState.dir === "desc" ? "asc" : "desc",
      }
    }
    this.lastDuration = duration
    // Adopt the host sortKey only when it actually changes; tuning panels
    // re-send props on every edit and must not undo the user's sort.
    const propsSortKey = typeof p.sortKey === "string" ? p.sortKey : null
    if (!this.sortState || (propsSortKey && propsSortKey !== this.lastPropsSortKey && this.lastPropsSortKey !== null)) {
      const key = propsSortKey ?? columns.find(c => c.sortable !== false)?.key ?? columns[0].key
      this.sortState = { key, dir: p.sortDir === "asc" ? "asc" : "desc" }
    }
    this.lastPropsSortKey = propsSortKey
    // Host theming: --md-sg-* variables set on the element (inline or via a
    // host class) are forwarded to the component root.
    const vars: Record<string, string> = {}
    const computed = getComputedStyle(this)
    for (const name of [
      "--md-sg-surface", "--md-sg-ink", "--md-sg-muted", "--md-sg-border",
      "--md-sg-accent", "--md-sg-sorted-bg", "--md-sg-hover-bg",
      "--md-sg-rank-bg", "--md-sg-radius", "--md-sg-row-pad",
    ]) {
      const value = computed.getPropertyValue(name).trim()
      if (value) vars[name] = value
    }
    this.root.render(
      <SortGlide
        columns={columns}
        rows={rows}
        caption={this.cachedData.caption}
        sortKey={this.sortState.key}
        sortDir={this.sortState.dir}
        onSortChange={next => {
          this.sortState = { key: next.key, dir: next.dir }
          // Defer: re-rendering the same root inside its own event handler
          // can be swallowed when a host tuning layer also listens.
          queueMicrotask(() => this.renderTable())
          this.dispatchEvent(new CustomEvent("sort-change", { bubbles: true, detail: next }))
        }}
        scheme={SCHEMES.includes(p.scheme as SortGlideScheme) ? (p.scheme as SortGlideScheme) : "ledger"}
        density={p.density === "compact" ? "compact" : "comfortable"}
        duration={duration}
        showRank={p.showRank !== false}
        emptyText={typeof p.emptyText === "string" ? p.emptyText : undefined}
        style={vars as CSSProperties}
      />,
    )
  }
}
if (!customElements.get("md-muse-sort-glide")) {
  customElements.define("md-muse-sort-glide", SortGlideElement)
}
