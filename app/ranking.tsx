"use client";

import { useEffect, useState, type FormEvent } from "react";

// Supabase 순위표. 이 키는 브라우저에 공개해도 되는 publishable 키예요.
// 테이블은 막혀 있고, supabase/leaderboard.sql 의 함수로만 읽고 쓸 수 있어요.
const SUPABASE_URL = "https://luryqiqkaluhcbmtmjah.supabase.co";
const SUPABASE_KEY = "sb_publishable_4duEdsEgjv2p5ZU-AJjC6w_9gtepSaE";
const PLAYER_STORAGE_KEY = "star-playground-player";

export type Player = { id: string; secret: string; nickname: string };
export type RankRow = { rank: number; nickname: string; best_score?: number; total_score?: number };

async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "content-type": "application/json" },
    body: JSON.stringify(args),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const message = (data && typeof data === "object" && "message" in data && String(data.message)) || "REQUEST_FAILED";
    throw new Error(message);
  }
  return data as T;
}

export function loadPlayer(): Player | null {
  try {
    const saved = JSON.parse(window.localStorage.getItem(PLAYER_STORAGE_KEY) ?? "null") as Player | null;
    return saved?.id && saved.secret && saved.nickname ? saved : null;
  } catch {
    return null;
  }
}

export async function registerPlayer(nickname: string): Promise<Player> {
  const rows = await rpc<{ player_id: string; player_secret: string; nickname: string }[]>("register_player", { p_nickname: nickname });
  const row = rows[0];
  const player = { id: row.player_id, secret: row.player_secret, nickname: row.nickname };
  window.localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(player));
  return player;
}

export async function submitScore(player: Player, gameId: number, score: number) {
  const rows = await rpc<{ best_score: number; rank: number }[]>("submit_score", {
    p_player: player.id,
    p_secret: player.secret,
    p_game: gameId,
    p_score: Math.max(0, Math.round(score)),
  });
  return rows[0] ?? null;
}

export function NicknameDialog({ onDone, onSkip }: { onDone: (player: Player) => void; onSkip: () => void }) {
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) { setError("닉네임을 적어 줘!"); return; }
    if (trimmed.length > 10) { setError("닉네임은 10글자까지 돼요."); return; }
    setBusy(true);
    setError("");
    try {
      onDone(await registerPlayer(trimmed));
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : "";
      setError(message.includes("NICKNAME_TAKEN") ? "벌써 누가 쓰는 닉네임이에요. 다른 걸로 해 볼까?" : "등록이 안 됐어요. 인터넷 연결을 확인하고 다시 해 줘!");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" role="presentation">
      <form className="nickname-dialog" role="dialog" aria-modal="true" aria-labelledby="nickname-title" onSubmit={submit}>
        <span className="nickname-icon" aria-hidden="true">🏆</span>
        <h2 id="nickname-title">내 닉네임 정하기</h2>
        <p>닉네임을 정하면 게임마다 친구들과 순위를 겨룰 수 있어!</p>
        <input value={name} onChange={(event) => setName(event.target.value)} maxLength={10} placeholder="예: 별빛토끼" autoFocus aria-label="닉네임" />
        <small>진짜 이름 말고 별명으로 써 줘 · 10글자까지</small>
        {error && <em role="alert">{error}</em>}
        <button type="submit" disabled={busy}>{busy ? "등록 중…" : "이 닉네임으로 시작!"}</button>
        <button type="button" className="nickname-skip" onClick={onSkip}>나중에 할래</button>
      </form>
    </div>
  );
}

function useRanking(name: "game_leaderboard" | "total_leaderboard", args: Record<string, unknown>, version: number) {
  const [rows, setRows] = useState<RankRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const key = JSON.stringify(args);
  useEffect(() => {
    let alive = true;
    setFailed(false);
    rpc<RankRow[]>(name, JSON.parse(key))
      .then((data) => { if (alive) setRows(data); })
      .catch(() => { if (alive) setFailed(true); });
    return () => { alive = false; };
  }, [name, key, version]);
  return { rows, failed };
}

function RankList({ rows, failed, me, scoreKey }: { rows: RankRow[] | null; failed: boolean; me?: string; scoreKey: "best_score" | "total_score" }) {
  if (failed) return <p className="rank-empty">순위를 불러오지 못했어요. 잠시 뒤에 다시 볼까?</p>;
  if (!rows) return <p className="rank-empty">순위 불러오는 중…</p>;
  if (!rows.length) return <p className="rank-empty">아직 기록이 없어! 첫 번째 주인공이 되어 봐 ✨</p>;
  return (
    <ol className="rank-list">
      {rows.map((row) => (
        <li key={`${row.rank}-${row.nickname}`} className={row.nickname === me ? "is-me" : undefined}>
          <span className="rank-medal">{row.rank === 1 ? "🥇" : row.rank === 2 ? "🥈" : row.rank === 3 ? "🥉" : row.rank}</span>
          <strong>{row.nickname}{row.nickname === me && <i> (나)</i>}</strong>
          <span>{Number(row[scoreKey] ?? 0).toLocaleString()}점</span>
        </li>
      ))}
    </ol>
  );
}

export function GameRanking({ gameId, player, version, myRank }: { gameId: number; player: Player | null; version: number; myRank?: number | null }) {
  const { rows, failed } = useRanking("game_leaderboard", { p_game: gameId, p_limit: 10 }, version);
  return (
    <div className="ranking-panel">
      <h3>🏆 이 게임 순위 TOP 10</h3>
      {player ? (myRank ? <p className="my-rank">{player.nickname}의 순위: <strong>{myRank}위</strong></p> : <p className="my-rank">{player.nickname}(으)로 기록하는 중</p>) : <p className="my-rank">닉네임을 정하면 순위에 올라가요!</p>}
      <RankList rows={rows} failed={failed} me={player?.nickname} scoreKey="best_score" />
    </div>
  );
}

export function TotalRanking({ player, version, onRegister }: { player: Player | null; version: number; onRegister: () => void }) {
  const { rows, failed } = useRanking("total_leaderboard", { p_limit: 10 }, version);
  return (
    <section className="total-ranking" aria-labelledby="total-ranking-title">
      <div>
        <span className="section-kicker">모든 게임 최고 점수 합계</span>
        <h2 id="total-ranking-title">🏆 별별 랭킹</h2>
        {player ? <p>내 닉네임: <strong>{player.nickname}</strong></p> : <button type="button" className="rank-register" onClick={onRegister}>닉네임 정하고 랭킹 참가하기</button>}
      </div>
      <RankList rows={rows} failed={failed} me={player?.nickname} scoreKey="total_score" />
    </section>
  );
}
