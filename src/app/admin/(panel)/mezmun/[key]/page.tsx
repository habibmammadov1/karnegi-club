import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { query } from "@/db";
import { requireUser } from "@/lib/auth";
import { getContent } from "@/content";
import { fromLangs, getSection } from "@/content/schema";
import { Editor } from "./editor";

type Params = { params: Promise<{ key: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: getSection((await params).key)?.title ?? "Məzmun" };
}

export default async function ContentPage({ params }: Params) {
  const user = await requireUser();
  const { key } = await params;
  const section = getSection(key);
  if (!section) notFound();

  const [row] = await query<{ data: unknown; updated_at: Date; name: string | null }>(
    "SELECT c.data, c.updated_at, u.name FROM content c LEFT JOIN users u ON u.id = c.updated_by WHERE c.key = $1",
    [key],
  );
  // Bazada yoxdursa, saytda indi görünən ilkin mətnlər (site.ts + ru.ts) götürülür
  const k = section.key as keyof ReturnType<typeof getContent>;
  const value = row ? row.data : fromLangs(section, getContent("az")[k], getContent("ru")[k]);

  return (
    <>
      <div className="head">
        <div>
          <h1>{section.title}</h1>
          <p>
            {section.lead}{" "}
            {row ? (
              <span className="muted">
                Son dəyişiklik: {new Date(row.updated_at).toLocaleString("az-AZ", { timeZone: "Asia/Baku", dateStyle: "medium", timeStyle: "short" })}
                {row.name ? `, ${row.name}` : ""}.
              </span>
            ) : (
              <span className="muted">Hazırda ilkin mətnlər göstərilir.</span>
            )}
          </p>
        </div>
      </div>
      <Editor sectionKey={section.key} initial={value} canReset={user.role === "admin" && !!row} />
    </>
  );
}
