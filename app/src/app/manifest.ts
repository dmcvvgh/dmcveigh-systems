import type { MetadataRoute } from "next";

// What "Add to Home Screen" uses: the name and the Macro app icon.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Macro",
    short_name: "Macro",
    description: "Macro Motion. Log meals and workouts and stay on your weekly calorie budget.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0d10",
    theme_color: "#0b0d10",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
