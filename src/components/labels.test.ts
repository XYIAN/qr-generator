import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

// Lint (jsx-a11y/label-has-associated-control) skips labels whose text has a
// {value} in it, such as "Logo size: {n}%". This scan covers those too.
function listTsx (folder: string): string[] {
	return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
		const full = path.join(folder, entry.name)
		if (entry.isDirectory()) {
			return listTsx(full)
		}

		return entry.name.endsWith('.tsx') ? [full] : []
	})
}

describe('form labels', () => {
	it('every <label> names a control with htmlFor', () => {
		const unlinked = listTsx(path.join(__dirname)).flatMap((file) =>
			[...readFileSync(file, 'utf8').matchAll(/<label\b[^>]*>/g)]
				.filter((match) => !/\bhtmlFor=/.test(match[0]))
				.map((match) => `${path.basename(file)}: ${match[0]}`),
		)
		expect(unlinked).toEqual([])
	})
})
