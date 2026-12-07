import type { ReactNode } from "react";

/** GitHub Pages는 하위 주소를 새로고침하면 404가 나므로 #/teacher 같은 해시 주소를 쓴다. */
export const currentPath = () =>
  window.location.hash.replace(/^#/, "").replace(/(.)\/$/, "$1") || "/";

export function watchPath(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function Link({
  to,
  className,
  children,
}: {
  to: "/" | "/teacher" | "/scenes" | "/puzzle";
  className?: string;
  children: ReactNode;
}) {
  return (
    <a href={`#${to}`} className={className}>
      {children}
    </a>
  );
}
