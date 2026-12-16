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

export function encodeEmail ({ to, subject, body }: EmailFields): EncodeResult {
	const address = to.trim()
	if (!address) {
		return fail('Enter an email address.')
	}

	if (!isEmailAddress(address)) {
		return fail(`${address} is not an email address.`)
	}

	const query = [
		subject && `subject=${encodeURIComponent(subject)}`,
		body && `body=${encodeURIComponent(body)}`,
	].filter(Boolean)

	return ok(`mailto:${address}${query.length > 0 ? `?${query.join('&')}` : ''}`)
}
