import type { Metadata } from "next";
import type { CSSProperties } from "react";

type Product = {
  name: string;
  description: string;
  icon: string;
  badge: string;
  query: string;
  affiliateUrl?: string;
};

type StoreCategory = {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  products: Product[];
};

const storeCategories: StoreCategory[] = [
  {
    id: "learning",
    name: "한글·수학·두뇌",
    description: "게임처럼 즐기며 기초 실력을 차곡차곡 쌓아요.",
    icon: "🔤",
    color: "#a98cff",
    products: [
      { name: "초등 저학년 한글 낱말 카드", description: "그림을 보며 낱말과 초성을 자연스럽게 익혀요.", icon: "💬", badge: "초성 퀴즈 연계", query: "초등 저학년 한글 낱말 카드", affiliateUrl: "" },
      { name: "수학 연산 보드게임", description: "주사위와 카드로 덧셈·뺄셈을 재미있게 연습해요.", icon: "➕", badge: "과일 계산 연계", query: "초등 저학년 수학 연산 보드게임", affiliateUrl: "" },
      { name: "어린이 IQ 두뇌개발 교구", description: "여러 문제와 모양을 탐색하며 사고력과 집중력을 길러요.", icon: "🧠", badge: "두뇌 추천", query: "어린이 IQ 두뇌개발 교구", affiliateUrl: "" },
      { name: "미로·숨은그림 워크북", description: "짧게 몰입하며 관찰력과 문제 해결력을 키워요.", icon: "🔎", badge: "가볍게 한 권", query: "초등 저학년 미로 숨은그림찾기 책" },
    ],
  },
  {
    id: "art",
    name: "미술·만들기",
    description: "손끝으로 상상한 것을 직접 만들어 보는 시간이에요.",
    icon: "🎨",
    color: "#ff86b8",
    products: [
      { name: "말랑 클레이 세트", description: "색을 섞고 모양을 빚으며 자유롭게 표현해요.", icon: "🌈", badge: "색깔 실험실 연계", query: "어린이 안전 클레이 만들기 세트" },
      { name: "어린이 비즈 공예", description: "팔찌와 소품을 만들며 소근육과 집중력을 길러요.", icon: "📿", badge: "인기 만들기", query: "초등 여아 비즈 공예 만들기 세트" },
      { name: "종이접기 꾸러미", description: "색종이와 쉬운 설명서로 동물과 소품을 접어요.", icon: "🦋", badge: "차분한 놀이", query: "어린이 종이접기 색종이 세트 설명서" },
      { name: "스크래치 아트북", description: "검은 종이를 긁으면 알록달록 그림이 나타나요.", icon: "✨", badge: "반짝 그림판 연계", query: "어린이 스크래치 아트북 세트" },
    ],
  },
  {
    id: "science",
    name: "과학·로봇·코딩",
    description: "만지고 움직여 보며 과학 원리를 발견해요.",
    icon: "🤖",
    color: "#64d8c0",
    products: [
      { name: "코딩 로봇 장난감", description: "버튼과 블록 명령으로 로봇의 움직임을 설계해요.", icon: "🤖", badge: "로봇 만들기 연계", query: "코딩 로봇 장난감", affiliateUrl: "" },
      { name: "어린이 자석 블록", description: "붙이고 세우며 입체 구조물과 나만의 로봇을 만들어요.", icon: "🧲", badge: "창의력 추천", query: "어린이 자석 블록", affiliateUrl: "" },
      { name: "어린이 현미경", description: "잎과 실, 작은 물체를 확대해 관찰해요.", icon: "🔬", badge: "관찰 놀이", query: "초등학생 어린이 현미경 과학 교구" },
      { name: "전기회로 실험 키트", description: "전구와 스위치를 연결하며 전기의 흐름을 배워요.", icon: "💡", badge: "보호자와 함께", query: "초등 저학년 전기회로 실험 키트" },
    ],
  },
  {
    id: "board",
    name: "보드게임·퍼즐",
    description: "온 가족이 둘러앉아 웃고 생각하는 놀이를 골랐어요.",
    icon: "🎲",
    color: "#ffb85c",
    products: [
      { name: "어린이 메모리 카드 게임", description: "같은 그림을 기억해 찾아내며 집중력을 길러요.", icon: "🃏", badge: "짝꿍 카드 연계", query: "어린이 메모리 카드 게임", affiliateUrl: "" },
      { name: "낱말 설명 보드게임", description: "말하고 맞히며 어휘력과 표현력을 함께 키워요.", icon: "🗯️", badge: "말놀이 추천", query: "초등 저학년 낱말 어휘 보드게임" },
      { name: "어린이 전략 보드게임", description: "규칙을 익히고 차례를 기다리며 한 수 앞을 생각해요.", icon: "♟️", badge: "삼목 대결 연계", query: "초등 저학년 전략 보드게임 가족" },
      { name: "100피스 그림 퍼즐", description: "좋아하는 그림을 완성하며 성취감을 느껴요.", icon: "🧩", badge: "집중력 추천", query: "어린이 100피스 그림 퍼즐" },
    ],
  },
  {
    id: "books",
    name: "책·학용품",
    description: "매일 손이 가는 읽을거리와 학교 준비물을 모았어요.",
    icon: "📚",
    color: "#8cb8ff",
    products: [
      { name: "초등 저학년 동화책", description: "혼자 읽기 시작한 아이를 위한 짧고 재미있는 이야기예요.", icon: "📖", badge: "읽기 습관", query: "초등 저학년 창작 동화책 세트" },
      { name: "어린이 수수께끼 책", description: "가족과 문제를 내고 맞히며 말놀이를 즐겨요.", icon: "❓", badge: "스무고개 연계", query: "초등 저학년 수수께끼 퀴즈 책" },
      { name: "부드러운 색연필 세트", description: "잡기 편하고 색이 선명한 어린이용 미술 도구예요.", icon: "🖍️", badge: "그림 그리기", query: "초등학생 어린이 색연필 세트" },
      { name: "귀여운 학용품 세트", description: "필통과 연필, 지우개를 한 번에 준비해요.", icon: "✏️", badge: "새 학기 추천", query: "초등 여아 귀여운 학용품 세트" },
    ],
  },
  {
    id: "active",
    name: "야외·신체 놀이",
    description: "밖에서도 신나게 움직이며 에너지를 발산해요.",
    icon: "🛝",
    color: "#ff7f8e",
    products: [
      { name: "어린이 줄넘기", description: "키에 맞게 길이를 조절하고 리듬감 있게 뛰어 봐요.", icon: "〰️", badge: "매일 10분", query: "초등학생 어린이 길이조절 줄넘기" },
      { name: "소프트 캐치볼", description: "부드러운 공으로 던지고 받는 연습을 안전하게 해요.", icon: "🥎", badge: "가족 놀이", query: "어린이 소프트 캐치볼 세트" },
      { name: "고리 던지기", description: "거리와 점수를 정해 온 가족이 함께 겨뤄요.", icon: "⭕", badge: "집중력 운동", query: "어린이 고리 던지기 놀이 세트" },
      { name: "어린이 배드민턴", description: "가벼운 라켓으로 공을 주고받으며 몸을 움직여요.", icon: "🏸", badge: "야외 추천", query: "초등학생 어린이 배드민턴 라켓 세트" },
    ],
  },
];

function coupangSearchUrl(query: string) {
  return `https://www.coupang.com/np/search?q=${encodeURIComponent(query)}`;
}

export const metadata: Metadata = {
  title: "별별 추천상점 | 아이 놀이 교구와 장난감",
  description: "게임에서 발견한 아이의 관심사를 집에서도 이어갈 수 있도록 교구, 만들기 키트, 과학 장난감과 책을 추천합니다.",
};

export default function StorePage() {
  return (
    <main className="store-page">
      <header className="store-topbar">
        <a className="brand" href="/" aria-label="별별 놀이터로 돌아가기">
          <span className="brand-mark" aria-hidden="true">★</span>
          <span>별별 놀이터</span>
        </a>
        <div className="store-top-actions">
          <span className="parent-zone"><span aria-hidden="true">👨‍👩‍👧</span> 보호자용 공간</span>
          <a className="back-to-games" href="/">게임으로 돌아가기</a>
        </div>
      </header>

      <section className="store-hero">
        <div className="store-hero-copy">
          <span className="store-eyebrow">PARENTS&apos; PICK · 보호자 추천</span>
          <h1>놀면서 발견한 관심사,<br /><em>집에서도 반짝이게</em></h1>
          <p>별별 놀이터의 게임과 자연스럽게 이어지는 교구와 장난감을 주제별로 골랐어요. 아이와 함께 천천히 둘러보세요.</p>
          <div className="store-promise">
            <span>✓ 초등 저학년 눈높이</span>
            <span>✓ 놀이와 배움의 균형</span>
            <span>✓ 보호자와 함께 선택</span>
          </div>
        </div>
        <div className="store-hero-art" aria-label="선물 상자에서 교구와 장난감이 나오는 모습">
          <div className="store-gift" aria-hidden="true">🎁</div>
          <span className="store-float float-book" aria-hidden="true">📚</span>
          <span className="store-float float-palette" aria-hidden="true">🎨</span>
          <span className="store-float float-robot" aria-hidden="true">🤖</span>
          <span className="store-float float-puzzle" aria-hidden="true">🧩</span>
        </div>
      </section>

      <aside className="store-notice" aria-label="구매 및 제휴 안내">
        <span aria-hidden="true">🛡️</span>
        <div>
          <strong>쿠팡 파트너스 제휴 안내</strong>
          <p className="affiliate-disclosure">이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.</p>
          <small>구매·결제·배송·환불은 쿠팡에서 진행되며 구매자에게 추가 비용은 발생하지 않습니다.</small>
        </div>
      </aside>

      <nav className="store-category-nav" aria-label="추천상점 카테고리">
        {storeCategories.map((category) => (
          <a key={category.id} href={`#${category.id}`} style={{ "--store-color": category.color } as CSSProperties}>
            <span aria-hidden="true">{category.icon}</span>{category.name}
          </a>
        ))}
      </nav>

      <div className="store-catalog">
        {storeCategories.map((category) => (
          <section className="store-category" id={category.id} key={category.id} style={{ "--store-color": category.color } as CSSProperties} aria-labelledby={`${category.id}-title`}>
            <div className="store-section-heading">
              <span className="store-category-icon" aria-hidden="true">{category.icon}</span>
              <div>
                <h2 id={`${category.id}-title`}>{category.name}</h2>
                <p>{category.description}</p>
              </div>
              <span className="store-count">추천 4가지</span>
            </div>
            <div className="product-grid">
              {category.products.map((product) => (
                <article className="product-card" key={product.name}>
                  <div className="product-visual" aria-hidden="true"><span>{product.icon}</span></div>
                  <div className="product-copy">
                    <span className="product-badge">{product.badge}</span>
                    <h3>{product.name}</h3>
                    <p>{product.description}</p>
                    <a
                      href={product.affiliateUrl ?? coupangSearchUrl(product.query)}
                      target="_blank"
                      rel={product.affiliateUrl ? "sponsored noopener noreferrer" : "noopener noreferrer"}
                      aria-label={`${product.name} ${product.affiliateUrl ? "제휴 링크로" : "쿠팡에서"} 검색하기, 새 창 열림`}
                    >
                      <span>{product.affiliateUrl && <small className="affiliate-link-label">제휴</small>}쿠팡에서 찾아보기</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section className="store-footer-note">
        <span aria-hidden="true">🌱</span>
        <div><strong>상품보다 아이의 관심이 먼저예요</strong><p>연령, 사용 환경, 안전표시와 보호자 후기를 확인한 뒤 아이에게 맞는 제품을 선택해 주세요.</p></div>
        <a href="/">게임하러 가기 →</a>
      </section>

      <footer className="store-footer">
        <div><strong>별별 추천상점</strong><span>보호자와 함께 고르는 놀이·배움 큐레이션</span></div>
        <p>특정 상품의 판매자가 아니며, 상품 정보와 거래 조건은 쿠팡의 상품 페이지에서 확인해 주세요.</p>
      </footer>
    </main>
  );
}
