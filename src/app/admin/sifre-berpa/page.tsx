import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { recoverPassword } from "../actions";
import { ActionForm } from "../ui";

export const metadata: Metadata = { title: "Şifrəni bərpa et" };

export default async function RecoverPage() {
  if (await currentUser()) redirect("/admin");
  return (
    <main className="auth">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="auth__logo" src="/images/logo.png" alt="Karnegi Klub" />
      <div className="auth__card">
        <h1>Şifrəni bərpa et</h1>
        <p>
          Redaktorsunuzsa, adminə yazın: o, şifrənizi <b>İstifadəçilər</b> bölməsindən yeniləyəcək. Admin isə serverdəki bərpa kodu ilə özü bərpa
          edir.
        </p>
        <ActionForm action={recoverPassword} submit="Şifrəni yenilə və daxil ol">
          <label className="field">
            <span>Email</span>
            <input name="email" type="email" required autoComplete="username" />
          </label>
          <label className="field">
            <span>Bərpa kodu</span>
            <input name="code" required autoComplete="off" />
            <small>Vercel → Settings → Environment Variables → ADMIN_SETUP_CODE</small>
          </label>
          <label className="field">
            <span>Yeni şifrə</span>
            <input name="password" type="password" required minLength={10} autoComplete="new-password" />
            <small>Ən azı 10 simvol</small>
          </label>
          <label className="field">
            <span>Yeni şifrə təkrar</span>
            <input name="confirm" type="password" required minLength={10} autoComplete="new-password" />
          </label>
        </ActionForm>
        <p className="auth__alt">
          <Link href="/admin/giris">Girişə qayıt</Link>
        </p>
      </div>
    </main>
  );
}
