import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/resume"].map(path => ({ url: new URL(path, getSiteUrl()).href }));
}
