const HTTP_SCHEME = /^https?:\/\//i

/**
 * True for an absolute http(s) URL with a host. Parsed with `new URL()`, so
 * upper-case schemes pass and `https://` on its own does not.
 */
export function isValidHttpUrl (value: string): boolean {
	const normalizedValue = value.trim()
	if (!HTTP_SCHEME.test(normalizedValue)) {
		return false
	}

	try {
		const parsed = new URL(normalizedValue)
		return (
			(parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
			parsed.hostname !== ''
		)
	} catch {
		return false
	}
}

export function addHttpsPrefix (value: string): string {
	const normalizedValue = value.trim()
	if (!normalizedValue || HTTP_SCHEME.test(normalizedValue)) {
		return normalizedValue
	}

	return `https://${normalizedValue}`
}
