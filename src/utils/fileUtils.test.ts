import { describe, expect, it } from 'vitest'
import { DEFAULT_QR_SETTINGS } from '@/constants/qrDefaults'
import {
	getDefaultFileBase,
	getDownloadFileName,
	getObjectUrlForFile,
	isObjectUrl,
	revokeObjectUrl,
} from './fileUtils'

describe('getDownloadFileName', () => {
	it('uses the first host label', () => {
		expect(getDownloadFileName('https://example.com')).toBe('example-qr.png')
		expect(getDownloadFileName('https://example.com/a/b?c=1')).toBe(
			'example-qr.png',
		)
	})

	it('drops a leading www.', () => {
		expect(getDownloadFileName('https://www.example.com')).toBe(
			'example-qr.png',
		)
	})

	it('uses the subdomain when there is one', () => {
		expect(getDownloadFileName('https://docs.example.com')).toBe('docs-qr.png')
	})

	it('lower-cases the host', () => {
		expect(getDownloadFileName('https://EXAMPLE.com')).toBe('example-qr.png')
	})

	it('handles hosts without a dot', () => {
		expect(getDownloadFileName('http://localhost:3000')).toBe(
			'localhost-qr.png',
		)
	})

	it('falls back to qr-code.png when the value is not a URL', () => {
		expect(getDownloadFileName('')).toBe('qr-code.png')
		expect(getDownloadFileName('example.com')).toBe('qr-code.png')
		expect(getDownloadFileName('not a url')).toBe('qr-code.png')
	})
})

describe('isObjectUrl', () => {
	it('is true only for blob: strings', () => {
		expect(isObjectUrl('blob:http://localhost/abc')).toBe(true)
		expect(isObjectUrl('/logos/ring-mark.svg')).toBe(false)
		expect(isObjectUrl('')).toBe(false)
		expect(isObjectUrl(null)).toBe(false)
	})
})

describe('getObjectUrlForFile and revokeObjectUrl', () => {
	it('creates a blob: URL for a file and revokes it without throwing', () => {
		const file = new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' })
		const objectUrl = getObjectUrlForFile(file)
		expect(isObjectUrl(objectUrl)).toBe(true)
		expect(() => revokeObjectUrl(objectUrl)).not.toThrow()
	})
})

describe('getDefaultFileBase', () => {
	const content = DEFAULT_QR_SETTINGS.content

	it('names URLs after their host', () => {
		expect(getDefaultFileBase({ ...content, url: 'https://shop.example.com/x' })).toBe(
			'shop-qr',
		)
	})

	it('names other content after its type', () => {
		expect(getDefaultFileBase({ ...content, type: 'wifi' })).toBe('wifi-qr')
		expect(getDefaultFileBase({ ...content, type: 'contact' })).toBe('contact-qr')
	})
})
