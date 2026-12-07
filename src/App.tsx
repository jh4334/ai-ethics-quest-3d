import { useEffect, useSyncExternalStore, type ComponentType } from "react";

import { currentPath, watchPath } from "@/link";
import { RaiseDot } from "@/routes/index";
import { HaruChapter1 } from "@/routes/puzzle";
import { Scenes } from "@/routes/scenes";
import { TeacherBoard } from "@/routes/teacher";

const HOME = { title: "하루와 사라진 이름", Page: RaiseDot };
const PAGES: Record<string, { title: string; Page: ComponentType }> = {
  "/": HOME,
  "/teacher": { title: "하루와 사라진 이름 · 선생님 화면", Page: TeacherBoard },
  "/scenes": { title: "하루와 사라진 이름 · 장면 골라 보기", Page: Scenes },
  "/puzzle": { title: "하루와 사라진 이름 · 분실물 표 퍼즐", Page: HaruChapter1 },
};

/** 주소의 # 뒤를 보고 화면을 고른다. 모르는 주소는 첫 화면으로 보낸다. */
export function App() {
  const path = useSyncExternalStore(watchPath, currentPath);
  const { title, Page } = PAGES[path] ?? HOME;
  useEffect(() => {
    document.title = title;
    window.scrollTo(0, 0);
  }, [title]);
  return <Page />;
}
