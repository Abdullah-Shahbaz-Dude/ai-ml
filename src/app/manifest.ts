import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Theory of Intelligence",
    short_name: "TOI",
    description:
      "Master artificial intelligence, continuous physics, and STEM from first principles. 33+ interactive GPU labs, mathematical derivations, and board curricula.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f9fb",
    theme_color: "#00D2B4",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/apple-icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
