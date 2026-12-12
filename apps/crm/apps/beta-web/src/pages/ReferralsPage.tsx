import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { ApiError, apiJson, canReviewReferrals } from "../lib/api";
import "../styles/referrals.css";

const roleLabels = { founder: "Founder", tester: "Tester" };
const statusLabels = { signed_up: "Signed up", setup_completed: "Setup completed" };
const utcDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

type Result = {
  items: {
    referrerId: string;
    refereeId: string;
    refereeEmail: string;
    role: keyof typeof roleLabels;
    status: keyof typeof statusLabels;
    occurredAt: string;
  }[];
  hasMore: boolean;
};

export function ReferralsPage() {
  const { user } = useAuth();
  return <section className="pg-referrals" aria-labelledby="referral-title">
    <h1 id="referral-title">Referrals</h1>
    {user && canReviewReferrals(user)
      ? <ReferralList key={user.id} />
      : <p>Referral details are available to signed-in CRM administrators.</p>}
  </section>;
}

function ReferralList() {
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const query = new URLSearchParams({ page: String(page) });
  if (role) query.set("role", role);
  if (status) query.set("status", status);
  const path = "/v1/workspace/referrals?" + query;
  const [result, setResult] = useState<{ path: string; data?: Result; error?: string }>();
  const current = result?.path === path ? result : undefined;

  useEffect(() => {
    const controller = new AbortController();
    void apiJson<Result>(path, { signal: controller.signal, cache: "no-store" })
      .then((data) => { if (!controller.signal.aborted) setResult({ path, data }); })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        setResult({
          path,
          error: error instanceof ApiError && error.status === 403
            ? "Your account cannot view this workspace’s referrals."
            : "Could not load referrals. Please try again."
        });
      });
    return () => controller.abort();
  }, [path, revision]);

  function retry() {
    setResult(undefined);
    setRevision((value) => value + 1);
  }

  return <>
    <p>Track referred founders and testers through signup and setup.</p>
    <div className="pg-referral-filters" role="group" aria-label="Referral filters">
      <div><label htmlFor="referral-role">Role</label><select id="referral-role" value={role} onChange={(event) => { setRole(event.target.value); setPage(1); }}>
        <option value="">All roles</option>
        {Object.entries(roleLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></div>
      <div><label htmlFor="referral-status">Status</label><select id="referral-status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
        <option value="">All statuses</option>
        {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></div>
    </div>

    {!current && <p role="status">Loading referrals…</p>}
    {current?.error && <div className="pg-referral-message">
      <p role="alert">{current.error}</p>
      <button type="button" className="hq-button" onClick={retry}>Retry</button>
    </div>}
    {current?.data && (current.data.items.length ? (
      <div className="pg-referral-table" role="region" aria-label="Referral results" tabIndex={0}>
        <table aria-label="Referred signups">
          <thead><tr>
            <th scope="col">Referrer ID</th>
            <th scope="col">Referee</th>
            <th scope="col">Role</th>
            <th scope="col">Status</th>
            <th scope="col">Status date (UTC)</th>
          </tr></thead>
          <tbody>{current.data.items.map((item) => (
            <tr key={item.refereeId}>
              <td>{item.referrerId}</td>
              <td>{item.refereeEmail}<small>ID {item.refereeId}</small></td>
              <td>{roleLabels[item.role]}</td>
              <td>{statusLabels[item.status]}</td>
              <td><time dateTime={item.occurredAt}>{utcDate.format(new Date(item.occurredAt))}</time></td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    ) : <p className="pg-referral-message" role="status">{role || status ? "No referrals match these filters." : "No referrals have been recorded yet."}</p>)}
    {(page > 1 || current?.data?.hasMore) && <nav className="pg-referral-pages" aria-label="Referral pages">
      <button type="button" className="hq-button" disabled={page === 1} onClick={() => setPage((value) => value - 1)}>Previous</button>
      <span>Page {page}</span>
      <button type="button" className="hq-button" disabled={!current?.data?.hasMore} onClick={() => setPage((value) => value + 1)}>Next</button>
    </nav>}
  </>;
}
