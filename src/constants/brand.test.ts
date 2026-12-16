import { describe, expect, it } from 'vitest'
import { BRAND } from './brand'
import { DEFAULT_QR_SETTINGS } from './qrDefaults'

const DOMAIN_PATTERN = /\b[a-z0-9-]+\.(com|net|org|io|dev|app)\b/i

describe('BRAND', () => {
	it('has a name, tagline and description', () => {
		expect(BRAND.name.trim()).not.toBe('')
		expect(BRAND.tagline.trim()).not.toBe('')
		expect(BRAND.description.trim()).not.toBe('')
	})

	it('does not tie the tool to any one site', () => {
		for (const text of [BRAND.tagline, BRAND.description]) {
			expect(text).not.toMatch(DOMAIN_PATTERN)
		}
	})

	it('uses a hex accent colour', () => {
		expect(BRAND.accentColor).toMatch(/^#[0-9a-f]{6}$/i)
	})
})

describe('DEFAULT_QR_SETTINGS', () => {
	it('starts from the reserved example domain', () => {
		expect(new URL(DEFAULT_QR_SETTINGS.content.url).hostname).toBe('example.com')
	})
})
