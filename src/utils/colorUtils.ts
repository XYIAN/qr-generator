interface RgbColor {
	red: number
	green: number
	blue: number
}

interface HslColor {
	hue: number
	saturation: number
	lightness: number
}

function normalizeHexColor (value: string): string | null {
	const normalized = value.trim().replace('#', '')
	if (normalized.length === 3) {
		return normalized
			.split('')
			.map((char) => `${char}${char}`)
			.join('')
	}

	if (normalized.length !== 6) {
		return null
	}

	return normalized
}

function hexToRgb (value: string): RgbColor | null {
	const normalized = normalizeHexColor(value)
	if (!normalized || !/^[0-9a-fA-F]{6}$/.test(normalized)) {
		return null
	}

	return {
		red: parseInt(normalized.slice(0, 2), 16),
		green: parseInt(normalized.slice(2, 4), 16),
		blue: parseInt(normalized.slice(4, 6), 16),
	}
}

function rgbToHex ({ red, green, blue }: RgbColor): string {
	const toHex = (channel: number) => channel.toString(16).padStart(2, '0')
	return `#${toHex(red)}${toHex(green)}${toHex(blue)}`
}

function rgbToHsl ({ red, green, blue }: RgbColor): HslColor {
	const r = red / 255
	const g = green / 255
	const b = blue / 255
	const max = Math.max(r, g, b)
	const min = Math.min(r, g, b)
	const delta = max - min
	const lightness = (max + min) / 2

	if (delta === 0) {
		return {
			hue: 0,
			saturation: 0,
			lightness,
		}
	}

	const saturation =
		lightness > 0.5
			? delta / (2 - max - min)
			: delta / (max + min)

	let hue = 0
	if (max === r) {
		hue = (g - b) / delta + (g < b ? 6 : 0)
	} else if (max === g) {
		hue = (b - r) / delta + 2
	} else {
		hue = (r - g) / delta + 4
	}

	return {
		hue: hue * 60,
		saturation,
		lightness,
	}
}

function isTransparentPixel (alpha: number): boolean {
	return alpha < 160
}

function isWhiteishPixel (color: RgbColor): boolean {
	return color.red > 235 && color.green > 235 && color.blue > 235
}

function buildBucketKey (color: RgbColor): string {
	const quantize = (channel: number) => Math.floor(channel / 16) * 16
	const red = quantize(color.red)
	const green = quantize(color.green)
	const blue = quantize(color.blue)
	return `${red}-${green}-${blue}`
}

function parseBucketKey (bucketKey: string): RgbColor {
	const [red, green, blue] = bucketKey.split('-').map((value) => Number(value))
	return {
		red,
		green,
		blue,
	}
}

function scoreColorCandidate (
	count: number,
	saturation: number,
	lightness: number,
): number {
	const darknessScore = 1 - lightness
	return count + saturation * 4 + darknessScore * 3
}

function toLinear (channel: number): number {
	const sRGB = channel / 255
	return sRGB <= 0.03928
		? sRGB / 12.92
		: ((sRGB + 0.055) / 1.055) ** 2.4
}

function getRelativeLuminance (color: RgbColor): number {
	const red = toLinear(color.red)
	const green = toLinear(color.green)
	const blue = toLinear(color.blue)

	return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

export function getContrastRatio (
	foregroundColor: string,
	backgroundColor: string,
): number | null {
	const foreground = hexToRgb(foregroundColor)
	const background = hexToRgb(backgroundColor)
	if (!foreground || !background) {
		return null
	}

	const foregroundLum = getRelativeLuminance(foreground)
	const backgroundLum = getRelativeLuminance(background)
	const lighter = Math.max(foregroundLum, backgroundLum)
	const darker = Math.min(foregroundLum, backgroundLum)

	return (lighter + 0.05) / (darker + 0.05)
}

export function hasLowContrast (
	foregroundColor: string,
	backgroundColor: string,
): boolean {
	const ratio = getContrastRatio(foregroundColor, backgroundColor)
	if (!ratio) {
		return false
	}

	return ratio < 3
}

export async function extractLogoColor (imageSrc: string): Promise<string | null> {
	const imageElement = await new Promise<HTMLImageElement>((resolve, reject) => {
		const image = new Image()
		image.crossOrigin = 'anonymous'
		image.onload = () => resolve(image)
		image.onerror = () => reject(new Error('Failed to load logo image'))
		image.src = imageSrc
	})

	const canvas = document.createElement('canvas')
	const context = canvas.getContext('2d', { willReadFrequently: true })
	if (!context) {
		return null
	}

	const sampleSize = 40
	canvas.width = sampleSize
	canvas.height = sampleSize
	context.drawImage(imageElement, 0, 0, sampleSize, sampleSize)
	const imageData = context.getImageData(0, 0, sampleSize, sampleSize).data
	const buckets = new Map<string, number>()

	for (let index = 0; index < imageData.length; index += 4) {
		const red = imageData[index]
		const green = imageData[index + 1]
		const blue = imageData[index + 2]
		const alpha = imageData[index + 3]
		if (
			red === undefined ||
			green === undefined ||
			blue === undefined ||
			alpha === undefined
		) {
			continue
		}

		if (isTransparentPixel(alpha)) {
			continue
		}

		const color: RgbColor = { red, green, blue }
		if (isWhiteishPixel(color)) {
			continue
		}

		const bucketKey = buildBucketKey(color)
		const currentCount = buckets.get(bucketKey) ?? 0
		buckets.set(bucketKey, currentCount + 1)
	}

	if (buckets.size === 0) {
		return null
	}

	let bestColor: RgbColor | null = null
	let bestScore = -1

	for (const [bucketKey, count] of buckets) {
		const color = parseBucketKey(bucketKey)
		const { saturation, lightness } = rgbToHsl(color)
		if (saturation < 0.2 || lightness > 0.65) {
			continue
		}

		const score = scoreColorCandidate(count, saturation, lightness)
		if (score > bestScore) {
			bestScore = score
			bestColor = color
		}
	}

	if (bestColor) {
		return rgbToHex(bestColor)
	}

	let fallbackColor: RgbColor | null = null
	let fallbackScore = -1
	for (const [bucketKey, count] of buckets) {
		const color = parseBucketKey(bucketKey)
		const { saturation, lightness } = rgbToHsl(color)
		const score = scoreColorCandidate(count, saturation, lightness)
		if (score > fallbackScore) {
			fallbackScore = score
			fallbackColor = color
		}
	}

	return fallbackColor ? rgbToHex(fallbackColor) : null
}

export function getLuminance (color: string): number | null {
	const rgb = hexToRgb(color)
	return rgb ? getRelativeLuminance(rgb) : null
}

export interface ScanWarning {
	id: 'low-contrast' | 'light-on-dark' | 'transparent'
	severity: 'warn' | 'info'
	text: string
}

interface ScanWarningInput {
	/** Every colour the dots use: the foreground, plus the gradient's end. */
	dotColors: string[]
	backgroundColor: string
	isTransparent: boolean
}

/**
 * What might stop the code scanning. Uses the dot colour with the worst
 * contrast, so a gradient is only as good as its lightest stop.
 */
export function getScanWarnings ({
	dotColors,
	backgroundColor,
	isTransparent,
}: ScanWarningInput): ScanWarning[] {
	if (isTransparent) {
		return [
			{
				id: 'transparent',
				severity: 'info',
				text: 'Transparent background: contrast depends on where the code is placed. Keep it on a plain, light surface.',
			},
		]
	}

	const warnings: ScanWarning[] = []
	const ratios = dotColors
		.map((color) => getContrastRatio(color, backgroundColor))
		.filter((ratio): ratio is number => ratio !== null)
	const worstRatio = ratios.length > 0 ? Math.min(...ratios) : null
	if (worstRatio !== null && worstRatio < 3) {
		warnings.push({
			id: 'low-contrast',
			severity: 'warn',
			text: `Low contrast (${worstRatio.toFixed(2)}:1). Aim for at least 3:1 for reliable scanning.`,
		})
	}

	const backgroundLuminance = getLuminance(backgroundColor)
	const isLightOnDark =
		backgroundLuminance !== null &&
		dotColors.some((color) => {
			const luminance = getLuminance(color)
			return luminance !== null && luminance > backgroundLuminance
		})
	if (isLightOnDark) {
		warnings.push({
			id: 'light-on-dark',
			severity: 'warn',
			text: 'Light dots on a dark background: many scanner apps cannot read inverted codes. Use dark dots on a light background.',
		})
	}

	return warnings
}
