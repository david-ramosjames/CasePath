import type { MetadataRoute } from "next";

/** Client guide pages are private — keep them out of search indexes. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      disallow: "/",
    },
  };
}
