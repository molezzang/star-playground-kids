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

test("offers 24 recommendations with six disclosed affiliate links", async () => {
  const store = await readFile(new URL("store/page.tsx", appRoot), "utf8");

  assert.match(store, /쿠팡 파트너스 제휴 안내/);
  assert.match(store, /이에 따른 일정액의 수수료를 제공받습니다/);
  assert.match(store, /한글·수학·두뇌/);
  assert.match(store, /과학·로봇·코딩/);
  assert.equal((store.match(/query: "/g) ?? []).length, 24);
  assert.equal((store.match(/affiliateUrl: "https:\/\/link\.coupang\.com\/a\//g) ?? []).length, 6);
  assert.match(store, /쿠팡에서 찾아보기/);
  assert.match(store, /sponsored noopener noreferrer/);
  assert.doesNotMatch(store, /수수료가 발생하지 않습니다/);
});

test("provides 23 computer games with 30-stage progression", async () => {
  const page = await readFile(new URL("page.tsx", appRoot), "utf8");

  assert.equal((page.match(/\{ id: \d+, title:/g) ?? []).length, 23);
  assert.match(page, /const TOTAL_STAGES = 30/);
  assert.match(page, /function Gomoku/);
  assert.match(page, /function EnglishSpelling/);
  assert.match(page, /function MazeRace/);
  assert.match(page, /function SpotTheDifference/);
  assert.match(page, /difficulty === 1 \? 4 : difficulty === 2 \? 8 : 20/);
  assert.doesNotMatch(page, /삼목 대결/);
});
