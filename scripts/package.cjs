const fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),target=path.join(root,'entrega','hosting');
fs.mkdirSync(path.join(target,'public_html'),{recursive:true});
// Lista permitida. No copia bases, claves, sesiones, runtimes, pruebas ni investigación.
for(const name of ['assets','api','gestion']) fs.cpSync(path.join(root,name),path.join(target,'public_html',name),{recursive:true});
fs.copyFileSync(path.join(root,'index.html'),path.join(target,'public_html/index.html'));
fs.copyFileSync(path.join(root,'public.htaccess'),path.join(target,'public_html/.htaccess'));
fs.cpSync(path.join(root,'app'),path.join(target,'app'),{recursive:true});
const php=process.env.PHP_BINARY || (process.platform==='win32'?path.join(root,'.tools/php/php.exe'):'php');
const args=process.platform==='win32'?['-n','-d','extension_dir='+path.join(root,'.tools/php/ext'),'-d','extension=pdo_sqlite','-d','extension=pdo_mysql']:[];
const catalog=JSON.parse(execFileSync(php,[...args,path.join(root,'scripts/export-catalog.php')],{cwd:root,windowsHide:true,encoding:'utf8'}));
fs.writeFileSync(path.join(target,'app/catalog-seed.json'),JSON.stringify(catalog,null,2));
fs.mkdirSync(path.join(target,'scripts'),{recursive:true});
for(const name of ['setup.php','import-photos.php','export-catalog.php'])fs.copyFileSync(path.join(root,'scripts',name),path.join(target,'scripts',name));
for(const name of ['GUIA-INSTALACION.md','GUIA-DUENOS.md'])fs.copyFileSync(path.join(root,name),path.join(target,name));
console.log('Paquete para hosting preparado en entrega/hosting. Sin credenciales ni base de datos.');
