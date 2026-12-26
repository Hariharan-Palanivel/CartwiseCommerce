const test = require('node:test')
const assert = require('node:assert/strict')
const {memory} = require('../db/store')
const appFor = require('../api/server')

test('demo HTTP lifecycle',async t=>{
  const server = appFor(memory()).listen(0,'127.0.0.1')
  t.after(()=>server.close())
  await require('node:events').once(server,'listening')
  const call = (path,body,method=body?'POST':'GET')=>fetch('http://127.0.0.1:'+server.address().port+'/api/'+path,{
    method,body:JSON.stringify(body),headers:{'content-type':'application/json'}
  })
  const item = {id:1,quantity:2}
  assert.equal((await (await call('products')).json()).length,9)
  for(const items of [[],[item,item],[{...item,id:999}],[{...item,cents:1}],...[0,-1,11,1.5,'1',null].map(quantity=>[{id:1,quantity}])]){
    assert.equal((await call('orders',{items})).status,400)
  }
  assert.equal((await call('orders',{items:[item],total:1})).status,400)
  const res = await call('orders',{items:[item,{id:5,quantity:1}]})
  assert.equal(res.status,201)
  const order = await res.json()
  assert.equal(order.total,15400)
  assert.equal(order.status,'Placed')
  const patch = async(from,to)=>(await call('orders/'+order.id,{from,to},'PATCH')).status
  assert.equal(await patch('Placed','Completed'),400)
  assert.equal(await patch('Placed','Packed'),204)
  assert.equal(await patch('Placed','Cancelled'),409)
  assert.equal(await patch('Packed','Cancelled'),204)
  assert.equal(await patch('Cancelled','Packed'),400)
  const orders = await (await call('orders')).json()
  assert.equal(orders.length,3)
  assert.equal(orders[0].status,'Cancelled')
})
