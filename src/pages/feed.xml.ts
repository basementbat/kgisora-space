import {library} from '../markdown/library'
import {renderMarkdown} from '../markdown/render'
const xml=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function GET(){
  const {site,posts}=library()
  const base=site.baseUrl?site.baseUrl.replace(/\/+$/,'')+'/':''
  const items=posts.map(p=>`<item>
    <title>${xml(p.title)}</title><link>${xml(base+p.url)}</link>
    <guid isPermaLink="false">${p.id}</guid><category>${xml(p.label)}</category>
    <pubDate>${new Date(p.date).toUTCString()}</pubDate>
    <description>${xml(renderMarkdown(p.body,p.poem).html)}</description>
  </item>`)
  return new Response(`<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0"><channel><title>${xml(site.name)}</title>
<link>${xml(base+'index.html')}</link><description>${xml(site.description)}</description>
${items.join('\n')}</channel></rss>`,{headers:{'Content-Type':'application/rss+xml; charset=utf-8'}})
}
