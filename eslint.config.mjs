import recommended from "@eslint/js";
import globals from "globals";
import { behavioralAssertions } from "./tools/assertions-rule.mjs";

export default [
  { ignores: ["target/**", "node_modules/**", "logs/**","web/arrival.js","web/house.js"] },
  recommended.configs.recommended,
  {
    files: ["**/*.{js,mjs}"],
    languageOptions: { ecmaVersion: "latest", sourceType: "module" },
    linterOptions: { noInlineConfig: true, reportUnusedDisableDirectives: "error" },
    rules: {
      complexity: ["error", 12],
      "max-depth": ["error", 3],
      "max-lines-per-function": ["error", { max: 45, skipBlankLines: true, skipComments: true }],
      "max-lines": ["error", 240],
      "max-params": ["error", 6],
      "no-eval": "error",
      "no-implied-eval": "error",
      "no-new-func": "error",
      "no-self-compare": "error",
      "no-throw-literal": "error",
      "no-var": "error",
      eqeqeq: ["error", "always"],
      "prefer-const": "error"
    }
  },
  { files: ["web/**/*.js", "web/**/*.mjs"], languageOptions: { globals: globals.browser } },
  {
    files: ["tools/**/*.{js,mjs}", "tests/**/*.{js,mjs}", "**/*.test.{js,mjs}", "eslint.config.mjs"],
    languageOptions: { globals: globals.node }
  },
  { files: ["tests/browser/*-probe.mjs"], languageOptions: { globals: globals.browser } },
  {
    files: ["tests/**/*.{js,mjs}", "**/*.test.{js,mjs}", "**/test-*.mjs"],
    plugins: { game: { rules: { "behavioral-assertions": behavioralAssertions } } },
    rules: { "game/behavioral-assertions": "error" }
  }
];
