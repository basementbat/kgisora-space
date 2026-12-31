import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import type {Library,Article,Site} from '../markdown/library'
import {fields} from './fields'
const panels={site:'站点文案',categories:'栏目管理',posts:'文章管理',about:'关于我'}
type Panel=keyof typeof panels
type Snapshot={data:Library;version:string}
type Change=(patch:Partial<Library>)=>void
function CopyEditor({site,change}:{site:Site;change:Change}){
  const field=(key:keyof Site)=>{
    const value=site[key]
    const update=(v:string)=>change({site:{...site,[key]:key==='homeLimit'?Number(v):v}})
    return ['headline','description','quote'].includes(key)?
      <textarea rows={3} value={value} onChange={e=>update(e.target.value)}/>:
      <input type={key==='homeLimit'?'number':'text'} value={value} onChange={e=>update(e.target.value)}/>
  }
  return <><p>保存后刷新已打开的页面。图形标志单独管理。</p>
    {fields.map(([label,group])=><div key={label}><h2>{label}</h2><div className="grid">
      {Object.entries(group).map(([k,text])=><label key={k}>{text}{field(k as keyof Site)}</label>)}
    </div></div>)}</>
}
function Categories({data,change}:{data:Library;change:Change}){
  const list=data.categories
  function move(i:number,delta:number){
    const copy=[...list]
    copy.splice(i+delta,0,...copy.splice(i,1))
    change({categories:copy})
  }
  function remove(i:number){
    const cat=list[i]
    if(!confirm('移除栏目「'+cat.name+'」？文章将保留在未分类中。'))return
    change({categories:list.filter(c=>c!==cat),posts:data.posts.map(p=>p.category===cat.id?{...p,category:''}:p)})
  }
  return <><p>栏目按这里的顺序显示。修改名称不会改变文章链接。</p>
    <div id="cats">{list.map((cat,i)=><div key={cat.id} className="row">
      <input aria-label={'栏目 '+(i+1)} value={cat.name} onChange={e=>change({categories:list.map(c=>c===cat?{...c,name:e.target.value}:c)})}/>
      <button disabled={!i} onClick={()=>move(i,-1)}>上移</button>
      <button disabled={i===list.length-1} onClick={()=>move(i,1)}>下移</button>
      <button className="remove" onClick={()=>remove(i)}>移除</button>
    </div>)}</div>
    <button id="addcat" onClick={()=>change({categories:[...list,{id:'c-'+crypto.randomUUID(),name:''}]})}>＋ 添加栏目</button></>
}
function PostFields({data,p,change,saved}:{data:Library;p:Article;change:Change;saved:boolean}){
  const edit=(patch:Partial<Article>)=>change({posts:data.posts.map(a=>a===p?{...p,...patch}:a)})
  return <div id="post">
    <label>标题<input value={p.title} onChange={e=>edit({title:e.target.value})}/></label>
    <label>副标题<input value={p.subtitle} onChange={e=>edit({subtitle:e.target.value})}/></label>
    <div className="grid">
      <label>所属栏目<select value={p.category} onChange={e=>edit({category:e.target.value})}>
        <option value="">{data.site.uncategorized}</option>
        {data.categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
      </select></label>
      <label>日期<input type="date" value={p.date} onChange={e=>edit({date:e.target.value})}/></label>
      <label>按诗行换行<input type="checkbox" checked={p.poem} onChange={e=>edit({poem:e.target.checked})}/></label>
      <label>仅存为草稿<input type="checkbox" checked={p.draft} onChange={e=>edit({draft:e.target.checked})}/></label>
    </div>
    <label>正文 · Markdown<textarea value={p.body} onChange={e=>edit({body:e.target.value})}/></label>
    {saved&&!p.draft&&<a href={'/post-'+p.id+'.html'} target="_blank" rel="noopener">查看已生成的文章 ↗</a>}
  </div>
}
function Editor({initial}:{initial:Snapshot}){
  const [panel,setPanel]=useState<Panel>('site')
  const [data,setData]=useState(initial.data)
  const [version,setVersion]=useState(initial.version)
  const [selected,select]=useState(data.posts[0]?.id)
  const [status,setStatus]=useState('已就绪')
  const [dirty,setDirty]=useState(false)
  const [busy,setBusy]=useState(false)
  const post=data.posts.find(p=>p.id===selected)
  const change:Change=patch=>{setData({...data,...patch});setDirty(true);setStatus('尚未保存')}
  function create(){
    const d=new Date()
    const date=new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
    const id='p-'+crypto.randomUUID()
    change({posts:[{id,title:'',subtitle:'',date,category:data.categories[0]?.id??'',poem:false,draft:true,body:''},...data.posts]})
    select(id)
  }
  async function save(){
    if(!dirty||busy)return
    setBusy(true);setStatus('正在生成…')
    try{
      const res=await fetch('/content',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data,version})})
      if(!res.ok)throw Error(await res.text())
      const next:Snapshot=await res.json()
      setData(next.data);setVersion(next.version);setDirty(false);setStatus('已保存并生成')
    }catch(e){setStatus('保存失败，'+String(e))}
    finally{setBusy(false)}
  }
  useEffect(()=>{
    const warn=(e:BeforeUnloadEvent)=>{if(dirty){e.preventDefault()}}
    const key=(e:KeyboardEvent)=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();document.getElementById('save')?.click()}}
    window.addEventListener('beforeunload',warn)
    window.addEventListener('keydown',key)
    return ()=>{window.removeEventListener('beforeunload',warn);window.removeEventListener('keydown',key)}
  },[dirty])
  return <>
    <header><img width="106" src="brand/kgisora.svg" alt=""/><b>本地编辑</b>
      <span role="status" id="status" className={status.startsWith('保存失败')?'error':''}>{status}</span>
      <a href="/" target="_blank" rel="noopener">查看首页 ↗</a>
      <button id="save" disabled={!dirty||busy} onClick={save}>保存并生成</button>
    </header>
    <main inert={busy}>
      <nav>{(Object.keys(panels) as Panel[]).map(id=><button key={id} data-panel={id} className={id===panel?'active':''} onClick={()=>{setPanel(id);window.scrollTo(0,0)}}>{panels[id]}</button>)}</nav>
      <section id={panel}><h1>{panels[panel]}</h1>
        {panel==='site'&&<CopyEditor site={data.site} change={change}/>}
        {panel==='categories'&&<Categories data={data} change={change}/>}
        {panel==='about'&&<label>正文 · Markdown<textarea id="bio" rows={18} value={data.about} onChange={e=>change({about:e.target.value})}/></label>}
        {panel==='posts'&&<>
          <div className="row"><select id="choices" aria-label="选择文章" value={selected??''} onChange={e=>select(e.target.value)}>
            {data.posts.map(p=><option key={p.id} value={p.id}>{p.draft?'[草稿] ':''}{p.title||'无标题'}</option>)}
          </select><button id="new" onClick={create}>＋ 新建文章</button></div>
          {post&&<PostFields p={post} data={data} change={change} saved={!dirty}/>}
        </>}
      </section>
    </main>
  </>
}
const container=document.getElementById('root')!
fetch('/content').then(async res=>{
  if(!res.ok)throw Error(await res.text())
  const initial=await res.json()
  createRoot(container).render(<Editor initial={initial}/>)
}).catch(e=>{container.textContent=String(e)})

