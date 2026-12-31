import {Arrow,More,Star} from './Shell'
import type {Site,Category,Entry} from '../markdown/library'

type Props={site:Site; categories:Category[]; posts:Entry[]; archive?:boolean}
function Row({post:p,hidden=false}:{post:Entry;hidden?:boolean}){
  return <a hidden={hidden} className="row" href={p.url} data-cat={p.category}>
    <time dateTime={p.date}>{p.date.replaceAll('-','.')}</time>
    <span className="category">{p.label}</span><span className="title">{p.title}</span><Arrow/>
  </a>
}
export default function Listing({site:s,categories,posts,archive}:Props){
  const Heading=archive?'h1':'h2'
  const years=new Map<string,Entry[]>()
  const totals=new Map<string,number>()
  const recent=posts.filter(p=>{
    const year=p.date.slice(0,4)
    if(!years.has(year))years.set(year,[])
    years.get(year)!.push(p)
    const count=(totals.get(p.category)??0)+1
    totals.set(p.category,count)
    return count<=s.homeLimit
  })
  return <section className={archive?'container listing archive':'container listing'} id={archive?undefined:'recent'} data-limit={archive?undefined:s.homeLimit}>
    <div className="section-heading">
      <Heading>{archive?s.archive:s.recent}<Star/></Heading>
      <div className="filters" role="group" aria-label={s.category}>
        {[{id:'',name:s.all},...categories].map(c=><button key={c.id} className="cut" data-id={c.id} aria-pressed={!c.id}>{c.name}</button>)}
      </div>
    </div>
    {archive?[...years].map(([year,items])=><section key={year} className="year"><h2>{year}</h2>{items.map(p=><Row key={p.id} post={p}/>)}</section>):
      recent.map((p,i)=><Row key={p.id} post={p} hidden={i>=s.homeLimit}/>)}
    <p className="empty" hidden={!!posts.length}>{s.empty}</p>
    {!archive&&<More site={s}/>}
  </section>
}
