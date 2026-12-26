function check(ok, message = 'Invalid order details', status = 400) {
  if (!ok) throw Object.assign(new Error(message), {publicStatus: status})
}

function exact(value, keys) {
  return value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value,k))
}

function price(body, products) {
  check(exact(body,['items']))
  const {items} = body
  check(Array.isArray(items) && items.length && items.length <= 20, 'Choose 1–20 different products')
  const seen = new Set()
  let total = 0
  const lines = items.map(item => {
    check(exact(item,['id','quantity']))
    const {id,quantity} = item
    const product = products.find(p => p.id === id)
    check(product && !seen.has(id), 'Unknown or repeated product')
    seen.add(id)
    check(Number.isInteger(quantity) && quantity >= 1 && quantity <= 10, 'Quantity must be 1–10')
    const {name,cents} = product
    total += quantity * cents
    check(Number.isSafeInteger(total) && cents > 0 && Number.isSafeInteger(cents), 'Invalid catalogue price', 500)
    return {id,name,cents,quantity}
  })
  return {lines,total,status:'Placed'}
}
const transitions = {Placed:['Packed','Cancelled'], Packed:['Completed','Cancelled']}
module.exports = {check,exact,price,transitions}
