export const ACCEPTED_LOGO_TYPES = [
	'image/png',
	'image/jpeg',
	'image/webp',
	'image/svg+xml',
] as const
export const ACCEPTED_LOGO_EXTENSIONS = '.png,.jpg,.jpeg,.webp,.svg'
export const MAX_LOGO_BYTES = 2 * 1024 * 1024
/** Rasters larger than this on their long edge are scaled down before use. */
export const MAX_LOGO_EDGE = 1024

export const MIN_LOGO_SIZE = 0.1
export const MAX_LOGO_SIZE = 0.4
export const MAX_LOGO_PADDING = 20

export type LogoValidation =
	| { ok: true }
	| { ok: false, message: string }

interface FileLike {
	name: string
	type: string
	size: number
}

function formatMegabytes (bytes: number): string {
	return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function validateLogoFile (file: FileLike): LogoValidation {
	if (!(ACCEPTED_LOGO_TYPES as readonly string[]).includes(file.type)) {
		return {
			ok: false,
			message: `${file.name || 'That file'} is not a PNG, JPEG, WebP or SVG image.`,
		}
	}

	if (file.size > MAX_LOGO_BYTES) {
		return {
			ok: false,
			message: `${file.name || 'That file'} is ${formatMegabytes(file.size)}; the limit is ${formatMegabytes(MAX_LOGO_BYTES)}.`,
		}
	}

	if (file.size === 0) {
		return { ok: false, message: `${file.name || 'That file'} is empty.` }
	}

	return { ok: true }
}

export function isSvgFile (file: FileLike): boolean {
	return file.type === 'image/svg+xml'
}

/** Scales width and height down so the long edge is at most `maxEdge`. */
export function getDownscaledDimensions (
	width: number,
	height: number,
	maxEdge: number = MAX_LOGO_EDGE,
): { width: number, height: number, isScaled: boolean } {
	const longEdge = Math.max(width, height)
	if (longEdge <= maxEdge || longEdge <= 0) {
		return { width, height, isScaled: false }
	}

	const scale = maxEdge / longEdge
	return {
		width: Math.max(1, Math.round(width * scale)),
		height: Math.max(1, Math.round(height * scale)),
		isScaled: true,
	}
}

export function clampLogoSize (value: number): number {
	if (!Number.isFinite(value)) {
		return MIN_LOGO_SIZE
	}

	return Math.min(MAX_LOGO_SIZE, Math.max(MIN_LOGO_SIZE, value))
}

/** Picks the first image file from a drop or paste, if any. */
export function getFirstImageFile (files: Iterable<File> | null | undefined): File | null {
	if (!files) {
		return null
	}

	for (const file of files) {
		if (file.type.startsWith('image/')) {
			return file
		}
	}

	return null
}

/**
 * Returns an object URL for the logo. Rasters are redrawn as PNG, at most
 * MAX_LOGO_EDGE px on the long edge. SVGs are used as they are: they are only
 * ever drawn through <img> or canvas, never inlined, so scripts inside them
 * cannot run.
 */
export async function prepareLogo (file: File): Promise<string> {
	if (isSvgFile(file) || typeof createImageBitmap !== 'function') {
		return URL.createObjectURL(file)
	}

	// Every raster is redrawn, even when it is small enough already: the
	// redrawn copy carries none of the original's metadata (EXIF, GPS), which
	// would otherwise be embedded in SVG exports.
	const bitmap = await createImageBitmap(file)
	const target = getDownscaledDimensions(bitmap.width, bitmap.height)

	const canvas = document.createElement('canvas')
	canvas.width = target.width
	canvas.height = target.height
	const context = canvas.getContext('2d')
	if (!context) {
		bitmap.close()
		return URL.createObjectURL(file)
	}

	context.drawImage(bitmap, 0, 0, target.width, target.height)
	bitmap.close()
	const blob = await new Promise<Blob | null>((resolve) =>
		canvas.toBlob(resolve, 'image/png'),
	)

	return URL.createObjectURL(blob ?? file)
}

/** Redraws a logo as a small PNG data URL so it can be kept in a preset. */
export async function logoToDataUrl (src: string, maxEdge = 256): Promise<string> {
	const image = await new Promise<HTMLImageElement>((resolve, reject) => {
		const element = new Image()
		element.crossOrigin = 'anonymous'
		element.onload = () => resolve(element)
		element.onerror = () => reject(new Error('The logo could not be read.'))
		element.src = src
	})
	const target = getDownscaledDimensions(
		image.naturalWidth || maxEdge,
		image.naturalHeight || maxEdge,
		maxEdge,
	)
	const canvas = document.createElement('canvas')
	canvas.width = target.width
	canvas.height = target.height
	const context = canvas.getContext('2d')
	if (!context) {
		throw new Error('The logo could not be read.')
	}

	context.drawImage(image, 0, 0, target.width, target.height)
	return canvas.toDataURL('image/png')
}
