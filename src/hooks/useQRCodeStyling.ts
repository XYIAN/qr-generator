import React from 'react'
import QRCodeStyling from 'qr-code-styling'
import type { QRSettings } from '@/types/qrTypes'

interface UseQRCodeStylingResult {
	containerRef: React.RefObject<HTMLDivElement | null>
	downloadPng: (fileName: string) => void
}

export function useQRCodeStyling (settings: QRSettings): UseQRCodeStylingResult {
	const containerRef = React.useRef<HTMLDivElement | null>(null)
	const qrRef = React.useRef<QRCodeStyling | null>(null)
	const {
		width,
		height,
		margin,
		url,
		foregroundColor,
		backgroundColor,
		useLogo,
		logoSrc,
	} = settings
	const image = useLogo && logoSrc ? logoSrc : undefined
	const errorCorrectionLevel = useLogo ? 'H' : 'Q'

	React.useEffect(() => {
		if (!containerRef.current || qrRef.current) {
			return
		}

		qrRef.current = new QRCodeStyling({
			width,
			height,
			margin,
			type: 'canvas',
			data: url,
			dotsOptions: {
				color: foregroundColor,
			},
			backgroundOptions: {
				color: backgroundColor,
			},
			image,
			imageOptions: {
				crossOrigin: 'anonymous',
				margin: 6,
			},
			qrOptions: {
				errorCorrectionLevel,
			},
		})

		containerRef.current.innerHTML = ''
		qrRef.current.append(containerRef.current)
	}, [
		backgroundColor,
		errorCorrectionLevel,
		foregroundColor,
		height,
		image,
		margin,
		url,
		width,
	])

	React.useEffect(() => {
		if (!qrRef.current) {
			return
		}

		qrRef.current.update({
			width,
			height,
			margin,
			data: url,
			dotsOptions: {
				color: foregroundColor,
			},
			backgroundOptions: {
				color: backgroundColor,
			},
			image,
			qrOptions: {
				errorCorrectionLevel,
			},
		})
	}, [
		backgroundColor,
		errorCorrectionLevel,
		foregroundColor,
		height,
		image,
		margin,
		url,
		width,
	])

	const downloadPng = React.useCallback((fileName: string) => {
		if (!qrRef.current) {
			return
		}

		const normalizedName = fileName.endsWith('.png')
			? fileName.slice(0, -4)
			: fileName
		const safeName = normalizedName.trim() || 'qr-code'

		qrRef.current.download({
			name: safeName,
			extension: 'png',
		})
	}, [])

	return {
		containerRef,
		downloadPng,
	}
}
