import type { Site } from '../markdown/library'
export function Arrow(){
  return <svg className="arrow" aria-hidden="true" viewBox="0 0 28 16"><path d="M1 8h25M19 2q2 4 8 6-6 2-8 6"/></svg>
}
function Lens(){
  return <svg className="lens" aria-hidden="true" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
}
export function Star(){return <i className="star" aria-hidden="true"/>}
type Props={site:Site}
export function Header({site:s,page}:Props & {page:string}){
  const links=[['index',s.home],['archive',s.archive],['about',s.about],['friends',s.friends]]
  return <>
    <a className="skip" href="#main">{s.skip}</a>
    <header><div className="bar">
      <a href="index.html" className="brand" aria-label={s.name}><img width="146" height="50" src="brand/kgisora.svg" alt={s.name}/></a>
      <nav id="nav" aria-label={s.menu}>{links.map(([id,label])=>
        <a key={id} href={id+'.html'} aria-current={page===id?'page':undefined}>{label}</a>)}</nav>
      <button className="find cut" aria-label={s.search} aria-haspopup="dialog"><Lens/><span>{s.search}</span></button>
      <button className="menu" aria-label={s.menu} aria-controls="nav" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M1 5h22M1 12h22M1 19h22"/></svg></button>
    </div></header>
    <dialog aria-label={s.search}>
      <div className="search-control"><Lens/><input type="search" aria-label={s.search} placeholder={s.searchHint}/><button aria-label={s.close} className="close">×</button></div>
      <div id="results" aria-live="polite" data-none={s.noResults}/>
    </dialog>
  </>
}
export function Hero({site:s}:Props){
  return <section className="hero"><div className="container">
    <div className="eyebrow">{s.name}<span>{s.tagline}</span></div>
    <h1>{s.headline}</h1><p>{s.description}</p>
    <div className="actions"><a className="cut primary" href="#recent">{s.browse}<Arrow/></a><a className="outline" href="about.html">{s.aboutTitle}</a></div>
  </div></section>
}
export function Footer({site:s}:Props){
  return <footer><div className="container foot">
    <div className="signature"><a href="index.html"><img src="brand/kgisora-monogram.svg" width="49" height="49" alt=""/>{s.name}</a><small>{s.copyright.replaceAll('{name}',()=>s.name)}</small></div>
    <div className="quote">{s.quote}<small>{s.quoteSource}</small></div>
    <div className="footlinks"><a href="feed.xml">{s.rss}</a><a href="#top">{s.back}<Arrow/></a></div>
  </div></footer>
}
export function More({site}:Props){
  return <div className="more"><a className="outline" href="archive.html" data-archive="">{site.allPosts}<Arrow/></a></div>
}
