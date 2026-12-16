import { Panel } from 'primereact/panel'
import { getErrorCorrectionLevel } from '@/qr/buildQrOptions'
import type {
	ContentSettings,
	QRSettings,
	StyleSettings,
} from '@/types/qrTypes'
import ContentForm from './ContentForm'
import LogoSelector from './LogoSelector'
import StyleControls from './StyleControls'

interface QRFormPanelProps {
	settings: QRSettings
	detectedLogoColor: string | null
	onContentChange: (nextValue: Partial<ContentSettings>) => void
	onStyleChange: (nextValue: Partial<StyleSettings>) => void
	onReset: () => void
}

export default function QRFormPanel ({
	settings,
	detectedLogoColor,
	onContentChange,
	onStyleChange,
	onReset,
}: QRFormPanelProps) {
	return (
		<div className='qr-panel'>
			<div className='qr-panel__header'>
				<h2>QR Settings</h2>
				<p>Choose what it opens, add a logo if you like, and style it.</p>
			</div>
			<Panel header='Content' className='qr-panel__section'>
				<ContentForm
					content={settings.content}
					errorCorrectionLevel={getErrorCorrectionLevel(settings)}
					onChange={onContentChange}
				/>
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
