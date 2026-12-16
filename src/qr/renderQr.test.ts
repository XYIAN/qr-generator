import { describe, expect, it, vi } from 'vitest'
import { renderQr } from './renderQr'

const getRawData = vi.fn(async () => new Blob(['png']))
vi.mock('qr-code-styling', () => ({
	default: vi.fn(function QRCodeStyling () {
		return { getRawData }
	}),
}))

describe('renderQr', () => {
	it('renders through qr-code-styling when the code fits', async () => {
		const blob = await renderQr({ width: 256, height: 256, data: 'https://example.com' }, 'png')
		expect(await blob.text()).toBe('png')
		expect(getRawData).toHaveBeenCalledWith('png')
	})

	it('rejects, instead of hanging, when the code has more modules than pixels', async () => {
		getRawData.mockClear()
		await expect(
			renderQr(
				{ width: 96, height: 96, data: 'x'.repeat(900), qrOptions: { errorCorrectionLevel: 'Q' } },
				'png',
			),
		).rejects.toThrow(/does not fit in 96 px/)
		expect(getRawData).not.toHaveBeenCalled()
	})
})
