export function isValidHttpUrl (value: string): boolean {
	const normalizedValue = value.trim()
	if (!normalizedValue) {
		return false
	}

	return (
		normalizedValue.startsWith('http://') ||
		normalizedValue.startsWith('https://')
	)
}

export function addHttpsPrefix (value: string): string {
	const normalizedValue = value.trim()
	if (
		!normalizedValue ||
		normalizedValue.startsWith('http://') ||
		normalizedValue.startsWith('https://')
	) {
		return normalizedValue
	}

	return `https://${normalizedValue}`
}
