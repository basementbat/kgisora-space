// Keep the output a classic script so it also runs from file://.
import {transformWithOxc} from 'vite'
import source from '../client/interactions.ts?raw'
export async function GET(){
  const {code}=await transformWithOxc(source,'interactions.ts')
  return new Response(code,{headers:{'Content-Type':'text/javascript; charset=utf-8'}})
}
