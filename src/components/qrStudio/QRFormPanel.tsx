import { Panel } from 'primereact/panel'
import { TabPanel, TabView } from 'primereact/tabview'
import type { BatchParseResult } from '@/batch/batchRows'
import { getErrorCorrectionLevel, getMatchedForeground } from '@/qr/buildQrOptions'
import type {
	ContentSettings,
	QRSettings,
	StyleSettings,
} from '@/types/qrTypes'
import BatchPanel, { type BatchInput } from './BatchPanel'
import ContentForm from './ContentForm'
import LogoSelector from './LogoSelector'
import StyleControls from './StyleControls'

interface QRFormPanelProps {
	settings: QRSettings
	detectedLogoColor: string | null
	onContentChange: (nextValue: Partial<ContentSettings>) => void
	onStyleChange: (nextValue: Partial<StyleSettings>) => void
	onReset: () => void
	mode: StudioMode
	onModeChange: (mode: StudioMode) => void
	/** True while a batch export runs: the tabs stay put so Cancel stays visible. */
	isModeLocked?: boolean
	batchInput: BatchInput
	batchResult: BatchParseResult
	onBatchChange: (nextValue: Partial<BatchInput>) => void
}

export type StudioMode = 'single' | 'batch'

export default function QRFormPanel ({
	settings,
	detectedLogoColor,
	onContentChange,
	onStyleChange,
	onReset,
	mode,
	onModeChange,
	isModeLocked = false,
	batchInput,
	batchResult,
	onBatchChange,
}: QRFormPanelProps) {
	return (
		<div className='qr-panel'>
			<div className='qr-panel__header'>
				<h2>QR Settings</h2>
				<p>Choose what it opens, add a logo if you like, and style it.</p>
			</div>
			<Panel header='Content' className='qr-panel__section'>
				<TabView
					className='studio-mode'
					activeIndex={mode === 'batch' ? 1 : 0}
					onTabChange={(event) => {
						if (!isModeLocked) {
							onModeChange(event.index === 1 ? 'batch' : 'single')
						}
					}}
				>
					<TabPanel header='One code' disabled={isModeLocked && mode === 'batch'}>
						<div className='qr-panel__stack'>
							<ContentForm
								content={settings.content}
								errorCorrectionLevel={getErrorCorrectionLevel(settings)}
								onChange={onContentChange}
							/>
						</div>
					</TabPanel>
					<TabPanel header='Batch'>
						<BatchPanel
							input={batchInput}
							result={batchResult}
							settings={settings}
							foregroundColor={getMatchedForeground(settings.style, detectedLogoColor)}
							onChange={onBatchChange}
						/>
					</TabPanel>
				</TabView>
			</Panel>
			<Panel header='Logo' className='qr-panel__section'>
				<p className='qr-panel__hint'>Optional. Put any logo in the middle of the code.</p>
				<LogoSelector style={settings.style} onChange={onStyleChange} />
			</Panel>
			<Panel header='Style' className='qr-panel__section'>
				<StyleControls
					style={settings.style}
					format={settings.output.format}
					detectedLogoColor={detectedLogoColor}
					onChange={onStyleChange}
					onReset={onReset}
				/>
			</Panel>
		</div>
	)
}
