import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Prime Technocast", short_name: "Technocast", start_url: "/", display: "standalone",
    background_color: "#f3eee6", theme_color: "#17120e", icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
