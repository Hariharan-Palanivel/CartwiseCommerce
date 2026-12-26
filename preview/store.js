import products from '../db/products.json'

const orders = []
const allowed = {Placed:['Packed','Cancelled'], Packed:['Completed','Cancelled']}

// Match the shop's request interface without importing the HTTP or database code.
export async function request(path, method='GET', body) {
  if (method === 'GET' && path === 'products') return products
  if (method === 'GET' && path === 'orders') return orders.slice()
  if (method === 'POST' && path === 'orders') {
    if (!body.items.length) throw Error('Your cart is empty')
    const lines = body.items.map(({id,quantity}) => {
      const product = products.find(p=>p.id===id)
      if (!product || !Number.isInteger(quantity) || quantity<1 || quantity>10)
        throw Error('Check your cart quantities')
      return {id,quantity,name:product.name,cents:product.cents}
    })
    const total = lines.reduce((sum,p)=>sum+p.cents*p.quantity,0)
    const order = {id:orders.length+1,lines,total,status:'Placed'}
    orders.unshift(order)
    return order
  }
  if (method === 'PATCH') {
    const index = orders.findIndex(o=>'orders/'+o.id===path)
    const order = orders[index]
    if (order && order.status===body.from && allowed[order.status]?.includes(body.to)) {
      orders[index] = {...order,status:body.to}
      return
    }
  }
  throw Error('Unavailable in the static preview')
}
