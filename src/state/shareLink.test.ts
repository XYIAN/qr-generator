import { describe, expect, it } from 'vitest'
import { DEFAULT_QR_SETTINGS } from '@/constants/qrDefaults'
import type { QRSettings } from '@/types/qrTypes'
import {
	SHARE_HASH_PREFIX,
	buildShareUrl,
	decodeShareHash,
	encodeShareHash,
} from './shareLink'

const settings: QRSettings = {
	...DEFAULT_QR_SETTINGS,
	content: {
		...DEFAULT_QR_SETTINGS.content,
		type: 'wifi',
		wifi: { ssid: 'Home', password: 'very-secret', security: 'WPA', hidden: false },
	},
	style: {
		...DEFAULT_QR_SETTINGS.style,
		foregroundColor: '#9a3412',
		useGradient: true,
		gradientColor: '#9d174d',
		dotType: 'extra-rounded',
		logoSrc: 'data:image/png;base64,AAAA',
	},
	output: { ...DEFAULT_QR_SETTINGS.output, size: 512, format: 'webp', fileName: 'home-wifi' },
}

describe('share links', () => {
	it('round-trips style and output', () => {
		const shared = decodeShareHash(encodeShareHash(settings))
		expect(shared?.style).toEqual({ ...settings.style, logoSrc: null })
		expect(shared?.output).toEqual({ ...settings.output, fileName: '' })
	})

	it('never carries the content, the file name or an uploaded logo', () => {
		const hash = encodeShareHash(settings)
		const json = atob(hash.slice(SHARE_HASH_PREFIX.length).replace(/-/g, '+').replace(/_/g, '/'))
		expect(json).not.toContain('very-secret')
		expect(json).not.toContain('Home')
		expect(json).not.toContain('home-wifi')
		expect(json).not.toContain('data:image')
		expect(json).not.toContain('"content"')
	})

	it('keeps a bundled example logo', () => {
		const withExample = {
			...settings,
			style: { ...settings.style, logoSrc: '/logos/diamond-mark.svg' },
		}
		expect(decodeShareHash(encodeShareHash(withExample))?.style.logoSrc).toBe(
			'/logos/diamond-mark.svg',
		)
	})

	it('is URL-safe', () => {
		expect(encodeShareHash(settings).slice(SHARE_HASH_PREFIX.length)).toMatch(/^[\w-]+$/)
	})

	it('ignores other hashes and garbage', () => {
		expect(decodeShareHash('')).toBeNull()
		expect(decodeShareHash('#top')).toBeNull()
		expect(decodeShareHash(`${SHARE_HASH_PREFIX}!!!`)).toBeNull()
		expect(decodeShareHash(`${SHARE_HASH_PREFIX}${btoa('[1,2]')}`)).toBeNull()
	})

	it('cleans unsafe values through the settings migration', () => {
		const evil = btoa(JSON.stringify({
			style: { foregroundColor: 'url(javascript:alert(1))', logoSrc: 'https://tracker.example/x.png' },
			output: { size: -4 },
		}))
		const shared = decodeShareHash(`${SHARE_HASH_PREFIX}${evil}`)
		expect(shared?.style.foregroundColor).toBe('#000000')
		expect(shared?.style.logoSrc).toBeNull()
		expect(shared?.output.size).toBe(128)
	})

	it('builds a full URL on the current page', () => {
		expect(
			buildShareUrl({ origin: 'https://qr.example.com', pathname: '/' }, settings),
		).toMatch(/^https:\/\/qr\.example\.com\/#style=[\w-]+$/)
	})
})
