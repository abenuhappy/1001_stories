import data from "@/data/episodes.json";

export interface RawEpisode {
  episodeNumber: number;
  slug: string;
  title: string;
  subtitle?: string;
  category: string;
  publishedAt: string;
  readingMinutes?: number;
  panelCount?: number;
  images?: string[];
  image?: string;
  thumbnail?: string;
  ogImage?: string;
  keywords?: string[];
  panels?: string[];
  summary: string;
}

export interface Episode extends RawEpisode {
  image: string;
  images: string[];
  thumbnail: string;
  ogImage: string;
}

export const categories = data.categories;

const BASE_URL = import.meta.env.BASE_URL.replace(/\/+$/, "");

export function withBase(path: string): string {
  if (!path || path === "/") return BASE_URL ? `${BASE_URL}/` : "/";
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${BASE_URL}${normalized}`;
}

function resolveEpisodeImages(ep: RawEpisode): string[] {
  if (ep.images && ep.images.length > 0) {
    return ep.images.map((src) => withBase(src));
  }
  if (ep.panelCount && ep.panelCount > 0) {
    return Array.from({ length: ep.panelCount }, (_, i) =>
      withBase(`/episodes/${ep.slug}/${String(i + 1).padStart(2, "0")}.webp`),
    );
  }
  return [withBase(ep.image ?? `/episodes/${ep.slug}.webp`)];
}

const allEpisodes: Episode[] = (data.episodes as RawEpisode[]).map((ep) => {
  const images = resolveEpisodeImages(ep);
  return {
    ...ep,
    image: images[0]!,
    images,
    thumbnail: withBase(ep.thumbnail ?? `/episodes/thumbs/${ep.slug}.webp`),
    ogImage: withBase(ep.ogImage ?? `/episodes/og/${ep.slug}.webp`),
  };
});

export function getAllEpisodes(): Episode[] {
  return [...allEpisodes];
}

export function getLatestEpisode(): Episode {
  return [...allEpisodes].sort(
    (a, b) =>
      b.publishedAt.localeCompare(a.publishedAt) ||
      b.episodeNumber - a.episodeNumber,
  )[0]!;
}

export function getEpisodesSorted(
  sort: "latest" | "episodeNumber" = "latest",
): Episode[] {
  const list = [...allEpisodes];
  if (sort === "episodeNumber") {
    return list.sort((a, b) => a.episodeNumber - b.episodeNumber);
  }
  return list.sort(
    (a, b) =>
      b.publishedAt.localeCompare(a.publishedAt) ||
      b.episodeNumber - a.episodeNumber,
  );
}

export function getAdjacentEpisodes(slug: string): {
  prev: Episode | null;
  next: Episode | null;
} {
  const ordered = getEpisodesSorted("episodeNumber");
  const index = ordered.findIndex((e) => e.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return {
    prev: index > 0 ? ordered[index - 1]! : null,
    next: index < ordered.length - 1 ? ordered[index + 1]! : null,
  };
}
