import { useState } from 'react'
import { Search, BookOpen, Bookmark, Sparkles, ChevronRight, Menu, X } from 'lucide-react'

const books = [
  { title: 'Pride and Prejudice', author: 'Jane Austen', category: 'CLASSICS', year: '1813', tone: 'rose', description: 'A witty, timeless story about first impressions, family, and finding your own way.' },
  { title: 'The Secret Garden', author: 'Frances Hodgson Burnett', category: 'ADVENTURE', year: '1911', tone: 'green', description: 'A hidden garden becomes the beginning of an unexpected transformation.' },
  { title: 'Alice’s Adventures in Wonderland', author: 'Lewis Carroll', category: 'FANTASY', year: '1865', tone: 'blue', description: 'Step into a curious world where nothing behaves quite as expected.' },
  { title: 'The Adventures of Sherlock Holmes', author: 'Arthur Conan Doyle', category: 'MYSTERY', year: '1892', tone: 'gold', description: 'Fourteen cases put observation, logic, and deduction to the test.' },
]
export default function App() {
  const [query, setQuery] = useState('')
  const [saved, setSaved] = useState<string[]>([])
  const [menu, setMenu] = useState(false)
  const filtered = books.filter(b => (b.title + b.author + b.category).toLowerCase().includes(query.toLowerCase()))
  const toggleSaved = (title: string) => setSaved(s => s.includes(title) ? s.filter(x => x !== title) : [...s, title])
  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-mark"><BookOpen size={19}/></span><span>pageverse</span></a>
      <nav className={menu ? 'nav open' : 'nav'}><a href="#discover">Discover</a><a href="#library">Library</a><a href="#about">About</a></nav>
      <div className="header-actions"><button className="signin" onClick={() => alert('Account sign-in will be added in the next development phase.')}>Sign in</button><button className="menu-button" onClick={() => setMenu(!menu)} aria-label="Toggle menu">{menu ? <X/> : <Menu/>}</button></div>
    </header>
    <main>
      <section className="hero" id="discover">
        <div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> A WORLD OF STORIES</div><h1>Find your next<br/><em>somewhere.</em></h1><p>Good stories take you places. Discover a growing library, settle in, and make every page yours.</p><a className="primary-button" href="#library">Explore the library <ChevronRight size={17}/></a></div>
        <div className="hero-art" aria-label="Abstract illustration of an open book"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="book-illustration"><div className="page page-left"/><div className="page page-right"/><div className="book-spine"/></div><span className="spark spark-a">✦</span><span className="spark spark-b">✧</span><span className="art-caption">OPEN A NEW CHAPTER</span></div>
      </section>
      <section className="library-section" id="library"><div className="section-heading"><div><div className="eyebrow">THE COLLECTION</div><h2>Stories worth staying for.</h2><p>Start with a classic. There’s always another world to discover.</p></div><div className="search-wrap"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search books or authors..." aria-label="Search books"/></div></div>
        <div className="book-grid">{filtered.map((book, i) => <article className="book-card" key={book.title}><div className={'cover cover-' + book.tone}><div className="cover-top"><span>PAGEVERSE EDITION</span><button onClick={() => toggleSaved(book.title)} aria-label={saved.includes(book.title) ? 'Remove bookmark' : 'Save book'} className={saved.includes(book.title) ? 'save saved' : 'save'}><Bookmark size={16} fill={saved.includes(book.title) ? 'currentColor' : 'none'}/></button></div><div className="cover-art"><div className="cover-shape"/><div className="cover-lines"/></div><div className="cover-title">{book.title}</div><div className="cover-author">{book.author}</div><div className="cover-bottom">{book.category} · {book.year}</div></div><div className="book-info"><div><span className="book-category">{book.category}</span><h3>{book.title}</h3><p>{book.author}</p></div><button className="read-button" onClick={() => alert('The reading experience will be added in the next development phase.')}>Details <ChevronRight size={15}/></button></div></article>)}</div>
        {filtered.length === 0 && <div className="empty">No titles found. Try another search.</div>}
      </section>
      <section className="about-strip" id="about"><div className="about-icon"><BookOpen/></div><div><div className="eyebrow">READ AT YOUR OWN PACE</div><h2>A little more room to imagine.</h2><p>Pageverse is being built for curious readers, classrooms, and shared discoveries.</p></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#"><span className="brand-mark"><BookOpen size={17}/></span><span>pageverse</span></a><span>Read beyond. © 2026 Pageverse.</span><span className="footer-note">An independent open-source project.</span></footer>
  </div>
}