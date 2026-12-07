import { createRoot } from "react-dom/client";

// 순서가 중요하다: 뒤에 오는 파일이 앞의 모양을 덮는다
import "./base.css";
import "./haru/haru.css";
import "./haru/scenes.css";
import "./haru/cine/cine.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(<App />);
