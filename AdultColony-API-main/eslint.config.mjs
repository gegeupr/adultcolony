import js from "@eslint/js";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";

export default tseslint.config(
  { ignores: ["build/**", "node_modules/**", "public/**"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  eslintConfigPrettier,
  {
    rules: {
      // The scrapers deliberately use `any` for loosely-shaped scraped data
      // and intentionally swallow/rethrow errors with just a message — that's
      // an existing, accepted pattern here, not something to flag on every file.
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": ["warn", { argsIgnorePattern: "^_" }],
      // Every scraper deliberately collapses its internal error into a plain
      // `throw Error(e.message)` at the catch boundary, so the route handler
      // can return one clean message — that's an intentional simplification
      // here, not a bug, so this rule would just flag ~30 files pointlessly.
      "preserve-caught-error": "off",
    },
  }
);
