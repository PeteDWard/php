<?php

declare(strict_types=1);

require __DIR__ . '/../src/database.php';
require __DIR__ . '/../src/NoteRepository.php';

function respond(int $status, mixed $body = null): void
{
    http_response_code($status);
    if ($body !== null) {
        header('Content-Type: application/json');
        echo json_encode($body);
    }
}

// Every request lands here (see .htaccess), so this file is the router.
$method = $_SERVER['REQUEST_METHOD'];
$path = rtrim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/');

try {
    $notes = new NoteRepository(connect());

    if ($method === 'GET' && $path === '/api/notes') {
        respond(200, $notes->list());
    } elseif ($method === 'POST' && $path === '/api/notes') {
        $input = json_decode(file_get_contents('php://input'), true);
        $title = is_array($input) && is_string($input['title'] ?? null) ? trim($input['title']) : '';

        if ($title === '') {
            respond(400, ['error' => 'Title is required']);
        } else {
            $note = $notes->add($title);
            header("Location: /api/notes/{$note->id}");
            respond(201, $note);
        }
    } elseif ($method === 'POST' && preg_match('#^/api/notes/(\d{1,9})/toggle$#', $path, $match)) {
        $note = $notes->toggle((int) $match[1]);
        $note ? respond(200, $note) : respond(404);
    } elseif ($method === 'PUT' && preg_match('#^/api/notes/(\d{1,9})/body$#', $path, $match)) {
        // Decoded as objects, so the document is stored exactly as the editor sent it.
        $input = json_decode(file_get_contents('php://input'));
        $body = $input->body ?? null;

        if (!$body instanceof stdClass || ($body->type ?? null) !== 'doc') {
            respond(400, ['error' => 'Body must be an editor document']);
        } else {
            $note = $notes->updateBody((int) $match[1], $body);
            $note ? respond(200, $note) : respond(404);
        }
    } elseif ($method === 'DELETE' && preg_match('#^/api/notes/(\d{1,9})$#', $path, $match)) {
        respond($notes->delete((int) $match[1]) ? 204 : 404);
    } else {
        respond(404);
    }
} catch (Throwable $error) {
    error_log((string) $error);
    respond(500, ['error' => 'Server error']);
}
