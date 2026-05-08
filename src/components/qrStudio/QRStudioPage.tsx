'use client'

import React from 'react'
import { Card } from 'primereact/card'
import { Divider } from 'primereact/divider'
import { Panel } from 'primereact/panel'
import AppShell from '@/components/appShell/AppShell'
import { DEFAULT_QR_SETTINGS } from '@/constants/qrDefaults'
import { useLogoColor } from '@/hooks/useLogoColor'
import { useQRCodeStyling } from '@/hooks/useQRCodeStyling'
import type { QRSettings } from '@/types/qrTypes'
import { isObjectUrl, revokeObjectUrl } from '@/utils/fileUtils'
import { isValidHttpUrl } from '@/utils/urlUtils'
import DownloadControls from './DownloadControls'
import QRFormPanel from './QRFormPanel'
import QRPreviewPanel from './QRPreviewPanel'

interface QRStudioState {
	settings: QRSettings
	previewUrl: string
}

type QRStudioAction =
	| {
			type: 'update'
			payload: Partial<QRSettings>
	  }
	| {
			type: 'resetColors'
	  }

function qrStudioReducer (
	state: QRStudioState,
	action: QRStudioAction,
): QRStudioState {
	if (action.type === 'resetColors') {
		return {
			...state,
			settings: {
				...state.settings,
				foregroundColor: DEFAULT_QR_SETTINGS.foregroundColor,
				backgroundColor: DEFAULT_QR_SETTINGS.backgroundColor,
			},
		}
	}

	const nextSettings = {
		...state.settings,
		...action.payload,
	}

	return {
		settings: nextSettings,
		previewUrl: isValidHttpUrl(nextSettings.url)
			? nextSettings.url
			: state.previewUrl,
	}
}

function getDownloadFileName (urlValue: string): string {
	try {
		const parsed = new URL(urlValue)
		const normalizedHost = parsed.hostname.replace(/^www\./, '')
		const hostLabel = normalizedHost.split('.')[0]
		if (!hostLabel) {
			return 'qr-code.png'
		}

		return `${hostLabel}-qr.png`
	} catch {
		return 'qr-code.png'
	}
}

export default function QRStudioPage () {
	const [state, dispatch] = React.useReducer(qrStudioReducer, {
		settings: DEFAULT_QR_SETTINGS,
		previewUrl: DEFAULT_QR_SETTINGS.url,
	})
	const { settings, previewUrl } = state
	const objectUrlRef = React.useRef<string | null>(null)

	React.useEffect(() => {
		const currentLogoSrc = settings.logoSrc
		const previousObjectUrl = objectUrlRef.current

		if (
			previousObjectUrl &&
			previousObjectUrl !== currentLogoSrc &&
			isObjectUrl(previousObjectUrl)
		) {
			revokeObjectUrl(previousObjectUrl)
		}

		objectUrlRef.current = isObjectUrl(currentLogoSrc) ? currentLogoSrc : null
	}, [settings.logoSrc])

	React.useEffect(() => {
		return () => {
			if (objectUrlRef.current && isObjectUrl(objectUrlRef.current)) {
				revokeObjectUrl(objectUrlRef.current)
			}
		}
	}, [])

	const { detectedColor } = useLogoColor({
		isEnabled: settings.autoMatchLogoColor,
		useLogo: settings.useLogo,
		logoSrc: settings.logoSrc,
	})

	const previewSettings = React.useMemo(
		() => ({
			...settings,
			foregroundColor:
				settings.autoMatchLogoColor && detectedColor
					? detectedColor
					: settings.foregroundColor,
			url: isValidHttpUrl(settings.url) ? settings.url : previewUrl,
		}),
		[detectedColor, previewUrl, settings],
	)

	const { containerRef, downloadPng } = useQRCodeStyling(previewSettings)

	const handleUpdateState = (nextValue: Partial<QRSettings>) => {
		dispatch({
			type: 'update',
			payload: nextValue,
		})
	}

	const handleReset = () => {
		dispatch({ type: 'resetColors' })
	}

	const isDownloadDisabled = !isValidHttpUrl(settings.url)

	const handleDownloadPng = () => {
		const fileName = getDownloadFileName(settings.url)
		downloadPng(fileName)
	}

	return (
		<AppShell
			title='Xyian QR Studio'
			subtitle='Liquid-glass dark workspace for branded Xyian QR assets.'
		>
			<Card className='studio-page__intro'>
				<p>Generate clean, scannable QR assets for xyian.com workflows.</p>
			</Card>
			<div className='studio-page__grid'>
				<Card className='studio-page__settings'>
					<Panel header='Settings'>
						<QRFormPanel
							settings={settings}
							detectedLogoColor={detectedColor}
							onChange={handleUpdateState}
							onReset={handleReset}
						/>
					</Panel>
				</Card>
				<Card className='preview-panel'>
					<Panel header='Live Preview'>
						<div className='preview-panel__header'>
							<p>Preview before downloading.</p>
						</div>
						<QRPreviewPanel containerRef={containerRef} />
						<div className='qr-panel__section'>
							<DownloadControls
								onDownloadPng={handleDownloadPng}
								isDownloadDisabled={isDownloadDisabled}
							/>
						</div>
						<Divider />
						<p className='preview-panel__footer-note'>
							Test every QR code before production use.
						</p>
					</Panel>
				</Card>
			</div>
		</AppShell>
	)
}
