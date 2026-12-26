import React, {useEffect,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {ShoppingBag, Search, Plus, Minus, Trash2, ArrowRight, Check, ShoppingCart, Package, Store} from 'lucide-react'
import Art from './Art'
import './style.css'

const money = n => '$'+(n/100).toFixed(2)
async function request(path, method='GET', body) {
  const r = await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  if (r.status === 204) return
  const data = await r.json()
  if (!r.ok) throw Error(data.error)
  return data
}

function Quantity({item,change}) {
  const {quantity,name,id} = item
  return <div className="step">
    <button aria-label={'Decrease '+name} disabled={quantity===1} onClick={()=>change(id,-1)}><Minus/></button>
    <strong>{quantity}</strong>
    <button aria-label={'Increase '+name} disabled={quantity===10} onClick={()=>change(id,1)}><Plus/></button>
  </div>
}

function Catalogue({products,change}) {
  const [query,search] = useState('')
  const [category,filter] = useState('All')
  const [sort,sortBy] = useState('')
  const visible = products.filter(p=>(category==='All'||category===p.category) &&
    [p.name,p.description,p.category].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  if (sort) visible.sort((a,b)=>(a.cents-b.cents)*(sort==='asc'?1:-1))
  return <>
    <div className="row intro">
      <div><small>THE CARTWISE COLLECTION</small><h1>Everyday essentials<span>.</span></h1></div>
      <label><Search/><input aria-label="Search products" type="search" placeholder="Search products" value={query} onChange={e=>search(e.target.value)}/></label>
    </div>
    <div className="row filters">
      <div className="actions">{['All',...new Set(products.map(p=>p.category))].map(c=>
        <button key={c} aria-pressed={category===c} onClick={()=>filter(c)}>{c}</button>)}</div>
      <div className="actions"><span role="status">{visible.length} products</span>
        <select aria-label="Sort products" value={sort} onChange={e=>sortBy(e.target.value)}>
          <option value="">Featured</option><option value="asc">Price low to high</option><option value="desc">Price high to low</option>
        </select></div>
    </div>
    {!visible.length && <div className="panel"><h2>No matches</h2><button onClick={()=>{filter('All');search('')}}>Clear filters</button></div>}
    <div className="grid">{visible.map(p=><article key={p.id}>
      <Art id={p.id}/>
      <div className="info"><small>{p.category}</small><h2>{p.name}</h2><p>{p.description}</p>
      <div className="row"><strong>{money(p.cents)}</strong>
        {p.quantity ? <Quantity item={p} change={change}/> :
          <button className="primary" aria-label={'Add '+p.name+' to cart'} onClick={()=>change(p.id,1)}><Plus/> Add to cart</button>}
      </div></div>
    </article>)}</div>
  </>
}

function Lines({items,change}) {
  return items.map(p=><div className="row line" key={p.id}>
    <Art id={p.id}/><div className="grow"><b>{p.name}</b><p>{p.quantity} × {money(p.cents)}</p></div>
    {change && <div className="actions"><Quantity item={p} change={change}/>
      <button aria-label={'Remove '+p.name} onClick={()=>change(p.id,-p.quantity)}><Trash2/></button></div>}
    <strong>{money(p.quantity*p.cents)}</strong>
  </div>)
}

function Orders({orders,update,reload}) {
  return <><div className="row"><h1>Orders</h1><button onClick={reload}>Refresh orders</button></div>
    {!orders.length && <p>No demo orders yet.</p>}
    {orders.map(o=><section className="panel" key={o.id}>
      <div className="row"><h2>Order #{o.id}</h2><b className="badge">{o.status}</b></div>
      <Lines items={o.lines}/>
      <div className="row"><strong>Total {money(o.total)}</strong>
      {['Placed','Packed'].includes(o.status) && <div className="actions">
        <button onClick={()=>update(o,'Cancelled')}>Cancel order</button>
        <button className="primary" onClick={()=>update(o,o.status==='Placed'?'Packed':'Completed')}>
          {o.status==='Placed'?'Mark packed':'Complete order'}</button>
      </div>}</div>
    </section>)}</>
}

function App() {
  const [page,show] = useState('Shop')
  const [products,setProducts] = useState(null)
  const [cart,setCart] = useState({})
  const [orders,setOrders] = useState([])
  const [receipt,setReceipt] = useState(null)
  const [error,fail] = useState('')
  const [busy,setBusy] = useState(false)
  const main = useRef()
  const items = (products||[]).map(p=>({...p,quantity:cart[p.id]||0}))
  const lines = items.filter(p=>p.quantity)
  const count = lines.reduce((n,p)=>n+p.quantity,0)
  const total = lines.reduce((n,p)=>n+p.quantity*p.cents,0)
  function change(id,delta) {
    setCart(prev=>({...prev,[id]:Math.min(10,Math.max(0,(prev[id]||0)+delta))}))
  }
  async function run(fn) {
    setBusy(true)
    fail('')
    try {await fn()} catch(e) {fail(e.message || 'Request failed. Try again.')}
    finally {setBusy(false)}
  }
  function load() {run(async()=>setProducts(await request('products')))}
  useEffect(()=>{load()},[])
  useEffect(()=>{main.current.focus(); window.scrollTo(0,0)},[page])
  function go(next) {
    fail('')
    if (next==='Orders') return run(async()=>{
      setOrders(await request('orders'))
      show(next)
    })
    show(next)
  }
  function place() {
    run(async()=>{
      const result = await request('orders','POST',{items:lines.map(({id,quantity})=>({id,quantity}))})
      setReceipt(result)
      setCart({})
      show('Receipt')
    })
  }
  function update(order,to) {
    run(async()=>{
      await request('orders/'+order.id,'PATCH',{from:order.status,to})
      setOrders(orders.map(o=>o.id===order.id?{...o,status:to}:o))
    })
  }
  const review = page==='Checkout'
  return <>
    <header><nav className="wrap">
      <button className="brand" onClick={()=>go('Shop')}><ShoppingCart/>Cartwise</button>
      {['Shop','Orders'].map(n=><button key={n} aria-current={page===n?'page':undefined} disabled={busy} onClick={()=>go(n)}>
        {n==='Shop'?<Store/>:<Package/>}{n}</button>)}
      <button className="primary" disabled={busy} onClick={()=>go('Cart')}><ShoppingBag/>Cart <b>{count}</b></button>
    </nav></header>
    <div className="notice">Demo store · Simulated checkout · No real payments</div>
    <main className="wrap" ref={main} tabIndex="-1">
      <div className="sr" role="status">{count} items in cart</div>
      {error && <p role="alert">{error} {review && 'Check Orders before retrying.'}</p>}
      {busy && <p role="status">Loading…</p>}
      <fieldset disabled={busy}>
        <div hidden={page!=='Shop'}>{products ? <Catalogue products={items} change={change}/> :
          !busy && <button onClick={load}>Retry catalogue</button>}</div>
        {page==='Orders' && <Orders orders={orders} update={update} reload={()=>go('Orders')}/>}
        {(page==='Cart'||review) && <><h1>{review?'Review demo order':'Your cart'}</h1>
          {!count ? <div className="panel"><h2>Your cart is empty</h2><button onClick={()=>go('Shop')}>Browse products</button></div> :
          <div className="split"><section className="panel"><Lines items={lines} change={review?undefined:change}/>
            <button onClick={()=>go(review?'Cart':'Shop')}>{review?'Edit cart':'Continue shopping'}</button></section>
            <aside className="panel"><h2>Order summary</h2><p>{count} items · USD</p>
              <div className="row"><strong>Total</strong><strong>{money(total)}</strong></div>
              <p>Simulation only. No payment, personal details or delivery.</p>
              <button className="primary" onClick={review?place:()=>go('Checkout')}>{review?'Place demo order':'Review checkout'}<ArrowRight/></button>
            </aside></div>}
        </>}
        {page==='Receipt' && <section className="panel"><Check/><h1>Demo order #{receipt.id} placed</h1>
          <p>No charge or shipment will occur.</p><Lines items={receipt.lines}/>
          <div className="row"><strong>Total {money(receipt.total)}</strong><button className="primary" onClick={()=>go('Orders')}>View orders</button></div>
        </section>}
      </fieldset>
    </main>
  </>
}
createRoot(document.getElementById('root')).render(<App/>)
