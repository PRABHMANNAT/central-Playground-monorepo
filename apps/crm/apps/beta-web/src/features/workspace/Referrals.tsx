import { useEffect, useState } from "react";
import { apiJson } from "../../lib/api";
import "./referrals.css";

type Row = { id: string; referrer: string; referee: string; role: string; signedUpAt: string; completed: boolean };
type Report = { rows: Row[]; more: boolean };

export function Referrals({ projectId }: { projectId: string }) {
  const [page, setPage] = useState(0);
  const [generation, refresh] = useState(0);
  const [report, setReport] = useState<Report>();
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    setError("");
    setReport(undefined);
    apiJson<Report>("/v1/projects/" + projectId + "/workspace/records/referrals?page=" + page,
      { signal: controller.signal, cache: "no-store" }).then(data => {
        if (!controller.signal.aborted) setReport(data);
      }).catch(() => {
        if (!controller.signal.aborted) setError("Referrals could not be loaded. Check your access or try again.");
      });
    return () => controller.abort();
  }, [projectId, page, generation]);

  return <section className="pg-referral-report" aria-label="Referral signups">
    <header><h2>Referral signups</h2>
      <button className="workspace-button" onClick={() => refresh(n => n + 1)}>Refresh</button>
    </header>
    {error ? <p role="alert">{error}</p> : !report ? <p role="status">Loading referrals…</p> :
      report.rows.length === 0 ? <p>No signups on this page.</p> :
      <table>
        <thead><tr><th>Referrer</th><th>New account</th><th>Role</th><th>Signup date</th><th>Status</th></tr></thead>
        <tbody>{report.rows.map(row => <tr key={row.id}>
          <td>{row.referrer}</td><td>{row.referee}</td><td>{row.role}</td>
          <td><time dateTime={row.signedUpAt}>{new Date(row.signedUpAt).toLocaleDateString()}</time></td>
          <td>{row.completed ? "Setup complete" : "Signed up · setup pending"}</td>
        </tr>)}</tbody>
      </table>}
    <footer>
      <button className="workspace-button" disabled={page === 0} onClick={() => setPage(n => n - 1)}>Previous</button>
      <span>Page {page + 1}</span>
      <button className="workspace-button" disabled={!report?.more} onClick={() => setPage(n => n + 1)}>Next</button>
    </footer>
  </section>;
}
