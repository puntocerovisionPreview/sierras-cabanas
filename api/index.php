<?php
declare(strict_types=1);
$root=dirname(__DIR__); if (!is_file($root.'/app/bootstrap.php')) $root=dirname($root);
require $root.'/app/bootstrap.php';
use function Sierras\{json_response,config,db,query,setting,set_setting,units,available,public_calendar,input,start_session,require_admin,require_csrf,require_origin,login,save_block,save_unit,inquiry,transaction,text,date_value};
use Sierras\Problem;
header('X-Robots-Tag: noindex, nofollow');
try {
    $action=$_GET['action'] ?? ''; $method=$_SERVER['REQUEST_METHOD'];
    if ($method==='GET' && $action==='catalog') json_response(['units'=>units(),'availability_ready'=>setting('ready')==='1']);
    if ($method==='GET' && $action==='calendar') json_response(public_calendar($_GET));
    if ($method==='GET' && $action==='availability') json_response(['units'=>available($_GET),'arrival'=>$_GET['arrival'],'departure'=>$_GET['departure']]);
    if ($method==='POST' && $action==='inquiry') json_response(inquiry(input()));
    if ($method==='GET' && $action==='session') { start_session(); json_response(['authenticated'=>!empty($_SESSION['admin']),'csrf'=>$_SESSION['csrf']]); }
    if ($method==='POST' && $action==='login') json_response(login(input()));
    require_admin();
    if ($method==='GET' && $action==='dashboard') json_response(['units'=>units(false),'ready'=>setting('ready')==='1','blocks'=>query('SELECT * FROM blocks ORDER BY start_date,unit_id')->fetchAll()]);
    if ($method!=='GET') require_csrf();
    if ($method==='POST' && $action==='logout') { $_SESSION=[]; session_destroy(); json_response(['authenticated'=>false]); }
    if ($method==='POST' && $action==='block') json_response(save_block(input()),201);
    if ($method==='DELETE' && $action==='block') {
        $d=input(); $id=text($d['id'] ?? '',50); $version=(int)($d['version'] ?? -1);
        transaction(function() use ($id,$version) { $q=query('DELETE FROM blocks WHERE id=? AND version=?',[$id,$version]); if (!$q->rowCount()) throw new Problem(409,'El período cambió o ya fue liberado. Recargá el calendario.'); });
        json_response(['deleted'=>true]);
    }
    if ($method==='PUT' && $action==='unit') json_response(save_unit(input()));
    if ($method==='POST' && $action==='ready') {
        $d=input(); $ready=($d['ready'] ?? false)===true;
        transaction(function() use ($ready,$d) { if ($ready && (($d['reviewed'] ?? false)!==true || count(units())!==7)) throw new Problem(422,'Revisá las siete fichas y las ocupaciones antes de habilitar las consultas.'); set_setting('ready',$ready?'1':'0'); }); json_response(['ready'=>$ready]);
    }
    if ($method==='POST' && $action==='password') {
        $d=input(); $old=text($d['current'] ?? '',256); $new=text($d['password'] ?? '',256);
        if (!password_verify($old,setting('admin_hash'))) throw new Problem(403,'La clave actual no es correcta.');
        if (strlen($new)<12 || strlen($new)>72) throw new Problem(422,'Usá una clave de 12 a 72 caracteres.');
        transaction(fn()=>set_setting('admin_hash',password_hash($new,PASSWORD_DEFAULT)));
        session_regenerate_id(true); $_SESSION['csrf']=bin2hex(random_bytes(24)); $_SESSION['password_version']=hash('sha256',setting('admin_hash')); json_response(['changed'=>true,'csrf'=>$_SESSION['csrf']]);
    }
    if ($method==='GET' && $action==='backup') {
        json_response(['format'=>'sierras-availability-v1','exported_at'=>date(DATE_ATOM),'units'=>units(false),'blocks'=>query('SELECT * FROM blocks ORDER BY start_date')->fetchAll(),'ready'=>setting('ready')==='1']);
    }
    throw new Problem(404,'No se encontró esa acción.');
} catch (Problem $e) { json_response(['error'=>$e->getMessage()],$e->status); }
catch (Throwable $e) { error_log('Sierras API: '.get_class($e).' '.$e->getMessage()); json_response(['error'=>'No se pudo completar la operación. Intentá de nuevo en unos minutos.'],503); }
