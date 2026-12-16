import { Button } from 'primereact/button'
import { ColorPicker, type ColorPickerChangeEvent } from 'primereact/colorpicker'
import { Dropdown } from 'primereact/dropdown'
import { InputSwitch } from 'primereact/inputswitch'
import { Message } from 'primereact/message'
import { Slider } from 'primereact/slider'
import {
	CORNER_DOT_TYPES,
	CORNER_SQUARE_TYPES,
	DOT_TYPES,
	STYLE_PRESETS,
	applyLook,
} from '@/constants/stylePresets'
import type { OutputSettings, StyleSettings } from '@/types/qrTypes'
import { getScanWarnings } from '@/utils/colorUtils'

interface StyleControlsProps {
	style: StyleSettings
	format: OutputSettings['format']
	detectedLogoColor: string | null
	onChange: (nextValue: Partial<StyleSettings>) => void
	onReset: () => void
}

function getHexValue (event: ColorPickerChangeEvent): string | null {
	if (typeof event.value !== 'string') {
		return null
	}

	return event.value.startsWith('#') ? event.value : `#${event.value}`
}

interface ColorFieldProps {
	id: string
	label: string
	value: string
	disabled?: boolean
	onChange: (value: string) => void
}

function ColorField ({ id, label, value, disabled, onChange }: ColorFieldProps) {
	return (
		<div>
			<label className='qr-panel__field-label' htmlFor={id}>
				{label}
			</label>
			<div className='qr-panel__color-field'>
				<ColorPicker
					id={id}
					value={value.replace('#', '')}
					format='hex'
					disabled={disabled}
					aria-label={label}
					onChange={(event) => {
						const hex = getHexValue(event)
						if (hex) {
							onChange(hex)
						}
					}}
				/>
				<span className='qr-panel__hint'>{value}</span>
			</div>
		</div>
	)
}

interface SwitchRowProps {
	id: string
	label: string
	checked: boolean
	onChange: (checked: boolean) => void
}

function SwitchRow ({ id, label, checked, onChange }: SwitchRowProps) {
	return (
		<div className='qr-panel__row qr-panel__row--space-between'>
			<label className='qr-panel__field-label' htmlFor={id}>
				{label}
			</label>
			<InputSwitch
				inputId={id}
				checked={checked}
				onChange={(event) => onChange(Boolean(event.value))}
			/>
		</div>
	)
}

export default function StyleControls ({
	style,
	format,
	detectedLogoColor,
	onChange,
	onReset,
}: StyleControlsProps) {
	const isMatching = style.autoMatchLogoColor && detectedLogoColor !== null
	const foreground = isMatching ? (detectedLogoColor as string) : style.foregroundColor
	const isTransparent = style.transparentBackground && format !== 'jpeg'
	const warnings = getScanWarnings({
		dotColors: style.useGradient
			? [foreground, style.gradientColor]
			: [foreground],
		backgroundColor: style.backgroundColor,
		isTransparent,
	})

	return (
		<>
			<div>
				<span className='qr-panel__field-label'>Presets</span>
				<div className='qr-panel__examples'>
					{STYLE_PRESETS.map((preset) => (
						<Button
							key={preset.id}
							type='button'
							label={preset.label}
							size='small'
							severity='secondary'
							outlined
							onClick={() => onChange(applyLook(style, preset.look))}
						/>
					))}
				</div>
			</div>
			<div className='qr-panel__color-grid'>
				<div>
					<label className='qr-panel__field-label' htmlFor='dot-type'>
						Dots
					</label>
					<Dropdown
						inputId='dot-type'
						value={style.dotType}
						options={DOT_TYPES}
						onChange={(event) => onChange({ dotType: event.value })}
						className='w-full'
					/>
				</div>
				<div>
					<label className='qr-panel__field-label' htmlFor='corner-square-type'>
						Corner frames
					</label>
					<Dropdown
						inputId='corner-square-type'
						value={style.cornerSquareType}
						options={CORNER_SQUARE_TYPES}
						onChange={(event) => onChange({ cornerSquareType: event.value })}
						className='w-full'
					/>
				</div>
				<div>
					<label className='qr-panel__field-label' htmlFor='corner-dot-type'>
						Corner centres
					</label>
					<Dropdown
						inputId='corner-dot-type'
						value={style.cornerDotType}
						options={CORNER_DOT_TYPES}
						onChange={(event) => onChange({ cornerDotType: event.value })}
						className='w-full'
					/>
				</div>
			</div>
			<div className='qr-panel__color-grid'>
				<ColorField
					id='fg-color'
					label={style.useGradient ? 'Dots: start' : 'Dots'}
					value={foreground}
					disabled={isMatching}
					onChange={(value) => onChange({ foregroundColor: value })}
				/>
				{style.useGradient && (
					<ColorField
						id='gradient-color'
						label='Dots: end'
						value={style.gradientColor}
						onChange={(value) => onChange({ gradientColor: value })}
					/>
				)}
				<ColorField
					id='bg-color'
					label='Background'
					value={style.backgroundColor}
					disabled={isTransparent}
					onChange={(value) => onChange({ backgroundColor: value })}
				/>
			</div>
			<SwitchRow
				id='use-gradient'
				label='Gradient dots'
				checked={style.useGradient}
				onChange={(useGradient) => onChange({ useGradient })}
			/>
			{style.useGradient && (
				<div>
					<label className='qr-panel__field-label' id='gradient-angle-label'>
						Gradient angle: {style.gradientRotation}°
					</label>
					<Slider
						value={style.gradientRotation}
						min={0}
						max={360}
						step={15}
						aria-labelledby='gradient-angle-label'
						onChange={(event) => {
							if (typeof event.value === 'number') {
								onChange({ gradientRotation: event.value })
							}
						}}
					/>
				</div>
			)}
			<SwitchRow
				id='transparent-bg'
				label='Transparent background'
				checked={style.transparentBackground}
				onChange={(transparentBackground) => onChange({ transparentBackground })}
			/>
			{style.transparentBackground && format === 'jpeg' && (
				<p className='qr-panel__hint'>
					JPEG has no transparency, so it uses the background colour.
				</p>
			)}
			<SwitchRow
				id='auto-logo-color'
				label='Match the logo colour'
				checked={style.autoMatchLogoColor}
				onChange={(autoMatchLogoColor) => onChange({ autoMatchLogoColor })}
			/>
			{style.autoMatchLogoColor && !style.logoSrc && (
				<p className='qr-panel__hint'>Add a logo to sample its colour.</p>
			)}
			{warnings.map((warning) => (
				<Message
					key={warning.id}
					className='qr-panel__message'
					severity={warning.severity}
					text={warning.text}
				/>
			))}
			<div className='qr-panel__actions'>
				<Button
					type='button'
					label='Reset to plain black on white'
					severity='secondary'
					outlined
					onClick={onReset}
				/>
			</div>
			<p className='qr-panel__file-name'>
				Always test-scan a styled code before you print or share it.
			</p>
		</>
	)
}
