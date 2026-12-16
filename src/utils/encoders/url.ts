import { isValidHttpUrl } from '@/utils/urlUtils'
import { fail, ok, type EncodeResult } from './types'

export function encodeUrl (url: string): EncodeResult {
	const value = url.trim()
	if (!value) {
		return fail('Enter a web address.')
	}

	if (!isValidHttpUrl(value)) {
		return fail('Enter a full web address starting with http:// or https://')
	}

	return ok(value)
}
