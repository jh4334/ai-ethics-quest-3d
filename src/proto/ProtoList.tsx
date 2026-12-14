import "@/story/stage.css";

/** 새 이야기 1-1 장면을 2D와 3D로 만든 시안 목록. */
export function ProtoList() {
  return (
    <main className="pg pg-list">
      <h1>새 이야기 시안 · 1-1 명단에 없는 아이</h1>
      <p>
        같은 장면을 두 가지 방식으로 만들었습니다. 이야기와 선택지는 똑같고, 보는 방식과 움직이는
        방식만 다릅니다. 5분쯤 걸립니다.
      </p>
      <div className="pg-row">
        <a className="pg-btn" href="#/dot1">
          1장 도트가 된 하루
        </a>
        <a className="pg-btn" href="#/ch1">
          1장 (2D, 세 장면)
        </a>
        <a className="pg-btn" href="#/stage1">
          1장 그림책 무대(3D)
        </a>
        <a className="pg-btn ghost" href="#/proto2d">
          2D 시안
        </a>
        <a className="pg-btn ghost" href="#/proto3d">
          3D 시안
        </a>
      </div>
      <p>
        <a href="#/" style={{ color: "inherit" }}>
          지금 게임으로 돌아가기
        </a>
      </p>
    </main>
  );
}
