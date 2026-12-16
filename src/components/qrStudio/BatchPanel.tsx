import React from 'react'
import { Button } from 'primereact/button'
import { Column } from 'primereact/column'
import { DataTable } from 'primereact/datatable'
import { InputTextarea } from 'primereact/inputtextarea'
import { Message } from 'primereact/message'
import { SelectButton } from 'primereact/selectbutton'
import {
	MAX_BATCH_ROWS,
	type BatchInputFormat,
	type BatchParseResult,
	type BatchRow,
	type BatchValueKind,
} from '@/batch/batchRows'
import type { QRSettings } from '@/types/qrTypes'
import BatchThumbnail from './BatchThumbnail'

export interface BatchInput {
	text: string
	format: BatchInputFormat
	kind: BatchValueKind
}

interface BatchPanelProps {
	input: BatchInput
	result: BatchParseResult
	settings: QRSettings
	/** The matched logo colour, if any, so thumbnails look like the ZIP. */
	foregroundColor?: string
	onChange: (nextValue: Partial<BatchInput>) => void
}

const FORMAT_OPTIONS = [
	{ label: 'One per line', value: 'list' },
	{ label: 'CSV', value: 'csv' },
]

const KIND_OPTIONS = [
	{ label: 'Websites', value: 'url' },
	{ label: 'Text', value: 'text' },
]

const PLACEHOLDERS: Record<BatchInputFormat, string> = {
	list: 'https://example.com/menu\nhttps://example.com/wifi\nhttps://example.com/reviews',
	csv: 'value,filename\nhttps://example.com/table-1,table-1\nhttps://example.com/table-2,table-2',
}

export default function BatchPanel ({
	input,
	result,
	settings,
	foregroundColor,
	onChange,
}: BatchPanelProps) {
	const fileRef = React.useRef<HTMLInputElement>(null)
	const [readError, setReadError] = React.useState<string | null>(null)
	const validCount = result.rows.filter((row) => row.data !== null).length
	const invalidRows = result.rows.filter((row) => row.data === null)

	const handleFile = async (file: File | undefined) => {
		if (!file) {
			return
		}

		if (file.size > 2 * 1024 * 1024) {
			setReadError(`${file.name} is larger than 2 MB.`)
			return
		}

		try {
			const text = await file.text()
			setReadError(null)
			onChange({ text, format: file.name.toLowerCase().endsWith('.csv') ? 'csv' : input.format })
		} catch {
			setReadError(`${file.name} could not be read.`)
		}
	}

	return (
		<div className='batch-panel'>
			<p className='qr-panel__hint'>
				Make up to {MAX_BATCH_ROWS} codes at once with the current logo, style and
				export settings, and download them as one ZIP.
			</p>
			<div className='qr-panel__row qr-panel__row--inline'>
				<SelectButton
					value={input.format}
					options={FORMAT_OPTIONS}
					allowEmpty={false}
					onChange={(event) => onChange({ format: event.value })}
					aria-label='Input format'
				/>
				<SelectButton
					value={input.kind}
					options={KIND_OPTIONS}
					allowEmpty={false}
					onChange={(event) => onChange({ kind: event.value })}
					aria-label='Each value is'
				/>
			</div>
			<label className='qr-panel__field-label' htmlFor='batch-input'>
				{input.format === 'csv'
					? 'CSV with a value column and an optional filename column'
					: 'One value per line'}
			</label>
			<InputTextarea
				id='batch-input'
				value={input.text}
				rows={6}
				placeholder={PLACEHOLDERS[input.format]}
				className='w-full batch-panel__input'
				onChange={(event) => onChange({ text: event.target.value })}
			/>
			<div className='qr-panel__actions'>
				<Button
					type='button'
					label='Open a CSV or text file'
					icon='pi pi-upload'
					severity='secondary'
					outlined
					size='small'
					onClick={() => fileRef.current?.click()}
				/>
				{input.text && (
					<Button
						type='button'
						label='Clear'
						severity='secondary'
						text
						size='small'
						onClick={() => onChange({ text: '' })}
					/>
				)}
			</div>
			<input
				ref={fileRef}
				type='file'
				accept='.csv,.txt,text/csv,text/plain'
				className='logo-dropzone__input'
				aria-label='Open a CSV or text file'
				data-testid='batch-file'
				onChange={(event) => {
					void handleFile(event.target.files?.[0])
					event.target.value = ''
				}}
			/>
			{readError && <Message severity='error' text={readError} />}
			{result.rows.length > 0 && (
				<p className='qr-panel__file-name' data-testid='batch-summary'>
					{validCount} {validCount === 1 ? 'code' : 'codes'} ready
					{invalidRows.length > 0 && `, ${invalidRows.length} skipped`}
				</p>
			)}
			{result.droppedCount > 0 && (
				<Message
					severity='warn'
					text={`Only the first ${MAX_BATCH_ROWS} rows are used; ${result.droppedCount} more were left out.`}
				/>
			)}
			{invalidRows.length > 0 && (
				<Message
					severity='warn'
					text={`Skipped: ${invalidRows
						.slice(0, 5)
						.map((row) => `line ${row.line} (${row.error})`)
						.join('; ')}${invalidRows.length > 5 ? '; ...' : ''}`}
				/>
			)}
			{result.rows.length > 0 && (
				<DataTable
					value={result.rows}
					dataKey='line'
					size='small'
					paginator={result.rows.length > 8}
					rows={8}
					className='batch-panel__table'
				>
					<Column
						header=''
						body={(row: BatchRow) =>
							row.data ? (
								<BatchThumbnail
									data={row.data}
									settings={settings}
									foregroundColor={foregroundColor}
								/>
							) : null}
						style={{ width: '3.5rem' }}
					/>
					<Column field='value' header='Value' className='batch-panel__value' />
					<Column field='fileBase' header='File' />
					<Column
						header=''
						body={(row: BatchRow) =>
							row.error ? (
								<i className='pi pi-times-circle batch-panel__bad' title={row.error} aria-label={row.error} />
							) : (
								<i className='pi pi-check-circle batch-panel__good' aria-label='Valid' />
							)}
						style={{ width: '2.5rem' }}
					/>
				</DataTable>
			)}
		</div>
	)
}
