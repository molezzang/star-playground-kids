import { desc, eq, sql } from "drizzle-orm";
import { getDb } from "../../../db";
import { gameScores } from "../../../db/schema";

const validPlayerId = (value: string) => /^star_[a-z0-9-]{12,64}$/.test(value);

export async function GET(request: Request) {
  const playerId = new URL(request.url).searchParams.get("playerId") ?? "";
  if (!validPlayerId(playerId)) {
    return Response.json({ error: "올바른 놀이 기록 번호가 필요해요." }, { status: 400 });
  }

  try {
    const db = getDb();
    const scores = await db
      .select()
      .from(gameScores)
      .where(eq(gameScores.playerId, playerId))
      .orderBy(desc(gameScores.updatedAt));
    return Response.json({ scores });
  } catch (error) {
    const message = error instanceof Error ? error.message : "점수를 불러오지 못했어요.";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as { playerId?: string; gameId?: number; score?: number };
    const playerId = payload.playerId ?? "";
    const gameId = Number(payload.gameId);
    const score = Math.max(0, Math.min(999999, Math.round(Number(payload.score))));

    if (!validPlayerId(playerId) || !Number.isInteger(gameId) || gameId < 1 || gameId > 20 || !Number.isFinite(score)) {
      return Response.json({ error: "저장할 점수 정보가 올바르지 않아요." }, { status: 400 });
    }

    const db = getDb();
    await db.insert(gameScores).values({
      playerId,
      gameId,
      bestScore: score,
      lastScore: score,
      totalPlays: 1,
    }).onConflictDoUpdate({
      target: [gameScores.playerId, gameScores.gameId],
      set: {
        bestScore: sql`MAX(${gameScores.bestScore}, ${score})`,
        lastScore: score,
        totalPlays: sql`${gameScores.totalPlays} + 1`,
        updatedAt: sql`CURRENT_TIMESTAMP`,
      },
    });

    const [saved] = await db
      .select()
      .from(gameScores)
      .where(sql`${gameScores.playerId} = ${playerId} AND ${gameScores.gameId} = ${gameId}`)
      .limit(1);

    if (!saved) throw new Error("점수 저장 결과를 확인하지 못했어요.");

    return Response.json({ score: saved }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "점수를 저장하지 못했어요.";
    return Response.json({ error: message }, { status: 500 });
  }
}
