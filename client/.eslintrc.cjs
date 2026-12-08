module.exports = {
  root: true,
  env: { browser: true, es2022: true, node: true },
  extends: ["eslint:recommended", "plugin:react/recommended", "plugin:react/jsx-runtime"],
  parserOptions: { ecmaVersion: "latest", sourceType: "module", ecmaFeatures: { jsx: true } },
  plugins: ["react", "react-hooks"],
  settings: { react: { version: "detect" } },
  ignorePatterns: ["build", "node_modules"],
  rules: {
    "react/prop-types": "off",
    // Quotes and apostrophes in copy render correctly as written.
    "react/no-unescaped-entities": "off",
    "react-hooks/rules-of-hooks": "error",
    "no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrors: "none" }],
    "no-empty": ["error", { allowEmptyCatch: true }],
  },
};
