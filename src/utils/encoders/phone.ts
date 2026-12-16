import { fail, ok, type EncodeResult } from './types'

export interface SmsFields {
	number: string
	message: string
}

/**
 * Keeps a leading + and the digits; drops spaces, dashes, dots and brackets.
 * Returns null when the result is not a plausible phone number.
 */
export function normalizePhoneNumber (value: string): string | null {
	const trimmed = value.trim()
	if (!/^\+?[\d\s().-]+$/.test(trimmed)) {
		return null
	}

	const digits = trimmed.replace(/\D/g, '')
	if (digits.length < 3 || digits.length > 20) {
		return null
	}

	return `${trimmed.startsWith('+') ? '+' : ''}${digits}`
}

export function encodePhone (number: string): EncodeResult {
	if (!number.trim()) {
		return fail('Enter a phone number.')
	}

	const normalized = normalizePhoneNumber(number)
	return normalized ? ok(`tel:${normalized}`) : fail(`${number.trim()} is not a phone number.`)
}

/** `SMSTO:number:message`, the form scanner apps on iOS and Android read. */
export function encodeSms ({ number, message }: SmsFields): EncodeResult {
	if (!number.trim()) {
		return fail('Enter a phone number.')
	}

	const normalized = normalizePhoneNumber(number)
	if (!normalized) {
		return fail(`${number.trim()} is not a phone number.`)
	}

	return ok(`SMSTO:${normalized}:${message}`)
}
