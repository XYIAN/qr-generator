import { readFile } from 'node:fs/promises'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'

/** Reads a PNG file and returns the text of the QR code in it, or null. */
export async function decodeQrPng (path: string): Promise<string | null> {
	const png = PNG.sync.read(await readFile(path))
	const result = jsQR(new Uint8ClampedArray(png.data), png.width, png.height)
	return result?.data ?? null
}
