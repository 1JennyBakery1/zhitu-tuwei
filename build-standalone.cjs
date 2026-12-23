const fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,p),'utf8');
const data=p=>'data:image/'+(p.endsWith('.svg')?'svg+xml':'webp')+';base64,'+fs.readFileSync(path.join(__dirname,p)).toString('base64');
const inline=s=>s.replace(/(?:\.\.\/)?(assets\/[a-z0-9_-]+\.(?:svg|webp))/gi,(_,file)=>data(file));
let html=read('index.html').replace(/<link rel="stylesheet" href="(src\/[^"<>]+\.css)(?:\?v=[\d.]+)?">/g,(_,p)=>'<style>'+inline(read(p))+'</style>');
html=inline(html).replace(/<script src="([^"<>?]+)(?:\?v=[\d.]+)?"><\/script>/g,(_,p)=>{
 let s=(p==='src/pilot.js'||p==='src/iso-renderer.js'||p==='src/dive-renderer.js')?inline(read(p)):read(p);
 if(p.includes('sheetjs'))s='/*! SheetJS CE 0.20.3 · https://sheetjs.com\n'+read('vendor/LICENSE-SheetJS.txt')+'\n*/\n'+s;
 return '<script>\n'+s.replace(/<\/script/gi,'<\\/script')+'\n</script>';
});
const dest=path.join(__dirname,'dist','知途突围.html');fs.mkdirSync(path.dirname(dest),{recursive:true});fs.writeFileSync(dest,html);console.log(dest,fs.statSync(dest).size,'bytes');
