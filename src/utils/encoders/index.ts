import type { ContentSettings } from '@/types/qrTypes'
import { encodeContact } from './contact'
import { encodeEmail } from './email'
import { encodePhone, encodeSms } from './phone'
import { encodeText } from './text'
import type { EncodeResult } from './types'
import { encodeUrl } from './url'
import { encodeWifi } from './wifi'

export type { EncodeResult } from './types'

/** Turns the form for the chosen content type into the string to encode. */
export function encodeContent (content: ContentSettings): EncodeResult {
	switch (content.type) {
		case 'text':
			return encodeText(content.text)
		case 'wifi':
			return encodeWifi(content.wifi)
		case 'email':
			return encodeEmail(content.email)
		case 'phone':
			return encodePhone(content.phone)
		case 'sms':
			return encodeSms(content.sms)
		case 'contact':
			return encodeContact(content.contact)
		case 'url':
		default:
			return encodeUrl(content.url)
	}
}
