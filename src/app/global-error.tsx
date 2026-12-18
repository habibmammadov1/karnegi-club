"use client";

// Kök şablonun özü xəta verəndə (bütün sayt açılmır) göstərilən sadə səhifə. Öz <html>-i olmalıdır.
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="az">
      <body style={{ margin: 0, minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "system-ui, sans-serif", background: "#063a5a", color: "#fff", textAlign: "center", padding: 24 }}>
        <div>
          <h1 style={{ fontSize: 26 }}>Nəsə alınmadı · Что-то пошло не так</h1>
          <p style={{ opacity: 0.8 }}>Bir az sonra yenidən cəhd edin. · Попробуйте ещё раз чуть позже.</p>
          <button type="button" onClick={reset} style={{ marginTop: 12, padding: "12px 22px", borderRadius: 999, border: 0, background: "#018bcf", color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>
            Yenidən cəhd et
          </button>
          {error.digest && <p style={{ marginTop: 18, fontSize: 12, opacity: 0.5 }}>{error.digest}</p>}
        </div>
      </body>
    </html>
  );
}
