import { useState } from 'react'

const PRODUCTS = [
  { id: 1, name: 'Avocados', cat: 'Fresh', price: 80, unit: '2 pcs', tone: '#cfd8b5' },
  { id: 2, name: 'Strawberries', cat: 'Fresh', price: 95, unit: '250 g', tone: '#ecc1c1' },
  { id: 3, name: 'Baby spinach', cat: 'Fresh', price: 45, unit: '200 g', tone: '#c5d3b4' },
  { id: 4, name: 'Sourdough loaf', cat: 'Bakery', price: 120, unit: '1 loaf', tone: '#e5d3b3' },
  { id: 5, name: 'Multigrain buns', cat: 'Bakery', price: 60, unit: '6 pcs', tone: '#dcc9a8' },
  { id: 6, name: 'Basmati rice', cat: 'Pantry', price: 150, unit: '1 kg', tone: '#e6e1d0' },
  { id: 7, name: 'Cold-pressed oil', cat: 'Pantry', price: 310, unit: '1 L', tone: '#e3dca6' },
  { id: 8, name: 'Rolled oats', cat: 'Pantry', price: 99, unit: '500 g', tone: '#e0d6c3' },
]

export default function GroceryDemo() {
  const [cat, setCat] = useState('All')
  const [cart, setCart] = useState({})
  const [order, setOrder] = useState(null)
  const items = PRODUCTS.filter((p) => cat === 'All' || p.cat === cat)
  const lines = PRODUCTS.filter((p) => cart[p.id])
  const total = lines.reduce((a, p) => a + p.price * cart[p.id], 0)
  const count = lines.reduce((a, p) => a + cart[p.id], 0)
  const add = (id, d = 1) => {
    setOrder(null)
    setCart((c) => {
      const n = Math.max(0, (c[id] || 0) + d)
      const next = { ...c, [id]: n }
      if (!n) delete next[id]
      return next
    })
  }
  const place = () => {
    setOrder({ id: 'ORD-' + String(Math.floor(1000 + Math.random() * 9000)), total, count })
    setCart({})
  }

  return (
    <div className="app gr">
      <div className="app-top"><span><b>＋</b> daily basket</span><span className="app-tag">INTERACTIVE CONCEPT · LOCAL CART ONLY</span></div>
      <div className="gr-body">
        <div className="gr-shop">
          <div className="seg" role="group" aria-label="Category">
            {['All', 'Fresh', 'Bakery', 'Pantry'].map((c) => <button key={c} className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>{c}</button>)}
          </div>
          <div className="gr-grid">
            {items.map((p) => (
              <div className="prod" key={p.id}>
                <div className="pic" style={{ background: p.tone }}><span>{p.name[0]}</span></div>
                <b>{p.name}</b><small>{p.unit}</small>
                <div className="pr"><span>₹{p.price}</span><button onClick={() => add(p.id)} aria-label={`Add ${p.name}`}>+ Add</button></div>
              </div>
            ))}
          </div>
        </div>
        <aside className="gr-cart" aria-live="polite">
          <small>YOUR BASKET · {count} ITEM{count === 1 ? '' : 'S'}</small>
          {order ? (
            <div className="placed"><b>Order placed ✓</b><p>{order.id} · {order.count} items · ₹{order.total}</p><small>Local simulation. No payment or backend is connected.</small></div>
          ) : lines.length === 0 ? (
            <p className="empty">Your basket is empty. Add something fresh.</p>
          ) : (
            <>
              {lines.map((p) => (
                <div className="ln-item" key={p.id}>
                  <span>{p.name}<small>₹{p.price}</small></span>
                  <div><button onClick={() => add(p.id, -1)} aria-label={`Remove one ${p.name}`}>−</button><b>{cart[p.id]}</b><button onClick={() => add(p.id)} aria-label={`Add one ${p.name}`}>+</button></div>
                </div>
              ))}
              <div className="tot"><span>TOTAL</span><b>₹{total}</b></div>
              <button className="run" onClick={place}>Place order ↗</button>
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
