// Optional local smoke test. Uses an existing Playwright and Chrome installation.
const {chromium} = require('playwright')
const http = require('node:http')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const base = '/CartwiseCommerce/'
const files = new Map([[base,'index.html']])
for (const file of fs.readdirSync('docs/assets')) {
  assert.match(file,/^index-[\w-]+\.(js|css)$/)
  files.set(base+'assets/'+file,'assets/'+file)
}
assert.equal(files.size,3)
const server = http.createServer((req,res)=>{
  const file = files.get(req.url)
  if (!file) return res.writeHead(404).end()
  const types = {js:'application/javascript',css:'text/css',html:'text/html'}
  res.setHeader('Content-Type',types[file.split('.').pop()])
  res.end(fs.readFileSync('docs/'+file))
})

async function check(browser,width) {
  const context = await browser.newContext({viewport:{width,height:820},serviceWorkers:'block'})
  const page = await context.newPage()
  const origin = 'http://127.0.0.1:'+server.address().port
  const requests = [], errors = []
  await context.route('**/*',route=>{
    const req = route.request()
    const url = new URL(req.url())
    requests.push(url.pathname)
    if (url.origin!==origin || !files.has(url.pathname) || req.method()!=='GET') {
      errors.push('Unexpected request '+url.href)
      return route.abort()
    }
    return route.continue()
  })
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
  page.on('websocket',()=>errors.push('WebSocket'))
  page.setDefaultTimeout(4000)
  const button = name=>page.getByRole('button',{name,exact:true})
  const layout = async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width)
  const storage = async()=>{
    assert.deepEqual(await context.cookies(),[])
    assert.deepEqual(await page.evaluate(async()=>[localStorage.length,sessionStorage.length,(await indexedDB.databases()).length,(await caches.keys()).length]),[0,0,0,0])
  }
  await page.goto(origin+base)
  await button('Audio').waitFor()
  assert.equal(await page.locator('article').count(),9)
  assert.equal(await page.evaluate(()=>getComputedStyle(document.body).margin),'0px')
  await layout()
  await button('Audio').click()
  await page.getByRole('searchbox').fill('Loop')
  assert.equal(await page.locator('article').count(),1)
  await button('Add Loop Headphones to cart').press('Enter')
  await button('Increase Loop Headphones').click()
  await button('Cart 2').click()
  await page.getByText('$258.00').first().waitFor()
  await layout()
  await button('Decrease Loop Headphones').click()
  await button('Review checkout').click()
  await layout()
  await button('Place demo order').click()
  await page.getByText('Total $129.00').waitFor()
  await button('View orders').click()
  await button('Mark packed').click()
  await button('Complete order').click()
  await page.getByText('Completed',{exact:true}).waitFor()
  await layout()
  await button('Shop').click()
  await button('Add Loop Headphones to cart').click()
  await button('Cart 1').click()
  await button('Review checkout').click()
  await button('Place demo order').click()
  await button('View orders').click()
  await button('Cancel order').click()
  await page.getByText('Cancelled',{exact:true}).waitFor()
  await button('Shop').click()
  await button('Add Loop Headphones to cart').click()
  await button('Cart 1').waitFor()
  await storage()
  assert.deepEqual(requests.slice().sort(),[...files.keys()].sort())
  await page.reload()
  await button('Cart 0').waitFor()
  await button('Orders').click()
  await page.getByText('No demo orders yet.').waitFor()
  await storage()
  assert.deepEqual(requests.slice(3).sort(),[...files.keys()].sort())
  assert.deepEqual(errors,[])
  console.log(width,'passed',requests)
  await context.close()
}

async function run() {
  await new Promise(done=>server.listen(0,'127.0.0.1',done))
  let browser
  try {
    browser = await chromium.launch({channel:'chrome',args:['--disable-background-networking']})
    for (const width of [1280,375,320]) await check(browser,width)
  } finally {
    await browser?.close()
    server.close()
  }
}
run().catch(e=>{console.error(e);process.exitCode=1})
