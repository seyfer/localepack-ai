import nextConfig from "eslint-config-next";
import tseslint from "typescript-eslint";

export default [
  ...nextConfig,
  {
    plugins: {
      "@typescript-eslint": tseslint.plugin,
    },
    rules: {
      "react-hooks/exhaustive-deps": "off",
      "react-hooks/static-components": "off",
      "react-hooks/set-state-in-effect": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
          ignoreRestSiblings: true,
        },
      ],
      "no-unused-vars": "off",
      "@typescript-eslint/no-use-before-define": "off",
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-empty-function": "off", // Allow empty functions (common in defaults/placeholders)
      "jsx-a11y/control-has-associated-label": "off", // Many intentional icon-only buttons
      "@next/next/no-img-element": "off", // Using <img> for base64/canvas/dynamic images
      "import/no-anonymous-default-export": "off", // Common pattern for message files
      "react/jsx-key": "off",
      "@typescript-eslint/no-non-null-assertion": "off",
      "prefer-template": "warn",
      "react/no-danger": "off",
      "react/no-unescaped-entities": "off",
      "react/no-comment-textnodes": "off",
      "jsx-a11y/no-static-element-interactions": "warn",
      "jsx-a11y/click-events-have-key-events": "warn",
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off",
      "@typescript-eslint/explicit-module-boundary-types": "off",
    },
  },
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "dist/**",
      "tmp/**",
      "*.config.js",
      "*.config.mjs",
      "next-env.d.ts",
      "app/[locale]/blog/**/content.*.tsx",
    ],
  },
];
