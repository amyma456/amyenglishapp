// Service Worker for Amy English Platform
//
// v135 策略大改：NETWORK-FIRST → STALE-WHILE-REVALIDATE（SWR）。
//
// 为什么必须改：网络优先意味着**每次**打开页面都要等网络把 index.html +
// 全部 JS 重新下完才显示。以前文件小（几百 KB）感觉不到；现在光
// app.js + data.js + index.html 就 1MB 出头，手机上登录页要转好几秒 ——
// 老师原话「输入手机号要转好久，以前不会」。
//
// SWR 的行为：
//   · 有缓存 → **立刻**用缓存（毫秒级开屏，离线也能开）
//   · 同时后台悄悄拉最新版写回缓存 → **下次**打开就是新版
//   · 页面里的版本探针（?vchk=）发现版本落后就静默刷新一次，
//     刷新本身也走缓存，所以是"闪一下"，不是"转圈圈"
//
// 为什么不会再出现"修复永远不生效"（当年被迫改网络优先的原因）：
//   1. 版本探针绕过 SW 直连网络比对版本号，落后即刷新（index.html 注册块）；
//   2. 发版时 CACHE_NAME / V 一起升，旧缓存整体作废，新 SW 的 install
//      会把带 ?v= 的新脚本**预存**进缓存 —— 更新后的第一次启动也是秒开；
//   3. skipWaiting + clients.claim 保证新 SW 立即接管。

var CACHE_NAME = 'amy-english-v255';
// 与 index.html 里 script src 的 ?v= 保持一致（发版时一起改这一个数字）。
var V = 255;
// v241：TTS 音频独立缓存，不随发版作废（音频只由 text + av 决定，av 已冻结 228）。
// 弱网实测同一句 2~25 秒波动，缓存后第二次起同一句就是毫秒级 —— 直接解决
// 「点系统发音不出声 / 打卡很卡」。其余 /api/ 仍是动态接口，绝不经手。
var TTS_CACHE = 'amy-tts-audio-v1';

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      // 脚本必须带 ?v= 预存：页面引用的是带版本号的 URL，
      // 只存裸文件名的话 SWR 查不到，发版后的第一次启动还是会等网络。
      return cache.addAll([
        './',
        './index.html',
        './cloud.js?v=' + V,
        './data.js?v=' + V,
        // v220：data-shuffle.js 排在 defer 链里（data.js 之后、api.js 之前），
        // 以前漏了预存 —— 每次冷启动都要为它多走一趟网络，后面的脚本全等它。
        './data-shuffle.js?v=' + V,
        // v251：真实屏幕截图库，离线也要能截（没装上就自动退回自绘现场卡）。
        './vendor/html2canvas.min.js?v=' + V,
        './recorder.js?v=' + V,
        './api.js?v=' + V,
        './game.js?v=' + V,
        './app.js?v=' + V,
        './icon.svg',
        './photo.jpeg',
        './students.jpeg',
        './manifest.json',
        // PNG 图标：iOS 装到主屏幕后从这里取；不预存 512 那两张大图，
        // 首次安装的等待时间比"图标离线可用"重要。
        './icons/favicon-32.png',
        './icons/apple-touch-icon-180.png',
        './icons/icon-192.png',
        './icons/icon-maskable-192.png'
      ]);
    }).then(function() {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(cacheNames) {
      return Promise.all(
        cacheNames.filter(function(name) {
          return name !== CACHE_NAME;
        }).map(function(name) {
          return caches.delete(name);
        })
      );
    }).then(function() {
      return self.clients.claim();
    })
  );
});

// ===== v247：系统推送 —— App 关着也能像微信一样弹消息 ==================
// Worker 发的是「无 payload 的 push」：只带 VAPID 签名，不含正文。
// 这里收到信号后自己拉 /api/alerts/latest 拿「谁 + 哪道题 + 一句话说明」，
// 再把自动生成的现场卡挂到通知大图上。好处是服务端不用实现 aes128gcm
// 加密，少一大半易错代码；坏处是通知会晚一个网络往返，实测可忽略。
self.addEventListener('push', function (event) {
  event.waitUntil((async function () {
    // 老师号是订阅时页面写进这个缓存的，SW 拉文案要带它过白名单校验。
    var teacher = '';
    try {
      var cache = await caches.open('amy-alert-meta-v1');
      var meta = await cache.match('/__alert_teacher__');
      if (meta) teacher = (await meta.text()).trim();
    } catch (e) {}
    var d = { title: '🚨 学生异常', body: '有学生卡住了，点开看现场', id: '', has_shot: false };
    try {
      var r = await fetch('./api/alerts/latest?teacher=' + encodeURIComponent(teacher),
        { cache: 'no-store' });
      if (r.ok) {
        var j = await r.json();
        if (j && j.title) {
          d = { title: j.title, body: j.body || d.body, id: j.id || '', has_shot: !!j.has_shot };
        }
      }
    } catch (e) {}
    var opts = {
      body: d.body,
      icon: './icons/icon-192.png',
      badge: './icons/icon-maskable-192.png',
      // 不同异常用不同 tag → 通知栏一条条堆起来（老师要的 1 2 3 4 5 6 7）；
      // 同一条异常只用同一个 tag → 不会被重复推刷屏。
      tag: d.id ? ('amy-issue-' + d.id) : ('amy-issue-' + Date.now()),
      renotify: true,
      data: {
        issueId: d.id,
        url: d.id ? ('./index.html?tab=issues&issue=' + d.id) : './index.html?tab=issues',
      },
    };
    if (d.has_shot && d.id) opts.image = './api/alerts/shot?id=' + encodeURIComponent(d.id);
    await self.registration.showNotification(d.title, opts);
    // 页面还开着的话，让它刷新一下页面内横幅和桌面角标。
    try {
      var clients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      clients.forEach(function (c) { c.postMessage({ type: 'amy-alert-refresh' }); });
    } catch (e) {}
  })());
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var data = event.notification.data || {};
  var url = data.url || './index.html?tab=issues';
  event.waitUntil((async function () {
    var list = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      if (c.url && c.url.indexOf(self.location.origin) === 0) {
        // App 已经开着：直接跳到这条异常，不要新开一个窗口。
        c.postMessage({ type: 'amy-alert-open', id: data.issueId || '' });
        if ('focus' in c) await c.focus();
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});

self.addEventListener('fetch', function(event) {
  var url = new URL(event.request.url);
  // Skip cross-origin requests (TTS APIs, cloud sync)
  if (url.origin !== location.origin) {
    return;
  }
  // Skip non-GET requests
  if (event.request.method !== 'GET') {
    return;
  }
  // v241：TTS 音频是唯一例外 —— 它按 text 内容寻址、响应 immutable 一年，
  // 缓存它不会串数据；打卡 / 状态 / 成绩等动态接口仍一律直连。
  if (url.pathname.indexOf('/api/tts') === 0) {
    event.respondWith(
      caches.open(TTS_CACHE).then(function(cache) {
        return cache.match(event.request).then(function(cached) {
          var network = fetch(event.request).then(function(res) {
            if (res && res.status === 200) {
              try { cache.put(event.request, res.clone()); } catch (e) {}
            }
            return res;
          });
          // SWR：有缓存先答（毫秒级出声），后台再刷新写回。
          return cached || network.catch(function() { return cached; });
        });
      })
    );
    return;
  }
  // 动态接口绝不经手 —— 打卡、状态、成绩都是一次性的，缓存了就是事故。
  if (url.pathname.indexOf('/api/') === 0) {
    return;
  }
  // 版本探针（index.html 的 __checkVersion）：必须看到**线上最新**的首页，
  // 走缓存就没意义了。直连网络，也不写回缓存。
  if (url.search.indexOf('vchk=') !== -1 || event.request.cache === 'no-store') {
    event.respondWith(fetch(event.request));
    return;
  }

  // v200：页面导航（下拉刷新 / 从主屏打开）必须拿到线上最新首页。
  // 以前首页也走 SWR —— 缓存先答旧版 index.html，引用的还是旧 ?v= 脚本，
  // 于是「发版了、手机页面仍然没更新」，老师一刷新又被旧代码踢回周计划。
  // 只对 HTML 导航改网络优先，脚本仍然 SWR，开屏速度不受影响。
  var isNav = event.request.mode === 'navigate' ||
              event.request.destination === 'document';
  if (isNav) {
    event.respondWith(
      fetch(event.request).then(function (res) {
        if (res && res.status === 200) {
          var copy = res.clone();
          caches.open(CACHE_NAME).then(function (c) {
            return c.put(event.request, copy);
          }).catch(function () {});
        }
        return res;
      }).catch(function () {
        return caches.match(event.request).then(function (c) {
          return c || caches.match('./index.html');
        });
      })
    );
    return;
  }

  // SWR：缓存先答，网络后台刷新。
  event.respondWith(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.match(event.request).then(function(cached) {
        if (!cached) {
          // 兜底：裸文件名匹配。预存的是 ?v= 版本化 URL，而旧页面在
          // 新 SW 接管的瞬间还可能来要旧版本号的脚本 —— 用内容别让
          // 它等网络（同一代缓存里只有一份内容，不会串版本）。
          return cache.match(event.request, { ignoreSearch: true }).then(function(loose) {
            if (loose) { refresh(cache, event.request); return loose; }
            return fetch(event.request).then(function(res) {
              if (res && res.status === 200) {
                cache.put(event.request, res.clone());
              }
              return res;
            }).catch(function() {
              // 完全离线且什么都没有：页面导航退回首页，其余报错
              if (event.request.mode === 'navigate' || event.request.destination === 'document') {
                return cache.match('./index.html');
              }
              throw new Error('offline and not cached');
            });
          });
        }
        // 有缓存：马上返回，同时后台刷新（下次打开/刷新就是新版）。
        refresh(cache, event.request);
        return cached;
      });
    })
  );

  function refresh(cache, request) {
    fetch(request).then(function(res) {
      if (res && res.status === 200) {
        cache.put(request, res.clone());
      }
    }).catch(function() {}); // 后台刷新失败无所谓，缓存还在
  }
});
