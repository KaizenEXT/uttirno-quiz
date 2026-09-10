import type { MetadataRoute } from "next";

import { SITE_URL } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/exams", "/claim-reward", "/share", "/result"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
