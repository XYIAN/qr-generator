// Serves the static export in out/ for the end-to-end tests. No dependencies.
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, resolve, sep } from 'node:path'

const root = resolve(process.argv[2] ?? 'out')
const port = Number(process.env.PORT ?? 4319)
const types = {
	'.html': 'text/html; charset=utf-8',
	'.js': 'text/javascript',
	'.css': 'text/css',
	'.svg': 'image/svg+xml',
	'.png': 'image/png',
	'.ico': 'image/x-icon',
	'.json': 'application/json',
	'.txt': 'text/plain',
	'.woff2': 'font/woff2',
}

createServer((request, response) => {
	let path
	try {
		path = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname)
	} catch {
		response.writeHead(400).end()
		return
	}

	let file = normalize(join(root, path))
	if (file !== root && !file.startsWith(root + sep)) {
		response.writeHead(403).end()
		return
	}

	if (existsSync(file) && statSync(file).isDirectory()) {
		file = join(file, 'index.html')
	} else if (!existsSync(file) && existsSync(`${file}.html`)) {
		file = `${file}.html`
	}

	if (!existsSync(file)) {
		response.writeHead(404).end('Not found')
		return
	}

	response.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' })
	createReadStream(file).pipe(response)
}).listen(port, '127.0.0.1', () => {
	console.log(`Serving ${root} on http://127.0.0.1:${port}`)
})
