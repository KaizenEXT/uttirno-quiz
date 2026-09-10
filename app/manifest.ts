import type { MetadataRoute } from "next";

import { content } from "@/constants/content";
import { SITE_NAME } from "@/lib/site-config";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — চাকরির পরীক্ষার প্রস্তুতি যাচাই`,
    short_name: SITE_NAME,
    description: content.hero_description,
    start_url: "/",
    display: "standalone",
    background_color: "#eefcfa",
    theme_color: "#eefcfa",
    lang: "bn",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
