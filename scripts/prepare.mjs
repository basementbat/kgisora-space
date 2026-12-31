import fs from 'node:fs'
fs.mkdirSync('public/math',{recursive:true})
for(const name of ['dist/fonts','dist/katex.min.css','LICENSE']){
  const to='public/math/'+name.replace('dist/','')
  fs.cpSync('node_modules/katex/'+name,to,{recursive:true})
}
