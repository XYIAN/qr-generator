import { describe, expect, it } from 'vitest'
import {
	MAX_LOGO_BYTES,
	clampLogoSize,
	getDownscaledDimensions,
	getFirstImageFile,
	isSvgFile,
	validateLogoFile,
} from './logoUtils'

const file = (name: string, type: string, size = 1000) => ({ name, type, size })

describe('validateLogoFile', () => {
	it('accepts PNG, JPEG, WebP and SVG', () => {
		for (const type of ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']) {
			expect(validateLogoFile(file('logo', type))).toEqual({ ok: true })
		}
	})

	it('rejects other types and names the file', () => {
		expect(validateLogoFile(file('logo.gif', 'image/gif'))).toEqual({
			ok: false,
			message: 'logo.gif is not a PNG, JPEG, WebP or SVG image.',
		})
		expect(validateLogoFile(file('notes.pdf', 'application/pdf')).ok).toBe(false)
		expect(validateLogoFile(file('', '')).ok).toBe(false)
	})

	it('rejects files over 2 MB with the size in the message', () => {
		const result = validateLogoFile(
			file('big.png', 'image/png', 3 * 1024 * 1024),
		)
		expect(result).toEqual({
			ok: false,
			message: 'big.png is 3.0 MB; the limit is 2.0 MB.',
		})
		expect(validateLogoFile(file('edge.png', 'image/png', MAX_LOGO_BYTES)).ok).toBe(true)
	})

	it('rejects empty files', () => {
		expect(validateLogoFile(file('empty.png', 'image/png', 0)).ok).toBe(false)
	})
})

describe('isSvgFile', () => {
	it('is true only for image/svg+xml', () => {
		expect(isSvgFile(file('a.svg', 'image/svg+xml'))).toBe(true)
		expect(isSvgFile(file('a.png', 'image/png'))).toBe(false)
	})
})

describe('getDownscaledDimensions', () => {
	it('leaves images within the limit alone', () => {
		expect(getDownscaledDimensions(800, 600)).toEqual({
			width: 800,
			height: 600,
			isScaled: false,
		})
		expect(getDownscaledDimensions(1024, 1024).isScaled).toBe(false)
	})

	it('scales the long edge down to the limit and keeps the aspect ratio', () => {
		expect(getDownscaledDimensions(4000, 2000)).toEqual({
			width: 1024,
			height: 512,
			isScaled: true,
		})
		expect(getDownscaledDimensions(1000, 3000, 300)).toEqual({
			width: 100,
			height: 300,
			isScaled: true,
		})
	})

	it('never returns a zero edge', () => {
		expect(getDownscaledDimensions(10000, 1).height).toBe(1)
	})
})

describe('clampLogoSize', () => {
	it('keeps the logo between 10% and 40% of the code', () => {
		expect(clampLogoSize(0.05)).toBe(0.1)
		expect(clampLogoSize(0.25)).toBe(0.25)
		expect(clampLogoSize(0.9)).toBe(0.4)
		expect(clampLogoSize(Number.NaN)).toBe(0.1)
	})
})

describe('getFirstImageFile', () => {
	it('returns the first image and skips other files', () => {
		const text = new File(['x'], 'a.txt', { type: 'text/plain' })
		const image = new File(['x'], 'a.png', { type: 'image/png' })
		expect(getFirstImageFile([text, image])).toBe(image)
		expect(getFirstImageFile([text])).toBeNull()
		expect(getFirstImageFile(null)).toBeNull()
	})
})
