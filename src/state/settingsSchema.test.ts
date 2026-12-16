import { describe, expect, it } from 'vitest'
import { DEFAULT_QR_SETTINGS } from '@/constants/qrDefaults'
import { SETTINGS_SCHEMA_VERSION } from '@/types/qrTypes'
import { migrateSettings } from './settingsSchema'

describe('migrateSettings', () => {
	it('returns the defaults for anything that is not an object', () => {
		for (const input of [undefined, null, 42, 'settings', [], true]) {
			expect(migrateSettings(input)).toEqual(DEFAULT_QR_SETTINGS)
		}
	})

	it('returns a copy, not the shared defaults object', () => {
		const result = migrateSettings(null)
		result.style.foregroundColor = '#123456'
		expect(DEFAULT_QR_SETTINGS.style.foregroundColor).toBe('#000000')
	})

	it('keeps valid current settings unchanged', () => {
		const input = {
			...DEFAULT_QR_SETTINGS,
			content: { ...DEFAULT_QR_SETTINGS.content, url: 'https://example.org/a' },
			style: { ...DEFAULT_QR_SETTINGS.style, foregroundColor: '#112233' },
			output: { size: 2048, quietZone: 6, format: 'svg', fileName: 'menu' },
		}
		expect(migrateSettings(input)).toEqual(input)
	})

	it('upgrades the version 0 flat shape', () => {
		const flat = {
			url: 'https://example.net',
			width: 320,
			height: 320,
			margin: 12,
			foregroundColor: '#1e1b4b',
			backgroundColor: '#f8fafc',
			useLogo: true,
			logoSrc: '/logos/ring-mark.svg',
			autoMatchLogoColor: true,
		}
		expect(migrateSettings(flat)).toEqual({
			schemaVersion: SETTINGS_SCHEMA_VERSION,
			content: { ...DEFAULT_QR_SETTINGS.content, url: 'https://example.net' },
			style: {
				...DEFAULT_QR_SETTINGS.style,
				foregroundColor: '#1e1b4b',
				backgroundColor: '#f8fafc',
				logoSrc: '/logos/ring-mark.svg',
				autoMatchLogoColor: true,
			},
			output: DEFAULT_QR_SETTINGS.output,
		})
	})

	it('replaces invalid fields with defaults and drops unknown ones', () => {
		const result = migrateSettings({
			schemaVersion: 1,
			content: { url: 7, extra: 'x' },
			style: { foregroundColor: 'red', backgroundColor: '#fff', useLogo: 'yes' },
			output: { size: 'big', quietZone: -5, format: 'gif', fileName: 3 },
			somethingElse: true,
		})
		expect(result).toEqual({
			...DEFAULT_QR_SETTINGS,
			output: { ...DEFAULT_QR_SETTINGS.output, quietZone: 0 },
		})
	})

	it('clamps the export size', () => {
		expect(migrateSettings({ output: { size: 10 } }).output.size).toBe(128)
		expect(migrateSettings({ output: { size: 99999 } }).output.size).toBe(4096)
		expect(migrateSettings({ output: { size: 511.6 } }).output.size).toBe(512)
	})

	it('clamps the quiet zone to 0 to 10 modules', () => {
		expect(migrateSettings({ output: { quietZone: 25 } }).output.quietZone).toBe(10)
	})

	it('drops a logo that version 0 had switched off', () => {
		expect(
			migrateSettings({ url: 'https://example.com', useLogo: false, logoSrc: '/a.svg' })
				.style.logoSrc,
		).toBeNull()
	})

	it('reads every content type and fills gaps from the defaults', () => {
		const { content } = migrateSettings({
			content: {
				type: 'wifi',
				wifi: { ssid: 'Cafe', security: 'nopass', hidden: true, extra: 1 },
				email: { to: 'a@example.com', subject: 5 },
				contact: { firstName: 'Ada' },
			},
		})
		expect(content.type).toBe('wifi')
		expect(content.wifi).toEqual({
			ssid: 'Cafe',
			password: '',
			security: 'nopass',
			hidden: true,
		})
		expect(content.email).toEqual({ to: 'a@example.com', subject: '', body: '' })
		expect(content.contact.firstName).toBe('Ada')
		expect(content.contact.lastName).toBe('')
		expect(content.url).toBe('https://example.com')
	})

	it('rejects unknown content types and Wi-Fi security values', () => {
		const { content } = migrateSettings({
			content: { type: 'bitcoin', wifi: { security: 'WPA9' } },
		})
		expect(content.type).toBe('url')
		expect(content.wifi.security).toBe('WPA')
	})

	it('rejects unknown dot and corner styles', () => {
		const { style } = migrateSettings({
			style: { dotType: 'stars', cornerSquareType: 'dot', cornerDotType: 7 },
		})
		expect(style.dotType).toBe('square')
		expect(style.cornerSquareType).toBe('dot')
		expect(style.cornerDotType).toBe('square')
	})

	it('clamps logo size and padding', () => {
		const { style } = migrateSettings({
			style: { logoSrc: '/a.svg', logoSize: 2, logoPadding: 99 },
		})
		expect(style.logoSize).toBe(0.4)
		expect(style.logoPadding).toBe(20)
	})
})
