import { useEffect, useMemo, useReducer, useState } from 'react'
import { createPlayback } from './playback'
import type { lessons } from '../tickets/lesson'
import { Field } from './field'
import { Icon } from './icon'

export function Workspace({lesson}: {lesson:(typeof lessons)[number]}) {
  const {ticket,sheet,intro,milestones}=lesson
  const titles = ['Исходные проекции', ...ticket.steps.map(s => ticket.notes[s.id]!.title)]
  const [, refresh] = useReducer(n => n+1, 0)
  const [player] = useState(() => createPlayback(ticket, 8000, refresh))
  const { step, last, playing, canNext, canBack, auxiliary } = player.state()
  const frame = useMemo(() => player.frame(), [player, step, auxiliary])
  const svg = useMemo(() => sheet(frame, 'work', true), [frame,sheet])
  const { send } = player
  const note = frame.note
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.target instanceof HTMLSelectElement || e.altKey || e.ctrlKey || e.metaKey) return
      if (e.key === 'ArrowRight') send('next')
      else if (e.key === 'ArrowLeft') send('back')
      else if (e.code === 'Space' && e.target === document.body) send(player.state().playing ? 'pause' : 'play')
      else return
      e.preventDefault()
    }
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('keydown',key); player.dispose() }
  },[player,send])
  return <main className="work">
    <a className="return" href="#/"><Icon name="back"/>К каталогу</a>
    <div className="row task"><h1>Билет № {ticket.id}</h1>
      <button className="result" onClick={()=>send('final')} disabled={!canNext}><Icon name="final"/>Итоговый чертёж</button></div>
    <p className="statement">{ticket.statement}</p>
    <details><summary><Icon name="info"/>Учебная реконструкция в условных единицах <Icon name="down"/></summary>
      {ticket.model.assumptions.map(a=><p key={a}>{a}</p>)}</details>
    <div className="layout">
      <section className="board panel" aria-label="Построение">
        <Field svg={svg} auxiliary={auxiliary} toggle={()=>send('toggleAuxiliary')}/>
        <div className="nav row">
          <button disabled={!canBack} onClick={()=>send('back')}><Icon name="back"/>Назад</button>
          <button className="play" disabled={!canNext} onClick={()=>send(playing?'pause':'play')}>
            <Icon name={playing?'pause':'play'}/>{playing?'Пауза':'Автопоказ'}</button>
          <button className="primary" disabled={!canNext} onClick={()=>send('next')}>Далее<Icon name="forward"/></button>
        </div>
      </section>
      <aside className="panel">
        <div className="stepPick"><Icon name="list"/>Шаг {step} из {last}<span>Все шаги <Icon name="down"/></span>
          <select aria-label="Выбрать шаг" value={step} onChange={e=>send({select:Number(e.target.value)})}>
            {titles.map((title,i)=><option key={i} value={i}>{i}. {title}</option>)}
          </select>
        </div>
        <div className="progress"><div style={{width:100*step/last+'%'}}/></div>
        <div className="explain" aria-live="polite">
          <h2>{titles[step]}</h2>
          {note ? <>
            <p className="goal">{note.goal}</p>
            <p>{note.action}</p>
            <p>{note.reason}</p>
            <div className="verify"><b><Icon name="check"/>Проверка</b>{note.check}</div>
          </> : <>
            {intro.map(text=><p key={text}>{text}</p>)}
            <div className="milestones">{milestones.map((i,k)=><button key={i} onClick={()=>send({select:i})}>
              <span>{i}</span>{['Вид слева','Профильный разрез','Фронтальный разрез А–А'][k]}<Icon name="forward"/></button>)}</div>
          </>}
        </div>
      </aside>
    </div>
  </main>
}
