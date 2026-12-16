import { readFile } from 'node:fs/promises'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'

/** Reads a PNG file and returns the text of the QR code in it, or null. */
export async function decodeQrPng (path: string): Promise<string | null> {
	const png = PNG.sync.read(await readFile(path))
	const result = jsQR(new Uint8ClampedArray(png.data), png.width, png.height)
	return result?.data ?? null
}

/** Reads a PNG file and returns its width and the share of dark pixels (0 to 1). */
export async function measurePng (path: string): Promise<{ width: number, darkRatio: number }> {
	const png = PNG.sync.read(await readFile(path))
	let dark = 0
	for (let index = 0; index < png.data.length; index += 4) {
		const luma = (png.data[index] + png.data[index + 1] + png.data[index + 2]) / 3
		if (luma < 128) {
			dark += 1
		}
	}

	return { width: png.width, darkRatio: dark / (png.width * png.height) }
}
