const express = require('express')
const path = require('node:path')
const {check,exact,price,transitions} = require('./domain')
const {memory,database} = require('../db/store')

function appFor(store) {
  const app = express()
  app.disable('x-powered-by')
  app.use('/api',express.json({limit:'8kb'}), (req,res,next) => {
    res.set('Cache-Control','no-store')
    next()
  })
  app.get('/api/products',async (_,res) => res.json(await store.products()))
  app.get('/api/orders',async (_,res) => res.json(await store.orders()))
  app.post('/api/orders',async (req,res) => {
    const order = price(req.body,await store.products())
    res.status(201).json(await store.add(order))
  })
  app.patch('/api/orders/:id',async (req,res) => {
    check(/^[1-9]\d{0,9}$/.test(req.params.id) && exact(req.body,['from','to']))
    const {from,to} = req.body
    check(typeof from === 'string' && Object.hasOwn(transitions,from) && transitions[from].includes(to),'Invalid status change')
    check(await store.change(Number(req.params.id),from,to),'Order missing or changed. Refresh orders.',409)
    res.sendStatus(204)
  })
  app.use(express.static(path.join(__dirname,'../dist')))
  app.use((err,req,res,next) => {
    const code = err.publicStatus || (err.status === 413 ? 413 : err.status === 400 ? 400 : 500)
    res.status(code).json({error:err.publicStatus ? err.message : code === 500 ? 'Store unavailable' : 'Invalid request body'})
  })
  return app
}
if (require.main === module) {
  const mode = process.env.STORE || 'memory'
  if (!['memory','mysql'].includes(mode)) throw new Error('Unknown STORE')
  const port = Number(process.env.PORT || 3000)
  appFor(mode === 'mysql' ? database() : memory()).listen(port,'127.0.0.1',
    () => console.log(`Cartwise (${mode}) http://127.0.0.1:${port}`))
}
module.exports = appFor
