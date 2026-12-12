import * as T from "three";
import { clamp01, ease } from "@/proto/look/kit";
import { cluePaper, shadowPaper } from "@/story/paper";
import type { Direction } from "./direction";
import { paint } from "./scenery";

// 그린 종이는 같은 배경 안에서 한 번만 만들고 무대가 바뀔 때 함께 걷는다.
export function paperSet(scene: T.Group, redraw: () => void) {
  const props = new Map<string, T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>>();
  const sheet = (
    key: string,
    w: number,
    h: number,
    draw: (p: CanvasRenderingContext2D) => void,
    width = 720,
    height = 420,
  ) => {
    let mesh = props.get(key);
    if (!mesh) {
      const map = paint(width, height, draw);
      mesh = new T.Mesh(
        new T.PlaneGeometry(w, h),
        new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.04, side: T.DoubleSide }),
      );
      props.set(key, mesh);
      scene.add(mesh);
    }
    mesh.visible = true;
    return mesh;
  };
  let last: Direction["shadow"],
    age = 0;
  return (cue: Direction, dt: number, still: boolean) => {
    for (const prop of props.values()) prop.visible = false;
    const { shadow, board, clueArt } = cue;
    if (clueArt) {
      const card = sheet(clueArt, 4.32, 2.52, (p) =>
        cluePaper(p, clueArt, () => {
          props.get(clueArt)!.material.map!.needsUpdate = true;
          redraw();
        }),
      );
      card.position.set(0, 2.18, -0.44);
      card.rotation.z = clueArt === "desk" ? -0.05 : 0.03;
    }
    if (board) {
      const count = cue.phase === "finale" && cue.idx === 1;
      const panel = sheet(
        board.join(""),
        5.28,
        2.18,
        (p) => {
          p.fillStyle = "#56433a";
          p.fillRect(0, 0, 1200, 496);
          p.fillStyle = "#e3bc83";
          p.fillRect(7, 7, 1186, 482);
          p.fillStyle = "#233956";
          p.fillRect(20, 20, 1160, 456);
          p.textAlign = "center";
          p.fillStyle = "#fff4d9";
          p.font = "bold 76px sans-serif";
          p.fillText(board[0]!, 600, count ? 152 : 197);
          p.fillStyle = "#ffe5a3";
          p.font = count ? "bold 230px sans-serif" : "bold 76px sans-serif";
          p.fillText(board[1]!, 600, count ? 394 : 348);
        },
        1200,
        496,
      );
      panel.position.set(0, 2.45, -0.35);
    }
    if (shadow !== last) {
      last = shadow;
      age = 0;
    }
    if (!shadow) return;
    age = still ? 1 : clamp01(age + dt * 0.73);
    const a = ease.inOut(age);
    const seated = shadow === "seated";
    const cut = sheet(
      seated ? "teacher" : "umbrella",
      1.91,
      3.18,
      (p) => shadowPaper(p, seated),
      360,
      600,
    );
    cut.rotation.y = 0;
    cut.scale.setScalar(1);
    if (seated) cut.position.set(1.02, 1.87, -0.94);
    else if (shadow === "turnBack") {
      cut.position.set(-2.05 - 1.12 * a, 2.05, -1.06);
      cut.rotation.y = Math.PI * a;
    } else if (shadow === "enter") {
      cut.position.set(-2.49 + 2.34 * a, 2.02, -0.94 - a * 0.84);
      cut.scale.setScalar(1 - 0.25 * a);
    } else cut.position.set(2.51, 2.04, -1.19);
  };
}
