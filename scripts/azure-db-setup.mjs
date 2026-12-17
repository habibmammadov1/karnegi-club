// Azure PostgreSQL (the9thway-pg) üzərində Karnegi üçün ayrıca baza və istifadəçi yaradır.
// azure-db-setup.ps1 işə salır: admin şifrəsi ADMIN_PW, tətbiqin yeni şifrəsi APP_PW mühit dəyişənindədir.
// Təkrar işə salmaq olar: mövcud baza/istifadəçi yenidən yaradılmır, istifadəçinin şifrəsi yenilənir.
import postgres from "postgres";

const HOST = "the9thway-pg.postgres.database.azure.com";
const ADMIN = "the9thwayadmin";
const DB = "karnegi";
const ROLE = "karnegi_app";
const { ADMIN_PW, APP_PW } = process.env;
if (!ADMIN_PW || !APP_PW) throw new Error("ADMIN_PW və APP_PW lazımdır");

const connect = (database) => postgres({ host: HOST, port: 5432, database, username: ADMIN, password: ADMIN_PW, ssl: "require", max: 1 });

const root = connect("postgres");
try {
  const [role] = await root`SELECT 1 FROM pg_roles WHERE rolname = ${ROLE}`;
  // Şifrə yalnız hərf və rəqəmdən ibarətdir (ps1 belə yaradır), ona görə SQL-ə birbaşa yazmaq təhlükəsizdir
  if (!/^[A-Za-z0-9]{20,}$/.test(APP_PW)) throw new Error("APP_PW formatı yanlışdır");
  await root.unsafe(`${role ? "ALTER" : "CREATE"} ROLE ${ROLE} LOGIN PASSWORD '${APP_PW}'`);
  console.log(role ? `İstifadəçi ${ROLE} var, şifrəsi yeniləndi` : `İstifadəçi ${ROLE} yaradıldı`);

  const [db] = await root`SELECT 1 FROM pg_database WHERE datname = ${DB}`;
  if (!db) {
    await root.unsafe(`CREATE DATABASE ${DB}`);
    console.log(`Baza ${DB} yaradıldı`);
  } else console.log(`Baza ${DB} var`);
  await root.unsafe(`GRANT CONNECT, TEMPORARY ON DATABASE ${DB} TO ${ROLE}`);
} finally {
  await root.end();
}

// PostgreSQL 15+: public sxemində cədvəl yaratmaq üçün ayrıca icazə lazımdır
const kdb = connect(DB);
try {
  await kdb.unsafe(`GRANT USAGE, CREATE ON SCHEMA public TO ${ROLE}`);
  console.log("İcazələr verildi");
} finally {
  await kdb.end();
}

// Yoxlama: tətbiq istifadəçisi ilə qoşulub cədvəl yarada bilirmi
const app = postgres({ host: HOST, port: 5432, database: DB, username: ROLE, password: APP_PW, ssl: "require", max: 1 });
try {
  await app`CREATE TABLE IF NOT EXISTS _setup_check (id int)`;
  await app`DROP TABLE _setup_check`;
  console.log("Yoxlama uğurlu: karnegi_app bazaya yaza bilir");
} finally {
  await app.end();
}
