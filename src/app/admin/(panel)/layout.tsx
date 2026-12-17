import { query } from "@/db";
import { requireUser } from "@/lib/auth";
import { logout } from "../actions";
import { NavLinks, type NavLink } from "./nav";

// Girişdən sonrakı bütün admin səhifələri: sol menyu + məzmun.
// Sessiya burada və hər səhifədə ayrıca yoxlanılır (şablon hər keçiddə yenidən işləmir).
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [{ n }] = await query<{ n: number }>("SELECT count(*)::int AS n FROM leads WHERE status = 'new'");

  const links: (NavLink | string)[] = [
    { href: "/admin", label: "Ümumi baxış", icon: "home" },
    { href: "/admin/muracietler", label: "Müraciətlər", icon: "inbox", badge: n },
    "Sayt",
    { href: "/admin/mezmun/programs", label: "Təlimlər", icon: "book" },
    { href: "/admin/mezmun/events", label: "Tədbirlər", icon: "calendar" },
    { href: "/admin/mezmun/promo", label: "Endirim banneri", icon: "tag" },
    { href: "/admin/mezmun/trial", label: "Sınaq dərsi", icon: "bell" },
    { href: "/admin/mezmun/reviews", label: "Rəylər", icon: "quote" },
    { href: "/admin/mezmun/stories", label: "Story-lər", icon: "circle" },
    { href: "/admin/mezmun/gallery", label: "Qalereya", icon: "image" },
    "Hesab",
    ...(user.role === "admin" ? [{ href: "/admin/istifadeciler", label: "İstifadəçilər", icon: "users" } as const] : []),
    { href: "/admin/tarixce", label: "Dəyişiklik tarixçəsi", icon: "history" },
    { href: "/admin/hesab", label: "Şifrəni dəyiş", icon: "key" },
  ];

  return (
    <div className="shell">
      <div className="topbar">
        <span>{user.name}</span>
        <form action={logout}>
          <button className="linkbtn">Çıxış</button>
        </form>
      </div>
      <nav className="side" aria-label="Admin menyu">
        <a className="side__brand" href="/" target="_blank" rel="noopener">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="Karnegi Klub" />
          <small>Sayta keç ↗</small>
        </a>
        <NavLinks links={links} />
        <div className="side__foot">
          <b>{user.name}</b>
          <span>{user.role === "admin" ? "Admin" : "Redaktor"}</span>
          <form action={logout}>
            <button className="linkbtn">Çıxış</button>
          </form>
        </div>
      </nav>
      <main className="main" id="main">
        {children}
      </main>
    </div>
  );
}
