import path from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { decodeQrPng } from './decode'

const SAMPLE_LOGO = path.join(__dirname, '..', 'public', 'logos', 'diamond-mark.svg')

async function downloadPng (page: Page) {
	const [download] = await Promise.all([
		page.waitForEvent('download'),
		page.getByRole('button', { name: /^Download PNG/ }).click(),
	])
	const file = await download.path()
	return { name: download.suggestedFilename(), text: await decodeQrPng(file) }
}

test('a URL with an uploaded logo downloads as a PNG that scans back to the URL', async ({ page }) => {
	await page.goto('/')
	await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

	const url = 'https://example.com/smoke-test?from=e2e'
	await page.getByLabel('Web address').fill(url)
	await page.getByTestId('logo-input').setInputFiles(SAMPLE_LOGO)
	await expect(page.getByAltText('Selected logo')).toBeVisible()

	const { name, text } = await downloadPng(page)
	expect(name).toBe('example-qr.png')
	expect(text).toBe(url)
})

test('non-Latin text survives the round trip as UTF-8', async ({ page }) => {
	await page.goto('/')
	await page.locator('.p-dropdown', { has: page.locator('#content-type') }).click()
	await page.getByRole('option', { name: 'Text', exact: true }).click()

	const text = 'Zoë, Łódź, 東京 😀'
	await page.getByRole('textbox', { name: 'Text', exact: true }).fill(text)

	const result = await downloadPng(page)
	expect(result.name).toBe('text-qr.png')
	expect(result.text).toBe(text)
})
