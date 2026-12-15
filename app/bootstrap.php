<?php
declare(strict_types=1);
namespace Sierras;

use PDO;
use RuntimeException;
use Throwable;

date_default_timezone_set('America/Argentina/Buenos_Aires');
const ROOT = __DIR__ . '/..';

final class Problem extends RuntimeException {
    public function __construct(public int $status, string $message) { parent::__construct($message); }
}
function config(): array {
    static $config;
    if ($config === null) {
        $file = getenv('SIERRAS_CONFIG') ?: ROOT . '/private/config.php';
        if (!is_file($file)) throw new Problem(503, 'La disponibilidad se está actualizando. Intentá nuevamente más tarde.');
        $config = require $file;
    }
    return $config;
}
function db(): PDO {
    static $pdo;
    if (!$pdo) {
        $c = config();
        $pdo = new PDO($c['dsn'], $c['db_user'] ?? null, $c['db_password'] ?? null, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC, PDO::ATTR_EMULATE_PREPARES=>false]);
        if ($pdo->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite') { $pdo->exec('PRAGMA foreign_keys=ON'); $pdo->exec('PRAGMA busy_timeout=5000'); }
    }
    return $pdo;
}
function query(string $sql, array $params=[]): \PDOStatement { $q=db()->prepare($sql); $q->execute($params); return $q; }
function setting(string $key): string { return (string)(query('SELECT value FROM settings WHERE name=?', [$key])->fetchColumn() ?: ''); }
function set_setting(string $key, string $value): void { query('UPDATE settings SET value=? WHERE name=?', [$value,$key]); }
function transaction(callable $fn): mixed {
    $sqlite = db()->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite';
    if ($sqlite) db()->exec('BEGIN IMMEDIATE'); else { db()->beginTransaction(); query("SELECT value FROM settings WHERE name='ready' FOR UPDATE"); }
    try { $value=$fn(); if ($sqlite) db()->exec('COMMIT'); else db()->commit(); return $value; }
    catch (Throwable $e) { if ($sqlite) db()->exec('ROLLBACK'); elseif (db()->inTransaction()) db()->rollBack(); throw $e; }
}
function json_response(array $data, int $status=200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store, private'); header('X-Content-Type-Options: nosniff');
    echo json_encode($data, JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR); exit;
}
function input(): array {
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 20000) throw new Problem(413, 'El contenido es demasiado largo.');
    if (!str_starts_with($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) throw new Problem(415, 'Formato de solicitud incorrecto.');
    $data=json_decode(file_get_contents('php://input'), true);
    if (!is_array($data)) throw new Problem(400, 'La solicitud no se pudo interpretar.');
    return $data;
}
function text(mixed $value, int $max=200): string {
    if (!is_string($value) || strlen($value)>$max*4 || preg_match('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', $value)) throw new Problem(422, 'Revisá el texto ingresado.');
    return trim($value);
}
function date_value(mixed $value): string {
    if (!is_string($value) || !preg_match('/^\d{4}-\d{2}-\d{2}$/D', $value)) throw new Problem(422, 'Indicá fechas válidas.');
    $d=\DateTimeImmutable::createFromFormat('!Y-m-d',$value);
    if (!$d || $d->format('Y-m-d')!==$value) throw new Problem(422, 'Indicá fechas válidas.');
    return $value;
}
function period(array $data, bool $public=false): array {
    $start=date_value($data['arrival'] ?? null); $end=date_value($data['departure'] ?? null);
    $nights=(int)(new \DateTimeImmutable($start))->diff(new \DateTimeImmutable($end))->format('%r%a');
    if ($end<=$start || $nights>366 || ($public && $start<date('Y-m-d'))) throw new Problem(422, 'La salida debe ser posterior al ingreso y la llegada no puede estar en el pasado.');
    return [$start,$end,$nights];
}
function guests(array $data): array {
    $adults=filter_var($data['adults'] ?? null,FILTER_VALIDATE_INT); $children=filter_var($data['children'] ?? 0,FILTER_VALIDATE_INT);
    if ($adults===false || $children===false || $adults<1 || $children<0 || $adults+$children>30) throw new Problem(422,'Revisá la cantidad de personas.');
    return [$adults,$children];
}
function units(bool $public=true): array {
    $rows=query('SELECT * FROM units'.($public?' WHERE published=1':'').' ORDER BY position')->fetchAll();
    return array_map(function($row) use ($public) {
        $row['photos']=json_decode($row['photos_json'],true) ?: []; $row['amenities']=json_decode($row['amenities_json'],true) ?: [];
        unset($row['photos_json'],$row['amenities_json']); $row['published']=(bool)$row['published']; $row['capacity']=$row['capacity']===null?null:(int)$row['capacity']; $row['version']=(int)$row['version'];
        if ($public) unset($row['source_url']); return $row;
    },$rows);
}
function available(array $data): array {
    [$start,$end]=period($data,true); [$adults,$children]=guests($data);
    if (setting('ready')!=='1') throw new Problem(503,'Estamos actualizando la disponibilidad. Volvé a intentar más tarde.');
    $occupied=query('SELECT DISTINCT unit_id FROM blocks WHERE start_date<? AND end_date>?',[$end,$start])->fetchAll(PDO::FETCH_COLUMN);
    return array_values(array_filter(units(),fn($u)=>!in_array($u['id'],$occupied,true) && ($u['capacity']===null || $u['capacity'] >= $adults+$children)));
}
function public_calendar(array $data): array {
    $id=text($data['unit_id'] ?? '',50); $month=text($data['month'] ?? '',7);
    if (!preg_match('/^\d{4}-\d{2}$/D',$month)) throw new Problem(422,'Elegí un mes válido.');
    $start=date_value($month.'-01'); $date=new \DateTimeImmutable($start);
    $current=new \DateTimeImmutable('first day of this month midnight');
    if ($date<$current || $date>$current->modify('+24 months')) throw new Problem(422,'Podés consultar los próximos 24 meses.');
    if (!array_filter(units(),fn($u)=>$u['id']===$id)) throw new Problem(404,'Ese alojamiento no está publicado.');
    $end=$date->modify('+1 month')->format('Y-m-d'); $ready=setting('ready')==='1';
    // Sólo noches ocupadas. Nunca referencias, datos de huéspedes o IDs internos.
    $periods=$ready?query('SELECT start_date,end_date FROM blocks WHERE unit_id=? AND start_date<? AND end_date>? ORDER BY start_date',[$id,$end,$start])->fetchAll():[];
    return ['unit_id'=>$id,'month'=>$month,'ready'=>$ready,'occupied'=>array_map(fn($p)=>['arrival'=>max($start,$p['start_date']),'departure'=>min($end,$p['end_date'])],$periods)];
}
function start_session(): void {
    if (session_status()===PHP_SESSION_ACTIVE) return;
    $dir=config()['session_dir']; if (!is_dir($dir)) mkdir($dir,0700,true);
    session_save_path($dir); session_name('sierras_admin');
    ini_set('session.use_strict_mode','1'); ini_set('session.use_only_cookies','1');
    session_set_cookie_params(['lifetime'=>0,'path'=>'/','secure'=>str_starts_with(config()['base_url'],'https://'),'httponly'=>true,'samesite'=>'Strict']); session_start();
    if (isset($_SESSION['last_seen']) && time()-$_SESSION['last_seen']>7200) { $_SESSION=[]; session_regenerate_id(true); }
    $_SESSION['csrf'] ??= bin2hex(random_bytes(24));
    if (!empty($_SESSION['admin']) && !hash_equals(hash('sha256',setting('admin_hash')),$_SESSION['password_version'] ?? '')) { $_SESSION=[]; session_regenerate_id(true); $_SESSION['csrf']=bin2hex(random_bytes(24)); }
}
function require_admin(): void {
    start_session(); if (empty($_SESSION['admin'])) throw new Problem(401,'Ingresá con tu clave para continuar.'); $_SESSION['last_seen']=time();
}
function require_origin(): void {
    $origin=$_SERVER['HTTP_ORIGIN'] ?? ''; $expected=rtrim(config()['base_url'],'/');
    if ($origin!==$expected) throw new Problem(403,'La solicitud no pertenece a este sitio.');
}
function require_csrf(): void {
    start_session(); require_origin();
    if (!hash_equals($_SESSION['csrf'],$_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) throw new Problem(403,'La sesión cambió. Recargá la página e intentá de nuevo.');
}
function login(array $data): array {
    require_csrf();
    $key=hash_hmac('sha256',$_SERVER['REMOTE_ADDR'] ?? 'local',config()['secret']);
    $attempt=query('SELECT * FROM login_attempts WHERE address_key=?',[$key])->fetch();
    if ($attempt && (int)$attempt['failures']>=6 && (int)$attempt['last_attempt']>time()-900) throw new Problem(429,'Hubo varios intentos. Esperá 15 minutos antes de volver a ingresar.');
    $password=text($data['password'] ?? '',256);
    if (!password_verify($password,setting('admin_hash'))) {
        transaction(function() use ($attempt,$key) { query('DELETE FROM login_attempts WHERE address_key=?',[$key]); query('INSERT INTO login_attempts (address_key,failures,last_attempt) VALUES (?,?,?)',[$key,($attempt && (int)$attempt['last_attempt']>time()-900?(int)$attempt['failures']:0)+1,time()]); });
        throw new Problem(401,'La clave no es correcta.');
    }
    query('DELETE FROM login_attempts WHERE address_key=?',[$key]); session_regenerate_id(true); $_SESSION['admin']=true; $_SESSION['last_seen']=time(); $_SESSION['csrf']=bin2hex(random_bytes(24));
    $_SESSION['password_version']=hash('sha256',setting('admin_hash'));
    return ['authenticated'=>true,'csrf'=>$_SESSION['csrf']];
}
function save_block(array $data): array {
    [$start,$end]=period($data); $unit=text($data['unit_id'] ?? '',50); $note=text($data['note'] ?? '',140);
    return transaction(function() use ($data,$unit,$start,$end,$note) {
        if (!query('SELECT id FROM units WHERE id=?',[$unit])->fetch()) throw new Problem(404,'Ese alojamiento no existe.');
        $id=isset($data['id'])?text($data['id'],50):bin2hex(random_bytes(12));
        if (isset($data['id'])) {
            $old=query('SELECT * FROM blocks WHERE id=?',[$id])->fetch();
            if (!$old) throw new Problem(404,'Ese período ya no existe.');
            if ((int)$old['version']!==(int)($data['version'] ?? -1)) throw new Problem(409,'Otra pestaña modificó el período. Recargá el calendario.');
        }
        if (query('SELECT id FROM blocks WHERE unit_id=? AND start_date<? AND end_date>? AND id<>?',[$unit,$end,$start,$id])->fetch()) throw new Problem(409,'Estas noches se superponen con otro período ocupado de ese alojamiento.');
        if (isset($data['id'])) query('UPDATE blocks SET unit_id=?,start_date=?,end_date=?,note=?,version=version+1 WHERE id=?',[$unit,$start,$end,$note,$id]);
        else query('INSERT INTO blocks (id,unit_id,start_date,end_date,note,version) VALUES (?,?,?,?,?,1)',[$id,$unit,$start,$end,$note]);
        return ['id'=>$id];
    });
}
function save_unit(array $data): array {
    $id=text($data['id'] ?? '',50); $name=text($data['name'] ?? '',80); $description=text($data['description'] ?? '',3000);
    $capacity=($data['capacity'] ?? '')===''?null:filter_var($data['capacity'],FILTER_VALIDATE_INT);
    if ($name==='' || $description==='' || ($capacity!==null && ($capacity===false || $capacity<1 || $capacity>30))) throw new Problem(422,'Completá nombre y descripción; si indicás capacidad, debe ser entre 1 y 30.');
    // La galería se importa por unidad desde CLI; editar una ficha no la reemplaza.
    $photos=json_decode((string)(query('SELECT photos_json FROM units WHERE id=?',[$id])->fetchColumn() ?: '[]'),true) ?: [];
    $published=($data['published'] ?? false)===true?1:0;
    if ($published && !$photos) throw new Problem(422,'Agregá al menos una foto antes de mostrar el alojamiento.');
    return transaction(function() use ($data,$id,$name,$description,$capacity,$photos,$published) {
        $old=query('SELECT version FROM units WHERE id=?',[$id])->fetch(); if (!$old) throw new Problem(404,'Ese alojamiento no existe.');
        if ((int)$old['version']!==(int)($data['version'] ?? -1)) throw new Problem(409,'Otra pestaña modificó la ficha. Recargá los alojamientos.');
        query('UPDATE units SET name=?,description=?,capacity=?,photos_json=?,published=?,version=version+1 WHERE id=?',[$name,$description,$capacity,json_encode(array_values($photos),JSON_THROW_ON_ERROR),$published,$id]);
        if (!$published) set_setting('ready','0'); return ['saved'=>true];
    });
}
function public_root(): string { return config()['public_root'] ?? (is_file(ROOT.'/index.html')?ROOT:ROOT.'/public_html'); }
function inquiry(array $data): array {
    require_origin(); [$start,$end,$nights]=period($data,true); [$adults,$children]=guests($data); $id=text($data['unit_id'] ?? '',50);
    $found=array_values(array_filter(available($data),fn($u)=>$u['id']===$id));
    if (!$found) throw new Problem(409,'Ese alojamiento ya no está disponible para esas fechas. Volvé a buscar opciones.');
    $ages=text($data['ages'] ?? '',100); $notes=text($data['notes'] ?? '',800);
    if ($children && $ages==='') throw new Problem(422,'Indicá las edades de los menores.');
    $lines=['Hola, quiero consultar por '.$found[0]['name'].' en Sierras Cabañas.','','Llegada: '.$start,'Salida: '.$end,'Estadía: '.$nights.($nights===1?' noche':' noches'),'Adultos: '.$adults,'Menores: '.$children];
    if ($children) $lines[]='Edades: '.$ages; if ($notes!=='') $lines[]='Consulta adicional: '.$notes;
    $lines[]=''; $lines[]='¿Me indican la tarifa y las condiciones para confirmar? Entiendo que esta consulta no reserva ni bloquea fechas.';
    return ['whatsapp_url'=>'https://wa.me/5493515172571?text='.rawurlencode(implode("\n",$lines))];
}
