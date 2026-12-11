import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { lessons } from '../tickets/lesson'
import { catalog } from '../tickets/catalog'
import { ticket27 } from '../tickets/27'
import { prepareDrawing } from '../step-engine'
import { renderSvg } from '../drawing/svg'
import { Icon } from './icon'
import { Workspace } from './workspace'
import './style.css'

const solution = prepareDrawing(ticket27)
const blueprint = renderSvg(solution.frame(solution.last), 2, {
  front: [150, 88], top: [150, 248], left: [440, 88],
}, 'preview')

function Catalog() {
  return <main className="catalog">
    <div className="row heading"><h1>Каталог билетов</h1>
      <span className="counter">Готово {catalog.filter(item => item.ready).length} из {catalog.length}</span></div>
    <a className="feature" href="#/27">
      <div className="intro">
        <span className="ready"><i/>Решение готово</span>
        <h2>Билет № 27</h2>
        <p>Вид слева и два разреза</p>
        <span className="cta">Открыть решение <Icon name="forward"/></span>
      </div>
      <svg className="blueprint" viewBox="-20 -12 500 290" aria-hidden="true">
        <path className="guides" d="M30 7V258M270 7V258M102 7V258M198 7V258M3 20H464M3 64H464M3 88H464M3 128H464M3 248H464M320 7V260M440 7V260M320 128 440 248M380 7V260M3 188H464"/>
        <g dangerouslySetInnerHTML={{__html:blueprint}}/>
        <path stroke="white" fill="white" d="M14 220l-1.6 7h3.2zM286 220l-1.6 7h3.2z"/>
        <g fill="white" textAnchor="middle" fontSize="9"><text x="14" y="248">А</text><text x="286" y="248">А</text></g>
      </svg>
    </a>
    <div className="row all"><h2>Все билеты</h2><span><Icon name="lock"/>В подготовке</span></div>
    <nav className="grid" aria-label="Все билеты">{catalog.map(({id,ready}) =>
      ready ? <a key={id} href={`#/${id}`} aria-label={`Билет ${id}, решение готово`}>{id}<Icon name="forward"/></a>
      : <span key={id} aria-label={`Билет ${id}, в подготовке`} aria-disabled="true">{String(id).padStart(2,'0')}<Icon name="lock"/></span>)}</nav>
  </main>
}

function App() {
  const [hash,setHash] = useState(location.hash)
  const match = /^#\/(\d+)$/.exec(hash)
  const open = match ? lessons[Number(match[1])] : undefined
  useEffect(() => {
    const change = () => { setHash(location.hash); window.scrollTo(0,0) }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])
  useEffect(() => { document.title = (open ? 'Билет № ' + open.ticket.id : 'Каталог билетов') + ' · Инженерная графика' }, [open])
  return <>
    <header><div className="row bar">
      <a className="brand" href="#/">
        <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
          <rect width="36" height="36" rx="9" fill="#2359dd"/>
          <path d="M7 28 28 7v21H7Zm10-4h7v-7Z" stroke="white" strokeWidth="1.6" fill="none" strokeLinejoin="round"/>
          <path d="m9 20-2-2m6-2-2-2m6-2-2-2m6-2-2-2" stroke="white" strokeWidth="1.6"/>
        </svg>Инженерная графика</a>
      <span className="course">Рубежный контроль № 2</span>
    </div></header>
    {open ? <Workspace key={open.ticket.id} lesson={open}/> : <Catalog/>}
  </>
}

createRoot(document.getElementById('root')!).render(<App/>)
