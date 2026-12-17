import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { changeOwnPassword } from "../../actions";
import { ActionForm } from "../../ui";

export const metadata: Metadata = { title: "Şifrəni dəyiş" };

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <>
      <div className="head">
        <div>
          <h1>Şifrəni dəyiş</h1>
          <p>{user.email}</p>
        </div>
      </div>
      <section className="card" style={{ maxWidth: 520 }}>
        <ActionForm action={changeOwnPassword} submit="Şifrəni dəyiş" resetOnOk>
          <input type="hidden" name="username" autoComplete="username" value={user.email} />
          <label className="field">
            <span>Hazırkı şifrə</span>
            <input name="current" type="password" required autoComplete="current-password" />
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
      </section>
    </>
  );
}
