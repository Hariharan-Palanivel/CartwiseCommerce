import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'


const modules = resolve(process.argv[2] || 'node_modules')

const {build} = await import(pathToFileURL(resolve(modules,'vite/dist/node/index.js')))
const base = '/CartwiseCommerce/'
await build({
  root: 'web', base, configFile:false, envDir:false,
  publicDir:false,
  resolve:{alias:Object.fromEntries(['react','react-dom','lucide-react'].map(name=>[name,resolve(modules,name).replaceAll('\\','/')]))},
  build:{outDir:'../docs',emptyOutDir:false,modulePreload:false,sourcemap:false},
  plugins:[{
    name:'static-cartwise',
    enforce:'pre',
    transform(source,id) {
      if (!id.endsWith('/web/main.jsx')) return
      // Keep the local app unchanged. Fail closed if its adapter boundary moves.
      const start = source.indexOf('async function request(')
      const end = source.indexOf('function Quantity(')
      if (start<0 || end<=start || !source.includes('Demo store · Simulated checkout · No real payments'))
        throw Error('Review the static adapter against web/main.jsx')
      const ui = source.slice(0,start) + "import {request} from '../preview/store.js'\n" + source.slice(end)
      if (/fetch\s*\(|\/api\//.test(ui)) throw Error('Unexpected network code')
      return ui.replace('Demo store · Simulated checkout · No real payments',
        'Static portfolio preview · Fictional products · Simulated checkout only · No payments · Reload to reset')
    },
    transformIndexHtml(html) {
      return html.replace('Demo store','Static portfolio preview').replace(' style="margin:0"','')
        .replace('<head>',`<head>
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src data:; connect-src 'none'; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="data:,">`)
    },
    generateBundle(_,bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type==='asset' && file.fileName.endsWith('.css')) file.source+='body{margin:0}'
      }
    }
  }]
})

