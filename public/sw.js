// 예전 3D 게임이 기기에 설치해 둔 서비스워커를 치우는 파일. 새 게임은 서비스워커를 쓰지 않는다.
// 예전 게임을 해 본 기기가 이 주소로 새 파일을 확인하러 오므로 지우면 안 된다.
// 같은 도메인의 다른 게임 캐시는 건드리지 않도록 이 게임이 쓰던 이름만 지운다.
const OLD_CACHES = /^ethics-(quest|isle)-/;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => OLD_CACHES.test(key)).map((key) => caches.delete(key)));
      const pages = await self.clients.matchAll({ type: 'window' });
      await self.registration.unregister();
      // 열려 있던 옛 화면을 새 첫 화면으로 바꾼다. 옛 illustrated.html 등은 이제 없으므로 주소도 첫 화면으로 맞춘다.
      const home = new URL(self.registration.scope);
      await Promise.all(
        pages.map((page) => {
          const url = new URL(page.url);
          const isHome = url.pathname === home.pathname || url.pathname === `${home.pathname}index.html`;
          return page.navigate(isHome ? page.url : home.href).catch(() => {});
        }),
      );
    })(),
  );
});
