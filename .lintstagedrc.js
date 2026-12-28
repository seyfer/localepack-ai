module.exports = {
  "messages/*.json": () => "node scripts/validate-i18n.mjs",
  "*": () => "tsc --noEmit",
  "*.{ts,tsx}": filenames => {
    // Exclude next-env.d.ts, config files, and blog content files from linting
    const filtered = filenames.filter(
      filename =>
        !filename.includes("next-env.d.ts") &&
        !filename.includes(".lintstagedrc.js") &&
        !filename.includes("prettier.config.js") &&
        !filename.includes("postcss.config.js") &&
        !filename.match(/blog\/.*\/content\.(en|ru)\.tsx$/),
    );
    return filtered.length > 0 ? [`eslint --fix ${filtered.join(" ")}`] : [];
  },
  "*.css": "stylelint --fix",
  "*.{json,md,tsx,ts}": filenames => {
    const quoted = filenames.map(f => `"${f}"`).join(" ");
    return filenames.length > 0 ? [`prettier --write ${quoted}`] : [];
  },
};
