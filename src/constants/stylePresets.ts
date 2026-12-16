import type { CornerDotType, CornerSquareType, DotType } from 'qr-code-styling'
import type { StyleSettings } from '@/types/qrTypes'

export const DOT_TYPES: { label: string, value: DotType }[] = [
	{ label: 'Square', value: 'square' },
	{ label: 'Rounded', value: 'rounded' },
	{ label: 'Extra rounded', value: 'extra-rounded' },
	{ label: 'Dots', value: 'dots' },
	{ label: 'Classy', value: 'classy' },
	{ label: 'Classy rounded', value: 'classy-rounded' },
]

export const CORNER_SQUARE_TYPES: { label: string, value: CornerSquareType }[] = [
	{ label: 'Square', value: 'square' },
	{ label: 'Rounded', value: 'extra-rounded' },
	{ label: 'Circle', value: 'dot' },
]

export const CORNER_DOT_TYPES: { label: string, value: CornerDotType }[] = [
	{ label: 'Square', value: 'square' },
	{ label: 'Circle', value: 'dot' },
]

/** The style fields a preset sets. Logo and colour-matching are left alone. */
export type StyleLook = Pick<
	StyleSettings,
	| 'foregroundColor'
	| 'backgroundColor'
	| 'transparentBackground'
	| 'useGradient'
	| 'gradientColor'
	| 'gradientRotation'
	| 'dotType'
	| 'cornerSquareType'
	| 'cornerDotType'
>

export interface StylePreset {
	id: string
	label: string
	look: StyleLook
}

const PLAIN: StyleLook = {
	foregroundColor: '#000000',
	backgroundColor: '#ffffff',
	transparentBackground: false,
	useGradient: false,
	gradientColor: '#1d4ed8',
	gradientRotation: 45,
	dotType: 'square',
	cornerSquareType: 'square',
	cornerDotType: 'square',
}

export const STYLE_PRESETS: StylePreset[] = [
	{ id: 'classic', label: 'Classic', look: PLAIN },
	{
		id: 'soft',
		label: 'Soft',
		look: {
			...PLAIN,
			foregroundColor: '#1f2937',
			dotType: 'rounded',
			cornerSquareType: 'extra-rounded',
			cornerDotType: 'dot',
		},
	},
	{
		id: 'dots',
		label: 'Dots',
		look: {
			...PLAIN,
			foregroundColor: '#111827',
			dotType: 'dots',
			cornerSquareType: 'dot',
			cornerDotType: 'dot',
		},
	},
	{
		id: 'ocean',
		label: 'Ocean',
		look: {
			...PLAIN,
			foregroundColor: '#0b3d91',
			useGradient: true,
			gradientColor: '#0f766e',
			gradientRotation: 45,
			dotType: 'classy-rounded',
			cornerSquareType: 'extra-rounded',
			cornerDotType: 'dot',
		},
	},
	{
		id: 'sunset',
		label: 'Sunset',
		look: {
			...PLAIN,
			foregroundColor: '#9a3412',
			backgroundColor: '#fffbeb',
			useGradient: true,
			gradientColor: '#9d174d',
			gradientRotation: 90,
			dotType: 'extra-rounded',
			cornerSquareType: 'extra-rounded',
			cornerDotType: 'square',
		},
	},
]

export const PLAIN_LOOK = PLAIN

export function applyLook (style: StyleSettings, look: StyleLook): StyleSettings {
	return { ...style, ...look }
}
