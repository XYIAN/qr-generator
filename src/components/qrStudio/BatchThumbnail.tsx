import React from 'react'
import { buildQrOptions } from '@/qr/buildQrOptions'
import { renderQr } from '@/qr/renderQr'
import type { QRSettings } from '@/types/qrTypes'

interface BatchThumbnailProps {
	data: string
	settings: QRSettings
	foregroundColor?: string
}

/** A small PNG of one batch row, drawn with the current style. */
export default function BatchThumbnail ({ data, settings, foregroundColor }: BatchThumbnailProps) {
	const [src, setSrc] = React.useState<string | null>(null)

	React.useEffect(() => {
		let objectUrl: string | null = null
		let isActive = true
		void renderQr(buildQrOptions({ settings, data, size: 96, foregroundColor }), 'png')
			.then((blob) => {
				if (isActive) {
					objectUrl = URL.createObjectURL(blob)
					setSrc(objectUrl)
				}
			})
			.catch(() => undefined)

		return () => {
			isActive = false
			if (objectUrl) {
				URL.revokeObjectURL(objectUrl)
			}
		}
	}, [data, foregroundColor, settings])

	if (!src) {
		return <span className='batch-panel__thumb batch-panel__thumb--empty' />
	}

	// eslint-disable-next-line @next/next/no-img-element -- a local blob: URL
	return <img className='batch-panel__thumb' src={src} alt={`QR code for ${data}`} />
}
