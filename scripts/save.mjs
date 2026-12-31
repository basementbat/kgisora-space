import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {articles,content,root,read,scan,serialize,splitMarkdown,validate} from '../src/markdown/library.ts'

export const output=path.join(root,'site')
const revision=data=>createHash('sha256').update(JSON.stringify(data)).digest('hex')
export function snapshot(){
  const {data}=scan()
  return {data,version:revision(data)}
}
export function build(){
  execFileSync(process.execPath,['scripts/prepare.mjs'],{windowsHide:true})
  execFileSync(process.execPath,['node_modules/astro/bin/astro.mjs','build'],{
    windowsHide:true,env:{...process.env,ASTRO_TELEMETRY_DISABLED:'1'},stdio:'inherit'
  })
}
export function save(data,version){
  const {data:old,files}=scan()
  if(version!==revision(old))throw Error('其他窗口或文件已修改，请复制改动后刷新重试。')
  validate(data)
  if(old.posts.some(p=>!data.posts.some(q=>q.id===p.id)))throw Error('文章清单已变化，请刷新重试。')
  const backup=path.join(root,'backups',new Date().toISOString().replaceAll(':','-'))
  for(const dir of [articles,content])fs.cpSync(dir,path.join(backup,path.basename(dir)),{recursive:true})
  const changes=new Map()
  for(const p of data.posts){
    const previous=old.posts.find(q=>q.id===p.id)
    if(previous&&JSON.stringify(previous)===JSON.stringify(p))continue
    const file=files.get(p.id)??path.join(articles,p.id+'.md')
    if(!previous&&fs.existsSync(file))throw Error('文件名重复：'+file)
    const extra=previous?splitMarkdown(read(file)).meta:{}
    changes.set(file,serialize(p,extra))
  }
  for(const key of ['site','categories']){
    if(JSON.stringify(old[key])!==JSON.stringify(data[key]))
      changes.set(path.join(content,key+'.json'),JSON.stringify(data[key],null,2)+'\n')
  }
  if(old.about!==data.about)changes.set(path.join(content,'about.md'),data.about)
  const written=[]
  try{
    for(const [file,text] of changes){
      fs.writeFileSync(file+'.tmp',text,{flag:'wx'})
      fs.renameSync(file+'.tmp',file)
      written.push(file)
    }
    const next=snapshot()
    build()
    return next
  }catch(error){
    for(const file of written){
      const original=path.join(backup,path.relative(root,file))
      if(fs.existsSync(original))fs.copyFileSync(original,file)
      else fs.renameSync(file,path.join(backup,'unsaved-'+path.basename(file)))
    }
    build()
    throw error
  }
}
