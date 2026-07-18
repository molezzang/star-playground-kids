"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

type Category = "말놀이" | "두뇌" | "만들기" | "빠른게임";

type Game = {
  id: number;
  title: string;
  description: string;
  icon: string;
  category: Category;
  color: string;
  tag?: string;
};

type Difficulty = 1 | 2 | 3;

type ScoreRecord = {
  id?: number;
  playerId?: string;
  gameId: number;
  bestScore: number;
  lastScore: number;
  totalPlays: number;
  updatedAt?: string;
};

type CompleteProps = {
  onComplete: (score?: number) => void;
  difficulty: Difficulty;
};

const games: Game[] = [
  { id: 1, title: "끝말잇기", description: "마지막 글자로 새 단어를 이어 봐!", icon: "🍎", category: "말놀이", color: "#ff91b8", tag: "인기" },
  { id: 2, title: "초성 퀴즈", description: "꼬불꼬불 초성을 보고 정답 찾기", icon: "🔤", category: "말놀이", color: "#a98cff" },
  { id: 3, title: "스무고개", description: "동물을 떠올리고 질문에 대답해 줘", icon: "🐰", category: "두뇌", color: "#6dcff6" },
  { id: 4, title: "로봇 만들기", description: "모양과 색, 옷을 끌어다 꾸며 봐", icon: "🤖", category: "만들기", color: "#64d8c0", tag: "추천" },
  { id: 5, title: "짝꿍 카드", description: "뒤집힌 카드 속 같은 친구 찾기", icon: "🃏", category: "두뇌", color: "#ffb85c" },
  { id: 6, title: "풍선 팡팡", description: "통통 튀는 풍선을 빠르게 터뜨려!", icon: "🎈", category: "빠른게임", color: "#ff7f8e" },
  { id: 7, title: "색깔 실험실", description: "두 색을 섞으면 어떤 색이 될까?", icon: "🎨", category: "두뇌", color: "#55cde2" },
  { id: 8, title: "숫자 톡톡", description: "1부터 10까지 차례대로 눌러 봐", icon: "🔢", category: "빠른게임", color: "#ffd25e" },
  { id: 9, title: "구름 미로", description: "방향 버튼으로 별을 찾아가자", icon: "☁️", category: "두뇌", color: "#8cb8ff" },
  { id: 10, title: "낱말 타자", description: "보이는 낱말을 또박또박 입력해 봐", icon: "⌨️", category: "말놀이", color: "#cf91f5" },
  { id: 11, title: "가위바위보", description: "별토끼와 신나는 한 판 승부!", icon: "✌️", category: "빠른게임", color: "#ff9e72" },
  { id: 12, title: "다음은 뭘까?", description: "반복되는 그림 규칙을 찾아 봐", icon: "🌈", category: "두뇌", color: "#6bd4a8" },
  { id: 13, title: "다른 친구 찾기", description: "딱 하나 다른 그림을 콕!", icon: "🔎", category: "빠른게임", color: "#f38fc8" },
  { id: 14, title: "이모지 수수께끼", description: "그림 두 개가 말하는 낱말은?", icon: "🧩", category: "말놀이", color: "#9b9cf2" },
  { id: 15, title: "과일 계산", description: "달콤한 과일로 더하기와 빼기", icon: "🍓", category: "두뇌", color: "#ff778d" },
  { id: 16, title: "삼목 대결", description: "가로세로대각선, 먼저 세 칸 잇기", icon: "⭕", category: "두뇌", color: "#65c6d4" },
  { id: 17, title: "반짝 그림판", description: "알록달록 자유롭게 그림을 그려 봐", icon: "🖍️", category: "만들기", color: "#f5a6d2" },
  { id: 18, title: "별빛 퍼즐", description: "조각을 움직여 숫자를 가지런히!", icon: "⭐", category: "두뇌", color: "#efbf47" },
  { id: 19, title: "멜로디 기억", description: "반짝인 색깔 순서를 기억해 눌러 봐", icon: "🎵", category: "두뇌", color: "#8f83ec" },
  { id: 20, title: "요정 코디", description: "머리와 옷, 장식을 골라 꾸며 줘", icon: "🧚", category: "만들기", color: "#ff86b8", tag: "NEW" },
];

const categories: Array<"전체" | Category> = ["전체", "말놀이", "두뇌", "만들기", "빠른게임"];

function shuffle<T>(items: T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function Home() {
  const [activeGame, setActiveGame] = useState<number | null>(null);
  const [category, setCategory] = useState<"전체" | Category>("전체");
  const [search, setSearch] = useState("");
  const [completed, setCompleted] = useState<number[]>([]);
  const [playerId, setPlayerId] = useState("");
  const [scores, setScores] = useState<Record<number, ScoreRecord>>({});
  const [scoreStatus, setScoreStatus] = useState<"loading" | "saved" | "saving" | "offline">("loading");

  useEffect(() => {
    const saved = window.localStorage.getItem("star-playground-completed");
    if (saved) {
      try {
        setCompleted(JSON.parse(saved));
      } catch {
        window.localStorage.removeItem("star-playground-completed");
      }
    }
  }, []);

  useEffect(() => {
    let id = window.localStorage.getItem("star-playground-player-id") ?? "";
    if (!/^star_[a-z0-9-]{12,64}$/.test(id)) {
      id = `star_${window.crypto.randomUUID()}`;
      window.localStorage.setItem("star-playground-player-id", id);
    }
    setPlayerId(id);

    fetch(`/api/scores?playerId=${encodeURIComponent(id)}`)
      .then((response) => {
        if (!response.ok) throw new Error("score load failed");
        return response.json() as Promise<{ scores: ScoreRecord[] }>;
      })
      .then(({ scores: savedScores }) => {
        setScores(Object.fromEntries(savedScores.map((score) => [score.gameId, score])));
        setScoreStatus("saved");
      })
      .catch(() => setScoreStatus("offline"));
  }, []);

  useEffect(() => {
    if (activeGame === null) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveGame(null);
    };
    document.body.classList.add("modal-open");
    window.addEventListener("keydown", close);
    return () => {
      document.body.classList.remove("modal-open");
      window.removeEventListener("keydown", close);
    };
  }, [activeGame]);

  const filteredGames = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return games.filter((game) => {
      const inCategory = category === "전체" || game.category === category;
      const inSearch = !keyword || `${game.title} ${game.description}`.toLowerCase().includes(keyword);
      return inCategory && inSearch;
    });
  }, [category, search]);

  const handleComplete = useCallback((score = 100) => {
    if (activeGame === null) return;
    setCompleted((previous) => {
      if (previous.includes(activeGame)) return previous;
      const next = [...previous, activeGame];
      window.localStorage.setItem("star-playground-completed", JSON.stringify(next));
      return next;
    });
    const roundedScore = Math.max(0, Math.round(score));
    setScores((previous) => {
      const old = previous[activeGame];
      return {
        ...previous,
        [activeGame]: {
          gameId: activeGame,
          bestScore: Math.max(old?.bestScore ?? 0, roundedScore),
          lastScore: roundedScore,
          totalPlays: (old?.totalPlays ?? 0) + 1,
        },
      };
    });

    if (!playerId) return;
    setScoreStatus("saving");
    fetch("/api/scores", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ playerId, gameId: activeGame, score: roundedScore }),
    })
      .then((response) => {
        if (!response.ok) throw new Error("score save failed");
        return response.json() as Promise<{ score: ScoreRecord }>;
      })
      .then(({ score: savedScore }) => {
        setScores((previous) => ({ ...previous, [activeGame]: savedScore }));
        setScoreStatus("saved");
      })
      .catch(() => setScoreStatus("offline"));
  }, [activeGame, playerId]);

  const selectedGame = games.find((game) => game.id === activeGame) ?? null;
  const totalBestScore = Object.values(scores).reduce((total, score) => total + score.bestScore, 0);

  return (
    <main>
      <div className="sky-decor sky-decor-one" aria-hidden="true">✦</div>
      <div className="sky-decor sky-decor-two" aria-hidden="true">♡</div>
      <div className="sky-decor sky-decor-three" aria-hidden="true">✿</div>

      <header className="topbar">
        <a className="brand" href="#top" aria-label="별별 놀이터 홈">
          <span className="brand-mark" aria-hidden="true">★</span>
          <span>별별 놀이터</span>
        </a>
        <div className="top-actions">
          <div className="score-wallet" aria-label={`최고 점수 합계 ${totalBestScore}점`}>
            <span aria-hidden="true">🏆</span>
            <strong>{totalBestScore.toLocaleString()}</strong>
            <small>점</small>
          </div>
          <div className="star-wallet" aria-label={`모은 별 ${completed.length * 3}개`}>
            <span aria-hidden="true">⭐</span>
            <strong>{completed.length * 3}</strong>
          </div>
          <a className="store-link" href="/store">
            <span aria-hidden="true">🎁</span>
            <span><strong>추천상점</strong><small>보호자용</small></span>
          </a>
          <a className="parent-link" href="#safety">보호자 안내</a>
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span aria-hidden="true">✨</span> 오늘은 뭐 하고 놀까?</div>
          <h1>재미가 <em>반짝반짝!</em><br />우리들의 게임 놀이터</h1>
          <p>말놀이부터 그림 그리기까지, 좋아하는 게임을 골라 신나게 놀아 봐!</p>
          <button className="primary-cta" type="button" onClick={() => setActiveGame(4)}>
            <span aria-hidden="true">🤖</span> 오늘의 추천 게임
          </button>
        </div>
        <div className="hero-scene" aria-label="구름 위에서 노는 별토끼와 친구들">
          <div className="rainbow" aria-hidden="true"><i /><i /><i /><i /></div>
          <div className="cloud cloud-back" aria-hidden="true" />
          <div className="mascot mascot-rabbit" aria-hidden="true">🐰</div>
          <div className="mascot mascot-star" aria-hidden="true">⭐</div>
          <div className="mascot mascot-bear" aria-hidden="true">🐻</div>
          <div className="cloud cloud-front" aria-hidden="true" />
          <span className="floating-note note-one" aria-hidden="true">♪</span>
          <span className="floating-note note-two" aria-hidden="true">♡</span>
        </div>
      </section>

      <section className="game-library" aria-labelledby="game-library-title">
        <div className="section-heading">
          <div>
            <span className="section-kicker">20가지 재미</span>
            <h2 id="game-library-title">게임 골라보기</h2>
          </div>
          <label className="search-box">
            <span className="sr-only">게임 검색</span>
            <span aria-hidden="true">🔎</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="어떤 게임을 찾을까?" />
          </label>
        </div>

        <div className="category-tabs" aria-label="게임 종류">
          {categories.map((item) => (
            <button
              type="button"
              key={item}
              className={category === item ? "active" : ""}
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item === "전체" ? "🌟 " : item === "말놀이" ? "💬 " : item === "두뇌" ? "🧠 " : item === "만들기" ? "🎨 " : "⚡ "}
              {item}
            </button>
          ))}
        </div>

        {filteredGames.length > 0 ? (
          <div className="game-grid">
            {filteredGames.map((game) => (
              <button
                className="game-card"
                style={{ "--card-color": game.color } as CSSProperties}
                type="button"
                key={game.id}
                onClick={() => setActiveGame(game.id)}
              >
                {game.tag && <span className="game-tag">{game.tag}</span>}
                {completed.includes(game.id) && <span className="complete-badge" aria-label="해낸 게임">✓</span>}
                <span className="game-icon" aria-hidden="true">{game.icon}</span>
                <span className="game-info">
                  <strong>{game.title}</strong>
                  <small>{game.description}</small>
                  <span className="card-score">{scores[game.id] ? `🏆 최고 ${scores[game.id].bestScore.toLocaleString()}점 · ${scores[game.id].totalPlays}판` : "첫 기록에 도전!"}</span>
                </span>
                <span className="play-arrow" aria-hidden="true">→</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span aria-hidden="true">🪄</span>
            <strong>앗, 게임이 숨어 버렸어!</strong>
            <p>다른 이름으로 찾아보자.</p>
          </div>
        )}
      </section>

      <section className="progress-card" aria-label="나의 놀이 기록">
        <div className="progress-friend" aria-hidden="true">🦄</div>
        <div className="progress-copy">
          <span>나의 반짝 기록</span>
          <h2>{completed.length === 0 ? "첫 게임을 시작해 볼까?" : `${completed.length}개의 게임을 해냈어!`}</h2>
          <div className="progress-track" aria-label={`20개 중 ${completed.length}개 완료`}>
            <i style={{ width: `${(completed.length / games.length) * 100}%` }} />
          </div>
        </div>
        <div className="progress-stars"><strong>{completed.length * 3}</strong><span>모은 별 ⭐</span></div>
      </section>

      <section className="store-teaser" aria-labelledby="store-teaser-title">
        <div className="store-teaser-art" aria-hidden="true">
          <span>🧩</span><span>🎨</span><span>🤖</span>
        </div>
        <div className="store-teaser-copy">
          <span>FOR PARENTS · 보호자 추천</span>
          <h2 id="store-teaser-title">게임에서 좋아했던 놀이를<br />집에서도 이어가요</h2>
          <p>한글 교구, 만들기 키트, 과학 장난감까지 아이의 관심사에 맞춰 골랐어요.</p>
          <div className="store-teaser-tags" aria-label="추천 상품 종류">
            <i>한글·수학</i><i>미술·만들기</i><i>과학·로봇</i><i>보드게임</i>
          </div>
        </div>
        <a className="store-teaser-button" href="/store">
          별별 추천상점 보기 <span aria-hidden="true">→</span>
        </a>
      </section>

      <footer id="safety">
        <div><strong>별별 놀이터</strong><span>게임 중 광고 없이, 로그인 없이, 마음 편히 놀아요.</span></div>
        <p>추천상점은 보호자용 공간이며 상품 구매는 쿠팡에서 진행돼요. 아이의 개인 정보는 입력하지 않아도 됩니다.</p>
      </footer>

      {selectedGame && (
        <GameModal
          game={selectedGame}
          completed={completed.includes(selectedGame.id)}
          score={scores[selectedGame.id]}
          scoreStatus={scoreStatus}
          onClose={() => setActiveGame(null)}
          onComplete={handleComplete}
        />
      )}
    </main>
  );
}

function GameModal({ game, completed, score, scoreStatus, onClose, onComplete }: { game: Game; completed: boolean; score?: ScoreRecord; scoreStatus: "loading" | "saved" | "saving" | "offline"; onClose: () => void; onComplete: (score?: number) => void }) {
  const [difficulty, setDifficulty] = useState<Difficulty>(2);
  const [lastAward, setLastAward] = useState<number | null>(null);
  const finishGame = useCallback((baseScore = 100) => {
    const multiplier = difficulty === 1 ? 1 : difficulty === 2 ? 1.5 : 2;
    const finalScore = Math.round(baseScore * multiplier);
    setLastAward(finalScore);
    onComplete(finalScore);
  }, [difficulty, onComplete]);

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="game-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" style={{ "--game-color": game.color } as CSSProperties}>
        <header className="modal-header">
          <div className="modal-title-wrap">
            <span className="modal-icon" aria-hidden="true">{game.icon}</span>
            <div><span>{game.category}</span><h2 id="modal-title">{game.title}</h2></div>
          </div>
          <div className="modal-header-actions">
            {completed && <span className="already-complete">⭐ 해냈어!</span>}
            <button className="close-button" type="button" onClick={onClose} aria-label="게임 닫기">×</button>
          </div>
        </header>
        <div className="session-bar">
          <div className="difficulty-picker" aria-label="난이도 선택">
            <span>난이도</span>
            {([1, 2, 3] as Difficulty[]).map((level) => (
              <button type="button" key={level} className={difficulty === level ? "active" : ""} onClick={() => { setDifficulty(level); setLastAward(null); }}>
                {level === 1 ? "🌱 쉬움" : level === 2 ? "🌟 보통" : "🔥 도전"}
              </button>
            ))}
          </div>
          <div className="score-summary">
            <span><small>최고 기록</small><strong>{(score?.bestScore ?? 0).toLocaleString()}점</strong></span>
            <span><small>도전 횟수</small><strong>{score?.totalPlays ?? 0}판</strong></span>
            <i className={`save-state ${scoreStatus}`}>{scoreStatus === "saving" ? "저장 중…" : scoreStatus === "offline" ? "다시 저장 예정" : "기록 저장됨"}</i>
          </div>
        </div>
        <div className="game-stage">
          {lastAward !== null && <div className="score-pop" role="status">+{lastAward.toLocaleString()}점! 🏆</div>}
          <GameContent key={`${game.id}-${difficulty}`} id={game.id} difficulty={difficulty} onComplete={finishGame} />
        </div>
      </section>
    </div>
  );
}

function GameContent({ id, onComplete, difficulty }: { id: number; onComplete: (score?: number) => void; difficulty: Difficulty }) {
  switch (id) {
    case 1: return <WordChain onComplete={onComplete} difficulty={difficulty} />;
    case 2: return <InitialQuiz onComplete={onComplete} difficulty={difficulty} />;
    case 3: return <TwentyQuestions onComplete={onComplete} difficulty={difficulty} />;
    case 4: return <RobotMaker onComplete={onComplete} difficulty={difficulty} />;
    case 5: return <MemoryMatch onComplete={onComplete} difficulty={difficulty} />;
    case 6: return <BalloonPop onComplete={onComplete} difficulty={difficulty} />;
    case 7: return <ColorLab onComplete={onComplete} difficulty={difficulty} />;
    case 8: return <NumberTap onComplete={onComplete} difficulty={difficulty} />;
    case 9: return <CloudMaze onComplete={onComplete} difficulty={difficulty} />;
    case 10: return <WordTyping onComplete={onComplete} difficulty={difficulty} />;
    case 11: return <RockPaperScissors onComplete={onComplete} difficulty={difficulty} />;
    case 12: return <PatternGame onComplete={onComplete} difficulty={difficulty} />;
    case 13: return <OddOneOut onComplete={onComplete} difficulty={difficulty} />;
    case 14: return <EmojiRiddle onComplete={onComplete} difficulty={difficulty} />;
    case 15: return <FruitMath onComplete={onComplete} difficulty={difficulty} />;
    case 16: return <TicTacToe onComplete={onComplete} difficulty={difficulty} />;
    case 17: return <SparkleCanvas onComplete={onComplete} difficulty={difficulty} />;
    case 18: return <StarPuzzle onComplete={onComplete} difficulty={difficulty} />;
    case 19: return <MelodyMemory onComplete={onComplete} difficulty={difficulty} />;
    case 20: return <FairyDressUp onComplete={onComplete} difficulty={difficulty} />;
    default: return null;
  }
}

function GameIntro({ children }: { children: React.ReactNode }) {
  return <p className="game-intro">{children}</p>;
}

function Celebration({ children = "참 잘했어! 반짝 별을 받았어!" }: { children?: React.ReactNode }) {
  return <div className="celebration"><span aria-hidden="true">🎉</span><strong>{children}</strong><span aria-hidden="true">⭐</span></div>;
}

function WordChain({ onComplete, difficulty }: CompleteProps) {
  const [words, setWords] = useState(["사과"]);
  const [input, setInput] = useState("");
  const [message, setMessage] = useState("‘과’로 시작하는 낱말을 적어 봐!");
  const [done, setDone] = useState(false);
  const needed = Array.from(words[words.length - 1]).at(-1) ?? "";
  const target = difficulty === 1 ? 5 : difficulty === 2 ? 7 : 10;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const word = input.trim().replace(/\s/g, "");
    if (word.length < (difficulty === 3 ? 3 : 2)) return setMessage(difficulty === 3 ? "도전 단계에서는 세 글자 이상 낱말을 적어 줘." : "두 글자보다 긴 낱말을 적어 줘.");
    if (!word.startsWith(needed)) return setMessage(`앗! ‘${needed}’로 시작해야 해.`);
    if (words.includes(word)) return setMessage("이미 나온 낱말이야. 다른 낱말은 없을까?");
    const next = [...words, word];
    setWords(next);
    setInput("");
    const last = Array.from(word).at(-1);
    setMessage(`좋아! 이제 ‘${last}’로 시작하는 낱말 차례야.`);
    if (next.length >= target) {
      setDone(true);
      onComplete(target * 110 + next.join("").length * 12);
    }
  };

  return (
    <div className="simple-game word-chain">
      <GameIntro>앞 낱말의 마지막 글자로 새 낱말을 이어 보자. {target}개를 이으면 성공!</GameIntro>
      <div className="mini-hud"><span>낱말 기차</span><strong>{words.length} / {target}</strong><i>{difficulty === 3 ? "세 글자 이상만!" : "중복 낱말은 안 돼!"}</i></div>
      <div className="word-bubbles">{words.map((word, index) => <span key={`${word}-${index}`}>{word}</span>)}</div>
      {done ? <Celebration>낱말 기차 완성! 정말 멋져!</Celebration> : (
        <>
          <div className="prompt-card"><b>{needed}</b><span>{message}</span></div>
          <form className="answer-row" onSubmit={submit}>
            <label className="sr-only" htmlFor="word-chain-input">새 낱말</label>
            <input id="word-chain-input" autoFocus value={input} onChange={(event) => setInput(event.target.value)} placeholder={`${needed}로 시작하는 낱말`} />
            <button type="submit">이어 붙이기</button>
          </form>
        </>
      )}
      <button className="text-button" type="button" onClick={() => { setWords(["사과"]); setDone(false); setMessage("‘과’로 시작하는 낱말을 적어 봐!"); }}>처음부터 다시</button>
    </div>
  );
}

const initialQuestions = [
  { initial: "ㅂㄴㄴ", answer: "바나나", hint: "노란색 과일" },
  { initial: "ㅁㅈㄱ", answer: "무지개", hint: "비 온 뒤 하늘에 보여" },
  { initial: "ㅎㅂㄱ", answer: "햄버거", hint: "동그란 빵 사이에 채소와 고기" },
  { initial: "ㄱㅇㅇ", answer: "고양이", hint: "야옹야옹 우는 동물" },
  { initial: "ㅌㅁㅌ", answer: "토마토", hint: "빨간색 채소이자 과일" },
  { initial: "ㅈㅈㄱ", answer: "자전거", hint: "두 바퀴를 씽씽 굴려" },
  { initial: "ㄷㅅㄱ", answer: "도서관", hint: "책이 아주 많은 곳" },
  { initial: "ㅇㅅㅋㄹ", answer: "아이스크림", hint: "차갑고 달콤한 간식" },
  { initial: "ㅂㄷㅂ", answer: "반딧불", hint: "밤에 빛나는 작은 곤충" },
  { initial: "ㄲㅂㄱ", answer: "꽃밭길", hint: "꽃이 핀 길" },
  { initial: "ㅅㅂㄲ", answer: "숨바꼭질", hint: "꼭꼭 숨어라 하는 놀이" },
  { initial: "ㅊㅋㅇㅇ", answer: "초코우유", hint: "갈색의 달콤한 우유" },
];

function InitialQuiz({ onComplete, difficulty }: CompleteProps) {
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<"" | "right" | "wrong">("");
  const [mistakes, setMistakes] = useState(0);
  const questionCount = difficulty === 1 ? 5 : difficulty === 2 ? 8 : 12;
  const questions = initialQuestions.slice(0, questionCount);
  const question = questions[index];

  const check = (event: FormEvent) => {
    event.preventDefault();
    if (input.trim() === question.answer) setResult("right");
    else { setResult("wrong"); setMistakes((value) => value + 1); }
  };

  const next = () => {
    if (index === questions.length - 1) {
      onComplete(Math.max(100, questions.length * 130 - mistakes * 25));
      setIndex(0);
      setMistakes(0);
    } else setIndex((value) => value + 1);
    setInput("");
    setResult("");
  };

  return (
    <div className="simple-game quiz-game">
      <GameIntro>초성만 보고 낱말을 맞혀 봐. 힌트도 살짝 열어 두었어!</GameIntro>
      <div className="mini-hud"><span>연속 퀴즈</span><strong>{index + 1} / {questions.length}</strong><i>실수 {mistakes}</i></div>
      <div className="initial-display">{question.initial}</div>
      {difficulty < 3 ? <div className="hint-pill">💡 힌트: {question.hint}</div> : <div className="hint-pill challenge">🔥 도전 단계는 힌트 없이!</div>}
      <form className="answer-row" onSubmit={check}>
        <input aria-label="초성 퀴즈 정답" autoFocus value={input} onChange={(event) => setInput(event.target.value)} placeholder="정답을 적어 줘" />
        <button type="submit">정답 확인</button>
      </form>
      {result === "wrong" && <p className="feedback wrong">조금 아쉬워! 천천히 다시 생각해 보자.</p>}
      {result === "right" && <div className="feedback right">딩동댕! 정답은 {question.answer} <button type="button" onClick={next}>{index === questions.length - 1 ? "점수 받기" : "다음 문제"}</button></div>}
    </div>
  );
}

type Animal = { name: string; emoji: string; water: boolean; fly: boolean; pet: boolean; big: boolean; longEars: boolean };
const animals: Animal[] = [
  { name: "토끼", emoji: "🐰", water: false, fly: false, pet: true, big: false, longEars: true },
  { name: "강아지", emoji: "🐶", water: false, fly: false, pet: true, big: false, longEars: false },
  { name: "코끼리", emoji: "🐘", water: false, fly: false, pet: false, big: true, longEars: true },
  { name: "고래", emoji: "🐳", water: true, fly: false, pet: false, big: true, longEars: false },
  { name: "오리", emoji: "🦆", water: true, fly: true, pet: false, big: false, longEars: false },
  { name: "나비", emoji: "🦋", water: false, fly: true, pet: false, big: false, longEars: false },
  { name: "고양이", emoji: "🐱", water: false, fly: false, pet: true, big: false, longEars: false },
  { name: "기린", emoji: "🦒", water: false, fly: false, pet: false, big: true, longEars: false },
  { name: "거북이", emoji: "🐢", water: true, fly: false, pet: true, big: false, longEars: false },
  { name: "펭귄", emoji: "🐧", water: true, fly: false, pet: false, big: false, longEars: false },
  { name: "독수리", emoji: "🦅", water: false, fly: true, pet: false, big: true, longEars: false },
  { name: "부엉이", emoji: "🦉", water: false, fly: true, pet: false, big: false, longEars: true },
];
const animalQuestions: Array<{ key: keyof Omit<Animal, "name" | "emoji">; text: string }> = [
  { key: "water", text: "물에서 살거나 헤엄을 아주 잘하니?" },
  { key: "fly", text: "하늘을 날 수 있니?" },
  { key: "pet", text: "집에서 함께 사는 동물일 수 있니?" },
  { key: "big", text: "사람보다 몸집이 더 크니?" },
  { key: "longEars", text: "귀가 아주 길거나 큰 편이니?" },
];

function TwentyQuestions({ onComplete, difficulty }: CompleteProps) {
  const animalPool = animals.slice(0, difficulty === 1 ? 6 : difficulty === 2 ? 9 : 12);
  const [secret, setSecret] = useState<Animal | null>(null);
  const [step, setStep] = useState(0);
  const [candidates, setCandidates] = useState(animalPool);
  const [guess, setGuess] = useState<Animal | null>(null);
  const [missed, setMissed] = useState(false);

  const answer = (yes: boolean) => {
    const question = animalQuestions[step];
    const nextCandidates = candidates.filter((animal) => animal[question.key] === yes);
    const nextStep = step + 1;
    if (nextCandidates.length <= 1 || nextStep >= animalQuestions.length) {
      if (nextCandidates[0]) setGuess(nextCandidates[0]);
      else setMissed(true);
    } else {
      setCandidates(nextCandidates);
      setStep(nextStep);
    }
  };

  const reset = () => { setSecret(null); setStep(0); setCandidates(animalPool); setGuess(null); setMissed(false); };

  if (!secret) return (
    <div className="simple-game twenty-game">
      <GameIntro>아래 동물 중 하나를 골라 마음속에 꼭 숨겨 줘. 내가 질문으로 맞혀 볼게!</GameIntro>
      <div className="mini-hud"><span>후보 동물</span><strong>{animalPool.length}마리</strong><i>질문은 최대 5개</i></div>
      <div className="animal-picker">{animalPool.map((animal) => <button type="button" key={animal.name} onClick={() => setSecret(animal)}><span>{animal.emoji}</span>{animal.name}</button>)}</div>
    </div>
  );

  return (
    <div className="simple-game twenty-game">
      <div className="secret-note">선택한 동물은 비밀! 🤫 <button type="button" onClick={reset}>다시 고르기</button></div>
      {!guess && !missed && (
        <div className="big-question">
          <span>질문 {step + 1}</span>
          <h3>{animalQuestions[step].text}</h3>
          <div><button type="button" className="yes-button" onClick={() => answer(true)}>⭕ 응, 맞아</button><button type="button" className="no-button" onClick={() => answer(false)}>❌ 아니야</button></div>
        </div>
      )}
      {(guess || missed) && (
        <div className="guess-card">
          {guess ? <><span>{guess.emoji}</span><p>혹시… <strong>{guess.name}</strong> 맞지?</p></> : <><span>🤔</span><p>음, 이번에는 못 찾았어!</p></>}
          <div><button type="button" onClick={() => { if (guess?.name === secret.name) onComplete(700 - step * 60 + animalPool.length * 25); else setMissed(true); }}>{guess ? "맞았어!" : "다시 할래"}</button><button type="button" className="soft-button" onClick={reset}>{guess ? "아니야" : "동물 고르기"}</button></div>
        </div>
      )}
    </div>
  );
}

type RobotItem = { type: "color" | "shape" | "accessory"; value: string; label: string; preview: string };
type RobotPart = RobotItem & { id: number; x: number; y: number };
const robotItems: RobotItem[] = [
  { type: "color", value: "#ff8ebc", label: "딸기 분홍", preview: "●" },
  { type: "color", value: "#70d9cf", label: "민트", preview: "●" },
  { type: "color", value: "#9b91ef", label: "포도 보라", preview: "●" },
  { type: "color", value: "#ffd45c", label: "레몬 노랑", preview: "●" },
  { type: "shape", value: "heart", label: "하트", preview: "♥" },
  { type: "shape", value: "star", label: "별", preview: "★" },
  { type: "shape", value: "circle", label: "동그라미", preview: "●" },
  { type: "accessory", value: "🎀", label: "리본", preview: "🎀" },
  { type: "accessory", value: "👑", label: "왕관", preview: "👑" },
  { type: "accessory", value: "👗", label: "원피스", preview: "👗" },
  { type: "accessory", value: "🕶️", label: "안경", preview: "🕶️" },
  { type: "accessory", value: "🌼", label: "꽃", preview: "🌼" },
];

function RobotMaker({ onComplete, difficulty }: CompleteProps) {
  const [bodyColor, setBodyColor] = useState("#9b91ef");
  const [parts, setParts] = useState<RobotPart[]>([]);
  const [selected, setSelected] = useState<RobotItem | null>(null);
  const [saved, setSaved] = useState(false);
  const [challenge, setChallenge] = useState("");
  const canvasRef = useRef<HTMLDivElement>(null);
  const targetParts = difficulty === 1 ? 3 : difficulty === 2 ? 5 : 8;

  const placeItem = (item: RobotItem, x = 50, y = 46) => {
    if (item.type === "color") {
      setBodyColor(item.value);
    } else {
      setParts((previous) => [...previous, { ...item, id: Date.now() + previous.length, x, y }]);
    }
    setSaved(false);
  };

  const drop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const raw = event.dataTransfer.getData("application/robot-item");
    if (!raw || !canvasRef.current) return;
    const item = JSON.parse(raw) as RobotItem;
    const box = canvasRef.current.getBoundingClientRect();
    placeItem(item, ((event.clientX - box.left) / box.width) * 100, ((event.clientY - box.top) / box.height) * 100);
  };

  const placeSelected = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!selected || !canvasRef.current || (event.target as HTMLElement).closest("button")) return;
    const box = canvasRef.current.getBoundingClientRect();
    placeItem(selected, ((event.clientX - box.left) / box.width) * 100, ((event.clientY - box.top) / box.height) * 100);
    setSelected(null);
  };

  return (
    <div className="robot-game">
      <GameIntro>아래 재료를 로봇 위로 끌어다 놓아 봐. 손가락으로는 재료를 고른 뒤 로봇을 톡!</GameIntro>
      <div className="mini-hud"><span>꾸미기 미션</span><strong>장식 {parts.length} / {targetParts}</strong><i>{difficulty === 3 ? "모양과 옷을 모두 써 봐!" : "붙인 장식은 눌러서 뗄 수 있어"}</i></div>
      <div className="robot-workshop">
        <aside className="robot-palette">
          <strong>색깔</strong>
          <div>{robotItems.filter((item) => item.type === "color").map((item) => <RobotPaletteButton key={item.label} item={item} selected={selected?.label === item.label} onSelect={() => { placeItem(item); setSelected(null); }} />)}</div>
          <strong>모양</strong>
          <div>{robotItems.filter((item) => item.type === "shape").map((item) => <RobotPaletteButton key={item.label} item={item} selected={selected?.label === item.label} onSelect={() => setSelected(item)} />)}</div>
          <strong>옷과 장식</strong>
          <div>{robotItems.filter((item) => item.type === "accessory").map((item) => <RobotPaletteButton key={item.label} item={item} selected={selected?.label === item.label} onSelect={() => setSelected(item)} />)}</div>
        </aside>
        <div className={`robot-canvas ${selected ? "ready-to-place" : ""}`} ref={canvasRef} onDragOver={(event) => event.preventDefault()} onDrop={drop} onClick={placeSelected}>
          <div className="workshop-stars" aria-hidden="true">✦　·　✧</div>
          <div className="robot-antenna"><i /><b /></div>
          <div className="robot-head" style={{ background: bodyColor }}><i /><i /><span /></div>
          <div className="robot-body" style={{ background: bodyColor }}><b>♡</b></div>
          <div className="robot-arm arm-left" style={{ background: bodyColor }} /><div className="robot-arm arm-right" style={{ background: bodyColor }} />
          <div className="robot-leg leg-left" style={{ background: bodyColor }} /><div className="robot-leg leg-right" style={{ background: bodyColor }} />
          {parts.map((part) => (
            <button
              type="button"
              aria-label={`${part.label} 떼기`}
              title="누르면 떼어져요"
              className={`placed-part ${part.type === "shape" ? `shape-${part.value}` : "emoji-part"}`}
              style={{ left: `${part.x}%`, top: `${part.y}%` }}
              key={part.id}
              onClick={(event) => { event.stopPropagation(); setParts((previous) => previous.filter((piece) => piece.id !== part.id)); }}
            >{part.type === "accessory" ? part.value : part.preview}</button>
          ))}
          {selected && <span className="place-help">여기를 톡!</span>}
        </div>
      </div>
      <div className="maker-actions">
        <button type="button" className="soft-button" onClick={() => { setParts([]); setBodyColor("#9b91ef"); setSaved(false); }}>모두 지우기</button>
        <button type="button" onClick={() => {
          const hasShape = parts.some((part) => part.type === "shape");
          const hasAccessory = parts.some((part) => part.type === "accessory");
          if (parts.length < targetParts || (difficulty === 3 && (!hasShape || !hasAccessory))) {
            setChallenge(difficulty === 3 ? `장식을 ${targetParts}개 붙이고 모양과 옷을 모두 사용해 줘!` : `장식을 ${targetParts - parts.length}개 더 붙여 줘!`);
            return;
          }
          setChallenge("");
          setSaved(true);
          onComplete(300 + parts.length * 85 + new Set(parts.map((part) => part.type)).size * 100);
        }}>내 로봇 완성!</button>
      </div>
      {challenge && <p className="feedback wrong">{challenge}</p>}
      {saved && <Celebration>세상에 하나뿐인 로봇 완성!</Celebration>}
    </div>
  );
}

function RobotPaletteButton({ item, selected, onSelect }: { item: RobotItem; selected: boolean; onSelect: () => void }) {
  return <button
    type="button"
    draggable
    className={`palette-item ${selected ? "selected" : ""}`}
    title={item.label}
    aria-label={item.label}
    onClick={onSelect}
    onDragStart={(event) => event.dataTransfer.setData("application/robot-item", JSON.stringify(item))}
    style={item.type === "color" ? { color: item.value } : undefined}
  >{item.preview}</button>;
}

const memorySymbols = ["🦄", "🍓", "🌈", "🐰", "🌼", "🧁", "🦋", "🍒"];

function MemoryMatch({ onComplete, difficulty }: CompleteProps) {
  const pairCount = difficulty === 1 ? 4 : difficulty === 2 ? 6 : 8;
  const makeDeck = () => memorySymbols.slice(0, pairCount).flatMap((symbol, index) => [{ id: index * 2, symbol }, { id: index * 2 + 1, symbol }]);
  const [cards, setCards] = useState(makeDeck);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);

  useEffect(() => {
    if (flipped.length !== 2) return;
    const [first, second] = flipped;
    const timer = window.setTimeout(() => {
      if (cards[first].symbol === cards[second].symbol) {
        setMatched((previous) => {
          const next = [...previous, cards[first].id, cards[second].id];
          if (next.length === cards.length) onComplete(Math.max(150, pairCount * 220 - moves * 12));
          return next;
        });
      }
      setFlipped([]);
    }, 650);
    return () => window.clearTimeout(timer);
  }, [flipped, cards, onComplete, moves, pairCount]);

  const reset = () => { setCards(shuffle(makeDeck())); setFlipped([]); setMatched([]); setMoves(0); };

  return (
    <div className="simple-game memory-game">
      <GameIntro>카드를 두 장씩 뒤집어 같은 그림을 모두 찾아 보자!</GameIntro>
      <div className="mini-hud"><span>찾은 짝꿍</span><strong>{matched.length / 2} / {pairCount}</strong><i>{moves}번 뒤집기</i></div>
      <div className="memory-grid">
        {cards.map((card, index) => {
          const visible = flipped.includes(index) || matched.includes(card.id);
          return <button type="button" key={card.id} className={visible ? "flipped" : ""} disabled={visible || flipped.length >= 2} onClick={() => { setMoves((value) => value + 1); setFlipped((previous) => [...previous, index]); }} aria-label={visible ? card.symbol : "뒤집힌 카드"}><span>{visible ? card.symbol : "?"}</span></button>;
        })}
      </div>
      {matched.length === cards.length && <Celebration>모든 짝꿍을 찾았어!</Celebration>}
      <button className="text-button" type="button" onClick={reset}>카드 다시 섞기</button>
    </div>
  );
}

function BalloonPop({ onComplete, difficulty }: CompleteProps) {
  const timeLimit = difficulty === 1 ? 20 : difficulty === 2 ? 15 : 12;
  const target = difficulty === 1 ? 8 : difficulty === 2 ? 12 : 16;
  const [running, setRunning] = useState(false);
  const [time, setTime] = useState(timeLimit);
  const [score, setScore] = useState(0);
  const [position, setPosition] = useState({ x: 44, y: 42 });

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setTime((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (running && time === 0) {
      setRunning(false);
      onComplete(score * 55);
    }
  }, [time, running, score, onComplete]);

  const start = () => { setScore(0); setTime(timeLimit); setPosition({ x: 44, y: 42 }); setRunning(true); };
  const pop = () => {
    setScore((value) => {
      const next = value + 1;
      if (next >= target) {
        setRunning(false);
        onComplete(next * 70 + time * 30);
      }
      return next;
    });
    setPosition({ x: 5 + Math.random() * 78, y: 8 + Math.random() * 62 });
  };

  return (
    <div className="simple-game balloon-game">
      <GameIntro>{timeLimit}초 안에 움직이는 풍선 {target}개를 터뜨려 봐. 빨리 끝낼수록 보너스!</GameIntro>
      <div className="score-strip"><span>⏰ {time}초</span><span>🎈 {score} / {target}</span></div>
      <div className="balloon-field">
        {!running && <div className="game-cover"><span>{score >= target ? "🎉" : time === 0 ? "💪" : "🎈"}</span><strong>{score > 0 ? `${score}개를 터뜨렸어!` : "준비됐니?"}</strong><button type="button" onClick={start}>{score > 0 ? "한 번 더" : "시작!"}</button></div>}
        {running && <button type="button" className="moving-balloon" style={{ left: `${position.x}%`, top: `${position.y}%`, fontSize: difficulty === 3 ? "3.2rem" : undefined }} onClick={pop} aria-label="풍선 터뜨리기">🎈</button>}
      </div>
    </div>
  );
}

const colorQuestions = [
  { a: "#ff5e6c", b: "#ffd14f", aName: "빨강", bName: "노랑", answer: "주황", answerColor: "#ff923f", choices: ["초록", "주황", "보라"] },
  { a: "#ffdf4f", b: "#4796f5", aName: "노랑", bName: "파랑", answer: "초록", answerColor: "#54bf65", choices: ["분홍", "초록", "갈색"] },
  { a: "#f45f79", b: "#6274e9", aName: "빨강", bName: "파랑", answer: "보라", answerColor: "#9d62ce", choices: ["보라", "주황", "하늘"] },
  { a: "#ffffff", b: "#f55f7a", aName: "하양", bName: "빨강", answer: "분홍", answerColor: "#ff9fbb", choices: ["회색", "초록", "분홍"] },
  { a: "#ffffff", b: "#20232a", aName: "하양", bName: "검정", answer: "회색", answerColor: "#9297a1", choices: ["회색", "갈색", "남색"] },
  { a: "#4a8ff0", b: "#ffffff", aName: "파랑", bName: "하양", answer: "하늘", answerColor: "#9dd7f6", choices: ["연두", "하늘", "분홍"] },
  { a: "#f15d6f", b: "#52ad67", aName: "빨강", bName: "초록", answer: "갈색", answerColor: "#8c624b", choices: ["보라", "갈색", "주황"] },
  { a: "#20232a", b: "#f6d54a", aName: "검정", bName: "노랑", answer: "올리브", answerColor: "#85863e", choices: ["올리브", "하늘", "분홍"] },
];

function ColorLab({ onComplete, difficulty }: CompleteProps) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const questionCount = difficulty === 1 ? 4 : difficulty === 2 ? 6 : 8;
  const questions = colorQuestions.slice(0, questionCount);
  const question = questions[index];
  const correct = picked === question.answer;

  const choose = (choice: string) => { setPicked(choice); if (choice !== question.answer) setMistakes((value) => value + 1); };
  const next = () => {
    if (index === questions.length - 1) { onComplete(Math.max(100, questions.length * 145 - mistakes * 20)); setIndex(0); setMistakes(0); }
    else setIndex((value) => value + 1);
    setPicked(null);
  };

  return (
    <div className="simple-game color-game">
      <GameIntro>두 물감을 섞으면 어떤 색이 되는지 골라 보자.</GameIntro>
      <div className="mini-hud"><span>색 실험</span><strong>{index + 1} / {questions.length}</strong><i>실수 {mistakes}</i></div>
      <div className="mixing-bowls"><div><i style={{ background: question.a }} /><span>{difficulty === 3 ? "첫 번째 색" : question.aName}</span></div><b>＋</b><div><i style={{ background: question.b }} /><span>{difficulty === 3 ? "두 번째 색" : question.bName}</span></div><b>＝</b><div className="mystery-color"><i style={correct ? { background: question.answerColor } : undefined}>?</i><span>{correct ? question.answer : "무슨 색?"}</span></div></div>
      <div className="choice-row">{question.choices.map((choice) => <button type="button" key={choice} disabled={correct} className={picked === choice ? (correct ? "correct" : "wrong") : ""} onClick={() => choose(choice)}>{choice}</button>)}</div>
      {picked && !correct && <p className="feedback wrong">색을 머릿속으로 살살 섞어 다시 골라 봐!</p>}
      {correct && <div className="feedback right">맞아! 예쁜 {question.answer}색이 돼. <button type="button" onClick={next}>{index === questions.length - 1 ? "점수 받기" : "다음 색"}</button></div>}
    </div>
  );
}

function NumberTap({ onComplete, difficulty }: CompleteProps) {
  const target = difficulty === 1 ? 10 : difficulty === 2 ? 15 : 20;
  const makeNumberOrder = () => Array.from({ length: target }, (_, index) => ((index * 7) % target) + 1);
  const [numbers, setNumbers] = useState(makeNumberOrder);
  const [next, setNext] = useState(1);
  const [oops, setOops] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState(0);

  const tap = (number: number) => {
    if (number !== next) {
      setMistakes((value) => value + 1);
      setOops(number);
      window.setTimeout(() => setOops(null), 350);
      return;
    }
    if (number === target) onComplete(Math.max(100, target * 75 - mistakes * 20));
    setNext((value) => value + 1);
  };
  const reset = () => { setNumbers(shuffle(Array.from({ length: target }, (_, index) => index + 1))); setNext(1); setMistakes(0); };

  return (
    <div className="simple-game number-game">
      <GameIntro>작은 수부터 차례로 찾아 눌러 봐. 다음 숫자는 <strong>{next <= target ? next : "완성!"}</strong></GameIntro>
      <div className="mini-hud"><span>숫자 레이스</span><strong>{Math.min(next - 1, target)} / {target}</strong><i>실수 {mistakes}</i></div>
      <div className="number-board">{numbers.map((number) => <button type="button" key={number} disabled={number < next} className={`${number < next ? "cleared" : ""} ${oops === number ? "oops" : ""}`} onClick={() => tap(number)}>{number < next ? "⭐" : number}</button>)}</div>
      {next > target && <Celebration>1부터 {target}까지 모두 찾았어!</Celebration>}
      <button className="text-button" type="button" onClick={reset}>숫자 다시 섞기</button>
    </div>
  );
}

const mazeWalls = new Set(["1-1", "1-2", "1-3", "2-3", "3-0", "3-1", "3-3", "3-4", "3-5", "4-5", "5-1", "5-2", "5-3"]);
function CloudMaze({ onComplete, difficulty }: CompleteProps) {
  const [player, setPlayer] = useState({ row: 0, col: 0 });
  const [won, setWon] = useState(false);
  const [moves, setMoves] = useState(0);
  const [collected, setCollected] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const gems = useMemo(() => new Set(difficulty === 1 ? [] : difficulty === 2 ? ["2-6"] : ["2-6", "4-2", "6-4"]), [difficulty]);

  const move = useCallback((rowDelta: number, colDelta: number) => {
    setPlayer((current) => {
      const next = { row: current.row + rowDelta, col: current.col + colDelta };
      if (next.row < 0 || next.row > 6 || next.col < 0 || next.col > 6 || mazeWalls.has(`${next.row}-${next.col}`)) return current;
      const key = `${next.row}-${next.col}`;
      const foundNewGem = gems.has(key) && !collected.includes(key);
      const foundCount = collected.length + (foundNewGem ? 1 : 0);
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      if (foundNewGem) { setCollected((previous) => [...previous, key]); setMessage("보석을 찾았어! ✨"); }
      if (next.row === 6 && next.col === 6) {
        if (foundCount === gems.size) {
          setWon(true);
          onComplete(Math.max(150, 1100 + gems.size * 180 - nextMoves * 14));
        } else setMessage(`보석을 ${gems.size - foundCount}개 더 찾아야 해!`);
      }
      return next;
    });
  }, [onComplete, collected, gems, moves]);

  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      const moves: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
      if (moves[event.key]) { event.preventDefault(); move(...moves[event.key]); }
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [move]);

  const reset = () => { setPlayer({ row: 0, col: 0 }); setWon(false); setMoves(0); setCollected([]); setMessage(""); };
  return (
    <div className="maze-game">
      <GameIntro>토끼를 움직여 오른쪽 아래 별까지 데려다 줘. 키보드 방향키도 쓸 수 있어!</GameIntro>
      <div className="mini-hud"><span>구름 미로</span><strong>보석 {collected.length} / {gems.size}</strong><i>{moves}걸음</i></div>
      <div className="maze-wrap">
        <div className="maze-board">{Array.from({ length: 49 }, (_, index) => { const row = Math.floor(index / 7); const col = index % 7; const key = `${row}-${col}`; const wall = mazeWalls.has(key); return <div key={index} className={wall ? "wall" : "path"}>{player.row === row && player.col === col ? "🐰" : row === 6 && col === 6 ? "⭐" : gems.has(key) && !collected.includes(key) ? "💎" : wall ? "☁️" : ""}</div>; })}</div>
        <div className="maze-controls"><button type="button" aria-label="위로" onClick={() => move(-1, 0)}>▲</button><div><button type="button" aria-label="왼쪽으로" onClick={() => move(0, -1)}>◀</button><button type="button" aria-label="아래로" onClick={() => move(1, 0)}>▼</button><button type="button" aria-label="오른쪽으로" onClick={() => move(0, 1)}>▶</button></div></div>
      </div>
      {message && !won && <p className="maze-message">{message}</p>}
      {won && <><Celebration>별까지 무사히 도착했어!</Celebration><button className="text-button" type="button" onClick={reset}>다시 길 찾기</button></>}
    </div>
  );
}

const typingWords = ["무지개", "딸기우유", "반짝반짝", "아기토끼", "마법학교", "구름사탕", "알록달록", "해바라기", "두근두근", "초콜릿케이크", "꼬마우주비행사", "신나는보물찾기"];
function WordTyping({ onComplete, difficulty }: CompleteProps) {
  const target = difficulty === 1 ? 6 : difficulty === 2 ? 9 : 12;
  const wordPool = typingWords.slice(0, target);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [flash, setFlash] = useState(false);
  const word = wordPool[index];

  const type = (value: string) => {
    setInput(value);
    if (value && !word.startsWith(value)) setMistakes((count) => count + 1);
    if (value.trim() === word) {
      const nextScore = score + 1;
      setScore(nextScore);
      setFlash(true);
      window.setTimeout(() => setFlash(false), 300);
      setInput("");
      setIndex((current) => (current + 1) % wordPool.length);
      if (nextScore === target) onComplete(Math.max(100, target * 135 - mistakes * 10));
    }
  };

  return (
    <div className={`simple-game typing-game ${flash ? "flash" : ""}`}>
      <GameIntro>화면에 보이는 낱말을 똑같이 입력해 봐. {target}개를 쓰면 성공!</GameIntro>
      <div className="mini-hud"><span>낱말 타자</span><strong>{score} / {target}</strong><i>틀린 글자 {mistakes}</i></div>
      <div className="typing-word">{word.split("").map((letter, letterIndex) => <span key={letterIndex} className={input[letterIndex] === letter ? "typed" : ""}>{letter}</span>)}</div>
      <input className="typing-input" autoFocus aria-label="보이는 낱말 입력" value={input} onChange={(event) => type(event.target.value)} placeholder="여기에 또박또박 적어 줘" />
      {score >= target && <Celebration>낱말 {target}개를 모두 썼어!</Celebration>}
    </div>
  );
}

const rpsChoices = [{ name: "가위", icon: "✌️" }, { name: "바위", icon: "✊" }, { name: "보", icon: "🖐️" }];
function RockPaperScissors({ onComplete, difficulty }: CompleteProps) {
  const targetWins = difficulty === 1 ? 3 : difficulty === 2 ? 5 : 7;
  const [round, setRound] = useState<{ player: string; cpu: string; result: string } | null>(null);
  const [wins, setWins] = useState(0);
  const [losses, setLosses] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);

  const play = (player: string) => {
    const cpu = rpsChoices[Math.floor(Math.random() * rpsChoices.length)].name;
    const won = (player === "가위" && cpu === "보") || (player === "바위" && cpu === "가위") || (player === "보" && cpu === "바위");
    const result = player === cpu ? "비겼어!" : won ? "네가 이겼어!" : "별토끼가 이겼어!";
    setRound({ player, cpu, result });
    if (won) {
      setStreak((value) => { const next = value + 1; setBestStreak((best) => Math.max(best, next)); return next; });
      setWins((value) => { const next = value + 1; if (next === targetWins) onComplete(targetWins * 170 + (streak + 1) * 60); return next; });
    } else if (player !== cpu) { setLosses((value) => value + 1); setStreak(0); }
  };
  const iconFor = (name: string) => rpsChoices.find((choice) => choice.name === name)?.icon;

  return (
    <div className="simple-game rps-game">
      <GameIntro>가위, 바위, 보 중 하나를 골라 별토끼와 대결! {targetWins}번 먼저 이기면 우승이야.</GameIntro>
      <div className="mini-hud"><span>나 {wins}승 · 토끼 {losses}승</span><strong>{wins} / {targetWins}</strong><i>연속 {streak} · 최고 {bestStreak}🔥</i></div>
      <div className="rps-arena"><div><span>{round ? iconFor(round.player) : "🙋"}</span><b>나</b></div><strong>VS</strong><div><span>{round ? iconFor(round.cpu) : "🐰"}</span><b>별토끼</b></div></div>
      {round && <p className="rps-result">{round.result}</p>}
      <div className="rps-buttons">{rpsChoices.map((choice) => <button type="button" key={choice.name} onClick={() => play(choice.name)}><span>{choice.icon}</span>{choice.name}</button>)}</div>
      {wins >= targetWins && <Celebration>{targetWins}번이나 이겼어! 대단해!</Celebration>}
    </div>
  );
}

const patternQuestions = [
  { sequence: ["🍓", "🫐", "🍓", "🫐", "🍓"], answer: "🫐", choices: ["🍓", "🫐", "🍋"] },
  { sequence: ["⭐", "⭐", "🌙", "⭐", "⭐"], answer: "🌙", choices: ["☀️", "⭐", "🌙"] },
  { sequence: ["🌸", "🌼", "🌷", "🌸", "🌼"], answer: "🌷", choices: ["🌷", "🌼", "🌸"] },
  { sequence: ["🐰", "🐻", "🐻", "🐰", "🐻"], answer: "🐻", choices: ["🐰", "🐻", "🐱"] },
  { sequence: ["🍎", "🍎", "🍋", "🍎", "🍎"], answer: "🍋", choices: ["🍓", "🍋", "🍎"] },
  { sequence: ["🔴", "🟡", "🟢", "🔴", "🟡"], answer: "🟢", choices: ["🟢", "🟣", "🔴"] },
  { sequence: ["🌙", "⭐", "⭐", "🌙", "⭐"], answer: "⭐", choices: ["☀️", "🌙", "⭐"] },
  { sequence: ["🦋", "🌼", "🦋", "🌼", "🦋"], answer: "🌼", choices: ["🌼", "🦋", "🌷"] },
];
function PatternGame({ onComplete, difficulty }: CompleteProps) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const questionCount = difficulty === 1 ? 4 : difficulty === 2 ? 6 : 8;
  const questions = patternQuestions.slice(0, questionCount);
  const question = questions[index];
  const correct = picked === question.answer;
  const pick = (choice: string) => { setPicked(choice); if (choice !== question.answer) setMistakes((value) => value + 1); };
  const next = () => { if (index === questions.length - 1) { onComplete(Math.max(100, questions.length * 145 - mistakes * 25)); setIndex(0); setMistakes(0); } else setIndex((value) => value + 1); setPicked(null); };
  return (
    <div className="simple-game pattern-game">
      <GameIntro>그림이 어떤 순서로 반복되는지 보고 물음표에 들어갈 친구를 찾아 봐.</GameIntro>
      <div className="mini-hud"><span>규칙 탐험</span><strong>{index + 1} / {questions.length}</strong><i>실수 {mistakes}</i></div>
      <div className="pattern-line">{question.sequence.map((item, i) => <span key={i}>{item}</span>)}<span className="pattern-question">?</span></div>
      <div className="picture-choices">{question.choices.map((choice) => <button type="button" key={choice} onClick={() => pick(choice)} className={picked === choice ? (correct ? "correct" : "wrong") : ""}>{choice}</button>)}</div>
      {picked && !correct && <p className="feedback wrong">한 번 더 천천히 앞에서부터 읽어 보자.</p>}
      {correct && <div className="feedback right">규칙을 찾았어! <button type="button" onClick={next}>{index === questions.length - 1 ? "점수 받기" : "다음 규칙"}</button></div>}
    </div>
  );
}

const oddRounds = [
  { normal: "🌸", odd: "🌼", oddIndex: 7 }, { normal: "🐰", odd: "🐱", oddIndex: 2 }, { normal: "🍓", odd: "🍒", oddIndex: 10 }, { normal: "⭐", odd: "🌟", oddIndex: 5 }, { normal: "🎀", odd: "🦋", oddIndex: 8 },
  { normal: "🍎", odd: "🍅", oddIndex: 13 }, { normal: "🐶", odd: "🐻", oddIndex: 15 }, { normal: "🌙", odd: "🌛", oddIndex: 11 }, { normal: "🧁", odd: "🍰", oddIndex: 18 }, { normal: "💜", odd: "💙", oddIndex: 16 },
];
function OddOneOut({ onComplete, difficulty }: CompleteProps) {
  const [round, setRound] = useState(0);
  const [wrong, setWrong] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const roundCount = difficulty === 1 ? 5 : difficulty === 2 ? 7 : 10;
  const gridCount = difficulty === 1 ? 12 : difficulty === 2 ? 16 : 20;
  const question = oddRounds[round];
  const tap = (index: number) => {
    if (index !== question.oddIndex) { setMistakes((value) => value + 1); setWrong(index); window.setTimeout(() => setWrong(null), 300); return; }
    if (round === roundCount - 1) { setDone(true); onComplete(Math.max(100, roundCount * 150 - mistakes * 22)); }
    else setRound((value) => value + 1);
  };
  return (
    <div className="simple-game odd-game">
      <GameIntro>비슷해 보여도 딱 하나 다른 친구가 숨어 있어. 눈을 크게 뜨고 찾아 봐!</GameIntro>
      <div className="mini-hud"><span>숨은 친구</span><strong>{round + 1} / {roundCount}</strong><i>실수 {mistakes}</i></div>
      <div className={`odd-grid count-${gridCount}`}>{Array.from({ length: gridCount }, (_, index) => <button type="button" key={index} className={wrong === index ? "oops" : ""} disabled={done} onClick={() => tap(index)}>{index === question.oddIndex ? question.odd : question.normal}</button>)}</div>
      {done && <Celebration>숨은 친구를 전부 찾았어!</Celebration>}
    </div>
  );
}

const emojiRiddles = [
  { emoji: "🌻", spaced: "☀️ + 🌼", answer: "해바라기", choices: ["민들레", "해바라기", "개나리"] },
  { emoji: "⛄", spaced: "👀 + 👨", answer: "눈사람", choices: ["눈사람", "눈송이", "겨울왕국"] },
  { emoji: "🧜‍♀️", spaced: "🐟 + 👸", answer: "인어공주", choices: ["바다공주", "물고기", "인어공주"] },
  { emoji: "🍎🧃", spaced: "🍎 + 🥤", answer: "사과주스", choices: ["사과잼", "사과주스", "딸기우유"] },
  { emoji: "🌙🐰", spaced: "🌙 + 🐰", answer: "달토끼", choices: ["달토끼", "별토끼", "산토끼"] },
  { emoji: "🍓🍰", spaced: "🍓 + 🍰", answer: "딸기케이크", choices: ["딸기우유", "딸기케이크", "과일빙수"] },
  { emoji: "🌈☂️", spaced: "🌈 + ☂️", answer: "무지개우산", choices: ["비구름", "무지개우산", "색종이"] },
  { emoji: "⭐🚂", spaced: "⭐ + 🚂", answer: "별빛기차", choices: ["별빛기차", "우주여행", "밤기차"] },
  { emoji: "🐝🍯", spaced: "🐝 + 🍯", answer: "꿀벌", choices: ["나비", "꿀벌", "무당벌레"] },
  { emoji: "☁️🍬", spaced: "☁️ + 🍬", answer: "구름사탕", choices: ["솜사탕", "구름사탕", "눈송이"] },
];
function EmojiRiddle({ onComplete, difficulty }: CompleteProps) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const questionCount = difficulty === 1 ? 4 : difficulty === 2 ? 7 : 10;
  const riddles = emojiRiddles.slice(0, questionCount);
  const q = riddles[index];
  const correct = picked === q.answer;
  const pick = (choice: string) => { setPicked(choice); if (choice !== q.answer) setMistakes((value) => value + 1); };
  const next = () => { if (index === riddles.length - 1) { onComplete(Math.max(100, riddles.length * 140 - mistakes * 20)); setIndex(0); setMistakes(0); } else setIndex((value) => value + 1); setPicked(null); };
  return (
    <div className="simple-game emoji-riddle">
      <GameIntro>이모지 그림을 합치면 어떤 낱말이 되는지 맞혀 봐!</GameIntro>
      <div className="mini-hud"><span>그림 수수께끼</span><strong>{index + 1} / {riddles.length}</strong><i>실수 {mistakes}</i></div>
      <div className="emoji-equation">{q.spaced}<b>=</b><span>?</span></div>
      <div className="word-choices">{q.choices.map((choice) => <button type="button" key={choice} onClick={() => pick(choice)} className={picked === choice ? (correct ? "correct" : "wrong") : ""}>{choice}</button>)}</div>
      {picked && !correct && <p className="feedback wrong">그림을 소리 내어 읽어 볼까?</p>}
      {correct && <div className="feedback right">딩동댕! {q.emoji} {q.answer} <button type="button" onClick={next}>{index === riddles.length - 1 ? "점수 받기" : "다음 수수께끼"}</button></div>}
    </div>
  );
}

type MathProblem = { a: number; b: number; op: "+" | "−"; fruit: string; answer: number };
const firstMathProblem: MathProblem = { a: 3, b: 2, op: "+", fruit: "🍓", answer: 5 };
function newMathProblem(difficulty: Difficulty): MathProblem {
  const add = Math.random() > 0.35;
  const maxNumber = difficulty === 1 ? 8 : difficulty === 2 ? 12 : 18;
  const a = 2 + Math.floor(Math.random() * (maxNumber - 1));
  const b = 1 + Math.floor(Math.random() * (add ? Math.max(4, maxNumber - 2) : a));
  const op = add ? "+" : "−";
  return { a, b, op, fruit: ["🍓", "🍎", "🍊", "🫐"][Math.floor(Math.random() * 4)], answer: add ? a + b : a - b };
}
function FruitMath({ onComplete, difficulty }: CompleteProps) {
  const target = difficulty === 1 ? 5 : difficulty === 2 ? 8 : 12;
  const [problem, setProblem] = useState(firstMathProblem);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [result, setResult] = useState<"" | "right" | "wrong">("");
  const check = (event: FormEvent) => { event.preventDefault(); const right = Number(input) === problem.answer; setResult(right ? "right" : "wrong"); if (!right) setMistakes((value) => value + 1); };
  const next = () => { const nextScore = score + 1; setScore(nextScore); if (nextScore === target) onComplete(Math.max(100, target * 150 - mistakes * 25)); setProblem(newMathProblem(difficulty)); setInput(""); setResult(""); };
  const fruitGroup = (count: number) => count <= 8 ? problem.fruit.repeat(count) : `${problem.fruit} × ${count}`;
  return (
    <div className="simple-game math-game">
      <GameIntro>과일의 개수를 세어 계산해 보자. {target}문제를 맞히면 성공!</GameIntro>
      <div className="mini-hud"><span>과일 계산</span><strong>{score} / {target}</strong><i>실수 {mistakes}</i></div>
      <div className="fruit-equation"><span>{fruitGroup(problem.a)}</span><b>{problem.op}</b><span>{fruitGroup(problem.b)}</span><b>= ?</b></div>
      <div className="number-equation">{problem.a} {problem.op} {problem.b} = ?</div>
      <form className="answer-row" onSubmit={check}><input type="number" min="0" max="40" aria-label="계산 정답" value={input} onChange={(event) => setInput(event.target.value)} placeholder="정답" /><button type="submit">확인</button></form>
      {result === "wrong" && <p className="feedback wrong">과일을 손가락으로 하나씩 세어 보자.</p>}
      {result === "right" && <div className="feedback right">정답! {problem.answer}개야. <button type="button" onClick={next}>{score === target - 1 ? "점수 받기" : "다음 문제"}</button></div>}
      {score >= target && <Celebration />}
    </div>
  );
}

function winnerOf(board: string[]) {
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (const [a,b,c] of lines) if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  return board.every(Boolean) ? "draw" : "";
}
function tacticalMove(board: string[], mark: "X" | "O") {
  for (let index = 0; index < board.length; index += 1) {
    if (board[index]) continue;
    const test = [...board];
    test[index] = mark;
    if (winnerOf(test) === mark) return index;
  }
  return -1;
}
function TicTacToe({ onComplete, difficulty }: CompleteProps) {
  const targetWins = difficulty === 1 ? 1 : difficulty === 2 ? 2 : 3;
  const [board, setBoard] = useState(Array(9).fill(""));
  const [turn, setTurn] = useState<"X" | "O">("X");
  const [playerWins, setPlayerWins] = useState(0);
  const [rabbitWins, setRabbitWins] = useState(0);
  const [draws, setDraws] = useState(0);
  const winner = winnerOf(board);

  useEffect(() => {
    if (winner === "X") setPlayerWins((value) => { const next = value + 1; if (next === targetWins) onComplete(targetWins * 420); return next; });
    else if (winner === "O") setRabbitWins((value) => value + 1);
    else if (winner === "draw") setDraws((value) => value + 1);
  }, [winner, onComplete, targetWins]);

  useEffect(() => {
    if (turn !== "O" || winner) return;
    const timer = window.setTimeout(() => {
      setBoard((current) => {
        const empty = current.map((value, index) => value ? -1 : index).filter((index) => index >= 0);
        if (!empty.length) return current;
        let choice = empty[Math.floor(Math.random() * empty.length)];
        if (difficulty >= 2 && empty.includes(4)) choice = 4;
        if (difficulty === 3) {
          const winning = tacticalMove(current, "O");
          const blocking = tacticalMove(current, "X");
          const corners = empty.filter((index) => [0, 2, 6, 8].includes(index));
          choice = winning >= 0 ? winning : blocking >= 0 ? blocking : empty.includes(4) ? 4 : corners[0] ?? choice;
        }
        const next = [...current]; next[choice] = "O"; return next;
      });
      setTurn("X");
    }, 450);
    return () => window.clearTimeout(timer);
  }, [turn, winner, difficulty]);

  const play = (index: number) => {
    if (board[index] || turn !== "X" || winner) return;
    const next = [...board]; next[index] = "X"; setBoard(next); setTurn("O");
  };
  const reset = () => { setBoard(Array(9).fill("")); setTurn("X"); };
  return (
    <div className="simple-game ttt-game">
      <GameIntro>나는 하트, 별토끼는 동그라미! {targetWins}판을 먼저 이기면 최종 우승이야.</GameIntro>
      <div className="mini-hud"><span>나 {playerWins}승 · 토끼 {rabbitWins}승</span><strong>{playerWins} / {targetWins}</strong><i>무승부 {draws}</i></div>
      <div className="turn-pill">{winner ? (winner === "X" ? "🎉 네가 이겼어!" : winner === "O" ? "🐰 별토끼가 이겼어!" : "🤝 사이좋게 비겼어!") : turn === "X" ? "💗 내 차례" : "🐰 별토끼 생각 중…"}</div>
      <div className="ttt-board">{board.map((cell, index) => <button type="button" key={index} onClick={() => play(index)} aria-label={`${index + 1}번 칸 ${cell || "비어 있음"}`}>{cell === "X" ? "♥" : cell === "O" ? "○" : ""}</button>)}</div>
      {winner && <button type="button" onClick={reset}>다시 대결하기</button>}
    </div>
  );
}

const drawingColors = ["#ff5f8f", "#ffb942", "#5dcc7c", "#52a4f2", "#906fe3", "#4c4155"];
function SparkleCanvas({ onComplete, difficulty }: CompleteProps) {
  const targetStrokes = difficulty === 1 ? 3 : difficulty === 2 ? 7 : 12;
  const targetColors = difficulty === 1 ? 1 : difficulty === 2 ? 3 : 5;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [color, setColor] = useState(drawingColors[0]);
  const [size, setSize] = useState(8);
  const [done, setDone] = useState(false);
  const [strokes, setStrokes] = useState(0);
  const [usedColors, setUsedColors] = useState<string[]>([]);
  const [message, setMessage] = useState("");

  const point = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * (canvas.width / rect.width), y: (event.clientY - rect.top) * (canvas.height / rect.height) };
  };
  const start = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    drawing.current = true; event.currentTarget.setPointerCapture(event.pointerId);
    setStrokes((value) => value + 1);
    setUsedColors((previous) => previous.includes(color) ? previous : [...previous, color]);
    const ctx = canvasRef.current?.getContext("2d"); if (!ctx) return;
    const p = point(event); ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + 0.1, p.y + 0.1); ctx.strokeStyle = color; ctx.lineWidth = size; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); setDone(false);
  };
  const draw = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return; const ctx = canvasRef.current?.getContext("2d"); if (!ctx) return; const p = point(event); ctx.lineTo(p.x, p.y); ctx.stroke();
  };
  const clear = () => { const canvas = canvasRef.current; const ctx = canvas?.getContext("2d"); if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height); setDone(false); setStrokes(0); setUsedColors([]); setMessage(""); };
  return (
    <div className="drawing-game">
      <GameIntro>좋아하는 색과 굵기를 골라 마음껏 그려 보자.</GameIntro>
      <div className="mini-hud"><span>그림 미션</span><strong>선 {strokes} / {targetStrokes}</strong><i>색 {usedColors.length} / {targetColors}</i></div>
      <div className="drawing-tools"><div>{drawingColors.map((item) => <button type="button" key={item} className={color === item ? "active" : ""} style={{ background: item }} aria-label={`${item} 색 연필`} onClick={() => setColor(item)} />)}</div><label>연필 굵기 <input type="range" min="3" max="24" value={size} onChange={(event) => setSize(Number(event.target.value))} /></label><button type="button" className="soft-button" onClick={clear}>지우기</button></div>
      <canvas ref={canvasRef} width="700" height="360" aria-label="자유롭게 그리는 그림판" onPointerDown={start} onPointerMove={draw} onPointerUp={() => drawing.current = false} onPointerCancel={() => drawing.current = false} />
      <button type="button" onClick={() => {
        if (strokes < targetStrokes || usedColors.length < targetColors) {
          setMessage(`선을 ${Math.max(0, targetStrokes - strokes)}번 더 그리고, 색도 ${Math.max(0, targetColors - usedColors.length)}개 더 써 보자!`);
          return;
        }
        setMessage(""); setDone(true); onComplete(250 + strokes * 25 + usedColors.length * 120);
      }}>내 그림 완성!</button>
      {message && <p className="feedback wrong">{message}</p>}
      {done && <Celebration>멋진 작품이 완성됐어!</Celebration>}
    </div>
  );
}

function makeSlidingPuzzle(size: number, steps: number) {
  const tiles = [...Array.from({ length: size * size - 1 }, (_, index) => index + 1), 0];
  let empty = tiles.length - 1;
  let previous = -1;
  const directions = [[-1, 0], [0, -1], [1, 0], [0, 1]];
  for (let step = 0; step < steps; step += 1) {
    const row = Math.floor(empty / size); const col = empty % size;
    const options = directions.map(([dr, dc]) => [row + dr, col + dc]).filter(([r, c]) => r >= 0 && r < size && c >= 0 && c < size).map(([r, c]) => r * size + c).filter((index) => index !== previous);
    const next = options[step % options.length];
    previous = empty; [tiles[empty], tiles[next]] = [tiles[next], tiles[empty]]; empty = next;
  }
  return tiles;
}
function StarPuzzle({ onComplete, difficulty }: CompleteProps) {
  const size = difficulty === 3 ? 4 : 3;
  const scrambleSteps = difficulty === 1 ? 5 : difficulty === 2 ? 14 : 30;
  const [tiles, setTiles] = useState(() => makeSlidingPuzzle(size, scrambleSteps));
  const [moves, setMoves] = useState(0);
  const solved = tiles.every((tile, index) => tile === (index + 1) % (size * size));
  useEffect(() => { if (solved) onComplete(Math.max(150, size * size * 150 - moves * 12)); }, [solved, onComplete, size, moves]);
  const move = (index: number) => {
    const empty = tiles.indexOf(0); const row = Math.floor(index / size); const col = index % size; const emptyRow = Math.floor(empty / size); const emptyCol = empty % size;
    if (Math.abs(row - emptyRow) + Math.abs(col - emptyCol) !== 1) return;
    const next = [...tiles]; [next[index], next[empty]] = [next[empty], next[index]]; setTiles(next); setMoves((value) => value + 1);
  };
  const reset = () => { setTiles(makeSlidingPuzzle(size, scrambleSteps + 3)); setMoves(0); };
  return (
    <div className="simple-game puzzle-game">
      <GameIntro>빈칸 옆 조각을 눌러 움직여 1부터 {size * size - 1}까지 차례로 놓아 봐.</GameIntro>
      <div className="mini-hud"><span>{size}×{size} 별빛 퍼즐</span><strong>{moves}번 이동</strong><i>적게 움직일수록 고득점!</i></div>
      <div className={`puzzle-board size-${size}`} style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>{tiles.map((tile, index) => <button type="button" key={tile || "empty"} className={tile === 0 ? "empty" : ""} onClick={() => move(index)} aria-label={tile ? `${tile}번 조각` : "빈칸"}>{tile ? <><span>★</span>{tile}</> : ""}</button>)}</div>
      {solved && <Celebration>퍼즐을 반듯하게 맞췄어!</Celebration>}
      <button type="button" className="text-button" onClick={reset}>퍼즐 섞기</button>
    </div>
  );
}

const melodyColors = ["pink", "yellow", "mint", "purple"];
function MelodyMemory({ onComplete, difficulty }: CompleteProps) {
  const target = difficulty === 1 ? 5 : difficulty === 2 ? 7 : 9;
  const pulse = difficulty === 1 ? 850 : difficulty === 2 ? 700 : 520;
  const [sequence, setSequence] = useState<number[]>([]);
  const [status, setStatus] = useState<"ready" | "showing" | "input" | "wrong">("ready");
  const [active, setActive] = useState<number | null>(null);
  const [inputIndex, setInputIndex] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const timers = useRef<number[]>([]);

  const clearTimers = () => { timers.current.forEach((timer) => window.clearTimeout(timer)); timers.current = []; };
  useEffect(() => clearTimers, []);

  const playSequence = (nextSequence: number[]) => {
    clearTimers(); setSequence(nextSequence); setStatus("showing"); setInputIndex(0);
    nextSequence.forEach((color, index) => {
      timers.current.push(window.setTimeout(() => setActive(color), index * pulse + 180));
      timers.current.push(window.setTimeout(() => setActive(null), index * pulse + pulse - 100));
    });
    timers.current.push(window.setTimeout(() => setStatus("input"), nextSequence.length * pulse + 180));
  };
  const start = () => playSequence([0]);
  const press = (color: number) => {
    if (status !== "input") return;
    setActive(color); window.setTimeout(() => setActive(null), 180);
    if (sequence[inputIndex] !== color) { setMistakes((value) => value + 1); setStatus("wrong"); return; }
    if (inputIndex === sequence.length - 1) {
      if (sequence.length === target) { onComplete(Math.max(100, target * 220 - mistakes * 40)); setStatus("ready"); return; }
      setStatus("showing");
      window.setTimeout(() => playSequence([...sequence, Math.floor(Math.random() * 4)]), 550);
    } else setInputIndex((value) => value + 1);
  };
  return (
    <div className="simple-game melody-game">
      <GameIntro>반짝이는 색의 순서를 잘 보고 똑같이 눌러 봐. {target}단계까지 도전!</GameIntro>
      <div className="mini-hud"><span>멜로디 기억</span><strong>{sequence.length || 1} / {target}</strong><i>실수 {mistakes}</i></div>
      <div className="simon-board">{melodyColors.map((color, index) => <button type="button" key={color} className={`${color} ${active === index ? "active" : ""}`} aria-label={`${index + 1}번 색`} onClick={() => press(index)} />)}</div>
      <div className="melody-status">{status === "ready" ? (sequence.length === target ? `🎉 ${target}단계 성공!` : "시작 버튼을 눌러 줘") : status === "showing" ? "👀 잘 보고 기억해!" : status === "input" ? "👆 이제 네 차례야" : "앗, 순서가 달라! 다시 해 보자."}</div>
      {(status === "ready" || status === "wrong") && <button type="button" onClick={start}>{status === "wrong" ? "처음부터 다시" : "기억 게임 시작"}</button>}
    </div>
  );
}

const hairOptions = ["short", "bob", "curl", "pigtail"];
const outfitOptions = ["👗", "🥻", "🩰", "🦸‍♀️"];
const accessoryOptions = ["🎀", "👑", "🌼", "🦋"];
const backgroundOptions = ["#ffe3ef", "#dff7f4", "#e7e4ff", "#fff1c8"];
function FairyDressUp({ onComplete, difficulty }: CompleteProps) {
  const targetChoices = difficulty === 1 ? 2 : difficulty === 2 ? 3 : 4;
  const [hair, setHair] = useState("bob");
  const [outfit, setOutfit] = useState("👗");
  const [accessory, setAccessory] = useState("🎀");
  const [background, setBackground] = useState(backgroundOptions[0]);
  const [done, setDone] = useState(false);
  const [changed, setChanged] = useState<string[]>([]);
  const [message, setMessage] = useState("");
  const markChanged = (part: string) => setChanged((previous) => previous.includes(part) ? previous : [...previous, part]);
  return (
    <div className="dressup-game">
      <GameIntro>머리 모양과 옷, 장식을 골라 나만의 요정을 꾸며 줘.</GameIntro>
      <div className="mini-hud"><span>코디 미션</span><strong>{changed.length} / {targetChoices}</strong><i>서로 다른 부분을 바꿔 봐!</i></div>
      <div className="dressup-layout">
        <div className="fairy-stage" style={{ background }}><span className="fairy-sparkles">✦　♡　✧</span><div className={`fairy-hair ${hair}`} /><div className="fairy-head">•ᴗ•</div><div className="fairy-accessory">{accessory}</div><div className="fairy-outfit">{outfit}</div><div className="fairy-wings">🪽　🪽</div></div>
        <div className="dressup-palette">
          <strong>머리 모양</strong><div>{hairOptions.map((item, index) => <button type="button" key={item} className={hair === item ? "selected" : ""} onClick={() => { setHair(item); markChanged("hair"); setDone(false); }}><span className={`hair-swatch ${item}`} />{["단발", "보브", "곱슬", "양갈래"][index]}</button>)}</div>
          <strong>옷</strong><div>{outfitOptions.map((item) => <button type="button" key={item} className={outfit === item ? "selected" : ""} onClick={() => { setOutfit(item); markChanged("outfit"); setDone(false); }}>{item}</button>)}</div>
          <strong>장식</strong><div>{accessoryOptions.map((item) => <button type="button" key={item} className={accessory === item ? "selected" : ""} onClick={() => { setAccessory(item); markChanged("accessory"); setDone(false); }}>{item}</button>)}</div>
          <strong>배경</strong><div>{backgroundOptions.map((item) => <button type="button" key={item} className={background === item ? "selected color-choice" : "color-choice"} style={{ background: item }} aria-label="배경 색 고르기" onClick={() => { setBackground(item); markChanged("background"); setDone(false); }} />)}</div>
        </div>
      </div>
      <button type="button" onClick={() => {
        if (changed.length < targetChoices) { setMessage(`${targetChoices - changed.length}가지 부분을 더 바꿔 줘!`); return; }
        setMessage(""); setDone(true); onComplete(250 + changed.length * 180);
      }}>요정 코디 완성!</button>
      {message && <p className="feedback wrong">{message}</p>}
      {done && <Celebration>반짝반짝 멋진 요정이야!</Celebration>}
    </div>
  );
}
