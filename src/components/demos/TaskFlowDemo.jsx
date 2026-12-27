import { useEffect, useState } from 'react'

const START_TASKS = [
  { id: 1, title: 'Design workspace overview', col: 'To do', check: [['Wireframe layout', true], ['Recent Tasks widget', false], ['Empty states', false]], comments: ['Keep it calm and scannable.'], log: ['Created by Owner'], secs: 0 },
  { id: 2, title: 'Project membership rules', col: 'In progress', check: [['Space assignment path', true], ['Direct Project path', true], ['Write security rules', false]], comments: ['Direct assignment must not depend on the Space.'], log: ['Moved to In progress'], secs: 754 },
  { id: 3, title: 'Invite flow for new members', col: 'In progress', check: [['Invitation list', false], ['Accept / decline', false]], comments: [], log: ['Created by Owner'], secs: 0 },
  { id: 4, title: 'Task checklist component', col: 'Done', check: [['Add item', true], ['Toggle item', true]], comments: ['Subtasks were removed; checklists stay.'], log: ['Moved to Done'], secs: 3120 },
]
const COLS = ['To do', 'In progress', 'Done']
const fmt = (s) => `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

const PERSONAS = [
  { id: 'maya', name: 'Maya', note: 'Assigned to the restricted Space', space: true, direct: false, owner: false },
  { id: 'dev', name: 'Dev', note: 'Direct Project member only', space: false, direct: true, owner: false },
  { id: 'sam', name: 'Sam', note: 'Workspace member, no assignment', space: false, direct: false, owner: false },
  { id: 'owner', name: 'Owner', note: 'Workspace Owner', space: false, direct: false, owner: true },
]

export default function TaskFlowDemo() {
  const [tab, setTab] = useState('Overview')
  const [role, setRole] = useState('Owner')
  const [tasks, setTasks] = useState(START_TASKS)
  const [openId, setOpenId] = useState(null)
  const [draft, setDraft] = useState('')
  const [running, setRunning] = useState(false)
  const [persona, setPersona] = useState('dev')
  const isOwner = role === 'Owner'
  const open = tasks.find((t) => t.id === openId)

  useEffect(() => {
    if (!running || !openId) return
    const id = setInterval(() => setTasks((ts) => ts.map((t) => (t.id === openId ? { ...t, secs: t.secs + 1 } : t))), 1000)
    return () => clearInterval(id)
  }, [running, openId])

  const patch = (id, fn) => setTasks((ts) => ts.map((t) => (t.id === id ? fn(t) : t)))
  const move = (id, col) => patch(id, (t) => ({ ...t, col, log: [`Moved to ${col}`, ...t.log] }))
  const toggle = (id, i) => patch(id, (t) => ({ ...t, check: t.check.map((c, j) => (j === i ? [c[0], !c[1]] : c)), log: [`Checklist updated`, ...t.log] }))
  const comment = (id) => {
    if (!draft.trim()) return
    patch(id, (t) => ({ ...t, comments: [...t.comments, draft.trim()], log: ['Comment added', ...t.log] }))
    setDraft('')
  }
  const remove = (id) => {
    setTasks((ts) => ts.filter((t) => t.id !== id))
    setOpenId(null)
    setRunning(false)
  }
  const p = PERSONAS.find((x) => x.id === persona)
  const via = p.owner ? 'owner' : p.space ? 'space' : p.direct ? 'direct' : 'none'
  const verdict = {
    owner: 'Full management authority. The Workspace Owner retains control of Projects.',
    space: 'Access granted through an active Space assignment.',
    direct: 'Access granted through an independent, direct Project assignment. The restricted Space does not block it.',
    none: 'No access. No Space assignment and no direct Project assignment.',
  }[via]

  return (
    <div className="app tf">
      <div className="app-top">
        <span><b>tf.</b> taskflow</span>
        <span className="app-tag">INTERACTIVE CONCEPT · SAMPLE DATA</span>
      </div>
      <div className="tf-body">
        <aside>
          <small>WORKSPACE</small>
          <strong>Northstar Studio</strong>
          {['Overview', 'Tasks', 'Access'].map((t) => (
            <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{t === 'Tasks' ? 'My Tasks' : t === 'Access' ? 'Access model' : 'Overview'}</button>
          ))}
          <span className="dim">Spaces</span>
          <span className="dim">Projects</span>
          {isOwner ? <span className="dim owner">Members · Invitations</span> : <span className="dim lock">Members · Owner only</span>}
        </aside>
        <div className="tf-main">
          <div className="tf-head">
            <h3>{tab === 'Overview' ? 'Good morning.' : tab === 'Tasks' ? 'My Tasks' : 'Who can open this Project?'}</h3>
            <div className="seg" role="group" aria-label="Preview role">
              {['Owner', 'Member'].map((r) => (
                <button key={r} className={role === r ? 'on' : ''} onClick={() => setRole(r)}>{r}</button>
              ))}
            </div>
          </div>

          {tab === 'Overview' && (
            <>
              <div className="stats">
                {[['PROJECTS', isOwner ? 8 : 3], ['OPEN TASKS', isOwner ? tasks.filter((t) => t.col !== 'Done').length + 120 : tasks.filter((t) => t.col !== 'Done').length + 14], ['MEMBERS', 12]].map(([l, v]) => (
                  <div key={l}><small>{l}</small><b>{v}</b></div>
                ))}
              </div>
              <div className="list">
                <div className="list-h"><b>Recent Tasks</b><small>{role.toUpperCase()} VIEW</small></div>
                {tasks.slice(0, 4).map((t) => (
                  <button className="row" key={t.id} onClick={() => { setTab('Tasks'); setOpenId(t.id) }}>
                    <span className={`dot ${t.col.replace(' ', '-').toLowerCase()}`} />
                    <span>{t.title}</span><em>{t.col}</em>
                  </button>
                ))}
              </div>
            </>
          )}

          {tab === 'Tasks' && (
            <div className="tf-tasks">
              <div className="board">
                {COLS.map((c) => (
                  <div className="col" key={c}>
                    <small>{c.toUpperCase()} · {tasks.filter((t) => t.col === c).length}</small>
                    {tasks.filter((t) => t.col === c).map((t) => (
                      <button key={t.id} className={`card ${openId === t.id ? 'on' : ''}`} onClick={() => { setOpenId(t.id); setRunning(false) }}>
                        {t.title}
                        <i>{t.check.filter((x) => x[1]).length}/{t.check.length}</i>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
              {open ? (
                <div className="detail" key={open.id}>
                  <div className="detail-h">
                    <b>{open.title}</b>
                    <select value={open.col} onChange={(e) => move(open.id, e.target.value)} aria-label="Task status">
                      {COLS.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <small>CHECKLIST</small>
                  {open.check.map(([label, done], i) => (
                    <label key={label} className="ck"><input type="checkbox" checked={done} onChange={() => toggle(open.id, i)} />{label}</label>
                  ))}
                  <small>TIME TRACKING</small>
                  <div className="timer">
                    <b>{fmt(open.secs)}</b>
                    <button onClick={() => setRunning((r) => !r)}>{running ? 'Stop' : 'Start'}</button>
                  </div>
                  <small>COMMENTS</small>
                  {open.comments.map((c, i) => <p className="cm" key={i}>{c}</p>)}
                  <form onSubmit={(e) => { e.preventDefault(); comment(open.id) }} className="cm-form">
                    <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a comment" aria-label="Add a comment" />
                    <button>Post</button>
                  </form>
                  <small>ACTIVITY</small>
                  <ul className="act">{open.log.slice(0, 3).map((l, i) => <li key={i}>{l}</li>)}</ul>
                  <button className="del" disabled={!isOwner} onClick={() => remove(open.id)} title={isOwner ? 'Delete task' : 'Only the Workspace Owner can delete tasks'}>
                    {isOwner ? 'Delete task' : 'Delete · Owner only'}
                  </button>
                </div>
              ) : (
                <div className="detail empty">Select a task to see its checklist, comments, activity and time tracking.</div>
              )}
            </div>
          )}

          {tab === 'Access' && (
            <div className="access">
              <div className="personas" role="group" aria-label="Choose a person">
                {PERSONAS.map((x) => (
                  <button key={x.id} className={persona === x.id ? 'on' : ''} onClick={() => setPersona(x.id)}>
                    <b>{x.name}</b><small>{x.note}</small>
                  </button>
                ))}
              </div>
              <div className="tree" data-via={via}>
                <div className="nd"><small>WORKSPACE</small>Northstar Studio</div>
                <div className="ln" />
                <div className="nd restricted"><small>SPACE · RESTRICTED</small>Leadership</div>
                <div className="ln space" />
                <div className="nd target"><small>PROJECT</small>Q4 Planning</div>
                <div className="direct"><span>direct Project assignment</span></div>
              </div>
              <p className={`verdict ${via === 'none' ? 'no' : 'yes'}`}>{verdict}</p>
              <ul className="rules">
                <li>Ordinary Task deletion: Workspace Owner only</li>
                <li>Workspace deletion: archived, never permanently deleted</li>
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
