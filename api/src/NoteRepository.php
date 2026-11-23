<?php

declare(strict_types=1);

// json_encode outputs these public properties as the API response.
final readonly class Note
{
    public function __construct(
        public int $id,
        public string $title,
        public bool $done,
        public string $createdAt,
        // The TipTap editor's document. Null until the note is first edited.
        public ?object $body,
    ) {
    }

    public static function fromRow(array $row): self
    {
        $createdAt = new DateTimeImmutable($row['created_at']);

        // Decoded as objects rather than arrays, so an empty {} doesn't come back as [].
        $body = $row['body'] === null ? null : json_decode($row['body'], flags: JSON_THROW_ON_ERROR);

        return new self($row['id'], $row['title'], $row['done'], $createdAt->format(DATE_RFC3339_EXTENDED), $body);
    }
}

// All the SQL lives here. PDO runs it and each row is mapped onto a Note.
final class NoteRepository
{
    private const COLUMNS = 'id, title, done, created_at, body';

    public function __construct(private PDO $pdo)
    {
    }

    /** @return list<Note> */
    public function list(): array
    {
        $rows = $this->pdo
            ->query('SELECT ' . self::COLUMNS . ' FROM notes ORDER BY created_at DESC, id DESC')
            ->fetchAll();

        return array_map(Note::fromRow(...), $rows);
    }

    public function add(string $title): Note
    {
        $statement = $this->pdo->prepare('INSERT INTO notes (title) VALUES (:title) RETURNING ' . self::COLUMNS);
        $statement->execute(['title' => $title]);

        return Note::fromRow($statement->fetch());
    }

    public function toggle(int $id): ?Note
    {
        $statement = $this->pdo->prepare('UPDATE notes SET done = NOT done WHERE id = :id RETURNING ' . self::COLUMNS);
        $statement->execute(['id' => $id]);
        $row = $statement->fetch();

        return $row ? Note::fromRow($row) : null;
    }

    public function updateBody(int $id, object $body): ?Note
    {
        $statement = $this->pdo->prepare('UPDATE notes SET body = :body WHERE id = :id RETURNING ' . self::COLUMNS);
        $statement->execute(['id' => $id, 'body' => json_encode($body, JSON_THROW_ON_ERROR)]);
        $row = $statement->fetch();

        return $row ? Note::fromRow($row) : null;
    }

    public function delete(int $id): bool
    {
        $statement = $this->pdo->prepare('DELETE FROM notes WHERE id = :id');
        $statement->execute(['id' => $id]);

        return $statement->rowCount() > 0;
    }
}
