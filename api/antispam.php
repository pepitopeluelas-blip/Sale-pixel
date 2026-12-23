<?php
/** Funciones anti-robots del formulario (ficha firmada + reglas de contenido). */
declare(strict_types=1);

function ficha_clave(): string {
    $c = config();
    // Clave derivada de un dato que solo existe en el servidor (no se guarda en el repositorio)
    return hash('sha256', 'safepixel-form|' . ($c['form_secret'] ?? $c['db_pass'] ?? ''));
}

function ficha_firma(int $ts): string {
    return hash_hmac('sha256', (string)$ts, ficha_clave());
}

/** Devuelve el motivo si el envío parece de un robot, o '' si parece humano. */
function motivo_spam(array $post): string {
    $ficha = (string)($post['tk'] ?? '');
    if (!preg_match('/^(\d{9,11})\.([a-f0-9]{64})$/', $ficha, $m)) return 'sin_ficha';
    if (!hash_equals(ficha_firma((int)$m[1]), $m[2])) return 'ficha_invalida';
    $edad = time() - (int)$m[1];
    if ($edad < 4) return 'muy_rapido';
    if ($edad > 6 * 3600) return 'ficha_vencida';
    if ((int)($post['it'] ?? 0) < 1) return 'sin_interaccion';

    // Teléfonos de relleno: 1234, 0000, 1111… seguidos
    $tel = preg_replace('/\D/', '', (string)($post['telefono'] ?? ''));
    $tel10 = substr($tel, -10);
    if (preg_match('/^\d{2}1234\d{4}$/', $tel10) || preg_match('/(\d)\1{6,}/', $tel10)) return 'telefono_relleno';

    // Mensaje plantilla que usan los robots que ya llegaron
    $msg = mb_strtolower((string)($post['mensaje'] ?? ''));
    if (str_contains($msg, 'contáctenme por correo electrónico — safe pixel')) return 'mensaje_plantilla';
    if (preg_match('~https?://|www\.~i', $msg) && substr_count($msg, 'http') >= 2) return 'enlaces';
    return '';
}
