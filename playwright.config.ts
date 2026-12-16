import { defineConfig } from '@playwright/test'

const PORT = 4319

// Runs against the static export (npm run build first). Uses the installed
// Google Chrome, which GitHub's Ubuntu runners also have, so no browser
// download is needed.
export default defineConfig({
	testDir: 'e2e',
	timeout: 60_000,
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? [['github'], ['list']] : 'list',
	use: {
		baseURL: `http://127.0.0.1:${PORT}`,
		channel: 'chrome',
		acceptDownloads: true,
	},
	webServer: {
		command: `node e2e/serve.mjs out`,
		url: `http://127.0.0.1:${PORT}`,
		env: { PORT: String(PORT) },
		reuseExistingServer: !process.env.CI,
	},
})
