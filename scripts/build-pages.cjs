/* Genera únicamente la vista pública de revisión para GitHub Pages. */
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process');
const root=path.resolve(__dirname,'..'),out=path.join(root,'site-preview');
const php=process.platform==='win32'?path.join(root,'.tools/php/php.exe'):'php';
const publicCatalog=path.join(root,'assets/data/catalogo-demo.json');
if(fs.existsSync(path.join(root,'private/config.php'))&&fs.existsSync(php)){
 const args=process.platform==='win32'?['-n','-d','extension_dir='+path.join(root,'.tools/php/ext'),'-d','extension=pdo_sqlite','-d','extension=pdo_mysql']:[];
 const exported=JSON.parse(cp.execFileSync(php,[...args,path.join(root,'scripts/export-catalog.php')],{cwd:root,encoding:'utf8',windowsHide:true}));
 const publicUnits=exported.filter(u=>u.published).map(({source_url,version,product_id,...u})=>u);
 fs.mkdirSync(path.dirname(publicCatalog),{recursive:true});fs.writeFileSync(publicCatalog,JSON.stringify(publicUnits,null,2));
}
if(!fs.existsSync(publicCatalog))throw Error('Falta assets/data/catalogo-demo.json. Exportar el catálogo público antes de publicar.');
fs.mkdirSync(out,{recursive:true});
// No copia app/, api/, private/, scripts/, investigaciones, licencias de compra o bases.
fs.cpSync(path.join(root,'assets'),path.join(out,'assets'),{recursive:true,filter:src=>!src.endsWith('.png')||!src.includes(path.join('images','mejoradas'))});
// La muestra incluye el catálogo público en el módulo: evita otra petición al abrir.
const demoPath=path.join(out,'assets/js/demo-pages.js');
const demoSource=fs.readFileSync(demoPath,'utf8');
const bundledCatalog=JSON.stringify(JSON.parse(fs.readFileSync(publicCatalog,'utf8')));
const demoBuilt=demoSource.replace(/const catalog=fetch[^\n]+;/,()=> 'const catalog=Promise.resolve('+bundledCatalog+');');
if(demoBuilt===demoSource)throw Error('No se pudo incluir el catálogo público en la muestra.');
fs.writeFileSync(demoPath,demoBuilt);
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
html=html.replace('<script src="assets/js/alojamientos.js','<script src="assets/js/demo-pages.js?v=2" defer></script>\n  <script src="assets/js/alojamientos.js');
html=html.replaceAll('href="/"','href="./"');
html=html.replace('</head>','<meta name="robots" content="noindex,nofollow">\n<link rel="stylesheet" href="assets/css/demo-pages.css">\n</head>');
html=html.replace('<body class="sierras">','<body class="sierras"><aside class="sc-demo-notice">VISTA DE DISEÑO · Las fechas de esta muestra no indican disponibilidad real.</aside>');
html=html.replace('<section id="unit-gallery-info"','<p class="sc-demo-calendar-note">Fechas de muestra. Consultá la disponibilidad real con el complejo.</p><section id="unit-gallery-info"');
fs.writeFileSync(path.join(out,'index.html'),html);fs.writeFileSync(path.join(out,'.nojekyll'),'');
const codePath=path.join(out,'assets/js/alojamientos.js');let code=fs.readFileSync(codePath,'utf8');
code=code.replaceAll('src="/','src="').replaceAll("img.src='/'+","img.src=");
code=code.replace('<i></i> Disponible','<i></i> Fecha de ejemplo').replace("'disponible'","'fecha de ejemplo, sin verificar'");
fs.writeFileSync(codePath,code);
fs.mkdirSync(path.join(out,'gestion'),{recursive:true});
let login=fs.readFileSync(path.join(root,'gestion/index.html'),'utf8');
login=login.replaceAll('="/assets/','="../assets/').replaceAll('href="/"','href="../"');
login=login.replace('<script src="../assets/js/panel.js" defer></script>','<script src="../assets/js/login-demo.js" defer></script>');
login=login.replace('Tu clave de acceso','Vista de diseño del acceso').replace('placeholder="Ingresá tu clave"','placeholder="Acceso de muestra, sin conexión"').replace('type="password" autocomplete="current-password" required','type="password" autocomplete="off"');
fs.writeFileSync(path.join(out,'gestion/index.html'),login);
fs.writeFileSync(path.join(out,'assets/js/login-demo.js'),"document.querySelector('#login-form').addEventListener('submit',event=>{event.preventDefault();document.querySelector('#password').value='';document.querySelector('#status').textContent='Esta es una vista de diseño. El panel de ocupaciones no está conectado en GitHub Pages.';document.querySelector('#status').classList.add('error');});");
fs.writeFileSync(path.join(out,'robots.txt'),'User-agent: *\nDisallow: /\n');
console.log('Vista de revisión lista en site-preview/. Siete galerías; sin PHP, claves, sesiones ni ocupaciones reales.');
