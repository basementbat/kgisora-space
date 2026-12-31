import {library} from '../markdown/library'
export function GET(){
  const index=library().posts.map(({url,title,label,date,subtitle,body})=>({
    url,title,label,date,body:(subtitle+' '+body).replace(/\s+/g,' ')
  }))
  return new Response('window.searchData='+JSON.stringify(index)+';', {headers:{'Content-Type':'text/javascript; charset=utf-8'}})
}
