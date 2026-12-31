import {build} from 'vite'
export async function bundleEditor(){
  await build({
    configFile:false,publicDir:false,logLevel:'error',
    define:{'process.env.NODE_ENV':'"production"'},
    build:{lib:{entry:'src/editor/App.tsx',formats:['iife'],name:'LocalEditor',fileName:()=> 'editor.js'},
      outDir:'.astro/local-editor',emptyOutDir:true}
  })
}
