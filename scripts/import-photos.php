<?php
declare(strict_types=1);
if (PHP_SAPI!=='cli') { http_response_code(404); exit; }
require dirname(__DIR__).'/app/bootstrap.php';
// Entrada: carpeta con subcarpetas unidad-1, unidad-2, ... unidad-7.
$folder=$argv[1] ?? ''; if (!is_dir($folder)) { fwrite(STDERR,"Uso: php scripts/import-photos.php RUTA_CARPETA\n"); exit(1); }
$manifest=[];
foreach (Sierras\units(false) as $unit) {
    $dir=rtrim($folder,'/\\').'/'.$unit['id']; if (!is_dir($dir)) continue;
    $files=glob($dir.'/*'); natsort($files); $photos=$unit['photos']; $known=[];
    foreach ($photos as $existing) { $p=Sierras\public_root().'/'.$existing; if (is_file($p)) $known[hash_file('sha256',$p)]=$existing; }
    foreach ($files as $file) {
        if (!is_file($file) || filesize($file)>25*1024*1024) continue;
        $image=@getimagesize($file); $ext=['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp'][$image['mime'] ?? ''] ?? null; if (!$ext) continue;
        $hash=hash_file('sha256',$file); $relative=$known[$hash] ?? 'assets/images/unidades/'.$unit['id'].'/'.$hash.'.'.$ext; $target=Sierras\public_root().'/'.$relative;
        if (!is_dir(dirname($target))) mkdir(dirname($target),0755,true);
        if (!is_file($target) && !copy($file,$target)) throw new RuntimeException('No se pudo copiar una imagen.');
        if (!in_array($relative,$photos,true)) $photos[]=$relative;
        $known[$hash]=$relative;
        $manifest[]=['unit_id'=>$unit['id'],'file'=>$relative,'sha256'=>$hash,'width'=>$image[0],'height'=>$image[1]];
    }
    Sierras\transaction(fn()=>Sierras\query('UPDATE units SET photos_json=?,version=version+1 WHERE id=?',[json_encode($photos,JSON_THROW_ON_ERROR),$unit['id']]));
    echo $unit['name'].': '.count($photos)." imágenes en la galería.\n";
}
file_put_contents(dirname(Sierras\config()['session_dir']).'/importacion-fotos.json',json_encode($manifest,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR));
echo "Importación terminada; originales conservados sin recorte ni ampliación.\n";
