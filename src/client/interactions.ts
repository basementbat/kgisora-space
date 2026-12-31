const one = <T extends HTMLElement = HTMLElement>(selector:string) => document.querySelector<T>(selector)!
const menu = one('.menu')
function toggleMenu(open:boolean) {
  one('#nav').classList.toggle('open',open)
  menu.setAttribute('aria-expanded',String(open))
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(e.target instanceof Element&&!e.target.closest('.bar'))toggleMenu(false)})

type SearchItem={url:string;title:string;label:string;date:string;body:string}
const dialog = one<HTMLDialogElement>('dialog')
const input = one<HTMLInputElement>('dialog input')
const results = one('#results')
function showResults(){
  const q=input.value.trim().toLocaleLowerCase()
  results.replaceChildren()
  if(!q)return
  for(const p of (window as Window & {searchData?:SearchItem[]}).searchData??[]){
    const pos=p.body.toLocaleLowerCase().indexOf(q)
    if(pos<0 && ![p.title,p.label,p.date].some(t=>t.toLocaleLowerCase().includes(q)))continue
    const link=document.createElement('a')
    link.href=p.url
    const title=document.createElement('strong')
    const detail=document.createElement('small')
    title.textContent=p.title
    const start=Math.max(0,pos-18)
    detail.textContent=p.label+' · '+p.date+(pos>=0?'　'+(start?'…':'')+p.body.slice(start,start+70)+(p.body.length>start+70?'…':''):'')
    link.append(title,detail)
    results.append(link)
  }
  if(!results.childElementCount){
    const empty=document.createElement('p')
    empty.textContent=results.dataset.none??''
    results.append(empty)
  }
}
one('.find').onclick=()=>{toggleMenu(false);dialog.showModal();input.focus();input.select()}
one('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
input.oninput=showResults
input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)results.querySelector('a')?.click()}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')toggleMenu(false)
  if(e.key==='/'&&!dialog.open&&!e.ctrlKey&&!e.altKey&&!e.metaKey){
    e.preventDefault()
    one('.find').click()
  }
})
function setupFilters(list:HTMLElement){
  const buttons=[...list.querySelectorAll<HTMLButtonElement>('[data-id]')]
  function apply(){
    const selected=new URL(location.href).searchParams.get('category')
    const id=buttons.find(b=>b.dataset.id===selected)?.dataset.id||''
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(id===b.dataset.id)))
    let count=0
    const limit=Number(list.dataset.limit)||Infinity
    for(const row of list.querySelectorAll<HTMLElement>('.row')){
      row.hidden=!!(id && row.dataset.cat!==id)||count>=limit
      if(!row.hidden)count++
    }
    for(const group of list.querySelectorAll<HTMLElement>('.year'))group.hidden=!group.querySelector('.row:not([hidden])')
    one('.empty').hidden=count>0
    const archive=list.querySelector<HTMLAnchorElement>('[data-archive]')
    if(archive)archive.href='archive.html'+(id?'?category='+id:'')
  }
  buttons.forEach(b=>b.onclick=()=>{
    const url=new URL(location.href)
    if(b.dataset.id)url.searchParams.set('category',b.dataset.id)
    else url.searchParams.delete('category')
    try{history.replaceState(null,'',url);apply()}
    catch{location.href=url.href}
  })
  apply()
  window.addEventListener('popstate',apply)
}
const listing=document.querySelector<HTMLElement>('.listing')
if(listing)setupFilters(listing)
