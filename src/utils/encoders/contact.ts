import { isEmailAddress } from './email'
import { normalizePhoneNumber } from './phone'
import { fail, ok, type EncodeResult } from './types'

export interface ContactFields {
	firstName: string
	lastName: string
	organization: string
	title: string
	phone: string
	email: string
	website: string
}

/** Escapes a vCard 3.0 text value: backslash, comma, semicolon and newlines. */
export function escapeVCardValue (value: string): string {
	return value
		.trim()
		.replace(/\\/g, '\\\\')
		.replace(/([,;])/g, '\\$1')
		.replace(/\r\n|\r|\n/g, '\\n')
}

/** A vCard 3.0 contact card with the fields most phones import. */
export function encodeContact (fields: ContactFields): EncodeResult {
	const first = fields.firstName.trim()
	const last = fields.lastName.trim()
	const organization = fields.organization.trim()
	if (!first && !last && !organization) {
		return fail('Enter a name or an organisation.')
	}

	const phone = fields.phone.trim()
	const normalizedPhone = phone ? normalizePhoneNumber(phone) : null
	if (phone && !normalizedPhone) {
		return fail(`${phone} is not a phone number.`)
	}

	const email = fields.email.trim()
	if (email && !isEmailAddress(email)) {
		return fail(`${email} is not an email address.`)
	}

	const fullName = [first, last].filter(Boolean).join(' ') || organization
	const lines = [
		'BEGIN:VCARD',
		'VERSION:3.0',
		`N:${escapeVCardValue(last)};${escapeVCardValue(first)};;;`,
		`FN:${escapeVCardValue(fullName)}`,
		organization && `ORG:${escapeVCardValue(organization)}`,
		fields.title.trim() && `TITLE:${escapeVCardValue(fields.title)}`,
		normalizedPhone && `TEL;TYPE=CELL:${normalizedPhone}`,
		email && `EMAIL:${escapeVCardValue(email)}`,
		fields.website.trim() && `URL:${escapeVCardValue(fields.website)}`,
		'END:VCARD',
	].filter(Boolean)

	return ok(lines.join('\r\n'))
}
