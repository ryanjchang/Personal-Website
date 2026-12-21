import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const LAYOUT_FILE = fileURLToPath(new URL('./src/scrapbook/layout.json', import.meta.url))

// Dev-only endpoint: the scrapbook editor (?edit) POSTs the layout here and it
// gets written straight to src/scrapbook/layout.json. Not included in builds.
function scrapbookSave() {
  return {
    name: 'scrapbook-save',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__scrapbook/save', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          return res.end()
        }
        let body = ''
        req.on('data', (chunk) => (body += chunk))
        req.on('end', () => {
          try {
            const data = JSON.parse(body)
            if (!data || !data.board || !Array.isArray(data.items)) {
              throw new Error('Expected { board, items }')
            }
            writeFileSync(LAYOUT_FILE, JSON.stringify(data, null, 2) + '\n')
            res.statusCode = 200
            res.end('ok')
          } catch (err) {
            res.statusCode = 400
            res.end(String(err.message || err))
          }
        })
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), scrapbookSave()],
})
