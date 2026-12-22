import {build} from "esbuild"
import {mkdir,copyFile} from "node:fs/promises"
const source = "trials/dot-check"
const dest = "dist/trials/dot-check"
await mkdir(dest,{recursive:true})
for(const name of ["demo","embed"]){
  await build({entryPoints:[source+"/"+name+".tsx"],outfile:dest+"/"+name+".js",bundle:true,format:"iife",target:"es2020",minify:true,jsx:"automatic",define:{"process.env.NODE_ENV":'"production"'},legalComments:"eof"})
}
for(const name of ["index.html","demo.html","page.css"]) await copyFile(source+"/"+name,dest+"/"+name)
