import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GharCall — Never miss a call home",
    short_name: "GharCall",
    description:
      "Multilingual Indian family call companion powered by Sarvam AI (Saaras v4, Sarvam 105B, Token Factory, Prism, Mayura, Bulbul v4 Flash & Vision).",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF6F0",
    theme_color: "#C8552E",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
