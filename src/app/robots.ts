import type { MetadataRoute } from "next";
import { buildRobotsMetadata } from "@/lib/server/seo";

export default function robots(): MetadataRoute.Robots {
  return buildRobotsMetadata();
}
