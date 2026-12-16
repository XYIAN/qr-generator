import { describe, expect, it } from 'vitest'
import { DEFAULT_QR_SETTINGS } from '@/constants/qrDefaults'
import type { ContentSettings } from '@/types/qrTypes'
import {
	createInitialState,
	getEncodedData,
	studioReducer,
} from './studioReducer'

const url = (value: string): ContentSettings => ({
	...DEFAULT_QR_SETTINGS.content,
	url: value,
})

describe('getEncodedData', () => {
	it('returns the trimmed URL when it is valid', () => {
		expect(getEncodedData(url(' https://example.com/a '))).toBe(
			'https://example.com/a',
		)
	})

	it('encodes the chosen content type', () => {
		expect(
			getEncodedData({ ...url(''), type: 'phone', phone: '+1 (555) 010-0000' }),
		).toBe('tel:+15550100000')
	})

	it('returns null when the content will not fit at the given level', () => {
		const long = { ...url(''), type: 'text' as const, text: 'a'.repeat(1500) }
		expect(getEncodedData(long, 'L')).toBe('a'.repeat(1500))
		expect(getEncodedData(long, 'H')).toBeNull()
	})

	it('returns null when the URL is not valid', () => {
		expect(getEncodedData(url('example.com'))).toBeNull()
		expect(getEncodedData(url(''))).toBeNull()
	})
})

describe('studioReducer', () => {
	const initial = createInitialState()

	it('starts with the default settings and previews the default URL', () => {
		expect(initial.settings).toEqual(DEFAULT_QR_SETTINGS)
		expect(initial.previewData).toBe('https://example.com')
	})

	it('falls back to the default preview when the given content is invalid', () => {
		const state = createInitialState({
			...DEFAULT_QR_SETTINGS,
			content: url('nope'),
		})
		expect(state.previewData).toBe('https://example.com')
	})

	it('updates content and follows it in the preview while it is valid', () => {
		const next = studioReducer(initial, {
			type: 'updateContent',
			payload: { url: 'https://example.org' },
		})
		expect(next.settings.content.url).toBe('https://example.org')
		expect(next.previewData).toBe('https://example.org')
	})

	it('keeps the last valid preview while the content is invalid', () => {
		const typing = studioReducer(initial, {
			type: 'updateContent',
			payload: { url: 'https://exa' },
		})
		const broken = studioReducer(typing, {
			type: 'updateContent',
			payload: { url: 'exa' },
		})
		expect(broken.settings.content.url).toBe('exa')
		expect(broken.previewData).toBe('https://exa')
	})

	it('merges style and output updates without touching other slices', () => {
		const styled = studioReducer(initial, {
			type: 'updateStyle',
			payload: { foregroundColor: '#112233' },
		})
		expect(styled.settings.style).toEqual({
			...DEFAULT_QR_SETTINGS.style,
			foregroundColor: '#112233',
		})
		expect(styled.settings.content).toBe(initial.settings.content)

		const sized = studioReducer(styled, {
			type: 'updateOutput',
			payload: { size: 1024 },
		})
		expect(sized.settings.output.size).toBe(1024)
		expect(sized.settings.style).toBe(styled.settings.style)
	})

	it('resets the look to plain black on white but keeps the logo', () => {
		const changed = studioReducer(initial, {
			type: 'updateStyle',
			payload: {
				foregroundColor: '#ff0000',
				backgroundColor: '#00ff00',
				useGradient: true,
				transparentBackground: true,
				dotType: 'dots',
				logoSrc: '/logos/ring-mark.svg',
				autoMatchLogoColor: true,
			},
		})
		const reset = studioReducer(changed, { type: 'resetStyle' })
		expect(reset.settings.style).toEqual({
			...DEFAULT_QR_SETTINGS.style,
			logoSrc: '/logos/ring-mark.svg',
			autoMatchLogoColor: true,
		})
	})

	it('replaces all settings at once', () => {
		const replacement = {
			...DEFAULT_QR_SETTINGS,
			content: url('https://example.net'),
		}
		const next = studioReducer(initial, {
			type: 'replaceSettings',
			payload: replacement,
		})
		expect(next.settings).toBe(replacement)
		expect(next.previewData).toBe('https://example.net')
	})

	it('applies a shared style without touching the content', () => {
		const typed = studioReducer(initial, {
			type: 'updateContent',
			payload: { url: 'https://example.org/mine' },
		})
		const next = studioReducer(typed, {
			type: 'applyShared',
			payload: {
				style: { ...DEFAULT_QR_SETTINGS.style, dotType: 'dots' },
				output: { ...DEFAULT_QR_SETTINGS.output, size: 256 },
			},
		})
		expect(next.settings.content.url).toBe('https://example.org/mine')
		expect(next.settings.style.dotType).toBe('dots')
		expect(next.settings.output.size).toBe(256)
	})
})
