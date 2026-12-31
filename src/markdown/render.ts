import MarkdownIt from 'markdown-it'
import {katex} from '@mdit/plugin-katex'

const create=(breaks:boolean)=>new MarkdownIt({html:false,breaks}).use(katex,{throwOnError:false,strict:'ignore',trust:false})
const standard=create(false)
const verse=create(true)

export function renderMarkdown(source:string,poem=false){
  const md=poem?verse:standard
  const env={}
  const tokens=md.parse(source,env)
  const headings:{id:string;level:string;label:string}[]=[]
  for(const [i,t] of tokens.entries()){
    if(t.type!=='heading_open'||!['h2','h3'].includes(t.tag))continue
    const id='part-'+(headings.length+1)
    t.attrSet('id',id)
    headings.push({id,level:t.tag.slice(1),label:tokens[i+1].content})
  }
  return {html:md.renderer.render(tokens,md.options,env),headings}
}
