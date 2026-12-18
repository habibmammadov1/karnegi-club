import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { query } from "@/db";
import { currentUser } from "@/lib/auth";
import { login, setupFirstAdmin } from "../actions";
import { ActionForm } from "../ui";

export const metadata: Metadata = { title: "Giriş" };

export default async function LoginPage() {
  if (await currentUser()) redirect("/admin");
  const [{ n }] = await query<{ n: number }>("SELECT count(*)::int AS n FROM users");
  const setup = n === 0;
  const needCode = setup && process.env.NODE_ENV === "production";

  return (
    <main className="auth">
      {/* Loqonun yazısı ağdır, ona görə tünd fonda, kartdan kənarda */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="auth__logo" src="/images/logo.png" alt="Karnegi Klub" />
      <div className="auth__card">
        <h1>{setup ? "İlk admini yaradın" : "Admin panel"}</h1>
        <p>{setup ? "Bu hesabla digər istifadəçiləri əlavə edəcəksiniz." : "Karnegi Klub"}</p>

        {setup ? (
          <ActionForm action={setupFirstAdmin} submit="Yarat və daxil ol">
            <label className="field">
              <span>Ad və soyad</span>
              <input name="name" required autoComplete="name" />
            </label>
            <label className="field">
              <span>Email</span>
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label className="field">
              <span>Şifrə</span>
              <input name="password" type="password" required minLength={10} autoComplete="new-password" />
              <small>Ən azı 10 simvol</small>
            </label>
            {needCode && (
              <label className="field">
                <span>Quraşdırma kodu</span>
                <input name="code" required autoComplete="off" />
                <small>Serverin .env faylındakı ADMIN_SETUP_CODE</small>
              </label>
            )}
          </ActionForm>
        ) : (
          <ActionForm action={login} submit="Daxil ol">
            <label className="field">
              <span>Email</span>
              <input name="email" type="email" required autoComplete="username" autoFocus />
            </label>
            <label className="field">
              <span>Şifrə</span>
              <input name="password" type="password" required autoComplete="current-password" />
            </label>
          </ActionForm>
        )}
        {!setup && (
          <p className="auth__alt">
            <Link href="/admin/sifre-berpa">Şifrəni unutmusunuz?</Link>
          </p>
        )}
      </div>
    </main>
  );
}
