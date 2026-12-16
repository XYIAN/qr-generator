import qrcode from 'qrcode-generator'
import type { ErrorCorrectionLevel } from 'qr-code-styling'

type QrMode = 'Numeric' | 'Alphanumeric' | 'Byte'

/**
 * qr-code-styling feeds each character to the encoder as `charCode & 0xff`,
 * which corrupts anything outside Latin-1. Passing the UTF-8 bytes as a
 * one-byte-per-character string makes accents, non-Latin scripts and emoji
 * encode correctly; scanners read byte mode as UTF-8.
 */
export function toQrByteString (text: string): string {
	let result = ''
	for (const byte of new TextEncoder().encode(text)) {
		result += String.fromCharCode(byte)
	}

	return result
}

/** The same mode choice qr-code-styling makes, so sizes match what it draws. */
export function detectQrMode (data: string): QrMode {
	if (/^[0-9]*$/.test(data)) {
		return 'Numeric'
	}

	if (/^[0-9A-Z $%*+\-./:]*$/.test(data)) {
		return 'Alphanumeric'
	}

	return 'Byte'
}

/**
 * Number of modules along one edge of the code for `data` (already a byte
 * string), or null when the data does not fit in a version 40 code.
 */
export function getModuleCount (
	data: string,
	errorCorrectionLevel: ErrorCorrectionLevel,
): number | null {
	try {
		const qr = qrcode(0, errorCorrectionLevel)
		qr.addData(data, detectQrMode(data))
		qr.make()
		return qr.getModuleCount()
	} catch {
		return null
	}
}

/** The most modules any of these values needs (text, not yet byte-encoded). */
export function getLargestModuleCount (
	values: string[],
	errorCorrectionLevel: ErrorCorrectionLevel,
): number | null {
	let largest: number | null = null
	for (const value of values) {
		const count = getModuleCount(toQrByteString(value), errorCorrectionLevel)
		if (count !== null && (largest === null || count > largest)) {
			largest = count
		}
	}

	return largest
}
