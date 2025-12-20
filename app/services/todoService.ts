import * as SQLite from "expo-sqlite";

let db: SQLite.SQLiteDatabase | null = null;

async function getDB() {
  if (!db) {
    db = await SQLite.openDatabaseAsync("databaseName");
  }
  return db;
}

export type Todo = {
  id?: number;
  text: string;
  done: number;
  finished_at?: string | null;
  created_at?: string;
};

/** Create table */
export async function initDB(): Promise<void> {
  const db = await getDB();

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0,
      finished_at TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);
}

/** Get todos (optional filter) */
export async function getTodos(
  status: "ALL" | "DONE" | "UNDONE" = "ALL"
): Promise<Todo[]> {
  const db = await getDB();

  let query = "SELECT * FROM todos";
  if (status === "DONE") query += " WHERE done = 1";
  if (status === "UNDONE") query += " WHERE done = 0";

  query += " ORDER BY id DESC;";

  return await db.getAllAsync<Todo>(query);
}

/** Insert todo */
export async function addTodo(text: string): Promise<number> {
  const db = await getDB();

  const result = await db.runAsync(
    "INSERT INTO todos (text, done) VALUES (?, 0);",
    [text]
  );

  return result.lastInsertRowId ?? 0;
}

/** Update todo */
export async function updateTodo(
  id: number,
  fields: { text?: string; done?: number; finished_at?: string | null }
): Promise<void> {
  const db = await getDB();

  const sets: string[] = [];
  const params: any[] = [];

  if (fields.text !== undefined) {
    sets.push("text = ?");
    params.push(fields.text);
  }

  if (fields.done !== undefined) {
    sets.push("done = ?");
    params.push(fields.done);
  }

  if (fields.finished_at !== undefined) {
    sets.push("finished_at = ?");
    params.push(fields.finished_at);
  }

  if (sets.length === 0) return;

  params.push(id);

  await db.runAsync(
    `UPDATE todos SET ${sets.join(", ")} WHERE id = ?;`,
    params
  );
}

/** Delete todo */
export async function deleteTodo(id: number): Promise<void> {
  const db = await getDB();
  await db.runAsync("DELETE FROM todos WHERE id = ?;", [id]);
}
