import { expect, test } from 'bun:test';
import { parseSqlOperations } from '../src/core/migration-utils';

test('a SQLite block comment can extend to EOF across separators', async () => {
  const statement = 'SELECT 1 /* unfinished; --> statement-breakpoint\n/** ; DROP TABLE t;';
  const operations = await parseSqlOperations(statement);
  expect(operations.map(op => op.sql)).toEqual([statement]);
});

test('statement locations follow the source across quotes, blank lines and breakpoints', async () => {
  const operations = await parseSqlOperations(
    "\n SELECT 'a;''b'; SELECT 2;\r\n\r\n  SELECT 3;--> statement-breakpoint\nSELECT 4;"
  );
  expect(operations.map(({ sql, line }) => [sql, line])).toEqual([
    ["SELECT 'a;''b'", 2], ['SELECT 2', 2], ['SELECT 3', 4], ['SELECT 4', 5],
  ]);
});
