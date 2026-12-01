import type { ReactNode } from 'react'
import type { PreviewKey } from '../content'

/**
 * Product previews are drawn in code so they stay crisp at any size and weigh
 * almost nothing. They are illustrations of each project's flow, not
 * screenshots, and contain no real data. Replace them with screenshots or
 * video if you prefer: <Preview /> below is the only place they are used.
 */

function Pv({ title, label, children }: { title: string; label: string; children: ReactNode }) {
  return (
    <div className="pv" role="img" aria-label={label}>
      <div className="pv-chrome" aria-hidden="true">
        <i /><i /><i />
        <span className="pv-title">{title}</span>
        <span className="pv-tag">illustration</span>
      </div>
      <div className="pv-body" aria-hidden="true">{children}</div>
    </div>
  )
}

/* ── Customer support automation: webhook → agent → reply, record ── */
function Support() {
  const steps: [string, string, boolean][] = [
    ['Webhook', 'enquiry received', false],
    ['AI agent', 'LLM understands', true],
    ['PostgreSQL', 'customer saved', false],
    ['Email', 'reply sent', false],
  ]
  return (
    <Pv title="n8n / support-workflow" label="Customer support workflow: webhook, AI agent, PostgreSQL and email">
      <div className="flow">
        <div className="flow-steps">
          {steps.map(([t, s, on]) => (
            <div key={t} className={`flow-step${on ? ' on' : ''}`}>
              <b>{t}</b>
              <small>{s}</small>
            </div>
          ))}
        </div>
        <div className="flow-msgs">
          <div className="flow-msg">
            <div className="pv-label">INCOMING ENQUIRY</div>
            <p>Hi, my order has not arrived yet. Can you check the status for me?</p>
          </div>
          <div className="flow-msg out">
            <div className="pv-label">GENERATED REPLY</div>
            <p>Hello, thanks for getting in touch. I have logged your request and will confirm the delivery status by email shortly.</p>
          </div>
        </div>
      </div>
    </Pv>
  )
}

/* ── Health symptom checker: question, grounded answer, retrieved sources ── */
function Health() {
  const rows: [string, string][] = [
    ['Common cold and flu', 'symptom guide / respiratory'],
    ['Sore throat: common causes', 'symptom guide / throat'],
    ['Fever in adults', 'symptom guide / fever'],
    ['When to see a doctor', 'care guidance / escalation'],
  ]
  return (
    <Pv title="symptom-checker / chat" label="Symptom checker chat showing a grounded answer and retrieved sources">
      <div className="atlas">
        <div className="atlas-q">
          <svg viewBox="0 0 24 24" width="1em" height="1em" fill="none"><circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2" /><path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <span>Sore throat and mild fever for two days</span>
          <kbd>EN</kbd>
        </div>
        <div className="atlas-grid">
          <div className="atlas-ans">
            <div className="pv-label">POSSIBLE CAUSES · 2 SOURCES</div>
            <p>
              These symptoms are commonly linked to a viral infection such as a cold or flu.<sup>1</sup> Rest and fluids usually help; see a doctor if symptoms worsen or last more than a few days.<sup>2</sup>
            </p>
            <div className="atlas-cites"><span>1 Symptom guide</span><span>2 Care guidance</span></div>
            <div className="atlas-skel"><i style={{ width: '88%' }} /><i style={{ width: '64%' }} /></div>
            <div className="atlas-foot"><span>✓ Grounded in retrieved context</span><span>Not a medical diagnosis</span></div>
          </div>
          <ul className="atlas-res">
            {rows.map(([t, p]) => (
              <li key={t}>
                <div><b>{t}</b><small>{p}</small></div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Pv>
  )
}

/* ── Healthcare management: stored procedure and the data flow around it ── */
function SqlServer() {
  const steps = ['TIFF input files received', 'Stored procedures process the data', 'Structured TXT output per client spec', 'UAT → Production migration, integrity kept']
  return (
    <Pv title="sql-server / healthcare" label="SQL Server stored procedure and the healthcare data processing flow">
      <div className="forge">
        <div className="forge-sql mono">
          <div><span className="k">CREATE PROCEDURE</span> dbo.usp_ProcessBatch</div>
          <div>&nbsp;&nbsp;@BatchId <span className="t">INT</span></div>
          <div><span className="k">AS BEGIN</span></div>
          <div>&nbsp;&nbsp;<span className="k">INSERT INTO</span> dbo.ProcessedRecords</div>
          <div>&nbsp;&nbsp;<span className="k">SELECT</span> ... <span className="k">FROM</span> staging.Records</div>
          <div>&nbsp;&nbsp;<span className="k">WHERE</span> BatchId = @BatchId;</div>
          <div><span className="k">END</span></div>
        </div>
        <div className="forge-plan">
          <div className="pv-label">DATA FLOW</div>
          <ol className="hc-steps">
            {steps.map((t, i) => (
              <li key={t}><span className="mono">{String(i + 1).padStart(2, '0')}</span>{t}</li>
            ))}
          </ol>
        </div>
      </div>
    </Pv>
  )
}

export function Preview({ kind }: { kind: PreviewKey }) {
  switch (kind) {
    case 'support': return <Support />
    case 'health': return <Health />
    case 'sqlserver': return <SqlServer />
  }
}
