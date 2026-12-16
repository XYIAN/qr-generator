import type { ErrorCorrectionLevel } from 'qr-code-styling'
import { getModuleCount, toQrByteString } from './qrMatrix'

/** Bytes that fit in the largest code (version 40) at each level. */
export const MAX_BYTES: Record<ErrorCorrectionLevel, number> = {
	L: 2953,
	M: 2331,
	Q: 1663,
	H: 1273,
}

/** Codes denser than version 10 (57 modules) need printing larger to scan. */
export const DENSE_MODULE_COUNT = 57

export interface CapacityReport {
	bytes: number
	maxBytes: number
	/** null when the data does not fit at all. */
	moduleCount: number | null
	version: number | null
	status: 'ok' | 'dense' | 'too-long'
}

export function getCapacityReport (
	data: string,
	errorCorrectionLevel: ErrorCorrectionLevel,
): CapacityReport {
	const encoded = toQrByteString(data)
	const moduleCount = getModuleCount(encoded, errorCorrectionLevel)
	const version = moduleCount === null ? null : (moduleCount - 17) / 4
	let status: CapacityReport['status'] = 'ok'
	if (moduleCount === null) {
		status = 'too-long'
	} else if (moduleCount > DENSE_MODULE_COUNT) {
		status = 'dense'
	}

	return {
		bytes: encoded.length,
		maxBytes: MAX_BYTES[errorCorrectionLevel],
		moduleCount,
		version,
		status,
	}
}

export function fitsInQrCode (
	data: string,
	errorCorrectionLevel: ErrorCorrectionLevel,
): boolean {
	return getModuleCount(toQrByteString(data), errorCorrectionLevel) !== null
}
