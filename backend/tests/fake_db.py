"""A tiny in-memory stand-in for the Supabase client: only what the tests use."""

from types import SimpleNamespace

PAGE_CAP = 1000  # PostgREST returns at most this many rows per request


class FakeQuery:
    def __init__(self, rows):
        self.rows = list(rows)

    def select(self, *_args, **_kwargs):
        return self

    def eq(self, key, value):
        self.rows = [r for r in self.rows if r.get(key) == value]
        return self

    def neq(self, key, value):
        self.rows = [r for r in self.rows if r.get(key) != value]
        return self

    def order(self, *_args, **_kwargs):
        return self

    def range(self, start, end):
        self.rows = self.rows[start : end + 1]
        return self

    def limit(self, count):
        self.rows = self.rows[:count]
        return self

    def execute(self):
        return SimpleNamespace(data=self.rows[:PAGE_CAP], count=len(self.rows))


class FakeDb:
    def __init__(self, **tables):
        self.tables = tables

    def table(self, name):
        return FakeQuery(self.tables.get(name, []))
