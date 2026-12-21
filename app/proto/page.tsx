import Link from "next/link";

export default function ProtoIndex() {
  return (
    <main className="idx">
      <h1>IKEA App Re-design 디자인 프로토타입 비교</h1>
      <p>
        같은 콘텐츠(Cover, App UI Showcase, 실제 동작하는 Home 화면)를 두 가지 방향으로 구현했습니다. 각 페이지는
        독립적으로 동작합니다.
      </p>
      <div className="idx__grid">
        <Link className="idx__card idx__card--live" href="/proto/live">
          <em>Prototype 1</em>
          <strong>Live Device</strong>
          <span>컨셉 C 발전안. 스크롤에 따라 실제 앱이 반응하는 조용한 정보 중심 구조.</span>
        </Link>
        <Link className="idx__card idx__card--hy" href="/proto/hybrid">
          <em>Prototype 2</em>
          <strong>Flatpack Route</strong>
          <span>조립 설명서 + 쇼룸 동선 + 라이브 디바이스를 결합한 Hybrid. 분해·조립과 안내 사인 중심.</span>
        </Link>
      </div>
    </main>
  );
}
