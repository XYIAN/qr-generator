export type EncodeResult =
	| { ok: true, data: string }
	| { ok: false, error: string }

export const ok = (data: string): EncodeResult => ({ ok: true, data })
export const fail = (error: string): EncodeResult => ({ ok: false, error })
