import {Star,More} from './Shell'
import type {Site,Entry} from '../markdown/library'
import {renderMarkdown} from '../markdown/render'
type Props={site:Site;body:string;post?:Entry;newer?:Entry;older?:Entry}
function Sibling({post,text}:{post?:Entry;text:string}){
  return post?<a href={post.url}><small>{text}</small>{post.title}</a>:<span/>
}
export default function Reading({site:s,body,post,newer,older}:Props){
  const {headings,html}=renderMarkdown(body,post?.poem)
  return <article className={post?'reading':'reading about'}>
    <div className="mast">
      {post&&<div className="meta"><a href={'archive.html?category='+post.category}>{post.label}</a><time dateTime={post.date}>{post.date.replaceAll('-','.')}</time></div>}
      <h1>{post?.title??s.aboutTitle}</h1>
      {post?.subtitle&&<p>{post.subtitle}</p>}<Star/>
    </div>
    <div className={post?.poem?'prose poem':'prose'}>
      {headings.length>1&&<details><summary>{s.toc}</summary>{headings.map(h=><a key={h.id} href={'#'+h.id} className={'level-'+h.level}>{h.label}</a>)}</details>}
      <div dangerouslySetInnerHTML={{__html:html}}/>
    </div>
    {post&&<><div className="siblings"><Sibling post={newer} text={s.newer}/><Sibling post={older} text={s.older}/></div><More site={s}/></>}
  </article>
}
