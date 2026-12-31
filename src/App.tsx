import { lazy, Suspense, useEffect, useSyncExternalStore, type ComponentType } from "react";

import { currentPath, watchPath } from "@/link";
import { Gate2D } from "@/proto/Gate2D";
import { ProtoList } from "@/proto/ProtoList";
import { Story } from "@/story/Story";
import { RaiseDot } from "@/routes/index";
import { HaruChapter1 } from "@/routes/puzzle";
import { Scenes } from "@/routes/scenes";

// 학생이 이야기만 읽을 때는 교사용 QR 판독기를 내려받지 않는다.
const TeacherBoard = lazy(() =>
  import("@/routes/teacher").then(({ TeacherBoard }) => ({ default: TeacherBoard })),
);

// 3D는 무거우므로 그 화면을 열 때만 내려받는다
const Gate3D = lazy(() => import("@/proto/Gate3D"));
const LookStage = lazy(() => import("@/proto/look/LookStage"));
const LookPano = lazy(() => import("@/proto/look/LookPano"));
const LookWalk = lazy(() => import("@/proto/look/LookWalk"));
const Stage1 = lazy(() => import("@/stage/Stage1"));
const Dot1 = lazy(() => import("@/dot/Dot1"));
const Dot2 = lazy(() => import("@/dot/Dot2"));
const Dot3 = lazy(() => import("@/dot/Dot3"));
const Dot4 = lazy(() => import("@/dot/Dot4"));
const Dot5 = lazy(() => import("@/dot/Dot5"));
const Dot6 = lazy(() => import("@/dot/Dot6"));

const HOME = { title: "하루와 사라진 이름", Page: RaiseDot };
const PAGES: Record<string, { title: string; Page: ComponentType }> = {
  "/": HOME,
  "/teacher": { title: "하루와 사라진 이름 · 선생님 화면", Page: TeacherBoard },
  "/scenes": { title: "하루와 사라진 이름 · 장면 골라 보기", Page: Scenes },
  "/puzzle": { title: "하루와 사라진 이름 · 분실물 표 퍼즐", Page: HaruChapter1 },
  // 새 이야기 시안. 첫 화면에서는 연결하지 않는다
  "/proto": { title: "새 이야기 시안", Page: ProtoList },
  "/dot1": { title: "하루와 사라진 이름 · 1장 도트가 된 하루", Page: Dot1 },
  "/dot2": { title: "하루와 사라진 이름 · 2장 찾는 사람", Page: Dot2 },
  "/dot3": { title: "하루와 사라진 이름 · 3장 반딧불", Page: Dot3 },
  "/dot4": { title: "하루와 사라진 이름 · 4장 목소리", Page: Dot4 },
  "/dot5": { title: "하루와 사라진 이름 · 5장 17시 17분", Page: Dot5 },
  "/dot6": { title: "하루와 사라진 이름 · 6장 축제", Page: Dot6 },
  "/ch1": { title: "하루와 사라진 이름 · 1장", Page: Story },
  "/stage1": { title: "하루와 사라진 이름 · 1장 그림책 무대(3D)", Page: Stage1 },
  "/proto2d": { title: "새 이야기 시안 · 2D", Page: Gate2D },
  "/proto3d": { title: "새 이야기 시안 · 3D", Page: Gate3D },
  "/look1": { title: "3D 시안 · 그림책 무대", Page: LookStage },
  "/look2": { title: "3D 시안 · 360° 방", Page: LookPano },
  "/look3": { title: "3D 시안 · 걸어 다니는 3D", Page: LookWalk },
};

/** 주소의 # 뒤를 보고 화면을 고른다. 모르는 주소는 첫 화면으로 보낸다. */
export function App() {
  const path = useSyncExternalStore(watchPath, currentPath);
  const { title, Page } = PAGES[path] ?? HOME;
  useEffect(() => {
    document.title = title;
    window.scrollTo(0, 0);
  }, [title]);
  return (
    <Suspense fallback={null}>
      <Page />
    </Suspense>
  );
}
