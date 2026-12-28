import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:3210";

export default defineConfig({
  testDir: "./tests",
  use: { baseURL, viewport: { width: 390, height: 844 }, hasTouch: true },
  webServer: {
    command: "npm run start -- -H 127.0.0.1 -p 3210",
    url: baseURL,
  },
  projects: [
    { name: "chromium", use: { browserName: "chromium" } },
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
});
