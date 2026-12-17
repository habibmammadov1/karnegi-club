import type { Metadata } from "next";
import { query } from "@/db";
import { requireUser } from "@/lib/auth";
import { createUser, deleteUser, resetUserPassword, setUserRole } from "../../actions";
import { ActionForm, ConfirmButton } from "../../ui";

export const metadata: Metadata = { title: "İstifadəçilər" };

export default async function UsersPage() {
  const me = await requireUser("admin");
  const users = await query<{ id: number; email: string; name: string; role: string; created_at: Date }>(
    "SELECT id, email, name, role, created_at FROM users ORDER BY created_at",
  );

  return (
    <>
      <div className="head">
        <div>
          <h1>İstifadəçilər</h1>
          <p>
            <b>Admin</b> hər şeyi edə bilər, istifadəçiləri idarə edir. <b>Redaktor</b> müraciətlərlə işləyir və saytın məzmununu dəyişir,
            amma müraciət silə və istifadəçi əlavə edə bilmir.
          </p>
        </div>
      </div>

      <div className="table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>Ad və email</th>
              <th>Rol</th>
              <th>Yeni şifrə</th>
              <th>
                <span className="sr">Sil</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>
                  <b>{u.name}</b>
                  {u.id === me.id && <span className="muted"> (siz)</span>}
                  <div className="muted">{u.email}</div>
                </td>
                <td className="nowrap">
                  <span className={`pill pill--${u.role}`}>{u.role === "admin" ? "Admin" : "Redaktor"}</span>
                  {u.id !== me.id && (
                    <form action={setUserRole.bind(null, u.id, u.role === "admin" ? "editor" : "admin")} style={{ marginTop: 6 }}>
                      <button className="linkbtn" style={{ fontSize: 13 }}>
                        {u.role === "admin" ? "Redaktor et" : "Admin et"}
                      </button>
                    </form>
                  )}
                </td>
                <td>
                  <ActionForm action={resetUserPassword} submit="Şifrəni yenilə" className="form" resetOnOk>
                    <input type="hidden" name="id" value={u.id} />
                    <label>
                      <span className="sr">{u.name} üçün yeni şifrə</span>
                      <input name="password" type="password" minLength={10} required placeholder="Ən azı 10 simvol" autoComplete="new-password" />
                    </label>
                  </ActionForm>
                </td>
                <td>
                  {u.id !== me.id && (
                    <ConfirmButton action={deleteUser.bind(null, u.id)} question={`${u.name} silinsin? O, panelə daxil ola bilməyəcək.`}>
                      Sil
                    </ConfirmButton>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="card" style={{ marginTop: 20 }}>
        <h2>Yeni istifadəçi</h2>
        <ActionForm action={createUser} submit="Əlavə et" resetOnOk>
          <div className="form-row">
            <label className="field">
              <span>Ad və soyad</span>
              <input name="name" required autoComplete="off" />
            </label>
            <label className="field">
              <span>Email</span>
              <input name="email" type="email" required autoComplete="off" />
            </label>
          </div>
          <div className="form-row">
            <label className="field">
              <span>Şifrə</span>
              <input name="password" type="password" required minLength={10} autoComplete="new-password" />
              <small>Ən azı 10 simvol. İstifadəçi girişdən sonra öz şifrəsini dəyişə bilər.</small>
            </label>
            <label className="field">
              <span>Rol</span>
              <select name="role" defaultValue="editor">
                <option value="editor">Redaktor</option>
                <option value="admin">Admin</option>
              </select>
            </label>
          </div>
        </ActionForm>
      </section>
    </>
  );
}
