import { useState } from 'react'

const NAV = {
  Admin: ['Dashboard', 'Employees', 'Attendance', 'Leave', 'Departments', 'Activity logs'],
  HR: ['Dashboard', 'Employees', 'Attendance', 'Leave', 'Departments', 'Activity logs'],
  Employee: ['Dashboard', 'My attendance', 'My leave'],
}
const START = [
  { name: 'Abdul Hamid', dept: 'Engineering', role: 'Frontend Developer', in: true },
  { name: 'Kaokab', dept: 'Human Resources', role: 'HR Executive', in: false },
  { name: 'Kiryat', dept: 'Design', role: 'Product Designer', in: true },
]

export default function EmployeeDemo() {
  const [role, setRole] = useState('Admin')
  const [view, setView] = useState('Dashboard')
  const [people, setPeople] = useState(START)
  const [leaves, setLeaves] = useState([{ id: 1, who: 'Kaokab', days: 2, status: 'Pending' }])
  const [logs, setLogs] = useState(['Admin signed in'])
  const [checked, setChecked] = useState(false)
  const [form, setForm] = useState('')
  const [lv, setLv] = useState(1)
  const manage = role !== 'Employee'
  const log = (t) => setLogs((l) => [t, ...l].slice(0, 6))
  const pick = (r) => { setRole(r); setView('Dashboard'); log(`${r} signed in`) }
  const present = people.filter((p) => p.in).length + (checked ? 1 : 0)

  return (
    <div className="app ems">
      <div className="app-top">
        <span><b>p.</b> people operations</span>
        <span className="app-tag">INTERACTIVE CONCEPT · SAMPLE DATA</span>
      </div>
      <div className="tf-body">
        <aside>
          <small>SIGNED IN AS</small>
          <div className="seg col" role="group" aria-label="Role">
            {Object.keys(NAV).map((r) => <button key={r} className={role === r ? 'on' : ''} onClick={() => pick(r)}>{r}</button>)}
          </div>
          {NAV[role].map((n) => <button key={n} className={view === n ? 'on' : ''} onClick={() => setView(n)}>{n}</button>)}
        </aside>
        <div className="tf-main">
          <div className="tf-head"><h3>{view}</h3><small className="role-note">{role === 'Admin' ? 'Full access' : role === 'HR' ? 'People operations' : 'Self-service'}</small></div>

          {view === 'Dashboard' && (
            <div className="stats">
              {[['TEAM', 248 + (people.length - 3)], ['PRESENT', 216 + (present - 2)], ['PENDING LEAVE', leaves.filter((l) => l.status === 'Pending').length]].map(([l, v]) => (
                <div key={l}><small>{l}</small><b>{v}</b></div>
              ))}
            </div>
          )}

          {view === 'Employees' && (
            <>
              <div className="list">
                {people.map((p) => (
                  <div className="row static" key={p.name}><span className="av">{p.name.split(' ').map((x) => x[0]).join('')}</span><span>{p.name}<small>{p.role}</small></span><em>{p.dept}</em></div>
                ))}
              </div>
              <form className="cm-form" onSubmit={(e) => { e.preventDefault(); if (!form.trim()) return; setPeople([...people, { name: form.trim(), dept: 'Engineering', role: 'New hire', in: false }]); log(`Employee added: ${form.trim()}`); setForm('') }}>
                <input value={form} onChange={(e) => setForm(e.target.value)} placeholder="New employee name" aria-label="New employee name" />
                <button>Add employee</button>
              </form>
            </>
          )}

          {(view === 'Attendance' || view === 'My attendance') && (
            <div className="list">
              {view === 'Attendance' ? people.map((p, i) => (
                <div className="row static" key={p.name}><span className="av">{p.name.split(' ').map((x) => x[0]).join('')}</span><span>{p.name}</span>
                  <button className="act-btn" onClick={() => { setPeople(people.map((q, j) => (j === i ? { ...q, in: !q.in } : q))); log(`${p.name} marked ${p.in ? 'absent' : 'present'}`) }}>{p.in ? 'Present' : 'Absent'}</button></div>
              )) : (
                <div className="row static"><span>Today</span><span /><button className="act-btn" onClick={() => { setChecked((c) => !c); log(`Employee checked ${checked ? 'out' : 'in'}`) }}>{checked ? 'Check out' : 'Check in'}</button></div>
              )}
            </div>
          )}

          {(view === 'Leave' || view === 'My leave') && (
            <>
              <div className="list">
                {leaves.map((l) => (
                  <div className="row static" key={l.id}><span>{l.who}<small>{l.days} day{l.days > 1 ? 's' : ''}</small></span><em className={l.status.toLowerCase()}>{l.status}</em>
                    {manage && l.status === 'Pending' && (
                      <span className="acts">
                        <button className="act-btn" onClick={() => { setLeaves(leaves.map((x) => (x.id === l.id ? { ...x, status: 'Approved' } : x))); log(`Leave approved for ${l.who}`) }}>Approve</button>
                        <button className="act-btn" onClick={() => { setLeaves(leaves.map((x) => (x.id === l.id ? { ...x, status: 'Rejected' } : x))); log(`Leave rejected for ${l.who}`) }}>Reject</button>
                      </span>)}
                  </div>
                ))}
              </div>
              {!manage && (
                <form className="cm-form" onSubmit={(e) => { e.preventDefault(); setLeaves([...leaves, { id: Date.now(), who: 'You', days: lv, status: 'Pending' }]); log('Leave requested'); }}>
                  <input type="number" min="1" max="10" value={lv} onChange={(e) => setLv(+e.target.value || 1)} aria-label="Days of leave" />
                  <button>Request leave</button>
                </form>
              )}
            </>
          )}

          {view === 'Departments' && (
            <div className="list">
              {[['Engineering', 'Frontend Developer · Backend Developer'], ['Design', 'Product Designer'], ['Human Resources', 'HR Executive']].map(([d, des]) => (
                <div className="row static" key={d}><span>{d}<small>Designations: {des}</small></span></div>
              ))}
            </div>
          )}

          {view === 'Activity logs' && <ul className="act big">{logs.map((l, i) => <li key={i}>{l}</li>)}</ul>}
        </div>
      </div>
    </div>
  )
}
