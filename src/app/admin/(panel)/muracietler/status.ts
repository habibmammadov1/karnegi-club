// Müraciət statusları (server və brauzer komponentləri birlikdə istifadə edir)
export const STATUS: Record<string, string> = { new: "Yeni", called: "Zəng edildi", enrolled: "Yazıldı", declined: "İmtina" };

// Tarix serverdə formatlanır: brauzerin az-AZ formatı fərqli ola bilər (hidratasiya xətası)
export const bakuTime = (d: Date) =>
  new Date(d).toLocaleString("az-AZ", { timeZone: "Asia/Baku", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
