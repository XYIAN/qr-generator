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

/**
 * Below this many pixels per module, whole-pixel modules would waste too much
 * of the image (or round down to nothing), so modules are drawn at their
 * exact fractional size instead.
 */
export const MIN_WHOLE_PIXEL_MODULE = 2

/**
 * Whether qr-code-styling should round each module down to whole pixels.
 * Whole pixels give crisp edges; the leftover pixels widen the quiet zone a
 * little, so it is never narrower than asked. Tiny modules are kept
 * fractional: rounded down they could become 0 px and leave a blank image.
 */
export function shouldRoundModules (
	size: number,
	marginPixels: number,
	moduleCount: number,
): boolean {
	if (moduleCount <= 0) {
		return true
	}

	return Math.floor((size - 2 * marginPixels) / moduleCount) >= MIN_WHOLE_PIXEL_MODULE
}

export function isQuietZoneTooSmall (modules: number): boolean {
	return modules < RECOMMENDED_QUIET_ZONE
}

/**
 * The smallest image, in pixels, that gives every module of the code and its
 * quiet zone at least `pixelsPerModule` pixels.
 */
export function getMinimumSize (
	moduleCount: number,
	quietZone: number,
	pixelsPerModule = MIN_WHOLE_PIXEL_MODULE,
): number {
	return Math.ceil((moduleCount + 2 * Math.max(0, quietZone)) * pixelsPerModule)
}
