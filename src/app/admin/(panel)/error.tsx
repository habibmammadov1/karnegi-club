"use client";

import { useEffect } from "react";

// Admin paneldə xəta: menyu yerində qalır. "Kod" Vercel → Logs-da həmin xətanı tapmaq üçündür.
export default function PanelError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="card empty">
      <h1 style={{ fontSize: 20 }}>Bu səhifədə xəta baş verdi</h1>
      <p>Dəyişiklikləriniz itməyib. Yenidən cəhd edin; xəta təkrarlansa, aşağıdakı kodu developerə göndərin.</p>
      {error.digest && (
        <p>
          Kod: <code>{error.digest}</code>
        </p>
      )}
      <button type="button" className="btn" onClick={reset}>
        Yenidən cəhd et
      </button>
    </div>
  );
}
