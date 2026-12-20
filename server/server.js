import express from 'express'
import cors from 'cors'
import multer from 'multer'
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.resolve(process.env.PAGEVERSE_DATA_DIR || path.join(__dirname, '..', 'data'))
const uploadDir = path.join(dataDir, 'uploads')
const dbFile = path.join(dataDir, 'books.json')
fs.mkdirSync(uploadDir, { recursive: true })
if (!fs.existsSync(dbFile)) fs.writeFileSync(dbFile, '[]', 'utf8')
const app = express()
const port = Number(process.env.PORT || 8787)
const adminToken = process.env.PAGEVERSE_ADMIN_TOKEN
const allowedOrigin = process.env.PAGEVERSE_ORIGIN || 'https://pageverse.vercel.app'
const publicUrl = (process.env.PAGEVERSE_PUBLIC_URL || 'http://localhost:' + port).replace(/\\/$/, '')
app.use(cors({ origin: allowedOrigin.split(',').map(value => value.trim()), methods: ['GET', 'POST'], allowedHeaders: ['Content-Type', 'Authorization'] }))
app.use(express.json({ limit: '32kb' }))
app.use('/uploads', express.static(uploadDir, { dotfiles: 'deny', index: false, fallthrough: false, setHeaders(res) { res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('Content-Disposition', 'inline') } }))
const storage = multer.diskStorage({ destination: (_req, _file, cb) => cb(null, uploadDir), filename: (_req, _file, cb) => cb(null, crypto.randomUUID() + '.pdf') })
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024, files: 1 }, fileFilter: (_req, file, cb) => cb(null, file.mimetype === 'application/pdf' || path.extname(file.originalname).toLowerCase() === '.pdf') })
const readBooks = () => JSON.parse(fs.readFileSync(dbFile, 'utf8'))
const writeBooks = books => fs.writeFileSync(dbFile, JSON.stringify(books, null, 2), 'utf8')
app.get('/health', (_req, res) => res.json({ ok: true, service: 'Pageverse PDF library' }))
app.get('/api/books', (_req, res) => res.json({ books: readBooks() }))
app.post('/api/books', (req, res, next) => {
  if (!adminToken || req.headers.authorization !== 'Bearer ' + adminToken) return res.status(401).json({ error: 'Admin authentication required.' })
  next()
}, upload.single('pdf'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'A PDF file is required.' })
  const title = path.basename(req.file.originalname, path.extname(req.file.originalname)).replace(/[-_]+/g, ' ').trim() || 'Untitled PDF'
  const book = { id: crypto.randomUUID(), title, author: 'Uploaded PDF', category: 'My PDFs', year: String(new Date().getFullYear()), tone: 'slate', description: 'A PDF stored on the Pageverse server.', pages: [], pdfUrl: publicUrl + '/uploads/' + req.file.filename }
  const books = readBooks(); books.push(book); writeBooks(books)
  res.status(201).json({ book })
})
app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'PDFs must be 50 MB or smaller.' })
  res.status(400).json({ error: 'The upload could not be processed.' })
})
app.listen(port, '0.0.0.0', () => console.log('Pageverse API listening on port ' + port))
