module.exports = (api) => {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    // Drizzle's migrations import their .sql files as text.
    plugins: [["inline-import", { extensions: [".sql"] }]],
  };
};
