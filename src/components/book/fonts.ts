import localFont from "next/font/local";

// Pages of the book are drawn on a canvas, which can only use a font by its exact family name.
// The names are therefore fixed here and must stay equal to the constants below.
export const albertSans = localFont({
    src: "./fonts/albert-sans.woff2", weight: "500 600", variable: "--font-albert-sans",
    fallback: ["Segoe UI", "sans-serif"], declarations: [{ prop: "font-family", value: "albertSans" }],
});
export const besley = localFont({
    src: "./fonts/besley-600.woff2", weight: "600", variable: "--font-besley",
    adjustFontFallback: "Times New Roman", fallback: ["Georgia", "serif"], declarations: [{ prop: "font-family", value: "besley" }],
});
export const kleeOne = localFont({
    src: [{ path: "./fonts/klee-one-400.woff2", weight: "400" }, { path: "./fonts/klee-one-600.woff2", weight: "600" }], variable: "--font-klee-one",
    preload: false, adjustFontFallback: false, fallback: ["Segoe Print", "cursive"], declarations: [{ prop: "font-family", value: "kleeOne" }],
});
// Book pages use the semibold cut registered as regular, so "Tebal" is still recognised as bold.
export const kleeBook = localFont({
    src: "./fonts/klee-one-600.woff2", weight: "400", variable: "--font-klee-book",
    preload: false, adjustFontFallback: false, fallback: ["Segoe Print", "cursive"], declarations: [{ prop: "font-family", value: "kleeBook" }],
});

export const bookFonts = [albertSans, besley, kleeOne, kleeBook].map(font => font.variable).join(" ");
