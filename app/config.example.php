<?php
// Copiar fuera de public_html como private/config.php; nunca publicar este archivo completado.
return [
    'dsn'=>'sqlite:'.__DIR__.'/../private/sierras.sqlite',
    // Alternativa MySQL: mysql:host=localhost;dbname=BASE;charset=utf8mb4
    'db_user'=>null,
    'db_password'=>null,
    'base_url'=>'https://DOMINIO-DEL-COMPLEJO',
    'session_dir'=>__DIR__.'/../private/sessions',
    'secret'=>'GENERAR_CON_bin2hex_random_bytes_32',
];
