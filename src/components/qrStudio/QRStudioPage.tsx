'use client'

import React from 'react'
import { Card } from 'primereact/card'
import { Divider } from 'primereact/divider'
import { Panel } from 'primereact/panel'
import AppShell from '@/components/appShell/AppShell'
import { BRAND } from '@/constants/brand'
import { useLogoColor } from '@/hooks/useLogoColor'
import { useQrPreview } from '@/hooks/useQRCodeStyling'
import { buildQrOptions } from '@/qr/buildQrOptions'
import { renderQr } from '@/qr/renderQr'
import {
	createInitialState,
	getEncodedData,
	studioReducer,
} from '@/state/studioReducer'
import type { ContentSettings, StyleSettings } from '@/types/qrTypes'
import {
	downloadBlob,
	getDownloadFileName,
	isObjectUrl,
	revokeObjectUrl,
} from '@/utils/fileUtils'
import DownloadControls from './DownloadControls'
import QRFormPanel from './QRFormPanel'
import QRPreviewPanel from './QRPreviewPanel'

const PREVIEW_SIZE = 320

export default function QRStudioPage () {
	const [state, dispatch] = React.useReducer(
		studioReducer,
		undefined,
		() => createInitialState(),
	)
	const { settings, previewData } = state
	const { style } = settings
	const objectUrlRef = React.useRef<string | null>(null)

	React.useEffect(() => {
		const currentLogoSrc = style.logoSrc
		const previousObjectUrl = objectUrlRef.current

		if (
			previousObjectUrl &&
			previousObjectUrl !== currentLogoSrc &&
			isObjectUrl(previousObjectUrl)
		) {
			revokeObjectUrl(previousObjectUrl)
		}

		objectUrlRef.current = isObjectUrl(currentLogoSrc) ? currentLogoSrc : null
	}, [style.logoSrc])

	React.useEffect(() => {
		return () => {
			if (objectUrlRef.current && isObjectUrl(objectUrlRef.current)) {
				revokeObjectUrl(objectUrlRef.current)
			}
		}
	}, [])

	const { detectedColor } = useLogoColor({
		isEnabled: style.autoMatchLogoColor,
		useLogo: style.useLogo,
		logoSrc: style.logoSrc,
	})
	const foregroundColor =
		style.autoMatchLogoColor && detectedColor ? detectedColor : undefined

	const previewOptions = React.useMemo(
		() =>
			buildQrOptions({
				settings,
				data: previewData,
				size: PREVIEW_SIZE,
				foregroundColor,
			}),
		[foregroundColor, previewData, settings],
	)
	const { containerRef } = useQrPreview(previewOptions)

	const handleContentChange = (payload: Partial<ContentSettings>) => {
		dispatch({ type: 'updateContent', payload })
	}

	const handleStyleChange = (payload: Partial<StyleSettings>) => {
		dispatch({ type: 'updateStyle', payload })
	}

	const handleReset = () => {
		dispatch({ type: 'resetColors' })
	}

	const encodedData = getEncodedData(settings.content)
	const isDownloadDisabled = encodedData === null

	const handleDownload = async () => {
		if (encodedData === null) {
			return
		}

		const { format } = settings.output
		const blob = await renderQr(
			buildQrOptions({ settings, data: encodedData, foregroundColor }),
			format,
		)
		const baseName = getDownloadFileName(settings.content.url).replace(
			/\.png$/,
			'',
		)
		downloadBlob(blob, `${baseName}.${format}`)
	}

	return (
		<AppShell title={BRAND.name} subtitle={BRAND.tagline}>
			<div className='studio-page__grid'>
				<Card className='studio-page__settings'>
					<Panel header='Settings'>
						<QRFormPanel
							settings={settings}
							detectedLogoColor={detectedColor}
							onContentChange={handleContentChange}
							onStyleChange={handleStyleChange}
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
								onDownloadPng={() => void handleDownload()}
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
