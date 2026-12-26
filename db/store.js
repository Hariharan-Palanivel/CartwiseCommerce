const products = require('./products.json')
const {price} = require('../api/domain')

function samples() {
  return [[2,5],[3,6]].map((ids,i) => ({
    ...price({items:ids.map(id => ({id,quantity:1}))},products),
    status:i ? 'Packed' : 'Completed'
  }))
}

function memory() {
  const orders = []
  function add(order) {
    const row = {...order,id:orders.length+1,created:new Date().toISOString()}
    orders.unshift(row)
    return row
  }
  samples().forEach(add)
  return {
    products: () => products,
    orders: () => orders,
    add,
    change(id,from,to) {
      const order = orders.find(o => o.id === id && o.status === from)
      if (!order) return false
      order.status = to
      return true
    }
  }
}

function database() {
  const {DB_USER:user, DB_PASSWORD:password, DB_NAME:database, DB_HOST:host} = process.env
  if (!user || !database) throw new Error('Set DB_USER and DB_NAME')
  const pool = require('mysql2/promise').createPool({user,password,database,host:host || '127.0.0.1',connectionLimit:5,timezone:'Z'})
  const run = async (sql,args = []) => (await pool.execute(sql,args))[0]
  return {
    run, close: () => pool.end(),
    products: () => run('SELECT id,name,category,description,cents FROM products ORDER BY id'),
    orders: () => run('SELECT id,items AS `lines`,total,status,created FROM orders ORDER BY id DESC'),
    async add(order) {
      const {insertId} = await run('INSERT INTO orders(items,total,status) VALUES(?,?,?)',
        [JSON.stringify(order.lines),order.total,order.status])
      return {...order,id:insertId}
    },
    async change(id,from,to) {
      return (await run('UPDATE orders SET status=? WHERE id=? AND status=?',[to,id,from])).affectedRows === 1
    }
  }
}
module.exports = {memory,database,samples}
