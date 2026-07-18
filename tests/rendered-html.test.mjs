import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const appRoot = new URL("../app/", import.meta.url);

test("keeps the game hub connected to the parent store", async () => {
  const page = await readFile(new URL("page.tsx", appRoot), "utf8");

  assert.match(page, /별별 놀이터/);
  assert.match(page, /게임 골라보기/);
  assert.match(page, /최고 점수/);
  assert.match(page, /별별 추천상점 보기/);
  assert.match(page, /href="\/store"/);
});

test("offers 24 parent-facing recommendations without affiliate tracking", async () => {
  const store = await readFile(new URL("store/page.tsx", appRoot), "utf8");

  assert.match(store, /보호자님께 안내드려요/);
  assert.match(store, /제휴 링크 적용 전/);
  assert.match(store, /한글·수학·두뇌/);
  assert.match(store, /과학·로봇·코딩/);
  assert.equal((store.match(/query: "/g) ?? []).length, 24);
  assert.match(store, /쿠팡에서 찾아보기/);
  assert.doesNotMatch(store, /link\.coupang\.com/);
});
