import React from 'react'
import { Button } from 'primereact/button'
import { Dropdown } from 'primereact/dropdown'
import { InputNumber } from 'primereact/inputnumber'
import { InputText } from 'primereact/inputtext'
import { Message } from 'primereact/message'
import { ProgressBar } from 'primereact/progressbar'
import { SelectButton } from 'primereact/selectbutton'
import type { FileExtension } from 'qr-code-styling'
import {
	MAX_QUIET_ZONE,
	RECOMMENDED_QUIET_ZONE,
	isQuietZoneTooSmall,
} from '@/qr/quietZone'
import type { OutputSettings } from '@/types/qrTypes'
import {
	EXPORT_SIZE_PRESETS,
	FORMAT_LABELS,
	MAX_EXPORT_SIZE,
	MIN_EXPORT_SIZE,
	buildFileName,
	buildZipName,
	clampExportSize,
	printSizeToPixels,
	type PrintUnit,
} from '@/utils/exportUtils'

interface ExportControlsProps {
	output: OutputSettings
	defaultFileBase: string
	isDisabled: boolean
	canCopy: boolean
	isBusy: boolean
	onChange: (nextValue: Partial<OutputSettings>) => void
	onDownload: () => void
	onCopy: () => void
	/** Smallest size that keeps every module at least 2 px; null if unknown. */
	minimumSize?: number | null
	/** Set in batch mode: how many codes the ZIP will hold. */
	batchCount?: number | null
	/** Batch progress from 0 to 1 while a ZIP is being built. */
	progress?: number | null
	onCancel?: () => void
}

const sizeOptions = EXPORT_SIZE_PRESETS.map((size) => ({
	label: `${size}`,
	value: size,
}))

const formatOptions = (Object.keys(FORMAT_LABELS) as FileExtension[]).map(
	(format) => ({ label: FORMAT_LABELS[format], value: format }),
)

const unitOptions = [
	{ label: 'mm', value: 'mm' },
	{ label: 'inches', value: 'in' },
]

export default function ExportControls ({
	output,
	defaultFileBase,
	isDisabled,
	canCopy,
	isBusy,
	onChange,
	onDownload,
	onCopy,
	minimumSize = null,
	batchCount = null,
	progress = null,
	onCancel,
}: ExportControlsProps) {
	const isBatch = batchCount !== null
	const [isPrintOpen, setIsPrintOpen] = React.useState(false)
	const [printValue, setPrintValue] = React.useState<number | null>(50)
	const [printUnit, setPrintUnit] = React.useState<PrintUnit>('mm')
	const [printDpi, setPrintDpi] = React.useState<number | null>(300)
	const printPixels = printSizeToPixels(printValue ?? 0, printUnit, printDpi ?? 0)
	const fileName = isBatch
		? buildZipName(output.fileName)
		: buildFileName(output.fileName, defaultFileBase, output.format)
	const formatLabel = FORMAT_LABELS[output.format]

	return (
		<div className='download-controls'>
			<div>
				<label className='qr-panel__field-label' htmlFor='export-size'>
					Size (pixels)
				</label>
				<div className='qr-panel__row'>
					<SelectButton
						value={output.size}
						options={sizeOptions}
						onChange={(event) => {
							if (typeof event.value === 'number') {
								onChange({ size: event.value })
							}
						}}
						aria-label='Size presets'
					/>
					<InputNumber
						inputId='export-size'
						value={output.size}
						min={MIN_EXPORT_SIZE}
						max={MAX_EXPORT_SIZE}
						step={64}
						suffix=' px'
						onValueChange={(event) => {
							if (typeof event.value === 'number') {
								onChange({ size: clampExportSize(event.value) })
							}
						}}
					/>
				</div>
			</div>
			<div>
				<label className='qr-panel__field-label' htmlFor='quiet-zone'>
					Quiet zone (modules)
				</label>
				<InputNumber
					inputId='quiet-zone'
					value={output.quietZone}
					min={0}
					max={MAX_QUIET_ZONE}
					showButtons
					onValueChange={(event) => {
						if (typeof event.value === 'number') {
							onChange({ quietZone: event.value })
						}
					}}
				/>
				{minimumSize != null && output.size < minimumSize && (
					<Message
						className='qr-panel__message'
						severity='warn'
						text={`At ${output.size} px each module of this code is under 2 px, so it may not scan or may not render. Choose at least ${minimumSize} px.`}
					/>
				)}
				{isQuietZoneTooSmall(output.quietZone) && (
					<Message
						className='qr-panel__message'
						severity='warn'
						text={`Scanners expect at least ${RECOMMENDED_QUIET_ZONE} modules of blank space around the code.`}
					/>
				)}
			</div>
			<div>
				<label className='qr-panel__field-label' id='format-label'>
					Format
				</label>
				<SelectButton
					value={output.format}
					options={formatOptions}
					onChange={(event) => {
						if (typeof event.value === 'string') {
							onChange({ format: event.value as FileExtension })
						}
					}}
					aria-labelledby='format-label'
				/>
			</div>
			<div>
				<label className='qr-panel__field-label' htmlFor='file-name'>
					{isBatch ? 'ZIP file name' : 'File name'}
				</label>
				<InputText
					id='file-name'
					value={output.fileName}
					placeholder={isBatch ? 'qr-codes' : defaultFileBase}
					onChange={(event) => onChange({ fileName: event.target.value })}
					className='w-full'
				/>
				<p className='qr-panel__hint'>
					Saves as {fileName}
					{isBatch && `, with one ${formatLabel} per row`}
				</p>
			</div>
			<div className='qr-panel__actions'>
				<Button
					type='button'
					label={
						isBatch
							? `Download ZIP (${batchCount} ${batchCount === 1 ? 'code' : 'codes'})`
							: `Download ${formatLabel}`
					}
					icon='pi pi-download'
					onClick={onDownload}
					disabled={isDisabled || isBusy}
					loading={isBusy}
					className='download-controls__button'
				/>
				{isBusy && isBatch && onCancel && (
					<Button
						type='button'
						label='Cancel'
						severity='secondary'
						outlined
						onClick={onCancel}
					/>
				)}
				{canCopy && !isBatch && (
					<Button
						type='button'
						label='Copy PNG'
						icon='pi pi-copy'
						severity='secondary'
						outlined
						onClick={onCopy}
						disabled={isDisabled || isBusy}
					/>
				)}
				<Button
					type='button'
					label='Print size'
					icon='pi pi-print'
					severity='secondary'
					text
					aria-expanded={isPrintOpen}
					onClick={() => setIsPrintOpen((open) => !open)}
				/>
			</div>
			{progress !== null && (
				<ProgressBar
					value={Math.round(progress * 100)}
					className='download-controls__progress'
					aria-label='ZIP progress'
				/>
			)}
			{isPrintOpen && (
				<div className='download-controls__print'>
					<p className='qr-panel__hint'>
						Work out the pixel size for a printed code.
					</p>
					<div className='download-controls__print-grid'>
						<div>
							<label className='qr-panel__field-label' htmlFor='print-size'>
								Printed width
							</label>
							<InputNumber
								inputId='print-size'
								value={printValue}
								min={1}
								maxFractionDigits={2}
								onValueChange={(event) => setPrintValue(event.value ?? null)}
							/>
						</div>
						<div>
							<label className='qr-panel__field-label' htmlFor='print-unit'>
								Unit
							</label>
							<Dropdown
								inputId='print-unit'
								value={printUnit}
								options={unitOptions}
								onChange={(event) => setPrintUnit(event.value as PrintUnit)}
							/>
						</div>
						<div>
							<label className='qr-panel__field-label' htmlFor='print-dpi'>
								DPI
							</label>
							<InputNumber
								inputId='print-dpi'
								value={printDpi}
								min={72}
								max={1200}
								onValueChange={(event) => setPrintDpi(event.value ?? null)}
							/>
						</div>
					</div>
					{printPixels !== null && (
						<div className='qr-panel__row qr-panel__row--inline'>
							<p className='qr-panel__file-name'>
								{printPixels} x {printPixels} px
								{printPixels > MAX_EXPORT_SIZE &&
									` (more than the ${MAX_EXPORT_SIZE} px maximum: use SVG)`}
							</p>
							<Button
								type='button'
								label='Use this size'
								severity='secondary'
								outlined
								onClick={() => onChange({ size: clampExportSize(printPixels) })}
							/>
						</div>
					)}
				</div>
			)}
			{isDisabled && (
				<Message
					severity='warn'
					text={
						isBatch
							? 'Add at least one valid row to enable download.'
							: 'Enter valid content to enable download.'
					}
					className='download-controls__warning'
				/>
			)}
		</div>
	)
}
