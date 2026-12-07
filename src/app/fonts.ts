import localFont from "next/font/local";

// Fontovi su lokalni (OFL, github.com/google/fonts), samo latinica + latinica proširena (č, ć, š, ž, đ).
export const headFont = localFont({ src: "./fonts/Fraunces-var.woff2", weight: "100 900", variable: "--font-head", display: "swap" });
export const bodyFont = localFont({ src: "./fonts/Inter-var.woff2", weight: "100 900", variable: "--font-body", display: "swap" });
