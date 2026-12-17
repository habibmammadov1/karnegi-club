import type { Metadata } from "next";
import Link from "next/link";
import { query } from "@/db";
import { requireUser } from "@/lib/auth";
import { sections } from "@/content/schema";
import { LeadRows, type Lead } from "./muracietler/rows";
import { bakuTime } from "./muracietler/status";

export const metadata: Metadata = { title: "Ümumi baxış" };

export default async function Dashboard() {
  const user = await requireUser();
  const [stats] = await query<{ total: number; fresh: number; week: number; enrolled: number }>(`
    SELECT count(*)::int AS total,
           count(*) FILTER (WHERE status = 'new')::int AS fresh,
           count(*) FILTER (WHERE created_at > now() - interval '7 days')::int AS week,
           count(*) FILTER (WHERE status = 'enrolled')::int AS enrolled
    FROM leads`);
  const latest = (await query<Lead & { created_at: Date }>("SELECT * FROM leads ORDER BY created_at DESC LIMIT 5")).map((l) => ({
    ...l,
    when: bakuTime(l.created_at),
  }));
  const edited = await query<{ key: string; updated_at: Date }>("SELECT key, updated_at FROM content");
  const editedAt = Object.fromEntries(edited.map((e) => [e.key, e.updated_at]));

  return (
    <>
      <div className="head">
        <div>
          <h1>Salam, {user.name.split(" ")[0]}</h1>
          <p>Müraciətlər və saytın məzmunu bir yerdə.</p>
        </div>
      </div>

      <div className="grid grid--stats">
        <Link className="stat" href="/admin/muracietler?status=new">
          <b>{stats.fresh}</b>
          <span>Yeni müraciət</span>
        </Link>
        <div className="stat">
          <b>{stats.week}</b>
          <span>Son 7 gündə</span>
        </div>
        <div className="stat">
          <b>{stats.enrolled}</b>
          <span>Yazılan</span>
        </div>
        <Link className="stat" href="/admin/muracietler">
          <b>{stats.total}</b>
          <span>Cəmi müraciət</span>
        </Link>
      </div>

      <section className="card">
        <h2>Son müraciətlər</h2>
        {latest.length ? (
          <LeadRows leads={latest} canDelete={false} />
        ) : (
          <p className="muted">Hələ müraciət yoxdur. Saytdakı əlaqə və sınaq dərsi formaları buraya düşür.</p>
        )}
      </section>

      <section className="card">
        <h2>Saytın məzmunu</h2>
        <div className="grid grid--sections">
          {sections.map((s) => (
            <Link key={s.key} className="tile" href={`/admin/mezmun/${s.key}`}>
              <b>{s.title}</b>
              <span>
                {editedAt[s.key]
                  ? `Son dəyişiklik: ${new Date(editedAt[s.key]).toLocaleString("az-AZ", { timeZone: "Asia/Baku", dateStyle: "medium", timeStyle: "short" })}`
                  : "İlkin mətnlər"}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
