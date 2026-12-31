import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {execFile} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {root} from './src/markdown/library.ts'
import {snapshot,save,build,output} from './scripts/save.mjs'
import {bundleEditor} from './scripts/editor-bundle.mjs'
const types={html:'text/html',css:'text/css',js:'text/javascript',svg:'image/svg+xml',png:'image/png',ico:'image/x-icon',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',xml:'application/xml',woff2:'font/woff2',woff:'font/woff',ttf:'font/ttf',avif:'image/avif'}
export function createEditor(){
  return http.createServer(async(req,res)=>{
    const host='127.0.0.1:'+req.socket.localPort
    const send=(code,text,type='text/plain')=>{
      res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY'})
      res.end(text)
    }
    try{
      if(req.headers.host!==host || (req.headers.origin && req.headers.origin!=='http://'+host))return send(403,'仅允许本机编辑')
      const url=new URL(req.url,'http://'+host)
      const file=decodeURIComponent(url.pathname)
      if(file==='/content' && req.method==='POST'){
        if(req.headers.origin!=='http://'+host || req.headers['content-type']!=='application/json')return send(403,'来源不匹配')
        let raw=''
        req.setEncoding('utf8')
        for await (const chunk of req){
          raw+=chunk
          if(raw.length>16000000)return send(413,'内容过大，请改用本地文件编辑。')
        }
        const {data,version}=JSON.parse(raw)
        return send(200,JSON.stringify(save(data,version)),'application/json')
      }
      if(req.method!=='GET')return send(405,'Method not allowed')
      if(file==='/content'){
        
        return send(200,JSON.stringify(snapshot()),'application/json')
      }
      const editorFiles=['/edit','/editor.js','/editor.css']
      const base=file==='/editor.js'?path.join(root,'.astro/local-editor'):editorFiles.includes(file)?path.join(root,'admin'):output
      const relative=file==='/'?'index.html':file==='/edit'?'editor.html':file.slice(1)
      const target=path.resolve(base,relative)
      const type=types[path.extname(target).slice(1).toLowerCase()]
      if(!target.startsWith(base+path.sep)||!type||!fs.statSync(target,{throwIfNoEntry:false})?.isFile())return send(404,'页面不存在')
      send(200,fs.readFileSync(target),type)
    }catch(error){send(400,error.message)}
  })
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  await bundleEditor()
  build()
  const server=createEditor()
  server.listen(0,'127.0.0.1',()=>{
    const url='http://127.0.0.1:'+server.address().port+'/edit'
    console.log('博客编辑器已启动。请在编辑期间保留此窗口，结束后关闭即可。\n'+url)
    if(process.platform==='win32')execFile('explorer.exe',[url],()=>{})
  })
}

