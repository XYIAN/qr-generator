/** Scanners expect a quiet zone of at least four modules. */
export const RECOMMENDED_QUIET_ZONE = 4
export const MAX_QUIET_ZONE = 10

/**
 * qr-code-styling takes the margin in pixels. Converts a quiet zone in
 * modules to pixels for an image of `size` pixels whose code has
 * `moduleCount` modules: size = (moduleCount + 2 * modules) * moduleSize.
 */
export function quietZoneToPixels (
	modules: number,
	size: number,
	moduleCount: number,
): number {
	if (modules <= 0 || size <= 0 || moduleCount <= 0) {
		return 0
	}

	return Math.round((modules * size) / (moduleCount + 2 * modules))
}

export function isQuietZoneTooSmall (modules: number): boolean {
	return modules < RECOMMENDED_QUIET_ZONE
}
