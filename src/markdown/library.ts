import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
import {parse, stringify} from 'yaml'
import type settings from '../../content/site.json'

export type Site = typeof settings
export interface Category { id:string; name:string }
export interface Article {
  id:string; title:string; subtitle:string; category:string; date:string
  poem:boolean; draft:boolean; body:string
}
export interface Library { site:Site; categories:Category[]; about:string; posts:Article[] }
export interface Entry extends Article { url:string; label:string }
export const root = process.cwd()
export const content = path.join(root,'content')
export const articles = path.join(root,'articles')
export const read = (file:string) => fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')
const front = /^---[ \t]*\r?\n([\s\S]*?)^---[ \t]*\r?\n?/m
export function splitMarkdown(source:string) {
  const match=source.startsWith('---') ? source.match(front) : null
  if(!match || match.index!==0) return {meta:{},body:source}
  const meta=parse(match[1])??{}
  if(typeof meta!=='object'||Array.isArray(meta))throw Error('文件头需要 YAML 键值对')
  return {meta,body:source.slice(match[0].length)}
}
function localDate(d:Date){
  return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
export function parseArticle(filename:string,source:string,modified:Date,categories:Category[]):Article{
  const {meta,body}=splitMarkdown(source)
  const stem=path.basename(filename,path.extname(filename))
  const first=body.match(/^\s*#\s+([^\r\n]+)\r?\n?/)
  const date=String(meta.date??stem.match(/^\d{4}-\d\d-\d\d/)?.[0]??localDate(modified))
  const title=String(meta.title??first?.[1]??stem).trim()
  const category=String(meta.category??'')
  const id=meta.slug??(/^[a-z0-9][a-z0-9-]{0,79}$/.test(filename.slice(0,-3)) ? stem :
    'md-'+createHash('sha256').update(filename.replaceAll('\\','/')).digest('hex').slice(0,20))
  for(const k of ['draft','poem'])if(k in meta && typeof meta[k]!=='boolean')throw Error(k+' 请用 true 或 false')
  return {id,title,subtitle:String(meta.subtitle??''),date,
    category:categories.find(c=>c.id===category || c.name===category)?.id??category,
    poem:meta.poem??false,draft:meta.draft??false,
    body:first&&first[1].trim()===title?body.slice(first[0].length):body}
}
export function serialize(p:Article,extra:Record<string,unknown>={}){
  const {id,body,title,date,category,subtitle,poem,draft}=p
  return '---\n'+stringify({...extra,slug:id,title,date,category,subtitle,poem,draft})+'---\n'+body
}
export function validate({site,categories,posts,about}:Library){
  for(const items of [categories,posts]){
    const ids=new Set<string>()
    for(const {id} of items){
      if(typeof id!=='string'||!/^[a-z0-9][a-z0-9-]{0,79}$/.test(id)||ids.has(id))
        throw Error('编号重复或不合法，请检查 slug：'+id)
      ids.add(id)
    }
  }
  if(!site.name.trim()||!Number.isInteger(site.homeLimit)||site.homeLimit<1)throw Error('请填写站名和有效首页篇数')
  if(typeof about!=='string'||Object.entries(site).some(([k,v])=>k!=='homeLimit'&&typeof v!=='string'))throw Error('文案格式有误')
  if(site.baseUrl&&!/^https?:\/\/[^?#\s]+$/.test(site.baseUrl))throw Error('站点地址须以 http:// 或 https:// 开头')
  if(categories.some(c=>!c.name.trim())||new Set(categories.map(c=>c.name.trim())).size!==categories.length)throw Error('栏目名称不能为空或重复')
  for(const p of posts){
    if(!p.title.trim()||typeof p.body!=='string'||!/^\d{4}-\d\d-\d\d$/.test(p.date)||
      !Number.isFinite(Date.parse(p.date))||new Date(p.date).toISOString().slice(0,10)!==p.date)
      throw Error('请检查标题和日期（YYYY-MM-DD）：'+p.id)
  }
}
export function scan(dir=root){
  const config=(name:string)=>read(path.join(dir,'content',name))
  const site:Site=JSON.parse(config('site.json'))
  const categories:Category[]=JSON.parse(config('categories.json'))
  const folder=path.join(dir,'articles')
  const files=new Map<string,string>()
  const posts:Article[]=[]
  function visit(parent:string){
    for(const file of fs.readdirSync(parent,{withFileTypes:true})){
      const filename=path.join(parent,file.name)
      if(file.isDirectory())visit(filename)
      if(!file.isFile()||!file.name.toLowerCase().endsWith('.md'))continue
      try{
        const p=parseArticle(path.relative(folder,filename),read(filename),fs.statSync(filename).mtime,categories)
        if(files.has(p.id))throw Error('slug 与 '+files.get(p.id)+' 重复')
        files.set(p.id,filename)
        posts.push(p)
      }catch(e){throw Error(filename+' '+String(e))}
    }
  }
  visit(folder)
  const data={site,categories,about:config('about.md'),posts}
  validate(data)
  posts.sort((a,b)=>b.date.localeCompare(a.date)||a.id.localeCompare(b.id,'en'))
  return {data,files}
}
export function published(data:Library){
  const categories=[...data.categories]
  const posts:Entry[]=data.posts.filter(p=>!p.draft).map(p=>{
    const cat=categories.find(c=>c.id===p.category)
    return {...p,category:cat?.id??'_',label:cat?.name??data.site.uncategorized,url:'post-'+p.id+'.html'}
  })
  if(posts.some(p=>p.category==='_'))categories.push({id:'_',name:data.site.uncategorized})
  return {...data,categories,posts}
}
export const library=()=>published(scan().data)
