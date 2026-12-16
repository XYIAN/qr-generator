import { fail, ok, type EncodeResult } from './types'

export interface EmailFields {
	to: string
	subject: string
	body: string
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isEmailAddress (value: string): boolean {
	return EMAIL_PATTERN.test(value.trim())
}

/**
 * RFC 6068: the address is percent-encoded except for `@`, so `?`, `#`, `&`
 * or `%` in it cannot start a query or fragment.
 */
export function encodeMailtoAddress (address: string): string {
	return encodeURIComponent(address).replace(/%40/g, '@')
}

/** RFC 6068: line breaks in a header or body are sent as CRLF (%0D%0A). */
export function encodeMailtoValue (value: string): string {
	return encodeURIComponent(value.replace(/\r\n|\r|\n/g, '\r\n'))
}

export function encodeEmail ({ to, subject, body }: EmailFields): EncodeResult {
	const address = to.trim()
	if (!address) {
		return fail('Enter an email address.')
	}

	if (!isEmailAddress(address)) {
		return fail(`${address} is not an email address.`)
	}

	const query = [
		subject && `subject=${encodeMailtoValue(subject)}`,
		body && `body=${encodeMailtoValue(body)}`,
	].filter(Boolean)

	return ok(`mailto:${encodeMailtoAddress(address)}${query.length > 0 ? `?${query.join('&')}` : ''}`)
}
