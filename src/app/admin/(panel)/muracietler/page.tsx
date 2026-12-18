import type { Metadata } from "next";
import Link from "next/link";
import { query } from "@/db";
import { requireUser } from "@/lib/auth";
import { loadContent } from "@/content/store";
import { LeadRows, type Lead } from "./rows";
import { bakuTime, STATUS } from "./status";

export const metadata: Metadata = { title: "Müraciətlər" };

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const user = await requireUser();
  const { status, q = "" } = await searchParams;
  const filter = status && status in STATUS ? status : undefined;

  const rows = await query<Lead & { created_at: Date }>(
    `SELECT * FROM leads
     WHERE ($1::text IS NULL OR status = $1)
       AND ($2 = '' OR name ILIKE '%' || $2 || '%' OR phone ILIKE '%' || $2 || '%')
     ORDER BY created_at DESC LIMIT 500`,
    [filter ?? null, q.trim()],
  );
  const leads = rows.map((l) => ({ ...l, when: bakuTime(l.created_at) }));
  const counts = Object.fromEntries(
    (await query<{ status: string; n: number }>("SELECT status, count(*)::int AS n FROM leads GROUP BY status")).map((r) => [r.status, r.n]),
  );
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const { programs } = await loadContent("az");
  const names = { ...Object.fromEntries(programs.map((p) => [p.slug, p.title])), korporativ: "Korporativ təlim" };
  const href = (s?: string) => `/admin/muracietler${s ? `?status=${s}` : ""}`;
  const csvQuery = new URLSearchParams({ ...(filter && { status: filter }), ...(q.trim() && { q: q.trim() }) }).toString();

  return (
    <>
      <div className="head">
        <div>
          <h1>Müraciətlər</h1>
          <p>Saytdakı əlaqə forması və sınaq dərsi pəncərəsindən gələnlər. Zəng etdikdən sonra statusu dəyişin və qeyd yazın.</p>
        </div>
        <form className="head__actions" role="search">
          {filter && <input type="hidden" name="status" value={filter} />}
          <label>
            <span className="sr">Ad və ya telefon</span>
            <input name="q" defaultValue={q} placeholder="Ad və ya telefon" style={{ width: 220 }} />
          </label>
          <button className="btn btn--ghost">Axtar</button>
          {total > 0 && (
            <a className="btn btn--ghost" href={`/admin/muracietler/csv${csvQuery && `?${csvQuery}`}`} download>
              Excel-ə yüklə
            </a>
          )}
        </form>
      </div>

      <nav className="filters" aria-label="Status filtri">
        <Link href={href()} aria-current={!filter ? "page" : undefined}>
          Hamısı<b>{total}</b>
        </Link>
        {Object.entries(STATUS).map(([v, l]) => (
          <Link key={v} href={href(v)} aria-current={filter === v ? "page" : undefined}>
            {l}
            <b>{counts[v] ?? 0}</b>
          </Link>
        ))}
      </nav>

      {leads.length ? (
        <LeadRows leads={leads} programs={names} canDelete={user.role === "admin"} />
      ) : (
        <div className="card empty">{q || filter ? "Bu filtrə uyğun müraciət yoxdur." : "Hələ müraciət yoxdur."}</div>
      )}
    </>
  );
}
