import { fail, ok, type EncodeResult } from './types'

export function encodeText (text: string): EncodeResult {
	return text.trim() ? ok(text) : fail('Enter some text.')
}
