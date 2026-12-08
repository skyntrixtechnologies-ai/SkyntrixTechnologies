// Public-page checks against a local production build with a mocked API.
// Nothing here contacts the real backend. Run: npm run test:public
export default {
  testDir: ".",
  use: { baseURL: "http://localhost:4318", serviceWorkers: "block", channel: process.env.PW_CHANNEL || undefined },
  webServer: [
    { command: "node tests/public/mock-api.mjs", cwd: "../..", url: "http://localhost:4319/api/services", reuseExistingServer: false },
    {
    command: "npm run build -w client && node tests/public/serve.mjs",
    cwd: "../..",
    env: { VITE_API_URL: "http://localhost:4319/api" },
    url: "http://localhost:4318",
    timeout: 180000,
    reuseExistingServer: false,
    },
  ],
  workers: 1,
  outputDir: "../e2e/.output",
};
