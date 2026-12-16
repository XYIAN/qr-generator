import type { OutputSettings, QRSettings, StyleSettings } from '@/types/qrTypes'
import { migrateSettings } from './settingsSchema'

export const PRESET_STORAGE_KEY = 'qr-studio:presets'
export const MAX_PRESETS = 50
export const MAX_PRESET_NAME_LENGTH = 60
/** Largest logo kept in a preset, as a data URL. */
export const MAX_STORED_LOGO_BYTES = 200 * 1024

export interface SavedPreset {
	name: string
	savedAt: string
	style: StyleSettings
	output: OutputSettings
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

/** Logos that are safe to keep without asking: the bundled example marks. */
export function isBundledLogo (src: string | null): boolean {
	return typeof src === 'string' && /^\/logos\/[\w.-]+$/.test(src)
}

export function isStorableLogo (src: string | null): boolean {
	return (
		typeof src === 'string' &&
		src.startsWith('data:image/') &&
		src.length <= MAX_STORED_LOGO_BYTES
	)
}

export function normalizePresetName (name: string): string {
	return name.trim().replace(/\s+/g, ' ').slice(0, MAX_PRESET_NAME_LENGTH)
}

function readRaw (storage: StorageLike): unknown[] {
	try {
		const parsed: unknown = JSON.parse(storage.getItem(PRESET_STORAGE_KEY) ?? '[]')
		return Array.isArray(parsed) ? parsed : []
	} catch {
		return []
	}
}

function toPreset (raw: unknown): SavedPreset | null {
	if (typeof raw !== 'object' || raw === null) {
		return null
	}

	const record = raw as Record<string, unknown>
	const name = typeof record.name === 'string' ? normalizePresetName(record.name) : ''
	if (!name) {
		return null
	}

	const settings = migrateSettings({ style: record.style, output: record.output })
	const { logoSrc } = settings.style
	return {
		name,
		savedAt: typeof record.savedAt === 'string' ? record.savedAt : '',
		style: {
			...settings.style,
			logoSrc: isBundledLogo(logoSrc) || isStorableLogo(logoSrc) ? logoSrc : null,
		},
		output: settings.output,
	}
}

/**
 * Named style presets in localStorage. Every read goes through
 * migrateSettings, so an old or hand-edited entry cannot break the page.
 * Content is never stored.
 */
export function createPresetStore (storage: StorageLike) {
	const list = (): SavedPreset[] =>
		readRaw(storage)
			.map(toPreset)
			.filter((preset): preset is SavedPreset => preset !== null)

	const write = (presets: SavedPreset[]) => {
		storage.setItem(PRESET_STORAGE_KEY, JSON.stringify(presets))
	}

	return {
		list,

		/**
		 * Saves (or overwrites, matching the name case-insensitively) a preset.
		 * `logoDataUrl` is the opted-in, downscaled logo; without it only a
		 * bundled example logo is kept.
		 */
		save (
			name: string,
			settings: QRSettings,
			logoDataUrl: string | null = null,
			now: Date = new Date(),
		): SavedPreset[] {
			const cleanName = normalizePresetName(name)
			if (!cleanName) {
				throw new Error('Give the preset a name.')
			}

			if (logoDataUrl !== null && !isStorableLogo(logoDataUrl)) {
				throw new Error('That logo is too large to save. Save without it, or use a smaller image.')
			}

			const { logoSrc } = settings.style
			const preset: SavedPreset = {
				name: cleanName,
				savedAt: now.toISOString(),
				style: {
					...settings.style,
					logoSrc: logoDataUrl ?? (isBundledLogo(logoSrc) ? logoSrc : null),
				},
				output: { ...settings.output, fileName: '' },
			}
			const others = list().filter(
				(existing) => existing.name.toLowerCase() !== cleanName.toLowerCase(),
			)
			if (others.length >= MAX_PRESETS) {
				throw new Error(`You can keep up to ${MAX_PRESETS} presets. Delete one first.`)
			}

			const next = [preset, ...others]
			write(next)
			return next
		},

		remove (name: string): SavedPreset[] {
			const next = list().filter(
				(preset) => preset.name.toLowerCase() !== name.toLowerCase(),
			)
			write(next)
			return next
		},
	}
}

/**
 * Applies a preset's style and output. A preset saved without a logo keeps
 * the logo you have now; content is never touched.
 */
export function applyPreset (settings: QRSettings, preset: SavedPreset): QRSettings {
	return {
		...settings,
		style: {
			...preset.style,
			logoSrc: preset.style.logoSrc ?? settings.style.logoSrc,
		},
		output: { ...preset.output, fileName: settings.output.fileName },
	}
}
