<?php
/* Mais Cuidado · lista.php
   Recebe os formulários do site e guarda a lista de espera em dados/lista.csv,
   na própria hospedagem. Não usa banco de dados nem serviço de fora.
   - acao=entrar (padrão): adiciona o e-mail na lista (sem repetir).
   - acao=sair: tira o e-mail da lista na hora (pedido de exclusão, LGPD).
   Responde sempre em JSON: {"success": true|false, "message": "..."}.
   Compatível com PHP 7.4 ou mais novo. */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

const LIMITE_DE_INSCRICOES = 5000;

function responde(int $codigo, bool $ok, string $mensagem = ''): void
{
    http_response_code($codigo);
    echo json_encode(['success' => $ok, 'message' => $mensagem], JSON_UNESCAPED_UNICODE);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    responde(405, false, 'Use o formulário do site.');
}

// Só aceita envios vindos do próprio site.
$origem = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origem !== '') {
    $hostOrigem = strtolower((string) parse_url($origem, PHP_URL_HOST));
    $hostSite = strtolower(preg_replace('/:\d+$/', '', (string) ($_SERVER['HTTP_HOST'] ?? '')));
    if ($hostOrigem === '' || $hostOrigem !== $hostSite) {
        responde(403, false, 'Envio não permitido.');
    }
}

// Isca para robôs: pessoa não vê esse campo. Se veio preenchido, finge que deu certo e não guarda nada.
if (!empty($_POST['botcheck'])) {
    responde(200, true);
}

$email = strtolower(trim((string) ($_POST['email'] ?? '')));
if (
    $email === ''
    || strlen($email) > 254
    || !filter_var($email, FILTER_VALIDATE_EMAIL)
    || preg_match('/^[=+\-@]/', $email) // evita fórmula ao abrir o CSV no Excel
) {
    responde(422, false, 'Escreva um e-mail válido, por exemplo nome@email.com.');
}

$acao = (($_POST['acao'] ?? '') === 'sair') ? 'sair' : 'entrar';

// Pasta dos dados, fechada para a internet pelo dados/.htaccess.
$pasta = __DIR__ . '/dados';
if (!is_dir($pasta) && !mkdir($pasta, 0750, true)) {
    responde(500, false, 'Não deu para salvar agora.');
}
$protecao = $pasta . '/.htaccess';
if (!is_file($protecao)) {
    file_put_contents($protecao, "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n");
}

$arquivo = $pasta . '/lista.csv';
$f = fopen($arquivo, 'c+');
if ($f === false || !flock($f, LOCK_EX)) {
    responde(500, false, 'Não deu para salvar agora.');
}

// Lê a lista atual: uma linha por e-mail, "data e hora;e-mail".
$linhas = [];
rewind($f);
while (($linha = fgetcsv($f, 0, ';', '"', '')) !== false) {
    if (count($linha) >= 2 && $linha[1] !== '' && $linha[1] !== 'email') {
        $linhas[$linha[1]] = $linha[0];
    }
}

if ($acao === 'entrar') {
    if (!isset($linhas[$email])) {
        if (count($linhas) >= LIMITE_DE_INSCRICOES) {
            flock($f, LOCK_UN);
            fclose($f);
            responde(503, false, 'A lista está cheia por enquanto.');
        }
        $agora = new DateTime('now', new DateTimeZone('America/Sao_Paulo'));
        clearstatcache(true, $arquivo);
        if (filesize($arquivo) === 0) {
            fputcsv($f, ['data_hora', 'email'], ';', '"', '');
        }
        fseek($f, 0, SEEK_END);
        fputcsv($f, [$agora->format('Y-m-d H:i:s'), $email], ';', '"', '');
    }
} else {
    // Exclusão: reescreve o arquivo sem o e-mail. Responde igual exista ou não,
    // para ninguém descobrir quem está na lista.
    if (isset($linhas[$email])) {
        unset($linhas[$email]);
        ftruncate($f, 0);
        rewind($f);
        fputcsv($f, ['data_hora', 'email'], ';', '"', '');
        foreach ($linhas as $quem => $quando) {
            fputcsv($f, [$quando, $quem], ';', '"', '');
        }
    }
}

fflush($f);
flock($f, LOCK_UN);
fclose($f);
responde(200, true);
