import js from "@eslint/js";
import globals from "globals";
/* Ce que l'analyse interdit : un nom qui n'existe pas, une valeur jamais lue, une comparaison toujours vraie.
   == est permis : le code s'en sert partout pour comparer à null et à undefined en une fois. */
export default [
  { ignores: ["js/trois.js", "docs/**", "node_modules/**"] },
  js.configs.recommended,
  {
    files: ["**/*.js", "**/*.mjs", "**/*.cjs"],
    languageOptions: {
      ecmaVersion: "latest",
      globals: { ...globals.browser, ...globals.node, __VERSION__: "readonly" },
    },
    rules: {
      "no-unused-vars": ["error", { args: "none", caughtErrors: "none", varsIgnorePattern: "^_" }],
      "no-empty": ["error", { allowEmptyCatch: true }],
      "no-constant-condition": ["error", { checkLoops: false }],
      "no-irregular-whitespace": ["error", { skipStrings: true, skipTemplates: true, skipComments: true }],
    },
  },
  /* ces essais écrivent du code qui s'exécute dans la page du jeu */
  { files: ["essais/**/*.cjs"], languageOptions: { globals: { __jeu: "readonly", av: "writable" } } },
];
