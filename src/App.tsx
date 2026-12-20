import { useEffect, useState } from 'react'
import { Search, BookOpen, Bookmark, Sparkles, ChevronRight, ChevronLeft, Menu, X, Library, Clock3, ArrowLeft } from 'lucide-react'

type Book = {
  title: string
  author: string
  category: string
  year: string
  tone: string
  description: string
  pages: string[]
  pdfUrl?: string
  sourceUrl?: string
}

const books: Book[] = [
  { title: 'Pride and Prejudice', sourceUrl: 'https://www.gutenberg.org/ebooks/1342', author: 'Jane Austen', category: 'Classics', year: '1813', tone: 'rose', description: 'A witty, timeless story about first impressions, family, and finding your own way.', pages: ['It is a truth universally acknowledged that a good story can make the world around us disappear. In a quiet corner of the countryside, families, neighbours and visitors begin to shape one another’s lives.', 'Elizabeth Bennet is observant, quick-minded and not easily persuaded. When new people arrive in the neighbourhood, first impressions turn into questions, and questions into unexpected discoveries.', 'This is a story about looking beyond appearances, learning from mistakes, and finding the courage to change your mind.'] },
  { title: 'The Secret Garden', sourceUrl: 'https://www.gutenberg.org/ebooks/113', author: 'Frances Hodgson Burnett', category: 'Adventure', year: '1911', tone: 'green', description: 'A hidden garden becomes the beginning of an unexpected transformation.', pages: ['Beyond the old house and its quiet corridors, a walled garden waits behind a locked door. Nobody seems to remember when it was last visited.', 'Mary discovers that the grounds hold more secrets than she first imagined. A small key, a curious robin and a patch of green begin to change the shape of her days.', 'With patience and care, the forgotten place slowly comes alive again. The garden becomes a meeting point for friendship, hope and new beginnings.'] },
  { title: 'Alice’s Adventures in Wonderland', sourceUrl: 'https://www.gutenberg.org/ebooks/11', author: 'Lewis Carroll', category: 'Fantasy', year: '1865', tone: 'blue', description: 'Step into a curious world where nothing behaves quite as expected.', pages: ['On an ordinary afternoon, curiosity leads Alice away from familiar paths and into a world that seems to follow rules of its own.', 'In this strange place, conversations take surprising turns, directions are not always useful, and every new face brings another puzzle to solve.', 'Alice keeps moving forward, discovering that imagination can make even the most confusing journey worth taking.'] },
  { title: 'The Adventures of Sherlock Holmes', sourceUrl: 'https://www.gutenberg.org/ebooks/1661', author: 'Arthur Conan Doyle', category: 'Mystery', year: '1892', tone: 'gold', description: 'Fourteen cases put observation, logic, and deduction to the test.', pages: ['A small detail can change the meaning of an entire case. In London, questions that seem impossible often begin with something everyone else has overlooked.', 'Sherlock Holmes studies the evidence with care, while Dr. Watson records the curious events that bring them together.', 'Observation, patience and clear reasoning become their best tools as each mystery slowly gives up its secrets.'] },
  { title: 'The Wonderful Wizard of Oz', sourceUrl: 'https://www.gutenberg.org/ebooks/55', author: 'L. Frank Baum', category: 'Fantasy', year: '1900', tone: 'violet', description: 'A journey along a remarkable road, with friendship at every turn.', pages: ['A sudden change carries Dorothy far from the familiar fields of home. Ahead lies a country full of colour, unusual neighbours and roads that lead somewhere new.', 'Along the way, she meets travellers who each hope to find something they believe is missing. Their different wishes bring them together.', 'The journey becomes a reminder that courage, kindness and clever thinking can be found in the most unexpected places.'] },
  { title: 'The Railway Children', sourceUrl: 'https://www.gutenberg.org/ebooks/423', author: 'E. Nesbit', category: 'Adventure', year: '1906', tone: 'amber', description: 'Three siblings discover friendship and adventure beside the railway.', pages: ['The railway soon becomes part of the children’s everyday world. Its schedules, signals and passing trains give a new rhythm to life in the countryside.', 'Every journey seems to bring a possibility: a new person to meet, a problem to solve or a small kindness that matters more than expected.', 'Together, the children learn to be resourceful and to look after the people around them.'] },
  { title: 'A Little Princess', sourceUrl: 'https://www.gutenberg.org/ebooks/146', author: 'Frances Hodgson Burnett', category: 'Classics', year: '1905', tone: 'pink', description: 'A thoughtful girl holds on to imagination through changing fortunes.', pages: ['Sara has always believed that imagination can make an ordinary room feel like a palace and a difficult day feel a little brighter.', 'When her circumstances change, she discovers that the way people treat one another matters far more than appearances or possessions.', 'Her story follows the quiet strength of kindness, dignity and a hopeful mind.'] },
  { title: 'The Call of the Wild', sourceUrl: 'https://www.gutenberg.org/ebooks/215', author: 'Jack London', category: 'Adventure', year: '1903', tone: 'slate', description: 'A powerful wilderness journey about instinct, change and survival.', pages: ['Far from comfortable homes, the northern wilderness follows a rhythm of its own. The landscape is vast, demanding and full of unfamiliar sounds.', 'Every day brings new lessons about trust, endurance and the importance of understanding the world around you.', 'The journey is a reminder that adapting to change takes patience, awareness and strength.'] },
]

const categories = ['All books', 'Classics', 'Adventure', 'Fantasy', 'Mystery', 'My PDFs']
const API_URL = (import.meta.env.VITE_PAGEVERSE_API_URL || '').replace(/\/$/, '')
export default function App() {
  const [query, setQuery] = useState('')
  const [saved, setSaved] = useState<string[]>([])
  const [importedBooks, setImportedBooks] = useState<Book[]>([])
  const [activeCategory, setActiveCategory] = useState('All books')
  const [showSaved, setShowSaved] = useState(false)
  const [menu, setMenu] = useState(false)
  const [reader, setReader] = useState<Book | null>(null)
  const [page, setPage] = useState(0)
  const [notice, setNotice] = useState('')
  const [touchStart, setTouchStart] = useState<number | null>(null)

  const allBooks = [...books, ...importedBooks]
  const filtered = allBooks.filter(book => {
    const matchesQuery = (book.title + ' ' + book.author + ' ' + book.category).toLowerCase().includes(query.toLowerCase())
    const matchesCategory = activeCategory === 'All books' || book.category === activeCategory
    const matchesSaved = !showSaved || saved.includes(book.title)
    return matchesQuery && matchesCategory && matchesSaved
  })

  const openReader = (book: Book) => { setReader(book); setPage(0); setNotice('') }
  const importPdf = async (file?: File) => {
    if (!file) return
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) { setNotice('Please choose a PDF file.'); return }
    if (!API_URL) { setNotice('The Pageverse server is not configured yet.'); return }
    const adminToken = window.prompt('Admin upload token')
    if (!adminToken) return
    const form = new FormData()
    form.append('pdf', file)
    try {
      const response = await fetch(API_URL + '/api/books', { method: 'POST', headers: { Authorization: 'Bearer ' + adminToken }, body: form })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Upload failed')
      const book = result.book as Book
      setImportedBooks(current => [...current.filter(item => item.title !== book.title), book])
      setShowSaved(false); setActiveCategory('All books'); setNotice('PDF uploaded to the Pageverse server.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not upload the PDF.')
    }
  }
  const closeReader = () => setReader(null)
  const toggleSaved = (title: string) => setSaved(current => current.includes(title) ? current.filter(item => item !== title) : [...current, title])
  const nextPage = () => setPage(current => Math.min(current + 1, (reader?.pages.length ?? 1) - 1))
  const previousPage = () => setPage(current => Math.max(0, current - 1))

  useEffect(() => {
    if (!API_URL) return
    fetch(API_URL + '/api/books').then(response => {
      if (!response.ok) throw new Error('Could not load server library')
      return response.json()
    }).then(data => setImportedBooks(Array.isArray(data.books) ? data.books : []))
      .catch(() => setNotice('Could not connect to the Pageverse library server.'))
  }, [])

  useEffect(() => {
    if (!reader) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowRight') nextPage()
      if (event.key === 'ArrowLeft') previousPage()
      if (event.key === 'Escape') closeReader()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [reader])

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#" onClick={() => { setShowSaved(false); setActiveCategory('All books'); setQuery('') }}><span className="brand-mark"><BookOpen size={19}/></span><span>pageverse</span></a>
      <nav className={menu ? 'nav open' : 'nav'}><a href="#discover" onClick={() => setMenu(false)}>Discover</a><a href="#library" onClick={() => { setShowSaved(false); setMenu(false) }}>Library</a><a href="#about" onClick={() => setMenu(false)}>About</a></nav>
      <div className="header-actions"><button className="signin" onClick={() => setNotice('Account access is coming in a future update.')}>Sign in</button><button className="menu-button" onClick={() => setMenu(!menu)} aria-label="Toggle menu">{menu ? <X/> : <Menu/>}</button></div>
    </header>
    <main>
      <section className="hero" id="discover">
        <div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> A WORLD OF STORIES</div><h1>Find your next<br/><em>somewhere.</em></h1><p>Good stories take you places. Discover a growing library, settle in, and make every page yours.</p><a className="primary-button" href="#library">Explore the library <ChevronRight size={17}/></a></div>
        <div className="hero-art" aria-label="Abstract illustration of an open book"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="book-illustration"><div className="page page-left"/><div className="page page-right"/><div className="book-spine"/></div><span className="spark spark-a">✦</span><span className="spark spark-b">✧</span><span className="art-caption">OPEN A NEW CHAPTER</span></div>
      </section>
      <section className="library-section" id="library">
        <div className="section-heading"><div><div className="eyebrow">THE COLLECTION</div><h2>{showSaved ? 'Your saved stories.' : 'Stories worth staying for.'}</h2><p>{showSaved ? 'The books you have bookmarked on this device.' : 'Start with a classic. There’s always another world to discover.'}</p></div><div className="search-wrap"><Search size={17}/><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search books or authors..." aria-label="Search books"/></div></div>
        <div className="library-tools"><div className="category-list">{categories.map(category => <button key={category} className={activeCategory === category ? 'category-chip active' : 'category-chip'} onClick={() => setActiveCategory(category)}>{category}</button>)}</div><div className="library-actions"><label className="import-button"><BookOpen size={15}/> Import PDF<input type="file" accept="application/pdf,.pdf" onChange={event => { importPdf(event.target.files?.[0]); event.currentTarget.value = '' }}/></label><button className={showSaved ? 'saved-filter active' : 'saved-filter'} onClick={() => setShowSaved(!showSaved)}><Bookmark size={15} fill={showSaved ? 'currentColor' : 'none'}/> Saved ({saved.length})</button></div></div>
        <div className="results-label">{filtered.length} {filtered.length === 1 ? 'book' : 'books'} {showSaved ? 'saved' : 'in the collection'}</div>
        <div className="book-grid">{filtered.map(book => <article className="book-card" key={book.title}><div className={'cover cover-' + book.tone}><div className="cover-top"><span>PAGEVERSE EDITION</span><button onClick={() => toggleSaved(book.title)} aria-label={saved.includes(book.title) ? 'Remove bookmark' : 'Save book'} className={saved.includes(book.title) ? 'save saved' : 'save'}><Bookmark size={16} fill={saved.includes(book.title) ? 'currentColor' : 'none'}/></button></div><div className="cover-art"><div className="cover-shape"/><div className="cover-lines"/></div><div className="cover-title">{book.title}</div><div className="cover-author">{book.author}</div><div className="cover-bottom">{book.category.toUpperCase()} · {book.year}</div></div><div className="book-info"><div><span className="book-category">{book.category.toUpperCase()}</span><h3>{book.title}</h3><p>{book.author}</p></div>{book.pdfUrl ? <button className="read-button" onClick={() => openReader(book)}>Open PDF <ChevronRight size={15}/></button> : <div className="book-buttons"><button className="read-button" onClick={() => openReader(book)}>Read preview</button>{book.sourceUrl && <a className="full-book-link" href={book.sourceUrl} target="_blank" rel="noreferrer">Full book ↗</a>}</div>}</div></article>)}</div>
        {filtered.length === 0 && <div className="empty"><BookOpen size={25}/><strong>{showSaved ? 'No saved books yet' : 'No titles found'}</strong><span>{showSaved ? 'Use the bookmark on a book to add it here.' : 'Try another search or category.'}</span></div>}
      </section>
      <section className="about-strip" id="about"><div className="about-icon"><BookOpen/></div><div><div className="eyebrow">READ AT YOUR OWN PACE</div><h2>A little more room to imagine.</h2><p>Pageverse is being built for curious readers, classrooms, and shared discoveries.</p></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><BookOpen size={17}/></span><span>pageverse</span></a><span>Read beyond. © 2026 Pageverse.</span><span className="footer-note">An independent open-source project.</span></footer>
    {notice && <div className="notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
    {reader && <div className="reader-overlay" role="dialog" aria-modal="true" aria-label={'Reading ' + reader.title}><div className="reader-top"><button className="reader-back" onClick={closeReader}><ArrowLeft size={17}/> Back to library</button><div className="reader-book-title">{reader.title}<span>{reader.author}</span></div><button className="reader-close" onClick={closeReader} aria-label="Close reader"><X/></button></div>{reader.pdfUrl ? <div className="pdf-reader"><iframe src={reader.pdfUrl} title={'PDF: ' + reader.title}/></div> : <div className="reader-content" onTouchStart={event => setTouchStart(event.touches[0].clientX)} onTouchEnd={event => { if (touchStart === null) return; const delta = touchStart - event.changedTouches[0].clientX; if (Math.abs(delta) > 45) delta > 0 ? nextPage() : previousPage(); setTouchStart(null) }}><div className="reader-kicker">A PAGEVERSE READING PREVIEW</div><div className="reader-page-number">PAGE {String(page + 1).padStart(2, '0')}</div><h1>{reader.title}</h1><div className="reader-rule"/><p>{reader.pages[page]}</p><p className="reader-note">This is an original sample preview, not the full text of the book.</p></div>} {!reader.pdfUrl && <div className="reader-controls"><button onClick={previousPage} disabled={page === 0}><ChevronLeft size={18}/> Previous</button><div className="page-progress"><span>{page + 1} / {reader.pages.length}</span><div><i style={{ width: ((page + 1) / reader.pages.length * 100) + '%' }}/></div></div><button onClick={nextPage} disabled={page === reader.pages.length - 1}>Next <ChevronRight size={18}/></button></div></div>}
  </div>
}
