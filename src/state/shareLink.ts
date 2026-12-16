import type { OutputSettings, QRSettings, StyleSettings } from '@/types/qrTypes'
import { isBundledLogo } from './presetStore'
import { migrateSettings } from './settingsSchema'

export const SHARE_HASH_PREFIX = '#style='

export interface SharedStyle {
	style: StyleSettings
	output: OutputSettings
}

function toBase64Url (text: string): string {
	const bytes = new TextEncoder().encode(text)
	let binary = ''
	for (const byte of bytes) {
		binary += String.fromCharCode(byte)
	}

	return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url (value: string): string {
	const base64 = value.replace(/-/g, '+').replace(/_/g, '/')
	const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4))
	return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)))
}

/**
 * The URL hash for "copy link to these settings". Only style and output go
 * in: never the content, and never an uploaded logo, so a shared link does not
 * leak what someone typed or uploaded. Bundled example logos are kept.
 */
export function encodeShareHash (settings: QRSettings): string {
	const { logoSrc } = settings.style
	const payload = {
		schemaVersion: settings.schemaVersion,
		style: { ...settings.style, logoSrc: isBundledLogo(logoSrc) ? logoSrc : null },
		output: { ...settings.output, fileName: '' },
	}

	return `${SHARE_HASH_PREFIX}${toBase64Url(JSON.stringify(payload))}`
}

/** Reads a share hash back; null when the hash is not a valid share link. */
export function decodeShareHash (hash: string): SharedStyle | null {
	if (!hash.startsWith(SHARE_HASH_PREFIX)) {
		return null
	}

	try {
		const parsed: unknown = JSON.parse(fromBase64Url(hash.slice(SHARE_HASH_PREFIX.length)))
		if (typeof parsed !== 'object' || parsed === null || !('style' in parsed)) {
			return null
		}

		const settings = migrateSettings(parsed)
		const { logoSrc } = settings.style
		return {
			style: { ...settings.style, logoSrc: isBundledLogo(logoSrc) ? logoSrc : null },
			output: settings.output,
		}
	} catch {
		return null
	}
}

export function buildShareUrl (location: Pick<Location, 'origin' | 'pathname'>, settings: QRSettings): string {
	return `${location.origin}${location.pathname}${encodeShareHash(settings)}`
}
