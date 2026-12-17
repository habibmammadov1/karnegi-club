import type { Metadata } from "next";
import { query } from "@/db";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Dəyişiklik tarixçəsi" };

export default async function AuditPage() {
  await requireUser();
  const rows = await query<{ id: number; action: string; target: string; created_at: Date; name: string | null }>(
    "SELECT a.id, a.action, a.target, a.created_at, u.name FROM audit_log a LEFT JOIN users u ON u.id = a.user_id ORDER BY a.created_at DESC LIMIT 300",
  );

  return (
    <>
      <div className="head">
        <div>
          <h1>Dəyişiklik tarixçəsi</h1>
          <p>Kim, nə vaxt, nəyi dəyişdi. Son 300 qeyd.</p>
        </div>
      </div>
      {rows.length ? (
        <ul className="log card" style={{ padding: 0 }}>
          {rows.map((r) => (
            <li key={r.id}>
              <span className="muted">
                {new Date(r.created_at).toLocaleString("az-AZ", { timeZone: "Asia/Baku", dateStyle: "medium", timeStyle: "short" })}
              </span>
              <b>{r.name ?? "Silinmiş istifadəçi"}</b>
              <span>
                {r.action}: {r.target}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="card empty">Hələ dəyişiklik yoxdur.</div>
      )}
    </>
  );
}
