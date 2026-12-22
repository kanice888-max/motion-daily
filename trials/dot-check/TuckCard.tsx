import {useState, useId} from "react"
import "./tuck.css"

export interface TuckCardProps {
  title?: string
  description?: string
  initialArchived?: boolean
  onChange?: (archived: boolean) => void
}

/** The record remains visible in the archive, and one action reverses the transfer. */
export function TuckCard({title = "Field notes", description = "A little space for ideas.", initialArchived = false, onChange}: TuckCardProps) {
  const [archived, setArchived] = useState(initialArchived)
  const statusId = useId()
  function toggle() {
    const next = !archived
    setArchived(next)
    onChange?.(next)
  }
  return <section className="md-tuck" data-archived={archived} aria-label="Archive a note">
    <div className="md-tuck-top"><span>NOTE / 01</span><span className="md-tuck-state"><i/> {archived ? "ARCHIVED" : "INBOX"}</span></div>
    <div className="md-tuck-stage">
      <div className="md-tuck-grid" aria-hidden="true"/>
      <div className="md-tuck-pocket" aria-hidden="true"><div className="md-tuck-pocket-back"/><div className="md-tuck-slot"/></div>
      <div className="md-tuck-card">
        <div className="md-tuck-paperhead"><span className="md-tuck-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M5 19V5h14M5 11h8v8M5 19h14V5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></span><span>01<br/>IDEA</span></div>
        <strong>{title}</strong><p>{description}</p>
        <div className="md-tuck-lines" aria-hidden="true"><i/><i/><i/></div>
      </div>
      <div className="md-tuck-pocket-front" aria-hidden="true"><span>FILE / A</span><svg viewBox="0 0 24 24" fill="none"><path d="M5 12h14M12 5v14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg></div>
    </div>
    <div className="md-tuck-controls">
      <div id={statusId} role="status" aria-live="polite"><strong>{archived ? "Note tucked away." : "Ready to tuck."}</strong><span>{archived ? "Still yours. Restore anytime." : "Keep it close, clear your desk."}</span></div>
      <button type="button" onClick={toggle} aria-describedby={statusId}>
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">{archived ? <path d="M9 5l-6 6 6 6M3 11h11a6 6 0 016 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/> : <><rect x="4" y="12" width="16" height="8" rx="2" stroke="currentColor" strokeWidth="1.7"/><path d="M12 3v12m-4-4 4 4 4-4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/></>}</svg>
        {archived ? "Restore" : "Archive"}
      </button>
    </div>
  </section>
}
