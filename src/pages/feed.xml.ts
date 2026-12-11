import type { APIRoute } from "astro";
import releases from "../data/releases.json";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const GET: APIRoute = () => {
  const items = (releases as any[])
    .filter((r) => !r.prerelease)
    .slice(0, 10)
    .map(
      (r) => `    <item>
      <title>FileSender ${esc(r.tag)} released</title>
      <link>${esc(r.url)}</link>
      <guid>${esc(r.url)}</guid>
      <pubDate>${new Date(r.published).toUTCString()}</pubDate>
      <description>${esc(r.summary || `FileSender ${r.tag}`)}</description>
    </item>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>FileSender releases</title>
    <link>https://filesender.org/news/</link>
    <description>FileSender releases, read from the project repository.</description>
    <language>en</language>
    <atom:link href="https://filesender.org/feed.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
};
