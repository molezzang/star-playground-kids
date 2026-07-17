import { sql } from "drizzle-orm";
import { integer, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

export const gameScores = sqliteTable("game_scores", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  playerId: text("player_id").notNull(),
  gameId: integer("game_id").notNull(),
  bestScore: integer("best_score").notNull().default(0),
  lastScore: integer("last_score").notNull().default(0),
  totalPlays: integer("total_plays").notNull().default(0),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
}, (table) => [
  uniqueIndex("game_scores_player_game_idx").on(table.playerId, table.gameId),
]);
