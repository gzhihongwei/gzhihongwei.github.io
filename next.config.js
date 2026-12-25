module.exports = {
  output: "export", // <=== enables static exports
  trailingSlash: true,
  reactStrictMode: true,
  env: {
    LAST_UPDATE_DATE: process.env?.LAST_UPDATE_DATE ?? "DEV",
  },
}
