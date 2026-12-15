<?php
declare(strict_types=1);
if (PHP_SAPI!=='cli') { http_response_code(404); exit; }
$root=dirname(__DIR__); $private=$root.'/private';
$configFile=getenv('SIERRAS_CONFIG') ?: $private.'/config.php';
if (!is_dir(dirname($configFile))) mkdir(dirname($configFile),0700,true);
if (!is_file($configFile)) {
    $dir=dirname($configFile);
    $config=['dsn'=>'sqlite:'.$dir.'/sierras.sqlite','db_user'=>null,'db_password'=>null,'base_url'=>getenv('SIERRAS_BASE_URL') ?: 'http://127.0.0.1:4173','session_dir'=>$dir.'/sessions','secret'=>bin2hex(random_bytes(32))];
    file_put_contents($configFile,"<?php\nreturn ".var_export($config,true).";\n",LOCK_EX); @chmod($configFile,0600);
}
require $root.'/app/bootstrap.php';
$pdo=Sierras\db();
$pdo->exec('CREATE TABLE IF NOT EXISTS settings (name VARCHAR(60) PRIMARY KEY, value TEXT NOT NULL)');
$pdo->exec('CREATE TABLE IF NOT EXISTS units (id VARCHAR(50) PRIMARY KEY, name VARCHAR(120) NOT NULL, position INTEGER NOT NULL, description TEXT NOT NULL, full_description TEXT NOT NULL, beds VARCHAR(200) NOT NULL, capacity INTEGER NULL, published INTEGER NOT NULL DEFAULT 0, photos_json TEXT NOT NULL, amenities_json TEXT NOT NULL, source_url TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1)');
$pdo->exec('CREATE TABLE IF NOT EXISTS blocks (id VARCHAR(50) PRIMARY KEY, unit_id VARCHAR(50) NOT NULL, start_date VARCHAR(10) NOT NULL, end_date VARCHAR(10) NOT NULL, note VARCHAR(560) NOT NULL, version INTEGER NOT NULL DEFAULT 1, FOREIGN KEY(unit_id) REFERENCES units(id))');
$pdo->exec('CREATE TABLE IF NOT EXISTS login_attempts (address_key VARCHAR(64) PRIMARY KEY, failures INTEGER NOT NULL, last_attempt INTEGER NOT NULL)');
if ($pdo->getAttribute(PDO::ATTR_DRIVER_NAME)==='sqlite') { $pdo->exec('PRAGMA journal_mode=WAL'); $pdo->exec('CREATE INDEX IF NOT EXISTS blocks_dates ON blocks(unit_id,start_date,end_date)'); }
if (!Sierras\query("SELECT name FROM settings WHERE name='ready'")->fetch()) Sierras\query('INSERT INTO settings (name,value) VALUES (?,?)',['ready','0']);
if (!(int)Sierras\query('SELECT COUNT(*) FROM units')->fetchColumn()) {
    $seed=json_decode(file_get_contents($root.'/app/catalog-seed.json'),true,512,JSON_THROW_ON_ERROR);
    Sierras\transaction(function() use ($seed) { foreach ($seed as $u) Sierras\query('INSERT INTO units (id,name,position,description,full_description,beds,capacity,published,photos_json,amenities_json,source_url,version) VALUES (?,?,?,?,?,?,?,?,?,?,?,1)',[$u['id'],$u['name'],$u['position'],$u['description'],$u['full_description'],$u['beds'],$u['capacity'],$u['published']?1:0,json_encode($u['photos']),json_encode($u['amenities']),$u['source_url']]); });
}
if (Sierras\setting('admin_hash')==='' || in_array('--reset-password',$argv,true)) {
    $password=getenv('SIERRAS_ADMIN_PASSWORD') ?: rtrim(strtr(base64_encode(random_bytes(18)),'+/','-_'),'=');
    if (strlen($password)<12 || strlen($password)>72) throw new RuntimeException('La clave debe tener de 12 a 72 caracteres.');
    $hash=password_hash($password,PASSWORD_DEFAULT);
    if (Sierras\setting('admin_hash')==='') Sierras\query('INSERT INTO settings (name,value) VALUES (?,?)',['admin_hash',$hash]); else Sierras\set_setting('admin_hash',$hash);
    $access=dirname($configFile).'/acceso-admin.txt';
    file_put_contents($access,"Sierras Cabañas\nPanel: ".Sierras\config()['base_url']."/gestion/\nClave: ".$password."\nNo subir este archivo al directorio público.\n",LOCK_EX); @chmod($access,0600);
    echo "Acceso creado. Credencial guardada únicamente en: ".$access.PHP_EOL;
}
echo "Base preparada. No se cargaron ocupaciones ni se habilitó disponibilidad automáticamente.".PHP_EOL;
