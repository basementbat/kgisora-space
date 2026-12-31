import { defineConfig } from 'astro/config'
import react from '@astrojs/react'
import path from 'node:path'

export default defineConfig({
  output:'static',
  outDir:'./site',
  build:{format:'file'},
  devToolbar:{enabled:false},
  integrations:[react()],
  vite:{plugins:[{
    name:'local-articles',
    configureServer(server){
      const dirs=['articles','content'].map(d=>path.resolve(d).replaceAll('\\','/')+'/')
      server.watcher.add(dirs)
      server.watcher.on('all',(_event,file)=>{
        if(dirs.some(d=>file.replaceAll('\\','/').startsWith(d))) server.ws.send({type:'full-reload'})
      })
      server.middlewares.use((req,_res,next)=>{
        req.url=req.url?.replace(/^\/index\.html(?=\?|$)/,'/').replace(/^\/(archive|about|post-[a-z0-9-]+)\.html(?=\?|$)/,'/$1')
        next()
      })
    }
  }]} 
})
