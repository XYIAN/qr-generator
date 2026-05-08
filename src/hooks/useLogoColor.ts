import React from 'react'
import { extractLogoColor } from '@/utils/colorUtils'

interface UseLogoColorParams {
	isEnabled: boolean
	useLogo: boolean
	logoSrc: string | null
}

interface UseLogoColorResult {
	detectedColor: string | null
}

export function useLogoColor ({
	isEnabled,
	useLogo,
	logoSrc,
}: UseLogoColorParams): UseLogoColorResult {
	const [rawDetectedColor, setRawDetectedColor] = React.useState<string | null>(
		null,
	)

	React.useEffect(() => {
		let isActive = true

		if (!isEnabled || !useLogo || !logoSrc) {
			return () => {
				isActive = false
			}
		}

		void extractLogoColor(logoSrc)
			.then((nextColor) => {
				if (isActive) {
					setRawDetectedColor(nextColor)
				}
			})
			.catch(() => {
				if (isActive) {
					setRawDetectedColor(null)
				}
			})

		return () => {
			isActive = false
		}
	}, [isEnabled, logoSrc, useLogo])

	const detectedColor =
		isEnabled && useLogo && logoSrc ? rawDetectedColor : null

	return { detectedColor }
}
