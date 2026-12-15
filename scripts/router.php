<?php
// Sólo para la vista previa local. No publica configuración ni archivos de trabajo.
$path=parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH);
if ($path==='/api/index.php') { require __DIR__.'/../api/index.php'; return true; }
http_response_code(404); echo 'No encontrado'; return true;
