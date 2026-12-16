import { describe, expect, it } from 'vitest'
import { DEFAULT_QR_SETTINGS } from '@/constants/qrDefaults'
import { encodeContent } from '.'
import { encodeContact, escapeVCardValue } from './contact'
import { encodeEmail, isEmailAddress } from './email'
import { encodePhone, encodeSms, normalizePhoneNumber } from './phone'
import { encodeText } from './text'
import { encodeUrl } from './url'
import { encodeWifi, escapeWifiValue } from './wifi'

const emptyContact = DEFAULT_QR_SETTINGS.content.contact

describe('encodeUrl', () => {
	it('trims a valid URL and keeps it as typed', () => {
		expect(encodeUrl('  HTTPS://Example.com/Menu  ')).toEqual({
			ok: true,
			data: 'HTTPS://Example.com/Menu',
		})
	})

	it('explains what is wrong', () => {
		expect(encodeUrl('  ')).toEqual({ ok: false, error: 'Enter a web address.' })
		expect(encodeUrl('example.com').ok).toBe(false)
		expect(encodeUrl('https://').ok).toBe(false)
	})
})

describe('encodeText', () => {
	it('keeps text exactly, including inner whitespace', () => {
		expect(encodeText(' line one\nline two ')).toEqual({
			ok: true,
			data: ' line one\nline two ',
		})
	})

	it('rejects blank text', () => {
		expect(encodeText(' \n ').ok).toBe(false)
	})
})

describe('encodeWifi', () => {
	it('builds the WIFI: string', () => {
		expect(
			encodeWifi({ ssid: 'Cafe', password: 'hunter22', security: 'WPA', hidden: false }),
		).toEqual({ ok: true, data: 'WIFI:T:WPA;S:Cafe;P:hunter22;;' })
	})

	it('escapes backslash, semicolon, comma, colon and double quote', () => {
		expect(escapeWifiValue('a\\b;c,d:e"f')).toBe('a\\\\b\\;c\\,d\\:e\\"f')
		expect(
			encodeWifi({ ssid: 'My;Net', password: 'p:"w', security: 'WPA', hidden: false }),
		).toEqual({ ok: true, data: 'WIFI:T:WPA;S:My\\;Net;P:p\\:\\"w;;' })
	})

	it('leaves out the password for an open network and marks hidden ones', () => {
		expect(
			encodeWifi({ ssid: 'Guest', password: 'ignored', security: 'nopass', hidden: true }),
		).toEqual({ ok: true, data: 'WIFI:T:nopass;S:Guest;H:true;;' })
	})

	it('supports WEP', () => {
		expect(
			encodeWifi({ ssid: 'Old', password: 'abc', security: 'WEP', hidden: false }),
		).toEqual({ ok: true, data: 'WIFI:T:WEP;S:Old;P:abc;;' })
	})

	it('needs a network name, and a password unless the network is open', () => {
		expect(encodeWifi({ ssid: '', password: 'x', security: 'WPA', hidden: false }).ok).toBe(false)
		expect(encodeWifi({ ssid: 'Net', password: '', security: 'WPA', hidden: false }).ok).toBe(false)
	})

	it('keeps leading and trailing spaces, which are part of the SSID', () => {
		expect(
			encodeWifi({ ssid: ' Net ', password: 'x', security: 'WPA', hidden: false }),
		).toEqual({ ok: true, data: 'WIFI:T:WPA;S: Net ;P:x;;' })
	})
})

describe('encodeEmail', () => {
	it('builds a mailto: link with an encoded subject and body', () => {
		expect(
			encodeEmail({ to: ' hi@example.com ', subject: 'Hello & welcome', body: 'Line 1\nLine 2' }),
		).toEqual({
			ok: true,
			data: 'mailto:hi@example.com?subject=Hello%20%26%20welcome&body=Line%201%0D%0ALine%202',
		})
	})

	it('percent-encodes the address so ? # & % cannot start a query', () => {
		const result = encodeEmail({ to: 'a?b#c&d%e@example.com', subject: 'Hi', body: '' })
		expect(result).toEqual({
			ok: true,
			data: 'mailto:a%3Fb%23c%26d%25e@example.com?subject=Hi',
		})
	})

	it('leaves out empty parts', () => {
		expect(encodeEmail({ to: 'hi@example.com', subject: '', body: '' })).toEqual({
			ok: true,
			data: 'mailto:hi@example.com',
		})
		expect(encodeEmail({ to: 'hi@example.com', subject: '', body: 'x' })).toEqual({
			ok: true,
			data: 'mailto:hi@example.com?body=x',
		})
	})

	it('rejects a missing or malformed address', () => {
		expect(encodeEmail({ to: '', subject: '', body: '' }).ok).toBe(false)
		expect(encodeEmail({ to: 'not-an-address', subject: '', body: '' })).toEqual({
			ok: false,
			error: 'not-an-address is not an email address.',
		})
	})

	it('checks addresses loosely', () => {
		expect(isEmailAddress('a.b+c@sub.example.co.uk')).toBe(true)
		expect(isEmailAddress('a@b')).toBe(false)
		expect(isEmailAddress('a b@example.com')).toBe(false)
	})
})

describe('phone numbers', () => {
	it('normalises punctuation and keeps a leading +', () => {
		expect(normalizePhoneNumber('+1 (555) 010-0000')).toBe('+15550100000')
		expect(normalizePhoneNumber('020 7946 0000')).toBe('02079460000')
		expect(normalizePhoneNumber('555.0100')).toBe('5550100')
	})

	it('rejects letters, too few or too many digits', () => {
		expect(normalizePhoneNumber('call me')).toBeNull()
		expect(normalizePhoneNumber('12')).toBeNull()
		expect(normalizePhoneNumber('1'.repeat(21))).toBeNull()
		expect(normalizePhoneNumber('1+2')).toBeNull()
	})

	it('builds tel: links', () => {
		expect(encodePhone('+44 20 7946 0000')).toEqual({ ok: true, data: 'tel:+442079460000' })
		expect(encodePhone('').ok).toBe(false)
		expect(encodePhone('abc')).toEqual({ ok: false, error: 'abc is not a phone number.' })
	})

	it('builds SMSTO: messages, with or without text', () => {
		expect(encodeSms({ number: '555 0100', message: 'Table 4: ready?' })).toEqual({
			ok: true,
			data: 'SMSTO:5550100:Table 4: ready?',
		})
		expect(encodeSms({ number: '5550100', message: '' })).toEqual({
			ok: true,
			data: 'SMSTO:5550100:',
		})
		expect(encodeSms({ number: '', message: 'hi' }).ok).toBe(false)
	})
})

describe('encodeContact', () => {
	it('builds a vCard 3.0 with CRLF line endings', () => {
		const result = encodeContact({
			firstName: 'Ada',
			lastName: 'Lovelace',
			organization: 'Analytical Engines',
			title: 'Programmer',
			phone: '+44 20 7946 0000',
			email: 'ada@example.com',
			website: 'https://example.com',
		})
		expect(result).toEqual({
			ok: true,
			data: [
				'BEGIN:VCARD',
				'VERSION:3.0',
				'N:Lovelace;Ada;;;',
				'FN:Ada Lovelace',
				'ORG:Analytical Engines',
				'TITLE:Programmer',
				'TEL;TYPE=CELL:+442079460000',
				'EMAIL:ada@example.com',
				'URL:https://example.com',
				'END:VCARD',
			].join('\r\n'),
		})
	})

	it('leaves out empty fields and uses the organisation as the name', () => {
		const result = encodeContact({ ...emptyContact, organization: 'Corner Bakery' })
		expect(result).toEqual({
			ok: true,
			data: 'BEGIN:VCARD\r\nVERSION:3.0\r\nN:;;;;\r\nFN:Corner Bakery\r\nORG:Corner Bakery\r\nEND:VCARD',
		})
	})

	it('escapes commas, semicolons, backslashes and newlines', () => {
		expect(escapeVCardValue('a,b;c\\d\ne')).toBe('a\\,b\\;c\\\\d\\ne')
		const result = encodeContact({ ...emptyContact, firstName: 'Jo; Jr.', title: 'A, B' })
		expect(result.ok && result.data).toContain('N:;Jo\\; Jr.;;;')
		expect(result.ok && result.data).toContain('TITLE:A\\, B')
	})

	it('needs a name or organisation and checks phone and email', () => {
		expect(encodeContact(emptyContact)).toEqual({
			ok: false,
			error: 'Enter a name or an organisation.',
		})
		expect(encodeContact({ ...emptyContact, firstName: 'A', phone: 'abc' }).ok).toBe(false)
		expect(encodeContact({ ...emptyContact, firstName: 'A', email: 'x' }).ok).toBe(false)
	})
})

describe('encodeContent', () => {
	const content = DEFAULT_QR_SETTINGS.content

	it('uses the encoder for the chosen type', () => {
		expect(encodeContent(content)).toEqual({ ok: true, data: 'https://example.com' })
		expect(encodeContent({ ...content, type: 'text', text: 'hi' })).toEqual({
			ok: true,
			data: 'hi',
		})
		expect(encodeContent({ ...content, type: 'phone', phone: '5550100' })).toEqual({
			ok: true,
			data: 'tel:5550100',
		})
		expect(encodeContent({ ...content, type: 'wifi' }).ok).toBe(false)
	})
})

describe('encodeContact: URL', () => {
	it('keeps commas and semicolons in the URL, which is a uri value', () => {
		const result = encodeContact({
			...emptyContact,
			firstName: 'Ada',
			website: 'https://example.com/?q=1,2;x\n',
		})
		expect(result.ok && result.data).toContain('\r\nURL:https://example.com/?q=1,2;x\r\nEND:VCARD')
	})
})
