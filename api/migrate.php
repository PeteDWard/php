<?php

declare(strict_types=1);

// Applies any SQL files in migrations/ that haven't been run yet, in name order.

require __DIR__ . '/src/database.php';

$pdo = connect();

$pdo->exec('CREATE TABLE IF NOT EXISTS migrations (
    name text PRIMARY KEY,
    applied_at timestamp with time zone NOT NULL DEFAULT now()
)');

$applied = $pdo->query('SELECT name FROM migrations')->fetchAll(PDO::FETCH_COLUMN);
$files = glob(__DIR__ . '/migrations/*.sql');
sort($files);

$count = 0;

foreach ($files as $file) {
    $name = basename($file);
    if (in_array($name, $applied, true)) {
        continue;
    }

    // Postgres can roll back schema changes, so a failed file leaves nothing behind.
    $pdo->beginTransaction();
    $pdo->exec(file_get_contents($file));
    $pdo->prepare('INSERT INTO migrations (name) VALUES (:name)')->execute(['name' => $name]);
    $pdo->commit();

    echo "Applied {$name}\n";
    $count++;
}

echo $count === 0 ? "No new migrations\n" : "Applied {$count} migration(s)\n";
