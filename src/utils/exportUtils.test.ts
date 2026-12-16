import { describe, expect, it } from 'vitest'
import {
	buildFileName,
	buildZipName,
	canCopyImages,
	clampExportSize,
	printSizeToPixels,
	sanitizeFileBase,
} from './exportUtils'

describe('clampExportSize', () => {
	it('keeps sizes inside 128 to 4096 and rounds them', () => {
		expect(clampExportSize(50)).toBe(128)
		expect(clampExportSize(10000)).toBe(4096)
		expect(clampExportSize(1000.4)).toBe(1000)
		expect(clampExportSize(Number.NaN)).toBe(128)
	})
})

describe('sanitizeFileBase', () => {
	it('gives the same result when run again (idempotent)', () => {
		for (const name of ['menu.png.png', `${'c'.repeat(97)}.png.x`, `${'d'.repeat(99)} .png`, 'a.-.png']) {
			const once = sanitizeFileBase(name)
			expect(sanitizeFileBase(once)).toBe(once)
			expect(once.length).toBeLessThanOrEqual(100)
		}
	})

	it('drops an image extension', () => {
		expect(sanitizeFileBase('menu.png')).toBe('menu')
		expect(sanitizeFileBase('menu.JPEG')).toBe('menu')
		expect(sanitizeFileBase('menu.v2')).toBe('menu.v2')
	})

	it('replaces path separators and reserved characters', () => {
		expect(sanitizeFileBase('../a/b\\c:d*e?"f"<g>|h')).toBe('a-b-c-d-e-f-g-h')
	})

	it('turns whitespace into single dashes and trims dashes and dots', () => {
		expect(sanitizeFileBase('  spring   menu  ')).toBe('spring-menu')
		expect(sanitizeFileBase('...hidden')).toBe('hidden')
		expect(sanitizeFileBase('a\tb\nc')).toBe('a-b-c')
	})

	it('keeps letters from any script', () => {
		expect(sanitizeFileBase('café menü 東京')).toBe('café-menü-東京')
	})

	it('caps the length at 100 characters', () => {
		expect(sanitizeFileBase('a'.repeat(300))).toHaveLength(100)
	})

	it('returns an empty string when nothing usable is left', () => {
		expect(sanitizeFileBase('  ')).toBe('')
		expect(sanitizeFileBase('///')).toBe('')
	})
})

describe('buildFileName', () => {
	it('adds the extension for the format', () => {
		expect(buildFileName('menu', 'example-qr', 'png')).toBe('menu.png')
		expect(buildFileName('menu', 'example-qr', 'svg')).toBe('menu.svg')
		expect(buildFileName('menu', 'example-qr', 'jpeg')).toBe('menu.jpg')
		expect(buildFileName('menu', 'example-qr', 'webp')).toBe('menu.webp')
	})

	it('swaps a typed extension for the chosen format', () => {
		expect(buildFileName('menu.png', 'example-qr', 'svg')).toBe('menu.svg')
	})

	it('falls back to the default name, then to qr-code', () => {
		expect(buildFileName('', 'example-qr', 'png')).toBe('example-qr.png')
		expect(buildFileName(' / ', '', 'png')).toBe('qr-code.png')
	})
})

describe('printSizeToPixels', () => {
	it('converts inches at a DPI', () => {
		expect(printSizeToPixels(2, 'in', 300)).toBe(600)
	})

	it('converts millimetres at a DPI', () => {
		expect(printSizeToPixels(25.4, 'mm', 300)).toBe(300)
		expect(printSizeToPixels(50, 'mm', 300)).toBe(591)
	})

	it('returns null for zero, negative or missing values', () => {
		expect(printSizeToPixels(0, 'mm', 300)).toBeNull()
		expect(printSizeToPixels(10, 'mm', 0)).toBeNull()
		expect(printSizeToPixels(-1, 'in', 300)).toBeNull()
		expect(printSizeToPixels(Number.NaN, 'in', 300)).toBeNull()
	})
})

describe('canCopyImages', () => {
	it('is false outside a browser', () => {
		expect(canCopyImages()).toBe(false)
	})
})

describe('buildZipName', () => {
	it('adds .zip once and falls back to qr-codes', () => {
		expect(buildZipName('menus')).toBe('menus.zip')
		expect(buildZipName('menus.zip')).toBe('menus.zip')
		expect(buildZipName('')).toBe('qr-codes.zip')
		expect(buildZipName('a/b')).toBe('a-b.zip')
	})
})
