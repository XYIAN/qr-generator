import path from 'node:path'
import { expect, test, type Page } from '@playwright/test'
import { decodeQrPng, measurePng } from './decode'

const SAMPLE_LOGO = path.join(__dirname, '..', 'public', 'logos', 'diamond-mark.svg')

async function downloadPng (page: Page) {
	const [download] = await Promise.all([
		page.waitForEvent('download'),
		page.getByRole('button', { name: /^Download PNG/ }).click(),
	])
	const file = await download.path()
	return { file, name: download.suggestedFilename(), text: await decodeQrPng(file) }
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

test('a dense code at the smallest size still draws its modules', async ({ page }) => {
	await page.goto('/')
	await page.locator('.p-dropdown', { has: page.locator('#content-type') }).click()
	await page.getByRole('option', { name: 'Text', exact: true }).click()
	// 760 bytes: 125 modules across, so whole-pixel modules at 128 px would
	// round down to 0 px and leave only the background.
	await page.getByRole('textbox', { name: 'Text', exact: true })
		.fill('qr smoke test '.repeat(60).slice(0, 760))

	const size = page.locator('#export-size')
	await size.click()
	await size.press('ControlOrMeta+a')
	await size.pressSequentially('128')
	await size.press('Tab')
	await expect(page.getByText(/each module of this code is under 2 px/)).toBeVisible()

	const { file } = await downloadPng(page)
	const { width, darkRatio } = await measurePng(file)
	expect(width).toBe(128)
	expect(darkRatio).toBeGreaterThan(0.2)
})

test('logo and format controls can be found by their visible labels', async ({ page }) => {
	await page.goto('/')
	await page.getByTestId('logo-input').setInputFiles(SAMPLE_LOGO)

	const logoSize = page.getByRole('slider', { name: /^Logo size: 30% of the code$/ })
	await expect(logoSize).toBeVisible()
	await logoSize.focus()
	await logoSize.press('ArrowRight')
	await expect(page.getByRole('slider', { name: /^Logo size: 31% of the code$/ })).toBeFocused()

	await expect(page.getByRole('slider', { name: /^Padding: \d+$/ })).toBeVisible()
	await expect(page.getByRole('group', { name: 'Format' })).toBeVisible()
})
