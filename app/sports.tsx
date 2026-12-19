"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";

type Difficulty = 1 | 2 | 3;
type SportProps = { onComplete: (score?: number) => void; difficulty: Difficulty; stage: number };

// 0 → 100 → 0 으로 왔다 갔다 하는 값 (속도: 초당 몇 번 왕복)
function useSweep(active: boolean, speed: number) {
  const [value, setValue] = useState(0);
  const ref = useRef(0);
  useEffect(() => {
    if (!active) return;
    let frame = 0;
    const start = performance.now() - (ref.current / 200) * (1000 / speed);
    const loop = (now: number) => {
      const t = ((now - start) / 1000) * speed;
      const phase = t - Math.floor(t);
      const next = phase < 0.5 ? phase * 200 : (1 - phase) * 200;
      ref.current = next;
      setValue(next);
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [active, speed]);
  return [value, ref] as const;
}

function ResultCover({ win, title, detail, onRetry }: { win: boolean; title: string; detail: string; onRetry: () => void }) {
  return (
    <div className="sport-cover" role="status">
      <span aria-hidden="true">{win ? "🏆" : "💪"}</span>
      <strong>{title}</strong>
      <p>{detail}</p>
      {!win && <button type="button" onClick={onRetry}>다시 도전 ↻</button>}
    </div>
  );
}

/* ⚽ 승부차기 ------------------------------------------------------------ */
export function PenaltyKick({ onComplete, difficulty, stage }: SportProps) {
  const kicks = 5;
  const need = difficulty === 1 ? 3 : 4;
  const speed = (difficulty === 1 ? 0.55 : difficulty === 2 ? 0.75 : 0.95) + stage * 0.012;
  const keeperWidth = (difficulty === 1 ? 22 : difficulty === 2 ? 26 : 30) + Math.min(6, stage * 0.15);
  const readChance = Math.min(0.75, (difficulty === 1 ? 0.2 : difficulty === 2 ? 0.35 : 0.5) + stage * 0.006);

  const [round, setRound] = useState(0);
  const [goals, setGoals] = useState(0);
  const [shot, setShot] = useState<{ x: number; keeper: number; result: "goal" | "save" | "miss" } | null>(null);
  const [history, setHistory] = useState<Array<"goal" | "save" | "miss">>([]);
  const [done, setDone] = useState(false);
  const [aim, aimRef] = useSweep(!shot && !done, speed);

  const kick = () => {
    if (shot || done) return;
    const x = aimRef.current;
    const inside = x >= 8 && x <= 92;
    const keeper = Math.random() < readChance
      ? Math.max(12, Math.min(88, x + (Math.random() - 0.5) * keeperWidth * 0.6))
      : 15 + Math.random() * 70;
    const saved = inside && Math.abs(keeper - x) < keeperWidth / 2;
    const result: "goal" | "save" | "miss" = !inside ? "miss" : saved ? "save" : "goal";
    setShot({ x, keeper, result });
    const nextGoals = goals + (result === "goal" ? 1 : 0);
    const nextHistory = [...history, result];
    window.setTimeout(() => {
      setGoals(nextGoals);
      setHistory(nextHistory);
      setShot(null);
      const nextRound = round + 1;
      setRound(nextRound);
      const remaining = kicks - nextRound;
      if (nextGoals >= need) {
        setDone(true);
        onComplete(nextGoals * 220 + remaining * 120 + stage * 15);
      } else if (nextGoals + remaining < need) {
        setDone(true);
      }
    }, 1100);
  };

  const retry = () => { setRound(0); setGoals(0); setHistory([]); setShot(null); setDone(false); };
  const won = goals >= need;

  return (
    <div className="sport-game">
      <p className="game-intro">왔다 갔다 하는 조준점이 골대 안에 있을 때 <b>슛!</b> 골키퍼를 피해서 {kicks}번 중 {need}골을 넣어!</p>
      <div className="mini-hud"><span>⚽ 승부차기</span><strong>골 {goals} / {need}</strong><i>{history.map((h, i) => <b key={i}>{h === "goal" ? "⚽" : h === "save" ? "🧤" : "❌"}</b>)}{Array.from({ length: kicks - history.length }, (_, i) => <b key={`e${i}`}>⚪</b>)}</i></div>
      <div className="pitch" onPointerDown={kick} role="button" aria-label="슛하기" tabIndex={0} onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") kick(); }}>
        <div className="goal-frame">
          <div className="goal-net" />
          <div className="keeper" style={{ left: `${shot ? shot.keeper : 50}%`, width: `${keeperWidth}%`, transition: shot ? "left .35s ease-out" : "left .6s ease" }}>🧤🧍🧤</div>
          {!shot && !done && <div className="aim-marker" style={{ left: `${aim}%` }}>🎯</div>}
        </div>
        <div className={`soccer-ball${shot ? " flying" : ""}`} style={shot ? { left: `${shot.x}%`, bottom: shot.result === "miss" ? "96%" : "70%" } : undefined}>⚽</div>
        {shot && <div className={`shot-label ${shot.result}`}>{shot.result === "goal" ? "골인!! 🎉" : shot.result === "save" ? "막혔다! 🧤" : "빗나갔어!"}</div>}
        {!shot && !done && <div className="tap-hint">화면을 톡! 눌러서 슛</div>}
        {done && <ResultCover win={won} title={won ? "승부차기 승리!" : "아쉽다!"} detail={won ? `${goals}골 성공!` : `${need}골이 필요해. 다시 차 보자!`} onRetry={retry} />}
      </div>
    </div>
  );
}

/* 🏀 농구 슛 ------------------------------------------------------------- */
export function BasketballShot({ onComplete, difficulty, stage }: SportProps) {
  const shots = 10;
  const need = difficulty === 1 ? 6 : difficulty === 2 ? 7 : 8;
  const speed = (difficulty === 1 ? 0.7 : difficulty === 2 ? 0.95 : 1.2) + stage * 0.015;
  const zoneSize = Math.max(7, (difficulty === 1 ? 20 : difficulty === 2 ? 15 : 11) - stage * 0.12);
  const [zoneCenter, setZoneCenter] = useState(70);
  const [made, setMade] = useState(0);
  const [taken, setTaken] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bonus, setBonus] = useState(0);
  const [flight, setFlight] = useState<"swish" | "in" | "rim" | "short" | "long" | null>(null);
  const [done, setDone] = useState(false);
  const [power, powerRef] = useSweep(!flight && !done, speed);

  const shoot = () => {
    if (flight || done) return;
    const p = powerRef.current;
    const diff = Math.abs(p - zoneCenter);
    const result = diff <= zoneSize * 0.18 ? "swish" : diff <= zoneSize / 2 ? "in" : diff <= zoneSize / 2 + 5 ? "rim" : p < zoneCenter ? "short" : "long";
    const scored = result === "swish" || result === "in";
    setFlight(result);
    const nextMade = made + (scored ? 1 : 0);
    const nextStreak = scored ? streak + 1 : 0;
    const nextBonus = bonus + (result === "swish" ? 60 : 0) + (scored && nextStreak >= 3 ? 40 : 0);
    window.setTimeout(() => {
      setMade(nextMade);
      setStreak(nextStreak);
      setBonus(nextBonus);
      const nextTaken = taken + 1;
      setTaken(nextTaken);
      setFlight(null);
      if (difficulty >= 2) setZoneCenter(45 + Math.random() * 45);
      if (nextMade >= need) {
        setDone(true);
        onComplete(nextMade * 140 + nextBonus + (shots - nextTaken) * 90 + stage * 15);
      } else if (nextMade + (shots - nextTaken) < need) setDone(true);
    }, 950);
  };

  const retry = () => { setMade(0); setTaken(0); setStreak(0); setBonus(0); setFlight(null); setDone(false); setZoneCenter(70); };
  const won = made >= need;

  return (
    <div className="sport-game">
      <p className="game-intro">힘 게이지가 <b>초록 칸</b>에 왔을 때 슛! 가운데 노란 줄이면 <b>클린슛</b> 보너스, 3연속 성공도 보너스야.</p>
      <div className="mini-hud"><span>🏀 농구 슛</span><strong>성공 {made} / {need}</strong><i>남은 공 {shots - taken}개{streak >= 2 ? ` · 🔥${streak}연속` : ""}</i></div>
      <div className="court" onPointerDown={shoot} role="button" aria-label="슛하기" tabIndex={0} onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") shoot(); }}>
        <div className="hoop"><div className="backboard" /><div className={`rim${flight === "rim" ? " shake" : ""}`} /><div className="hoop-net" /></div>
        <div className={`basketball${flight ? ` ball-${flight}` : ""}`}>🏀</div>
        <div className="power-gauge" aria-hidden="true">
          <div className="power-zone" style={{ bottom: `${zoneCenter - zoneSize / 2}%`, height: `${zoneSize}%` }}><i /></div>
          <div className="power-needle" style={{ bottom: `${flight ? powerRef.current : power}%` }} />
        </div>
        {flight && <div className={`shot-label ${flight === "swish" || flight === "in" ? "goal" : "save"}`}>{flight === "swish" ? "클린슛!! ✨" : flight === "in" ? "골인! 🎉" : flight === "rim" ? "림에 맞았어!" : flight === "short" ? "힘이 약했어" : "너무 셌어!"}</div>}
        {!flight && !done && <div className="tap-hint">화면을 톡! 눌러서 슛</div>}
        {done && <ResultCover win={won} title={won ? "농구 챔피언!" : "아쉽다!"} detail={won ? `${made}골 성공!` : `${need}골이 필요해. 다시 던져 보자!`} onRetry={retry} />}
      </div>
    </div>
  );
}

/* ⚾ 홈런 더비 ----------------------------------------------------------- */
type Pitch = { duration: number; curve: boolean; start: number };
export function HomeRunDerby({ onComplete, difficulty, stage }: SportProps) {
  const pitches = 10;
  const need = difficulty === 1 ? 8 : difficulty === 2 ? 11 : 14;
  const baseDuration = Math.max(420, (difficulty === 1 ? 1150 : difficulty === 2 ? 950 : 780) - stage * 9);
  const [pitch, setPitch] = useState<Pitch | null>(null);
  const [progress, setProgress] = useState(0);
  const [count, setCount] = useState(0);
  const [points, setPoints] = useState(0);
  const [log, setLog] = useState<string[]>([]);
  const [result, setResult] = useState<"homerun" | "hit" | "foul" | "strike" | null>(null);
  const [done, setDone] = useState(false);
  const swungRef = useRef(false);

  const nextPitch = useCallback(() => {
    const curve = difficulty >= 2 && Math.random() < (difficulty === 2 ? 0.3 : 0.45);
    const duration = baseDuration * (0.85 + Math.random() * 0.35);
    swungRef.current = false;
    setResult(null);
    setPitch({ duration, curve, start: performance.now() + 700 + Math.random() * 600 });
  }, [baseDuration, difficulty]);

  useEffect(() => { nextPitch(); }, [nextPitch]);

  // 공의 진행도 (0: 투수, 1: 타자). 변화구는 중간에 멈칫해요.
  const progressAt = useCallback((now: number, p: Pitch) => {
    const t = (now - p.start) / p.duration;
    if (t <= 0) return 0;
    if (!p.curve) return t;
    if (t < 0.45) return t * 0.9;
    if (t < 0.65) return 0.405 + (t - 0.45) * 0.3;
    return 0.465 + (t - 0.65) * (0.535 / 0.35);
  }, []);

  const finishPitch = useCallback((kind: "homerun" | "hit" | "foul" | "strike") => {
    setResult(kind);
    const gained = kind === "homerun" ? 3 : kind === "hit" ? 1 : 0;
    const nextPoints = points + gained;
    const nextCount = count + 1;
    window.setTimeout(() => {
      setPoints(nextPoints);
      setCount(nextCount);
      setLog((previous) => [...previous, kind === "homerun" ? "💥" : kind === "hit" ? "🟢" : kind === "foul" ? "🟡" : "❌"]);
      if (nextPoints >= need) {
        setDone(true);
        setPitch(null);
        onComplete(nextPoints * 90 + (pitches - nextCount) * 110 + stage * 15);
      } else if (nextCount >= pitches) {
        setDone(true);
        setPitch(null);
      } else nextPitch();
    }, 1000);
  }, [count, need, nextPitch, onComplete, points, stage]);

  useEffect(() => {
    if (!pitch || result) return;
    let frame = 0;
    const loop = (now: number) => {
      const value = progressAt(now, pitch);
      setProgress(Math.min(1.15, value));
      if (value > 1.12 && !swungRef.current) { swungRef.current = true; finishPitch("strike"); return; }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [pitch, result, progressAt, finishPitch]);

  const swing = () => {
    if (!pitch || result || done || swungRef.current) return;
    const value = progressAt(performance.now(), pitch);
    if (value <= 0.05) return;
    swungRef.current = true;
    const miss = Math.abs(value - 1);
    const perfect = difficulty === 1 ? 0.07 : difficulty === 2 ? 0.055 : 0.045;
    finishPitch(miss <= perfect ? "homerun" : miss <= perfect * 2.2 ? "hit" : miss <= perfect * 3.6 ? "foul" : "strike");
  };

  const retry = () => { setCount(0); setPoints(0); setLog([]); setDone(false); nextPitch(); };
  const won = points >= need;

  return (
    <div className="sport-game">
      <p className="game-intro">공이 <b>타석의 빨간 원</b>에 딱 왔을 때 스윙! 홈런 3점, 안타 1점. 공 {pitches}개로 {need}점을 내 봐!{difficulty >= 2 ? " 멈칫하는 변화구 조심!" : ""}</p>
      <div className="mini-hud"><span>⚾ 홈런 더비</span><strong>{points} / {need}점</strong><i>남은 공 {pitches - count}개 {log.join("")}</i></div>
      <div className="ballpark" onPointerDown={swing} role="button" aria-label="스윙하기" tabIndex={0} onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") swing(); }}>
        <div className="pitcher">🧢</div>
        <div className="strike-zone" />
        {pitch && !result && progress > 0 && <div className="baseball" style={{ top: `${10 + Math.min(progress, 1.15) * 68}%`, transform: `translateX(-50%) scale(${0.55 + Math.min(progress, 1.1) * 0.6})` }}>⚾</div>}
        <div className={`bat${result && result !== "strike" ? " swung" : ""}`}>🏏</div>
        {result && <div className={`shot-label ${result === "homerun" || result === "hit" ? "goal" : "save"}`}>{result === "homerun" ? "홈런!!! 💥" : result === "hit" ? "안타! 🟢" : result === "foul" ? "파울!" : "스트라이크!"}</div>}
        {!result && !done && <div className="tap-hint">화면을 톡! 눌러서 스윙</div>}
        {done && <ResultCover win={won} title={won ? "홈런왕 탄생!" : "아쉽다!"} detail={won ? `${points}점 달성!` : `${need}점이 필요해. 다시 쳐 보자!`} onRetry={retry} />}
      </div>
    </div>
  );
}

/* 🏒 에어하키 ------------------------------------------------------------ */
export function AirHockey({ onComplete, difficulty, stage }: SportProps) {
  const target = difficulty === 1 ? 3 : difficulty === 2 ? 4 : 5;
  const cpuSpeed = (difficulty === 1 ? 3.2 : difficulty === 2 ? 4.4 : 5.6) + stage * 0.05;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const [score, setScore] = useState({ me: 0, cpu: 0 });
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const scoreRef = useRef({ me: 0, cpu: 0 });
  const startTime = useRef(0);

  useEffect(() => {
    if (!running) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const W = 320, H = 480, R = 22, PR = 12, GOAL = 120;
    const me = { x: W / 2, y: H - 60, vx: 0, vy: 0 };
    const cpu = { x: W / 2, y: 60 };
    let puck = { x: W / 2, y: H / 2, vx: 0, vy: 0 };
    let pause = 40;
    let frame = 0;
    const resetPuck = (towardMe: boolean) => {
      puck = { x: W / 2, y: H / 2, vx: (Math.random() - 0.5) * 2, vy: towardMe ? 2.2 : -2.2 };
      pause = 45;
    };
    resetPuck(Math.random() < 0.5);

    const hit = (paddle: { x: number; y: number }, pvx: number, pvy: number) => {
      const dx = puck.x - paddle.x, dy = puck.y - paddle.y;
      const dist = Math.hypot(dx, dy);
      if (dist < R + PR && dist > 0) {
        const nx = dx / dist, ny = dy / dist;
        puck.x = paddle.x + nx * (R + PR);
        puck.y = paddle.y + ny * (R + PR);
        const rel = (puck.vx - pvx) * nx + (puck.vy - pvy) * ny;
        if (rel < 0) {
          puck.vx -= 1.9 * rel * nx;
          puck.vy -= 1.9 * rel * ny;
          puck.vx += pvx * 0.5; puck.vy += pvy * 0.5;
        }
        const sp = Math.hypot(puck.vx, puck.vy);
        const max = 13 + stage * 0.08;
        if (sp > max) { puck.vx = (puck.vx / sp) * max; puck.vy = (puck.vy / sp) * max; }
      }
    };

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#eaf7ff"; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = "#b9dcf5"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(W / 2, H / 2, 50, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#ff7d9c"; ctx.fillRect((W - GOAL) / 2, 0, GOAL, 6);
      ctx.fillStyle = "#6c8dff"; ctx.fillRect((W - GOAL) / 2, H - 6, GOAL, 6);
      const disc = (x: number, y: number, r: number, fill: string, ring: string) => {
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = ring; ctx.stroke();
      };
      disc(cpu.x, cpu.y, R, "#ffb3c6", "#ff5f86");
      disc(me.x, me.y, R, "#b9c8ff", "#5a76ff");
      disc(puck.x, puck.y, PR, "#4b3b59", "#2b2033");
    };

    const loop = () => {
      // 내 패들: 손가락 따라가기 (내 진영만)
      if (pointer.current) {
        const tx = Math.max(R, Math.min(W - R, pointer.current.x));
        const ty = Math.max(H / 2 + R, Math.min(H - R, pointer.current.y));
        me.vx = (tx - me.x) * 0.5; me.vy = (ty - me.y) * 0.5;
        me.x += me.vx; me.y += me.vy;
      } else { me.vx = 0; me.vy = 0; }

      // 컴퓨터 패들
      const homeY = 60;
      const chase = puck.y < H / 2 + 20 && puck.vy <= 1.5;
      const tx = chase ? puck.x : W / 2 + (puck.x - W / 2) * 0.4;
      const ty = chase ? Math.min(H / 2 - R, puck.y - 6) : homeY;
      const cdx = tx - cpu.x, cdy = ty - cpu.y;
      const cd = Math.hypot(cdx, cdy);
      const step = Math.min(cpuSpeed, cd);
      const cvx = cd ? (cdx / cd) * step : 0, cvy = cd ? (cdy / cd) * step : 0;
      cpu.x += cvx; cpu.y += cvy;

      if (pause > 0) pause -= 1;
      else {
        puck.x += puck.vx; puck.y += puck.vy;
        puck.vx *= 0.995; puck.vy *= 0.995;
        if (puck.x < PR) { puck.x = PR; puck.vx = Math.abs(puck.vx); }
        if (puck.x > W - PR) { puck.x = W - PR; puck.vx = -Math.abs(puck.vx); }
        const inGoal = Math.abs(puck.x - W / 2) < GOAL / 2;
        if (puck.y < PR) {
          if (inGoal) { scoreRef.current = { ...scoreRef.current, me: scoreRef.current.me + 1 }; setScore(scoreRef.current); resetPuck(false); }
          else { puck.y = PR; puck.vy = Math.abs(puck.vy); }
        }
        if (puck.y > H - PR) {
          if (inGoal) { scoreRef.current = { ...scoreRef.current, cpu: scoreRef.current.cpu + 1 }; setScore(scoreRef.current); resetPuck(true); }
          else { puck.y = H - PR; puck.vy = -Math.abs(puck.vy); }
        }
        hit(me, me.vx, me.vy);
        hit(cpu, cvx, cvy);
      }
      draw();
      const { me: mine, cpu: theirs } = scoreRef.current;
      if (mine >= target || theirs >= target) {
        setRunning(false);
        setDone(true);
        if (mine >= target) {
          const seconds = (performance.now() - startTime.current) / 1000;
          onComplete(mine * 200 - theirs * 60 + Math.max(0, 600 - Math.round(seconds) * 6) + stage * 15);
        }
        return;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [running, cpuSpeed, onComplete, stage, target]);

  const toCanvas = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    pointer.current = { x: ((event.clientX - rect.left) / rect.width) * 320, y: ((event.clientY - rect.top) / rect.height) * 480 };
  };

  const start = () => { scoreRef.current = { me: 0, cpu: 0 }; setScore(scoreRef.current); setDone(false); startTime.current = performance.now(); setRunning(true); };
  const won = score.me >= target;

  return (
    <div className="sport-game">
      <p className="game-intro">아래쪽 파란 패들을 손가락으로 움직여서 퍽을 쳐! 위쪽 골대에 {target}골 먼저 넣으면 이겨.</p>
      <div className="mini-hud"><span>🏒 에어하키</span><strong>나 {score.me} : {score.cpu} 별토끼</strong><i>{target}골 먼저!</i></div>
      <div className="hockey-wrap">
        <canvas
          ref={canvasRef}
          width={320}
          height={480}
          className="hockey-table"
          onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); toCanvas(event); }}
          onPointerMove={toCanvas}
          onPointerUp={() => { pointer.current = null; }}
          onPointerCancel={() => { pointer.current = null; }}
        />
        {!running && !done && <div className="sport-cover"><span aria-hidden="true">🏒</span><strong>준비됐니?</strong><button type="button" onClick={start}>시작!</button></div>}
        {done && <ResultCover win={won} title={won ? "에어하키 승리!" : "별토끼가 이겼어!"} detail={`${score.me} : ${score.cpu}`} onRetry={start} />}
      </div>
    </div>
  );
}
