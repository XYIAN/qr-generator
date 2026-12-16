'use client'

import React from 'react'
import { Card } from 'primereact/card'
import { Divider } from 'primereact/divider'
import { Panel } from 'primereact/panel'
import { Toast } from 'primereact/toast'
import AppShell from '@/components/appShell/AppShell'
import { BRAND } from '@/constants/brand'
import { useLogoColor } from '@/hooks/useLogoColor'
import { useQrPreview } from '@/hooks/useQRCodeStyling'
import {
	buildQrOptions,
	getErrorCorrectionLevel,
	isBackgroundTransparent,
} from '@/qr/buildQrOptions'
import { renderQr } from '@/qr/renderQr'
import {
	createInitialState,
	getEncodedData,
	studioReducer,
} from '@/state/studioReducer'
import type {
	ContentSettings,
	OutputSettings,
	StyleSettings,
} from '@/types/qrTypes'
import {
	buildFileName,
	canCopyImages,
	copyPngToClipboard,
} from '@/utils/exportUtils'
import {
	downloadBlob,
	getDefaultFileBase,
	isObjectUrl,
	revokeObjectUrl,
} from '@/utils/fileUtils'
import ExportControls from './ExportControls'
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
	const toastRef = React.useRef<Toast>(null)
	const [isBusy, setIsBusy] = React.useState(false)
	const canCopy = React.useSyncExternalStore(
		() => () => undefined,
		canCopyImages,
		() => false,
	)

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
		useLogo: style.logoSrc !== null,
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
		dispatch({ type: 'resetStyle' })
	}

	const handleOutputChange = (payload: Partial<OutputSettings>) => {
		dispatch({ type: 'updateOutput', payload })
	}

	const encodedData = getEncodedData(
		settings.content,
		getErrorCorrectionLevel(settings),
	)
	const isDownloadDisabled = encodedData === null
	const defaultFileBase = getDefaultFileBase(settings.content)

	const renderExport = (format: OutputSettings['format']) =>
		renderQr(
			buildQrOptions({ settings, data: encodedData ?? '', foregroundColor }),
			format,
		)

	const showError = (summary: string, error: unknown) => {
		toastRef.current?.show({
			severity: 'error',
			summary,
			detail: error instanceof Error ? error.message : String(error),
		})
	}

	const handleDownload = async () => {
		if (encodedData === null) {
			return
		}

		const { format, fileName } = settings.output
		setIsBusy(true)
		try {
			const blob = await renderExport(format)
			downloadBlob(blob, buildFileName(fileName, defaultFileBase, format))
		} catch (error) {
			showError('Download failed', error)
		} finally {
			setIsBusy(false)
		}
	}

	const handleCopy = async () => {
		if (encodedData === null) {
			return
		}

		try {
			await copyPngToClipboard(renderExport('png'))
			toastRef.current?.show({
				severity: 'success',
				summary: 'Copied',
				detail: `PNG, ${settings.output.size} x ${settings.output.size} px`,
			})
		} catch (error) {
			showError('Copy failed', error)
		}
	}

	return (
		<AppShell title={BRAND.name} subtitle={BRAND.tagline}>
			<Toast ref={toastRef} position='bottom-right' />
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
							<p>
								Preview at screen size. Downloads render at {settings.output.size}{' '}
								px.
							</p>
						</div>
						<QRPreviewPanel
							containerRef={containerRef}
							isTransparent={isBackgroundTransparent(style, settings.output.format)}
						/>
						<div className='qr-panel__section'>
							<ExportControls
								output={settings.output}
								defaultFileBase={defaultFileBase}
								isDisabled={isDownloadDisabled}
								canCopy={canCopy}
								isBusy={isBusy}
								onChange={handleOutputChange}
								onDownload={() => void handleDownload()}
								onCopy={() => void handleCopy()}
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
