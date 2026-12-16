import type { FileExtension } from 'qr-code-styling'

export const EXPORT_SIZE_PRESETS = [256, 512, 1024, 2048] as const
export const MIN_EXPORT_SIZE = 128
export const MAX_EXPORT_SIZE = 4096

export const FORMAT_LABELS: Record<FileExtension, string> = {
	png: 'PNG',
	svg: 'SVG',
	jpeg: 'JPEG',
	webp: 'WebP',
}

export const FILE_EXTENSIONS: Record<FileExtension, string> = {
	png: 'png',
	svg: 'svg',
	jpeg: 'jpg',
	webp: 'webp',
}

const KNOWN_EXTENSION = /\.(png|svg|jpe?g|webp)$/i

export function clampExportSize (value: number): number {
	if (!Number.isFinite(value)) {
		return MIN_EXPORT_SIZE
	}

	return Math.min(MAX_EXPORT_SIZE, Math.max(MIN_EXPORT_SIZE, Math.round(value)))
}

/**
 * Makes a user-typed name safe to save: drops an image extension, path
 * separators and characters that Windows or macOS reject, and turns runs of
 * spaces into dashes. Returns '' when nothing usable is left.
 */
export const MAX_FILE_BASE_LENGTH = 100

function sanitizeOnce (name: string): string {
	return name
		.trim()
		.replace(KNOWN_EXTENSION, '')
		.replace(/[\\/:*?"<>|\p{Cc}]+/gu, '-')
		.replace(/\s+/g, '-')
		.replace(/-{2,}/g, '-')
		.slice(0, MAX_FILE_BASE_LENGTH)
		.replace(/^[-.]+|[-.]+$/g, '')
}

export function sanitizeFileBase (name: string): string {
	// Repeated until nothing changes, so a sanitized name stays the same when
	// it is sanitized again (`a.png.png`, or a cut that ends in `.png`).
	let current = name
	let next = sanitizeOnce(current)
	while (next !== current) {
		current = next
		next = sanitizeOnce(current)
	}

	return next
}

export function buildFileName (
	name: string,
	fallbackBase: string,
	format: FileExtension,
): string {
	const base = sanitizeFileBase(name) || sanitizeFileBase(fallbackBase) || 'qr-code'
	return `${base}.${FILE_EXTENSIONS[format]}`
}

export type PrintUnit = 'mm' | 'in'

const MM_PER_INCH = 25.4

/** Pixel edge length for a code printed `value` mm or inches wide at `dpi`. */
export function printSizeToPixels (
	value: number,
	unit: PrintUnit,
	dpi: number,
): number | null {
	if (!(value > 0) || !(dpi > 0)) {
		return null
	}

	const inches = unit === 'mm' ? value / MM_PER_INCH : value
	return Math.round(inches * dpi)
}

export function canCopyImages (): boolean {
	return (
		typeof window !== 'undefined' &&
		typeof window.ClipboardItem !== 'undefined' &&
		typeof navigator.clipboard?.write === 'function'
	)
}

/** Copies a PNG. Takes a promise so Safari keeps the user gesture. */
export async function copyPngToClipboard (png: Promise<Blob>): Promise<void> {
	await navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
}

export function buildZipName (name: string): string {
	return `${sanitizeFileBase(name.replace(/\.zip$/i, '')) || 'qr-codes'}.zip`
}
