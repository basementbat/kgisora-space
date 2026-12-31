import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import {parseArticle,published,scan,serialize,splitMarkdown,validate} from '../src/markdown/library.ts'
import {renderMarkdown} from '../src/markdown/render.ts'

test('递归扫描、按日期倒序、保留同日文章、剔除草稿',t=>{
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'kgisora-unit-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  fs.cpSync('content',path.join(dir,'content'),{recursive:true})
  const a=path.join(dir,'articles')
  fs.mkdirSync(path.join(a,'子目录'),{recursive:true})
  fs.writeFileSync(path.join(a,'子目录','随笔.md'),'---\ndate: 2026-10-01\n---\n# 中文标题\n正文')
  fs.writeFileSync(path.join(a,'first.md'),'---\ndate: 2026-10-01\n---\n首篇')
  fs.writeFileSync(path.join(a,'2022-01-01-old.md'),'# 旧文\n正文')
  fs.writeFileSync(path.join(a,'draft.md'),'---\ndate: 2031-01-01\ndraft: true\n---\n草稿')
  const data=scan(dir).data
  assert.equal(data.posts.length,4)
  const visible=published(data)
  assert.deepEqual(visible.posts.map(p=>p.date),['2026-10-01','2026-10-01','2022-01-01'])
  assert.equal(visible.posts.find(p=>p.title==='中文标题')?.body,'正文')
  assert.equal(visible.posts[2].title,'旧文')
})
test('无文件头时使用本地修改日期和文件名',()=>{
  const p=parseArticle('文章.md','正文',new Date(2026,5,2),[])
  assert.equal(p.date,'2026-06-02')
  assert.equal(p.title,'文章')
})
test('保存时保留自定义字段与多行正文',()=>{
  const p=parseArticle('note.md','---\r\ntitle: 示例\r\ncategory: 甲\r\n---\r\n第一行\n第二行',new Date(),[{name:'甲',id:'a'}])
  assert.equal(p.category,'a')
  const result=splitMarkdown(serialize(p,{tags:['笔记']}))
  assert.deepEqual(result.meta.tags,['笔记'])
  assert.equal(result.body,'第一行\n第二行')
})
test('移除栏目时文章保留，栏目数量可以扩充',()=>{
  const data=scan().data
  data.categories=Array.from({length:16},(_,i)=>({id:'new'+i,name:'栏目'+i}))
  const posts=published(data).posts
  assert.ok(posts.every(p=>p.category==='_'))
  assert.equal(posts.length,data.posts.filter(p=>!p.draft).length)
})
test('日期无效、路径越界、重复编号时报错',()=>{
  const data=scan().data
  const p=parseArticle('note.md','正文',new Date(),[])
  for(const posts of [[p,p],[{...p,id:'../file'}],[{...p,date:'2026-02-30'}]])assert.throws(()=>validate({...data,posts}))
})
test('Markdown 标题、目录、公式、诗行与原始 HTML 转义',()=>{
  const {html,headings}=renderMarkdown('## 开篇\n\n$x^2$\n\n### 小节\n\n<script>alert()</script>')
  assert.equal(headings.length,2)
  assert.match(html,/class="katex"/)
  assert.match(html,/id="part-2"/)
  assert.ok(!html.includes('<script>'))
  assert.match(renderMarkdown('甲\n乙',true).html,/<br>/)
})
