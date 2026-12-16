import { describe, expect, it } from 'vitest'
import { addHttpsPrefix, isValidHttpUrl } from './urlUtils'

describe('isValidHttpUrl', () => {
	it('accepts http and https URLs', () => {
		expect(isValidHttpUrl('https://example.com')).toBe(true)
		expect(isValidHttpUrl('http://example.com/path?q=1')).toBe(true)
	})

	it('ignores surrounding whitespace', () => {
		expect(isValidHttpUrl('  https://example.com  ')).toBe(true)
	})

	it('rejects empty and whitespace-only values', () => {
		expect(isValidHttpUrl('')).toBe(false)
		expect(isValidHttpUrl('   ')).toBe(false)
	})

	it('rejects values without an http(s) scheme', () => {
		expect(isValidHttpUrl('example.com')).toBe(false)
		expect(isValidHttpUrl('ftp://example.com')).toBe(false)
		expect(isValidHttpUrl('mailto:someone@example.com')).toBe(false)
		expect(isValidHttpUrl('javascript:alert(1)')).toBe(false)
	})

	it('accepts an upper-case scheme', () => {
		expect(isValidHttpUrl('HTTPS://example.com')).toBe(true)
		expect(isValidHttpUrl('Http://Example.com/Path')).toBe(true)
	})

	it('rejects a scheme with no host', () => {
		expect(isValidHttpUrl('https://')).toBe(false)
		expect(isValidHttpUrl('http:// ')).toBe(false)
	})

	it('rejects values that only look like URLs', () => {
		expect(isValidHttpUrl('https://exa mple.com')).toBe(false)
		expect(isValidHttpUrl('https:example.com')).toBe(false)
	})
})

describe('addHttpsPrefix', () => {
	it('adds https:// to a bare host', () => {
		expect(addHttpsPrefix('example.com')).toBe('https://example.com')
	})

	it('trims before prefixing', () => {
		expect(addHttpsPrefix('  example.com/a ')).toBe('https://example.com/a')
	})

	it('leaves http and https URLs alone apart from trimming', () => {
		expect(addHttpsPrefix('http://example.com')).toBe('http://example.com')
		expect(addHttpsPrefix(' https://example.com ')).toBe('https://example.com')
	})

	it('returns an empty string for blank input', () => {
		expect(addHttpsPrefix('')).toBe('')
		expect(addHttpsPrefix('   ')).toBe('')
	})

	it('leaves an upper-case scheme alone', () => {
		expect(addHttpsPrefix('HTTPS://example.com')).toBe('HTTPS://example.com')
	})

	it('produces a value isValidHttpUrl accepts', () => {
		expect(isValidHttpUrl(addHttpsPrefix('example.com'))).toBe(true)
	})
})
