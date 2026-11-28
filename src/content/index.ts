// Seçilmiş dilə görə məzmun. Azərbaycanca mətnlər site.ts-də, rusca mətnlər ru.ts-dədir.
import type { Lang } from "@/i18n";
import * as site from "./site";
import { ru } from "./ru";

export const az = {
  site: site.site,
  about: site.about,
  heroVideo: site.heroVideo,
  photos: site.photos,
  gallery: site.gallery,
  corporate: site.corporate,
  facts: site.facts,
  programs: site.programs,
  otherTopics: site.otherTopics,
  trainer: site.trainer,
  clientLogos: site.clientLogos,
  trial: site.trial,
  promo: site.promo,
  events: site.events,
  reviews: site.reviews,
  stories: site.stories,
  nav: site.nav,
};

export type Content = typeof az;

export function getContent(lang: Lang): Content {
  return lang === "ru" ? ru : az;
}

export { ui } from "./ui";
