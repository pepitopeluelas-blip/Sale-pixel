<?php
/**
 * SAFE PIXEL — Entrega una ficha firmada para el formulario (anti-robots invisible).
 * La página la pide con JavaScript al cargar; los robots que envían el formulario
 * directo, sin abrir la página, no la tienen y su envío se descarta.
 */
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

require __DIR__ . '/db.php';
require __DIR__ . '/antispam.php';

$ts = time();
echo json_encode(['t' => $ts . '.' . ficha_firma($ts)]);
