import type { APIRoute } from "astro";
import { getEpisodesSorted } from "@/lib/episodes";

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL("https://cheonil-yahwa.example.com");
  const episodes = getEpisodesSorted("latest");

  const items = episodes
    .map(
      (ep) => `
    <item>
      <title>제${ep.episodeNumber}밤 · ${ep.title}</title>
      <link>${new URL(`/episodes/${ep.slug}`, base).href}</link>
      <guid isPermaLink="true">${new URL(`/episodes/${ep.slug}`, base).href}</guid>
      <pubDate>${new Date(ep.publishedAt + "T09:00:00+09:00").toUTCString()}</pubDate>
      <description><![CDATA[${ep.summary}]]></description>
    </item>`,
    )
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>천일야화</title>
    <link>${base.href}</link>
    <description>하루에 하나, 세상 이야기를 만화로.</description>
    <language>ko</language>
    ${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
};