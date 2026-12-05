import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/eddykenzo")({
  beforeLoad: () => { throw redirect({ to: '/search', search: { q: 'Eddy Kenzo', page: 1 } }); },
  head: () => ({
    meta: [
      { title: "Eddy Kenzo Songs — UgaTunes" },
      { name: "description", content: "Listen to 152 Eddy Kenzo songs, collaborations, remixes and live performances on UgaTunes." },
      { property: "og:title", content: "Eddy Kenzo Songs — UgaTunes" },
      { property: "og:description", content: "Listen to 152 Eddy Kenzo songs, collaborations, remixes and live performances on UgaTunes." },
      { property: "og:type", content: "music.artist" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  staticData: { importedDocument: { html: { className: "i5sUPG_variable", lang: "en" }, body: { className: "min-h-dvh" } } },
});
