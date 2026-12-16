import { describe, expect, it } from 'vitest'
import { DEFAULT_QR_SETTINGS } from '@/constants/qrDefaults'
import type { QRSettings } from '@/types/qrTypes'
import {
	MAX_PRESETS,
	MAX_STORED_LOGO_BYTES,
	PRESET_STORAGE_KEY,
	applyPreset,
	createPresetStore,
	isBundledLogo,
	normalizePresetName,
} from './presetStore'

function memoryStorage (initial: Record<string, string> = {}) {
	const data = new Map(Object.entries(initial))
	return {
		getItem: (key: string) => data.get(key) ?? null,
		setItem: (key: string, value: string) => {
			data.set(key, value)
		},
		raw: () => data.get(PRESET_STORAGE_KEY),
	}
}

const styled: QRSettings = {
	...DEFAULT_QR_SETTINGS,
	content: { ...DEFAULT_QR_SETTINGS.content, url: 'https://secret.example.com/private' },
	style: {
		...DEFAULT_QR_SETTINGS.style,
		foregroundColor: '#0b3d91',
		dotType: 'dots',
		logoSrc: 'blob:http://localhost/123',
	},
	output: { ...DEFAULT_QR_SETTINGS.output, size: 2048, format: 'svg', fileName: 'menu' },
}

const now = new Date('2026-12-15T12:00:00Z')

describe('preset names and logos', () => {
	it('trims, collapses spaces and caps the name', () => {
		expect(normalizePresetName('  Cafe   menu ')).toBe('Cafe menu')
		expect(normalizePresetName('x'.repeat(100))).toHaveLength(60)
	})

	it('recognises bundled example logos only', () => {
		expect(isBundledLogo('/logos/ring-mark.svg')).toBe(true)
		expect(isBundledLogo('/logos/../secret')).toBe(false)
		expect(isBundledLogo('https://example.com/logo.png')).toBe(false)
		expect(isBundledLogo(null)).toBe(false)
	})
})

describe('createPresetStore', () => {
	it('round-trips a preset without content, file name or an uploaded logo', () => {
		const storage = memoryStorage()
		const store = createPresetStore(storage)
		store.save('Cafe', styled, null, now)
		const [preset] = store.list()
		expect(preset).toEqual({
			name: 'Cafe',
			savedAt: '2026-12-15T12:00:00.000Z',
			style: { ...styled.style, logoSrc: null },
			output: { ...styled.output, fileName: '' },
		})
		expect(storage.raw()).not.toContain('secret.example.com')
		expect(storage.raw()).not.toContain('blob:')
	})

	it('keeps a bundled example logo', () => {
		const store = createPresetStore(memoryStorage())
		store.save('Ring', {
			...styled,
			style: { ...styled.style, logoSrc: '/logos/ring-mark.svg' },
		})
		expect(store.list()[0].style.logoSrc).toBe('/logos/ring-mark.svg')
	})

	it('stores an opted-in logo data URL within the cap and refuses a larger one', () => {
		const store = createPresetStore(memoryStorage())
		const small = 'data:image/png;base64,' + 'A'.repeat(100)
		store.save('With logo', styled, small)
		expect(store.list()[0].style.logoSrc).toBe(small)

		const big = 'data:image/png;base64,' + 'A'.repeat(MAX_STORED_LOGO_BYTES)
		expect(() => store.save('Too big', styled, big)).toThrow(/too large/)
	})

	it('overwrites a preset with the same name, ignoring case, and lists newest first', () => {
		const store = createPresetStore(memoryStorage())
		store.save('One', styled)
		store.save('Two', styled)
		store.save('one', { ...styled, style: { ...styled.style, dotType: 'rounded' } })
		expect(store.list().map((preset) => [preset.name, preset.style.dotType])).toEqual([
			['one', 'rounded'],
			['Two', 'dots'],
		])
	})

	it('needs a name and limits the number of presets', () => {
		const store = createPresetStore(memoryStorage())
		expect(() => store.save('   ', styled)).toThrow('Give the preset a name.')
		for (let index = 0; index < MAX_PRESETS; index += 1) {
			store.save(`P${index}`, styled)
		}

		expect(() => store.save('One more', styled)).toThrow(/up to 50/)
		expect(() => store.save('P3', styled)).not.toThrow()
	})

	it('deletes by name', () => {
		const store = createPresetStore(memoryStorage())
		store.save('Keep', styled)
		store.save('Drop', styled)
		expect(store.remove('drop').map((preset) => preset.name)).toEqual(['Keep'])
	})

	it('survives corrupt or hand-edited storage', () => {
		expect(createPresetStore(memoryStorage({ [PRESET_STORAGE_KEY]: '{not json' })).list()).toEqual([])
		expect(createPresetStore(memoryStorage({ [PRESET_STORAGE_KEY]: '{"a":1}' })).list()).toEqual([])
		const store = createPresetStore(
			memoryStorage({
				[PRESET_STORAGE_KEY]: JSON.stringify([
					null,
					{ name: '' },
					{ name: 'Odd', style: { dotType: 'stars', logoSrc: 'javascript:alert(1)' }, output: { size: 1e9 } },
				]),
			}),
		)
		const [preset] = store.list()
		expect(store.list()).toHaveLength(1)
		expect(preset.style.dotType).toBe('square')
		expect(preset.style.logoSrc).toBeNull()
		expect(preset.output.size).toBe(4096)
	})
})

describe('applyPreset', () => {
	it('takes style and output, keeps content and file name', () => {
		const store = createPresetStore(memoryStorage())
		const [preset] = store.save('Cafe', styled)
		const current = {
			...DEFAULT_QR_SETTINGS,
			output: { ...DEFAULT_QR_SETTINGS.output, fileName: 'mine' },
		}
		const next = applyPreset(current, preset)
		expect(next.content).toBe(current.content)
		expect(next.style.dotType).toBe('dots')
		expect(next.output.size).toBe(2048)
		expect(next.output.fileName).toBe('mine')
	})

	it('keeps the current logo when the preset has none', () => {
		const [preset] = createPresetStore(memoryStorage()).save('Plain', styled)
		const current = {
			...DEFAULT_QR_SETTINGS,
			style: { ...DEFAULT_QR_SETTINGS.style, logoSrc: 'blob:http://localhost/mine' },
		}
		expect(applyPreset(current, preset).style.logoSrc).toBe('blob:http://localhost/mine')
	})
})
