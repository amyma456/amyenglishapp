/* eslint-disable */
// TEACHER_PHONE now lives in api.js — role resolution is Api's job, so that
// it can move to the Worker without touching this file.
const App = {
  state: {
    // Empty until Api resolves a session. Was 'teacher', which only worked
    // because isTeacher() used to compare the phone number instead.
    role: '',
    userName: '',
    phone: '',
    className: '',
    currentDay: 0,
    currentTab: 'weekly',
    // v134 老师「题库预览」：正在用学生界面看哪一天。
    //   previewDay  = null  → 没在预览，一切照旧
    //   previewDay  = 0..6  → 正在预览这一天
    //   previewWeek = 0 本周 / 1 下周（相对当前自然周）
    previewDay: null,
    previewWeek: 0,
    currentModule: null,
    vocabStage: 0,
    vocabWordIdx: 0,
    vocabScore: 0,
    // 这一套词汇坐标属于哪个模块（断点记录要用；-1 = 还没进过词汇闯关）
    vocabMi: -1,
    // v136：**已经学完的那个词的序号**（-1 = 一个都还没学完）。
    // 底部「下一个单词」只在这个词学完（所有阶段走完）时才亮 —— 以前它靠
    // `_spell` 判，而 `_spell` 只在"逐字母拼读"那一屏才有值，看图选词 /
    // 选释义两屏是 null，于是孩子一张图都没选就能一路点到底，整个词汇游戏
    // 被跳过去（家长 2026-10-17 报的"题没做完，下一题又能开始做了"）。
    vocabDoneIdx: -1,
    selectedVoice: 'female',
    answers: {},
    checkins: {},
    errorBook: [],
    students: [],
    parentStudents: {},
    classes: [],
    audioEnabled: false,
    voices: [],
    learnedWords: {},
    speakingRecords: [],
    stepIdx: 0,
    // 老师端：后台「移出名单」（D1 removed_students）。进了这个名单的手机号
    // 登录一律被拦，只有老师同意（学生申请→同意，或老师直接点解除）才出得来。
    // 这里只用来显示，判断真伪永远以后台为准。
    removedPhones: [],
    // 老师端批量勾选。key 形如 's:<手机号>'（学生）/ 'g:<手机号>'（已被拦的号码），
    // 一个「删除选中」同时服务两种对象 —— 结果都是同一句话：从列表里消失 + 进不来。
    picked: [],
    // 被老师「收起」的拦截号码（纯本机界面偏好，不进云端）：这些人**仍然被拦着**，
    // 只是不再占着学生管理页。想看 / 想放行时随时展开回来。
    showHiddenGated: false,
    // v128：学生管理页面精简后，「更多」（同步 / 被删名单 / 入班申请）默认收起。
    // 老师 2026-10-15：「这个页面调了好多次，你给调得太复杂了，搞最简单的。」
    showMore: false,
  },

  async init() {
    // v226：先把上一次可能没收尾的录音彻底关掉。麦克风出错、切后台、
    // 强退重进都可能留下一条还开着的流；它不只占着麦克风，还会让版本
    // 更新的刷新看门狗永远判为"正在录音"，孩子就一直进不去新版。
    try { if (typeof Recorder !== 'undefined' && Recorder.forceStop) Recorder.forceStop(); } catch (e) {}
    // v143：本机数据是同步的（localStorage），先同步读进来，**读词表
    // （IndexedDB）挪到最后**。以前 loadData 里 await 了 IndexedDB，自动登录
    // 排在它后面，孩子就得先等这一下 —— 家长 2026-10-19：「登录时间还是太久」。
    try {
      this.loadDataSync();
    } catch (e) { console.warn('loadData failed (auto-login continues):', e); }
    // v143：自动登录立刻发起 —— 它只做同步的凭据读取，不等任何网络。
    // 注意它是 async 的：真正的 showApp 要等这一轮同步初始化跑完之后才会执行
    // （第一个 await 让出主线程），所以下面那些绑定不用抢在它前面。
    if (/[?&]ttstest=1/.test(location.search)) { this.runTtsTest(); return; }
    // v148：手机录音自检页（?micdiag=1）。家长说"就这个红米有问题"，
    // 让她在这台手机上打开一次，页面直接告诉她这台机器是不是降采样/爆音。
    if (/[?&]micdiag=1/.test(location.search)) { this.runMicDiag(); return; }
    // v144：先把上次填的手机号/姓名放回输入框，并把输入框的变化记下来。
    // 必须在 tryAutoLogin 之前 —— 自动登录那条路也可能要回退到登录页。
    this._hydrateLoginForm();
    this.tryAutoLogin();
    this.loadVoices();
    // v129：长按朗读时不许浏览器弹「复制 / 选中」把录音抢走（家长 2026-10-16）
    this._bindNoCopy();
    // v131：?perf=1 时挂上 ASR 性能诊断面板；普通页面这里什么都不做。
    this._setupPerfPanel();
    // v208：双击 / 连点统一拦在最外层（华为 nova 14 + 头条浏览器那次
    // 「双击两下就不用读，直接 100 分」）。必须先于门禁绑定注册。
    this._bindDoubleTapGuard();
    // 先听再读的门禁：一次绑定，全平台所有朗读控件都走它
    this._bindGateGuard();
    if (typeof Cloud !== 'undefined') Cloud.init();
    // WeChat built-in browser: unlock audio as soon as WeixinJSBridge is
    // ready. On WeChat, the first play() must happen inside this callback
    // or a user gesture — this covers the "opened app but never tapped"
    // case on WeChat.
    this._setupWeChatAudioUnlock();
    // Attach the one-time unlock on EVERY path, not just auto-login. Browsers
    // only allow playback after a user gesture; with the 「开启语音」 screen
    // gone, the first tap anywhere has to be what unlocks it — otherwise the
    // sentence auto-read is called but never actually heard.
    this._setupAudioUnlock();
    // 提示音用的是 Web Audio，和语音朗读走的不是同一条路，得单独唤醒；
    // 而且它随时可能被系统掐掉（切后台、来电、TTS 抢音频会话），所以不是
    // 一次性的事 —— 每次点按都顺手确认一下它还醒着。
    this._bindAudioKeeper();
    // Show WeChat notice if in WeChat
    if (this.isWeChat()) {
      const notice = document.getElementById('wechat-notice');
      if (notice) notice.style.display = 'flex';
    }
    // v144：登录按钮在脚本还没就绪时被点过 → 现在补上这一次登录，孩子不用
    // 再点第二下（以前那一下只是把按钮改成"正在加载，请稍候…"，然后就没下文了）。
    if (typeof window !== 'undefined' && window.__pendingLogin) {
      window.__pendingLogin = false;
      const pEl = document.getElementById('login-phone');
      const nEl = document.getElementById('login-name');
      const pv = pEl ? pEl.value.trim() : '';
      const nv = nEl ? nEl.value.trim() : '';
      const b = document.getElementById('login-btn');
      if (!this.state.phone && pv.length >= 11 && nv) {
        this.login();
      } else if (b) {
        b.classList.remove('logging-in');
        b.innerHTML = '登录';
      }
    }
  },

  // v144（家长 2026-10-19）：刷新之后不许再把手机号和姓名弄丢。
  //   ① 开屏脚本已经在首帧前回填过一遍，这里再保一遍（老页面/老缓存兜底）；
  //   ② 输入框每变一个字就写进草稿（localStorage + 一年 cookie）；
  //   ③ `_loginDraftKnown` 记住"这个手机号在这台设备上登录成功过" ——
  //      登录时据此走"不等网络直接进"那条路。
  _hydrateLoginForm() {
    const phoneEl = document.getElementById('login-phone');
    const nameEl = document.getElementById('login-name');
    if (!phoneEl || !nameEl) return;

    let d = (typeof window !== 'undefined' && window.__bootDraft) ? window.__bootDraft : null;
    if (!d && typeof Api.readLoginDraft === 'function') {
      try { d = Api.readLoginDraft(); } catch (e) { d = null; }
    }
    this._draft = d || null;

    if (d) {
      if (d.phone && !phoneEl.value) phoneEl.value = d.phone;
      if (d.name && !nameEl.value) nameEl.value = d.name;
    }
    if (nameEl.value) { try { this.checkNameFormat(); } catch (e) {} }
    // 页面刚打开、孩子一个字都没改就点登录时，也要认得出这是老设备。
    this._loginDraftKnown = !!(d && d.known && d.phone && d.phone === phoneEl.value.trim());
    this._draftPhone = phoneEl.value.trim();

    const self = this;
    const save = function () {
      const p = phoneEl.value.trim();
      const n = nameEl.value.trim();
      // 只有"本机登录过的那个号"才算老设备；改了号就重新走核对（v132 红线）。
      self._loginDraftKnown = !!(d && d.known && d.phone && d.phone === p);
      self._draftPhone = p;
      self._refreshLoginHint();
      if (typeof Api.writeLoginDraft !== 'function') return;
      try { Api.writeLoginDraft(p, n, self._loginDraftKnown); } catch (e) {}
    };
    this._saveLoginDraft = save;
    phoneEl.addEventListener('input', save);
    nameEl.addEventListener('input', save);
    phoneEl.addEventListener('change', save);
    nameEl.addEventListener('change', save);
    // 关页面 / 切后台再补一次 —— 最后几个字有时还没触发 input 就切走了。
    window.addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') save();
    });

    // v210：账号簿（默认填好 + 打字出下拉 + 备注名自动跟）
    this._initLoginBook(phoneEl, nameEl, save);

    // 填好了就明说一句，孩子不用猜"是不是还要再输一遍"
    this._refreshLoginHint();
  },

  /* ===== v210：登录页「账号簿」交互 ======================================
     家长 2026-11-17 的原话拆成三条：
       ① 最好「手机号码和备注的名字默认写在上面，只需要点登录」；
       ② 做不到就「我输 132 的时候给我一个下拉栏，点一下完整的 13259532991」；
       ③ 「识别到是 2991 这个号，备注名也要自动出来，不用再单另输一遍」。

     ①在首帧脚本里做（页面画出来就是填好的），这里补三件事：
       · 点/敲手机号 → 出本机登录过的号（按输入内容筛）；
       · 点一行 → 手机号和备注名一起填满；
       · 手机号敲满 11 位、正好是本机登录过的号 → 备注名自动补上。
     只覆盖"空着的"或"上次由我们自动填的"备注名，家长手动改过的绝不抢。 */
  _initLoginBook(phoneEl, nameEl, save) {
    const box = document.getElementById('login-book');
    if (!box || this._bookWired) return;
    this._bookWired = true;
    const self = this;
    let autoName = '';        // 上一次由我们自动填进备注名的值
    let autoNamePhone = '';   // 这个备注名是"哪个手机号"带出来的

    const esc = function (s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    };
    const book = function () {
      try { return (typeof Api.bookList === 'function') ? Api.bookList() : []; } catch (e) { return []; }
    };
    const hide = function () { box.hidden = true; box.innerHTML = ''; self._bookRows = null; };

    // 选中一行：手机号 + 备注名一次性填好，并把它记成这台设备的"最近使用"
    const pick = function (entry) {
      phoneEl.value = entry.phone;
      nameEl.value = entry.name || '';
      autoName = entry.name || '';
      autoNamePhone = entry.phone;
      try { self.checkNameFormat(); } catch (e) {}
      self._loginDraftKnown = !!(entry.known !== false);
      self._draftPhone = entry.phone;
      if (typeof Api.writeLoginDraft === 'function') {
        try { Api.writeLoginDraft(entry.phone, entry.name || '', true); } catch (e) {}
      }
      // 选过 = 最近用过，挪到账号簿最前面（下次开页面默认就是它）
      try { if (typeof Api.bookAdd === 'function') Api.bookAdd(entry.phone, entry.name || ''); } catch (e) {}
      if (typeof save === 'function') { try { save(); } catch (e) {} }
      hide();
      self._refreshLoginHint();
      try { phoneEl.blur(); } catch (e) {}
    };

    const render = function (q) {
      const list = q
        ? ((typeof Api.bookMatch === 'function') ? Api.bookMatch(q) : book())
        : book();
      if (!list.length) { hide(); return; }
      self._bookRows = list;
      box.innerHTML = list.map(function (e, i) {
        const isT = (typeof Api.isTeacherPhone === 'function') ? Api.isTeacherPhone(e.phone) : false;
        return '<div class="login-book-item" data-i="' + i + '">' +
          '<span class="lbk-phone">' + esc(e.phone) + '</span>' +
          (isT ? '<span class="lbk-tag">老师</span>' : '') +
          '<span class="lbk-name">' + esc(e.name || '') + '</span>' +
          '</div>';
      }).join('');
      box.hidden = false;
    };

    // 手指按下就选，不等 click —— 输入框先 blur 再 click 的话，下拉已经收起来了
    box.addEventListener('pointerdown', function (ev) {
      const row = ev.target && ev.target.closest ? ev.target.closest('.login-book-item') : null;
      if (!row) return;
      ev.preventDefault();
      const e = (self._bookRows || [])[Number(row.getAttribute('data-i'))];
      if (e) pick(e);
    });

    // 点一下手机号就列出本机登录过的号（含已填满的那个）—— 想换人登时不用
    // 先把号码删掉再敲，直接点另一个。
    phoneEl.addEventListener('focus', function () { render(''); });
    // 首帧脚本已经把「最近的号 + 备注名」填进框里了，这里要认出"这个名字
    // 是系统填的"，否则家长改号码时它不会被清掉，就成了错配。
    (function () {
      const p0 = phoneEl.value.trim();
      const n0 = nameEl.value.trim();
      if (p0.length === 11 && n0) {
        const hit = book().filter(function (e) { return e.phone === p0; })[0];
        if (hit && (hit.name || '') === n0) { autoName = n0; autoNamePhone = p0; }
      }
    })();
    phoneEl.addEventListener('input', function () {
      const p = phoneEl.value.trim();
      // 一改号码，之前自动带出来的备注名就不再属于这个号了 —— 必须清掉。
      // 否则会出现"手机号是 A 的、备注名还是 B 的"这种错配，家长点一下登录
      // 就把 B 的名字注册到 A 的号上（这是 v210 特意堵的坑）。
      if (autoName && autoNamePhone && autoNamePhone !== p && nameEl.value.trim() === autoName) {
        nameEl.value = '';
        autoName = '';
        autoNamePhone = '';
        try { self.checkNameFormat(); } catch (e) {}
        if (typeof save === 'function') { try { save(); } catch (e) {} }
      }
      // 敲满 11 位正好是本机的号 → 备注名自动跟上（家长最烦的就是再输一遍名字）
      const hit = book().filter(function (e) { return e.phone === p; })[0];
      if (hit) {
        const cur = nameEl.value.trim();
        if (!cur || cur === autoName) {
          if (cur !== (hit.name || '')) {
            nameEl.value = hit.name || '';
            autoName = hit.name || '';
            autoNamePhone = p;
            try { self.checkNameFormat(); } catch (e) {}
            if (typeof save === 'function') { try { save(); } catch (e) {} }
          } else {
            autoNamePhone = p;
          }
        }
      }
      if (p.length >= 11) hide(); else render(p);
    });
    phoneEl.addEventListener('blur', function () { setTimeout(hide, 150); });
    // 点别处收起
    document.addEventListener('pointerdown', function (ev) {
      if (box.hidden) return;
      if (ev.target === phoneEl || (box.contains && box.contains(ev.target))) return;
      hide();
    }, true);
  },

  // 两栏都填好时给一句明确的话，并把内容说清楚（"直接点登录"）
  _refreshLoginHint() {
    const hint = document.getElementById('login-remember-hint');
    const pEl = document.getElementById('login-phone');
    const nEl = document.getElementById('login-name');
    if (!hint || !pEl || !nEl) return;
    const p = pEl.value.trim();
    const n = nEl.value.trim();
    const ready = p.length >= 11 && !!n;
    hint.style.display = ready ? 'block' : 'none';
    if (ready) hint.textContent = '✅ 已填好 ' + p + ' · ' + n + '，直接点「登录」';
  },

  // v143：同步版数据装载。localStorage 是同步的，没有理由 await ——
  // 自动登录排在它后面就多等一个微任务 + 一次 IndexedDB 开启（几十到几百
  // 毫秒）。词表另开一条路在后台补（见 loadLearnedWords）。
  loadDataSync() {
    // Api.loadStateSync 是 v143 新加的同步读；老调用方（测试桩）可能只有
    // 异步的 loadState —— 那种情况下退回到"空文档"，绝不拦住登录。
    let d = null;
    try {
      if (typeof Api.loadStateSync === 'function') d = Api.loadStateSync();
    } catch (e) { console.warn('loadStateSync failed:', e); }
    if (!d) d = { answers: {}, checkins: {}, errorBook: [], students: [], parentStudents: {}, classes: [] };
    this.state.answers = d.answers || {};
    this.state.checkins = d.checkins || {};
    this.state.errorBook = d.errorBook || [];
    this.state.students = d.students || [];
    this.state.parentStudents = d.parentStudents || {};
    this.state.classes = d.classes || [];
    this.loadLearnedWords();
  },

  loadLearnedWords() {
    const self = this;
    Promise.resolve(typeof Api.getLearnedWords === 'function' ? Api.getLearnedWords() : {})
      .then(function (w) {
        self.state.learnedWords = w || {};
      }).catch(function (e) { console.warn('learnedWords load failed:', e); });
  },

  // Unlock the audio element when WeixinJSBridge becomes available
  _setupWeChatAudioUnlock() {
    var self = this;
    if (typeof WeixinJSBridge === 'undefined') {
      document.addEventListener('WeixinJSBridgeReady', function() {
        self._unlockAudioElement();
      }, false);
    } else {
      self._unlockAudioElement();
    }
  },

  // Play the inline silent WAV once to unlock the persistent audio element
  _unlockAudioElement() {
    try {
      var el = document.getElementById('tts-player');
      if (el && !this._ttsUnlocked) {
        el.src = this.SILENT_WAV;
        el.volume = 0;
        var p = el.play();
        if (p && p.then) { p.then(function() { el.volume = 1; }).catch(function() { el.volume = 1; }); }
      }
    } catch(e) {}
  },

  // Auto-login from saved credentials
  // v143：整条路都不等网络，也不等 Promise —— 凭据本机同步读得到，就直接
  // showApp。index.html 的开屏脚本已经把登录页藏好了，所以孩子看到的是
  // 「正在进入…」一闪 → 直接是作业界面。
  async tryAutoLogin() {
    try {
      // 开屏脚本在解析期已经同步读过一次，直接复用，省掉一次 JSON 解析 + 一次让出。
      const creds = (typeof window !== 'undefined' && window.__bootSavedLogin)
        ? window.__bootSavedLogin
        : (typeof Api.getSavedLoginSync === 'function'
            ? Api.getSavedLoginSync()
            : (typeof Api.savedLoginSync === 'function' ? Api.savedLoginSync() : null));
      if (creds) {
        {
          // Fill in the form fields (in case auto-login needs to show them)
          const phoneInput = document.getElementById('login-phone');
          const nameInput = document.getElementById('login-name');
          if (phoneInput) phoneInput.value = creds.phone;
          if (nameInput) nameInput.value = creds.name;
          // v144：草稿同步成"这台设备认识这个号" —— 万一凭据之后被系统清掉，
          // 登录页上仍是填好的，点一下就走。
          try {
            if (typeof Api.writeLoginDraft === 'function') Api.writeLoginDraft(creds.phone, creds.name, true);
            this._loginDraftKnown = true;
            this._draftPhone = creds.phone;
          } catch (e) {}
          // Auto-login
          this.state.phone = creds.phone;
          this.state.userName = creds.name;
          // Keep audioEnabled=false until user interacts (browser requires
          // a user gesture to unlock audio). The render functions will show
          // a "开启语音" banner; when the user taps it or taps anywhere on
          // screen, _setupAudioUnlock fires, sets audioEnabled=true, and
          // re-renders so auto-speak works.
          this.state.audioEnabled = false;
          this._ttsUnlocked = false;
          this.loadVoices();
          // Add one-time listener to unlock audio on first interaction
          this._setupAudioUnlock();
          // resolveSession 是纯本机判断（老师端看手机号），不碰网络。
          const session = (typeof Api.sessionSync === 'function')
            ? Api.sessionSync(creds.phone, creds.name)
            : { phone: creds.phone, name: creds.name, role: 'student' };
          if (session.role === 'teacher') {
            this.state.role = 'teacher';
            this.state.className = '';
            this.showApp();
          } else {
            this.state.role = 'user';
            // 自动登录 = 凭据就来自这台设备，必然是"老设备"：直接进，
            // 核对放后台（v142）。隔天打开不该再看到"正在核对"。
            this.registerStudent(creds.phone, creds.name, true);
          }
        }
      }
    } catch(e) { console.warn('Auto login error:', e); }
  },

  // Setup one-time audio unlock on first user interaction (for auto-login case)
  _setupAudioUnlock() {
    if (this._ttsUnlocked) return;
    var self = this;
    var unlockHandler = function() {
      if (self._ttsUnlocked) return;
      self._ttsUnlocked = true;
      self.state.audioEnabled = true;
      // Unlock Web Audio API context (for sound effects)
      var ctx = self._getAudioCtx();
      if (ctx && ctx.state === 'suspended') { ctx.resume(); }
      // Unlock the persistent audio element within user gesture
      // Only do this if nothing is currently playing (avoid interrupting ongoing TTS)
      // Uses an inline silent WAV (no network dependency) for maximum reliability.
      var audioEl = document.getElementById('tts-player');
      if (audioEl && !self._currentAudio) {
        audioEl.src = self.SILENT_WAV;
        audioEl.volume = 0;
        var p = audioEl.play();
        if (p && p.then) {
          p.then(function() { audioEl.volume = 1; }).catch(function() { audioEl.volume = 1; });
        }
      }
      // Remove listeners
      document.removeEventListener('touchstart', unlockHandler);
      document.removeEventListener('click', unlockHandler);
      // Anything queued before the unlock (the sentence the child just landed
      // on) gets played now instead of being lost.
      if (self._pendingSpeak) {
        var pending = self._pendingSpeak;
        var pGate = self._pendingSpeakGate;
        self._pendingSpeak = null;
        self._pendingSpeakGate = null;
        self.speak(pending, pGate ? { onDone: function() { self._gateUnlock(pGate); } } : undefined);
        return;
      }
      // Re-render content so auto-speak can now work with unlocked audio
      if (self.state.phone) {
        self.renderContent();
      }
    };
    document.addEventListener('touchstart', unlockHandler, { once: false, passive: true });
    document.addEventListener('click', unlockHandler, { once: false });
  },

  // 提示音的"保活"。语音朗读走 <audio> 元素，提示音走 Web Audio，两条路
  // 各有各的解锁；而且音频会话随时可能被系统抢走（切后台回来、来电、
  // 语音朗读把会话切到播放态），醒来之后 AudioContext 会停在 suspended，
  // 之后所有提示音都不响。所以每次点按都顺手确认一下它还在跑，代价只是
  // 读一次 state 字段。
  _bindAudioKeeper() {
    if (this._audioKeeperBound) return;
    this._audioKeeperBound = true;
    var self = this;
    var keep = function() { self._unlockAudioCtx(); };
    ['pointerdown', 'touchstart', 'click'].forEach(function(tn) {
      document.addEventListener(tn, keep, true);
    });
    // 从后台回到前台、或者被别的应用打断过，也补一次
    document.addEventListener('visibilitychange', function() {
      if (!document.hidden) keep();
    });
  },

  // ===== Data =====
  // One read at startup. Api owns the storage format and the v5/v4 migration;
  // the collections come back by reference, so App.state stays the in-memory
  // source of truth for rendering while Api persists behind it.
  // 保留给测试 / 旧调用点：等价于同步读 + 后台补词表。
  async loadData() {
    this.loadDataSync();
    this.state.learnedWords = await Api.getLearnedWords();
  },

  // ===== Login =====
  isTeacher() {
    return this.state.role === 'teacher';
  },

  // The id answers and recordings are filed under. Falls back to the phone
  // number so a student whose roster row has not synced yet still records.
  _myStudentId() {
    const me = this.state.students.find(s => s.phone === this.state.phone);
    return me ? me.id : ('s' + this.state.phone);
  },

  // How many questions a day contains — the denominator for the check-in.
  // Counts exactly what the four recording entry points can answer, so a day
  // can actually reach 'full'. Vocab and spelling drills are excluded: they
  // are repeatable practice with no stable question identity.
  _countDayQuestions(dayIdx) {
    const day = HOMEWORK_DATA[dayIdx];
    if (!day || !day.modules) return 0;
    let n = 0;
    day.modules.forEach(m => {
      if (m.type === 'vocab') return;
      if (m.questions) n += m.questions.length;
      if (m.blanks) n += m.blanks.length;
    });
    return n;
  },

  // ===== v155：按"真实动作"计数的进度（家长 2026-10-25：每天30道是
  // 真正的30道 —— 中文翻译每个是真正的一道题，读英语也是真正的一道题）=====
  //
  // 口径：跟读一句英语 = 1、翻译一句中文 = 1、答一道题 = 1、
  // 一个词汇词 = 1、写作一个空 = 1、朗读作文一句 = 1。
  // 题库已按此口径裁好（tools/apply-v155-slim.js），每天恰好 30，
  // 错题巩固不占 30。孩子 30 分钟左右能做完。
  _dayUnits(dayIdx) {
    const day = HOMEWORK_DATA[dayIdx];
    if (!day || !day.modules) return 0;
    let n = 0;
    day.modules.forEach(m => {
      if (m.words) n += m.words.length;
      if (m.questions) n += m.questions.length;
      if (m.blanks) n += m.blanks.length;
      if (m.passage) n += 2 * this._splitSentences(m.passage).length;   // 逐句读 + 逐句译
      if (m.type === 'writing_template') n += this._writingSentences(m).length; // 朗读全文逐句
      if (m.type === 'writing_drill') n += this._writingSentences(m).length;    // v177 作文跟读逐句
    });
    return n;
  },

  // 一个步骤代表几个单元（0 = 巩固/过程，不占题数）。
  _unitsOfStep(step, day) {
    if (!step || step.mi === undefined) return 0;   // retry / review 巩固步
    const m = day && day.modules && day.modules[step.mi];
    if (!m) return 0;
    if (step.kind === 'vocab') return (m.words || []).length;
    if (step.kind === 'writing') return (m.blanks || []).length;
    if (step.kind === 'writingread') return this._writingSentences(m).length;
    if (step.kind === 'clozegroup') return (step.qis || [step.qi]).length;
    if (step.kind === 'speaking' || step.kind === 'question') return 1;
    // 读一句 / 译一句 / 整篇翻译兜底屏，都是真实的一道题
    if (step.kind === 'sentence' || step.kind === 'translate'
      || step.kind === 'cqtrans' || step.kind === 'passage') return 1;
    return 0;
  },

  // 当前步骤之前已经完成的单元数。
  _unitsBeforeStep(steps, idx, dayIdx) {
    const day = HOMEWORK_DATA[dayIdx];
    let n = 0;
    for (let i = 0; i < idx && i < steps.length; i++) n += this._unitsOfStep(steps[i], day);
    return n;
  },

  // ===== 断点位置（连续记录）=====
  // 「上次退出去时停在哪儿」不能只靠答题记录反推：一道题答到一半、正在跟读
  // 的那一屏、词汇闯关里的第几个词第几个阶段，都还没有任何"答过了"的痕迹。
  // 所以在每次位置变化时把当前坐标写进本机，重登录（以及更新后自动刷新）
  // 直接回到这个坐标。
  _POS_KEY: 'amy-pos-v1',

  _posStore() {
    if (!this._posStoreCache) {
      var raw = null;
      try { raw = localStorage.getItem(this._POS_KEY); } catch (e) {}
      // v244：有些手机内核退后台会清 localStorage（登录草稿早就做了这层
      // 兜底）。位置也镜像到 sessionStorage，划走再回来至少认得这一会话。
      if (!raw && typeof sessionStorage !== 'undefined') {
        try { raw = sessionStorage.getItem(this._POS_KEY); } catch (e) {}
      }
      try { this._posStoreCache = JSON.parse(raw || '{}') || {}; }
      catch (e) { this._posStoreCache = {}; }
    }
    return this._posStoreCache;
  },

  // v241（家长 2026-11-30「做到 32 题，点别处退回来就变第 2/6 题」）：
  // 位置键只认**手机号 + 第几天**，不再掺 roster id / 周号。
  // 名单同步会把 _myStudentId() 从 's<phone>' 换成名册 id，周一换周会改
  // _weekTag()；任何一个变了旧键就"读不到"，只能退回按答题记录反推 ——
  // 那正是"第一个没答的题"，也就是家长看到的第 2 题 / 第 6 题。
  // 手机号从登录到退出永不变，用它做锚；_getPos 还会扫描本机所有同学生
  // 同天的旧键（含老 id 形式 + 各周号）取 stepIdx 最大者，
  // 保证位置**只前进、不后退** —— 这就是"从哪里停就从哪里开始"的保险。
  _posAnchor() {
    return 'p' + (this.state.phone || '');
  },
  _posKey(dayIdx) {
    return this._posAnchor() + '_d' + dayIdx;
  },
  // 某个键的头是不是"本学生"（兼容老的 s<phone> / roster id / 各周号形式）。
  _posOwns(head) {
    const phone = this.state.phone || '';
    const ids = ['p' + phone, 's' + phone, this._myStudentId()];
    for (let i = 0; i < ids.length; i++) {
      if (head === ids[i] || head.indexOf(ids[i] + '_w') === 0) return true;
    }
    return false;
  },

  // v267：判断一条位置记录是不是「上周题库遗留」。每周整套换题，上周
  // 做到第 29 题的坐标套到本周全新题目上，就会把孩子顶到最后一题（没做过
  // → 门禁全锁 → 卡住）或完成页（「今天题已答完」）。只有明确带 week 标记、
  // 且不等于本周的记录才算陈旧；老数据没这个字段，一律按可信处理（兼容
  // v241 名单同步 / 清缓存后仍能恢复深位置的保险）。
  _posIsStale(rec) {
    return !!(rec && typeof rec.week === 'number' && rec.week !== this._weekIdx());
  },

  // ===== v241 朗读通过记录（持久化）=======================================
  // 家长 2026-11-30：「好几个题没有读，或者只是进行了选择、没有读，
  // 下一题的选项也是开的」。根因是选择题"答对过就直接放行"，且跟读通过
  // 记录 _spPassed 只在内存、刷新就丢。这里把"这题真的跟读通过"落到本机，
  // 刷新 / 更新 / 退出重进后依然认，作为"没读就不能下一题"的持久判据。
  _READ_KEY: 'amy-read-v1',
  _readStore() {
    if (!this._readStoreCache) {
      var raw = null;
      try { raw = localStorage.getItem(this._READ_KEY); } catch (e) {}
      if (!raw && typeof sessionStorage !== 'undefined') {
        try { raw = sessionStorage.getItem(this._READ_KEY); } catch (e) {}
      }
      try { this._readStoreCache = JSON.parse(raw || '{}') || {}; }
      catch (e) { this._readStoreCache = {}; }
    }
    return this._readStoreCache;
  },
  _readKey(dayIdx, mi, qi) {
    return this._posAnchor() + '_d' + dayIdx + '_m' + mi + '_q' + qi;
  },
  // 记一笔"这道题跟读通过了"。含旧键兜底读，避免名单同步后丢记录。
  _saveReadPass(dayIdx, mi, qi) {
    if (!this.state.phone) return;
    const store = this._readStore();
    store[this._readKey(dayIdx, mi, qi)] = Date.now();
    var raw = JSON.stringify(store);
    try { localStorage.setItem(this._READ_KEY, raw); } catch (e) {}
    try { if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(this._READ_KEY, raw); } catch (e) {}
    // v244：已读也随进度上云，换设备不用把读过的题再读一遍。
    try { this._reportProgress(dayIdx); } catch (e) {}
  },
  // 这道题是否曾经跟读通过（本次会话内存，或本机持久记录）。
  _readPassed(dayIdx, mi, qi) {
    if (this._spPassed && this._spPassed[dayIdx + '-' + mi + '-' + qi]) return true;
    if (!this.state.phone) return false;
    return !!this._readStore()[this._readKey(dayIdx, mi, qi)];
  },
  // v243：所有「跟读通过」的落账口子统一走这里。
  // 病根（家长 2026-12-01 双设备报）：v241 给选择题/阅读/听力加了硬状态门
  // `_stepGateOpen`，必须 `_readPassed` 为真才放行；但只有口语面板的通过分支
  // 调了 `_saveReadPass`，其余所有跟读面板（选择/阅读/听力/完形）的出分分支
  // 只点亮了 DOM 按钮、没落账 —— 孩子读完整句、拿到 100 分、按钮也亮了，
  // 一点「下一题」状态门就把它重新锁灰并弹「这题还没做完」（见两张截图）。
  // 现在把「记忆 + 落盘」合成一步，所有通过分支都调它，门和按钮就一致了。
  _markReadPass(dayIdx, mi, qi, score) {
    this._spPassed = this._spPassed || {};
    const k = dayIdx + '-' + mi + '-' + qi;
    if (!this._spPassed[k]) this._spPassed[k] = (typeof score === 'number' && score > 0) ? score : 60;
    this._saveReadPass(dayIdx, mi, qi);
  },
  // 启动时把本机"已读"记录灌回 _spPassed，让状态门刷新后也认。
  _loadReadPasses() {
    if (!this.state.phone) return;
    const store = this._readStore();
    if (!this._spPassed) this._spPassed = {};
    Object.keys(store).forEach((k) => {
      const m = k.match(/_d(\d+)_m(\d+)_q(\d+)$/);
      if (!m) return;
      const dk = m[1] + '-' + m[2] + '-' + m[3];
      if (!this._spPassed[dk]) this._spPassed[dk] = 60;
    });
  },

  // ===== v244：出错留痕 / 老师判过 / 跨设备进度 ============================
  //
  // 家长 2026-12-02：Matt / York / Harvey 老卡住、没声音；修的时候要有
  // 「哪个学生、哪台手机、哪道题」的依据；失败几次自动放行；老师手机上
  // 直接判过；换手机还要停在做过的那一题。下面三个 helper 是这几件事的
  // 学生端接缝，全部静默失败，绝不影响孩子继续做题。
  _issueLast: {},
  _issue(type, detail, extra) {
    try {
      if (this.isTeacher() || !this.state.phone) return;
      const day = this.state.currentDay;
      const steps = this._buildSteps(day);
      const st = steps[this.state.stepIdx] || {};
      const mi = (extra && extra.moduleIdx !== undefined) ? extra.moduleIdx : st.mi;
      const qi = (extra && extra.qIdx !== undefined) ? extra.qIdx : st.qi;
      const key = [type, day, mi == null ? '' : mi, qi == null ? '' : qi, this.state.stepIdx].join('|');
      const now = Date.now();
      this._issueLast = this._issueLast || {};
      if (now - (this._issueLast[key] || 0) < 60000) return;   // 坏设备别刷屏
      this._issueLast[key] = now;
      // v256：系统判定真卡住 → 给学生一个「跳过这题继续」的自救出口。
      // 只在上报异常的这一刻出现，平时不显示，绝不碰正常门禁。
      try { this._showStuckRelief(type); } catch (e) {}
      // v264：真卡住的题自己形成自愈 —— 不用老师点判过、也不用孩子点求救框，
      // 一句最短提示直接到下一题（设备/网络类故障不在这里面，见 _autoHealStuck）。
      try { this._autoHealStuck(type, { moduleIdx: mi, qIdx: qi, question: question }); } catch (e) {}

      const who = this._myWho();
      const dev = (typeof Api !== 'undefined' && Api && typeof Api.deviceInfo === 'function') ? Api.deviceInfo() : {};
      const mods = (HOMEWORK_DATA[day] || {}).modules || [];
      const m = (mi === undefined || mi === null) ? null : mods[mi];
      const q = m && m.questions ? m.questions[qi] : null;
      const question = (extra && extra.question) || (q && (q.question || q.sentence || q.audio_text))
        || ((m && (m.name_cn || m.type)) || '');
      const label = [dev.model_label || dev.model || '', dev.browser || ''].filter(Boolean).join(' · ');
      // v247：异常发生这一刻就自动生成「现场卡 + 一句话说明」，让老师当场
      // 收到，而不是等孩子卡完了再去点「待处理」。整段包 try/catch，
      // 老 WebView 上 Canvas 不可用只是没图，绝不影响上报和孩子继续做题。
      let live = {};
      try {
        live = this._issueLiveShot(type, detail, extra, {
          question: question, day: day, mi: mi, qi: qi, label: label, who: who, dev: dev,
        }) || {};
      } catch (e) {}
      // 先报（带着自绘现场卡，保证老师立刻有东西看），拿到 id 后再把那一刻的
      // 真实屏幕截图补传到同一条记录 —— 老师最后看到的是孩子当时真正的那一屏。
      const p = Api.reportIssue({
        student_id: this._myStudentId(),
        student_name: who.name,
        student_class: who.klass,
        phone: this.state.phone,
        device_label: label,
        device_id: [dev.brand || '', dev.model || '', dev.screen || '', dev.browser || ''].filter(Boolean).join('/'),
        week_idx: this._weekIdx(),
        day_idx: day,
        module_idx: (mi === undefined || mi === null) ? -1 : mi,
        q_idx: (qi === undefined || qi === null) ? -1 : qi,
        step_idx: (extra && extra.stepIdx !== undefined) ? extra.stepIdx : this.state.stepIdx,
        step_kind: (extra && extra.stepKind) || st.kind || '',
        question: String(question).slice(0, 300),
        issue_type: String(type || 'unknown').slice(0, 40),
        detail: String(detail || '').slice(0, 600),
        ua: ((typeof navigator !== 'undefined' && navigator.userAgent) || '').slice(0, 400),
        client_ver: dev.client_ver || (typeof Api._clientVer === 'function' ? Api._clientVer() : 0),
        summary: live.summary || '',
        snapshot: live.snapshot || '',
        shot: live.shot || '',
      });
      if (p && typeof p.then === 'function') {
        p.then((r) => {
          if (r && r.id) { try { this._captureRealShot(r.id); } catch (e) {} }
        }).catch(function () {});
      }
    } catch (e) {}
  },

  // ===== v256：学生自助脱困 ==============================================
  // 家长 2026-12-10：卡住不必等老师判过 —— 学生自己点一下「跳过这题继续」
  // 就能往下做，同时给老师发一条「XX 卡住了，自己点跳过继续了」的通知。
  // 这条通道只在上面 _issue() 判定真卡住后才渲染出来，平时学生端看不到，
  // 所以「没读不能下一题 / 学生端无跳过出口」这些老门禁都不受影响。
  _stuckRelief: null,
  _showStuckRelief(type) {
    if (this.isTeacher() || this.state.currentTab !== 'today') return;
    // self_skip 是"已经点了跳过"的回执，绝不能再把自己那只求救框弹回来。
    if (type === 'self_skip') return;
    // v258（家长 2026-12-11「打着打着就跳」）：识别失败 / 没声音 / 同步失败
    // 都是**设备或网络**的问题，不是孩子不会做。这类情况绝不能弹「跳过这题」
    // ——那会把没做的题直接跳过去，看起来就是"跳题"。只保留"再试一下"，
    // 并把故障留给老师端提示（_issue 照常上报）。真正读不过/过不去的题仍可跳。
    if (type === 'transcribe_failed' || type === 'tts_no_sound' || type === 'sync_failed') return;
    // 防连跳冷却：同一屏 45 秒内只弹一次，避免识别抖动连着弹、连着点、连着跳。
    const now = Date.now();
    if (this._reliefLastAt && now - this._reliefLastAt < 45000) return;
    this._reliefLastAt = now;
    if (typeof document === 'undefined') return;
    const self = this;
    this._hideStuckRelief();
    const box = document.createElement('div');
    box.id = 'amy-stuck-relief';
    box.className = 'amy-stuck-relief';
    const why = {
      tts_no_sound: '没听见示范声音', mic_failed: '麦克风打不开',
      transcribe_failed: '没听出来你说的', read_stuck: '这道题老读不过',
      gate_stuck: '这道题过不去', sync_failed: '同步出了点问题',
    }[type] || '卡住了';
    box.innerHTML = '<div class="asr-title">😣 遇到点麻烦：' + this._escHtml(why) + '</div>'
      + '<div class="asr-sub">没关系，点一下就能继续往下做，老师也会收到消息</div>'
      + '<div class="asr-actions">'
      + '<button class="asr-go" id="amy-stuck-skip-btn">跳过这题，继续 →</button>'
      + '<button class="asr-later" id="amy-stuck-later-btn">再试一下</button>'
      + '</div>';
    (document.body || document.documentElement).appendChild(box);
    this._stuckRelief = box;
    const go = box.querySelector('#amy-stuck-skip-btn');
    if (go) go.onclick = function () { self.studentSelfSkip(type); };
    const later = box.querySelector('#amy-stuck-later-btn');
    if (later) later.onclick = function () { self._hideStuckRelief(); };
    // 40 秒不点自动收起，别一直挡着屏幕
    this._stuckReliefTimer = setTimeout(function () { self._hideStuckRelief(); }, 40000);
  },
  _hideStuckRelief() {
    if (this._stuckReliefTimer) { clearTimeout(this._stuckReliefTimer); this._stuckReliefTimer = null; }
    let box = this._stuckRelief;
    if (!box && typeof document !== 'undefined') box = document.getElementById('amy-stuck-relief');
    if (box && box.parentNode) { try { box.parentNode.removeChild(box); } catch (e) {} }
    this._stuckRelief = null;
  },
  // 学生自助放行：把当前这一题按"通过"落账并推进到下一题，然后给老师发通知。
  // 走和 _selfHealGate 相同的"正向落账"口径（_markReadPass + 状态门），
  // 不放宽任何判据、不改 _stepGateOpen / nextStep 的红线。
  studentSelfSkip(type) {
    const self = this;
    this._hideStuckRelief();
    try {
      const day = this.state.currentDay;
      const steps = this._buildSteps(day);
      const st = steps[this.state.stepIdx] || {};
      const mi = st.mi, qi = st.qi;
      const kind = st.kind || '';
      // 落账：和正常通过一样记下"读过/做过"，进度水位只增不减。
      if (mi !== undefined && mi !== null && qi !== undefined && qi !== null) {
        try { this._markReadPass(day, mi, qi, 60); } catch (e) {}
      }
      let solved = false;
      try { solved = !!this._questionSolved(mi, qi, day); } catch (e) {}
      // 通知老师（含现场图沿用 _issue 链路）：一句话说清"谁 + 第几题 + 自己跳过了"。
      try {
        this._issue('self_skip',
          '孩子卡住后自己点了跳过继续，已放行到下一题（' + (kind || '题') + '）',
          { moduleIdx: mi, qIdx: qi, question: this._issueQuestionOf(st), stepKind: kind });
      } catch (e) {}
      // 点亮并翻到下一题（复用既有状态门口径，下一题由正常流程渲染）。
      const nb = document.getElementById('stage-next-btn');
      if (nb) { nb.disabled = false; nb.classList.add('nudge'); }
      try { this.showToast('✅ 好了，继续下一题！老师那边也已收到消息'); } catch (e) {}
      // _markReadPass 已让状态门认账（口语看 _spPassed、选择题看 _readPassed），
      // 按钮也已点亮 —— 走正常 nextStep 即可，不改任何门禁判据。
      setTimeout(function () {
        try { self.nextStep(); } catch (e) {
          // 万一状态门仍拦着，直接按位置推进，保证孩子一定能继续。
          if (self.state.stepIdx < (self._buildSteps(self.state.currentDay) || []).length - 1) {
            self.state.stepIdx++; self.renderContent();
          }
        }
      }, 60);
    } catch (e) {
      // 出了任何意外也要让孩子往下走，绝不能因为通知失败把孩子卡死。
      try {
        if (this.state.stepIdx < (this._buildSteps(this.state.currentDay) || []).length - 1) {
          this.state.stepIdx++; this.renderContent();
        }
      } catch (e2) {}
    }
  },
  _issueQuestionOf(st) {
    try {
      const day = HOMEWORK_DATA[this.state.currentDay] || {};
      const m = (day.modules || [])[st.mi];
      const q = m && m.questions && m.questions[st.qi];
      return (q && (q.question || q.sentence || q.audio_text)) || '';
    } catch (e) { return ''; }
  },

  // ===== v264：老师判过即时生效 + 卡住的题自动自愈到下一题 ==================
  // 家长 2026-12-15 原话：Matt 卡在「更瘦的：___ [填完整单词]」这类拼写题，
  // 电脑端从异常打卡点了两次判过，学生那边还是卡着。
  //
  // 病根两条：
  //   ① 判过只写云端 manual_passes 账本，学生端只在**登录 / 切回前台**时读一次；
  //      而切回前台那次是 quiet=true（v246 为防"跳题"故意不重绘不跳），所以
  //      老师在后台点完，孩子正在看的那一屏永远不变 —— 看着就像"后台不同步"。
  //   ② 卡住求救框给了「跳过这题」出口，但要孩子自己点；点了老师还以为要再判。
  //
  // 修法（守 v138 不虚标、v225 不说"跳过/过"、v258 设备网络不误跳）：
  //   · 只有"真过不去"的卡住（read_stuck/gate_stuck/mic_failed）才自动放行；
  //     识别失败/没声音/同步失败是设备问题，绝不自动跳题。
  //   · 老师判过在**新账本到达时**就地生效：不打断正在录音/朗读，等空闲那一轮
  //     补亮按钮、推进位置；孩子不必重登、不必再点。
  //   · 自愈提示只一句最短的话：'好了，下一题'。
  // v270：识别接口超时/无返回（transcribe_failed）也会把孩子死死卡在一题，
  // 12-24 SEAN、12-25 Matt 都栽在这里。守 v258 红线：单次识别抖动绝不跳题，
  // 同一题连续两次失败才静默放行（_issue 自带 60 秒节流，天然拉开间隔）。
  _AUTO_HEAL_KINDS: { read_stuck: 1, gate_stuck: 1, mic_failed: 1, transcribe_failed: 1 },
  _autoHealDone: null,
  _autoHealStuck(type, extra) {
    if (!this._AUTO_HEAL_KINDS[type]) return;
    if (this.isTeacher() || this.state.currentTab !== 'today') return;
    // self_skip 是放行后的回执，绝不能再触发一次自愈。
    if (type === 'self_skip') return;
    const day = this.state.currentDay;
    const steps = this._buildSteps(day) || [];
    if (!steps.length) return;
    const mi = extra && extra.moduleIdx, qi = extra && extra.qIdx;
    const key = day + ':' + this.state.stepIdx + ':' + mi + ':' + qi;
    // v270：设备/网络类失败（识别超时）要连着两次才放行，单次只记账。
    // 20 秒内的重复上报算同一次抖动，不累计，绝不出现"打着打着就跳"。
    if (type === 'transcribe_failed') {
      this._tfFail = this._tfFail || {};
      const t = Date.now(), last = this._tfFail[key] || { n: 0, at: 0 };
      this._tfFail[key] = (t - last.at >= 20000) ? { n: last.n + 1, at: t } : last;
      if (this._tfFail[key].n < 2) return;
      delete this._tfFail[key];
    }
    this._autoHealDone = this._autoHealDone || {};
    if (this._autoHealDone[key]) return;       // 同一道题只自愈一次，防连跳
    this._autoHealDone[key] = 1;
    // 已经过关的题不碰（正向证据：答案记了 or 已读落账）。
    let solved = false;
    try { solved = !!this._questionSolved(mi, qi, day); } catch (e) {}
    if (solved) return;
    // 静默放行：落账 + 记一笔给老师（self_skip 文案是"不用你处理"），不改门禁判据。
    try { this._hideStuckRelief(); } catch (e) {}
    if (mi !== undefined && mi !== null && qi !== undefined && qi !== null) {
      try { this._markReadPass(day, mi, qi, 60); } catch (e) {}
    }
    try {
      this._issue('self_skip',
        '系统已自愈放行到下一题（' + type + '，不用等老师判过）',
        { moduleIdx: mi, qIdx: qi, question: (extra && extra.question) || '', stepKind: '' });
    } catch (e) {}
    const nb = document.getElementById('stage-next-btn');
    if (nb) { nb.disabled = false; nb.classList.add('nudge'); }
    // 一句最短的话，不解释、不出现"跳过/过/不做"（守 v225）。
    try { this.showToast('好了，下一题', 'info'); } catch (e) {}
    const self = this;
    setTimeout(function () {
      try { self.nextStep(); } catch (e) {
        if (self.state.stepIdx < (self._buildSteps(self.state.currentDay) || []).length) {
          self.state.stepIdx++; self.renderContent();
        }
      }
    }, 80);
  },

  // 老师判过落到云端后，把"当前这一题"就地放行。只补正向证据，不放宽判据。
  // 正在朗读 / 录音时绝不打断（沿用 v246 的 audioBusy 口径），等下一轮同步再补。
  _applyManualPassHere(p) {
    if (!p || this.isTeacher() || this.state.currentTab !== 'today') return false;
    const day = this.state.currentDay;
    const week = this._weekIdx();
    if (Number(p.week_idx) !== week || Number(p.day_idx) !== day) return false;
    if (this._audioBusy() || (typeof Recorder !== 'undefined' && Recorder
        && typeof Recorder.recording === 'function' && Recorder.recording())) return false;
    const steps = this._buildSteps(day) || [];
    const mi = Number(p.module_idx), qi = Number(p.q_idx);
    let hit = false;
    if (Number.isFinite(mi) && mi >= 0 && Number.isFinite(qi) && qi >= 0) {
      this._markReadPass(day, mi, qi, Number(p.score) || 60);
      if (typeof Api.adoptProgressAnswers === 'function') {
        try { Api.adoptProgressAnswers(this._myStudentId(), day, [[mi, qi, 1, 'teacher']]); } catch (e) {}
      }
      for (let i = 0; i < steps.length; i++) {
        if (steps[i].mi === mi && steps[i].qi === qi) {
          const target = i + 1;
          if (target > this.state.stepIdx && target <= steps.length) { this.state.stepIdx = target; hit = true; }
          break;
        }
      }
    }
    const ps = Number(p.step_idx);
    if (Number.isFinite(ps) && ps > this.state.stepIdx && ps < steps.length) {
      this.state.stepIdx = ps; hit = true;
    }
    if (hit) {
      this._savePos(day);
      this.renderContent();
      try { this.showToast('好了，下一题', 'info'); } catch (e) {}
    }
    return hit;
  },

  // v249：家长 2026-12-06 ——「别再画卡片了，把孩子卡住那一屏的真实图片
  // 推到后台，要非常清晰，第几题卡了自己就能看见」。
  // 网页确实不能调用系统截屏，但可以把当前这一屏 DOM 渲成 Canvas：这是
  // 孩子当时真正看到的画面（题目、选项、按钮、高亮都在）。本地打包的
  // html2canvas 只在这一刻异步跑一次，2.5 秒超时；失败/旧缓存/不支持时
  // 自动保留下面那张自绘高清现场卡，绝不影响上报和孩子继续做题。
  async _captureRealShot(id) {
    try {
      if (typeof window === 'undefined' || typeof window.html2canvas !== 'function') return;
      const area = document.getElementById('content-area') || document.querySelector('.stage');
      if (!area) return;
      const box = area.getBoundingClientRect();
      if (!box || box.width < 60 || box.height < 60) return;
      const scale = Math.max(1, Math.min(2, 1080 / box.width));
      const job = window.html2canvas(area, {
        scale: scale,
        backgroundColor: '#FFFFFF',
        useCORS: true,
        logging: false,
        removeContainer: true,
        scrollX: 0,
        scrollY: -window.scrollY,
        windowWidth: document.documentElement.clientWidth,
        windowHeight: document.documentElement.clientHeight,
        onclone: function (doc) {
          const kill = ['.app-toast', '.amy-alert-card', '.amy-alert-settings',
            '#install-banner', '.rec-dock', '.amy-latest-shot', '[data-no-shot]'];
          kill.forEach(function (sel) {
            const list = doc.querySelectorAll(sel);
            for (let i = 0; i < list.length; i++) list[i].style.display = 'none';
          });
          try { doc.body.style.background = '#FFFFFF'; } catch (e) {}
        },
      });
      const cv = await Promise.race([
        job,
        new Promise(function (_, rej) {
          setTimeout(function () { rej(new Error('screenshot timeout')); }, 2500);
        }),
      ]);
      if (!cv || !cv.width || !cv.height) return;
      let out = cv;
      if (cv.width > 1200 || cv.height > 1800) {
        const k = Math.min(1200 / cv.width, 1800 / cv.height, 1);
        const c2 = document.createElement('canvas');
        c2.width = Math.round(cv.width * k); c2.height = Math.round(cv.height * k);
        const g2 = c2.getContext('2d');
        if (g2) { g2.drawImage(cv, 0, 0, c2.width, c2.height); out = c2; }
      }
      // 顶部压一条醒目的橙色标签：第几天 / 第几模块 / 第几题 / 第几步 / 谁 / 时间。
      // 这样老师不用放大找，一眼就知道孩子卡在哪一题。
      const day = Number(this.state.currentDay) || 0;
      const step = Number(this.state.stepIdx) || 0;
      let mi = -1, qi = -1;
      try { const st = (this._buildSteps(day) || [])[step] || {}; mi = st.mi; qi = st.qi; } catch (e) {}
      let who = '同学';
      try { who = (this._myWho() || {}).name || '同学'; } catch (e) {}
      const dd = new Date();
      const p2 = function (n) { return (n < 10 ? '0' : '') + n; };
      const tag = '第 ' + (day + 1) + ' 天 · 模块 ' + (Number(mi) + 1)
        + ' · 第 ' + (Number(qi) + 1) + ' 题 · 第 ' + (step + 1) + ' 步';
      const sub = who + ' 卡住了 · ' + (dd.getMonth() + 1) + '/' + dd.getDate() + ' '
        + p2(dd.getHours()) + ':' + p2(dd.getMinutes());
      const barH = Math.max(76, Math.round(out.width * 0.105));
      const c3 = document.createElement('canvas');
      c3.width = out.width; c3.height = out.height + barH;
      const g = c3.getContext('2d');
      if (!g) return;
      const font = '-apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
      g.fillStyle = '#FF8C42'; g.fillRect(0, 0, c3.width, barH);
      g.fillStyle = '#FFFFFF';
      g.font = '600 ' + Math.round(barH * 0.30) + 'px ' + font;
      g.fillText(tag, Math.round(barH * 0.28), Math.round(barH * 0.42));
      g.font = Math.round(barH * 0.22) + 'px ' + font;
      g.fillText(sub, Math.round(barH * 0.28), Math.round(barH * 0.78));
      g.fillStyle = '#FFFFFF'; g.fillRect(0, barH, c3.width, c3.height - barH);
      g.drawImage(out, 0, barH);
      const b64 = String(c3.toDataURL('image/jpeg', 0.86) || '').split(',')[1] || '';
      if (!b64 || b64.length > 900000) return;   // 服务端同一把尺子
      await Api.reportIssueShot(id, b64);
    } catch (e) {}
  },

  // v247：异常发生这一刻自动生成「现场卡 + 一句话说明」，让老师当场收到。
  // v249：即便真实屏幕截图没成功，这张兜底卡也是 2 倍高清、明确写第几题。
  _issueLiveShot(type, detail, extra, ctx) {
    if (typeof document === 'undefined') return null;
    const c = ctx || {};
    const ex = extra || {};
    const who = (c.who && c.who.name) || '同学';
    const day = Number(c.day) || 0;
    const rawStep = (ex.stepIdx !== undefined && ex.stepIdx !== null)
      ? Number(ex.stepIdx) : Number(this.state.stepIdx || 0);
    const step = isFinite(rawStep) && rawStep >= 0 ? rawStep : 0;
    let kind = ex.stepKind || '';
    if (!kind) {
      try { kind = (this._buildSteps(day)[step] || {}).kind || ''; } catch (e) {}
    }
    const q = String(ex.question || c.question || '').slice(0, 110);
    const dev = String(c.label || (c.dev && (c.dev.model_label || c.dev.model)) || '设备未知').slice(0, 56);
    const typeCn = {
      tts_no_sound: '示范音没出声', mic_failed: '麦克风打不开',
      transcribe_failed: '语音识别失败', read_stuck: '连续读不过',
      gate_stuck: '反复不过', sync_failed: '云端同步失败', manual: '老师判过',
      ui_gate_mismatch: '按钮误锁已自愈', self_skip: '自己跳过继续了',
    }[type] || '出现异常';
    const detailCn = String(detail || '').replace(/\s+/g, ' ').slice(0, 100);
    const d = new Date();
    const pad = function (n) { return (n < 10 ? '0' : '') + n; };
    const time = (d.getMonth() + 1) + '月' + d.getDate() + '日 '
      + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    let visible = '';
    try {
      const area = document.getElementById('content-area');
      visible = String((area && (area.innerText || area.textContent)) || '')
        .replace(/\s+/g, ' ').trim().slice(0, 160);
    } catch (e) {}
    let ver = 0;
    try { ver = (typeof Api !== 'undefined' && Api._clientVer) ? Api._clientVer() : 0; } catch (e) {}
    const screen = (typeof window !== 'undefined' ? window.innerWidth : 0) + 'x'
      + (typeof window !== 'undefined' ? window.innerHeight : 0);

    const miN = Number(c.mi), qiN = Number(c.qi);
    const whereTag = '第 ' + (day + 1) + ' 天'
      + (isFinite(miN) && miN >= 0 ? ' · 模块 ' + (miN + 1) : '')
      + (isFinite(qiN) && qiN >= 0 ? ' · 第 ' + (qiN + 1) + ' 题' : '')
      + ' · 第 ' + (step + 1) + ' 步' + (kind ? ' · ' + kind : '');
    // v251：一句话就够 —— 老师看弹窗/通知只要「谁 · 卡在哪 · 什么错」。
    // 设备、时间、屏幕文字、系统放行说明全部留在现场图和异常详情里，不再塞进正文。
    const summary = who + ' · ' + whereTag + ' · ' + typeCn;
    const snapshot = JSON.stringify({
      question: q, kind: kind, visible: visible, screen: screen, ver: ver, time: time,
    }).slice(0, 1800);
    let shot = '';
    try {
      shot = this._drawIssueShot({
        who: who, where: whereTag,
        question: q, typeCn: typeCn, detailCn: detailCn,
        dev: dev, screen: screen, visible: visible, time: time,
      }) || '';
    } catch (e) {}
    return { summary: summary, snapshot: snapshot, shot: shot };
  },

  // 纯 Canvas 自绘兜底卡：不依赖任何外部库，PWA 离线也能用。
  // v249 改成 1.5 倍高清（逻辑仍是 640x420，实际输出 960x630），iPad 上放大看
  // 也不糊；顶部明确写「第几天 · 模块几 · 第几题 · 第几步」。
  _drawIssueShot(d) {
    const cv = document.createElement('canvas');
    cv.width = 960; cv.height = 630;
    const x = cv.getContext('2d');
    if (!x) return '';
    x.scale(1.5, 1.5);
    const font = '-apple-system, "PingFang SC", "Microsoft YaHei", sans-serif';
    const wrap = function (text, size, color, y, maxW, lineH, maxLines, bold) {
      x.fillStyle = color;
      x.font = (bold ? '600 ' : '') + size + 'px ' + font;
      let line = '', yy = y, lines = 0;
      const s = String(text || '');
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (x.measureText(line + ch).width > maxW) {
          x.fillText(line, 32, yy);
          lines++; yy += lineH; line = ch;
          if (lines >= maxLines) return yy;
        } else line += ch;
      }
      if (line) { x.fillText(line, 32, yy); yy += lineH; }
      return yy;
    };
    x.fillStyle = '#FFF9F5'; x.fillRect(0, 0, 640, 420);
    x.fillStyle = '#FF8C42'; x.fillRect(0, 0, 640, 62);
    x.fillStyle = '#FFFFFF'; x.font = '600 25px ' + font;
    x.fillText('学生问题现场 · 自动生成', 32, 40);
    x.font = '15px ' + font; x.fillText(String(d.time || ''), 455, 39);

    x.fillStyle = '#FFFFFF';
    x.fillRect(20, 78, 600, 322);
    x.strokeStyle = '#FFE0CC'; x.lineWidth = 1;
    x.strokeRect(20.5, 78.5, 599, 321);

    let y = 118;
    x.fillStyle = '#3D2E1F'; x.font = '600 27px ' + font;
    x.fillText(String(d.who || '同学') + ' 卡住了', 32, y);
    y += 30;
    x.fillStyle = '#8C7B6B'; x.font = '16px ' + font;
    x.fillText(String(d.where || ''), 32, y);
    y += 22;
    x.strokeStyle = '#F0E6DC'; x.beginPath(); x.moveTo(32, y); x.lineTo(608, y); x.stroke();
    y += 28;

    x.fillStyle = '#E67329'; x.font = '600 15px ' + font; x.fillText('卡住的题', 32, y);
    y = wrap(d.question || '（当前屏没有题干）', 20, '#3D2E1F', y + 26, 570, 27, 2, false) + 8;
    x.fillStyle = '#E67329'; x.font = '600 15px ' + font; x.fillText('什么现象', 32, y);
    y = wrap(d.typeCn + (d.detailCn ? ' · ' + d.detailCn : ''), 18, '#3D2E1F', y + 25, 570, 25, 2, false) + 6;
    x.fillStyle = '#E67329'; x.font = '600 15px ' + font; x.fillText('设备 / 屏幕', 32, y);
    y = wrap((d.dev || '') + ' · ' + (d.screen || ''), 17, '#5B5B63', y + 24, 570, 24, 1, false) + 4;
    if (y < 350) {
      x.fillStyle = '#E67329'; x.font = '600 15px ' + font; x.fillText('当时屏幕上还有', 32, y);
      wrap(d.visible || '（无文字）', 15, '#8E8E97', y + 23, 570, 21, 2, false);
    }
    x.fillStyle = '#52A41A'; x.font = '600 16px ' + font;
    x.fillText('系统已自动放行，孩子能继续做', 32, 386);
    try { return (cv.toDataURL('image/jpeg', 0.82) || '').split(',')[1] || ''; }
    catch (e) { return ''; }
  },

  // v246：后台同步 / 云端恢复的重绘会掐断正在播放的示范音 —— 家长反复报的
  // 「读着读着就没有声音」有一半就是这么来的。只要系统音、内建合成或
  // 等待 onDone 的句子还在，后台一律不许重绘、不许跳题。
  _audioBusy() {
    try {
      const a = (typeof document !== 'undefined') ? document.getElementById('tts-player') : null;
      if (a && !a.paused && !a.ended && a.currentTime > 0) return true;
      if (this._synthActive) return true;
      if (typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.speaking) return true;
      if (this._ttsCallback) return true;
    } catch (e) {}
    return false;
  },

  // v246：明确判定「完成位是脏数据」时，强制把本机坐标写回真实值，
  // 绕开 v241 的单调保险 —— 脏值本来就不该被保护。
  _forcePos(dayIdx) {
    try {
      if (this.isTeacher() || !this.state.phone) return;
      const store = this._posStore();
      const k = this._posKey(dayIdx);
      const rec = (store[k] && typeof store[k] === 'object') ? store[k] : {};
      // v265：只准把坐标往大里写。这个函数据 v246 的"完成页自愈"调用，
      // 一旦把 _todayDoneCount 误判成 ≤3（答题记录没认出来 / 换设备，
      // 张梓苏"做了好多题又回到第一题"），就会把推进到几十题的坐标
      // 强行写回第一题，且本机水位一起被拉低、再也回不来。
      // 与 _savePos 同款单调闸：取历史最大值，绝不回写更小的位置。
      const prev = this._getPos(dayIdx);
      rec.stepIdx = (prev && typeof prev.stepIdx === 'number')
        ? Math.max(prev.stepIdx, this.state.stepIdx)
        : this.state.stepIdx;
      // v267：打上本周题库标记。跨周遗留的坐标不能再当"历史最大值"保护 ——
      // 完成页自愈要能把被顶高的位置拉回本周真实进度，而不是被单调闸锁死。
      rec.week = this._weekIdx();
      rec.at = Date.now();
      store[k] = rec;
      const raw = JSON.stringify(store);
      localStorage.setItem(this._POS_KEY, raw);
      if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(this._POS_KEY, raw);
    } catch (e) {}
  },

  _dayStepCount(dayIdx) {
    try { return this._buildSteps(dayIdx).length || 1; } catch (e) { return 1; }
  },

  // v246：今天真正留下痕迹的题数（答过 + 读过）。用来识别「做两三道题
  // 就被判全部做完」——真做完的孩子这里有几十条记录，绝不会误伤。
  _todayDoneCount(dayIdx) {
    let n = 0;
    try {
      const ap = this._myStudentId() + this._weekTag() + '_d' + dayIdx + '_m';
      Object.keys(this.state.answers || {}).forEach(k => { if (k.indexOf(ap) === 0) n++; });
      const rp = this._posAnchor() + '_d' + dayIdx + '_m';
      Object.keys(this._readStore()).forEach(k => { if (k.indexOf(rp) === 0) n++; });
    } catch (e) {}
    return n;
  },

  // 把「停在哪一题 + 答过哪些题 + 读过哪些题」压成小账本送 D1。
  // 3 秒节流：一屏里 _savePos / _saveReadPass 会连着叫好几次。
  _progLastAt: 0,
  _reportProgress(dayIdx, immediate) {
    try {
      if (this.isTeacher() || !this.state.phone) return;
      const day = (dayIdx === undefined || dayIdx === null) ? this.state.currentDay : dayIdx;
      const now = Date.now();
      if (!immediate && now - this._progLastAt < 3000) {
        clearTimeout(this._progTimer);
        const self = this;
        this._progTimer = setTimeout(function () { self._reportProgress(day, true); }, 3100);
        return;
      }
      this._progLastAt = now;
      const sid = this._myStudentId();
      const who = this._myWho();
      const prefix = sid + this._weekTag() + '_d' + day + '_m';
      const answers = [];
      Object.keys(this.state.answers || {}).forEach((k) => {
        if (k.indexOf(prefix) !== 0) return;
        const a = this.state.answers[k];
        const m = k.slice(prefix.length).match(/^(\d+)_q(\d+)$/);
        if (!m) return;
        answers.push([Number(m[1]), Number(m[2]), a && a.correct ? 1 : 0,
          String((a && a.value) || '').slice(0, 40)]);
      });
      const reads = [];
      const rprefix = this._posAnchor() + '_d' + day + '_m';
      Object.keys(this._readStore()).forEach((k) => {
        if (k.indexOf(rprefix) !== 0) return;
        const m = k.slice(rprefix.length).match(/^(\d+)_q(\d+)$/);
        if (m) reads.push([Number(m[1]), Number(m[2])]);
      });
      // v246：完成位（steps.length）绝不写进云端账本 —— 服务端 MAX 只增不减，
      // 一旦写进去，别的设备恢复时会被一步送到「今天的作业做完了」。
      let reportStep = this.state.stepIdx;
      try {
        const nSteps = this._buildSteps(day).length;
        if (nSteps > 0) reportStep = Math.max(0, Math.min(reportStep, nSteps - 1));
      } catch (e) {}
      const self = this;
      Api.reportProgress({
        phone: this.state.phone,
        student_id: sid,
        student_name: who.name,
        student_class: who.klass,
        week_idx: this._weekIdx(),
        day_idx: day,
        step_idx: reportStep,
        answers: answers.slice(0, 200),
        reads: reads.slice(0, 200),
      }).then(function (r) {
        // v255：服务端回包带权威水位；本机有比它靠前的坐标也不能倒退。
        if (!r || !r.ok) return;
        const f = Number(r.floor || r.step_idx || 0);
        if (f > 0) self._progressFloorSave(day, f);
      }).catch(function () {});
    } catch (e) {}
  },

  // ===== v255：进度水位（每天最高到过哪一题）============================
  // 家长 2026-12-08：Gina / York / Harvey 做到几十题后又被送回第 1/6 题。
  // 根因是名单同步换了 student_id、周一又换了周号，云端旧账本被学生端当成
  // 「不是我的」丢掉，本机按答题记录反推时就退回模块第一屏。
  // 水位只认手机号 + 第几天，且同周内只增不减：任何设备、任何 id 都拉不回去。
  // v267：追加周号 —— 每周题库整套更换，上周水位不能套到本周新题上（否则
  // 一进来就被顶到末题 / 完成页）。换周是一份全新的水位，从当天真实进度起。
  _progFloorKey() { return 'amyProgressFloorV1_' + (this.state.phone || '') + '_w' + this._weekIdx(); },
  _progressFloors() {
    try {
      // v267：周号也进缓存键判断 —— 换周后必须重新读本周水位文件，
      // 不能拿上周那张缓存继续顶新题。
      const wk = this._weekIdx();
      if (!this._progFloorsCache || this._progFloorsPhone !== this.state.phone
          || this._progFloorsWeek !== wk) {
        this._progFloorsPhone = this.state.phone;
        this._progFloorsWeek = wk;
        this._progFloorsCache = JSON.parse(localStorage.getItem(this._progFloorKey()) || '{}') || {};
      }
      return this._progFloorsCache;
    } catch (e) { return this._progFloorsCache || {}; }
  },
  _progressFloor(dayIdx) {
    const n = Number(this._progressFloors()[String(dayIdx)] || 0);
    return Number.isFinite(n) && n > 0 ? n : 0;
  },
  _progressFloorSave(dayIdx, n) {
    if (this.isTeacher() || !this.state.phone) return;
    if (!Number.isFinite(n) || n <= 0) return;
    const f = this._progressFloors();
    const k = String(dayIdx);
    if (Number(f[k] || 0) >= n) return;
    f[k] = Math.floor(n);
    try { localStorage.setItem(this._progFloorKey(), JSON.stringify(f)); } catch (e) {}
  },

  // 换手机 / 换浏览器 / 页面被划掉再回来：云端账本与本机取"更靠后"的那份。
  // 只前进不后退：本机更靠后时不写小；云端更靠后时补进本机并停到那一屏。
  _restoringCloud: false,
  async _restoreCloudProgress(quiet) {
    if (this.isTeacher() || !this.state.phone || this._restoringCloud) return false;
    this._restoringCloud = true;
    try {
      const day = this.state.currentDay;
      const week = this._weekIdx();
      const results = await Promise.all([
        Api.fetchProgress(this.state.phone, week, day),
        Api.fetchManualPasses(this.state.phone),
        (typeof Api.fetchProgressFloors === 'function'
          ? Api.fetchProgressFloors(this.state.phone) : Promise.resolve({})),
      ]);
      const rows = results[0] || [];
      const passes = results[1] || [];
      const floors = results[2] || {};
      const steps = this._buildSteps(day);
      let changed = false;
      const sid = this._myStudentId();
      const audioBusy = this._audioBusy();

      rows.forEach((r) => {
        if (Number(r.day_idx) !== day) return;
        // v255：这里查云端时已经按**手机号**过滤，名单同步前后 student_id
        // 会变（实测 York 从 s1792559812193 变成 s1792561610073）。旧记录
        // 不再是「别人的」，必须认领，否则按答题记录反推就送回第 1/6 题。
        if (Array.isArray(r.answers) && r.answers.length
            && typeof Api.adoptProgressAnswers === 'function') {
          if (Api.adoptProgressAnswers(sid, day, r.answers)) changed = true;
        }
        (r.reads || []).forEach((x) => {
          if (!Array.isArray(x) || x.length < 2) return;
          this._markReadPass(day, Number(x[0]), Number(x[1]), 60);
        });
        if (Number(r.floor || r.max_step_idx || 0) > 0)
          this._progressFloorSave(day, Number(r.floor || r.max_step_idx));
        const cs = Number(r.step_idx);
        // v255：越界值不再整条丢弃 —— 夹到这一屏的最后一题。以前 cs 等于
        // 步骤总数时直接不认，孩子就停在按旧 id 反推出的第 1/6 题。
        // v267：服务端这条已按 week 查，是本周账本；但老服务端可能仍回跨周
        // 坐标，若当天本机/云端都没留下痕迹就别把它顶上去（正是"一进来就
        // 答完 / 卡在没做过的末题"）。有痕迹时照旧只前进不后退。
        const hasTrace = this._todayDoneCount(day) > 0
          || (Array.isArray(r.answers) && r.answers.length > 0)
          || (Array.isArray(r.reads) && r.reads.length > 0);
        if (!audioBusy && Number.isFinite(cs) && cs > 0 && hasTrace) {
          const target = Math.min(cs, Math.max(0, steps.length - 1));
          if (target > this.state.stepIdx) {
            this.state.stepIdx = target;
            changed = true;
          }
        }
      });

      // 服务端按手机号 + 本周算出的最高水位：本机再怎么反推也不许低于它。
      // v267：fetchProgressFloors 已带 week_idx，服务端按周返回；老服务端
      // 没认 week 时可能仍回上周高水位，用"当天有没有痕迹"兜底，绝不空手
      // 把孩子顶到最后一题 / 完成页。
      const dayFloor = Number(floors[String(day)] || 0);
      if (!audioBusy && Number.isFinite(dayFloor) && dayFloor > 0
          && this._todayDoneCount(day) > 0) {
        this._progressFloorSave(day, dayFloor);
        const target = Math.min(dayFloor, Math.max(0, steps.length - 1));
        if (target > this.state.stepIdx) {
          this.state.stepIdx = target;
          changed = true;
        }
      }

      // 老师判过：同时补答案 + 补已读 + 把位置推过那一题。
      passes.forEach((p) => {
        if (Number(p.week_idx) !== week || Number(p.day_idx) !== day) return;
        const mi = Number(p.module_idx), qi = Number(p.q_idx);
        if (Number.isFinite(mi) && mi >= 0 && Number.isFinite(qi) && qi >= 0) {
          this._markReadPass(day, mi, qi, Number(p.score) || 60);
          if (typeof Api.adoptProgressAnswers === 'function'
              && Api.adoptProgressAnswers(sid, day, [[mi, qi, 1, 'teacher']])) changed = true;
          let target = -1;
          steps.forEach((s, i) => {
            if (target < 0 && s.mi === mi && s.qi === qi) target = i + 1;
          });
          if (!audioBusy && target > 0 && target < steps.length && target > this.state.stepIdx) { this.state.stepIdx = target; changed = true; }
        }
        const ps = Number(p.step_idx);
        if (!audioBusy && Number.isFinite(ps) && ps > this.state.stepIdx && ps < steps.length) {
          this.state.stepIdx = ps;
          changed = true;
        }
      });

      // v246 自愈：本机若已被脏「完成位」污染（正停在完成页，但按答题记录
      // 其实没做完），按记录把位置拉回来并强制改写本机账本。换手机、
      // 切回前台、刷新三条路都能自己修好，不必清缓存。
      if (!this.isTeacher() && this.state.stepIdx >= steps.length
          && this._todayDoneCount(day) <= 3) {
        const real = this._resumeStepIdx(day);
        if (real < steps.length) {
          this.state.stepIdx = real;
          this._forcePos(day);
          changed = true;
        }
      }

      if (changed) {
        if (!audioBusy) this._savePos(day);
        // 位置变了，当前屏也要跟着变；正在录音或正在朗读时绝不打断孩子。
        const busy = audioBusy || (typeof Recorder !== 'undefined' && Recorder && typeof Recorder.recording === 'function' && Recorder.recording());
        if (!quiet && !busy && !this._holdKey && !this._holdReadActive && this.state.currentTab === 'today') {
          this.renderContent();
        }
      }
      return changed;
    } catch (e) {
      console.warn('restore cloud progress failed:', e);
      return false;
    } finally {
      this._restoringCloud = false;
    }
  },

  // ===== 打卡记录同步（v120）===============================================
  //
  // 家长 2026-10-14 报的：「孩子端显示的打卡记录都是未打卡，完成时间、正确率、
  // 错题数都没同步过来。」根因是打卡记录**从来没上过后端** —— CloudSync.up()
  // 的 payload 只带 students / classes / 墓碑，answers 和 checkins 只写在各自
  // 手机的 localStorage 里。孩子用自己的手机做完，家长在另一台设备上看到的
  // 自然是一片空白。
  //
  // 现在打卡会报到 D1（Api.reportCheckin），这里负责把后台那份拉回来合并。

  // 上报打卡时带上"我是谁"。孩子端常常没有同步到自己的档案（state.students
  // 里找不到自己），所以从登录时记下的 state 上再兜一层。
  _myWho() {
    const me = this.state.students.find(s => s.phone === this.state.phone);
    return {
      name: (me && me.name) || this.state.userName || '',
      phone: this.state.phone || '',
      klass: (me && me.class) || this.state.className || '',
    };
  },

  // 把后台的打卡行合并进 state.checkins。
  //
  // 冲突时取"更完整"的一份，而不是无脑用云端覆盖：
  //   ・done 只增不减（一台设备本地被清过，不该把已打卡抹回未打卡）
  //   ・answered 多的那一份正确率更可信
  // 这样孩子刚答完、上报还在路上时，本机那份照样显示得对。
  // 把后台行的 student_id 对齐到名单里的编号（v123）。
  //
  // 为什么要这一步：上报用的是"孩子设备当时认到的自己"。而 `registerStudent`
  // 在**名单同步下来之前**登录过的话，会给同一个手机号现造一个 `s<时间戳>` 的
  // 新编号（见 registerStudent 里的 `id: 's' + Date.now()`），之后就一直是它。
  // 老师端渲染是**按名单里的编号**取 key 的（`state.checkins[s.id + tag + '_dN']`），
  // 于是这类设备报上来的行老师一条也看不到 —— 明明传了，还是"未打卡"。
  //
  // 2026-10-14 实测踩到：后台出现 `s1791934007056`（名单里没有）与
  // `s1791931729388`（名单里的）两行同名同班的 张子皓-Harvey。
  //
  // 规则：名单里有这个编号 → 原样；没有 → 按「姓名 + 班级」认领到名单里的那个
  // 学生；认不出来（没名字 / 命中不唯一）→ 原样返回（**宁可不显示，也不张冠李戴**）。
  // v189（家长 2026-11-08「Gary 的格子全是叉」）：认领规则补三条硬伤。
  //   ① 先按**手机号**认：孩子换设备/换浏览器就换一个 s<时间戳> 编号，手机号
  //      却从来没变过，这是唯一稳定的身份（后台行里带着 student_phone）。
  //   ② 姓名比较改成大小写、空格不敏感：后台真实存在 `黄耀-york` 和名单里的
  //      `黄耀-York` 两行，逐字比较认不出来，那条行就永远显示不出来。
  //   ③ 姓名允许"半截"匹配（`Gary` ↔ `张梓杨-Gary`），但只在**唯一命中**时
  //      才认 —— 名单里几十个小舟-Zoe，模糊匹配绝不硬凑。
  _rosterIdFor(sid, name, klass, phone) {
    const list = this.state.students || [];
    if (!sid) return sid;
    if (list.some(s => s.id === sid)) return sid;
    const digits = v => String(v || '').replace(/[^0-9]/g, '');
    const norm = v => String(v || '').toLowerCase().replace(/\s+/g, '');
    const alias = (rec, via) => {
      console.warn('checkin id ' + sid + ' not in roster; aliased to '
        + rec.id + ' (' + rec.name + ') via ' + via);
      return rec.id;
    };
    // ① 手机号
    const ph = digits(phone);
    if (ph.length >= 6) {
      const byPhone = list.filter(s => digits(s.phone) === ph || digits(s.parentPhone) === ph);
      if (byPhone.length === 1) return alias(byPhone[0], 'phone');
    }
    const nm = norm(name);
    if (!nm) return sid;
    // ② 姓名（大小写/空格不敏感）—— 但**同名不同班绝不串**：
    // 后台行带着班级，班级对不上就不认，宁可这条不显示（老规矩）。
    let hit = list.filter(s => norm(s.name) === nm && (!klass || s.class === klass));
    if (hit.length === 1) return alias(hit[0], 'name');
    // ③ 半截姓名（Gary / 张梓杨），只在唯一命中时才算
    if (!hit.length) {
      const parts = n => {
        const out = [];
        [norm(n)].concat(String(n || '').split(/[-–—_/\s]+/).map(norm)).forEach(x => {
          if (x && x.length >= 2 && out.indexOf(x) < 0) out.push(x);
        });
        return out;
      };
      const mine = parts(name);
      const cand = list.filter(s => parts(s.name).some(a => mine.indexOf(a) >= 0)
        && (!klass || s.class === klass));
      if (cand.length === 1) return alias(cand[0], 'partial-name');
    }
    return sid;
  },

  _mergeCloudCheckins(rows) {
    if (!Array.isArray(rows)) return 0;
    if (!this.state.cloudCheckins) this.state.cloudCheckins = {};
    let n = 0;
    rows.forEach(r => {
      if (!r || !r.student_id || r.day_idx === undefined || r.day_idx === null) return;
      const sid = this._rosterIdFor(r.student_id, r.student_name, r.student_class, r.student_phone);
      // v189：认领不上的行（后台的编号和名单对不上）单独记一笔 —— 这种行
      // 就是"孩子明明打卡了，老师那边还是叉"的真凶。上面那句提示会点名。
      if (!(this.state.students || []).some(s => s.id === sid)) {
        if (!this._ckOrphan) this._ckOrphan = {};
        this._ckOrphan[sid] = { name: r.student_name || sid, klass: r.student_class || '' };
      } else if (this._ckOrphan && this._ckOrphan[sid]) {
        delete this._ckOrphan[sid];
      }
      // v189：key 用**这一行自己的周号**（后台返回 week_idx），不再用"本机当前
      // 被切到的那一周"。老师翻到下周的题库预览时 HOMEWORK_WEEK_IDX 会变，
      // 那会儿拉回来的行会被盖成本周的钥匙，数据就串位了。
      const w = (typeof r.week_idx === 'number' && isFinite(r.week_idx))
        ? r.week_idx : this._weekIdx();
      const k = sid + (w > 0 ? '_w' + w : '') + '_d' + r.day_idx;
      const rec = {
        id: 'cloud_' + k,
        studentId: sid,
        // v263：留下后台原行身份。换手机会换 s<时间戳> 编号，游戏页 / 老师端
        // 要靠“手机号 + 姓名”把这些编号认成同一个孩子，否则明明打过卡还是
        // 显示“没打卡 / 只给 30 秒试玩”。
        studentName: r.student_name || '',
        studentClass: r.student_class || '',
        studentPhone: r.student_phone || '',
        dayIdx: r.day_idx,
        done: !!r.done,
        completed: r.completed || (r.done ? 'full' : 'partial'),
        answered: r.answered || 0,
        total: r.total || 0,
        correctRate: r.correct_rate || 0,
        wrongCount: r.wrong_count || 0,
        time: r.finish_time || '',
        at: r.updated_at || '',
        fromCloud: true,
      };
      // v189：同一个孩子可能在后台留下好几个编号的行（每台设备各自造过一个
      // s<时间戳>），认领之后全落到同一个 key 上。以前是无条件覆盖 —— 后到的
      // 那条半截记录（只答了 1 题）会把整天的 ✓ 盖成 ◐，看起来像"又没打卡"。
      // 现在取"更完整"的那份：已打卡 > 答得多 > 更新得晚。
      let changed = false;
      if (this._ckRecBetter(rec, this.state.cloudCheckins[k])) {
        this.state.cloudCheckins[k] = rec;
        changed = true;
      }
      // 本机那份照旧按"更完整者胜"合并，学生自己的进度不受影响。
      if (this._ckRecBetter(rec, this.state.checkins[k])) {
        this.state.checkins[k] = rec;
        changed = true;
      }
      if (changed) n++;
    });
    return n;
  },

  // a 比 b 更完整吗？（b 不存在 → true）
  //   已打卡 > 只答了一部分；都答完时答得多的那份可信；再平就看谁更新。
  _ckRecBetter(a, b) {
    if (!a) return false;
    if (!b) return true;
    if (!!a.done !== !!b.done) return !!a.done;
    if ((a.answered || 0) !== (b.answered || 0)) return (a.answered || 0) > (b.answered || 0);
    return String(a.at || '') > String(b.at || '');
  },

  // 历史补录（v120 建；v121 扩到"本机所有周"+ 切回前台也补）。
  //
  // 在这版之前，打卡记录只写在本机，后台一条都没有。孩子的手机只要**打开一次
  // App**，这里就把本机这份全推上去 —— 不要求孩子做任何操作，也不需要家长
  // 去挨个"下拉刷新"。
  //
  // v121 两点加强（家长 2026-10-14 报"我还是看不到"之后）：
  //   1. 不再只推**本周**，而是推本机**所有周**的记录。孩子上一次作业可能是
  //      上一周做的，只推本周等于历史永远补不上（key 里的 _wN 就是周序号，
  //      由 _checkinKeySlot 拆出来，配 rec.weekIdx 一起报）。
  //   2. 除了进 App 时，**每次回到前台**（visibilitychange / focus / pageshow）
  //      再补一次（60 秒节流）—— 孩子做完作业切出去又切回来的场景很常见，
  //      那一次上报可能正好断网丢了。
  // v122 补第三点，也是**真正的病根**（前两点都只是通道）：
  //   家长 2026-10-14 晚又说"重新登录了还是没反应"。查下来是 Api._answerPrefix
  //   漏了周标记 —— 第 2 周（10-05 周一）起 saveCheckin 一次都没写成功过，
  //   本机 checkins 是空的，**没有东西可报**。所以打开 App 时先让 Api 拿本机
  //   答案重算一遍打卡（纯本地、幂等），再往下统一上报。
  _backfillCheckins() {
    if (this.isTeacher() || !this.state.phone) return 0;
    const sid = this._myStudentId();
    const who = this._myWho();
    // v149：先把上次没发出去的补发一轮（持久队列）。
    try { Api.flushCheckinQueue(); } catch (e) {}
    // 先把答案汇总成打卡（补回第 2 周起一直没写下来的那几天）。
    if (typeof Api.repairCheckins === 'function') {
      try { Api.repairCheckins(sid, this._dayTotals(), who); }
      catch (e) { console.warn('repairCheckins failed:', e); }
    }
    if (this._backfilled) return 0;
    this._backfilled = true;
    let n = 0;
    Object.keys(this.state.checkins || {}).forEach(k => {
      const slot = this._checkinKeySlot(k, sid);
      const rec = this.state.checkins[k];
      if (!slot || !rec) return;
      Api.reportCheckin(Object.assign({}, rec, {
        studentId: sid, dayIdx: slot.dayIdx, weekIdx: slot.weekIdx,
      }), who);
      n++;
    });
    if (n) console.log('backfilled ' + n + ' check-ins');
    return n;
  },

  // 本周每天的题数，下标 = 第几天。给 Api.repairCheckins 算 total 用。
  _dayTotals() {
    const out = [];
    for (let i = 0; i < HOMEWORK_DATA.length; i++) out.push(this._countDayQuestions(i));
    return out;
  },

  // 从本机打卡 key 里拆出（第几周, 第几天）。key 的形状由 Api.checkinKey /
  // App._weekTag 决定，只有两种：
  //   <sid>_d<day>           第 1 周（_weekTag() 对 0 不写 _w）
  //   <sid>_w<week>_d<day>   第 2 周起
  // 不是自己的 key、或者形状不认识 → null（**宁可不报，也不报一条错数据**）。
  _checkinKeySlot(key, sid) {
    const k = String(key || '');
    const pre = String(sid || '');
    if (!pre || k.indexOf(pre) !== 0) return null;
    const rest = k.slice(pre.length);
    let m = /^_w(\d+)_d(\d+)$/.exec(rest);
    let weekIdx = 0, dayIdx = -1;
    if (m) { weekIdx = parseInt(m[1], 10); dayIdx = parseInt(m[2], 10); }
    else {
      m = /^_d(\d+)$/.exec(rest);
      if (!m) return null;
      dayIdx = parseInt(m[1], 10);
    }
    if (!isFinite(weekIdx) || !isFinite(dayIdx) || dayIdx < 0) return null;
    return { weekIdx: weekIdx, dayIdx: dayIdx };
  },

  // 回到前台就再补一次上报（只绑一次）。60 秒节流，避免孩子在 App 里切来
  // 切去时反复打后台 —— 服务端那边是 UPSERT，重复报也不会写坏数据。
  _bindCheckinUpload() {
    if (this._checkinKeeperBound) return;
    this._checkinKeeperBound = true;
    let last = 0;
    const again = () => {
      try {
        // v152：页面切到后台 / 即将被关掉时，**也要**把没发出去的打卡 beacon 出去。
        // 荣耀 70 自带浏览器会把后台页面的 fetch 直接掐掉（keepalive 也不认），
        // 孩子答完就锁屏，那次上报就死在路上，只能等下次打开 App 补 ——
        // 老师当晚看到的就是"没打卡"，正是家长说的误判。
        if (document.visibilityState === 'hidden') {
          Api.flushCheckinQueue({ beacon: true });
          return;
        }
        if (Date.now() - last < 60000) return;
        last = Date.now();
        this._backfilled = false;
        this._backfillCheckins();
      } catch (e) { /* 补报失败绝不能影响孩子用 App */ }
    };
    document.addEventListener('visibilitychange', again);
    window.addEventListener('focus', again);
    window.addEventListener('pageshow', again);
    // pagehide 是页面真正离场前最后一次机会（iOS / 安卓自带浏览器都认）。
    // 只 beacon，不 fetch —— 这时候起 fetch 基本必死。
    window.addEventListener('pagehide', () => {
      try { Api.flushCheckinQueue({ beacon: true }); } catch (e) {}
    });
    // 回到前台：队列为空时是空转（立刻返回），有货就当场补发，不用等 60 秒。
    document.addEventListener('visibilitychange', () => {
      try {
        if (document.visibilityState === 'visible') Api.flushCheckinQueue();
      } catch (e) {}
    });
    // v149：上报失败的打卡进的是 localStorage 持久队列（Api._queueCheckin），
    // 这里负责把它发出去 —— 页面可见时每 60 秒重发一轮；网络恢复立即重发。
    // 服务器确认 ok 才出队，所以弱网/锁屏杀死的上报最迟几分钟后也会补上，
    // 不再依赖"孩子哪天再打开 App"。
    setInterval(() => {
      try {
        if (document.visibilityState !== 'visible') return;
        Api.flushCheckinQueue();
      } catch (e) {}
    }, 60000);
    window.addEventListener('online', () => {
      try { Api.flushCheckinQueue(); } catch (e) {}
    });
    // v179：出分卡死的最后一道保险（见 _stallGuardStart 的注释）。
    try { this._stallGuardStart(); } catch (e) {}
    // v254：全局门禁自愈巡检（已达标却灰着的下一题，自己补亮并上报）。
    try { this._gateWatchdogStart(); } catch (e) {}
  },

  // 进「孩子打卡 / 完成率对比」之前拉一次后台。失败保持本机数据不动 ——
  // 一断网就把全班显示成"未打卡"是最坏的降级方式。
  //
  // 老师端要跨班看，所以逐个班拉一遍再合并（班级数量个位数，够用）。
  //
  // 返回**这次真的并进来了几条**（v130）。switchTab 靠它决定要不要补渲染：
  // 一条都没变就别白刷一遍，否则屏幕上会闪一下 —— 那比慢更让人难受。
  _pullCloudCheckins(scope) {
    // v251：同一时间各处（启动预热 / 进 tab / 游戏页 / 定时器）都在拉同一份
    // 打卡，并发请求既慢又互相踩。合并成一次，后来的人直接等这一趟结果。
    const key = scope === 'me' ? 'me' : 'class';
    if (!this._ckPulling) this._ckPulling = {};
    if (this._ckPulling[key]) return this._ckPulling[key];
    const self = this;
    const p = this._doPullCloudCheckins(scope);
    this._ckPulling[key] = p;
    try {
      p.then(function () { delete self._ckPulling[key]; },
             function () { delete self._ckPulling[key]; });
    } catch (e) { delete this._ckPulling[key]; }
    return p;
  },

  async _doPullCloudCheckins(scope) {
    const who = this._myWho();
    let n = 0, ok = false;
    if (this.isTeacher()) {
      const list = (this.state.classes || []).filter(Boolean);
      if (!list.length && this.state.className) list.push(this.state.className);
      // v268：多班并行拉，不再一个班等完才拉下一个（合并只增不减，顺序无关）。
      const lists = await Promise.all(list.map(function (klass) {
        return Api.fetchCheckins({ klass: klass });
      }));
      lists.forEach(function (rows) {
        // null = 这次没读到（后台/网络问题），不能当"没打卡"用
        if (Array.isArray(rows)) { ok = true; n += self._mergeCloudCheckins(rows); }
      });
    } else {
      // v190：班级名还没同步下来时（孩子刚注册、老师还没分配），klass 是空串。
      // 拿空串去查后台只会拿到 400，一个孩子都不显示 —— 那台手机上看到的就是
      // "全班都没打卡"。空班级时退回"只拉自己那一份"，至少自己的记录是准的。
      const klass = who.klass || this.state.className || '';
      if (scope === 'class' && klass) {
        const rows = await Api.fetchCheckins({ klass: klass });
        if (Array.isArray(rows)) { ok = true; n += this._mergeCloudCheckins(rows); }
      } else {
        const own = await Api.fetchCheckins({ studentId: this._myStudentId() });
        if (Array.isArray(own)) { ok = true; n += this._mergeCloudCheckins(own); }
      }
    }
    // v189：记下"这份数据是什么时候从后台拿到的"。页面顶上那句
    // 「上次同步 HH:MM」就是它 —— 家长要的"什么时候登录都和当下的数据对上"，
    // 先得让人看得见这份数据是几点的。
    // seq 只在**内容真的变了**时才 +1（不是每拉一次就 +1）：它表示"屏幕上是
    // 第几版数据"，拉到的最新一版和屏幕上的不是同一版，就必须重画。
    if (ok) this._ckPullAt = Date.now();
    if (n > 0) this._ckPullSeq = (this._ckPullSeq || 0) + 1;
    return n;
  },

  _getPos(dayIdx) {
    if (this.isTeacher() || !this.state.phone) return null;
    if (dayIdx === undefined || dayIdx === null) return null;
    const store = this._posStore();
    const suffix = '_d' + dayIdx;
    // v241：先取稳定键，再扫描所有"本学生 + 同一天"的旧键（含换周/名单
    // 同步前的历史形式），取 stepIdx 最大者 —— 任何一次 key 变化都不会
    // 让进度倒退。这是防"退回第 2/6 题"的核心保险。
    let best = null;
    Object.keys(store).forEach((k) => {
      if (k.slice(-suffix.length) !== suffix) return;        // 只要这一天
      if (!this._posOwns(k.slice(0, -suffix.length))) return; // 只要本学生
      const rec = store[k];
      if (!rec || typeof rec !== 'object') return;
      if (typeof rec.stepIdx !== 'number' || !isFinite(rec.stepIdx) || rec.stepIdx < 0) return;
      // v267：跨周遗留的坐标跳过。每周题库整套更换，上周第 29 题的位置
      // 套到本周新题上就是把孩子顶到最后一题 / 完成页的元凶。本周 rec 带
      // week 标记且不等于当前周的一律不认；没标记的老数据照旧可信。
      if (this._posIsStale(rec)) return;
      // v246：完成位记录只在「当天真的打过卡」时才认。v244 曾把做完的位置
      // 写进云端又同步回本机，做完两三题的孩子一刷新就被判全部做完；
      // 这类脏记录一律跳过，让 _resumeStepIdx 从答题记录重新推导。
      if (rec.stepIdx === this._dayStepCount(dayIdx)) {
        let ck = null;
        try {
          ck = (Api && typeof Api.checkinKey === 'function' && this.state.checkins)
            ? this.state.checkins[Api.checkinKey(this._myStudentId(), dayIdx)] : null;
        } catch (e) {}
        if (!ck) return;
      }
      // 位置靠后的优先；同位置取时间戳更新的（词汇内部坐标更完整）
      if (!best || rec.stepIdx > best.stepIdx
          || (rec.stepIdx === best.stepIdx && (rec.at || 0) > (best.at || 0))) best = rec;
    });
    return best;
  },

  // 写当前坐标。步骤下标 + 词汇闯关的内部坐标（词序/阶段/分数/昨日复习）。
  // v241 单调保险：任何时刻都不允许把已记住的 stepIdx 写小 ——
  // 学生从别处切回来、旧计时器回调、名单同步那一瞬，state.stepIdx 可能
  // 短暂是旧值；若照写就会把 32 覆盖回 2，这正是家长报的回退现象。
  _savePos(dayIdx) {
    if (this.isTeacher() || !this.state.phone) return;
    if (dayIdx === undefined || dayIdx === null) return;
    const store = this._posStore();
    const k = this._posKey(dayIdx);
    const rec = (store[k] && typeof store[k] === 'object') ? store[k] : {};
    // 取历史最大值（含旧键形式），禁止回写更小的位置
    const prev = this._getPos(dayIdx);
    // v267：跨周的旧坐标不是"历史最大值"，是别的题的位置，绝不能拿来顶
    // 本周；本周坐标自己单调即可。同周（含名单同步换 id / 换设备）照旧保护。
    if (prev && typeof prev.stepIdx === 'number' && !this._posIsStale(prev)) {
      rec.stepIdx = Math.max(prev.stepIdx, this.state.stepIdx);
    } else {
      rec.stepIdx = this.state.stepIdx;
    }
    rec.week = this._weekIdx();
    // v255：位置只要落盘，水位跟着涨；以后任何一次重推都拉不回前面。
    this._progressFloorSave(dayIdx, rec.stepIdx);
    rec.vocab = {
      mi: this.state.vocabMi,
      wordIdx: this.state.vocabWordIdx,
      stage: this.state.vocabStage,
      score: this.state.vocabScore,
      reviewDone: !!this.state.vocabReviewDone,
      // v136：这个词学完了没有 —— 断点续做时靠它判断底部按钮该不该亮
      doneIdx: this.state.vocabDoneIdx,
    };
    rec.at = Date.now();
    store[k] = rec;
    var raw = JSON.stringify(store);
    try { localStorage.setItem(this._POS_KEY, raw); } catch (e) {}
    try { if (typeof sessionStorage !== 'undefined') sessionStorage.setItem(this._POS_KEY, raw); } catch (e) {}
    // v244：把"停在哪一题"也写到 D1。换手机 / 换浏览器时本机什么都没有，
    // 只能靠这一份；服务端同样只增不减，旧设备不会把进度写回去。
    try { this._reportProgress(dayIdx); } catch (e) {}
  },

  // 学生断点续做：登录 / 刷新 / 更新后不从第一题重来，直接停在"上次退出
  // 去时停的那一屏"。
  //
  // 位置有两个来源，取更靠后的那个：
  //  1) 本机连续记录（_savePos）：每次位置变化都写，所以"答到一半"的地方
  //     也在里面 —— 正在跟读的那句、词汇闯关里的第 N 个词第 M 个阶段。
  //  2) 答题记录反推（_resumeStepIdxFromAnswers）：兜底，只认"这题答过没有"，
  //     清了缓存 / 换了设备时用它。
  // 最后再从停下的那一步往前走一格：这一步其实已经做完（题答过、词汇学完、
  // 作文填全、朗读读完）就自动落位到下一屏 —— 位置跟着完成度走，不需要孩子
  // 额外点一次「下一题」。
  // 老师端始终 0（老师是预览，不做题）。
  _resumeStepIdx(dayIdx) {
    const steps = this._buildSteps(dayIdx);
    if (!steps.length) return 0;
    const fromAnswers = this._resumeStepIdxFromAnswers(dayIdx, steps);
    const saved = this._getPos(dayIdx);
    if (!saved) return fromAnswers;
    let s = Math.floor(saved.stepIdx);
    if (!isFinite(s) || s < 0) s = 0;
    if (s > steps.length) s = steps.length;   // 越界仍夹到完成页（旧保险）
    // v246：恰好停在完成位时由答题记录重新推导，不信任被写进去的坐标。
    // 真做完的学生 fromAnswers 本来就等于 steps.length，完成页照常显示。
    else if (s >= steps.length) s = fromAnswers;
    if (s < fromAnswers) s = fromAnswers;
    while (s < steps.length && this._stepIsDone(steps[s], dayIdx)) s++;
    // v255：最后一道闸 —— 本地按答题记录反推（换 id / 换周容易推低）也算出的
    // 坐标，绝不能低于手机号水位；越界时夹到最后一题，不送回第一题。
    const f = this._progressFloor(dayIdx);
    if (f > s) s = Math.min(f, Math.max(0, steps.length - 1));
    // v265：再加一道闸 —— 张梓苏"做了好多题又回到第一题"：名单同步换 id /
    // 换设备后 answers 认不出来，fromAnswers 推成第一题，_todayDoneCount 也假性
    // 归零触发完成页自愈，把几十题的进度写回第 1 题。区分"真没做过"和"记录
    // 丢了"靠水位：水位只增不减、按手机号锚定，f>3 说明确实做过很多，这时
    // 本机存过的坐标(saved.stepIdx)同样是硬证据，取更靠后的、绝不后退。
    // 水位低（真没做过的脏完成位）则保持原样，交给 v246 自愈按记录拉回。
    if (saved && f > 3) {
      const savedStep = Math.floor(saved.stepIdx);
      // v267：越界脏坐标（stepIdx=9999）不是"做过几十题"的证据，不能拿它
      // 把已经夹到完成页的位置又拽回最后一题；只有合法范围内的深位置才兜底。
      if (isFinite(savedStep) && savedStep >= 0 && savedStep <= steps.length
          && savedStep > s) {
        s = Math.min(savedStep, Math.max(0, steps.length - 1));
      }
    }
    return s;
  },

  // 这一步是不是已经做完了（只认有持久化记录的那几种题型）。
  _stepIsDone(step, dayIdx) {
    const day = HOMEWORK_DATA[dayIdx];
    if (!step || !day || !day.modules) return false;
    const sid = this._myStudentId();
    if (step.kind === 'question' || step.kind === 'speaking') {
      return !!this.state.answers[Api.answerKey(sid, dayIdx, step.mi, step.qi)];
    }
    if (step.kind === 'vocab') return !!this._getLearnedWords(dayIdx);
    const m = day.modules[step.mi];
    if (!m) return false;
    if (step.kind === 'writing') return this._writingAllBlanksRight(m, step.mi, dayIdx);
    if (step.kind === 'writingread') return this._writingAllRead(m, step.mi);
    // sentence / translate / passage 没有独立记录，一律算没做完
    return false;
  },

  // 这道题是不是已经**做对**了（只认 correct === true，答错不算）。
  // 填空题（没有选项、没有跟读入口）从下一题退回来时靠它判断还要不要锁住
  // 底部"下一题"——已经写对了就不该再锁，否则按钮永远是灰的，孩子点不动。
  _questionSolved(mi, qi, dayIdx) {
    const rec = this.state.answers[Api.answerKey(this._myStudentId(), dayIdx, mi, qi)];
    return !!(rec && rec.correct);
  },

  // 只靠答题记录反推的版本（见上面 _resumeStepIdx 的说明）。依据是本地记录
  // 的答题（answers）+ 单词闯关完成标记（learnedWords），都在手机本地，
  // 重新登录不会丢。
  //  - 做完的模块：整块跳过（含它前面的听读句子步骤）
  //  - 做到一半的模块：停在第一个没做的题
  //  - 完全没碰过的模块：从该模块第一屏开始（保留听读/翻译引导）
  //  - 全部做完：停在"今天的作业做完了"完成页
  _resumeStepIdxFromAnswers(dayIdx, steps) {
    steps = steps || this._buildSteps(dayIdx);
    if (!steps.length) return 0;
    const day = HOMEWORK_DATA[dayIdx];
    if (!day || !day.modules) return 0;
    const sid = this._myStudentId();
    const answered = (mi, q) =>
      !!this.state.answers[Api.answerKey(sid, dayIdx, mi, q)];

    let firstUn = -1;          // 第一个没做完的"可答题"步骤下标
    const touched = {};         // moduleIdx -> 该模块是否做过至少一题
    for (let i = 0; i < steps.length && firstUn < 0; i++) {
      const s = steps[i];
      if (s.kind === 'question' || s.kind === 'speaking') {
        if (answered(s.mi, s.qi)) { touched[s.mi] = true; continue; }
        firstUn = i;
      } else if (s.kind === 'clozegroup') {
        // 完形填空一组（同句多个空）：整组都答过才算做过。
        const grp = s.qis || [s.qi];
        if (grp.every(qi => answered(s.mi, qi))) { touched[s.mi] = true; continue; }
        firstUn = i;
      } else if (s.kind === 'writing') {
        const blanks = (day.modules[s.mi] || {}).blanks || [];
        let miss = -1;
        for (let bi = 0; bi < blanks.length; bi++) {
          if (answered(s.mi, bi)) { touched[s.mi] = true; }
          else if (miss < 0) miss = bi;
        }
        if (miss >= 0) firstUn = i;
      } else if (s.kind === 'writingread') {
        // 作文的空填完了但全文还没读完 → 回到朗读这一屏（朗读的记录在
        // 本机，刷新/重登录都还在，不会让孩子重读已经读过的句子）
        const wm = day.modules[s.mi] || {};
        if (this._writingAllRead(wm, s.mi)) { touched[s.mi] = true; continue; }
        firstUn = i;
      } else if (s.kind === 'vocab') {
        if (this._getLearnedWords(dayIdx)) { touched[s.mi] = true; continue; }
        firstUn = i;
      }
      // sentence / translate / passage 步骤没有独立答题记录：它们排在
      // 所属模块的题目之前，跟随后面的题目状态一起被跳过或重做。
    }
    if (firstUn < 0) {
      // 正课全做完了 → 停在**错题巩固的第一屏**（错题重练 / 错词跟读）。
      // v120 之前这里直接返回完成页，于是孩子一退出再进来，答错的题和读错的
      // 词就再也见不到了 —— 家长要的"把错题再返回练一下"必须能回得来。
      for (let i = 0; i < steps.length; i++) {
        if (steps[i].kind === 'retry' || steps[i].kind === 'review') return i;
      }
      return steps.length;
    }

    const target = steps[firstUn];
    if (!touched[target.mi]) {
      // 模块还没动过：回到该模块的第一屏（听读句子等引导），孩子
      // 不会一头撞进没有上下文的题目里。
      for (let i = 0; i < firstUn; i++) {
        if (steps[i].mi === target.mi) return i;
      }
    }
    return firstUn;
  },

  // Single funnel for every answered question. Fire-and-forget: the DOM
  // feedback the caller renders is what the child sees, not this.
  _recordAnswer(dayIdx, moduleIdx, qIdx, value, correct) {
    if (this.isTeacher() || !this.state.phone) return;
    const sid = this._myStudentId();
    const who = this._myWho();
    // v243：同步更新内存里的 answers —— 以前只写 IndexedDB，本次会话内
    // _questionSolved() 读的还是旧快照，跟读通过后面板一重绘，选择题的
    // 渲染锁（solvedChoice 要 questionSolved && readPassed）又把「下一题」
    // 灰回去。落库 + 内存一起更新，按钮和状态门才始终一致。
    if (!this.state.answers) this.state.answers = {};
    this.state.answers[Api.answerKey(sid, dayIdx, moduleIdx, qIdx)] = {
      correct: !!correct, value: value, at: new Date().toISOString(),
    };
    Api.saveAnswer(sid, dayIdx, moduleIdx, qIdx, value, correct)
      .then(res => res.recorded
        ? Api.saveCheckin(sid, dayIdx, this._countDayQuestions(dayIdx), who)
        : null)
      .catch(e => console.warn('Record answer failed:', e));

    // Wrong answers also get pushed to the D1 archive so the teacher's
    // "错题本 / 错题卷打印" actually has data to work with — without this
    // the teacher only ever sees rows they locally tap on their own device.
    // Same fire-and-forget rule: a failed report must not punish the kid.
    if (!correct) {
      const payload = this._buildWrongQuestionPayload(dayIdx, moduleIdx, qIdx, value);
      if (payload) {
        const me = this.state.students.find(s => s.phone === this.state.phone);
        const sName = me ? me.name : (this.state.name || '');
        Api.reportWrongQuestion(sid, sName, this.state.phone, payload)
          .catch(e => console.warn('Report wrong-question failed:', e));
      }
    }

    // 孩子答完一道题后不再自动翻页——之前的 _scheduleAdvance(1300) 会
    // 让 stage-next-btn 自己跳题，跟读模块的"≥60 才能进下一题"挡不住它，
    // 上一题跟读一过它就替孩子翻了。改为：各题型自己 unlock stage-next-btn
    // （选项题跟读通过 / 填空题答对 / sentence 跟读通过），孩子在屏幕
    // 底部自己点"下一题"。答错时清掉任何遗留的计时器，避免前一个题
    // 的 1300ms 计时器偷偷替这一题翻页。
    clearTimeout(this._advanceTimer);
  },

  // Pull the question text + correct answer out of HOMEWORK_DATA for the
  // D1 archive. Returns null if the lookup fails (unknown shape) — the
  // caller skips the report in that case so we don't write garbage rows.
  _buildWrongQuestionPayload(dayIdx, moduleIdx, qIdx, studentValue) {
    const day = HOMEWORK_DATA[dayIdx];
    if (!day) return null;
    const m = (day.modules || [])[moduleIdx];
    if (!m) return null;
    let question = '', correctAnswer = '';
    let explanation_cn = m.explanation_cn || '';
    let explanation_en = m.explanation_en || '';
    if (Array.isArray(m.questions) && m.questions[qIdx]) {
      const q = m.questions[qIdx];
      question = q.question || q.sentence || q.text || q.id || '';
      if (Array.isArray(q.options)) {
        const idx = (typeof q.answer === 'number') ? q.answer : -1;
        correctAnswer = idx >= 0 ? (q.options[idx] || '') : '';
      } else {
        correctAnswer = (q.answer != null) ? String(q.answer) : '';
      }
      if (q.explanation_cn) explanation_cn = q.explanation_cn;
      if (q.explanation_en) explanation_en = q.explanation_en;
    } else if (Array.isArray(m.blanks) && m.blanks[qIdx]) {
      const b = m.blanks[qIdx];
      question = (day.day_cn || '') + ' · ' + (m.name_cn || '写作') + ' · 填空' + b.id;
      correctAnswer = b.answer || '';
    } else {
      return null;
    }
    return {
      day_idx: dayIdx,
      module_idx: moduleIdx,
      q_idx: qIdx,
      day_cn: day.day_cn || '',
      module_cn: m.name_cn || '',
      question: question,
      correct_answer: correctAnswer,
      student_answer: studentValue != null ? String(studentValue) : '',
      explanation_cn: explanation_cn,
      explanation_en: explanation_en,
    };
  },

  // Pull this kid's wrong-answer record from the local store. Falls back to
  // the cloud cache (loaded by _loadCloudWrongCache) when the local row is
  // missing — the typical case is a kid who answered on phone A and the
  // teacher is checking on phone B.
  _lookupWrongAnswer(studentId, dayIdx, moduleIdx, qIdx) {
    const key = Api.answerKey(studentId, dayIdx, moduleIdx, qIdx);
    const local = this.state.answers[key];
    if (local) return local;
    const cloud = (this.state.cloudWrongCache || {})[key];
    if (!cloud) return null;
    // Shape the cloud row into the same record shape local answers use so the
    // renderers don't have to care where the data came from.
    return {
      id: cloud.id, studentId: cloud.student_id,
      dayIdx: cloud.day_idx, moduleIdx: cloud.module_idx, qIdx: cloud.q_idx,
      value: cloud.student_answer, correct: false,
      at: cloud.recorded_at, fromCloud: true,
    };
  },

  // Fetch every cloud wrong-question once, key by (student,day,module,q).
  // Cached on state so repeated renders (e.g. clicking each student) don't
  // refetch. Reload is triggered manually after the teacher clears rows.
  async _loadCloudWrongCache() {
    if (!this.isTeacher()) return;
    if (this.state._cloudWrongLoaded) return;
    if (this._cloudWrongLoading) {
      // Another render is already loading; wait for it.
      await this._cloudWrongLoading;
      return;
    }
    const teacher = this.state.phone || '';
    this._cloudWrongLoading = Api.getAllWrongQuestions(teacher).then(rows => {
      const cache = {};
      rows.forEach(r => {
        const key = Api.answerKey(r.student_id, r.day_idx, r.module_idx, r.q_idx);
        // If the kid answered wrong more than once on the same question, the
        // server keeps only the first; but the latest fetch might race with
        // a fresh report, so prefer the newer timestamp when both exist.
        if (!cache[key] || (cache[key].recorded_at < r.recorded_at)) {
          cache[key] = r;
        }
      });
      this.state.cloudWrongCache = cache;
      this.state._cloudWrongLoaded = true;
      this._cloudWrongLoading = null;
    }).catch(e => {
      console.warn('Load cloud wrong cache failed:', e);
      this._cloudWrongLoading = null;
    });
    await this._cloudWrongLoading;
  },

  isWeChat() {
    return /MicroMessenger/i.test(navigator.userAgent);
  },

  // Real-time name format validation
  checkNameFormat() {
    var input = document.getElementById('login-name');
    var hint = document.getElementById('name-hint');
    var errEl = document.getElementById('name-error');
    if (!input || !hint) return;
    var val = input.value.trim();
    var nameRegex = /^[\u4e00-\u9fa5]{2,4}-[A-Za-z]{2,20}$/;
    if (val === '') {
      hint.style.color = 'var(--text-sub)';
      hint.textContent = '格式：中文名(2-4字) + 减号 + 英文名(2-20字母)，如：马慧-Amy';
      if (errEl) errEl.style.display = 'none';
    } else if (nameRegex.test(val)) {
      hint.style.color = 'var(--success)';
      hint.textContent = '✅ 格式正确';
      if (errEl) errEl.style.display = 'none';
    } else {
      hint.style.color = 'var(--danger)';
      if (val.indexOf('-') === -1) {
        hint.textContent = '⚠️ 缺少减号"-"，正确格式：中文名-英文名（如：马慧-Amy）';
      } else {
        var parts = val.split('-');
        if (parts[0] && !/^[\u4e00-\u9fa5]{2,4}$/.test(parts[0])) {
          hint.textContent = '⚠️ 中文名需要2-4个汉字';
        } else if (parts[1] && !/^[A-Za-z]{2,20}$/.test(parts[1])) {
          hint.textContent = '⚠️ 英文名需要2-20个英文字母';
        } else {
          hint.textContent = '⚠️ 格式不正确，正确格式：中文名-英文名（如：马慧-Amy）';
        }
      }
    }
  },

  async login() {
    const btn = document.getElementById('login-btn');
    // v140（家长 2026-10-18）：点登录的第一瞬间就要有反应 —— 按压变色 +
    // 震动 + 按钮立刻变成"正在进入…"。以前要等好几秒网络才跳页面，学生
    // 以为没点上，又连点好几下。
    if (btn) {
      btn.classList.add('logging-in');
      btn.innerHTML = '⏳ 正在进入…';
    }
    try { if (navigator.vibrate) navigator.vibrate(35); } catch (e) {}

    const phone = document.getElementById('login-phone').value.trim();
    const name = document.getElementById('login-name').value.trim();
    const restoreBtn = function() {
      if (!btn) return;
      btn.classList.remove('logging-in');
      btn.innerHTML = '登录';
    };
    if (!phone || phone.length < 11) { restoreBtn(); alert('请输入正确的11位手机号'); return; }
    if (!name) { restoreBtn(); alert('请输入备注名'); return; }

    // Validate name format: must be 中文名-英文名
    const nameRegex = /^[\u4e00-\u9fa5]{2,4}-[A-Za-z]{2,20}$/;
    if (!nameRegex.test(name)) {
      restoreBtn();
      var errEl = document.getElementById('name-error');
      if (errEl) {
        errEl.style.display = 'block';
        errEl.scrollIntoView({behavior:'smooth', block:'center'});
      }
      alert('备注名格式不正确！必须按"中文名-英文名"格式填写，例如：马慧-Amy\n（中文名2-4个汉字，英文名2-20个字母）');
      return;
    }

    this.state.phone = phone;
    this.state.userName = name;

    // Enable audio on user interaction (login click is a valid user gesture)
    this.state.audioEnabled = true;
    this._ttsUnlocked = true;
    // Unlock Web Audio API context (for sound effects)
    var ctx = this._getAudioCtx();
    if (ctx && ctx.state === 'suspended') { ctx.resume(); }

    // CRITICAL: Unlock the persistent audio element NOW (within user gesture).
    // This must happen BEFORE any async calls (registerStudent uses await)
    // because the browser only allows audioEl.play() inside a user gesture.
    // Once unlocked here, subsequent play() calls will work even after async.
    // Uses an inline silent WAV (no network dependency) for maximum reliability.
    var unlockAudioEl = document.getElementById('tts-player');
    if (unlockAudioEl) {
      unlockAudioEl.src = this.SILENT_WAV;
      unlockAudioEl.volume = 0;
      var unlockPromise = unlockAudioEl.play();
      if (unlockPromise && unlockPromise.then) {
        unlockPromise.then(function() { unlockAudioEl.volume = 1; })
                     .catch(function() { unlockAudioEl.volume = 1; });
      }
    }

    this.loadVoices();

    // Everything above ran synchronously inside the click so the audio
    // element is unlocked. Only now is it safe to await.
    //
    // v142（家长 2026-10-18）：这台设备以前登录过（凭据还在 localStorage
    // 或一年期 cookie 里）就**直接进**，不再站在登录页等删除状态的网络
    // 核对 —— 那是"等很久都登不进去"的唯一原因。新设备才核对。
    const prevCreds = (function() {
      try {
        if (typeof Api.savedLoginSync === 'function') return Api.savedLoginSync();
        if (typeof Api.getSavedLoginSync === 'function') return Api.getSavedLoginSync();
        return null;
      } catch (e) { return null; }
    })();
    const knownDevice = !!(prevCreds && prevCreds.phone === phone)
      // v144：凭据被系统清掉、但草稿里存着"这台设备登录过这个号" → 同样
      // 算老设备，点下去直接进（后台照样核对删除状态，被删的人 1~2 秒后出局）。
      || !!(this._loginDraftKnown && this._draftPhone === phone)
      // v220：**换号登录也不等网络**。家长 2026-11-21「陈浩转 UN 的账号……
      // 要等好久」—— 账号簿里明明记着这个号成功登录过，却因为当前凭据是
      // 另一个号，被当成"全新设备"去 await 一次 classStatus 核对（Worker 冷
      // 启动能挂 4~20 秒）。本机名单/账号簿认得这个号，就直接进，核对放后台。
      || this._deviceKnows(phone);
    try {
      // v143：同步拿会话（只比手机号），点下去这一帧就能切界面。
      // Api.login 的函数体会在第一个 await 之前就把 session 设好，所以这里
      // 直接读 Api.session，不用等它返回的 Promise。
      if (typeof Api.sessionSync === 'function') {
        Api.login(phone, name);
      }
      const session = Api.session || { phone: phone, name: name, role: 'student' };
      if (session.role === 'teacher') {
        this.state.role = 'teacher';
        this.state.className = '';
        this.showApp();
        restoreBtn();
        // v210：老师号也进账号簿，下次开登录页两栏都是填好的
        try { if (typeof Api.bookAdd === 'function') Api.bookAdd(phone, name); } catch (e) {}
      } else {
        this.state.role = 'user';
        this.registerStudent(phone, name, knownDevice);
      }
    } catch (e) {
      console.warn('login failed:', e);
      restoreBtn();
      alert('登录出了点问题，请再点一次「登录」');
    }
  },

  // Register student - goes straight in, no approval needed.
  // EXCEPT when the teacher removed them: then the server-side gate holds
  // them on the removed page until a re-join request is approved.
  // 学生登录。v142（家长 2026-10-18）：「登录界面花的时间太久，学生在这儿
  // 等很久都没有登进去」——根子是**进 App 之前必等一次网络核对**
  // （/api/class/status）。那个请求在 Worker 冷启动时能挂 20 秒（实测），
  // 再叠上 3 次重试，孩子就在登录页干等。
  //
  // 现在的规矩分两档：
  //   · 这台设备**以前登录过**（凭据还在 / 本机有这个学生）→ 立刻进 App，
  //     核对挪到后台。老师删掉的人 1~2 秒后会被踢到「已被移出」页，结果一样，
  //     只是不让孩子先等。
  //   · **全新设备**（查不到任何本地痕迹）→ 仍然先核对（≤4 秒一次、只重试
  //     一次）。查不到就按 v132 的规矩拦住，不给断网留口子。
  //
  // v132 的红线仍然守着：**核对没通过之前绝不把这个学生写进名单、绝不
  // syncToCloud**。所以即使被删的人短暂进了界面，也不会把老师删掉的名单
  // 滚回去。
  async registerStudent(phone, name, fast) {
    // 只有**明确**传 true 才走"不等网络"那条（login / 自动登录会传）。
    // 默认 false：任何其它调用方（含测试）都走核对，别让缺省值悄悄绕过
    // 老师的删除拦截。
    const known = (fast === true);

    // v143：按钮上**不再写「正在核对…」**。家长看到的正是这四个字，以为一直
    // 在核对。登录那一刻按钮已经变成「正在进入…」（见 App.login），核对再慢
    // 也不该改口。
    if (known) {
      // ---- 1) 立刻进去，零等待 ----
      this._enterAsStudent(phone, name);
      const lb = document.getElementById('login-btn');
      if (lb) { lb.classList.remove('logging-in'); lb.innerHTML = '登录'; }
      // ---- 2) 后台核对：真被删了就把人请出去 ----
      const self = this;
      this._gateCheck(phone).then(function(status) {
        if (!status) return;               // 查不到：保持现状，不写名单不上云
        if (status.removed) { self.showRemovedPage(status); return; }
        // v201：名单外的号码就算这台设备以前登录过，也要拦下来并通知老师。
        if (self._needsApproval(status)) { self._holdForApproval(phone, name, status); return; }
        self._markDeviceKnown(phone, name);   // v144：核对通过 = 这台设备认识这个号
        self._commitStudent(phone, name);  // 确认没被删 → 才写名单 + 上云
      }).catch(function() {});
      return;
    }

    // ---- 全新设备：先核对，再进 ----
    // 只多试一次，等待也从 800/1600ms 压到 400ms（v142）：这一支站在登录
    // 路径上，孩子盯着屏幕数秒；而正常学生这条路一次就过。
    let status = await Api.classStatus(phone);
    if (status === null) status = await this._retryClassStatus(phone, 1);
    if (status === null) {
      const lbtn = document.getElementById('login-btn');
      if (lbtn) { lbtn.classList.remove('logging-in'); lbtn.innerHTML = '登录'; }
      this.showGateCheckFailed(phone, name);
      return;
    }
    if (status.removed) {
      const lbtn = document.getElementById('login-btn');
      if (lbtn) { lbtn.classList.remove('logging-in'); lbtn.innerHTML = '登录'; }
      this.showRemovedPage(status);
      return;
    }
    // v201：全新号码不在老师批准的名单里 → 留一条待同意记录，停在等待页，
    // 不进 App。老师端会立刻收到横幅 + 声音提醒（「拦截通知」不能丢）。
    if (this._needsApproval(status)) {
      const lbtn = document.getElementById('login-btn');
      if (lbtn) { lbtn.classList.remove('logging-in'); lbtn.innerHTML = '登录'; }
      await this._holdForApproval(phone, name, status);
      return;
    }
    this._enterAsStudent(phone, name);
    this._markDeviceKnown(phone, name);   // v144：核对通过 → 下次一点就进
    this._commitStudent(phone, name);
    const lb2 = document.getElementById('login-btn');
    if (lb2) { lb2.classList.remove('logging-in'); lb2.innerHTML = '登录'; }
  },

  // 核对一次删除状态。后台路径（v142）：一次重试就够，不在登录路径上叠
  // 长重试 —— 每一跳都在花孩子的时间。
  async _gateCheck(phone) {
    return await this._retryClassStatus(phone, 1);
  },

  // 把学生放进来（纯本地，不碰网络）：切界面 + 本机登记一条记录。
  // 注意这里**不**写云端名单、不 syncToCloud —— 那属于 _commitStudent，
  // 要等核对通过才做（v132 的红线）。
  _enterAsStudent(phone, name) {
    // v210：这一组「手机号 + 备注名」记进本机账号簿 —— 下次开登录页默认就填它，
    // 不用再敲。放在最前面，后面任何一步出错都不影响"下次不用重输"。
    try { if (typeof Api.bookAdd === 'function') Api.bookAdd(phone, name); } catch (e) {}
    this.state.parentStudents = this.state.parentStudents || {};
    this.state.parentStudents[phone] = { name: name, class: '', approved: false };

    let existing = this.state.students.find(s => s.phone === phone);
    if (!existing) {
      existing = {
        id: 's' + Date.now(),
        name: name,
        phone: phone,
        parentPhone: phone,
        class: '',
        approved: false,
        registeredAt: new Date().toISOString()
      };
      this.state.students.push(existing);
    } else {
      existing.name = name;
      existing.registeredAt = existing.registeredAt || new Date().toISOString();
    }
    try { Api.saveStudent(existing); } catch (e) {}   // 只写本机，瞬时

    this.showApp();
  },

  // 核对通过之后才做的收尾：本机名单上云 + 取班级分配（全部后台，不阻塞）。
  _commitStudent(phone, name) {
    const self = this;
    this.state.parentStudents = this.state.parentStudents || {};
    if (!this.state.parentStudents[phone]) {
      this.state.parentStudents[phone] = { name: name, class: '', approved: false };
    }
    Api.saveParentStudent(phone, this.state.parentStudents[phone])
      .catch(function(e) { console.warn('saveParentStudent error:', e); });
    this.syncToCloud();
    // 班级分配后台取，取到了再刷新角标（不做全屏重渲染，别打断做题）
    Api.fetchMyAssignment(phone).then(function(mine) {
      if (!mine || !mine.className) return;
      self.state.className = mine.className;
      self.state.students = self.state.students.map(s =>
        s.phone === phone ? Object.assign({}, s, { approved: true, class: mine.className }) : s);
      Api.saveStudents(self.state.students);
      const badge = document.getElementById('class-badge');
      if (badge && !self.isTeacher()) badge.textContent = mine.className;
    }).catch(function() {});
  },

  // v144：把"这台设备认识这个号"记进草稿。之后即使正式凭据被系统清掉，
  // 孩子刷新/重开时登录页也是填好的，一点就走"不等网络"那条路。
  _markDeviceKnown(phone, name) {
    try {
      if (typeof Api.writeLoginDraft === 'function') Api.writeLoginDraft(phone, name, true);
      // v210：核对通过的号才进账号簿（敲错一半的号不会被记下来）
      if (typeof Api.bookAdd === 'function') Api.bookAdd(phone, name);
      this._loginDraftKnown = true;
      this._draftPhone = phone;
    } catch (e) {}
  },

  showWaitingPage() {
    document.getElementById('login-page').classList.add('hidden');
    document.getElementById('main-app').classList.add('hidden');
    const rp = document.getElementById('removed-page');
    if (rp) rp.classList.add('hidden');
    if (this._removedTimer) { clearInterval(this._removedTimer); this._removedTimer = null; }
    const wp = document.getElementById('waiting-page');
    if (wp) wp.classList.remove('hidden');
  },

  // ===== v201：名单外账号的登录拦截 =====
  // approved 是三态：true=老师批准过、false=明确不在名单、null/undefined=
  // 老师名册还没同步上来。最后一种一律放行 —— 后台抖一下不能把 9 个正式
  // 孩子全锁在门外。只有「明确不在名单 / 正在等同意 / 上次被拒」才拦。
  _needsApproval(status) {
    if (!status || status.teacher) return false;
    return status.approved === false || status.pendingApproval === true || status.denied === true;
  },

  async _holdForApproval(phone, name, status) {
    // 先把「有人想进来」记到后台，老师那边才会响铃；失败也不放行，
    // 等待页每 15 秒会再查一次，老师端轮询同样能补上。
    try { await Api.classLoginAttempt(phone, name); } catch (e) {}
    this.showWaitingPage();
    this._renderWaitingCard(status);
    this.startApprovalPolling();
  },

  _renderWaitingCard(status) {
    const box = document.getElementById('waiting-card');
    if (!box) return;
    const denied = !!(status && status.denied);
    box.innerHTML =
      '<div style="font-size:max(calc(48px*var(--fs)),var(--fs-min));margin-bottom:8px">' + (denied ? '📩' : '🔔') + '</div>' +
      '<p style="font-size:max(calc(15px*var(--fs)),var(--fs-min));color:var(--warning);font-weight:600">' +
        (denied ? '上次的申请没有通过' : '已经通知老师了') + '</p>' +
      '<p class="text-sub fs-12 mt-8">' +
        (denied ? '请联系老师重新开通，或稍后再试' : '这个号码不在班级名单里，老师同意后会自动进入') +
      '</p>';
    const sub = document.getElementById('waiting-subtitle');
    if (sub) sub.textContent = denied ? '暂未通过' : '注册信息已提交';
  },

  startApprovalPolling() {
    if (this._approvalTimer) clearInterval(this._approvalTimer);
    this._approvalTimer = setInterval(async () => {
      const status = await Api.classStatus(this.state.phone);
      if (!status) return;                 // 这次没查到，下一轮再来
      if (status.removed) { this.showRemovedPage(status); return; }
      if (status.approved === true && !status.pendingApproval) {
        clearInterval(this._approvalTimer);
        this._approvalTimer = null;
        this.showToast('🎉 老师已同意，正在进入…');
        this.registerStudent(this.state.phone, this.state.userName, true);
        return;
      }
      this._renderWaitingCard(status);
    }, 15000);
  },

  // ===== v201：老师端 —— 白名单同步 + 名单外登录通知 =====
  async _syncApprovedRoster() {
    if (!this.isTeacher()) return;
    const list = (this.state.students || [])
      .filter(s => s && s.phone && s.approved && s.class)
      .map(s => ({ phone: String(s.phone), name: String(s.name || ''), class: String(s.class) }));
    if (!list.length) return;             // 空名单一律不上传，免得把白名单清掉
    const res = await Api.classApprovedRoster(list);
    if (res && typeof res.count === 'number') this.state.approvedCount = res.count;
  },

  _alertedAttemptPhones: null,
  async _pollLoginAttempts() {
    if (!this.isTeacher()) return;
    const list = await Api.classLoginAttempts();
    if (list === null) return;            // 没拉到：保留上一份，不弹假通知
    this.state.loginAttempts = list;
    if (!this._alertedAttemptPhones) this._alertedAttemptPhones = new Set();
    // 不在首次调用时记基线：老师当时不在线，孩子照样登过 —— 这正是
    // 家长说的「多的孩子登录我没收到拦截通知」。每次老师上线都汇总提醒一次。
    const fresh = list.filter(a => !this._alertedAttemptPhones.has(a.phone));
    if (fresh.length) {
      fresh.forEach(a => this._alertedAttemptPhones.add(a.phone));
      this._alertOutsideLogins(fresh);
    }
    this._updatePendingBadge();
    if (this.state.currentTab === 'students') this.renderContent();
  },

  _alertOutsideLogins(fresh) {
    this._playAlertSound();
    if (navigator.vibrate) { try { navigator.vibrate([120, 80, 120]); } catch(e) {} }
    const names = fresh.map(a => a.name || a.phone).join('、');
    const label = fresh.length === 1
      ? '名单外的孩子「' + names + '」尝试登录'
      : fresh.length + ' 个名单外的孩子尝试登录（' + names + '）';
    this.showAlertBanner('🔔 ' + label + '，已被拦住，等你同意', '立即处理 →', function() {
      App.gotoPendingStudents();
    });
  },

  async resolveLoginAttempt(phone, action) {
    const res = await Api.classResolveLoginAttempt(phone, action, this.state.className || '');
    if (!res || !res.ok) { this.showToast('⚠️ 没成功，再点一次就好', 'warn'); return; }
    this.state.loginAttempts = (this.state.loginAttempts || []).filter(a => a.phone !== phone);
    if (this._alertedAttemptPhones) this._alertedAttemptPhones.add(phone);
    if (action === 'approve') {
      await this._syncApprovedRoster();
      this.showToast('✅ 已同意，这个孩子可以登录了');
    } else {
      this.showToast('🚫 已拒绝，这个号码仍然进不来');
    }
    this._updatePendingBadge();
    this.renderContent();
  },

  // ===== Removed-student gate =====
  // The teacher took this student out of the class. They cannot use the app
  // until they apply to re-join AND the teacher approves on the server.
  showRemovedPage(status) {
    document.getElementById('login-page').classList.add('hidden');
    document.getElementById('main-app').classList.add('hidden');
    const wp = document.getElementById('waiting-page');
    if (wp) wp.classList.add('hidden');
    const rp = document.getElementById('removed-page');
    if (rp) rp.classList.remove('hidden');
    // v145：标题复位。showGateCheckFailed 会把它改成"连不上服务器"，
    // 真被移出时必须改回来 —— 只有这里才允许出现"被移出"三个字。
    const tEl = document.getElementById('removed-title');
    const sEl = document.getElementById('removed-subtitle');
    if (tEl) tEl.textContent = '暂时无法进入';
    if (sEl) sEl.textContent = '你已被移出班级';
    this.state.removedStatus = status || { removed: true, request: null };
    this.renderRemovedCard();
    this.startRemovedPolling();
  },

  renderRemovedCard() {
    const card = document.getElementById('removed-card');
    const btn = document.getElementById('removed-btn');
    if (!card || !btn) return;
    const st = this.state.removedStatus || {};
    // v132：核对失败页（showGateCheckFailed 画的）自己管自己的按钮，
    // 这里别去覆盖它 —— 否则会把"重新核对"按钮改成"申请重新加入"。
    if (st.checkFailed) return;
    const req = st.request;
    const pending = !!(req && req.status === 'pending');
    const denied = !!(req && req.status === 'denied');
    let icon = '🚫', title = '你已被移出班级', desc = '如需重新加入，请提交申请，老师同意后自动进入';
    if (pending) {
      icon = '⏳'; title = '申请已提交';
      desc = '老师同意后这里会自动进入班级，请保持页面打开或稍后重新登录';
    } else if (denied) {
      icon = '📩'; title = '上次的申请未通过';
      desc = '老师没有同意这次申请。你可以再次提交申请，或直接联系老师';
    }
    card.innerHTML =
      '<div style="font-size:max(calc(48px*var(--fs)),var(--fs-min));margin-bottom:8px">' + icon + '</div>' +
      '<p style="font-size:max(calc(15px*var(--fs)),var(--fs-min));color:var(--warning);font-weight:600">' + title + '</p>' +
      '<p class="text-sub fs-12 mt-8">' + desc + '</p>';
    btn.textContent = pending ? '⏳ 等待老师同意…' : '✉️ 申请重新加入';
    btn.disabled = pending;
    btn.style.opacity = pending ? '0.6' : '1';
  },

  async applyRejoin() {
    const phone = this.state.phone, name = this.state.userName;
    if (!phone) return;
    const btn = document.getElementById('removed-btn');
    if (btn) { btn.disabled = true; btn.textContent = '⏳ 提交中…'; }
    const res = await Api.classJoinRequest(phone, name);
    if (res && res.ok) {
      this.state.removedStatus = this.state.removedStatus || {};
      this.state.removedStatus.request = { status: 'pending' };
      this.renderRemovedCard();
      this.showToast('✅ 申请已提交，等待老师同意');
    } else {
      if (btn) { btn.disabled = false; btn.textContent = '✉️ 申请重新加入'; }
      this.showToast('⚠️ 提交失败，再试一次就好', 'warn');
    }
  },

  // While the student sits on the removed page, poll for the approval.
  // Approved → removed:false → registerStudent() runs for real this time.
  startRemovedPolling() {
    if (this._removedTimer) clearInterval(this._removedTimer);
    this._removedTimer = setInterval(async () => {
      const status = await Api.classStatus(this.state.phone);
      if (!status) return;                 // network hiccup: try again next tick
      if (!status.removed) {
        clearInterval(this._removedTimer);
        this._removedTimer = null;
        this.showToast('🎉 老师已同意，正在进入…');
        // v145：能坐在这个页上，说明这台设备早先核对通过过 → 秒进，不再等网络。
        this.registerStudent(this.state.phone, this.state.userName, true);
        return;
      }
      // Keep the request state fresh (pending/denied changes the card).
      this.state.removedStatus = status;
      this.renderRemovedCard();
    }, 15000);
  },

  // 拦截查询的短暂重试（v132）。只在"第一次没查到"时用，间隔递增。
  // 返回最后一次结果：拿到对象就返回它，三次都失败返回 null。
  async _retryClassStatus(phone, timesLeft) {
    if (timesLeft <= 0) return null;
    // v142：等待从 800/1600ms 压到 400ms。这条重试只用在登录路径上，
    // 目的是接住一次网络抖动，不是做长轮询 —— 每多等一秒都是孩子的等待。
    const wait = 400;
    await new Promise(r => setTimeout(r, wait));
    const s = await Api.classStatus(phone);
    if (s !== null) return s;
    return this._retryClassStatus(phone, timesLeft - 1);
  },

  // 三次都查不到拦截状态时显示。**不放行**，也不假装"你被删了"。
  // v145 大改（家长 2026-10-19 投诉「重新核对很久也登不进去」）：
  //   1. 标题不再是"你已被移出班级"——核对失败跟移出**没有关系**，以前
  //      复用移出页把静态标题一起带出来了，家长孩子都以为被老师踢了；
  //   2. **自动重试**：每 3 秒一次、最多 6 次，不用孩子一遍遍手点；
  //   3. 这台设备以前核对通过过（名单/草稿里有这个号）→ 重试时直接走
  //      "不等网络"那条路秒回 App，核对放后台。
  showGateCheckFailed(phone, name) {
    document.getElementById('login-page').classList.add('hidden');
    document.getElementById('main-app').classList.add('hidden');
    const wp = document.getElementById('waiting-page');
    if (wp) wp.classList.add('hidden');
    const rp = document.getElementById('removed-page');
    if (rp) rp.classList.remove('hidden');
    this.state.removedStatus = { checkFailed: true, request: null };
    // 标题动态改：核对失败 ≠ 被移出。
    const tEl = document.getElementById('removed-title');
    const sEl = document.getElementById('removed-subtitle');
    if (tEl) tEl.textContent = '连不上服务器';
    if (sEl) sEl.textContent = '别担心，这不是被移出班级';
    const card = document.getElementById('removed-card');
    const btn = document.getElementById('removed-btn');
    if (card) {
      card.innerHTML =
        '<div style="font-size:max(calc(48px*var(--fs)),var(--fs-min));margin-bottom:8px">📡</div>'
        + '<p style="font-size:max(calc(15px*var(--fs)),var(--fs-min));color:var(--warning);font-weight:600">正在核对你的身份</p>'
        + '<p class="text-sub fs-12 mt-8">马上就好，会自动进入。'
        + '会自动重试，也可以点下面的按钮。</p>';
    }
    if (btn) {
      btn.textContent = '🔄 立即重试';
      btn.disabled = false;
      btn.style.opacity = '1';
      btn.onclick = () => {
        btn.textContent = '⏳ 核对中…';
        // 设备认识这个号 → 秒回 App（后台再核对）；否则走完整核对。
        if (this._deviceKnows(phone)) this.registerStudent(phone, name, true);
        else this.registerStudent(phone, name);
      };
    }
    this._gateAutoRetry(phone, name, 6);
  },

  // 核对失败页的自动重试。3 秒一次、最多 left 次；页面被别的路径接走就停。
  _gateAutoRetry(phone, name, left) {
    clearTimeout(this._gateRetryTimer);
    if (left <= 0) return;
    const self = this;
    this._gateRetryTimer = setTimeout(async function () {
      const rp = document.getElementById('removed-page');
      if (!rp || rp.classList.contains('hidden')) return;   // 已经进 App / 换页了
      if (self._deviceKnows(phone)) { self.registerStudent(phone, name, true); return; }
      const s = await Api.classStatus(phone);
      if (s !== null && !s.removed) { self.registerStudent(phone, name, true); return; }
      if (s !== null && s.removed) { self.showRemovedPage(s); return; }
      self._gateAutoRetry(phone, name, left - 1);
    }, 3000);
  },

  // 这台设备是否"认识"这个号：草稿标了 known，或本机名单里已有这条记录。
  // 只有认识才允许走"不等网络"的重试 —— 新设备仍然要核对（v132 红线）。
  _deviceKnows(phone) {
    try {
      const d = (typeof Api.readLoginDraft === 'function') ? Api.readLoginDraft() : null;
      if (d && d.known && d.phone === phone) return true;
    } catch (e) {}
    // v220：账号簿（这台设备登录成功过的每一组号）也算「认识」。换号登录、
    // 或凭据被系统清掉时，不必再站在这里等一趟网络核对。
    try {
      if (typeof Api.bookList === 'function' &&
          (Api.bookList() || []).some(function (e) { return e && e.phone === phone; })) return true;
    } catch (e) {}
    if ((this.state.parentStudents || {})[phone]) return true;
    return (this.state.students || []).some(function (s) { return s.phone === phone; });
  },

  // v145：中途网络查不到时的横幅 —— **v146 已停用**。
  // 家长明确要求不要出现这类提示文字（2026-10-20）。
  // 保留这个函数只是为了让旧代码调用不报错：不管传什么，都只会把可能残留的
  // 横幅摘掉，绝不再新建。
  _netBanner(show) {
    const b = document.getElementById('net-status-banner');
    if (b) b.style.display = 'none';
    void show;
  },

  async logout() {
    clearTimeout(this._advanceTimer);
    clearTimeout(this._gateRetryTimer);   // v145：停掉核对失败页的自动重试
    this._netBanner(false);
    if (this._removedTimer) { clearInterval(this._removedTimer); this._removedTimer = null; }
    if (this._approvalTimer) { clearInterval(this._approvalTimer); this._approvalTimer = null; }
    this.state.stepIdx = 0;
    // Clear saved login so auto-login doesn't re-login
    await Api.logout();
    document.getElementById('login-page').classList.remove('hidden');
    document.getElementById('main-app').classList.add('hidden');
    const wp = document.getElementById('waiting-page');
    if (wp) wp.classList.add('hidden');
    const rp = document.getElementById('removed-page');
    if (rp) rp.classList.add('hidden');
    this.state.removedStatus = null;
    // v144：退出登录**不清空**输入框 —— 草稿还在，返回登录页时手机号和
    // 姓名已经填好，孩子点一下「登录」就能回去（家长 2026-10-19）。
    // v210：优先按「账号簿里最近用过的那个」填（草稿可能停在一半），
    // 没有账号簿才退回草稿。
    try {
      const pEl = document.getElementById('login-phone');
      const nEl = document.getElementById('login-name');
      const bk = (typeof Api.bookList === 'function') ? Api.bookList() : [];
      const top = bk && bk[0];
      if (top && top.phone) {
        if (pEl) pEl.value = top.phone;
        if (nEl) nEl.value = top.name || '';
        this._draftPhone = top.phone;
        this._loginDraftKnown = true;
      } else {
        const d = (typeof Api.readLoginDraft === 'function') ? Api.readLoginDraft() : null;
        if (d) {
          if (pEl) pEl.value = d.phone || '';
          if (nEl) nEl.value = d.name || '';
          this._draftPhone = d.phone || '';
          this._loginDraftKnown = !!d.known;
        }
      }
      this._refreshLoginHint();
    } catch (e) {}
    this.state.currentTab = 'weekly';
    this.state.audioEnabled = false;
    this.state.phone = '';
    this.state.userName = '';
    // Must clear too: isTeacher() reads role now, so a stale 'teacher' here
    // would survive logout (it used to be derived from phone, cleared above).
    this.state.role = '';
    this.state.className = '';
  },

  // v150：记住「刷新前停在哪一屏」（老师 2026-10-23：「在打卡监控页面想要
  // 刷新一下，下拉刷新之后它还是要在这个打卡监控页面，并且是刷新之后的」）。
  //
  // 存的是 tab id；恢复时按角色校验一遍 —— 老师存了 'checkin'、换个学生号
  // 登录不会跑到不存在的页；反过来也一样。'preview' 原来「不恢复」（v150：
  // 那是"带着当前选中对象进去"的临时页面，单独刷新回来只会是空壳）——
  // v160 起预览的天/周也持久化了（amy_last_preview），刷新能原样回到
  // 同一天同一周，所以老师端把它加回名单。'print' 仍然不恢复。
  // v220：页签记忆**按账号隔离**。家长 2026-11-21「陈浩转 UN 的账号进入系统，
  // 刚开始只能看见玩游戏这个界面做题，其他的界面都看不到」—— 根子就是这个
  // key 原来是全局的：在这台设备上换一个号登录，会继承上一个号最后停在的
  // 'wordgame'（单词乐园是沉浸式全屏，页签栏看着像没有），于是「一进去只有
  // 游戏界面」。现在每个手机号各记各的，换号一律回自己的首页。
  _tabMemoryKey() {
    var p = (this.state && this.state.phone) ? String(this.state.phone) : '';
    return p ? ('amy_last_tab_' + p) : 'amy_last_tab';
  },
  _saveTab(tab) {
    try { localStorage.setItem(this._tabMemoryKey(), String(tab || '')); } catch (e) {}
  },
  _restoreTab() {
    var t = '';
    try { t = String(localStorage.getItem(this._tabMemoryKey()) || ''); } catch (e) {}
    var teacher = this.isTeacher();
    // v198：'wordgame' 是 v194 才加的页签（老师「游戏试玩」/ 学生「单词乐园」），
    // 当时漏加进恢复白名单 —— 存进去的 'wordgame' 刷新时被当成"不认识的页"，
    // 于是老师一刷新就被踢回默认页（周计划里的「作业详情」）。两端都要能还原；
    // 放在数组开头，末尾 'students','classmgmt','preview' 的旧断言不受影响。
    var allowed = teacher
      ? ['issues', 'wordgame', 'weekly', 'daily', 'edit', 'checkin', 'scores', 'errors', 'speaking', 'students', 'classmgmt', 'preview']
      : ['wordgame', 'today', 'myprogress', 'compare', 'myerrors'];
    var fallback = teacher ? 'weekly' : 'today';
    if (allowed.indexOf(t) < 0) return fallback;
    // v220：**新的一次打开**不落在游戏页。孩子/家长要的是「一进去所有界面
    // 马上能看见」，而单词乐园是全屏沉浸的一屏，进去容易以为别的界面没了。
    // 同一会话里下拉刷新（v150 老师要的「刷新还停在那一屏」）仍完整保留。
    if (t === 'wordgame') {
      var fresh = false;
      try { fresh = !sessionStorage.getItem('amy_session_opened'); } catch (e) {}
      if (fresh) return fallback;
    }
    return t;
  },

  // ===== v208：学生设备档案 ================================================
  //
  // 家长 2026-11-16：「尝试着去读取每个学生型号，备注到后台里头，让我老师
  // 端能看到每个学生的手机型号，是否用自带的浏览器。如果用的不是自带的，
  // 他用的是哪个浏览器，方便咱们进行修改和发现问题。」
  // 已知的第一种组合：华为 nova 14 + 后来下载的头条浏览器。
  // 孩子端只管静默上报，界面上不出现任何内部逻辑话术。
  _devicePayload() {
    var info = {};
    try { info = (typeof Api !== 'undefined' && Api.deviceInfo) ? Api.deviceInfo() : {}; }
    catch (e) { info = {}; }
    var me = (this.state.students || []).filter(function (s) {
      return s && s.phone === this.state.phone;
    }, this)[0];
    info.student_id = this._myStudentId();
    info.student_name = this.state.userName || (me && me.name) || '';
    info.student_class = (me && me.class) || (this.state.classes || [])[0] || '';
    info.phone = this.state.phone || '';
    return info;
  },

  _reportDevice() {
    if (this.isTeacher()) return;          // 老师的电脑不算学生设备
    try { Api.reportDevice(this._devicePayload()); } catch (e) {}
    // 换浏览器 / 换设备后回到前台，也补一次（一小时最多一次）。
    var self = this;
    if (this._deviceVisibilityBound) return;
    this._deviceVisibilityBound = true;
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState !== 'visible') return;
      var t = Date.now();
      if (self._deviceLastReport && t - self._deviceLastReport < 3600000) return;
      self._deviceLastReport = t;
      try { Api.reportDevice(self._devicePayload()); } catch (e) {}
    });
    this._deviceLastReport = Date.now();
  },

  async _pullDeviceList() {
    if (!this.isTeacher()) return;
    try {
      const rows = await Api.fetchDevices(this.state.phone);
      if (rows) this.state.devices = rows;
    } catch (e) {}
  },

  async refreshDevices() {
    if (!this.isTeacher()) return;
    await this._pullDeviceList();
    try { this.renderContent(); } catch (e) {}
    this.showToast('📱 设备信息已更新');
  },

  // 老师端「学生管理」里那张设备表：一个正式账号一行，一屏全展开。
  // 没上报过的孩子也在表里，标「还没记录」，不用等他玩过游戏才有行。
  _deviceCardHtml(approved) {
    var devs = this.state.devices || [];
    var byId = {}, byName = {};
    devs.forEach(function (d) {
      if (!d) return;
      if (d.student_id) byId[d.student_id] = d;
      var k = String(d.student_name || '').toLowerCase().replace(/\s+/g, '');
      if (k) byName[k] = d;
    });
    var esc = this._escHtml.bind(this);
    var html = '<div class="card mb-16" id="device-card">';
    html += '<div style="font-weight:700;margin-bottom:6px">📱 学生设备</div>';
    html += '<p class="text-sub fs-12 mb-8">每个孩子的手机型号、是不是自带浏览器、'
          + '用的是哪个浏览器，都记在这里。孩子登录一次之后就有记录。</p>';
    html += '<div class="dev-table"><div class="dev-head">'
          + '<span>姓名</span><span>手机型号</span><span>自带浏览器</span>'
          + '<span>使用浏览器</span><span>系统</span><span>添加到桌面</span></div>';
    (approved || []).forEach(function (s) {
      var key = String(s.name || '').toLowerCase().replace(/\s+/g, '');
      var d = byId[s.id] || byName[key] || null;
      var notStock = d && Number(d.is_stock) === 0;
      // v235：有些孩子换过设备，同一姓名在后台留了多台的记录（如 Yunus 有
      // 两台小米）。任一设备从桌面图标打开过就算"已添加"，不能只看匹配到的
      // 那一行 —— 否则孩子在 A 机加了桌面、老师在表里看到的是没加的 B 机。
      var addedDesktop = devs.some(function (x) {
        if (!x) return false;
        var same = (s.id && x.student_id === s.id)
          || (key && String(x.student_name || '').toLowerCase().replace(/\s+/g, '') === key);
        return same && Number(x.standalone || 0) === 1;
      });
      html += '<div class="dev-row' + (notStock ? ' dev-row-warn' : '') + '">'
        + '<span class="dev-name">' + esc(s.name || s.phone) + '</span>'
        + '<span>' + esc(d ? (d.model_label || d.model || '—') : '还没记录') + '</span>'
        + '<span>' + esc(d ? (d.stock_text || '—') : '—') + '</span>'
        + '<span class="dev-browser">' + esc(d ? (d.browser || '—') : '—')
        + (d && d.browser_ver ? ' ' + esc(d.browser_ver) : '') + '</span>'
        + '<span>' + esc(d ? (d.os || '—') : '—') + '</span>'
        + '<span>' + (addedDesktop ? '✅ 已添加' : '—') + '</span>'
        + '</div>';
    });
    if (!(approved || []).length) {
      html += '<div class="dev-row"><span class="text-sub fs-12">还没有正式账号</span></div>';
    }
    html += '</div>';
    var at = '';
    devs.forEach(function (d) { if (d && d.updated_at && d.updated_at > at) at = d.updated_at; });
    if (at) {
      html += '<div class="text-sub fs-12" style="margin-top:6px">最近记录：'
           + esc(String(at).replace('T', ' ').slice(0, 16)) + '</div>';
    }
    html += '<button class="btn btn-outline btn-sm" style="margin-top:8px" '
          + 'onclick="App.refreshDevices()">🔄 刷新设备</button>';
    html += '</div>';
    return html;
  },

  showApp() {
    document.getElementById('login-page').classList.add('hidden');
    // v220：开屏骨架**不在开头摘** —— 那时真页签栏还没画，摘掉会白闪一帧。
    // 改成 renderTabs() 之后由 _dropBootSplash() 摘：骨架与真页签栏长得一样，
    // 首帧到真界面之间不出现空白，孩子感觉是一直都在里面。
    const wp = document.getElementById('waiting-page');
    if (wp) wp.classList.add('hidden');
    const rp = document.getElementById('removed-page');
    if (rp) rp.classList.add('hidden');
    // Entering the app means the removal gate is closed for this session.
    if (this._removedTimer) { clearInterval(this._removedTimer); this._removedTimer = null; }
    document.getElementById('main-app').classList.remove('hidden');
    // Default to the real today (teacher can still switch days for preview)
    // v150：**刷新后回到刷新前那一屏**（老师 2026-10-23：「在打卡监控页面
    // 想要刷新一下，下拉刷新之后它还是要在这个打卡监控页面」）。以前这里
    // 写死回 'weekly'，手机下拉刷新 / 电脑 F5 都会把人踢回首页。
    this.state.currentTab = this._restoreTab();
    // v220：这次会话已经打开过 → 之后的下拉刷新照旧停在原页（v150 不变）。
    try { sessionStorage.setItem('amy_session_opened', '1'); } catch (e) {}
    // v220：孩子在骨架屏上点过某个页签（JS 还没就绪时点的），进来直接落在
    // 那一页 —— 首帧的「所有界面」不只是看得见，也点得动。
    var bootTab = (typeof window !== 'undefined') ? window.__bootPendingTab : null;
    if (bootTab) {
      var validBoot = (this.isTeacher()
        ? ['issues', 'weekly', 'preview', 'daily', 'edit', 'checkin', 'scores', 'errors', 'print', 'speaking', 'students', 'classmgmt', 'wordgame']
        : ['today', 'wordgame', 'myprogress', 'compare', 'myerrors']).indexOf(bootTab) >= 0;
      if (validBoot) { this.state.currentTab = bootTab; this._saveTab(bootTab); }
      window.__bootPendingTab = null;
    }
    this.state.currentDay = this.getTodayWeekdayIdx();
    // v160：刷新前停在题库预览 → 原样回到同一天同一周（previewDay/Week
    // 只存 localStorage，必须在这里接回来；_syncWeekData 会按 previewWeek
    // 把生效周对齐）。非预览页时 previewDay 保持 null，一切照旧。
    if (this.state.currentTab === 'preview' && this.isTeacher()) {
      const pv = this._restorePreviewPos();
      this.state.previewDay = pv.d;
      this.state.previewWeek = pv.w;
      this.state.currentDay = pv.d;
    }
    // v241：先把本机"跟读通过"记录灌回内存，下面恢复进度和门控都要用。
    if (!this.isTeacher()) this._loadReadPasses();
    // 学生：接着上次做到的地方继续，不从第一题重来（重新登录、更新
    // 自动刷新后同样生效）。老师保持第 0 步。
    this.state.stepIdx = this.isTeacher()
      ? 0
      : this._resumeStepIdx(this.state.currentDay);
    if (!this.isTeacher() && this.state.stepIdx > 0) {
      const n = this._buildSteps(this.state.currentDay).length;
      this.showToast(this.state.stepIdx >= n
        ? '✅ 今天的作业已经做完啦'
        : '📍 接着上次做到的地方继续');
    }
    clearTimeout(this._advanceTimer);
    // v220：补报打卡 / 上报设备型号 / 拉设备档案这一串原来全挤在
    // renderTabs() **之前**同步跑（补报要遍历全部本机打卡、逐条发请求），
    // 弱网上把主线程占住，页签栏和内容就迟迟画不出来 —— 孩子感觉"进去好久"。
    // 现在挪到首帧之后（见 _bootDeferred），先让孩子看到界面。
    // Update header name - show student name or teacher label
    const headerName = document.getElementById('header-name');
    if (headerName) {
      if (this.isTeacher()) {
        // v235：老师端品牌名换成「Amy英语打卡平台」（全字横排、不截断），
        // 班级徽章另起一行排在它正下方。
        headerName.textContent = 'Amy英语打卡平台';
      } else {
        headerName.textContent = this.state.userName || '同学';
      }
    }
    // Avatar follows the role: Amy's photo for the teacher, the students
    // photo for a child.
    const headerPhoto = document.getElementById('header-photo');
    if (headerPhoto) {
      headerPhoto.src = (this.isTeacher() ? 'photo.jpeg' : 'students.jpeg') + '?v=52';
      headerPhoto.alt = this.isTeacher() ? 'Amy老师' : '同学';
    }
    // Update class badge in header
    const badge = document.getElementById('class-badge');
    if (this.isTeacher()) {
      badge.textContent = this.state.classes.length > 0 ? this.state.classes.join(' / ') : '未设置班级';
    } else {
      badge.textContent = this.state.className || '待分配';
    }
    // Show/hide header buttons
    document.getElementById('invite-btn-header').style.display = this.isTeacher() ? '' : 'none';
    document.getElementById('settings-btn-header').style.display = this.isTeacher() ? '' : 'none';
    this.renderTabs();
    // v220：真页签栏已经画好，此刻再摘骨架 —— 中间零白屏。
    this._dropBootSplash();
    // v142（家长 2026-10-18）：「点了登录要等好一会才跳转」。点下之后这
    // 一大段是**同步**跑的：老师端的周报一次要渲染几十个学生，主线程被
    // 占住的这几百毫秒里，界面还停在登录页 —— 看起来就是"点了没反应"。
    // 现在先把界面切过去（头部、tab 立刻可见），内容挪到下一帧再画。
    var self = this;
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(function() { self.renderContent(); });
    } else {
      setTimeout(function() { self.renderContent(); }, 0);
    }
    // v220：云同步 / 轮询 / 补报 / 设备上报 / 数据页补拉一律让出首帧，
    // 界面先画完再说。这些都是后台活儿，晚一两帧完全不影响正确性，却
    // 直接决定「进去快不快」。集中到 _bootDeferred() 统一调度。
    this._bootDeferred(this.state.currentTab);
  },

  // v220：摘掉首帧骨架。放在 renderTabs() 之后调用，真页签栏已在 DOM 里，
  // 骨架一消失就是真界面，不闪白。重复调用无害（幂等）。
  _dropBootSplash() {
    var s = document.getElementById('boot-splash');
    if (s && s.parentNode) s.parentNode.removeChild(s);
  },

  // v220：首屏之后的后台活儿。全部包在 setTimeout(0) 里 —— 让浏览器先把
  // 页签栏 + 内容画到屏幕上，再去发这些请求。以前它们挤在 renderTabs()
  // 之前同步跑（补报打卡会遍历全部本机记录逐条发请求），弱网上把主线程
  // 占住几百毫秒到几秒，孩子盯着「正在进入…」以为卡死了。
  _bootDeferred(wantTab) {
    var self = this;
    var run = function () {
      // v120/v121/v122：本机历史打卡补报 + 回到前台再补一次。
      try { self._backfillCheckins(); } catch (e) {}
      try { self._bindCheckinUpload(); } catch (e) {}
      // v208：上报这台手机的型号 / 浏览器；老师端拉设备档案。
      try { self._reportDevice(); } catch (e) {}
      if (self.isTeacher()) {
        try { self._pullDeviceList(); } catch (e) {}
        // v247：实时告警 —— 系统推送订阅 + 页面轮询兜底 + 桌面图标角标。
        try { self._alertInit(); } catch (e) {}
      }
      // 云同步 + 自动轮询（老师：下载名单再合并上传；学生：取班级分配）
      try {
        if (self.isTeacher()) {
          self.syncFromCloud().then(function () { self.syncToCloud(); }).catch(function () {});
        } else {
          // v244：名单同步完再从 D1 取「做到第几题」。换手机 / 换浏览器 /
          // 清了本机缓存时，这一句是唯一能把孩子送回原来那一题的路。
          self.syncFromCloud().then(function () {
            self._restoreCloudProgress(false);
          }).catch(function () {});
        }
      } catch (e) {}
      try { self.startAutoSync(); } catch (e) {}
      // v251：登录即预热「打卡统计 / 异常处理 / 游戏积分」三份数据，
      // 手指点到页签时本地已经是最新，不再先看到 0 再等几秒。
      try { self._warmData(); } catch (e) {}
      // v150/v189：恢复到打卡/成绩/对比这类数据页时，云端到手再补画一次，
      // 刷新出来必须是刷新之后的数据，而不是上一屏的旧快照。
      if (['checkin', 'daily', 'scores', 'compare', 'myprogress'].indexOf(wantTab) >= 0) {
        self._pullCloudCheckins(wantTab === 'myprogress' ? 'me' : 'class').then(function (changed) {
          if (self.state.currentTab !== wantTab) return;
          if (!changed && self._ckPaintedSeq === self._ckPullSeq) return;
          self.renderContent();
        }).catch(function () {});
      }
    };
    if (typeof setTimeout === 'function') setTimeout(run, 0);
    else run();
  },

  // ===== TTS / Voice =====
  // TTS callback system - lets question rendering know when audio finishes
  _ttsCallback: null,
  _currentAudio: null,
  _ttsUnlocked: false,  // Track if audio has been unlocked by user gesture
  _speakToken: 0,       // Incremented on each speak() call to invalidate stale callbacks

  // ===== 朗读设置 =====
  // 孩子要跟着读，原速太快跟不上。两个音源各降一次：
  //   - 音频标签（有道/百度/自建 TTS）走 playbackRate，改的是播放速度，
  //     preservesPitch 打开后音高不变，听上去只是说得慢，不变调。
  //   - speechSynthesis 走 rate。
  // 想再慢/再快，只改这两个数字即可。
  TTS_RATE: 0.78,       // 1 = 原速；0.78 ≈ 慢 22%
  SYNTH_RATE: 0.72,     // 浏览器内建语音的语速

  // 把音频标签的播放速度压到 TTS_RATE。每次起播都调用一次：换了 src 之后
  // 某些浏览器会把 playbackRate 重置回 1。
  _applyRate(el) {
    if (!el || !el.playbackRate) return;
    try {
      el.playbackRate = this.TTS_RATE;
      // 保持音高，否则慢速会变成"低沉怪声"，孩子更听不懂
      if ('preservesPitch' in el) el.preservesPitch = true;
      el.webkitPreservesPitch = true;
      el.mozPreservesPitch = true;
      el.msPreservesPitch = true;
    } catch (e) {}
  },

  // ===== 只读英文，绝不读中文 =====
  // 题目里混着中文：释义（"美丽的，漂亮的"）、答题提示（"[填入正确形式]"）。
  // 这些交给英文音源读出来是一串怪音，
  // 孩子听不出是什么，也没必要听。所以朗读前统一过一遍：
  //   - 中文、中文标点、全角字符 → 去掉
  //   - [中文提示] → 去掉
  //   - (visit) 这样括号里是英文的保留，是中文注释的去掉
  //   - 空位 ___ 读作 blank，跟读时能听出"这里空着一格"
  // 返回空串表示这一句没有可读的英文，调用方应当直接跳过朗读。
  _ttsText(text) {
    var s = String(text === null || text === undefined ? '' : text);
    if (!s) return '';
    // 说话人标签（v166）：听力原文是 "Girl: Mum, why ...? Mum: Because ..."，
    // 标签是给界面看的，念出来就是"Girl、冒号"——家长实测孩子听到一串莫名
    // 其妙的人名。对话朗读本身由 _dialogTurns 按角色拆段（男女分开），这里
    // 是无条件兜底：任何走 speak() 的路径都不会把标签读出来。
    s = s.replace(/(^|[\r\n]|[.!?]["”']?\s+)\s*(?:boy|girl|man|woman|mum|mom|mummy|mother|dad|father|daddy|grandma|grandpa|grandmother|grandfather|teacher|doctor|nurse|shopkeeper|assistant|waiter|driver|guide|sir|madam|mr|mrs|ms)\.?\s*[:：]\s*/gi, '$1');
    // 中日韩文字、中文标点、全角字符
    s = s.replace(/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/g, ' ');
    // 方括号里的内容整段丢掉（都是中文答题提示）
    s = s.replace(/\[[^\]]*\]/g, ' ');
    // 圆括号：里面还有英文字母的保留（I ___ (visit) ...），否则丢掉
    s = s.replace(/\(([^)]*)\)/g, function(m, inner) {
      return /[A-Za-z]/.test(inner) ? ' (' + inner.trim() + ')' : ' ';
    });
    // I ___ (visit) 里的空位读成 blank
    s = s.replace(/_{2,}/g, ' blank ');
    s = s.replace(/[ \t]+/g, ' ');
    s = s.replace(/\s+([,.!?;:])/g, '$1').trim();
    return s;
  },

  // 把题干拆成「指令 / 题目本体 / 中文提示」三段。
  // KET/PET 题干里的英文指令（"Choose the correct answer."、"Complete the
  // second sentence..."）是写给做题人的操作说明，不是题目内容 —— 朗读要
  // 跳过它，显示时也单独占一行，让英文题目另起一行。
  //
  // 指令的判定要避开正文：像 "Look! The children ___ (play) ..." 里的
  // "Look!" 是句子本身的一部分。所以指令必须至少 3 个词、且以句号收尾，
  // "Look!" 这种一个词加感叹号的不会命中。
  _stemParts(text) {
    var s = String(text === null || text === undefined ? '' : text).trim();
    if (!s) return { instr: '', rest: '', hint: '' };
    // [填入正确形式] 这类中文提示：拎出来，显示时单独放最后一行
    var hint = '';
    s = s.replace(/\[[^\]]*\]/g, function(mm) {
      if (/[\u4e00-\u9fff]/.test(mm)) { hint = (hint ? hint + ' ' : '') + mm.trim(); return ' '; }
      return mm;                    // 方括号里是英文的（罕见）留在正文
    });
    var instr = '';
    var rest = s;
    var prev = null;
    while (prev !== rest) {
      prev = rest;
      // 前缀里的考试标签：KET: / PET：/ KET/PET.
      rest = rest.replace(/^\s*(?:ket\s*\/\s*pet|ket|pet|fce)\s*[:：.、]?\s*/i, function(mm) {
        instr += (instr ? ' ' : '') + mm.trim(); return ' ';
      });
      // 开头的英文指令句：动词开头、一直到第一个句号/冒号为止，后面的
      // 破折号一并带走。注意两点：
      //  1) 词原子必须排除终止符（[^.。:：!?？！\s]+）——用 \S+ 会贪婪地
      //     把句号吃进词里，惰性量符就失效了，整句会被当成指令吞掉（实测
      //     复现过）；! 和 ? 也一并排除，否则 "Look! The children ..."
      //     这种句子本体会被当成指令。
      //  2) 要求至少 3 个词，进一步避开感叹开头。
      rest = rest.replace(/^\s*(?:please\s+)?(?:choose|select|complete|fill|listen|circle|match|tick|write|read|look|answer|put|pick)\b[^.。:：!?？！]*[.。:：]\s*(?:[—–-]\s*)?/i, function(mm) {
        if ((mm.match(/[^.\s]+/g) || []).length < 3) return mm;   // 太短，不是指令句
        // v149：带空位（___）的句子是题目本体，不是指令 —— "Put the toys
        // into two ___ ." 整句会被当指令吞掉，孩子看不到题、TTS 不读、
        // 门禁也不锁。有横杠就绝不进指令区。
        if (/_{2,}/.test(mm)) return mm;
        instr += (instr ? ' ' : '') + mm.trim(); return ' ';
      });
    }
    return { instr: instr.trim(), rest: rest.trim(), hint: hint.trim() };
  },

  // 学生界面的题干排版：指令一行（灰色小字）、英文题目另起一行（正文）、
  // 中文提示再一行（橙色小字）。中文题干没有指令，原样一行。
  _stemHtml(text) {
    if (!text) return '';
    var p = this._stemParts(text);
    if (!p.instr && !p.hint) return String(text);   // 没什么可拆的，保持原样
    var html = '';
    if (p.instr) html += '<div class="q-instr">' + p.instr + '</div>';
    if (p.rest)  html += '<div class="q-main">' + p.rest + '</div>';
    if (p.hint)  html += '<div class="q-hint">' + p.hint + '</div>';
    return html;
  },

  // Inline silent WAV (~0.1s) — used to unlock the audio element inside a
  // user gesture WITHOUT any network request. Works offline, instant, and
  // can't be blocked by third-party TTS endpoints.
  SILENT_WAV: 'data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA',

  // ===== Date helpers (homework dates) =====
  // Monday=0 .. Sunday=6
  getTodayWeekdayIdx() {
    return (new Date().getDay() + 6) % 7;
  },
  // Returns array of 7 Date objects (Mon..Sun) for the given week offset
  // (0 = this week, 1 = next week)
  getWeekDates(weekOffset) {
    var now = new Date();
    var monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    monday.setDate(monday.getDate() - ((now.getDay() + 6) % 7) + (weekOffset || 0) * 7);
    var dates = [];
    for (var i = 0; i < 7; i++) {
      var d = new Date(monday);
      d.setDate(monday.getDate() + i);
      dates.push(d);
    }
    return dates;
  },
  formatDateCn(d) {
    return (d.getMonth() + 1) + '月' + d.getDate() + '日';
  },
  // Format a full date label for a homework day, e.g. "周一 · 8月24日"
  getDayDateLabel(dayIdx, weekOffset) {
    if (dayIdx < 0 || dayIdx > 6) return '';
    var d = this.getWeekDates(weekOffset || 0)[dayIdx];
    return this.formatDateCn(d);
  },
  // Is the given day index (of given week) actually today?
  isDayToday(dayIdx, weekOffset) {
    if (weekOffset) return false;
    return dayIdx === this.getTodayWeekdayIdx();
  },

  loadVoices() {
    if (!window.speechSynthesis) return;
    const load = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        this.state.voices = voices;
      }
    };
    load();
    window.speechSynthesis.onvoiceschanged = load;
    setTimeout(load, 500);
    setTimeout(load, 1500);
    setTimeout(load, 3000);
  },

  // Unlock audio on mobile (must be called from user gesture)
  enableAudio() {
    this.state.audioEnabled = true;
    this._ttsUnlocked = true;
    // Unlock Web Audio API context (for sound effects)
    var ctx = this._getAudioCtx();
    if (ctx && ctx.state === 'suspended') { ctx.resume(); }
    // Unlock the persistent audio element within user gesture
    // Uses an inline silent WAV (no network dependency) for maximum reliability.
    var unlockEl = document.getElementById('tts-player');
    if (unlockEl) {
      unlockEl.src = this.SILENT_WAV;
      unlockEl.volume = 0;
      var p = unlockEl.play();
      if (p && p.then) {
        p.then(function() { unlockEl.volume = 1; }).catch(function() { unlockEl.volume = 1; });
      }
    }
    // Directly speak a test phrase - this call is within the user gesture context,
    // so audioEl.play() will unlock the persistent audio element on mobile
    this.speak('Hello! Welcome to Amy English class.', { onDone: () => { this.renderContent(); } });
  },

  // Main speak function - robust TTS with multiple fallbacks
  // Primary: Youdao TTS (works for both words and sentences, most reliable)
  // Fallback: Baidu TTS (secondary, for when Youdao fails)
  // -------------------------------------------------------------------------
  // TTS 预取 —— 治的是"新出来一道题，要干等它开口"。
  //
  // 原来每换一题才去 /api/tts 取音频：孩子看到题 → 安静一秒多 → 才开始读。
  // 现在题一渲染出来，就顺手把接下来几句的音频取回本地存成 blob，真正要读的
  // 时候直接播本地文件，起播几乎瞬时。取回来的按文本缓存，重听不再走网络。
  //
  // 两条纪律（都是踩过坑换来的）：
  //
  //   1. 取的时候排一条队，最多五句同时在路上，永远先取离当前进度最近的
  //      那几句。原先是把后面五屏一次全甩出去 —— 口语题一屏 5 句（题面 +
  //      四个选项）就是 25 个请求同时打过去，实测并发到 25 时排在后面的要
  //      6 秒才回来。而孩子点选项那一刻要的正是其中一两句，预取反倒成了
  //      拖慢它的原因。（实测 8 个并发时每句仍是 2.2–2.6s，和 3 个并发没差，
  //      所以定在 5：够宽松不会拖慢，又比 3 快六成 —— 进第一屏时五个格子
  //      的音频能一起到手。）
  //   2. 扔的时候按"离当前进度有多远"，不是按取回来的先后。原先是谁先取
  //      回来谁先被顶掉，而下一屏的音频恰好是这一轮里最先取回来的 —— 结果
  //      每一题都是刚预取好就被扔掉，孩子点下去只能重新等网络，看着就是
  //      "点读反应越来越慢"。
  // -------------------------------------------------------------------------
  TTS_PREFETCH_MAX: 30,          // 本地最多留三十句音频，超出的按下述顺序释放
  TTS_PREFETCH_AHEAD: 5,         // 往前预取几步
  TTS_PREFETCH_CONCURRENCY: 5,   // 预取请求同时在路上的上限

  // 示范读音的"音色偏好"（v95）。只有 AI 口语练习用 'cf'：家长反馈阿里云
  // 读英文"太烂了"，而这个模块整屏都是英文对话句，量又小（每天 5 题 ×
  // 三四句），用得起 Cloudflare Deepgram 的母语音色。额度用完时服务端会
  // 自动落回阿里云，客户端不用管。其它模块保持默认（阿里云，便宜）。
  _stepTtsPrefer(step) {
    return (step && step.kind === 'speaking') ? 'cf' : '';
  },

  // 本地音频缓存的键。同一句话在两种音色下是两段不同的音频，键必须分开，
  // 否则谁先取到谁就一直被播（孩子在口语屏听到阿里云的口音就是这么来的）。
  // 缓存键。prefer 是通道偏好（'cf'），voice 是角色音色（v166：f1/f2/m1/m2）。
  // 两者都必须进键 —— 同一句话换个音色就是另一段音频，混用会让男孩读出女声。
  _ttsKey(text, prefer, voice) {
    return (prefer ? prefer + '|' : '') + (voice ? 'v:' + voice + '|' : '') + text;
  },

  // 某一步会朗读的英文（和各个 step 渲染时读的是同一份文本）
  _stepSpeechText(steps, dayIdx, i) {
    var s = steps && steps[i];
    if (!s) return '';
    // 错词巩固屏：孩子落屏头一秒就会点单词听示范，提前把音频取好
    if (s.kind === 'review') return s.word || '';
    var day = HOMEWORK_DATA[dayIdx];
    var m = day && day.modules && day.modules[s.mi];
    if (!m) return '';
    if (s.kind === 'sentence') return this._splitSentences(m.passage)[s.si] || '';
    if (s.kind === 'translate') {
      var pairs = this._pairSentences(m);
      return (pairs && pairs[s.si] && pairs[s.si].en) || '';
    }
    if (s.kind === 'question') {
      var qq = m.questions && m.questions[s.qi];
      // v166：听力对话改由 _stepDialogTurns 按角色分段、带音色预取，这里不再
      // 整段预取一份单音色的 —— 那份音频没人会播（男女不分），只是白花字符。
      if (qq && qq.audio_text && this._dialogTurns(qq.audio_text).length > 1) return '';
      return this._questionSpeechText(m, qq);
    }
    // 完形填空逐句翻译（v126）：听的是填满空之后的完整句
    if (s.kind === 'cqtrans') {
      var cs = this._splitSentences(m.passage)[s.si] || '';
      return this._clozeFillSentence(m, cs, false) || cs;
    }
    // 完形填空一组：整句（所有空都填好）就是孩子要听和要读的那句
    if (s.kind === 'clozegroup') {
      var fq = m.questions && m.questions[s.qi];
      return fq ? this._buildReadSentence(m, fq) : '';
    }
    if (s.kind === 'speaking') {
      // v253：口语跟读示范音播的是「问句 + 正确答句」整句（见
      // _speakingReadSentence / startReadAlong），以前这里预取的只是单句
      // q.sentence —— 文本对不上，整句从没被预取过，孩子点「先听示范」时
      // 每次都要现场在线合成（cf 通道这类长句实测 12 秒+，iPad 上直接
      // 静默报「没声音」）。改成预取与示范音完全一致的拼接长句。
      // 正确答案文本不受选项乱序影响（shuffle 只换位置不换文本），所以
      // 预取发生在 render 之前也不会取错。
      var joined = this._speakingReadSentence(s.mi, s.qi, dayIdx);
      if (joined) return joined;
      var q = m.questions && m.questions[s.qi];
      return (q && (q.audio_text || q.sentence)) || '';
    }
    return '';
  },

  // 听力对话这一屏的「角色分段」（v166）。返回空数组 = 不是对话。
  _stepDialogTurns(steps, dayIdx, i) {
    var s = steps && steps[i];
    if (!s || s.kind !== 'question') return [];
    var day = HOMEWORK_DATA[dayIdx];
    var m = day && day.modules && day.modules[s.mi];
    var q = m && m.questions && m.questions[s.qi];
    if (!q || !q.audio_text) return [];
    var turns = this._dialogTurns(q.audio_text);
    return turns.length > 1 ? turns : [];
  },

  // v242：某一步读完后要接着念的听力问题（"Question: …"）。只有听力题、
  // 且确实有 audio_text（对话/短文原文）时才有，预取用它，避免现场合成。
  _stepListeningQuestionText(steps, dayIdx, i) {
    var s = steps && steps[i];
    if (!s || s.kind !== 'question') return '';
    var day = HOMEWORK_DATA[dayIdx];
    var m = day && day.modules && day.modules[s.mi];
    if (!m || m.type !== 'listening') return '';
    var q = m.questions && m.questions[s.qi];
    if (!q || !q.audio_text) return '';
    return this._listeningQuestionSpeech(q);
  },

  // 某一步"点了选项之后才会读"的句子。题面本身早就在预取了，但孩子
  // 点 ABCD 之后系统要读的是另外几句：口语模块读所选选项本身（对错
  // 都读），选择题模块读"题干+正确答案"拼成的整句。以前这些要等孩子
  // 点了才去现场生成音频，冷启动要干等好几秒；现在跟题面一起提前取好。
  _stepTapSpeechTexts(steps, dayIdx, i) {
    var s = steps && steps[i];
    if (!s) return [];
    var day = HOMEWORK_DATA[dayIdx];
    var m = day && day.modules && day.modules[s.mi];
    if (!m) return [];
    var out = [];
    if (s.kind === 'speaking') {
      var q = m.questions && m.questions[s.qi];
      if (q && q.options) {
        q.options.forEach(function(o) { if (o) out.push(String(o)); });
      }
    } else if (s.kind === 'question') {
      var q2 = m.questions && m.questions[s.qi];
      if (q2) {
        var rs = this._buildReadSentence(m, q2);
        if (rs) out.push(rs);
      }
    } else if (s.kind === 'clozegroup') {
      // 每个空选对后跟读的都是同一句填满后的完整句（一组共用一个跟读面板），
      // 所以只要取这一组第一空对应的那句就够。
      var fq0 = m.questions && m.questions[s.qi];
      if (fq0) {
        var grs = this._buildReadSentence(m, fq0);
        if (grs) out.push(grs);
      }
    } else if (s.kind === 'writingread') {
      // 这一屏的每一句都是孩子要点开听的，全部提前取好
      return this._writingSentences(m);
    }
    return out;
  },

  // 当前这一步通常正在播或刚要播，跳过它，只预取后面的。
  // 但当前这一屏"点了马上要读"的句子必须现在就手上有：孩子点它的那一刻
  // 不能再去网络要。听力题点错要立刻读所选句子、口语题点完选项要立刻读
  // 答句、写作朗读那一屏每一句都要点着听，都靠这一步兜住。
  prefetchUpcoming(steps, dayIdx, fromIdx) {
    if (!steps || typeof fetch !== 'function') return;
    var curStep = steps[fromIdx];
    var curPref = this._stepTtsPrefer(curStep);

    if (curStep) {
      var day0 = HOMEWORK_DATA[dayIdx];
      var cm = day0 && day0.modules && day0.modules[curStep.mi];
      var cq = cm && cm.questions && cm.questions[curStep.qi];
      var copts = (cq && cq.options) || [];
      for (var k = 0; k < copts.length; k++) {
        if (copts[k]) this.prefetchTts(String(copts[k]), fromIdx, curPref);
      }
      // v253：口语题干单句（「重新听」按钮播的就是它）也要按 cf 预取。
      // _stepSpeechText 在 speaking 分支返回的是拼接长句（示范音用的），
      // 单句和长句是两份不同的音频，别把这一份漏了。
      if (curStep.kind === 'speaking' && cq && cq.sentence) {
        this.prefetchTts(String(cq.audio_text || cq.sentence), fromIdx, curPref);
      }
      // 完形填空一组里的**每一个空**的选项都要预取（v126）——孩子在一屏里
      // 连选好几个空的答案，点错的选项也要立刻读出来，不能等。
      if (curStep.kind === 'clozegroup' && (curStep.qis || []).length) {
        for (var gi = 0; gi < curStep.qis.length; gi++) {
          var gq = cm && cm.questions && cm.questions[curStep.qis[gi]];
          var gopts = (gq && gq.options) || [];
          for (var gk = 0; gk < gopts.length; gk++) {
            if (gopts[gk]) this.prefetchTts(String(gopts[gk]), fromIdx, curPref);
          }
        }
      }
      // 当前屏自己的示范句也要：口语跟读的「先听一遍」读的是问句+答句整句，
      // 阅读逐句的听入口就是那句话本身 —— 孩子落在这屏的头几秒就会去点，
      // 不能等点了才现场生成。
      var curSay = this._stepSpeechText(steps, dayIdx, fromIdx);
      if (curSay) this.prefetchTts(curSay, fromIdx, curPref);
      // writingread 这一屏的句子孩子会一句句点着听，先全取回来
      var curTaps = this._stepTapSpeechTexts(steps, dayIdx, fromIdx);
      for (var n = 0; n < curTaps.length; n++) this.prefetchTts(curTaps[n], fromIdx, curPref);
      // 听力对话：当前这一屏的每个角色先取回来（带音色，各自一份）
      var curDlg = this._stepDialogTurns(steps, dayIdx, fromIdx);
      for (var cd = 0; cd < curDlg.length; cd++) {
        this.prefetchTts(curDlg[cd].text, fromIdx, '', curDlg[cd].voice);
      }
      // v242：听力原文读完后要接着读的问题（Question: …），也预先取好
      var curQSay = this._stepListeningQuestionText(steps, dayIdx, fromIdx);
      if (curQSay) this.prefetchTts(curQSay, fromIdx);
    }

    for (var i = fromIdx + 1; i <= fromIdx + this.TTS_PREFETCH_AHEAD; i++) {
      var pref = this._stepTtsPrefer(steps[i]);
      this.prefetchTts(this._stepSpeechText(steps, dayIdx, i), i, pref);
      var taps = this._stepTapSpeechTexts(steps, dayIdx, i);
      for (var j = 0; j < taps.length; j++) this.prefetchTts(taps[j], i, pref);
      // 听力对话：每个角色各取一份，带音色（见 _stepDialogTurns）
      var dlgs = this._stepDialogTurns(steps, dayIdx, i);
      for (var d = 0; d < dlgs.length; d++) {
        this.prefetchTts(dlgs[d].text, i, '', dlgs[d].voice);
      }
      // v242：读完后要接着念的问题（Question: …）一起预取
      var qs = this._stepListeningQuestionText(steps, dayIdx, i);
      if (qs) this.prefetchTts(qs, i);
    }
    this._ttsTrim();
  },

  // 把一句英文排进预取队列。stepIdx 是"这句话属于第几步"—— 取和扔都靠它
  // 排序：越靠近孩子当前这一步，越先取、越不容易被释放。
  // prefer 是音色偏好（'cf' = Cloudflare 母语音色，见 _stepTtsPrefer）。
  prefetchTts(text, stepIdx, prefer, voice) {
    var t = this._ttsText(text);
    if (!t) return;
    t = t.substring(0, 500).trim();
    var pref = prefer || '';
    var vc = voice || '';
    var key = this._ttsKey(t, pref, vc);
    // 单词/字母也要预取：词汇模块"先听一遍"是串行播 5~6 段（逐字母 + 整词），
    // 每段现场去取的话中间全是空档，孩子看着格子干等。现在统一走自家端点
    // （服务端在额度用完时会自动换道有道/百度），取回来存本地，点哪段秒播。

    this._ttsBlobs = this._ttsBlobs || {};
    this._ttsPending = this._ttsPending || {};
    this._ttsBlobStep = this._ttsBlobStep || {};

    var st = (typeof stepIdx === 'number') ? stepIdx
           : ((this.state && typeof this.state.stepIdx === 'number') ? this.state.stepIdx : 0);
    var prev = this._ttsBlobStep[key];
    // 同一句可能在好几屏里都要用，记最早的那一步：走过它才允许释放。
    this._ttsBlobStep[key] = (typeof prev === 'number') ? Math.min(prev, st) : st;

    if (this._ttsBlobs[key] || this._ttsPending[key]) return;      // 已经取到 / 正在路上
    var q = this._ttsQueue = this._ttsQueue || [];
    for (var i = 0; i < q.length; i++) {
      if (q[i].key === key) return;                                // 已经排在队里
    }
    q.push({ key: key, text: t, prefer: pref, voice: vc, step: st });
    this._ttsPump();
  },

  // 队列泵：没到并发上限就再放一句出去，每次挑队里"离当前进度最近"的那句。
  // 就近优先而不是先进先出，是为了保证孩子在看的这一屏永远排在最前面 ——
  // 后面几屏晚一点回来没关系，当前这一屏晚一点都不行。
  _ttsPump() {
    var q = this._ttsQueue = this._ttsQueue || [];
    this._ttsRunning = this._ttsRunning || 0;
    var self = this;
    while (this._ttsRunning < this.TTS_PREFETCH_CONCURRENCY && q.length) {
      var best = 0;
      for (var i = 1; i < q.length; i++) {
        if (q[i].step < q[best].step) best = i;
      }
      var job = q.splice(best, 1)[0];
      if (this._ttsBlobs[job.key]) continue;                    // 等的时候已经到手了
      this._ttsRunning++;
      this._ttsPending[job.key] = true;
      // 每句的 key/text/prefer 都要绑在这次请求自己的闭包里：循环里的 var 是
      // 共享的，回调异步跑起来时早就被下一次迭代覆盖了 —— 那会把取回来的
      // 音频记到别人的键上，孩子点读时本地永远没有，白预取一场。
      (function(job) {
        var u = '/api/tts?av=' + self.ttsVer()
              + '&text=' + encodeURIComponent(job.text)
              + (job.prefer ? '&prefer=' + encodeURIComponent(job.prefer) : '')
              + (job.voice ? '&voice=' + encodeURIComponent(job.voice) : '');
        fetch(u)
          .then(function(r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.blob(); })
          .then(function(b) {
            self._ttsBlobs[job.key] = URL.createObjectURL(b);
            self._ttsBlobOrder = self._ttsBlobOrder || [];
            self._ttsBlobOrder.push(job.key);
            self._ttsTrim();
          })
          .catch(function() {
            // 取不到就照旧走网络路径，孩子那边不用等、也不需要知道
          })
          .then(function() {
            delete self._ttsPending[job.key];
            self._ttsRunning--;
            self._ttsPump();
          });
      })(job);
    }
  },

  // 孩子正在等这一句（他刚点下去）—— 把它插到队头，别排在一堆预取后面。
  _ttsPrioritize(text, prefer, voice) {
    var q = this._ttsQueue;
    if (!q) return;
    var key = this._ttsKey(text, prefer || '', voice || '');
    for (var i = 0; i < q.length; i++) {
      if (q[i].key === key) { q[i].step = -999; this._ttsPump(); return; }
    }
  },

  _ttsQueued(text, prefer, voice) {
    var q = this._ttsQueue;
    if (!q) return false;
    var key = this._ttsKey(text, prefer || '', voice || '');
    for (var i = 0; i < q.length; i++) {
      if (q[i].key === key) return true;
    }
    return false;
  },

  // 读音网址的版本参数（v186 引入，v229 修正）。/api/tts 的响应头是一年
  // immutable，浏览器会把音频在本地缓存一整年 —— 换发音引擎后孩子刷新页面
  // 听到的还是老声音（家长 2026-11-06 实测），所以网址里得带个版本号。
  // 但 v186 直接拿 app-version 当它：每次发版（哪怕只改一行 UI）av 都变，
  // 浏览器把整年有效的读音**全部**判成新 URL，发完版第一遍又得逐句重新
  // 下载 —— 家长说的「更新完还是要读好几遍」有一半是这儿来的。
  // v229 改成独立的固定值：只有真的换发音引擎 / 音色时才手动 +1，
  // 常规发版不动音频缓存，刷新、重进、隔天打开都从磁盘直接出声。
  ttsVer() {
    // 这个值故意冻结在 228：线上已经用 av=228 缓存了全部读音，保持不动
    // 才能让这次发版**一份缓存都不作废**。它不是 app-version，别跟着升；
    // 只有换发音引擎 / 音色时才改成 229、230……让浏览器主动改道。
    return '228';
  },

  // 释放本地音频。扔的顺序不是"谁先取回来谁先走" —— 那正好会把孩子马上
  // 要用的那一句先扔掉（下一屏的音频最先取回、也最先被顶掉，结果每一题
  // 点下去都要重新等）。改成按"离当前进度多远"取舍：
  //   已经走过的屏 → 最先放； 还没到的屏 → 越远越先放； 当前这一屏 → 最后放。
  _ttsTrim() {
    var order = this._ttsBlobOrder;
    if (!order || order.length <= this.TTS_PREFETCH_MAX) return;
    var self = this;
    var cur = (this.state && typeof this.state.stepIdx === 'number') ? this.state.stepIdx : 0;
    var stepOf = function(t) {
      var s = self._ttsBlobStep && self._ttsBlobStep[t];
      return (typeof s === 'number') ? s : cur;
    };
    var rank = function(t) {
      var s = stepOf(t);
      if (s < cur) return 0;      // 已经走过：最先放
      if (s === cur) return 2;    // 正用着：最后放
      return 1;                   // 还没到：中间，越远越先放
    };
    var idx = order.map(function(_, i) { return i; });
    idx.sort(function(a, b) {
      var ra = rank(order[a]), rb = rank(order[b]);
      if (ra !== rb) return ra - rb;
      if (ra === 1) return stepOf(order[b]) - stepOf(order[a]);   // 远的先放
      if (ra === 0) return stepOf(order[a]) - stepOf(order[b]);   // 最旧的先放
      return a - b;                                               // 当前屏：按取回顺序
    });
    var drop = order.length - this.TTS_PREFETCH_MAX;
    var dead = {};
    for (var k = 0; k < drop && k < idx.length; k++) dead[idx[k]] = 1;
    var keep = [];
    for (var i2 = 0; i2 < order.length; i2++) {
      if (dead[i2]) { this._ttsDrop(order[i2]); continue; }
      keep.push(order[i2]);
    }
    this._ttsBlobOrder = keep;
  },

  _ttsDrop(t) {
    var u = this._ttsBlobs && this._ttsBlobs[t];
    if (this._ttsBlobs) delete this._ttsBlobs[t];
    if (this._ttsBlobStep) delete this._ttsBlobStep[t];
    if (u) { try { URL.revokeObjectURL(u); } catch (e) {} }
  },

  // Last resort: speechSynthesis (built-in, no network needed)
  speak(text, opts) {
    opts = opts || {};
    // 先过一遍「只读英文」的过滤：中文释义、答题提示在这里就被去掉了。
    // 一句里没有可读的英文，就直接当作读完 —— 门控该放行还是要放行，
    // 否则选项会一直锁着。
    var speakable = this._ttsText(text);
    if (!speakable) {
      this._showSpeakingIndicator(false);
      if (opts.onDone) opts.onDone();
      return;
    }
    text = speakable;

    // Stop any currently playing audio FIRST
    this._stopCurrentAudio();

    // Increment speak token — all async callbacks check this to detect
    // if they belong to a stale (superseded) speak() call
    this._speakToken = (this._speakToken || 0) + 1;
    var myToken = this._speakToken;

    this._showSpeakingIndicator(true);
    this._ttsCallback = opts.onDone || null;

    var self = this;
    var cleanText = text.substring(0, 500).trim();
    var encoded = encodeURIComponent(cleanText);
    // 音色偏好（v95）：'cf' = 先要 Cloudflare 的母语音色（AI 口语练习用）。
    // 缓存的键和请求参数都要跟着它走，否则会拿到另一条通道的旧音频。
    var prefer = opts.prefer || '';
    // 角色音色（v166）：听力对话里男孩/女孩/男人/女人各用各的嗓子。缓存键和
    // 请求参数都要跟着走，否则会拿到另一个角色的旧音频。
    var voice = opts.voice || '';
    var tkey = this._ttsKey(cleanText, prefer, voice);

    var audioEl = document.getElementById('tts-player');
    if (!audioEl) { audioEl = new Audio(); }
    this._applyRate(audioEl);

    self._currentAudio = audioEl;
    self._ttsDone = false;
    self._audioStarted = false;

    // v229：所有朗读统一走同源 /api/tts（worker 内部按文本分流：静态预生成
    // mp3 / 单字母转发有道 / 在线合成），第三方域名只留作兜底。
    // 以前按「句子走同源、单词走有道」分流，移动端跨域媒体经常被整个拦掉，
    // 逐字母拼读尤其只响第一个；同源响应带 immutable 一年缓存，音频落在
    // 浏览器磁盘上，刷新后第一题也能立刻出声，不用重新合成。
    var baidu  = 'https://fanyi.baidu.com/gettts?lan=en&text=' + encoded + '&spd=3&source=web';
    var ownTts = '/api/tts?av=' + self.ttsVer() + '&text=' + encoded
      + (prefer ? '&prefer=' + encodeURIComponent(prefer) : '')
      + (voice ? '&voice=' + encodeURIComponent(voice) : '');
    // 预取命中就直接播本地 blob —— 不用再等一次网络往返 + 模型生成。
    // 词汇模块的「先听一遍」要串行播 5~6 个字母 + 整词，逐段都命中本地
    // blob 才能一段接一段、中间不留空档。没命中也不再等预取，直接同源
    // 起播（见下面 v229 的说明）。
    var cachedTts = (self._ttsBlobs && self._ttsBlobs[tkey]) || null;
    // v229：单词 / 字母也改走同源 /api/tts。以前只有句子走同源，单词和
    // 「逐字母朗读 → 音节拼读」直连有道第三方域名 —— 移动端（微信 / UC /
    // 夸克内核）这类跨域媒体经常被整个拦掉，孩子只能一遍遍点🔊。同源响应
    // 带 immutable 一年缓存，音频落在浏览器磁盘上，刷新后第一题也能立刻
    // 出声。worker 端对单个字母仍会自己转发有道取音，所以字母读音不变。
    var ttsUrl      = cachedTts || ownTts;
    var fallbackUrl = baidu;

    var timeoutId = null;
    var absoluteTimeout = null;
    var synthFallbackCalled = false;
    var baiduTried = false;
    var baiduWatch = null;
    // v246：百度域名在微信 / UC 里常常「play() 成功但永远不响」。
    // 以前要干等到 12 秒绝对超时才转本地合成，孩子早就以为没声了。
    // 切到兜底源 4 秒还没真正起播，直接内建合成（断网也能读）。
    function armBaiduWatch() {
      if (baiduWatch) return;
      baiduWatch = setTimeout(function() {
        if (self._ttsDone || myToken !== self._speakToken || self._audioStarted) return;
        trySynthFallback();
      }, 4000);
    }

    function finishTTS() {
      if (self._ttsDone || myToken !== self._speakToken) return;
      self._ttsDone = true;
      if (timeoutId) { clearTimeout(timeoutId); timeoutId = null; }
      if (absoluteTimeout) { clearTimeout(absoluteTimeout); absoluteTimeout = null; }
      if (baiduWatch) { clearTimeout(baiduWatch); baiduWatch = null; }
      self._showSpeakingIndicator(false);
      self._currentAudio = null;
      if (self._ttsCallback) { self._ttsCallback(); self._ttsCallback = null; }
    }

    function trySynthFallback() {
      if (self._ttsDone || myToken !== self._speakToken || synthFallbackCalled) return;
      synthFallbackCalled = true;
      try {
        audioEl.onplaying = null;
        audioEl.onended = null;
        audioEl.onerror = null;
        audioEl.pause();
      } catch(e) {}
      if (!self._audioStarted) {
        self._speakWithSynthesis(cleanText, opts, myToken);
      } else {
        finishTTS();
      }
    }

    audioEl.onplaying = function() {
      if (myToken !== self._speakToken) return;
      self._applyRate(audioEl);          // src 换过之后某些浏览器会重置回原速
      self._audioStarted = true;
      if (timeoutId) { clearTimeout(timeoutId); timeoutId = null; }
    };

    audioEl.onended = function() {
      finishTTS();
    };

    // v246：播放中途被后台重绘 / 系统误暂停（不是播完、不是切题）→
    // 自动续播一次。「读着读着就没有声音」有一半是音频被 pause 掉，
    // 而不是真的播完了。_stopCurrentAudio 会把 onpause 摘掉，切题不受影响。
    audioEl.onpause = function() {
      if (self._ttsDone || myToken !== self._speakToken || !self._audioStarted) return;
      clearTimeout(self._ttsResumeTimer);
      self._ttsResumeTimer = setTimeout(function() {
        if (self._ttsDone || myToken !== self._speakToken || !self._audioStarted) return;
        try { var p = audioEl.play(); if (p && p.catch) p.catch(function(){}); } catch (e) {}
      }, 150);
    };

    audioEl.onerror = function() {
      if (self._ttsDone || myToken !== self._speakToken) return;
      if (!self._audioStarted) {
        // Try Baidu as secondary fallback before speechSynthesis
        if (!baiduTried) {
          baiduTried = true;
          try {
            audioEl.src = fallbackUrl; armBaiduWatch();
            audioEl.load();
            audioEl.play().catch(function() { trySynthFallback(); });
          } catch(e) { trySynthFallback(); }
        } else {
          trySynthFallback();
        }
      }
    };

    // If stalled (loading hangs), try Baidu then speechSynthesis
    audioEl.onstalled = function() {
      if (self._ttsDone || myToken !== self._speakToken || self._audioStarted) return;
      if (!baiduTried) {
        baiduTried = true;
        try {
          audioEl.src = fallbackUrl; armBaiduWatch();
          audioEl.load();
          audioEl.play().catch(function() { trySynthFallback(); });
        } catch(e) { trySynthFallback(); }
      } else {
        trySynthFallback();
      }
    };

    // v229：开播动作收进函数只是为了「同源重试一次」，不再等预取。
    // 预取在后台照常跑，命中时 cachedTts 已经是本地 blob；没命中就直接
    // 用同源 URL 同步起播（响应 immutable 一年，浏览器磁盘缓存兜着）。
    function startPlayback() {
      if (self._ttsDone || myToken !== self._speakToken) return;
      var sameOriginRetried = false;

      // 兜底：同源没起来，才退百度 / 内建合成。
      function goFallback() {
        if (self._ttsDone || myToken !== self._speakToken) return;
        if (!baiduTried) {
          baiduTried = true;
          try {
            audioEl.src = fallbackUrl; armBaiduWatch();
            audioEl.load();
            var p = audioEl.play();
            if (p && p.then) {
              p.then(function() {
                if (myToken !== self._speakToken) return;
                self._audioStarted = true;
                if (timeoutId) { clearTimeout(timeoutId); timeoutId = null; }
              }).catch(function() { trySynthFallback(); });
            }
          } catch(e) { trySynthFallback(); }
        } else {
          trySynthFallback();
        }
      }

      // v229：连播 / 换题时，上一次的 load() 常常把这一次的 play() 打断
      // （AbortError），并不是真的没权限。先对同一个同源地址重试一次再
      // 谈兜底 —— 以前一拒就跳第三方域名，手机上第三方更容易整个被拦。
      // 注意：起播必须同步发起，attemptPlay 里绝不夹 setTimeout。
      function attemptPlay(url) {
        if (self._ttsDone || myToken !== self._speakToken) return;
        audioEl.src = url;
        audioEl.load(); // Safari / 各内核：换 src 之后必须 load()
        self._applyRate(audioEl);
        var playPromise = audioEl.play();
        if (playPromise && typeof playPromise.then === 'function') {
          playPromise.then(function() {
            if (myToken !== self._speakToken) return;
            self._audioStarted = true;
            if (timeoutId) { clearTimeout(timeoutId); timeoutId = null; }
          }).catch(function() {
            if (self._ttsDone || myToken !== self._speakToken) return;
            if (!sameOriginRetried) {
              sameOriginRetried = true;
              try { attemptPlay(ttsUrl); } catch(e) { goFallback(); }
            } else {
              goFallback();
            }
          });
        }
      }

      attemptPlay(ttsUrl);

      // v238：同源"还在加载中"时别急着切百度。百度域名在移动端（微信 /
      // UC / 夸克）常被整个拦掉，切过去等于彻底没声 —— 这正是家长反复
      // 报的"点了系统发音却不出声"。静态表命中是毫秒级，只有没命中的
      // 冷文本才走在线合成；给同源再多一轮（累计约 5 秒），确实卡住才
      // 走兜底。绝对超时仍是 7 秒，最坏情况不会比修复前更久。
      var safetyTries = 0;
      var safetyCheck = function () {
        if (self._ttsDone || self._audioStarted || myToken !== self._speakToken) return;
        var loading = false;
        try { loading = audioEl.networkState === 1 || audioEl.networkState === 2; } catch (e) {}
        // v239：家长实测同源音频在网络波动时会到 10~25 秒（Gary / Harvey
        // 都卡在"点了没声"）。原来只多等一轮（累计 5 秒）就切百度，
        // 而百度域名在微信 / UC 常被整个拦掉 —— 等于彻底静默。
        // 改为最多多等三轮（累计 10 秒），期间只要还在加载就继续等；
        // 配合 SW 对 /api/tts 的独立缓存，第二次起同一句就是毫秒级。
        if (loading && safetyTries++ < 3) {
          timeoutId = setTimeout(safetyCheck, 2500);
          return;
        }
        goFallback();
      };
      timeoutId = setTimeout(safetyCheck, 2500);
    }

    // v229：起播绝不等预取 —— play() 必须留在触发它的那次手势的同步栈里。
    // 以前这句若还在预取队列，会用 setTimeout 轮询最多 2.5 秒再播；一旦
    // 出了手势栈，iOS / 微信 / UC 会以 autoplay 为由直接静音，孩子只能
    // 再点一次，而第二次音频已躺在本地才响 —— 这正是「点一下没声音、
    // 要读好几遍」的根因。预取照常后台跑，只用于下次点同一句时命中
    // 本地 blob，不再挡住这一次出声；刷新清掉内存缓存也不再拖慢首播。
    startPlayback();

    // v239：绝对超时 7 → 12 秒。家长实测弱网下同源静态音频也要 10 秒以上，
    // 7 秒就 finishTTS() 会把"其实还在下载"的播放判成失败并弹🔇。
    // v240：加最后一道保险 —— 12 秒还没出声，说明网络音源（同源 / 百度）
    // 全挂了，此时强制走浏览器本地合成（断网也能读），保证学生**总能听到**。
    // 只有连本地合成都试过仍无声，才明确提示失败，绝不静默收场。
    absoluteTimeout = setTimeout(function() {
      if (self._ttsDone || myToken !== self._speakToken) return;
      if (!self._audioStarted) {
        // v263：Jerry 那台平板确实在出声，但 onplaying 事件就是不回（安卓
        // WebView 常见）。12 秒一到旧代码就往后台报“没声音”，老师端一直挂着
        // 🔇。播放器的 currentTime / paused 是更硬的证据：只要它在走，就按
        // 已经播出来处理，绝不误报，也不再叠加一次本地合成。
        var reallyPlaying = false;
        try {
          reallyPlaying = (audioEl && (audioEl.currentTime > 0.05 || !audioEl.paused));
        } catch (e) {}
        if (reallyPlaying) {
          self._audioStarted = true;
          if (timeoutId) { clearTimeout(timeoutId); timeoutId = null; }
          finishTTS();
          return;
        }
        if (!synthFallbackCalled) {
          trySynthFallback();   // 内部转 _speakWithSynthesis，由它管理结束与回调
          return;
        }
        // 内建合成已经开始说，同样是“有声音”，别再误报。
        var synthLive = false;
        try { synthLive = !!(window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)); } catch (e) {}
        if (synthLive) { finishTTS(); return; }
        self.showToast('🔇 语音播放失败，可点击🔊按钮重试', 'warn');
        // v244：这台设备真的没出声，后台记一笔（学生 + 设备 + 这句文本）。
        self._issue('tts_no_sound', cleanText, { stepKind: 'tts', question: cleanText });
      }
      finishTTS();
    }, 12000);
  },

  _stopCurrentAudio() {
    // Increment speak token to invalidate ALL pending async callbacks
    // (audio element events AND speechSynthesis events) from previous calls
    this._speakToken = (this._speakToken || 0) + 1;
    this._ttsDone = true;
    this._audioStarted = false;
    
    if (this._currentAudio) {
      try { 
        this._currentAudio.onplaying = null;
        this._currentAudio.onended = null;
        this._currentAudio.onerror = null;
        this._currentAudio.onstalled = null;
        this._currentAudio.onpause = null;   // v246：别让旧句子被自动续播
        this._currentAudio.pause(); 
      } catch(e) {}
      this._currentAudio = null;
    }
    // v228：只对"确实起过内建合成"的那一路 cancel —— 以前每一次 speak()
    // 都无条件 cancel，手机上这是一次浏览器级同步调用；看图听音一屏连播时
    // 反复 cancel 会把主线程拖住。没起过合成就别碰它。
    if (this._synthActive && window.speechSynthesis) {
      this._synthActive = false;
      try { window.speechSynthesis.cancel(); } catch(e) {}
    }
  },

  // speechSynthesis fallback (built into browser, no network needed)
  // token parameter ensures we only fire callbacks for the CURRENT speak() call
  _speakWithSynthesis(text, opts, token) {
    var self = this;
    var myToken = token || self._speakToken;
    if (!window.speechSynthesis) {
      this._showSpeakingIndicator(false);
      if (myToken === self._speakToken && self._ttsCallback) { self._ttsCallback(); self._ttsCallback = null; }
      return;
    }

    try {
      // v228：只在真要起内建合成时才 cancel（_stopCurrentAudio 现在靠这个标记
      // 决定要不要 cancel）—— 别让每次普通 <audio> 朗读都去拖一次浏览器主线程。
      window.speechSynthesis.cancel();
      this._synthActive = true;
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = opts.rate || this.SYNTH_RATE;
      u.pitch = 1.0;
      u.volume = 1.0;

      // Load voices if needed
      if (this.state.voices.length === 0) {
        this.state.voices = window.speechSynthesis.getVoices() || [];
      }

      // Pick best available natural voice (auto-assign)
      var voices = this.state.voices;
      var voicePrefs = [
        'Microsoft Aria Online', 'Microsoft Jenny Online', 'Microsoft Aria', 'Microsoft Jenny',
        'Google US English', 'Samantha', 'Microsoft Zira',
        'Microsoft Guy Online', 'Microsoft Davis Online', 'Microsoft Guy', 'Microsoft Davis',
        'Karen', 'Moira', 'Tessa', 'Daniel', 'Alex'
      ];
      var chosen = null;
      for (var i = 0; i < voicePrefs.length; i++) {
        chosen = voices.find(function(v) { return v.name && v.name.indexOf(voicePrefs[i]) >= 0; });
        if (chosen) break;
      }
      if (!chosen) chosen = voices.find(function(v) { return v.lang && v.lang.indexOf('en') === 0; });
      if (chosen) u.voice = chosen;

      u.onend = function() {
        self._synthActive = false;
        // Only fire if this is still the current speak call
        if (myToken !== self._speakToken) return;
        self._showSpeakingIndicator(false);
        if (self._ttsCallback) { self._ttsCallback(); self._ttsCallback = null; }
      };
      u.onerror = function() {
        self._synthActive = false;
        // Only fire if this is still the current speak call
        if (myToken !== self._speakToken) return;
        self._showSpeakingIndicator(false);
        if (self._ttsCallback) { self._ttsCallback(); self._ttsCallback = null; }
      };

      // Timeout: if speech doesn't start in 3 seconds, call callback
      var started = false;
      u.onstart = function() {
        if (myToken !== self._speakToken) return;
        started = true;
        self._audioStarted = true; // synthesis is producing sound — don't fire the "failed" toast
      };
      setTimeout(function() {
        if (myToken !== self._speakToken) return;
        if (!started) {
          self._synthActive = false;
          self._showSpeakingIndicator(false);
          if (self._ttsCallback) { self._ttsCallback(); self._ttsCallback = null; }
        }
      }, 3000);

      window.speechSynthesis.speak(u);
    } catch(e) {
      this._synthActive = false;
      this._showSpeakingIndicator(false);
      if (myToken === self._speakToken && self._ttsCallback) { self._ttsCallback(); self._ttsCallback = null; }
    }
  },

  // Show/hide speaking indicator
  _showSpeakingIndicator(show) {
    var indicators = document.querySelectorAll('.auto-read-badge');
    indicators.forEach(function(el) {
      if (show) {
        el.classList.add('speaking');
        el.innerHTML = '<svg class="icon icon-sm speaking-anim"><use href="#i-sound"/></svg> \u6b63\u5728\u6717\u8bfb\u2026';
      } else {
        el.classList.remove('speaking');
        el.innerHTML = '<svg class="icon icon-sm"><use href="#i-check"/></svg> \u6717\u8bfb\u5b8c\u6210';
      }
    });
  },

  // ===== Global toast notification (non-blocking) =====
  _toastTimer: null,
  showToast(msg, type) {
    var t = document.getElementById('app-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'app-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.className = 'app-toast show' + (type ? ' ' + type : '');
    if (this._toastTimer) clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(function() {
      t.classList.remove('show');
    }, 3000);
  },

  // ===== 平台统一规则：先听完，才能读 ====================================
  //
  // 凡是要求孩子朗读的地方（整句跟读、逐句跟读、写作朗读、字母/音节拼读、
  // 错词重读），都要先把那句的示范听完整才解锁。理由很实在：没听过就开口，
  // 读出来的是孩子自己"想当然"的音，越读越偏，纠正的成本比一开始就听高得多。
  //
  // 全平台只走一条路，不给每个面板各写一套：
  //   1. 渲染时朗读控件加 data-gate="<区域id>"，锁着的再带 class="gate-locked"；
  //   2. 区域里放一颗 <button class="gate-listen" data-gate data-say="示范内容">，
  //      点它 → 播示范 → 播完调 _gateUnlock 把该区域点亮；
  //   3. 全局在**捕获阶段**监听 pointerdown/touchstart/mousedown：凡是撞上带
  //      data-gate 且还没解锁的朗读控件，就地拦下（preventDefault +
  //      stopPropagation）。内联的 onpointerdown 和按钮自己的 touchstart 都还
  //      没轮到执行，录音压根不会启动 —— 不会留下"录了一半被掐断"的脏状态。
  _gates: {},

  // 周号：多周轮换后，key 要按周分段（和 Api._weekTag 同一套规则）。
  _weekIdx() {
    return (typeof HOMEWORK_WEEK_IDX === 'number') ? HOMEWORK_WEEK_IDX : 0;
  },
  _weekTag() {
    const w = this._weekIdx();
    return w > 0 ? '_w' + w : '';
  },

  // v161：班级视图（打卡监控 / 成绩分析 / 完成率对比）的打卡记录**只认后台
  // 确认过的**（_mergeCloudCheckins 打了 fromCloud 标记的）。
  //
  // 2026-10-28 家长要求：「无论怎么更新，所有端口看到的数据永远一样」。
  // 本机 localStorage 里那份可能是旧版本残留、别的账号登录时留下的、或者
  // 老师预览时点出来的 —— 掺进班级统计里，手机和电脑就会各看各的。班级
  // 层面的唯一可信来源是 D1 后台：一台设备上报，所有设备拉到的都是同一份。
  // （学生看自己进度的「我的打卡」不受影响，本机未上传的进度照常显示。）
  // 本周入口（历史名字不动，所有老调用点照旧走这里）。
  _clsCk(sid, di) { return this._clsCkWeek(sid, di, 0); },

  _clsCkWeek(sid, di, weekOffset) {
    // v161：只读云端纯档（_mergeCloudCheckins 维护的 state.cloudCheckins），
    // 不再从混合的 state.checkins 里挑 fromCloud —— 那样会被"本机更优"的
    // 合并规则挡住：本机有一条旧残留，后台的真实记录反而进不来。
    const cloud = this.state.cloudCheckins || {};
    const w = this._weekIdx() + (weekOffset || 0);
    const tag = w > 0 ? '_w' + w : '';
    const suffix = tag + '_d' + di;
    const direct = cloud[sid + suffix];
    if (direct) return direct;
    // v263：同一个孩子换手机会留下多个 s<时间戳> 编号；后台行已经按手机号 /
    // 姓名认领到名单号，但游戏页 / 老师端拿到的 sid 可能是另一台设备的旧号。
    // 按同一把认领规则把等价编号的卡取过来，谁更完整听谁的 —— 不能因为设备
    // 号换了就把“已打卡”看成“没打卡”。
    const me = (this.state.students || []).find(s => s.id === sid)
      || (this.state.students || []).find(s => s.phone === this.state.phone);
    const canon = this._rosterIdFor(sid, me && me.name, me && me.class, me && me.phone);
    let best = null;
    Object.keys(cloud).forEach(k => {
      if (k.length <= suffix.length || k.slice(-suffix.length) !== suffix) return;
      const r = cloud[k];
      if (!r) return;
      const rid = this._rosterIdFor(r.studentId, r.studentName, r.studentClass, r.studentPhone);
      if (rid !== canon) return;
      if (!best || this._ckRecBetter(r, best)) best = r;
    });
    return best;
  },

  // ===== v189：打卡表的"实时"三件套 =====================================
  //
  // 家长 2026-11-08：「Gary 那一行周一到周日全是叉，其他小孩的数据没同步
  // 过来……无论他打没打卡都要显示每天的实时数据，什么时候登录都要和当下的
  // 数据对上。比如周一有 5 个学生打卡，那就显示 5 个。」
  //
  // 三个毛病一起修：
  //   ① 表格里只有 ✓/✗ 两态，看不出"当天到底几个人打了卡"——补一行
  //      「当天打卡 n/总人数」，每个孩子、每台设备看到的数字都一样；
  //   ② ✗ 分不清"没打"和"这几天还没到"——周一登录时，周二到周日的 ✗ 是假的；
  //   ③ 只画一次就不管了——现在进页面拉、停在页面上每 60 秒再拉一次、
  //      回到前台也拉，拉到新数据立刻重画（见 _pullCloudCheckins/startAutoSync）。

  // 这一列是过去、今天、还是还没到？（本周以外一律按"没到"处理）
  _ckDayPhase(di, weekOffset) {
    const off = weekOffset || 0;
    if (off > 0) return 'future';
    if (off < 0) return 'past';
    const t = this.getTodayWeekdayIdx();
    if (di === t) return 'today';
    return di < t ? 'past' : 'future';
  },

  // 一个格子的内容。done=✓、答了一部分=◐（带已答/总题数）、
  // 没记录且这一天已经过了=✗、还没到=·（灰点，不算欠作业）。
  _ckCell(ck, di, weekOffset) {
    if (ck) {
      if (ck.done) {
        return '<span class="checkin-dot done" title="已完成'
          + (ck.time ? ' · ' + this._escHtml(ck.time) : '')
          + (ck.correctRate ? ' · 正确率 ' + ck.correctRate + '%' : '') + '">✓</span>';
      }
      const prog = (ck.answered || 0) + '/' + (ck.total || 0);
      return '<span class="checkin-dot partial" title="已答 ' + prog + ' 题">◐</span>';
    }
    if (this._ckDayPhase(di, weekOffset) === 'future') {
      return '<span class="checkin-dot future" title="还没到这一天">·</span>';
    }
    return '<span class="checkin-dot undone" title="后台没有这一天的记录">✗</span>';
  },

  // 每一天：几个人打了卡（done）、几个人正在做（partial）、一共几个人。
  _ckDayCounts(roster, di) { return this._ckDayCountsWeek(roster, di, 0); },

  _ckDayCountsWeek(roster, di, weekOffset) {
    let done = 0, part = 0, rated = 0, rateSum = 0;
    (roster || []).forEach(s => {
      const ck = this._clsCkWeek(s.id, di, weekOffset);
      if (!ck) return;
      if (ck.done) done++;
      else part++;
      if (ck.correctRate) { rateSum += ck.correctRate; rated++; }
    });
    return {
      done: done, part: part, total: (roster || []).length,
      rate: rated ? Math.round(rateSum / rated) : 0,
    };
  },

  // 表格最后一行：当天打卡 n/总人数。这一行就是家长要的那个"5"。
  // tail = 末尾那几列（老师端是「总完成 / 平均正确率」，学生端是「完成率」）。
  _ckCountRow(roster, tail, weekOffset) {
    let html = '<tr class="ck-count-row"><td>当天打卡</td>';
    HOMEWORK_DATA.forEach((d, di) => {
      const c = this._ckDayCountsWeek(roster, di, weekOffset);
      const future = this._ckDayPhase(di, weekOffset) === 'future';
      const empty = !c.done && !c.part;
      html += '<td title="' + d.day_cn + '：已打卡 ' + c.done + ' 人'
        + (c.part ? '，进行中 ' + c.part + ' 人' : '') + '">'
        + (future && empty
            ? '<span class="ck-num zero">·</span>'
            : '<b class="ck-num">' + c.done + '</b><span class="ck-of">/' + c.total + '</span>'
              + (c.part ? '<i class="ck-part">+' + c.part + '◐</i>' : ''))
        + '</td>';
    });
    (tail || ['']).forEach(cell => { html += '<td>' + cell + '</td>'; });
    return html + '</tr>';
  },

  // 顶上的"数据是几点的"条 + 手动刷新。老师端和学生端都用同一条。
  _ckLiveStrip() {
    const at = this._ckPullAt || 0;
    let when = '';
    if (at) {
      const d = new Date(at);
      when = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }
    let html = '<div class="card mb-16 ck-live">';
    html += '<div class="sync-head"><span class="sync-title">📡 实时数据 · 来自后台</span>';
    html += '<button class="btn btn-outline btn-sm" onclick="App.refreshLive(this)">🔄 刷新</button></div>';
    html += '<div class="sync-line">' + (when
      ? '这份表是 <b>' + when + '</b> 从后台拉下来的'
      : '正在从后台拉取…')
      + '；停在页面上每 60 秒自动刷新一次。</div>';
    html += '</div>';
    return html;
  },

  // 手动刷新：拉完就重画，不靠"数据有没有变"来决定画不画。
  async refreshLive(btn) {
    const label = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = '⏳ 同步中…'; }
    try {
      const scope = this.state.currentTab === 'myprogress' ? 'me' : 'class';
      await this._pullCloudCheckins(scope);
      this.renderContent();
      this.showToast('✅ 已同步到最新数据');
    } catch (e) {
      if (btn) { btn.disabled = false; btn.textContent = label; }
      this.showToast('⚠️ 同步失败，再试一次就好');
    }
  },

  // v134：把「当前生效的一周」对齐到该对齐的那一周。
  //
  // 只有老师、且**正停在预览页**时才切到别的周；其它一切情况都强制回到本周。
  // 所以这不是"设一次状态"，而是**每次渲染都重新宣告一次** —— 中途抛错、
  // 没走到恢复那一步也没关系，下一帧自己纠正。
  //
  // 判定挂的是 currentTab，不是 previewDay：老师只要切走标签，周次立刻还原。
  // （挂 previewDay 会留个坑 —— 切回周计划时 previewDay 还在，周计划就会
  //  把下周的题当成本周的显示，正好是这次要修的那个毛病。）
  _syncWeekData() {
    if (typeof hwSetActiveWeek !== 'function') return;   // 老缓存里没有，不动
    hwSetActiveWeek(this._previewWeekOffset());
    // v198：换周后 HOMEWORK_DATA 会被重新赋值，game.js 读的是 window 上那份，
    // 这里同步一下，游戏不会还用上一周的词。
    if (typeof window !== 'undefined') window.HOMEWORK_DATA = HOMEWORK_DATA;
  },

  // 当前应该生效的周偏移。0 = 本周。
  _previewWeekOffset() {
    if (!this.isTeacher()) return 0;
    if (this.state.currentTab !== 'preview') return 0;
    return this.state.previewWeek || 0;
  },

  // 老师此刻是不是真的在预览舞台上（学生端永远 false）
  _inPreview() {
    return this.isTeacher() && this.state.currentTab === 'preview';
  },

  _gateOpen(gid) { return !!this._gates[gid]; },

  // 门禁 id 统一从这里出，**必须带"第几天"**：题号 mi/qi 在不同天是重复的，
  // 只用题号的话，孩子切到另一天的同一题会被当成"已经听过了"，门就白设了。
  _gid(prefix) {
    const rest = Array.prototype.slice.call(arguments, 1);
    return prefix + '@' + this.state.currentDay + ':' + rest.join('-');
  },

  // 解锁一个区域：把手底下所有挂着同一 gid 的控件点亮。
  _gateUnlock(gid) {
    if (!gid) return;
    this._gates[gid] = true;
    // v217：示范放完了，"正在读…"的临时标记要摘掉，否则按钮会一直停在
    // 那句话上（_syncGates 见到这个标记就跳过改字）。
    document.querySelectorAll('[data-gate="' + gid + '"][data-gate-painting]').forEach(function(el) {
      el.removeAttribute('data-gate-painting');
    });
    this._syncGates();
  },

  // v184（家长 2026-11-05「有的必须听完，有的不用听完也能读」）：门禁按
  // 「这一次看到这道题」算 —— 面板渲染前先摘旧锁。
  // 病根：_gates 一旦解锁就整场会话有效，_syncGates 每次重渲染都把门重新
  // 打开 —— 孩子退出一道题再进来（或做完了回头重看），门是开的，不听示范
  // 直接就能录。第一次做要听、回头再做不用听，这就是"时灵时不灵"。
  // 现在每个挂门禁的渲染入口（跟读面板/口语/翻译屏/逐句/连读/作文朗读/纠错）
  // 都先 _gateReset：开门只剩两条路 —— 听完示范 onDone（点 🔊 或落屏自动播），
  // 或调用方明确的"示范刚播过、立即开门"。
  _gateReset(gid) {
    if (!gid) return;
    delete this._gates[gid];
  },

  // 按当前 _gates 把（可能刚重建过的）DOM 重新点亮一遍。
  // 面板每次重渲染都是新节点，带上 gate-locked，所以渲染后要 sync 一次，
  // 免得"已经听过了却还是灰的"。
  _syncGates(root) {
    const scope = root || document;
    const self = this;
    scope.querySelectorAll('[data-gate]').forEach(function(el) {
      const isListen = el.classList.contains('gate-listen') || el.getAttribute('data-listen') === '1';
      if (!isListen) {
        // v243：已经读通过的按钮别再被门禁改回「🎤 点我读」。截图里孩子明明
        // 100 分通过、按钮却是绿的「点我读」，就是 MutationObserver 调
        // _syncGates 把「✅ 已通过」按 data-read-label 重写了 —— 孩子以为
        // 还没做完，反复点、以为卡住。通过态由 _setHoldReadUI 说了算。
        if (el.getAttribute('data-read-done') === '1') return;
        // 正在放示范的那一下不动它 —— 否则 MutationObserver 会把「🔊 正在读…」
        // 立刻改回「先听一遍」，孩子看不到任何进展。
        if (el.getAttribute('data-gate-painting') === '1') return;
        const gid = el.getAttribute('data-gate');
        const open = !!self._gates[gid];
        if (open) el.classList.remove('gate-locked');
        else el.classList.add('gate-locked');
        // v217（家长 2026-11-20）：跟读按钮要有**两副脸**。
        // 以前没听完只是变灰，字还是"点一下跟读"，孩子不知道为什么不理他，
        // 就一直点、点到自己刷新页面。现在没听完写「先听一遍，再跟读」，
        // 听完了才换成「点一下跟读」并变实心 —— 家长原话："全部听完才能亮起来"。
        // 只在文字真的不一样时才写：textContent 每次赋值都会产生新的子节点，
        // 无条件写会把这个 MutationObserver 自己喂成死循环。
        const lbl = el.getAttribute('data-read-label');
        if (lbl) {
          const want = open ? lbl : (el.getAttribute('data-lock-label') || '先听一遍，再跟读');
          if (el.textContent !== want) el.textContent = want;
        }
        return;
      }
      // 听入口一出现就把它要播的东西预取好：孩子点「先听一遍」时音频应该
      // 已经在本地了，点下去就是 0 延迟，而不是现场等网络生成那两三秒。
      // prefetchTts 自带去重，这里反复触发也不会重复发请求。
      const pref = el.getAttribute('data-prefer') || '';
      const seq = el.getAttribute('data-seq');
      if (seq) {
        seq.split('|').forEach(function(item) { if (item) self.prefetchTts(item, undefined, pref); });
      } else {
        const say = el.getAttribute('data-say');
        if (say) self.prefetchTts(say, undefined, pref);
      }
    });
  },

  // 没听就想读 → 抖一下 + 说清楚该点哪儿（不弹窗打断，只用一条轻提示）
  _gateNudge(gid) {
    const now = Date.now();
    if (this._gateNudgeAt && now - this._gateNudgeAt < 900) return;   // 一次手势别提示两遍
    this._gateNudgeAt = now;
    let msg = '';
    document.querySelectorAll('[data-gate="' + gid + '"]').forEach(function(el) {
      if (el.classList.contains('gate-listen') || el.getAttribute('data-listen') === '1') return;
      // 允许各个界面自己写提示语：v137 翻译屏要用"先听英文再说中文"，
      // 跟读屏用默认那句，两种场景一句话说不清。
      if (!msg && el.getAttribute('data-nudge')) msg = el.getAttribute('data-nudge');
      el.classList.add('gate-shake');
      setTimeout(function() { el.classList.remove('gate-shake'); }, 460);
    });
    // 顺手把"该点哪儿"指出来：专用按钮，或者本身就是句子的那个听入口
    const listen = document.querySelector('.gate-listen[data-gate="' + gid + '"], [data-gate="' + gid + '"][data-listen="1"]');
    if (listen) {
      listen.classList.add('gate-hint-glow');
      setTimeout(function() { listen.classList.remove('gate-hint-glow'); }, 1250);
    }
    this.showToast(msg || '🔊 先听一遍示范，再开口读哦', 'warn');
  },

  // v217：示范正在放的时候，把被这道门锁着的跟读按钮写成「🔊 正在读…」。
  // 只改带 data-read-label 的按钮（真正的跟读入口），不去动选项、词盒那些。
  // data-gate-painting 是"这一刻别按门禁状态改字"的标记，_gateUnlock 会摘掉它。
  _gatePaintPlaying(gid, text) {
    document.querySelectorAll('[data-gate="' + gid + '"]').forEach(function(el) {
      if (el.classList.contains('gate-listen') || el.getAttribute('data-listen') === '1') return;
      if (!el.getAttribute('data-read-label')) return;
      el.classList.add('gate-locked');
      el.setAttribute('data-gate-painting', '1');
      const want = text || '🔊 正在读…';
      if (el.textContent !== want) el.textContent = want;
    });
  },

  // 那颗「🔊 先听一遍」按钮。say 是示范内容（英文），label 可换措辞。
  // prefer 是音色偏好（'cf' = Cloudflare 母语音色，AI 口语练习用），
  // 挂在 data-prefer 上，播放和预取都从属性里读 —— 免得每处各写一份。
  _gateListenHtml(gid, say, label, prefer) {
    return '<button type="button" class="gate-listen" data-gate="' + gid
      + '" data-say="' + this._escHtml(say) + '"'
      + (prefer ? ' data-prefer="' + this._escHtml(prefer) + '"' : '')
      + '>' + (label || '🔊 先听一遍') + '</button>';
  },

  // 依次播放一串示范音（字母 → 音节 → 整词）。TTS 一次只放一条，所以上一条
  // 播完了才放下一条；中间任何一条哑火也不会卡住，外层的兜底计时器会放行。
  _speakSeq(items, onAllDone, prefer) {
    const self = this;
    let i = 0;
    const next = function() {
      if (i >= items.length) { if (onAllDone) onAllDone(); return; }
      const t = items[i++];
      if (!t) { next(); return; }
      self.speak(t, { onDone: function() { setTimeout(next, 0); }, prefer: prefer || '' });
    };
    next();
  },

  // 兜底放行时间：示范可能因为断网/系统静音根本没响，onDone 就永远不来。
  // 按句子长短给一个上限，最迟也会放行 —— 不能因为听不到声把孩子锁死在题目里。
  // v92：拼读示范从逐段串播改成单段连读（首次要等阿里云合成 + 完整播放），
  // 上限从 2500+n*450 提到 3500+n*600，避免合成慢的时候提前解锁。
  _gateFallbackMs(say) {
    const n = String(say || '').split(/\s+/).filter(Boolean).length;
    return Math.max(5000, Math.min(15000, 3500 + n * 600));
  },

  _gateGuardBound: false,
  // ===== v129：长按不被「复制 / 选中」抢走 =====
  //
  // 家长 2026-10-16：「按住说中文这里，因为在浏览器1点它就会显示复制，导致很多次
  // 点了之后并不能读，而是一直点复制，导致进程加慢。有的浏览器不会这样，但是有的
  // 就是这样。」
  //
  // 为什么光靠 CSS 修不掉：
  //   · 长按那一下，浏览器**先**发 selectstart / 开始选词，**再**弹「复制」菜单。
  //     菜单一出来，指针就被系统接管 —— 我们的 pointerup 永远收不到，录音一直挂着，
  //     孩子得等 15 秒看门狗才恢复。这就是他说的"进程加慢"。
  //   · 家长按的是**句子**（那一屏句子就在按钮上方），而句子当时是可选中文字。
  //   · 微信 / UC / 夸克内置浏览器对 -webkit-touch-callout 的支持不一致，
  //     CSS 挡不住，必须事件层兜住。
  //
  // 三件事一起做才稳：CSS 禁选（见 index.html）＋ 事件拦截 ＋ 录音掉线自愈。
  _bindNoCopy() {
    if (this._noCopyBound) return;
    this._noCopyBound = true;
    const doc = document;
    // 输入框 / 可编辑区必须放行 —— 登录、填词、作文都要能选中和粘贴。
    const isEditable = function(t) {
      if (!t || !t.tagName) return false;
      const tag = t.tagName.toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
      if (t.isContentEditable) return true;
      return !!(t.closest && t.closest('input,textarea,select,[contenteditable="true"]'));
    };

    // ① 选词一开始就掐掉：这是"复制"菜单真正的入口。
    const killSelect = function(ev) {
      if (isEditable(ev.target)) return;
      ev.preventDefault();
    };
    doc.addEventListener('selectstart', killSelect, { passive: false });
    doc.addEventListener('dragstart', function(ev) {
      if (isEditable(ev.target)) return;
      ev.preventDefault();
    }, { passive: false });

    // ② 长按菜单（含 iOS 的放大镜 / 呼出菜单）。整页禁掉 —— 这是个学习
    //    应用，页面上的文字没有一处是给孩子复制的。
    doc.addEventListener('contextmenu', function(ev) {
      if (isEditable(ev.target)) return;
      ev.preventDefault();
    });

    // ③ 录音期间"指针被系统抢走"的自愈：正常松手走 pointerup，可一旦弹了
    //    复制菜单 / 切了应用，pointerup 就永远不来。这几种情况一律当成松手
    //    收尾，别让孩子对着一个红按钮干等。
    const self = this;
    const bail = function() {
      if (self._holdKey) self._holdEnd();
    };
    // 手指离开视口 / 指针被取消 / 页面被切走
    doc.addEventListener('pointercancel', bail);
    window.addEventListener('blur', bail);
    doc.addEventListener('visibilitychange', function() {
      if (doc.hidden) bail();
    });
    // 兜底：真被抢走了，也不许一直挂着。正常屏（非自动收）把上限从 15 秒
    // 收到 10 秒 —— 孩子读一句话用不了这么久，早点收尾早点能重来。
    // 看门狗本身在 _holdStart 里挂，这里只改默认时长（见 HOLD_MAX_MS）。
  },

  // ===== v131：ASR 性能诊断面板（只在 ?perf=1 出现） ========================
  //
  // 家长要"出分快一点"，但快不快得有数字。这个面板把最近 30 次朗读的
  // 真实耗时、打了几趟、走了哪条通道摆在一起，方便对着它做优化。
  //
  // 三条硬规矩：
  //   ① 普通页面完全看不见（PERF_ENABLED() 为假时直接 return，容器
  //      始终 hidden、始终空 —— 学生和家长根本不知道它存在）；
  //   ② 只显示数字与枚举：耗时、趟数、通道名。**没有**录音内容、
  //      **没有** API Key、**没有**学生手机号；
  //   ③ 任何一步出错都静默吞掉（诊断面板绝不能影响正常打卡）。
  _setupPerfPanel() {
    try {
      if (!Api.PERF_ENABLED()) return;
      this._perfOn = true;
      const box = document.getElementById('perf-panel');
      if (!box) return;
      box.hidden = false;
      document.body.classList.add('perf-on');
      this._perfEl = box;
      this.renderPerfPanel();
      // 每次出分后自动刷新一下（renderPerfPanel 很轻，就是拼字符串）
      const self = this;
      this._perfTimer = setInterval(function() { self.renderPerfPanel(); }, 1500);
    } catch (e) { /* 诊断面板不许影响主流程 */ }
  },

  renderPerfPanel() {
    try {
      const box = this._perfEl;
      if (!box || !this._perfOn) return;
      const s = Api.perfSummary();
      const xs = Api.perfSamples();
      let html = '<h4>🔬 ASR 性能诊断（?perf=1）'
        + '<button class="pf-x" onclick="App.hidePerfPanel()">关闭</button>'
        + '<button class="pf-x" onclick="App.clearPerfPanel()">清空</button></h4>';
      if (!s) {
        html += '<div class="pf-note">还没有样本。去读一句英文/中文，这里就会出数字。</div>';
        box.innerHTML = html;
        return;
      }
      html += '<div class="pf-sum">样本 ' + s.n + ' 次 ｜ 均值 <b>' + s.avg
        + 'ms</b> ｜ p50 ' + s.p50 + ' ｜ p90 ' + s.p90 + ' ｜ 最慢 ' + s.max
        + 'ms<br>总趟数 ' + s.attempts + '（平均 ' + s.avgAttempts
        + ' 趟/次，重试过 ' + s.retried + ' 次）｜ 空结果 ' + s.empty
        + ' ｜ 报错 ' + s.errors + ' ｜ 判失败 ' + s.failed + ' ｜ 低分 ' + s.low + '</div>';
      html += '<table><tr><th>#</th><th>场景</th><th>总耗时</th><th>趟</th>'
        + '<th>空</th><th>通道</th><th>服务端 Server-Timing</th>'
        + '<th>音频</th><th>colo</th><th>结果</th></tr>';
      // 最新的在最上面
      for (let i = xs.length - 1; i >= 0; i--) {
        const x = xs[i];
        const slow = x.totalMs >= 4000 ? ' pf-slow' : '';
        const bad = (x.result === 'fail') ? ' pf-fail' : '';
        const chans = x.hops.map(h => h.channel || '-').join('/');
        const tim = x.hops.map(h => h.timing || '-').join(' / ');
        const aud = x.hops.map(h => h.audioIn || '-').join('/');
        const colo = x.hops.map(h => h.colo || '-').join('/');
        html += '<tr class="pf-row' + slow + bad + '">'
          + '<td>' + (i + 1) + '</td>'
          + '<td>' + this._perfEsc(x.what) + '</td>'
          + '<td>' + x.totalMs + 'ms</td>'
          + '<td>' + x.attempts + '</td>'
          + '<td>' + x.empty + '</td>'
          + '<td>' + this._perfEsc(chans) + '</td>'
          + '<td>' + this._perfEsc(tim) + '</td>'
          + '<td>' + this._perfEsc(aud) + '</td>'
          + '<td>' + this._perfEsc(colo) + '</td>'
          + '<td>' + this._perfEsc(x.result) + '</td>'
          + '</tr>';
      }
      html += '</table>';
      html += '<div class="pf-note">预算：整次朗读 ≤' + Api.ASR_MAX_TRIPS + ' 趟 / ≤'
        + (Api.ASR_BUDGET_MS / 1000) + 's。这里有"总耗时"和"几趟"两个数 —— '
        + '总耗时高但只 1 趟 = 单趟慢（网络/上游）；趟数多 = 在重试（该压重试）。</div>';
      box.innerHTML = html;
    } catch (e) { /* 同上 */ }
  },

  _perfEsc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  },

  hidePerfPanel() {
    this._perfOn = false;
    if (this._perfTimer) clearInterval(this._perfTimer);
    this._perfEl = null;
    try {
      const box = document.getElementById('perf-panel');
      if (box) { box.hidden = true; box.innerHTML = ''; }
      document.body.classList.remove('perf-on');
    } catch (e) {}
  },

  clearPerfPanel() {
    Api.perfClear();
    this.renderPerfPanel();
  },

  // ===== v208：双击 / 连点统一闸门 ========================================
  //
  // 家长 2026-11-16：「孩子在听系统发音的时候，双击两次系统就不用读，
  // 并且直接弹出来正确答案 100 分，直接就可以做下一题」
  // （华为 nova 14 + 后来下载的头条浏览器）。
  //
  // 病根：一次双击会连发 pointerdown / touchstart / mousedown / click /
  // dblclick，各家浏览器派发顺序还不一样。第二次 pointerdown 重设指针
  // 捕获，浏览器把第一次的 capture 收回去 → lostpointercapture 立刻收尾；
  // 或者第二次 click 直接把「点一下结束」提前触发 —— 一段没读完的录音被
  // 当成「读过了」，识别端空手时又走「有声音就算过」的兜底，于是亮答案、
  // 给满分、点亮下一题。必须在所有手势入口统一吞掉第二次。
  TAP_GUARD_MS: 420,
  _bindDoubleTapGuard() {
    if (this._tapGuardBound) return;
    this._tapGuardBound = true;
    var self = this;
    // 按事件类型各记一次：一次轻点本来就同时有 pointerdown 和 click，
    // 混在一起记会把正常的一下点击误判成双击。
    var last = {};
    var guard = function (ev) {
      var el = ev.target;
      if (!el || !el.closest) return;
      var hit = el.closest('.gate-listen,[data-gate],.hold-btn,[data-hold],.tap-btn,'
        + '.q-option,.q-opt,#stage-next-btn,.speak-btn,.rd-again-btn,button');
      if (!hit) return;
      var now = Date.now();
      var p = last[ev.type];
      if (p && p.el === hit && now - p.t < self.TAP_GUARD_MS) {
        // 第二次手势：连后续那一下 click 一起吞，绝不让第二次点击落到
        // 答案 / 下一题 / 结束录音上。
        self._dupGestureAt = now;
        if (ev.preventDefault) ev.preventDefault();
        if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
        else if (ev.stopPropagation) ev.stopPropagation();
        return;
      }
      last[ev.type] = { el: hit, t: now };
    };
    ['pointerdown', 'touchstart', 'mousedown', 'click'].forEach(function (t) {
      document.addEventListener(t, guard, true);
    });
    // 双击本身：头条 / UC 等浏览器会拿它做缩放、选词、甚至补一次 click。
    document.addEventListener('dblclick', function (ev) {
      self._dupGestureAt = Date.now();
      if (ev.preventDefault) ev.preventDefault();
      if (ev.stopImmediatePropagation) ev.stopImmediatePropagation();
    }, true);
  },

  _bindGateGuard() {
    if (this._gateGuardBound) return;
    this._gateGuardBound = true;
    const self = this;
    const closestGate = function(ev) {
      const t = ev.target;
      return (t && t.closest) ? t.closest('.gate-listen,[data-gate]') : null;
    };

    // 播示范 → 播完解锁。兜底计时器和真实回调赛跑，谁先到算谁，门一定开。
    const playAndUnlock = function(el, gid) {
      if (!el || !gid) return;
      if (el.dataset.playing === '1') return;          // 正在播，别叠第二遍
      el.dataset.playing = '1';
      el.classList.add('playing');
      // 点下去当场给反馈：一声轻快的短音 + 按钮字样换掉。示范音频就算
      // 还在路上，孩子也立刻知道"我点到了，它在放"——而不是干等两三秒
      // 什么动静都没有。
      self._playListenCue();
      let label = null;
      if (el.classList.contains('gate-listen') && el.innerHTML) {
        label = el.innerHTML;
        el.innerHTML = '🔊 示范播放中…';
      }
      const say = el.getAttribute('data-say') || '';
      const seq = el.getAttribute('data-seq');         // 一串示范（字母→音节→整词）
      const pref = el.getAttribute('data-prefer') || '';
      // v217：正在放的时候，被这道门锁着的跟读按钮也要说话 —— 让孩子看见
      // "它在读，读完我就能读"，而不是对着一个灰按钮猜。
      self._gatePaintPlaying(gid, '🔊 正在读…');
      const done = function() {
        if (el.dataset.playing !== '1') return;
        el.dataset.playing = '';
        el.classList.remove('playing');
        if (label !== null) el.innerHTML = label;
        clearTimeout(el._gateTimer);
        self._gateUnlock(gid);
      };
      clearTimeout(el._gateTimer);
      el._gateTimer = setTimeout(done, self._gateFallbackMs(seq ? seq.split('|').join(' ') : say));
      if (seq) self._speakSeq(seq.split('|'), done, pref);
      else self.speak(say, { onDone: done, prefer: pref });
    };

    // ① 「先听一遍」按钮 + "还没听就想读"的拦截。
    //    走 pointerdown/touchstart：必须赶在控件自己的录音 handler 之前落地，
    //    否则点了就已经开录了，事后拦截只会留下一段半截录音。
    const guard = function(ev) {
      const el = closestGate(ev);
      if (!el) return;
      const gid = el.getAttribute('data-gate');
      if (!gid) return;

      if (el.classList.contains('gate-listen')) {
        ev.preventDefault();
        ev.stopPropagation();
        playAndUnlock(el, gid);
        return;
      }
      // 句子形态的听入口（data-listen）不在这一层处理 —— 见下面 click 那条。
      // 在这里吞掉 touchstart 会连页面滚动一起吞掉，孩子在这句话上往下滑都滑不动。
      if (el.getAttribute('data-listen') === '1') return;

      if (!self._gateOpen(gid)) {
        ev.preventDefault();
        ev.stopPropagation();
        self._gateNudge(gid);
        // v217（家长 2026-11-20）：「点我跟读，要多点几次才动」。
        // 病根：孩子点的是跟读按钮，可门还锁着 —— 这一下被吞掉，什么都没发生；
        // 他再点、再点，直到自己刷新页面。现在这一下**不白点**：点跟读就等于
        // 点「先听一遍」，示范当场放（pointerdown 本身就是用户手势，iOS 也
        // 允许播），放完自动解锁，按钮立刻从「先听一遍」变成「点一下跟读」。
        const ls = document.querySelector('.gate-listen[data-gate="' + gid + '"]');
        if (ls && ls.dataset.playing !== '1') playAndUnlock(ls, gid);
      }
    };
    ['pointerdown', 'touchstart', 'mousedown'].forEach(function(tn) {
      document.addEventListener(tn, guard, true);
    });

    // ② 句子形态的听入口（data-listen）：用 click。
    //    "点一下听一遍"是轻点，滑动翻页必须照常，所以不能用 touchstart。
    //    v109 起阅读逐句 / 写作朗读都改成「词可点 + 独立 🔊 按钮」，句子上
    //    不再挂 data-listen；这条留着是给以后可能出现的"整块文字就是听入口"
    //    的情形兜底，动它之前先确认还有没有别的界面在用。
    document.addEventListener('click', function(ev) {
      const el = closestGate(ev);
      if (!el || el.getAttribute('data-listen') !== '1') return;
      ev.preventDefault();
      ev.stopPropagation();
      playAndUnlock(el, el.getAttribute('data-gate'));
    }, true);

    // 面板重渲染会带出新的 gate-locked 节点（比如切到下一题、口语面板刷新），
    // 而"这句我早听过了"的状态是记在 _gates 里的。DOM 一有新节点就按记录
    // 校正一次，免得已听过的句子又变回灰的、孩子被迫再听第二遍。
    if (window.MutationObserver) {
      const mo = new MutationObserver(function() {
        if (self._gateSyncRaf) return;
        self._gateSyncRaf = requestAnimationFrame(function() {
          self._gateSyncRaf = null;
          self._syncGates();
        });
      });
      const boot = function() {
        if (document.body) mo.observe(document.body, { childList: true, subtree: true });
        else setTimeout(boot, 60);
      };
      boot();
    }
  },

  // Auto-speak with callback - minimal delay for fast response
  autoSpeak(text, callback, prefer) {
    if (this.state.audioEnabled && text) {
      this.speak(text, { onDone: callback, prefer: prefer || '' });
    } else if (callback) {
      callback();
    }
  },

  // ===== v228：看图听音那一屏的"安全自动朗读" ==============================
  // Gary（2026-11-25）：一到"看图片听语音"的题就「页面无响应」，重进也进不去。
  // 病根：词汇闯关的 learn / image_choice / meaning_choice 是全平台唯一在
  // **renderContent 的同步栈里**直接 autoSpeak → speak 的界面。speak 里
  // audioEl.load()/play()、speechSynthesis.cancel() 都是浏览器级的同步调用；
  // 手机音频栈一旦卡住（前一次麦克风报错尤其容易），主线程就被拖死，
  // Chrome 弹「页面无响应」，开屏来不及摘；断点续做又把他送回同一题，
  // 于是每次重进都重演一次。
  // 两道修复：
  //   ① 出声挪到本帧画完之后，render 的同步栈里绝不碰浏览器音频 API；
  //   ② 选项解锁挂独立兜底计时器 —— 就算朗读永远不回调，也一定放行，
  //      孩子不会对着锁住的选项干等（"进不去"的第二层含义）。
  VOCAB_UNLOCK_MS: 4000,
  _safeAutoSpeak(text, onDone, prefer) {
    var self = this;
    var opened = false;
    var open = function () {
      if (opened) return;              // onDone 和兜底谁先到都只放一次
      opened = true;
      try { if (onDone) onDone(); } catch (e) {}
    };
    if (onDone) setTimeout(open, this.VOCAB_UNLOCK_MS);
    setTimeout(function () {
      try { self.autoSpeak(text, open, prefer || ''); }
      catch (e) { open(); }            // 音频 API 抛错也要放行，绝不锁死
    }, 0);
  },

  // ===== v173（家长 2026-10-30）：翻译屏进屏就自动读，不用孩子点 =====
  //
  // 家长原话：「只要到这个界面里呢，系统就直接先读出来系统的音，不要让学生
  // 来点，减少时滞。学生直接可以听完就说。」
  //
  // 以前这一屏得先点「🔊 听整句英文」，听完那颗「说中文」才摘锁 —— 多一次
  // 点击、多一次等待，孩子还得先明白"要先去点它"。现在落屏就读：
  //   · 播完（onDone）立刻 _gateUnlock，孩子抬眼就能点「说中文」；
  //   · 断网 / 静音时 onDone 永远不来，用 _gateFallbackMs 兜底放行，
  //     绝不把孩子锁死在这一屏；
  //   · 那颗按钮留着，改叫「再听一遍」，想重听随时点（门禁仍然认它）。
  // 音频几乎总是已经在本地（prefetchUpcoming 对 translate/cqtrans 都预取过），
  // 所以这一遍基本是"落屏即响"，不再等网络合成。
  _autoSpeakTranslate(kind, m, mi, si, dayIdx) {
    const self = this;
    const isCq = kind === 'cqtrans';
    const gid = this._gid(isCq ? 'cqtrsg' : 'trsg', mi, si);
    this._gateReset(gid);   // v184：重进这一屏 = 重新先听（自动示范播完才开门）
    let say = '';
    if (isCq) {
      const sent = (this._splitSentences(m.passage) || [])[si] || '';
      say = this._clozeFillSentence(m, sent, false) || sent;
    } else {
      const pair = (this._pairSentences(m) || [])[si];
      say = (pair && pair.en) || '';
    }
    if (!say) { this._gateUnlock(gid); return; }
    let opened = false;
    const open = function() {
      if (opened) return;
      opened = true;
      self._gateUnlock(gid);
    };
    // 兜底：声音因断网/系统静音没响，onDone 不会来 —— 到点必须放行。
    setTimeout(open, this._gateFallbackMs(say) + 600);
    this.autoSpeak(say, open);
  },

  // ===== 听力对话分角色朗读（v166，家长 2026-10-29）=====
  // 家长的反馈有两层：
  //   1) "读出来了 girl woman boy 的这个谁读句子的这个人的称谓"—— 标签被念了
  //   2) "Boy、girl 都是一个人读的，没有男女的区分"—— 一个嗓子读全场
  // 做法：把原文按标签拆成「角色 + 台词」，每段用不同音色逐段播；标签本身
  // 不进朗读文本，也不进跟读文本。
  //   f1 小女孩 / f2 成年女性 ｜ m1 小男孩 / m2 成年男性
  // 音色的实际实现（阿里云 Jennifer/Serena/Aiden/Ryan、Cloudflare asteria/
  // hera/orion/apollo）在 Worker 的 /api/tts?voice= 里，前端只认这四个键。
  DLG_ROLE: {
    boy: 'm1', girl: 'f1',
    man: 'm2', woman: 'f2', sir: 'm2', madam: 'f2', mr: 'm2', mrs: 'f2', ms: 'f2',
    mum: 'f2', mom: 'f2', mummy: 'f2', mother: 'f2',
    dad: 'm2', daddy: 'm2', father: 'm2',
    grandma: 'f2', grandpa: 'm2', grandmother: 'f2', grandfather: 'm2',
    teacher: 'f2', doctor: 'f2', nurse: 'f2', shopkeeper: 'f2', assistant: 'f2',
    waiter: 'm2', driver: 'm2', guide: 'f2',
  },

  // 拆段。没有标签的普通句子返回单段、voice 为空 —— 调用方照旧一个人读。
  // 标签必须出现在句首或句末标点之后（"the desk. Boy: ..." 这种也算），
  // 免得把正文里恰好带冒号的词组误当标签切了。
  _dialogTurns(text) {
    var raw = String(text === null || text === undefined ? '' : text);
    var flat = raw.trim();
    if (!flat) return [];
    var re = /([A-Za-z]{2,12})\.?\s*[:：]\s*/g;
    var hits = [];
    var m;
    while ((m = re.exec(flat))) {
      var role = this.DLG_ROLE[String(m[1]).toLowerCase()];
      if (!role) continue;
      var prev = (m.index > 0) ? flat.charAt(m.index - 1) : '';
      if (prev && !/[\s.!?"'’”]/.test(prev)) continue;   // 必须跟在空白/句末之后
      hits.push({ start: m.index, textStart: m.index + m[0].length, voice: role });
    }
    if (!hits.length) return [{ role: '', voice: '', text: flat }];
    var out = [];
    // 第一句前面如果有旁白（没有标签的开头），单独作为一段、默认音色
    if (hits[0].start > 0) {
      var head = flat.slice(0, hits[0].start).trim();
      if (head) out.push({ role: '', voice: '', text: head });
    }
    for (var i = 0; i < hits.length; i++) {
      var end = (i + 1 < hits.length) ? hits[i + 1].start : flat.length;
      var t = flat.slice(hits[i].textStart, end).trim();
      if (t) out.push({ role: hits[i].voice, voice: hits[i].voice, text: t });
    }
    return out.length ? out : [{ role: '', voice: '', text: flat }];
  },

  // 逐段播：一段读完（onDone）再开下一段，中间不留空档也不叠音。
  // 用 setTimeout(0) 转下一段而不是直接调用 —— finishTTS 是「先回调、再把
  // _ttsCallback 置空」，直接调会把下一段刚设好的回调冲掉，第二段之后就哑了。
  speakDialog(text, opts) {
    opts = opts || {};
    var self = this;
    var turns = this._dialogTurns(text);
    if (!turns.length) { if (opts.onDone) opts.onDone(); return; }
    if (turns.length === 1 && !turns[0].voice) {   // 不是对话，走原来的路
      this.speak(turns[0].text, opts);
      return;
    }
    var i = 0;
    var step = function() {
      if (i >= turns.length) { if (opts.onDone) opts.onDone(); return; }
      var t = turns[i++];
      self.speak(t.text, {
        voice: t.voice,
        prefer: opts.prefer || '',
        onDone: function() { setTimeout(step, 0); },
      });
    };
    step();
  },

  autoSpeakDialog(text, callback) {
    if (this.state.audioEnabled && text) {
      this.speakDialog(text, { onDone: callback });
    } else if (callback) {
      callback();
    }
  },

  // ===== Sound Effects (Web Audio API - no external files needed) =====
  _audioCtx: null,
  _getAudioCtx() {
    if (!this._audioCtx) {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        this._audioCtx = new AC();
      } catch(e) { return null; }
    }
    return this._audioCtx;
  },

  // 把音频上下文叫醒。iOS Safari / 微信里 AudioContext 只要没在用户手势里
  // resume 过就一直是 suspended —— 现象就是"点选之后一点声都没有"。这个
  // 函数绑在全局第一次点按上（见 _bindAudioKeeper）。
  _unlockAudioCtx() {
    var ctx = this._getAudioCtx();
    if (!ctx) return null;
    try {
      if (ctx.state !== 'running' && ctx.resume) {
        var p = ctx.resume();
        if (p && p.catch) p.catch(function() {});
      }
    } catch(e) {}
    return ctx;
  },

  // 统一发声器。notes: [{f, at, dur, vol, type, to}]
  //   f 起播频率(Hz) / at 相对起播点的偏移(秒) / dur 时长(秒)
  //   vol 峰值音量 / type 波形 / to 滑到的频率(Hz)
  //
  // 这里有个必须踩住的坑：**挂起状态下排进去的振荡器会被直接吞掉**。
  // 原先的写法是 `if (suspended) resume()` 之后马上排音 —— resume() 是
  // 异步的，排音时上下文还没真正跑起来，在 iOS（尤其是刚被 TTS 抢过音频
  // 会话之后）就静默丢弃了。表现就是"有时候响、有时候不响，孩子点对了
  // 却没动静"。所以现在等 resume 落地之后再排，另留一条兜底路径，万一
  // resume 一直不落地也不至于永远哑着。
  _playTone(notes) {
    var ctx = this._getAudioCtx();
    if (!ctx) return;
    var fired = false;
    var fire = function() {
      if (fired) return;
      fired = true;
      var t0 = ctx.currentTime + 0.01;
      notes.forEach(function(n) {
        try {
          var osc = ctx.createOscillator();
          var gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.type = n.type || 'sine';
          var start = t0 + (n.at || 0);
          var dur = n.dur || 0.22;
          var vol = (n.vol == null) ? 0.4 : n.vol;
          osc.frequency.setValueAtTime(n.f, start);
          if (n.to) osc.frequency.exponentialRampToValueAtTime(n.to, start + dur);
          gain.gain.setValueAtTime(0.0001, start);
          gain.gain.linearRampToValueAtTime(vol, start + 0.012);
          gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
          osc.start(start);
          osc.stop(start + dur + 0.03);
        } catch(e) {}
      });
    };
    try {
      if (ctx.state === 'running') { fire(); return; }
      if (ctx.resume) {
        var p = ctx.resume();
        if (p && p.then) {
          p.then(fire).catch(function() {});
          setTimeout(fire, 500);     // resume 迟迟不落地也别哑着
          return;
        }
      }
    } catch(e) {}
    fire();
  },

  // 点下「先听一遍」那一瞬的一声轻快短音 —— 告诉孩子"点到了，正在放"。
  // 示范音频就算还在路上，这一声也是 0 延迟的。
  _playListenCue() {
    this._playTone([
      { f: 880.0, at: 0.00, dur: 0.09, vol: 0.20 },
      { f: 1174.7, at: 0.06, dur: 0.10, vol: 0.14, type: 'triangle' }
    ]);
  },

  // 选对了：C5 → E5 → G5 三连上行，末尾再补一记高音 C6，干净利落的一声"叮铃"。
  // 手机小喇叭对低频不友好，所以每个音都叠了一层高八度泛音、音量也提了一档
  // —— 教室里有杂音时也要听得见。总长约 0.55 秒，不拖到影响后面的朗读。
  _playCorrectSound() {
    this._playTone([
      { f: 523.25, at: 0.00, dur: 0.16, vol: 0.32 },
      { f: 1046.5, at: 0.00, dur: 0.10, vol: 0.07, type: 'triangle' },
      { f: 659.25, at: 0.08, dur: 0.16, vol: 0.36 },
      { f: 1318.5, at: 0.08, dur: 0.10, vol: 0.08, type: 'triangle' },
      { f: 783.99, at: 0.16, dur: 0.22, vol: 0.42 },
      { f: 1568.0, at: 0.16, dur: 0.14, vol: 0.09, type: 'triangle' },
      { f: 1046.5, at: 0.27, dur: 0.28, vol: 0.34 }
    ]);
  },

  // 选错了：两记往下掉的短音，一听就知道"不是这个"。音色用 triangle，
  // 比原来的方波柔和，不刺耳，但比正弦更容易在嘈杂环境里被听见。
  _playWrongSound() {
    this._playTone([
      { f: 294.0, at: 0.00, dur: 0.16, vol: 0.26, to: 220.0, type: 'triangle' },
      { f: 220.0, at: 0.13, dur: 0.26, vol: 0.28, to: 164.8, type: 'triangle' }
    ]);
  },

  // ===== 答错引导（v104）=====
  //
  // 以前孩子答错，正确选项当场亮成绿框、下面一行"点绿色正确答案" —— 那等于
  // 把答案递到手里，孩子照着点一下就过关，脑子没动。家长的原话是"不要一下
  // 提示答案，要用中文提示词一步步引导他选出来"。
  //
  // 所以现在答错只做三件事：把他点错的那一项就地划掉（范围越选越小）、给一句
  // 中文提示、**始终不点亮正确项**。提示一次比一次具体：
  //   第 1 次错 → 直接给"围绕这个词的意思"的提示（v107 改版，见 _wrongHintHtml）；
  //   第 2 次错 → 同一句提示 + 正确答案的"长相"（首字母 / 字母数 / 词数）或例句；
  //   第 3 次起 → 非词汇题点名 + 讲解；**词汇题永远不点名**，只给最强的
  //                "围绕意思"的提示（v107，家长原话"没有提示正确答案，
  //                让学生自己思考"），最后那一下仍然要他自己点下去。
  // 全程没有自动选中、没有"替我点亮"，答对的那一刻才亮绿。
  _wrongTry: {},
  _wrongTries(key) { return (this._wrongTry && this._wrongTry[key]) || 0; },
  _wrongTryBump(key) {
    if (!this._wrongTry) this._wrongTry = {};
    this._wrongTry[key] = this._wrongTries(key) + 1;
    return this._wrongTry[key];
  },
  _wrongTryClear(key) { if (this._wrongTry) delete this._wrongTry[key]; },

  // 正确选项的"长相"—— 让孩子能在剩下几个里自己认出它，但不报字母。
  // 图片/表情选项（词汇游戏的"选图片"）没有字可描述，返回空串，让调用方
  // 用中文释义去提示。
  _choiceShape(text) {
    const s = String(text == null ? '' : text).trim();
    if (!s || !/^[A-Za-z\u4e00-\u9fa5]/.test(s)) return '';
    if (/[\u4e00-\u9fa5]/.test(s)) {
      return '它是一句中文，共 ' + s.replace(/\s/g, '').length + ' 个字';
    }
    const letters = s.replace(/[^A-Za-z]/g, '');
    const words = s.split(/\s+/).filter(Boolean).length;
    let out = '它的第一个字母是“' + s[0] + '”';
    if (letters.length > 1) {
      out += '，一共 ' + letters.length + ' 个字母';
      if (words > 1) out += '、' + words + ' 个单词';
    }
    return out;
  },

  // 把手写下来的中文例句里"就是答案的那几个字"挖掉，换成 ○○（v107）。
  //
  // "选意思"那两题的四个选项就是中文释义。所以中文例句不能原样端出来 ——
  // 「我在图书馆看书。」等于把选项「图书馆」念了一遍。挖成「我在○○看书。」
  // 之后，端出去的是一句有语境的话，孩子得自己把"这儿该是什么"和四张卡片
  // 对起来 —— 家长原话"没有提示正确答案，让学生自己思考"。
  //
  // 例句本身不含释义时（比如 delicious 的"这面条很好吃。"），原样返回、不挖，
  // 它本来就没泄露答案，反而是一句好用的语境提示。
  _maskMeanings(sentence, meaning) {
    let out = String(sentence == null ? '' : sentence);
    if (!out) return { text: '', masked: false };
    const parts = String(meaning == null ? '' : meaning)
      .split(/[，,；;、\/]/).map(function (s) { return s.trim(); }).filter(Boolean);
    const goals = [];
    parts.forEach(function (p) {
      goals.push(p);
      // "美丽的" → "美丽"（例句里常写成"很美丽"）；"图书馆" 这种直接命中。
      const stem = p.replace(/[的地得了儿]$/, '');
      if (stem.length >= 2) goals.push(stem);
      if (p.length >= 3) goals.push(p.slice(0, 2));   // 长词再退一步："博物馆" → "博物"
    });
    // 长的先挖，免得先挖掉短的把长的切碎
    goals.sort(function (a, b) { return b.length - a.length; });
    let masked = false;
    goals.forEach(function (g) {
      if (g.length < 2) return;
      if (out.indexOf(g) >= 0) { out = out.split(g).join('○○'); masked = true; }
    });
    return { text: out, masked: masked };
  },

  // 答错后要显示的那段中文提示。
  //   o.attempt     连错第几次（从 1 起）
  //   o.opts        选项文案数组（填空题不给）
  //   o.answer      正确项下标（选择题）/ 填空题不用
  //   o.correctText 正确选项的文案（选择题）/ 正确答案（填空题）
  //   o.picked      刚点错的下标（可空）
  //   o.clue1       第 1 级就端出来的提示（词汇题＝这个词的场景化中文提示 hint_cn）
  //   o.clue2       第 2 级追加的一句更具体的提示
  //   o.clue3       第 3 级点名时附上的中文讲解（题库里的 explanation_cn）
  //   o.retryTip    第 1 次错时附加的一句"怎么办"
  //   o.finalTail   第 3 次起收尾那句（填空题要"打进去"而不是"点一下"）
  //   o.neverReveal 词汇题（v107）：连错几次都不点名是哪张卡
  //   o.revealStrong 词汇题第 3 级起端出的"最强但仍围绕意思"的提示
  //
  // v107 改版（家长原话：「不要提示说'不是这个，已经划掉第一个了，答案就在
  // 剩下 3 个里面再选一次'。这句话没有用。词的相关意思、或者相关搭配，就是最
  // 浅显的意思去提醒他」）：
  //   原来第 1 级只会说"划掉了哪个、还剩几个"—— 划掉这件事屏幕上看得见，
  //   念给孩子听纯属废话，孩子还是不知道往哪儿想。现在第 1 级直接把
  //   **围绕词义**的提示（clue1）端出来，第一次错就说在点子上。
  //
  // 讲解（explanation_cn）仍然只放在第 3 级：题库里不少解析本身就是答案（"……用 is"、
  // "……two hundred and thirty (230)"），提前端出来跟直接报答案没区别。
  _wrongHintHtml(o) {
    o = o || {};
    const attempt = o.attempt || 1;
    const opts = o.opts || null;
    const picked = (o.picked == null) ? null : o.picked;
    const correctText = String(o.correctText == null ? '' : o.correctText);
    // 词汇游戏的卡片上没有 A/B/C/D，只能说"第几个"（naming: 'index'）
    const byIndex = (o.naming === 'index');
    const nameOf = function (i) {
      return byIndex ? '第 ' + (i + 1) + ' 个' : String.fromCharCode(65 + i);
    };
    const left = [];
    let correctLetter = '';
    if (opts && opts.length) {
      opts.forEach(function (_, i) { if (i !== picked) left.push(nameOf(i)); });
      if (o.answer != null && o.answer >= 0) correctLetter = nameOf(o.answer);
    }
    const shape = this._choiceShape(correctText);

    if (attempt <= 1) {
      let t = '🤔 不是这个，再想想。';
      if (o.clue1) t += '<br>💡 ' + o.clue1;
      if (o.retryTip) t += '<br><span class="fs-12">' + o.retryTip + '</span>';
      return t;
    }

    if (attempt === 2) {
      const bits = [];
      if (o.clue1) bits.push('💡 ' + o.clue1);
      if (shape) bits.push('正确答案' + shape + '。');
      // 词汇卡片上没有字母，且词汇题一律不提"在哪几个里挑"（见 neverReveal）
      if (left.length && !byIndex && !o.neverReveal) bits.push('在 ' + left.join('、') + ' 里面挑一个。');
      let t = '🔎 快对了。' + (bits.length ? '<br>' + bits.join('<br>') : '');
      if (o.clue2) t += '<br>💡 ' + o.clue2;
      return t;
    }

    // 第 3 级起：词汇题**永不点名**，只把最强的"围绕意思"的提示端出来 ——
    // 家长原话「没有提示正确答案，让学生自己思考」。别的题型仍然点名 + 讲解，
    // 但最后那一下永远要孩子自己点（脚本从不代点）。
    if (o.neverReveal) {
      let t = '👉 再给你一个提示。';
      if (o.clue1) t += '<br>💡 ' + o.clue1;
      if (o.revealStrong) t += '<br>' + o.revealStrong;
      t += '<br><span class="fs-12">' + (o.finalTail || '别急，自己把它找出来。') + '</span>';
      return t;
    }

    let t = '👉 就差一点啦。答案是 '
          + (correctLetter ? correctLetter + '：' : '')
          + '“' + correctText + '”。<br>'
          + (o.finalTail || '点它一下，我们就往下走。');
    if (o.clue3) t += '<br>📖 ' + o.clue3;
    return t;
  },

  // 把提示落进页面上的某个容器（统一换色 + 淡入，免得各处样式走样）
  _showWrongHint(el, html) {
    if (!el) return;
    el.style.display = 'block';
    el.classList.add('q-hint');
    el.innerHTML = html;
  },
  _clearWrongHint(el) { if (el) el.classList.remove('q-hint'); },

  // Show celebration animation
  _showCelebration(el) {
    if (!el) return;
    var emojis = ['\ud83c\udf89', '\u2b50', '\ud83d\udcab', '\ud83c\udf8a', '\u2728', '\ud83d\ude0d'];
    var emoji = emojis[Math.floor(Math.random() * emojis.length)];
    var div = document.createElement('div');
    div.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:max(calc(60px*var(--fs)),var(--fs-min));pointer-events:none;z-index:100;animation:celebrate 1s ease-out forwards';
    div.textContent = emoji;
    el.style.position = 'relative';
    el.appendChild(div);
    setTimeout(function() { if (div.parentNode) div.parentNode.removeChild(div); }, 1000);
  },

  // ===== Cloud Sync =====
  // The merge itself lives in Api (see CloudSync in api.js) — it is an
  // artefact of blob storage, not business logic. This function keeps only
  // the parts that are: updating state and telling the user what happened.
  async syncToCloud() {
    if (!Api.cloudAvailable()) return;
    try {
      // The teacher's device is authoritative: their un-assign / removal must
      // not be overwritten by the cloud copy it is in the middle of pushing.
      const res = await Api.syncUp(this.state.students, this.state.classes, {
        authoritative: this.isTeacher(),
      });
      this._reportSyncResult(res.ok);
      this.state.students = res.students;
      this.state.classes = res.classes;
    } catch(e) {
      console.warn('Sync to cloud error:', e);
      this._reportSyncResult(false);
    }
  },

  // Report sync result to the user via toast (throttled: failures shown
  // at most once every 5 minutes so auto-polling doesn't spam)
  _reportSyncResult(ok) {
    var now = Date.now();
    if (ok) {
      this._lastSyncOk = true;
      this._lastSyncAt = now;
      return;
    }
    var wasOk = this._lastSyncOk !== false;
    this._lastSyncOk = false;
    if (wasOk || !this._lastFailToastAt || (now - this._lastFailToastAt) > 300000) {
      this._lastFailToastAt = now;
      // v244：同步失败也要留痕（若这本身是网络问题，上报会静默失败，
      // 下次网络恢复时孩子端其他错误照样能报上来）。
      this._issue('sync_failed', '云端同步失败，进度暂存在本机');
      this.showToast('⚠️ 云同步失败，数据已保存在本机', 'warn');
    }
  },

  // Human-readable sync status for teacher pages
  _syncStatusText() {
    if (this._lastSyncOk === false) return '⚠️ 还没同步上，点「立即同步」再来一次';
    if (this._lastSyncAt) {
      var d = new Date(this._lastSyncAt);
      var hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
      return '已连接 · 上次同步 ' + hm;
    }
    return '已开启';
  },

  // Manual full sync (push local changes, then pull remote changes)
  async manualSync() {
    this.showToast('🔄 正在同步...', 'info');
    await this.syncToCloud();
    await this.syncFromCloud();
    if (this._lastSyncOk !== false) {
      this.showToast('✅ 同步成功，已是最新数据');
    }
    this.renderContent();
  },

  // Sync all data FROM cloud (teacher loads student registrations)
  // Merge logic lives in Api; this keeps the UI reactions.
  async syncFromCloud() {
    if (!Api.cloudAvailable()) return;
    try {
      const res = await Api.syncDown(this.state.students, this.state.classes);
      if (!res.ok) {
        if (res.unreachable) this._reportSyncResult(false);
        return;
      }
      this._lastSyncOk = true;

      // Student side: keep own class assignment up to date.
      // When the teacher assigns a class, students pick it up here
      // (polled every 15s + on every app foreground).
      if (!this.isTeacher() && this.state.phone) {
        const me = this.state.students.find(s => s.phone === this.state.phone);
        const cloudClass = me ? (me.class || '') : '';
        if (cloudClass && cloudClass !== this.state.className) {
          this.state.className = cloudClass;
          // Update the class badge in the header right away
          const badge = document.getElementById('class-badge');
          if (badge) badge.textContent = cloudClass;
          // Re-render so any class-dependent view refreshes
          // v246：正在朗读时后台同步绝不重绘（重绘会掐断示范音）。
          if (!this._audioBusy()) this.renderContent();
          console.log('Class updated from cloud:', cloudClass);
        } else if (!cloudClass && this.state.className) {
          // Class was removed on teacher side — clear it
          this.state.className = '';
          const badge = document.getElementById('class-badge');
          if (badge) badge.textContent = '待分配';
        }

        // Regardless of class state: if the server says this phone was
        // removed/deleted, kick them to the removed page immediately.
        // (Covers the delete case where the student had no class at all.)
        const rp = document.getElementById('removed-page');
        const alreadyRemoved = rp && !rp.classList.contains('hidden');
        if (!alreadyRemoved) {
          const st = await Api.classStatus(this.state.phone);
          if (st !== null) {
            // 网络回来了 → 摘掉"网络不稳定"横幅
            this._netBanner(false);
            if (st.removed) {
              this.showRemovedPage(st);
              return;
            }
          } else {
            // v146（家长 2026-10-20）：不要任何"网络提示"字样。
            // 孩子/家长看到这类提示只会以为又出故障了。
            // 所以这里**什么都不显示**：静默重试（下一个 15 秒周期再来一次），
            // 网络恢复自然就好，做题完全不受影响。
            // 只有服务器**明确**返回 removed 才请出去（上一行）。
          }
        }
      }

      // Teacher: pick up re-join applications (polled with the same cycle)
      if (this.isTeacher()) {
        this.fetchJoinRequests();
        // 移出名单也要每轮拉一次：它是「谁还能登录」的真相，
        // 名单会在老师自己的操作之后立刻变。
        this.loadRemovedList();
      }

      // Teacher: detect students that just became pending (new registration
      // or re-request to join) and raise an instant clickable alert.
      if (this.isTeacher()) this._checkNewPendingStudents();

      // Teacher: re-render if on a relevant tab
      if (this.isTeacher() && (this.state.currentTab === 'students' || this.state.currentTab === 'classmgmt' || this.state.currentTab === 'checkin')) {
        this.renderContent();
      }
    } catch(e) { console.warn('Sync from cloud error:', e); }
  },

  // ===== Teacher: instant alert when a student requests to join =====
  // Phones already alerted about in this session, so polling doesn't
  // re-notify for the same student every 15 seconds.
  _alertedPendingPhones: null,

  _currentPendingStudents() {
    // v133：已被删的人不算"新来的待分配"，否则老师刚删掉他，
    // 这个函数又把他当"新学生"弹横幅提醒 —— 正是老师说的"删了还在"。
    const gated = new Set((this.state.removedPhones || []).map(g => g && g.phone).filter(Boolean));
    return (this.state.students || []).filter(s => s && s.phone && !gated.has(s.phone))
      .filter(s => !s.approved || !s.class);
  },

  // Called after every cloud sync on the teacher side. The first call after
  // login only records the baseline (no alarm for students that were already
  // pending); from then on, every newly pending student triggers an alert.
  _checkNewPendingStudents() {
    if (!this.isTeacher()) return;
    const pending = this._currentPendingStudents();
    if (!this._alertedPendingPhones) {
      this._alertedPendingPhones = new Set(pending.map(s => s.phone));
    } else {
      const fresh = pending.filter(s => !this._alertedPendingPhones.has(s.phone));
      if (fresh.length > 0) {
        fresh.forEach(s => this._alertedPendingPhones.add(s.phone));
        this._alertNewStudents(fresh);
      }
    }
    this._updatePendingBadge();
  },

  _alertNewStudents(list) {
    // Ding + vibrate so the teacher notices even with the phone in hand
    this._playAlertSound();
    if (navigator.vibrate) { try { navigator.vibrate([120, 80, 120]); } catch(e) {} }
    const names = list.map(s => s.name).join('、');
    const label = list.length === 1
      ? '学生「' + names + '」申请加入'
      : list.length + ' 名学生申请加入（' + names + '）';
    this.showAlertBanner('🔔 ' + label + '，等待分配班级', '立即处理 →', function() {
      App.gotoPendingStudents();
    });
  },

  // Prominent clickable banner at the top of the screen. Unlike showToast()
  // this one has a real tap target: one tap jumps straight into management.
  _alertBannerTimer: null,
  showAlertBanner(title, actionText, onAction) {
    var b = document.getElementById('student-alert-banner');
    if (!b) {
      b = document.createElement('div');
      b.id = 'student-alert-banner';
      b.className = 'alert-banner';
      document.body.appendChild(b);
    }
    b.innerHTML = '<div class="ab-main">' + title + '</div>'
      + '<button class="ab-action">' + (actionText || '立即处理') + '</button>'
      + '<button class="ab-close" aria-label="关闭">&times;</button>';
    b.querySelector('.ab-action').onclick = function() {
      App._hideAlertBanner();
      if (onAction) onAction();
    };
    b.querySelector('.ab-close').onclick = function() { App._hideAlertBanner(); };
    b.classList.add('show');
    if (this._alertBannerTimer) clearTimeout(this._alertBannerTimer);
    // Long enough to be seen; after it fades the red tab badge remains.
    this._alertBannerTimer = setTimeout(function() { App._hideAlertBanner(); }, 15000);
  },

  _hideAlertBanner() {
    var b = document.getElementById('student-alert-banner');
    if (b) b.classList.remove('show');
    if (this._alertBannerTimer) { clearTimeout(this._alertBannerTimer); this._alertBannerTimer = null; }
  },

  // Short two-tone "ding" via WebAudio — no audio file needed.
  _playAlertSound() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = this._alertAudioCtx || new AC();
      this._alertAudioCtx = ctx;
      if (ctx.state === 'suspended') ctx.resume();
      var now = ctx.currentTime;
      [880, 1174.66].forEach(function(freq, i) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.0001, now + i * 0.18);
        gain.gain.exponentialRampToValueAtTime(0.22, now + i * 0.18 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.18 + 0.16);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now + i * 0.18); osc.stop(now + i * 0.18 + 0.18);
      });
    } catch(e) { /* audio blocked before first user gesture — badge still shows */ }
  },

  // Red count badge on the 学生管理 tab while students are waiting
  _updatePendingBadge() {
    var bar = document.getElementById('tab-bar');
    if (!bar || !this.isTeacher()) return;
    var n = this._currentPendingStudents().length;
    n += (this.state.loginAttempts || []).length;   // v201：名单外等着同意的也要红点
    var btn = null;
    bar.querySelectorAll('button').forEach(function(b) {
      if (b.getAttribute('onclick') === "App.switchTab('students')") btn = b;
    });
    if (!btn) return;
    var old = btn.querySelector('.tab-badge');
    if (n > 0) {
      if (!old) {
        var badge = document.createElement('span');
        badge.className = 'tab-badge';
        btn.appendChild(badge);
      }
      btn.querySelector('.tab-badge').textContent = n;
    } else if (old) {
      old.remove();
    }
  },

  // One tap on the alert banner lands here: open student management and put
  // the newest pending student right in front of the teacher — no scrolling
  // around trying to find them at the bottom of a long list.
  async gotoPendingStudents() {
    await this.switchTab('students');
    setTimeout(function() {
      var card = document.getElementById('pending-card-top');
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('flash');
        setTimeout(function() { card.classList.remove('flash'); }, 3200);
      }
    }, 100);
  },

  // Auto-polling - keeps data fresh on BOTH teacher and student devices.
  // Teacher: picks up new student registrations (every 15s) so a join
  //          request raises the alert banner as quickly as possible.
  // Student: picks up class assignments made by the teacher (every 15s)
  //          so the class badge updates promptly after the teacher
  //          assigns a class.
  startAutoSync() {
    if (this._syncInterval) clearInterval(this._syncInterval);
    // 15s for both roles: the teacher side needs to spot a new join request
    // fast enough to raise the alert banner, so the old 30s teacher interval
    // was dropped.
    var interval = 15000;
    // First poll right away (a teacher who just logged in shouldn't wait a
    // whole tick to see a pending re-join application), then on the timer.
    this.syncFromCloud();
    // v201：老师端白名单 + 名单外登录通知走 worker 接口，不依赖 textdb
    // 同步是否成功 —— 云端那一路挂了，拦截通知也照样要送到老师手上。
    if (this.isTeacher()) { this._syncApprovedRoster(); this._pollLoginAttempts(); }
    else { this._pollManualPass(); }   // v264：学生端每轮同步顺手查一次老师判过，就地放行
    this._syncInterval = setInterval(() => {
      this.syncFromCloud();
      if (this.isTeacher()) { this._syncApprovedRoster(); this._pollLoginAttempts(); }
      else { this._pollManualPass(); }
    }, interval);

    // Also sync whenever the app comes back to the foreground
    // (covers WeChat/browser tab switching, phone unlock)
    if (!this._visibilityHandler) {
      var self = this;
      this._visibilityHandler = function() {
        if (document.visibilityState === 'visible' && self.state.phone) {
          self.syncFromCloud();
          // v244/v246：切回来只补云端答题 / 已读记录，不重绘、不跳题
          // （quiet=true）。正在朗读时后台一律不打断，位置校正留给启动那次。
          self._restoreCloudProgress(true);
          // Clips whose transcription failed on a bad connection get another
          // go here — the audio is already safe in IndexedDB.
          Api.retryPendingTranscripts().catch(function(){});
          // v189：回到前台正好停在打卡表上，就把后台再拉一次 ——
          // 孩子刚在这台手机上做完，切回来能立刻看到自己那一格变 ✓。
          if (['checkin', 'compare', 'daily', 'scores', 'myprogress'].indexOf(self.state.currentTab) >= 0) {
            self._pullCloudCheckins(self.state.currentTab === 'myprogress' ? 'me' : 'class')
              .then(function(changed) {
                if (changed > 0 || self._ckPaintedSeq !== self._ckPullSeq) self.renderContent();
              })
              .catch(function(){});
          }
        }
      };
      document.addEventListener('visibilitychange', this._visibilityHandler);
    }
    // v189（家长 2026-11-08）：「什么时候登录都和当下的数据对上」。
    // v251：60 秒 → 20 秒。老师盯着打卡表时，孩子刚打完最多等 20 秒就出现，
    // 不再出现「等好久才刷出最新」。只在数据页可见时拉，不打扰做题。
    if (this._ckTimer) clearInterval(this._ckTimer);
    var liveSelf = this;
    this._ckTimer = setInterval(function() {
      if (document.visibilityState !== 'visible') return;
      var t = liveSelf.state.currentTab;
      if (['checkin', 'compare', 'daily', 'scores', 'myprogress'].indexOf(t) < 0) return;
      liveSelf._pullCloudCheckins(t === 'myprogress' ? 'me' : 'class')
        .then(function(changed) {
          if (liveSelf.state.currentTab !== t) return;
          if (changed > 0 || liveSelf._ckPaintedSeq !== liveSelf._ckPullSeq) liveSelf.renderContent();
        })
        .catch(function(){});
    }, 20000);
  },

  // v251：登录后就预热这些「一进去就要是最新」的数据。
  // 之前都是等手指点到页签才发请求，于是第一屏是 0/✗，几秒后才变。
  _warmData() {
    var self = this;
    try { this._pullCloudCheckins(this.state.currentTab === 'myprogress' ? 'me' : 'class'); } catch (e) {}
    if (this.isTeacher()) {
      try { this._warmIssues(); } catch (e) {}
    } else {
      try { this._warmIssues(); } catch (e) {}
    }
    try {
      if (typeof WordGame !== 'undefined' && WordGame && WordGame.prime) WordGame.prime();
    } catch (e) {}
    // 首次预热完立刻把当前数据页补画一次（预热在后台，不挡首屏）。
    try {
      this._pullCloudCheckins(this.state.currentTab === 'myprogress' ? 'me' : 'class')
        .then(function () {
          if (['checkin', 'compare', 'daily', 'scores', 'myprogress']
              .indexOf(self.state.currentTab) >= 0) self.renderContent();
        });
    } catch (e) {}
  },

  // ===== Settings =====
  showSettings() {
    this.showModal(
      '<div class="modal-header"><div class="modal-title">\u2699\ufe0f \u7cfb\u7edf\u8bbe\u7f6e</div><button class="modal-close" onclick="App.closeModal()">&times;</button></div>' +
      '<div class="modal-body">' +
        '<div class="settings-card">' +
          '<div class="sc-title">\u2601\ufe0f \u4e91\u7aef\u540c\u6b65</div>' +
          '<div class="sc-desc">\u5b66\u751f\u6ce8\u518c\u4fe1\u606f\u81ea\u52a8\u540c\u6b65\u5230\u4e91\u7aef\uff0c\u65e0\u9700\u624b\u52a8\u914d\u7f6e\u3002\u8001\u5e08\u767b\u5f55\u540e\u81ea\u52a8\u63a5\u6536\u5b66\u751f\u6ce8\u518c\u4fe1\u606f\u3002</div>' +
          '<div class="cloud-status on">\u2705 \u4e91\u7aef\u540c\u6b65\u5df2\u5f00\u542f\uff08\u81ea\u52a8\uff09</div>' +
          '<button class="btn btn-outline btn-sm mt-8" onclick="App.manualSync();App.closeModal()">\ud83d\udd04 \u7acb\u5373\u540c\u6b65</button>' +
        '</div>' +
        '<div class="settings-card">' +
          '<div class="sc-title">\ud83c\udfa4 \u8bed\u97f3\u8bbe\u7f6e</div>' +
          '<div class="sc-desc">\u5982\u679c\u5fae\u4fe1\u5185\u65e0\u6cd5\u64ad\u653e\u8bed\u97f3\uff0c\u8bf7\u70b9\u53f3\u4e0a\u89d2 \u00b7\u00b7\u00b7 \u9009\u62e9\u201c\u5728\u6d4f\u89c8\u5668\u4e2d\u6253\u5f00\u201d</div>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
          '<button class="btn btn-outline btn-sm" onclick="App.testTTS(1)">\ud83d\udd0a \u8bd5\u542c\u6709\u9053TTS</button>' +
          '<button class="btn btn-outline btn-sm" onclick="App.testTTS(2)">\ud83d\udd0a \u8bd5\u542c\u767e\u5ea6TTS</button>' +
          '<button class="btn btn-outline btn-sm" onclick="App.testTTS(3)">\ud83d\udd0a \u8bd5\u542c\u6d4f\u89c8\u5668TTS</button>' +
          '</div>' +
          '<div id="tts-test-result" style="margin-top:8px;font-size:max(calc(12px*var(--fs-sm)),var(--fs-sm-min))"></div>' +
        '</div>' +
        '<div class="settings-card">' +
          '<div class="sc-title">\ud83d\udcca \u6570\u636e\u7ba1\u7406</div>' +
          '<div class="sc-desc">\u672c\u5730\u6570\u636e\u4f1a\u81ea\u52a8\u5907\u4efd\u5230\u4e91\u7aef\u3002\u5982\u9700\u91cd\u7f6e\u672c\u5730\u6570\u636e\uff0c\u53ef\u4ee5\u624b\u52a8\u5bfc\u5165\u4e91\u7aef\u6570\u636e\u3002</div>' +
          '<button class="btn btn-outline btn-sm mt-8" onclick="App.syncFromCloud();alert(\'\u2705 \u5df2\u4ece\u4e91\u7aef\u540c\u6b65\u6700\u65b0\u6570\u636e\')">\ud83d\udcbe \u4ece\u4e91\u7aef\u6062\u590d\u6570\u636e</button>' +
        '</div>' +
      '</div>'
    );
  },

  saveSettings() {
    this.closeModal();
  },

  // Test TTS with specific source
  testTTS(source) {
    var self = this;
    var resultEl = document.getElementById('tts-test-result');
    var testText = 'Hello! Welcome to Amy English class.';
    var encoded = encodeURIComponent(testText);

    if (resultEl) resultEl.innerHTML = '<span style="color:var(--info)">\u23f3 \u6b63\u5728\u6d4b\u8bd5...</span>';

    var audioEl = document.getElementById('tts-player');
    if (!audioEl) audioEl = new Audio();

    // Stop any current audio
    this._stopCurrentAudio();
    this._speakToken = (this._speakToken || 0) + 1;
    var myToken = this._speakToken;
    this._ttsDone = false;
    this._currentAudio = audioEl;

    var url;
    if (source === 1) {
      url = 'https://dict.youdao.com/dictvoice?audio=' + encoded + '&type=2';
    } else if (source === 2) {
      url = 'https://fanyi.baidu.com/gettts?lan=en&text=' + encoded + '&spd=3&source=web';
    } else {
      // Browser speechSynthesis
      if (resultEl) resultEl.innerHTML = '<span style="color:var(--info)">\u23f3 \u6b63\u5728\u4f7f\u7528\u6d4f\u89c8\u5668\u5185\u7f6e\u8bed\u97f3...</span>';
      this._ttsCallback = function() {
        if (myToken !== self._speakToken) return;
        if (resultEl) resultEl.innerHTML = '<span style="color:var(--success)">\u2705 \u6d4f\u89c8\u5668TTS\u64ad\u653e\u5b8c\u6210\uff01\u5982\u679c\u542c\u5230\u4e86\u58f0\u97f3\uff0c\u8bf4\u660e\u6d4f\u89c8\u5668TTS\u53ef\u7528</span>';
      };
      this._speakWithSynthesis(testText, {}, myToken);
      return;
    }

    audioEl.onended = function() {
      if (myToken !== self._speakToken) return;
      self._ttsDone = true;
      self._currentAudio = null;
      if (resultEl) {
        var srcName = source === 1 ? '\u6709\u9053' : '\u767e\u5ea6';
        resultEl.innerHTML = '<span style="color:var(--success)">\u2705 ' + srcName + 'TTS\u64ad\u653e\u6210\u529f\uff01\u5982\u679c\u542c\u5230\u4e86\u58f0\u97f3\uff0c\u8bf4\u660e' + srcName + 'TTS\u53ef\u7528</span>';
      }
    };
    audioEl.onerror = function() {
      if (myToken !== self._speakToken) return;
      self._ttsDone = true;
      self._currentAudio = null;
      if (resultEl) {
        var srcName = source === 1 ? '\u6709\u9053' : '\u767e\u5ea6';
        resultEl.innerHTML = '<span style="color:var(--danger)">\u274c ' + srcName + 'TTS\u52a0\u8f7d\u5931\u8d25\uff0c\u8bf7\u5c1d\u8bd5\u5176\u4ed6\u9009\u9879</span>';
      }
    };

    audioEl.src = url;
    audioEl.load();
    var playPromise = audioEl.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.catch(function(err) {
        if (myToken !== self._speakToken) return;
        self._ttsDone = true;
        self._currentAudio = null;
        if (resultEl) {
          var srcName = source === 1 ? '\u6709\u9053' : '\u767e\u5ea6';
          resultEl.innerHTML = '<span style="color:var(--danger)">\u274c ' + srcName + 'TTS\u64ad\u653e\u5931\u8d25\uff1a' + (err.message || err.name || '\u672a\u77e5\u9519\u8bef') + '\u3002\u53ef\u80fd\u662f\u624b\u673a\u6d4f\u89c8\u5668\u9650\u5236\uff0c\u8bf7\u5728\u6d4f\u89c8\u5668\u4e2d\u6253\u5f00\u540e\u5c1d\u8bd5</span>';
        }
      });
    }

    // Timeout
    setTimeout(function() {
      if (!self._ttsDone && myToken === self._speakToken) {
        if (resultEl) {
          var srcName = source === 1 ? '\u6709\u9053' : '\u767e\u5ea6';
          resultEl.innerHTML = '<span style="color:var(--warning)">\u23f3 ' + srcName + 'TTS\u8d85\u65f6\uff0c\u8bf7\u5c1d\u8bd5\u5176\u4ed6\u9009\u9879</span>';
        }
      }
    }, 8000);
  },

  // ===== Tabs =====
  renderTabs() {
    const bar = document.getElementById('tab-bar');
    const isTeacher = this.isTeacher();
    // v233：给顶栏标记老师模式——品牌名横排放最左、设置按钮最右、顶栏拉满
    // 整屏并压到最矮（fixed 钉住不随滚动、挡题最少）。class 同时打在
    // .nav-wrap / .container / .navbar 三层，CSS 才能把外层容器的最大宽度
    // 限制解掉，真正做到"拉满整个界面"。学生端不加，沿用原来的样子。
    const nav = bar ? bar.closest('.navbar') : null;
    if (nav) {
      nav.classList.toggle('teacher-mode', isTeacher);
      const wrap = nav.closest('.nav-wrap');
      const ctr = nav.closest('.container');
      if (wrap) wrap.classList.toggle('teacher-mode', isTeacher);
      if (ctr) ctr.classList.toggle('teacher-mode', isTeacher);
    }
    let tabs;
    // Icons are sprite ids from the <symbol> set in index.html — no emoji.
    if (isTeacher) {
      tabs = [
        // v231：第一页仍是「周计划」；页签顺序按老师 2026-11-27 的要求重排——
        // 「错题本」挪到「题库预览」左边，「打卡监控 / 游戏试玩」紧挨在题库预览
        // 右边，方便老师查题 + 看孩子做题 + 试玩这三个动作连在一起做。
        { id: 'weekly', icon: 'i-list', name: '周计划' },
        { id: 'errors', icon: 'i-close', name: '错题本' },
        // v134：老师自己想先做一遍、提前发现问题的那一屏。渲染的就是学生
        // 做题的那套界面（renderStage），不是另做一份预览版 —— 不然"看到的
        // 和学生看到的不一样"就没意义了。
        { id: 'preview', icon: 'i-eye', name: '题库预览' },
        { id: 'checkin', icon: 'i-chart', name: '打卡监控' },
        // v244：孩子端自动报上来的卡住 / 没声音 / 识别失败，老师手机上直接处理。
        { id: 'issues', icon: 'i-close', name: '异常处理' },
        // v194：老师也能试玩（按满额 3 分钟），方便验收孩子的游戏。
        { id: 'wordgame', icon: 'i-game', name: '游戏试玩' },
        { id: 'daily', icon: 'i-calendar', name: '每日详情' },
        { id: 'edit', icon: 'i-pencil', name: '作业编辑' },
        { id: 'scores', icon: 'i-trend', name: '成绩分析' },
        { id: 'print', icon: 'i-printer', name: '错题卷打印' },
        { id: 'speaking', icon: 'i-mic', name: '口语记录' },
        { id: 'students', icon: 'i-users', name: '学生管理' },
        { id: 'classmgmt', icon: 'i-layers', name: '班级管理' },
      ];
    } else {
      // Non-teacher: see today's homework, own child progress, class comparison, own error book
      tabs = [
        { id: 'today', icon: 'i-doc', name: '今日作业' },
        // v194：小游戏放在「今日作业」旁边 —— 做完题一抬手就能看到入口。
        { id: 'wordgame', icon: 'i-game', name: '单词乐园' },
        { id: 'myprogress', icon: 'i-chart', name: '孩子打卡' },
        { id: 'compare', icon: 'i-trophy', name: '完成率对比' },
        { id: 'myerrors', icon: 'i-close', name: '错题改错' },
      ];
    }
    bar.innerHTML = tabs.map(t => `<button class="${t.id===this.state.currentTab?'active':''}" onclick="App.switchTab('${t.id}')"><svg class="icon"><use href="#${t.icon}"/></svg>${t.name}</button>`).join('');
    this._setupTabScroll(bar);
    // Keep the pending-student red badge alive — renderTabs rebuilds the
    // buttons' innerHTML, which would otherwise wipe it.
    if (isTeacher) this._updatePendingBadge();
  },

  // The tab strip scrolls horizontally when it overflows. Touch can swipe it,
  // but a mouse cannot scroll an overflow-x container — so tabs pushed off the
  // end were simply unreachable on a narrow desktop window. Three fixes:
  // map the wheel onto it, fade the right edge so it looks scrollable, and
  // always bring the active tab into view.
  _setupTabScroll(bar) {
    const sync = () => {
      const over = bar.scrollWidth > bar.clientWidth + 1;
      bar.classList.toggle('is-overflowing', over);
      bar.classList.toggle('at-end', over && bar.scrollLeft + bar.clientWidth >= bar.scrollWidth - 2);
    };

    if (!bar._scrollWired) {
      bar._scrollWired = true;
      bar.addEventListener('wheel', (e) => {
        if (bar.scrollWidth <= bar.clientWidth) return;
        // Trackpads send deltaX; mice only send deltaY. Use whichever is bigger.
        const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (!d) return;
        e.preventDefault();
        bar.scrollLeft += d;
      }, { passive: false });
      bar.addEventListener('scroll', sync, { passive: true });
      window.addEventListener('resize', sync);
    }

    // v220：以前用 active.scrollIntoView({block:'nearest',inline:'nearest'})，
    // 它会连带滚动**所有祖先可滚容器**（整页 + body + tab-bar）。当恢复到的
    // active 是最后一个页签（12 个页签里的最后一个），tab-bar 会被
    // 一路横滚到最右，前 11 个页签全被挤出屏幕 —— 家长 2026-11-21 说的
    // 「刚开始只能看见玩游戏这个界面，其他的界面都看不到」正是这个。
    // 现在只动 tab-bar 自己的 scrollLeft，且仅在 active 真的在可视区外时
    // 才滚一点点，首帧尽量让所有页签都露出来。
    const activeBtn = bar.querySelector('button.active');
    if (activeBtn) {
      const left = activeBtn.offsetLeft;
      const right = left + activeBtn.offsetWidth;
      const viewL = bar.scrollLeft;
      const viewR = viewL + bar.clientWidth;
      let target = null;
      if (left < viewL + 4) target = Math.max(0, left - 8);
      else if (right > viewR - 4) target = Math.max(0, right - bar.clientWidth + 8);
      if (target !== null) {
        try { bar.scrollLeft = target; }
        catch (e) { bar.style.scrollBehavior = 'auto'; bar.scrollLeft = target; }
      }
    }
    sync();
  },

  async switchTab(tab) {
    // A pending auto-advance must not fire after the child has navigated away,
    // or it silently skips a question when they come back.
    clearTimeout(this._advanceTimer);
    // v194：离开「单词乐园」立刻把正在进行的这一轮结算入账。否则家长随手
    // 切到别的页签看一眼，孩子这轮的分数就白打了。
    if (this.state.currentTab === 'wordgame' && tab !== 'wordgame' && typeof WordGame !== 'undefined') {
      WordGame.onLeave();
    }

    // v130：点一下必须**立刻**切屏。
    //
    // 以前这里在 renderContent() 之前 await 了一次云端拉取，于是从手指落下到
    // 内容变样要等一整趟网络往返 —— 大陆手机数据下 300ms~2s，家长的感觉就是
    // 「点了没反应」，然后连点好几下。选项卡高亮倒是瞬间变了，内容却停在上一
    // 屏，看起来像卡死。
    //
    // 现在拆成两步：
    //   ① 立刻用**本机已有数据**同步渲染一次 —— 一帧内出画面；
    //   ② 云端数据回来后，只有真的变了才补渲染一次（没变就不动，避免闪烁）。
    //
    // 本机数据不是"空"：打卡记录本来就落在 localStorage，登录时也拉过一次，
    // 所以第一屏不是占位图，只是可能比云端略旧。拉失败就保持现状 ——
    // 一断网就把全班显示成"未打卡"是最坏的降级方式（这条原则没变）。
    //
    // 连点同一个页签直接忽略：重画一遍内容一样，还会把滚动位置顶回去。
    // 「口语记录」除外 —— 每次进去都要重新读一遍 IndexedDB，新录的才会出现。
    if (tab !== 'speaking' && this.state.currentTab === tab && this._tabPainted) return;
    this._tabPainted = true;

    this.state.currentTab = tab;
    this._saveTab(tab);          // v150：刷新 / 下拉刷新后回到这一屏
    // v208：进「学生管理」顺手拉一次设备档案，不阻塞切页，拉到再补画一次。
    if (tab === 'students' && this.isTeacher()) {
      const selfTab = this;
      this._pullDeviceList().then(function () {
        if (selfTab.state.currentTab === 'students') {
          try { selfTab.renderContent(); } catch (e) {}
        }
      });
    }
    this.renderTabs();

    // 「口语记录」例外：它读的是 IndexedDB，渲染函数是同步的、没法 await，
    // 所以必须先拉回来再渲染，否则第一屏是空的。
    if (tab === 'speaking') {
      try {
        this.state.speakingRecords = await Api.getSpeakingRecords();
        // Pair each score with its clip so the teacher can actually listen.
        const clips = await Api.getRecordings({});
        const byId = {};
        clips.forEach(c => { byId[c.id] = c.url; });
        this.state.speakingRecords.forEach(r => { r.audioUrl = byId[r.clipId] || null; });
      } catch(e) { this.state.speakingRecords = []; }
    }

    // ① 先画出来 —— 不等网络
    this.renderContent();

    // ② 再去拉云；回来了且数据真的变了，补渲染一次
    const needsCheckins = ['myprogress', 'compare', 'daily', 'checkin', 'scores'];
    if (needsCheckins.indexOf(tab) >= 0) {
      const scope = tab === 'myprogress' ? 'me' : 'class';
      // 换了 tab 就作废这次补渲染 —— 否则人已经走了，旧数据还把新页面刷掉。
      const token = (this._tabSeq || 0) + 1;
      this._tabSeq = token;
      this._pullCloudCheckins(scope).then((changed) => {
        if (this._tabSeq !== token) return;        // 已经切走了
        if (this.state.currentTab !== tab) return;
        // v189：切进来看的这一眼必须是后台最新那份。以前"数据没变就不重画"
        // 的优化把第一次也挡掉了 —— 第一屏画的时候云端数据还没到，全是 ✗；
        // 等拉回来了，"本机记录没变化" → 不重画 → 死叉留在屏幕上。
        if (!changed && this._ckPaintedSeq === this._ckPullSeq) return;
        this.renderContent();
      }).catch(e => { console.warn('pull checkins failed:', e); });
    }
  },

  async renderContent() {
    const area = document.getElementById('content-area');
    const isTeacher = this.isTeacher();
    const tab = this.state.currentTab;
    // v134：每次渲染先把"生效的是哪一周"重新对齐一次（老师预览下周时是下周，
    // 其它任何时候都是本周）。放在最前面，保证下面所有渲染读到的 HOMEWORK_DATA
    // 一定是对的。见 _syncWeekData 的注释。
    this._syncWeekData();
    // Only the homework stage locks the page; every other view scrolls.
    // 老师预览走的是同一套舞台，所以也要 stage-mode —— 不然同一个界面在
    // 老师这儿长得跟学生那儿不一样，"和学生界面一样"就落空了。
    const inPreviewStage = isTeacher && tab === 'preview';
    document.body.classList.toggle('stage-mode',
      (!isTeacher && tab === 'today') || inPreviewStage);
    // preview-mode 只负责给舞台让出顶栏那一行的高度（见 index.html），
    // 舞台内部样式不动 —— 学生看到的还是原来那一屏。
    document.body.classList.toggle('preview-mode', inPreviewStage);

    // Assign/delete/update all end with renderContent — refresh the
    // pending badge here so the count always matches reality.
    if (isTeacher) this._updatePendingBadge();

    if (isTeacher) {
      switch(tab) {
        case 'weekly': area.innerHTML = this.renderWeekly(); break;
        case 'preview': area.innerHTML = this.renderPreview(); break;
        case 'daily': area.innerHTML = this.renderDaily(); break;
        case 'edit': area.innerHTML = this.renderEdit(); break;
        case 'checkin': area.innerHTML = this.renderCheckin(); break;
        case 'issues': area.innerHTML = await this.renderIssues(); break;
        case 'scores': area.innerHTML = this.renderScores(); break;
        case 'errors': area.innerHTML = await this.renderErrorBook(); break;
        case 'print': area.innerHTML = await this.renderPrint(); break;
        case 'speaking': area.innerHTML = this.renderSpeakingRecords(); break;
        case 'students': area.innerHTML = this.renderStudents(); break;
        case 'classmgmt': area.innerHTML = this.renderClassMgmt(); break;
        case 'wordgame': area.innerHTML = (typeof WordGame !== 'undefined') ? WordGame.render() : ''; break;
      }
    } else {
      switch(tab) {
        case 'today': area.innerHTML = this.renderToday(); break;
        case 'wordgame': area.innerHTML = (typeof WordGame !== 'undefined') ? WordGame.render() : ''; break;
        case 'myprogress': area.innerHTML = this.renderMyProgress(); break;
        case 'compare': area.innerHTML = this.renderCompare(); break;
        case 'myerrors': area.innerHTML = this.renderMyErrors(); break;
      }
    }
    // 舞台渲染完就把该锁的「下一题」锁上。以前只有 nextStep/prevStep 里会
    // 调 _applyStepLock，首次进入（刚登录、刚刷新、第一次落到这一题）时是
    // 漏的 —— 那一屏的门禁等于没上。
    if (!isTeacher && tab === 'today') {
      this._applyStepLock();
      // v252：口语题状态门已开却仍灰着时补亮（HAVEY 卡第一题）。
      this._selfHealSpeakingGate();
      // 位置一变化就落盘：这样"答到一半就退出"也能被记住，下次登录直接
      // 回到这一屏（而不只是回到"最后一道答过的题"）。
      this._savePos(this.state.currentDay);
    } else if (inPreviewStage) {
      // v138：预览和学生对同一套门禁 —— 少这一下，老师那边就是"没做题
      // 也能点下一题"。_savePos 不调：老师的位置不进学生账里。
      this._applyStepLock();
    }
    // v189：记下这一屏画的是"第几次从后台拉回来的数据"。拉到更新的版本时，
    // 上面那几个 .then 里一比对就知道该不该重画（见 _pullCloudCheckins）。
    if (['checkin', 'compare', 'daily', 'scores', 'myprogress'].indexOf(tab) >= 0) {
      this._ckPaintedSeq = this._ckPullSeq || 0;
    }
    // v194：游戏自己管 DOM 和计时，这里补一次挂载 —— 大厅刷新实时错题数，
    // 正在玩时补时钟。renderContent 被别处重画也不会把游戏打回起点。
    if (tab === 'wordgame' && typeof WordGame !== 'undefined') WordGame.mount();
  },

  // ===== Teacher: Weekly Plan =====
  renderWeekly() {
    const thisWeek = this.getWeekDates(0);
    const nextWeek = this.getWeekDates(1);
    let html = '<h2 style="color:var(--primary-dark);margin-bottom:12px">📋 作业周计划（本周 + 下周）</h2>';
    html += '<div class="stat-row mb-16">';
    html += '<div class="stat-box"><div class="num">' + HOMEWORK_DATA.length + '</div><div class="label">每天模块</div></div>';
    let totalMod = 0;
    HOMEWORK_DATA.forEach(d => totalMod += d.modules.length);
    html += '<div class="stat-box"><div class="num">' + totalMod + '</div><div class="label">周模块数</div></div>';
    html += '<div class="stat-box"><div class="num">' + this.state.students.length + '</div><div class="label">学生数</div></div>';
    let totalDur = 0;
    HOMEWORK_DATA.forEach(d => totalDur += d.total_duration);
    html += '<div class="stat-box"><div class="num">' + totalDur + '</div><div class="label">周总时长(分)</div></div>';
    html += '</div>';

    // Render one week block (weekOffset: 0=this week, 1=next week)
    //
    // v134：每个区块必须取**自己那一周**的题库。以前两处都遍历同一个
    // HOMEWORK_DATA，于是「下周」栏列出来的是本周的题、只是日期换成了下周的
    // —— 老师照它检查下周的题，检查的全是错的。（今天 WEEK_IDX=2，本该看到
    // WEEK4，实际看到的是 WEEK3。）
    var renderWeekBlock = (weekOffset, dates) => {
      var weekDays = (typeof hwWeekData === 'function') ? hwWeekData(weekOffset) : HOMEWORK_DATA;
      var label = weekOffset === 0
        ? '📅 本周作业（' + this.formatDateCn(dates[0]) + ' ~ ' + this.formatDateCn(dates[6]) + '）'
        : '📅 下周作业（' + this.formatDateCn(dates[0]) + ' ~ ' + this.formatDateCn(dates[6]) + '）';
      var out = '<h3 style="color:var(--primary-dark);margin:16px 0 8px">' + label + '</h3>';
      out += '<div class="day-grid">';
      weekDays.forEach((day, i) => {
        const isToday = this.isDayToday(i, weekOffset);
        out += '<div class="day-card ' + (day.is_speaking_day ? 'speaking' : '') + '" style="' + (isToday ? 'border-color:var(--primary);box-shadow:0 0 0 2px var(--primary-light)' : '') + '" onclick="App.viewDay(' + i + ',' + weekOffset + ')">';
        out += '<div class="day-name">' + day.day_cn + (isToday ? ' <span style="font-size:max(calc(11px*var(--fs-sm)),var(--fs-sm-min));color:var(--primary)">今天</span>' : '') + '</div>';
        out += '<div class="day-type" style="font-size:max(calc(11px*var(--fs-sm)),var(--fs-sm-min));color:var(--primary-dark)">' + this.formatDateCn(dates[i]) + '</div>';
        out += '<div class="day-type">' + (day.is_speaking_day ? '🎤 AI口语日' : '📝 练习日') + '</div>';
        out += '<div class="day-modules">' + day.modules.map(m => m.name_cn).join('<br>') + '</div>';
        out += '<div class="day-duration">共' + day.total_duration + '分钟</div>';
        // v134：一眼看出"点这里就是用学生那套界面做一遍"。
        // stopPropagation 是必须的 —— 不然会先触发卡片的 viewDay，两个都开。
        out += '<button class="btn btn-sm btn-outline mt-8" onclick="event.stopPropagation();App.openPreview(' + i + ',' + weekOffset + ')">👀 学生界面</button>';
        out += '</div>';
      });
      out += '</div>';
      return out;
    };

    html += renderWeekBlock(0, thisWeek);
    html += renderWeekBlock(1, nextWeek);
    // Hidden container used by viewDay for detail preview
    html += '<div id="day-detail"></div>';
    return html;
  },

  viewDay(idx, weekOffset) {
    weekOffset = weekOffset || 0;
    // v134：按 weekOffset 取对应那一周的题库（以前固定取本周的，所以点"下周"
    // 的卡片，展开的是本周的题）。
    const weekDays = (typeof hwWeekData === 'function') ? hwWeekData(weekOffset) : HOMEWORK_DATA;
    const day = weekDays[idx];
    const detail = document.getElementById('day-detail');
    if (!detail) return;
    const dateLabel = this.getDayDateLabel(idx, weekOffset);
    const weekLabel = weekOffset === 0 ? '本周' : '下周';
    let html = '<h3 style="color:var(--primary-dark);margin:16px 0 8px">' + weekLabel + day.day_cn + '（' + dateLabel + '）作业详情</h3>';
    // v134：题型清单 + 学生界面，两种看法，互不耽误
    html += '<div class="mb-16"><button class="btn-primary" onclick="App.openPreview(' + idx + ',' + weekOffset + ')">👀 用学生界面做一遍这一天</button></div>';
    day.modules.forEach(m => {
      html += '<div class="module-card">';
      html += '<div class="module-header"><span class="m-name">' + this.getModuleIcon(m.type) + ' ' + m.name_cn + '</span><span class="m-duration">' + m.duration + '分钟</span></div>';
      html += '<div class="module-body">';
      if (m.type === 'speaking' && m.questions) {
        m.questions.forEach((q, qi) => {
          html += '<div class="q-item">';
          html += '<div class="q-num">第' + (qi+1) + '题</div>';
          html += '<div class="q-text">' + q.sentence + '</div>';
          html += '<div class="text-sub fs-12">' + (q.sentence_cn||'') + '</div>';
          html += '<div class="q-options">';
          q.options.forEach((o, oi) => {
            const cls = oi === q.answer ? 'correct' : '';
            html += '<div class="q-option ' + cls + '">' + String.fromCharCode(65+oi) + '. ' + o + '</div>';
          });
          html += '</div>';
          html += '<div class="q-answer">正确答案：' + String.fromCharCode(65+q.answer) + '</div>';
          html += '<div class="q-explanation show"><div class="cn">' + (q.explanation_cn||'') + '</div><div class="en">' + (q.explanation_en||'') + '</div></div>';
          if (q.pronunciation_tips) html += '<div class="fs-12 mt-8" style="color:var(--info)">🗣️ 发音提示：' + q.pronunciation_tips + '</div>';
          html += '</div>';
        });
      } else if (m.type === 'vocabulary_game' && m.words) {
        m.words.forEach((w, wi) => {
          html += '<div class="q-item">';
          html += '<div class="q-num">单词' + (wi+1) + '</div>';
          html += '<div class="q-text">' + w.emoji + ' <strong>' + w.word + '</strong> ' + w.phonetic + '</div>';
          html += '<div class="text-sub fs-12">释义：' + w.meaning + '</div>';
          html += '<div class="text-sub fs-12">例句：' + w.example_en + ' ' + w.example_cn + '</div>';
          html += '<div class="mt-8">通关阶段：' + w.stages.map(s => this.getStageName(s.type)).join(' → ') + '</div>';
          html += '</div>';
        });
      } else if (m.type === 'writing_drill') {
        html += this._writingDrillPreviewHtml(m);
      } else if (m.type === 'writing_template') {
        html += '<div class="q-item">';
        html += '<div class="q-text">📝 ' + m.title + '</div>';
        html += '<div class="writing-banner">⚠️ ' + m.requirement_cn + '</div>';
        html += '<div class="writing-keywords">';
        m.keywords.forEach(k => html += '<span class="keyword-chip">' + k + '</span>');
        html += '</div>';
        html += '<div class="writing-essay">' + this.renderTemplateText(m) + '</div>';
        html += '<div class="q-answer">完整范文：<span style="white-space:pre-line">' + m.full_text + '</span></div>';
        html += '<div class="q-explanation show"><div class="cn">📖 ' + (m.explanation_cn||'') + '</div><div class="en">📘 ' + (m.explanation_en||'') + '</div></div>';
        html += '</div>';
      } else if (m.questions) {
        m.questions.forEach((q, qi) => {
          html += '<div class="q-item">';
          html += '<div class="q-num">第' + (qi+1) + '题</div>';
          if (m.passage && qi === 0) html += '<div class="card mb-8" style="background:var(--bg)"><div class="fs-12 text-sub mb-4">阅读材料：</div>' + m.passage + '</div>';
          html += '<div class="q-text">' + q.question + '</div>';
          if (q.options) {
            html += '<div class="q-options">';
            q.options.forEach((o, oi) => {
              const cls = oi === q.answer ? 'correct' : '';
              html += '<div class="q-option ' + cls + '">' + String.fromCharCode(65+oi) + '. ' + o + '</div>';
            });
            html += '</div>';
          }
          html += '<div class="q-answer">正确答案：' + (q.options ? String.fromCharCode(65+q.answer) : q.answer) + '</div>';
          html += '<div class="q-explanation show"><div class="cn">' + (q.explanation_cn||'') + '</div><div class="en">' + (q.explanation_en||'') + '</div></div>';
          html += '</div>';
        });
      }
      html += '</div></div>';
    });
    detail.innerHTML = html;
  },

  getModuleIcon(type) {
    const icons = { speaking:'🎤', vocabulary_game:'🎮', reading:'📖', grammar:'📐', multiple_choice:'📝', listening:'👂', cloze:'🔗', tense:'⏰', writing_template:'✍️', writing_drill:'🎙️', ket_pet:'🏆' };
    return icons[type] || '📚';
  },

  getStageName(type) {
    const names = { learn:'看图学词', image_choice:'看图选词', meaning_choice:'选释义', spell_fill:'拼写填空' };
    return names[type] || type;
  },

  renderTemplateText(m) {
    let text = m.template;
    m.blanks.forEach(b => {
      text = text.replace('{{' + b.id + '}}', '<span class="writing-blank" style="color:var(--primary)">[' + b.hint_cn + ']</span>');
    });
    return text;
  },

  // ===== Teacher: 题库预览（v134）========================================
  //
  // 老师 2026-10-16：「老师端能够看到两周的作业题，并且每天的作业题显示的
  // 和学生界面是一样的。这样的话，老师可以将做题做一遍，然后发现问题提前把
  // 后一天的题给更新一下……每天的题型和这个学生的题做题的界面给融合一下，
  // 这样的话，两个都不耽误」
  //
  // 实现要点只有一句：**这里渲染的就是学生的 renderStage()，不是另做的
  // 预览版**。只要另做一份，它就会慢慢走样，"和学生界面一样"这句承诺就废了。
  //
  // 老师在预览里怎么点都留不下痕迹，这不是靠这一页的自觉，而是靠三处已有的
  // 硬闸：
  //   · _recordAnswer 第一行 `if (this.isTeacher() || !this.state.phone) return;`
  //     —— 所有答案、打卡、错题上报的唯一汇集点
  //   · _savePos 同样第一行就 return —— 断点续做位置不会被污染
  //   · renderStage 内部所有"锁住下一题"的门禁都带 `!this.isTeacher()`
  //     —— 老师可以自由翻遍全天的题，不会被"没跟读够 60 分"卡住
  // 口语录音那条路上原来没有闸，v134 单独补了（见 _persistSpeakingClip）。
  //
  // 周数据：下周的题从 hwWeekData(1) 取。原来「周计划」两个区块都遍历同一个
  // HOMEWORK_DATA，「下周」栏显示的是本周的题 —— 老师提前检查下周的题，
  // 检查的根本不是下周要发的那份。
  openPreview(dayIdx, weekOffset) {
    this.state.previewDay = dayIdx;
    this.state.previewWeek = weekOffset || 0;
    this.state.currentDay = dayIdx;   // renderStage 内部按 currentDay 取词汇坐标
    this.state.stepIdx = 0;           // 老师是来查题的，不是来续做的，从头看
    this._pvPickerOpen = false;
    this._savePreviewPos();
    this.switchTab('preview');
  },

  closePreview() {
    this.state.previewDay = null;
    this.state.previewWeek = 0;
    this.state.stepIdx = 0;
    this._pvPickerOpen = false;
    this._savePreviewPos();           // 清掉存的位置（已退出预览）
    // 走 switchTab 而不是只 renderContent —— 它会把 currentTab 改掉，
    // 于是 _previewWeekOffset() 立刻回到 0，题库自动切回本周。
    this.switchTab('weekly');
  },

  // 预览页内换天 / 换周，不离开预览
  previewGo(dayIdx, weekOffset) {
    this.state.previewDay = dayIdx;
    this.state.previewWeek = weekOffset || 0;
    this.state.currentDay = dayIdx;
    this.state.stepIdx = 0;
    this._pvPickerOpen = false;
    this._savePreviewPos();
    this.renderContent();
  },

  // 老师 2026-10-27：题库预览刷新后要停在预览页（原来 'preview' 被排除在
  // 恢复名单外，刷新就被踢回周计划）。预览是"带选中对象"的临时页，光记
  // tab 不够 —— 天/周一起存下来，回来才能原样复现。
  _previewMemoryKey() { return 'amy_last_preview'; },
  _savePreviewPos() {
    try {
      const d = this.state.previewDay;
      if (d === null || d === undefined) localStorage.removeItem(this._previewMemoryKey());
      else localStorage.setItem(this._previewMemoryKey(),
        (this.state.previewWeek || 0) + '|' + d);
    } catch (e) {}
  },
  _restorePreviewPos() {
    var s = '';
    try { s = String(localStorage.getItem(this._previewMemoryKey()) || ''); } catch (e) {}
    var m = s.match(/^([01])\|([0-6])$/);
    return m ? { w: Number(m[1]), d: Number(m[2]) } : { w: 0, d: this.getTodayWeekdayIdx() };
  },

  // 老师 2026-10-27：查题时一天一天翻太费劲（要点「换天」→ 再点具体某天，
  // 两步还得瞄准小按钮）。顶栏直接给「‹ 前一天 / 后一天 ›」各一下到位，
  // 跨周自动切本周/下周（绝对天号 = weekOff*7 + dayIdx，在全部周内平移）。
  previewStep(delta) {
    const weekOff = this._previewWeekOffset();
    let d = this.state.previewDay;
    if (d === null || d === undefined) d = this.getTodayWeekdayIdx();
    // 预览只覆盖本周/下周两周（和「换天」浮层的两个按钮一致）；
    // 最后一周内容不足时 hwWeekData 自然退化，周号仍真实。
    const maxAbs = 13;
    let abs = (weekOff || 0) * 7 + d + delta;
    if (abs < 0) abs = 0;
    if (abs > maxAbs) abs = maxAbs;
    this.previewGo(abs % 7, Math.floor(abs / 7));
  },

  togglePvPicker() {
    this._pvPickerOpen = !this._pvPickerOpen;
    this.renderContent();
  },

  renderPreview() {
    const weekOff = this._previewWeekOffset();
    const weekDays = (typeof hwWeekData === 'function') ? hwWeekData(weekOff) : HOMEWORK_DATA;
    let d = this.state.previewDay;
    if (d === null || d === undefined || !weekDays[d]) d = this.getTodayWeekdayIdx();
    // 回写：下面 renderStage 读的是 state.currentDay，两边必须是同一天
    this.state.previewDay = d;
    this.state.currentDay = d;

    const day = weekDays[d];

    let html = '';

    // ---- 顶栏（占 --pv-h 那一行，舞台自动让位）----
    // 一键翻天：前一天 / 后一天，点一下就走（v158）；「换天 ▾」保留给直接跳。
    // v168（家长 2026-10-30）：手机上一行挤不下，日期被省略号吞掉看不见。
    // 改成两行小字：第一行「退出 · 本周/下周·周X · 换天」，第二行
    // 「‹ 前一天 · 📅 完整日期 · 后一天 ›」—— 日期永远完整可见。
    const maxAbs = 13;
    const abs = (weekOff || 0) * 7 + d;
    html += '<div class="pv-bar">';
    html += '<div class="pv-line">';
    html += '<button class="btn btn-sm" onclick="App.closePreview()">✕ 退出</button>';
    html += '<span class="pv-title">👀 ' + (weekOff === 0 ? '本周' : '下周') + ' · ' + day.day_cn
         + (this.isDayToday(d, weekOff) ? '（今天）' : '') + '</span>';
    html += '<button class="btn btn-sm btn-outline" onclick="App.togglePvPicker()">换天 ▾</button>';
    html += '</div>';
    html += '<div class="pv-line">';
    html += '<button class="btn btn-sm btn-outline" onclick="App.previewStep(-1)"'
         + (abs <= 0 ? ' disabled' : '') + '>‹ 前一天</button>';
    html += '<span class="pv-date">📅 ' + this.getDayDateLabel(d, weekOff) + '</span>';
    html += '<button class="btn btn-sm btn-outline" onclick="App.previewStep(1)"'
         + (abs >= maxAbs ? ' disabled' : '') + '>后一天 ›</button>';
    html += '</div>';
    html += '</div>';

    // ---- 换天浮层：默认收起，不影响舞台高度 ----
    if (this._pvPickerOpen) {
      html += '<div class="pv-picker">';
      html += '<div class="pv-row">';
      html += '<button class="btn btn-sm ' + (weekOff === 0 ? 'btn-primary' : '') + '" onclick="App.previewGo(' + d + ',0)">本周</button>';
      html += '<button class="btn btn-sm ' + (weekOff === 1 ? 'btn-primary' : '') + '" onclick="App.previewGo(' + d + ',1)">下周</button>';
      html += '<span class="fs-12 text-sub" style="align-self:center;margin-left:auto">点日期直接跳过去</span>';
      html += '</div>';
      html += '<div class="pv-row">';
      weekDays.forEach((dd, i) => {
        const on = i === d;
        html += '<button class="btn btn-sm ' + (on ? 'btn-primary' : '') + '" onclick="App.previewGo(' + i + ',' + weekOff + ')">'
             + dd.day_cn + (this.isDayToday(i, weekOff) ? '·今天' : '') + '</button>';
      });
      html += '</div>';
      html += '<div class="pv-mods">' + this.getDayDateLabel(d, weekOff) + ' · 共'
           + (day.total_duration || 0) + '分钟 · '
           + (day.modules || []).map(m => m.name_cn).join(' · ') + '</div>';
      html += '</div>';
    }

    // ---- 学生界面本体：同一个函数，逐字未改 ----
    html += this.renderStage(d);
    return html;
  },

  // ===== Teacher: Daily Detail =====
  renderDaily() {
    let html = '<h2 style="color:var(--primary-dark);margin-bottom:12px">📅 每日作业详情 · 第 ' + (this._weekIdx() + 1) + ' 周</h2>';
    html += '<div class="day-grid mb-16">';
    HOMEWORK_DATA.forEach((day, i) => {
      html += '<div class="day-card ' + (i===this.state.currentDay?'':'') + '" style="' + (i===this.state.currentDay?'border-color:var(--primary)':'') + '" onclick="App.selectDay(' + i + ')">';
      html += '<div class="day-name">' + day.day_cn + (this.isDayToday(i, 0) ? ' <span style="font-size:max(calc(11px*var(--fs-sm)),var(--fs-sm-min));color:var(--primary)">今天</span>' : '') + '</div>';
      html += '<div class="day-type" style="font-size:max(calc(11px*var(--fs-sm)),var(--fs-sm-min));color:var(--primary-dark)">' + this.getDayDateLabel(i, 0) + '</div>';
      html += '<div class="day-type">' + day.modules.map(m=>m.name_cn).join('·') + '</div>';
      html += '</div>';
    });
    html += '</div>';
    const day = HOMEWORK_DATA[this.state.currentDay];
    html += '<div id="day-detail">' + this.renderDayModules(day) + '</div>';
    return html;
  },

  selectDay(idx) {
    this.state.currentDay = idx;
    this.renderContent();
  },

  renderDayModules(day) {
    const dayIdx = HOMEWORK_DATA.indexOf(day);
    let html = '<h3 style="color:var(--primary-dark);margin:8px 0 12px">' + day.day_cn + '（' + this.getDayDateLabel(dayIdx >= 0 ? dayIdx : 0, 0) + '）· 共' + day.total_duration + '分钟</h3>';
    day.modules.forEach(m => {
      html += '<div class="module-card">';
      html += '<div class="module-header"><span class="m-name">' + this.getModuleIcon(m.type) + ' ' + m.name_cn + '</span><span class="m-duration">' + m.duration + '分钟</span></div>';
      html += '<div class="module-body">';
      // Show all questions with answers and explanations (teacher view)
      if (m.type === 'speaking' && m.questions) {
        m.questions.forEach((q, qi) => {
          html += '<div class="q-item">';
          html += '<div class="q-num">第' + (qi+1) + '题</div>';
          html += '<div class="q-text">' + q.sentence + '</div>';
          html += '<div class="text-sub fs-12">' + q.sentence_cn + '</div>';
          html += '<div class="q-options">';
          q.options.forEach((o, oi) => {
            html += '<div class="q-option ' + (oi===q.answer?'correct':'') + '">' + String.fromCharCode(65+oi) + '. ' + o + '</div>';
          });
          html += '</div>';
          html += '<div class="q-answer">✅ 正确答案：' + String.fromCharCode(65+q.answer) + '</div>';
          if (q.pronunciation_tips) html += '<div class="fs-12 mt-8" style="color:var(--info)">🗣️ ' + q.pronunciation_tips + '</div>';
          html += '<div class="q-explanation show"><div class="cn">📖 ' + q.explanation_cn + '</div><div class="en">📘 ' + q.explanation_en + '</div></div>';
          html += '</div>';
        });
      } else if (m.type === 'vocabulary_game' && m.words) {
        m.words.forEach((w, wi) => {
          html += '<div class="q-item">';
          html += '<div class="q-num">单词' + (wi+1) + '</div>';
          html += '<div class="q-text" style="font-size:max(calc(18px*var(--fs)),var(--fs-min))">' + w.emoji + ' <strong>' + w.word + '</strong> ' + w.phonetic + ' = ' + w.meaning + '</div>';
          html += '<div class="text-sub fs-12">例句：' + w.example_en + ' ' + w.example_cn + '</div>';
          html += '<div class="mt-8 fs-12">闯关阶段：</div>';
          w.stages.forEach((s, si) => {
            html += '<div class="fs-12 text-sub">' + (si+1) + '. ' + this.getStageName(s.type);
            if (s.prompt) html += ' — ' + s.prompt;
            if (s.answer) html += ' (答案: ' + s.answer + ')';
            html += '</div>';
          });
          html += '</div>';
        });
      } else if (m.type === 'writing_drill') {
        html += this._writingDrillPreviewHtml(m);
      } else if (m.type === 'writing_template') {
        html += '<div class="q-item">';
        html += '<div class="q-text">✍️ ' + m.title + '</div>';
        html += '<div class="writing-banner">⚠️ ' + m.requirement_cn + '</div>';
        html += '<div class="writing-keywords">';
        m.keywords.forEach(k => html += '<span class="keyword-chip">' + k + '</span>');
        html += '</div>';
        html += '<div class="writing-essay">' + this.renderTemplateText(m) + '</div>';
        html += '<div class="q-answer">完整范文：<span style="white-space:pre-line">' + m.full_text + '</span></div>';
        html += '<div class="q-explanation show"><div class="cn">📖 ' + m.explanation_cn + '</div><div class="en">📘 ' + m.explanation_en + '</div></div>';
        html += '</div>';
      } else if (m.questions) {
        if (m.passage) html += '<div class="card mb-8" style="background:var(--bg)"><div class="fs-12 text-sub mb-4">📄 阅读材料：</div>' + (m.passage_cn||'') + '<br>' + m.passage + '</div>';
        m.questions.forEach((q, qi) => {
          html += '<div class="q-item">';
          html += '<div class="q-num">第' + (qi+1) + '题</div>';
          html += '<div class="q-text">' + q.question + '</div>';
          if (q.options) {
            html += '<div class="q-options">';
            q.options.forEach((o, oi) => {
              html += '<div class="q-option ' + (oi===q.answer?'correct':'') + '">' + String.fromCharCode(65+oi) + '. ' + o + '</div>';
            });
            html += '</div>';
          }
          html += '<div class="q-answer">✅ 正确答案：' + (q.options ? String.fromCharCode(65+q.answer) : q.answer) + '</div>';
          html += '<div class="q-explanation show"><div class="cn">📖 ' + q.explanation_cn + '</div><div class="en">📘 ' + q.explanation_en + '</div></div>';
          html += '</div>';
        });
      }
      html += '</div></div>';
    });
    return html;
  },

  // ===== Teacher: Edit =====
  renderEdit() {
    let html = '<h2 style="color:var(--primary-dark);margin-bottom:12px">✏️ 作业编辑</h2>';
    html += '<p class="text-sub mb-16">点击模块可修改名称、时长和说明</p>';
    HOMEWORK_DATA.forEach((day, di) => {
      html += '<div class="card mb-16">';
      html += '<div class="card-title">' + day.day_cn + '（本周' + this.getDayDateLabel(di, 0) + '）· ' + day.theme_cn + ' · 共' + day.total_duration + '分钟</div>';
      day.modules.forEach((m, mi) => {
        html += '<div class="flex-between mb-8 p-8" style="background:var(--bg);border-radius:8px">';
        html += '<span>' + this.getModuleIcon(m.type) + ' ' + m.name_cn + ' (' + m.duration + '分钟)</span>';
        html += '<button class="btn btn-outline btn-sm" onclick="App.editModule(' + di + ',' + mi + ')">编辑</button>';
        html += '</div>';
      });
      html += '</div>';
    });
    return html;
  },

  editModule(di, mi) {
    const m = HOMEWORK_DATA[di].modules[mi];
    this.showModal(`
      <div class="modal-header"><div class="modal-title">编辑模块</div><button class="modal-close" onclick="App.closeModal()">&times;</button></div>
      <div class="modal-body">
        <div class="form-group"><label>模块名称</label><input type="text" id="edit-name" value="${m.name_cn}"></div>
        <div class="form-group"><label>时长（分钟）</label><input type="number" id="edit-duration" value="${m.duration}"></div>
        <div class="form-group"><label>说明</label><textarea id="edit-note" rows="3" placeholder="模块说明">${m.requirement_cn||m.theme_cn||''}</textarea></div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-primary" onclick="App.saveEdit(${di},${mi})">保存</button>
        <button class="btn btn-outline" onclick="App.closeModal()">取消</button>
      </div>
    `);
  },

  saveEdit(di, mi) {
    const m = HOMEWORK_DATA[di].modules[mi];
    m.name_cn = document.getElementById('edit-name').value;
    m.duration = parseInt(document.getElementById('edit-duration').value);
    const note = document.getElementById('edit-note').value;
    if (m.requirement_cn !== undefined) m.requirement_cn = note;
    // Recalculate total duration
    HOMEWORK_DATA[di].total_duration = HOMEWORK_DATA[di].modules.reduce((s,mod) => s + mod.duration, 0);
    this.closeModal();
    this.renderContent();
  },

  // ===== Teacher: Check-in Monitor =====

  // 打卡数据来自后台，不是老师这台手机上"攒"出来的。这一条把两件事直说：
  //   1. 后台到底收到了多少条（收了 0 条就等于"全是未打卡"，家长一眼能判断
  //      是"孩子没传"还是"系统没显示"）；
  //   2. **还没上传的孩子是谁** —— 家长知道该让哪几个孩子去开一次 App。
  // 家长 2026-10-14：「他们打卡的东西从我这一个账号就能看见，而不是非要他们
  // 下拉我才能收到」。这条就是那个"一个账号看全班"的入口。
  _checkinSyncStrip() {
    const tag = this._weekTag();
    // 只点名本班学生（_classRoster），测试号/未分配号绝不进这个名单。
    const students = this._classRoster();
    let cloudRows = 0, latest = '';
    const reported = {};
    students.forEach(s => {
      let n = 0;
      HOMEWORK_DATA.forEach((d, di) => {
        // v161：直接数云端纯档 —— 只有"后台回来的"才算上传过，
        // 老师本机自己点出来的记录不算（否则会假报"已上传"）。
        const ck = this._clsCk(s.id, di);
        if (!ck) return;
        n++; cloudRows++;
        if (ck.at && String(ck.at) > latest) latest = String(ck.at);
      });
      if (n) reported[s.id] = n;
    });
    const missing = students.filter(s => !reported[s.id]);

    let when = '';
    if (latest) {
      const d = new Date(latest);
      if (!isNaN(d.getTime())) {
        const mins = Math.round((Date.now() - d.getTime()) / 60000);
        const hhmm = String(d.getHours()).padStart(2, '0') + ':'
                   + String(d.getMinutes()).padStart(2, '0');
        when = hhmm + (mins >= 0 && mins < 720
          ? '（' + (mins < 1 ? '刚刚' : mins + ' 分钟前') + '）' : '');
      }
    }

    let html = '<div class="card mb-16 sync-strip">';
    html += '<div class="sync-head"><span class="sync-title">📡 数据来自后台（孩子手机自动上传）</span>';
    html += '<button class="btn btn-outline btn-sm" onclick="App.refreshCheckins(this)">🔄 重新拉取</button></div>';
    html += '<div class="sync-line">本周从后台收到 <b>' + cloudRows + '</b> 条打卡记录';
    html += when ? '，最近一次 <b>' + this._escHtml(when) + '</b>' : '（还没有收到任何记录）';
    html += '</div>';
    if (!students.length) {
      html += '<div class="sync-line text-sub">名单里还没有学生。</div>';
    } else if (missing.length) {
      html += '<div class="sync-line sync-warn">还没上传的 <b>' + missing.length + '</b> 位：'
            + missing.map(s => this._escHtml(s.name)).join('、')
            + '<br><span class="sync-tip">让这几位同学各自打开一次 App，就会自动上传'
            + '（不用做题、不用下拉刷新）。</span></div>';
    } else {
      html += '<div class="sync-line sync-ok">全班 ' + students.length + ' 位本周都已有记录 ✅</div>';
    }
    // v189：后台有行、名单里认不出来的情况单独说一句。家长 2026-11-08 问的
    // "别的孩子有数据，他这一行全是叉"就是这个 —— 孩子换过设备，后台留下了
    // 另一个编号，姓名又对不上名单，那条记录谁都不显示。
    const orphAll = this._ckOrphan || {};
    const clsList = (this.state.classes || []).filter(Boolean);
    const orph = Object.keys(orphAll).filter(k => {
      const o = orphAll[k];
      return o && o.klass && (!clsList.length || clsList.indexOf(o.klass) >= 0);
    });
    if (orph.length) {
      html += '<div class="sync-line sync-warn">还有 <b>' + orph.length
            + '</b> 条后台记录对不上名单：'
            + orph.slice(0, 8).map(k => this._escHtml(orphAll[k].name)).join('、')
            + '<br><span class="sync-tip">这些是换过手机/换过浏览器留下的旧编号。'
            + '让孩子再打开一次 App 就会自动归位（姓名+手机号已能自动认领）。</span></div>';
    }
    html += '</div>';
    return html;
  },

  // 老师版"刷新"：不用下拉，点一下就把后台再拉一遍。
  async refreshCheckins(btn) {
    const label = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = '⏳ 正在拉取…'; }
    try {
      await this._pullCloudCheckins('class');
      this.renderContent();
      this.showToast('✅ 已从后台拉取最新打卡记录');
    } catch (e) {
      // 拉失败保持原样显示（本机那份不动）—— 断网不该把界面清空。
      if (btn) { btn.disabled = false; btn.textContent = label; }
      this.showToast('⚠️ 拉取失败，再试一次就好');
    }
  },

  // v263：老师要能回头核对「上周五到底打没打」。以前打卡监控只显示当前周，
  // 周一零点一过，上周的记录整屏消失，看着就像“打了卡还是没打卡”。
  // 这里切周时现拉那一周的真实记录（只读，不改孩子端任何状态）。
  async setCheckinWeek(offset, btn) {
    const off = offset === -1 ? -1 : 0;
    if (btn) { btn.disabled = true; }
    this.state.ckWeekOffset = off;
    try {
      const week = this._weekIdx() + off;
      const list = (this.state.classes || []).filter(Boolean);
      if (!list.length && this.state.className) list.push(this.state.className);
      for (let i = 0; i < list.length; i++) {
        const rows = await Api.fetchCheckins({ klass: list[i], week: week });
        if (Array.isArray(rows)) this._mergeCloudCheckins(rows);
      }
      this._ckPullAt = Date.now();
    } catch (e) { /* 拉失败保留已经有的数据，绝不清空 */ }
    if (btn) { btn.disabled = false; }
    try { this.renderContent(); } catch (e) {}
  },

  // 打卡监控里该出现的学生：**只认分过班的**，并且优先只取老师自己那个班。
  // 没配班级（极少数）时退回"所有分过班的学生"，绝不把未分配的测试号铺进表。
  _classRoster() {
    const all = (this.state.students || []).filter(s => s && s.class);
    const classes = (this.state.classes || []).filter(Boolean);
    const target = this.state.className || (classes.length === 1 ? classes[0] : '');
    if (!target) return all;
    const inCls = all.filter(s => s.class === target);
    return inCls.length ? inCls : all;
  },

  // ===== v244 老师端：异常处理 / 手动判过 ================================
  // 孩子端遇到没声音、麦克风打不开、识别失败、反复不过，都会自动把
  // 「谁 + 哪台设备 + 哪道题 + 什么错」写到 D1。这里在老师手机上直接读、
  // 直接判，不用再开电脑改本地数据。
  _issueTypeLabel(t) {
    const m = {
      tts_no_sound: '🔇 没声音', mic_failed: '🎤 麦克风打不开',
      transcribe_failed: '☁️ 识别失败', read_stuck: '🔁 反复读不过',
      gate_stuck: '🔁 反复不过', sync_failed: '📶 同步失败',
      manual: '✋ 老师判过', ui_gate_mismatch: '🩹 按钮误锁已自愈',
      self_skip: '✅ 自己跳过继续了',
    };
    return m[t] || ('⚠️ ' + String(t || '未知'));
  },

  // v245：家长点名要重点盯的账号（英文名，大小写不敏感）。这些孩子历史上
  // 反复出"卡住 / 没声音 / 打不了卡"，即使本周还没有自动上报，也固定排在
  // 「本周异常学生」最上面。只是提醒老师去看，不等于已经判过。
  WATCH_ALIASES: ['matt', 'york', 'harvey', 'yunus'],

  _isWatchStudent(s) {
    const name = String((s && (s.name || s.student_name || s.userName)) || '').toLowerCase();
    if (!name) return false;
    return this.WATCH_ALIASES.some(a => name.indexOf(a) >= 0);
  },

  // 把本周异常按学生聚成一屏概览：谁、几条、几条待处理、什么错、最近什么时候。
  _weekIssueSummary(list) {
    const map = {};
    (list || []).forEach(it => {
      const key = it.phone || it.student_name || ('anon_' + (it.id || ''));
      if (!map[key]) map[key] = {
        key: key, phone: it.phone || '', name: it.student_name || '',
        total: 0, open: 0, occurrences: 0, types: {}, last: '',
      };
      const g = map[key];
      g.total += 1;
      g.occurrences += Number(it.occurrences || 1);
      if (it.status === 'open') g.open += 1;
      const t = it.issue_type || 'unknown';
      g.types[t] = (g.types[t] || 0) + 1;
      if (String(it.created_at || '') > g.last) g.last = String(it.created_at);
    });
    return map;
  },

  _renderWeekIssueStrip(summary) {
    const esc = this._escHtml.bind(this);
    const pinned = this._classRoster().filter(s => this._isWatchStudent(s));
    const pinnedKeys = {};
    pinned.forEach(s => { if (s.phone) pinnedKeys[s.phone] = true; });

    const rows = [];
    pinned.forEach(s => {
      rows.push({ phone: s.phone, name: s.name, watch: true, g: summary[s.phone] || null });
    });
    Object.keys(summary || {}).forEach(k => {
      if (pinnedKeys[k]) return;
      const g = summary[k];
      rows.push({ phone: g.phone, name: g.name, watch: false, g: g });
    });
    rows.sort((a, b) => {
      if (a.watch !== b.watch) return a.watch ? -1 : 1;
      const ao = a.g ? a.g.open : 0, bo = b.g ? b.g.open : 0;
      if (ao !== bo) return bo - ao;
      return (b.g ? b.g.total : 0) - (a.g ? a.g.total : 0);
    });

    let html = '<div class="card mb-16" style="padding:12px">'
      + '<div class="card-title fs-12">📌 本周异常学生 <span class="text-sub">（点名字看下面详细记录）</span></div>';
    if (!rows.length) {
      html += '<div class="fs-12 text-sub mt-8">本周暂无异常学生。下面仍可直接判过。</div></div>';
      return html;
    }
    html += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">';
    rows.forEach(r => {
      const g = r.g;
      const badge = r.watch ? '🔴 重点排查' : (g && g.open ? '🟠 待处理' : '🟢 已处理');
      const detail = g
        ? ('本周 ' + g.total + ' 条' + (g.open ? ' · 待处理 ' + g.open : '')
           + (g.last ? ' · 最近 ' + String(g.last).replace('T', ' ').slice(5, 16) : ''))
        : '本周暂无自动上报';
      const types = g ? Object.keys(g.types).map(t => this._issueTypeLabel(t)).join('、') : '';
      html += '<button class="btn ' + (r.watch ? '' : 'btn-outline') + ' btn-sm" '
        + 'style="text-align:left" onclick="App.setIssuePhone(\'' + esc(r.phone) + '\')">'
        + esc(r.name || r.phone || '未知学生') + ' · ' + badge
        + '<br><span class="fs-12 text-sub">' + esc(detail)
        + (types ? ' · ' + esc(types) : '') + '</span></button>';
    });
    html += '</div></div>';
    return html;
  },

  // v251：异常页首屏直出。以前 renderIssues 里两次 await Api.listIssues，
  // Worker 冷启动时要挂好几秒，老师点「异常处理」就是白屏。
  // 现在：本机有缓存就用缓存画（毫秒级），同时后台刷新；没缓存才等这一趟。
  _issuesCacheLoad() {
    if (this._issuesCache) return this._issuesCache;
    let c = null;
    try { c = JSON.parse(localStorage.getItem('amy-issues-cache-v1') || 'null'); } catch (e) {}
    this._issuesCache = (c && c.lists && c.weekAt) ? c : { lists: {}, weekAt: 0, week: [] };
    return this._issuesCache;
  },
  _issuesCacheSave() {
    try { localStorage.setItem('amy-issues-cache-v1', JSON.stringify(this._issuesCache || {})); }
    catch (e) {}
  },
  _issuesCacheKey(status, phone) {
    return String(status || 'open') + '|' + String(phone || '');
  },
  _warmIssues(force, patch) {
    if (!this.isTeacher() || !this.state.phone) return Promise.resolve(null);
    const self = this;
    const status = this.state.issueStatus || 'open';
    const phone = this.state.issuePhone || '';
    const key = this._issuesCacheKey(status, phone);
    const c = this._issuesCacheLoad();
    if (!force && c.weekAt && c.lists[key] && Date.now() - c.weekAt < 10000) {
      return Promise.resolve({ week: c.week, list: c.lists[key] });
    }
    if (this._issuesWarming) return this._issuesWarming;
    const week = this._weekIdx();
    const p = Promise.all([
      Api.listIssues(this.state.phone, { status: '', week_idx: week }),
      Api.listIssues(this.state.phone, {
        status: status === 'all' ? '' : status, phone: phone,
      }),
    ]).then(function (r) {
      c.week = r[0] || []; c.weekAt = Date.now();
      c.lists[key] = r[1] || [];
      self._issuesCacheSave();
      return { week: c.week, list: c.lists[key] };
    }).catch(function () { return null; });
    this._issuesWarming = p;
    try {
      p.then(function (r) {
        self._issuesWarming = null;
        if (r && patch !== false && self.state.currentTab === 'issues') {
          try { self.renderContent(); } catch (e) {}
        }
      }, function () { self._issuesWarming = null; });
    } catch (e) { this._issuesWarming = null; }
    return p;
  },

  async renderIssues() {
    const esc = this._escHtml.bind(this);
    const cache = this._issuesCacheLoad();
    const key = this._issuesCacheKey(this.state.issueStatus || 'open', this.state.issuePhone || '');
    const hasCache = !!(cache.weekAt && cache.lists[key]);
    let weekAll = hasCache ? cache.week : [];
    let issues = hasCache ? cache.lists[key] : [];
    let bgLoading = false;   // v252：无缓存且后台还在拉，首屏只是骨架
    if (hasCache) this._warmIssues(false, true);
    else {
      // v252：手机弱网 / Worker 冷启动时，这一趟可能十几秒不回，老师点
      // 「异常处理」就一直白屏。给 1.8 秒竞速：快就直接带数据出首屏，
      // 慢就先出骨架，后台那趟回来后自己补画。API mock 立即返回时仍走
      // 真实数据分支（历史行为测试不变）。
      const warm = this._warmIssues(true, false);
      const fresh = await Promise.race([
        warm,
        new Promise(function (r) { setTimeout(function () { r(null); }, 1800); }),
      ]);
      if (fresh) { weekAll = fresh.week; issues = fresh.list; }
      else {
        bgLoading = true;
        const self2 = this;
        try {
          warm.then(function () {
            if (self2.state.currentTab === 'issues') { try { self2.renderContent(); } catch (e) {} }
          }, function () {});
        } catch (e) {}
      }
    }
    // v247：老师打开这一页 = 已读，桌面图标角标立刻清零。
    try { this._alertSeen(); } catch (e) {}
    const status = this.state.issueStatus || 'open';
    const phone = this.state.issuePhone || '';
    const filters = [
      { id: 'open', n: '待处理' }, { id: 'passed', n: '已判过' },
      { id: 'resolved', n: '已处理' }, { id: 'all', n: '全部' },
    ];
    let html = '<h2 style="color:var(--primary-dark);margin-bottom:8px">🚨 异常处理</h2>';
    html += '<p class="fs-12 text-sub mb-8">学生端自动记录：谁、哪台设备、哪道题、什么错。判过后学生下次打开会自动继续，不用再开电脑。</p>';

    // v245：本周异常学生先列在最上面，家长点名的孩子即使还没上报也固定在前面。
    this.state.weekIssues = weekAll || [];
    html += this._renderWeekIssueStrip(this._weekIssueSummary(this.state.weekIssues));

    // v247：实时提醒开关放在最上面 —— 以前这些是「事后工单」，现在要当场播报。
    html += this._renderAlertSettings();

    html += '<div class="flex gap-8 mb-8" style="flex-wrap:wrap">';
    filters.forEach(f => {
      html += '<button class="btn ' + (status === f.id ? '' : 'btn-outline') + ' btn-sm" '
        + 'onclick="App.setIssueStatus(\'' + f.id + '\')">' + f.n + '</button>';
    });
    html += '<button class="btn btn-outline btn-sm" onclick="App.renderContent()">🔄 刷新</button>';
    html += '</div>';

    // 按学生筛（本班在册）。
    html += '<div class="card mb-8" style="padding:10px;font-size:12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">'
      + '<span>学生：</span>'
      + '<button class="btn ' + (!phone ? '' : 'btn-outline') + ' btn-sm" onclick="App.setIssuePhone(\'\')">全部</button>';
    this._classRoster().forEach(s => {
      html += '<button class="btn ' + (phone === s.phone ? '' : 'btn-outline') + ' btn-sm" '
        + 'onclick="App.setIssuePhone(\'' + esc(s.phone) + '\')">' + esc(s.name) + '</button>';
    });
    html += '</div>';

    // 没有异常记录也能直接判过：家长电话里说「孩子卡在第 20 题」时用。
    html += '<div class="card mb-16" style="padding:12px;background:var(--bg)">'
      + '<div class="card-title fs-12">✋ 直接判过（不用等学生上报）</div>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">'
      + '<select id="mp-student" class="fs-12" style="padding:6px;border-radius:6px">';
    this._classRoster().forEach(s => {
      html += '<option value="' + esc(s.phone) + '">' + esc(s.name) + '</option>';
    });
    html += '</select><select id="mp-day" class="fs-12" style="padding:6px;border-radius:6px">';
    (HOMEWORK_DATA || []).forEach((d, i) => {
      html += '<option value="' + i + '">' + esc(d.day_cn || ('第' + (i + 1) + '天')) + '</option>';
    });
    html += '</select>'
      + '<input id="mp-step" type="number" min="1" max="80" placeholder="第几题" class="fs-12" style="width:90px;padding:6px;border-radius:6px">'
      + '<input id="mp-note" type="text" placeholder="备注（可不填）" class="fs-12" style="flex:1;min-width:120px;padding:6px;border-radius:6px">'
      + '<button class="btn btn-sm" onclick="App.manualPassDirect()">判过</button>'
      + '</div><div class="fs-12 text-sub mt-8">让孩子下次打开时从这一题继续；填写的题号会被记住，不会倒退。</div></div>';

    this.state.issues = issues || [];
    if (!this.state.issues.length) {
      html += bgLoading
        ? '<p class="text-sub text-center">正在读取最新记录，马上显示…</p>'
        : '<p class="text-sub text-center">这一类暂无记录</p>';
      return html;
    }
    html += '<div class="card">';
    this.state.issues.forEach(it => {
      const when = it.created_at ? String(it.created_at).replace('T', ' ').slice(0, 16) : '';
      const rel = this._alertRelative(it.created_at);
      const focus = this.state.issueFocus === it.id;
      html += '<div class="amy-issue-row' + (focus ? ' amy-issue-flash' : '') + '"'
        + ' data-issue-row="' + esc(it.id) + '"'
        + ' style="padding:10px 0;border-bottom:1px solid var(--line,#eee)">';
      html += '<div style="font-size:13px;font-weight:600">' + esc(it.student_name || it.phone)
        + ' · ' + esc(this._issueTypeLabel(it.issue_type))
        + (rel ? ' · <span style="color:var(--danger)">' + esc(rel) + '</span>' : '')
        + (it.occurrences > 1 ? ' · 出现 ' + Number(it.occurrences) + ' 次' : '') + '</div>';
      html += '<div class="fs-12 text-sub">' + esc(it.device_label || '设备未知')
        + ' · ' + esc(when)
        + ' · 第' + (Number(it.day_idx) + 1) + '天'
        + (Number(it.module_idx) >= 0 ? ' · 模块' + (Number(it.module_idx) + 1) : '')
        + (Number(it.q_idx) >= 0 ? ' · 第' + (Number(it.q_idx) + 1) + '题' : '')
        + (Number(it.step_idx) >= 0 ? ' · 第' + (Number(it.step_idx) + 1) + '步' : '')
        + '</div>';
      if (it.question) html += '<div style="margin:6px 0;font-size:13px">' + esc(it.question) + '</div>';
      // v247：一句话说明 + 自动生成的现场卡，老师不用再猜孩子当时看到了什么。
      if (it.summary) html += '<div class="amy-issue-summary">' + esc(it.summary) + '</div>';
      if (it.has_shot) {
        html += '<a href="' + esc(Api.alertShotUrl(it.id)) + '" target="_blank" rel="noopener">'
          + '<img class="amy-issue-shot" src="' + esc(Api.alertShotUrl(it.id))
          + '" alt="问题现场卡" loading="lazy"></a>';
      }
      if (it.detail) html += '<div class="fs-12 text-sub">' + esc(it.detail) + '</div>';
      if (it.status === 'open') {
        html += '<div style="margin-top:8px;display:flex;gap:8px;flex-wrap:wrap">'
          + '<button class="btn btn-sm" onclick="App.resolveIssue(\'' + esc(it.id) + '\',\'pass\')">✅ 判通过</button>'
          + '<button class="btn btn-outline btn-sm" onclick="App.resolveIssue(\'' + esc(it.id) + '\',\'resolved\')">标记已处理</button>'
          + '</div>';
      } else {
        html += '<div class="fs-12 text-sub mt-8">已处理：' + esc(it.resolution || it.status) + '</div>';
      }
      html += '</div>';
    });
    html += '</div>';
    return html;
  },

  setIssueStatus(v) { this.state.issueStatus = v; this.renderContent(); },
  setIssuePhone(v) { this.state.issuePhone = v; this.renderContent(); },

  // ===== v247：实时告警（老师端，微信式消息 + 桌面图标角标）==============
  //
  // 家长 2026-12-06：「待处理点完也没什么反应，学生那时候早卡到另一题了，
  // 再改已经迟了」。所以异常处理从「事后工单」改成「当场播报」：
  //   · 学生一卡住，Worker 立刻给订阅过的老师设备发系统推送（App 关着也弹）
  //   · 页面活着时还有 12 秒轮询兜底（安卓 / 微信里也能看到）
  //   · 新消息从顶部一条条堆出来，桌面图标显示未读数字，点消息直达现场图
  // 所有通知逻辑都包 try/catch，坏掉也绝不影响老师看作业、判过。

  _alertStack() {
    let el = document.getElementById('amy-alert-stack');
    if (!el) {
      el = document.createElement('div');
      el.id = 'amy-alert-stack';
      el.className = 'amy-alert-stack';
      document.body.appendChild(el);
    }
    return el;
  },

  _alertSetBadge(n) {
    try {
      if (typeof navigator === 'undefined' || !navigator.setAppBadge) return;
      if (n > 0) navigator.setAppBadge(n);
      else if (navigator.clearAppBadge) navigator.clearAppBadge();
    } catch (e) {}
  },

  _alertInit() {
    if (!this.isTeacher() || this._alertStarted) return;
    this._alertStarted = true;
    const self = this;
    this._alertSince = '';
    this._alertSeenIds = this._alertSeenIds || {};
    try {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.addEventListener('message', function (e) {
          if (!e.data) return;
          if (e.data.type === 'amy-alert-badge') self._alertSetBadge(Number(e.data.count) || 0);
          if (e.data.type === 'amy-alert-open' && e.data.id) self._alertOpen(e.data.id);
          if (e.data.type === 'amy-alert-refresh') self._alertPoll();
        });
      }
    } catch (e) {}
    try {
      this._alertTimer = setInterval(function () { self._alertPoll(); }, 12000);
      document.addEventListener('visibilitychange', function () {
        if (document.visibilityState === 'visible') self._alertPoll();
      });
    } catch (e) {}
    // 从系统通知点进来：index.html?tab=issues&issue=xxx
    try {
      const q = new URLSearchParams(location.search);
      const focus = q.get('issue');
      if (focus) {
        this.state.issueFocus = focus;
        setTimeout(function () { self._alertOpen(focus); }, 900);
      }
    } catch (e) {}
    // v251：一进后台先把上次缓存的告警画出来（毫秒级），再立刻拉云端，
    // 不再等 1.5 秒定时器 + 一趟网络才看到卡住的孩子。
    try {
      const cached = JSON.parse(localStorage.getItem('amy-alerts-cache-v1') || '[]');
      this._alertCacheIds = this._alertCacheIds || {};
      const fresh = (Array.isArray(cached) ? cached : []).filter(function (a) {
        if (!a || !a.id || self._alertSeenIds[a.id]) return false;
        const t = new Date(a.created_at).getTime();
        return !!t && Date.now() - t < 15 * 60 * 1000;
      });
      if (fresh.length) {
        fresh.forEach(function (a) { self._alertCacheIds[a.id] = 1; });
        self._alertShow(fresh[0]);
      }
    } catch (e) {}
    this._alertPoll();
    // v248：密钥提前取好，点按钮时不再等网络（iOS 用户手势会过期）。
    try {
      Api.pushConfigCached().then(function (c) { self._alertCfg = c || null; });
    } catch (e) {}
    try {
      setTimeout(async function () {
        // v254：先自愈订阅再查状态，避免「密钥配对、0 台设备」却没人知道。
        try { await self._alertEnsureSubscription(); } catch (e) {}
        self._alertRefreshStatus();
        self._alertRefreshLatestShot();
      }, 900);
    } catch (e) {}
  },

  // v254：订阅自愈 —— 以前只有点「开启实时提醒 / 发测试通知」才登记设备。
  // 老师清过浏览器数据、换手机、订阅过期后，服务端 subs 会悄悄变成 0，
  // 学生卡住时广播日志全是「订阅 0 台 / 成功 0 台」，老师却完全不知道。
  // 现在只要浏览器已经给过通知权限，每次进后台都自动静默补绑一次。
  async _alertEnsureSubscription() {
    try {
      if (!this.isTeacher() || !this.state.phone) return;
      if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
      if (!('serviceWorker' in navigator)) return;
      const reg = await navigator.serviceWorker.ready;
      if (!reg.pushManager) return;
      const cfg = this._alertCfg || await Api.pushConfigCached();
      if (!cfg || !cfg.enabled || !cfg.key) return;
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: this._alertKeyToBytes(cfg.key),
        });
      }
      const r = await Api.pushSubscribe(this.state.phone, sub.toJSON(),
        (navigator.userAgent || '').slice(0, 300));
      try {
        const cache = await caches.open('amy-alert-meta-v1');
        await cache.put('/__alert_teacher__', new Response(this.state.phone));
      } catch (e) {}
      try {
        Api.pushDiag(this.state.phone, '进后台自动补绑', r && r.ok ? '成功' : '失败');
      } catch (e) {}
    } catch (e) {}
  },

  async _alertRefreshStatus() {
    if (!this.isTeacher() || !this.state.phone) return;
    const s = await Api.pushStatus(this.state.phone);
    if (!s || !s.ok) return;
    this._alertStatusData = s;
    if (!Number(s.subs || 0) && !this._alertNoSubsWarned) {
      this._alertNoSubsWarned = 1;
      try {
        this._alertFeedback('⚠️ 当前没有设备绑定实时提醒：学生卡住时手机不会弹通知。请从手机桌面图标打开本后台，点「开启实时提醒」，再点「发测试通知」确认。');
      } catch (e) {}
    }
    const box = document.getElementById('amy-alert-diag');
    if (box) box.innerHTML = this._alertDiagHtml(s);
  },

  _alertDiagHtml(s) {
    const esc = this._escHtml.bind(this);
    const lines = [];
    lines.push('服务端：密钥 ' + (s.key_match ? '✅ 配对' : '⚠️ 不配对（会收不到）')
      + ' · 后台推送设备 ' + Number(s.subs || 0) + ' 台');
    if (!Number(s.subs || 0)) {
      lines.push('⚠️ 0 台设备 = 学生卡住时手机收不到系统通知。请用手机从桌面图标打开本页，'
        + '点「开启实时提醒」并允许通知，再点「发测试通知」确认能弹。');
    }
    lines.push('（这一项只管「App 关着时手机通知栏弹不弹」；学生卡住的现场图和页面内提醒'
      + '不受影响，照常送到这个后台。）');
    const logs = s.logs || [];
    if (logs.length) {
      lines.push('最近操作记录（新→旧）：');
      logs.slice(0, 6).forEach(function (l) {
        lines.push('· ' + String(l.at).replace('T', ' ').slice(5, 19)
          + ' [' + l.step + '] ' + (l.detail || ''));
      });
    } else {
      lines.push('最近操作记录：还没有任何设备点过「开启实时提醒」。');
    }
    return '<div style="line-height:1.7">' + lines.map(function (x) {
      return esc(x);
    }).join('<br>') + '</div>';
  },

  _alertLatestShotHtml(s) {
    if (!s || s.empty || !s.id)
      return '<div class="fs-12 text-sub">还没有学生上传过现场图（有孩子卡住后会自动出现在这里）。</div>';
    const esc = this._escHtml.bind(this);
    const url = Api.alertShotUrl(s.id);
    return '<div class="amy-latest-shot">'
      + '<div class="fs-12" style="font-weight:600;margin-bottom:6px">'
      + (s.real_shot ? '📷 最近一次现场 · 学生卡住那一屏的真实截图' : '🖼 最近一次现场 · 自动现场卡')
      + ' · ' + esc(s.title || '') + '</div>'
      + '<a href="' + esc(url) + '" target="_blank" rel="noopener">'
      + '<img src="' + esc(url) + '" alt="学生卡住那一刻的现场图"></a>'
      + '<div class="fs-12 text-sub mt-8">' + esc(s.body || '') + '</div>'
      + '<div class="fs-12 text-sub">' + esc(String(s.at || '').replace('T', ' ').slice(0, 16))
      + (s.device_label ? ' · ' + esc(s.device_label) : '') + ' · 点图可放大</div>'
      + '</div>';
  },

  async _alertRefreshLatestShot() {
    if (!this.isTeacher() || !this.state.phone) return;
    const box = document.getElementById('amy-latest-shot');
    if (!box) return;
    const s = await Api.latestShot(this.state.phone);
    box.innerHTML = this._alertLatestShotHtml(s);
  },

  async _alertPoll() {
    if (!this.isTeacher() || !this.state.phone) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    const data = await Api.fetchAlerts(this.state.phone, this._alertSince || '');
    if (!data || !data.ok) return;
    const first = !this._alertSince;
    this._alertSince = data.now || this._alertSince;
    this._alertSetBadge(Number(data.unread) || 0);
    const self = this;
    // v251：把最近一批存本机，下次进来先画缓存，不用等网络。
    try {
      localStorage.setItem('amy-alerts-cache-v1',
        JSON.stringify((data.alerts || []).slice(0, 20)));
    } catch (e) {}
    // 首次进入只把「最近 15 分钟」当新消息，历史记录不刷屏。
    const list = (data.alerts || []).filter(function (a) {
      if (!a || !a.id || self._alertSeenIds[a.id]) return false;
      // 缓存里已经弹过的这一条不要再弹第二次
      if (self._alertCacheIds && self._alertCacheIds[a.id]) return false;
      if (first) {
        const t = new Date(a.created_at).getTime();
        if (!t || Date.now() - t > 15 * 60 * 1000) return false;
      }
      return true;
    }).sort(function (a, b) {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
    // v251：只显示最新一条（卡片本身也会替换旧卡），不再连弹 5 条刷屏。
    if (list.length) {
      const a = list[0];
      self._alertSeenIds[a.id] = 1;
      self._alertShow(a);
    }
  },

  _alertRelative(iso) {
    const t = new Date(iso).getTime();
    if (!t) return '';
    const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
    if (s < 60) return '刚刚';
    if (s < 3600) return Math.floor(s / 60) + ' 分钟前';
    if (s < 86400) return Math.floor(s / 3600) + ' 小时前';
    return String(iso).replace('T', ' ').slice(5, 16);
  },

  _alertShort(a) {
    // v251：告警正文固定「谁 · 第几天第几题 · 什么错」，多一点都不显示。
    const who = a.student_name
      || (String(a.title || '').match(/🚨\s*(.+?)\s*卡住了/) || [])[1]
      || '同学';
    const what = {
      tts_no_sound: '示范音没出声', mic_failed: '麦克风打不开',
      transcribe_failed: '语音识别失败', read_stuck: '连续读不过',
      gate_stuck: '反复不过', sync_failed: '云端同步失败', manual: '老师判过',
      ui_gate_mismatch: '按钮误锁已自愈', self_skip: '自己跳过继续了（不用处理）',
    }[a.issue_type] || '';
    const day = Number(a.day_idx);
    const qi = Number(a.q_idx);
    const where = (isFinite(day) && day >= 0 ? '第 ' + (day + 1) + ' 天' : '')
      + (isFinite(qi) && qi >= 0 ? ' · 第 ' + (qi + 1) + ' 题' : '');
    return who + ' · ' + (where || '有异常') + (what ? ' · ' + what : '');
  },

  _alertShow(a) {
    const stack = this._alertStack();
    // v251：一次只留一张。以前最多堆 5 张，每张还带长说明 + 大图，
    // 电脑/手机一进后台就是一叠，把打卡监控全盖住了。
    stack.innerHTML = '';
    if (this._alertHideTimer) clearTimeout(this._alertHideTimer);
    const el = document.createElement('div');
    el.className = 'amy-alert-card';
    el.setAttribute('data-issue', a.id);
    const esc = this._escHtml.bind(this);
    const shot = a.has_shot
      ? '<img class="amy-alert-shot" src="' + esc(Api.alertShotUrl(a.id)) + '" alt="问题现场卡">'
      : '';
    el.innerHTML =
      '<div class="amy-alert-hd"><span class="amy-alert-dot">🚨</span>'
      + '<b>' + esc(a.student_name || (String(a.title || '').replace(/^🚨\s*/, '')) || '学生异常') + ' 卡住了</b>'
      + '<span class="amy-alert-time">' + esc(this._alertRelative(a.created_at)) + '</span>'
      + '<button class="amy-alert-x" aria-label="关闭">×</button></div>'
      + '<div class="amy-alert-body">' + esc(this._alertShort(a)) + '</div>'
      + shot
      + '<div class="amy-alert-ft"><button class="amy-alert-go">查看现场 →</button>'
      + '<button class="amy-alert-read">知道了</button></div>';
    el.querySelector('.amy-alert-x').onclick = function () { el.remove(); };
    el.querySelector('.amy-alert-read').onclick = function () { el.remove(); App._alertSeen(); };
    el.querySelector('.amy-alert-go').onclick = function () { App._alertOpen(a.id); el.remove(); };
    stack.appendChild(el);
    // 30 秒后自动收起；没看到也没关系，异常页和角标里都还在。
    this._alertHideTimer = setTimeout(function () { if (el.parentNode) el.remove(); }, 30000);
    // 页面在前台时再弹一条系统通知。iOS 页面内 new Notification 会抛错，
    // 吞掉即可 —— 那条由 Service Worker 的 push 事件负责。
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        const n = new Notification(a.title || '学生异常', {
          body: this._alertShort(a),
          icon: 'icons/icon-192.png', tag: 'amy-issue-' + a.id,
        });
        n.onclick = function () { App._alertOpen(a.id); n.close(); };
      }
    } catch (e) {}
  },

  _alertFeedback(msg, shotUrl) {
    this.showToast(msg, 'info');
    try {
      const stack = this._alertStack();
      const el = document.createElement('div');
      el.className = 'amy-alert-card amy-alert-ok';
      const img = shotUrl
        ? '<a href="' + this._escHtml(shotUrl) + '" target="_blank" rel="noopener">'
          + '<img class="amy-alert-shot" src="' + this._escHtml(shotUrl)
          + '" alt="学生卡住那一刻的现场图"></a>'
        : '';
      el.innerHTML = '<div class="amy-alert-body">' + this._escHtml(msg) + '</div>' + img;
      stack.insertBefore(el, stack.firstChild);
      setTimeout(function () { if (el.parentNode) el.remove(); }, 12000);
    } catch (e) {}
  },

  async _alertSeen() {
    try { await Api.markAlertsSeen(this.state.phone); } catch (e) {}
    this._alertSetBadge(0);
  },

  async _alertOpen(id) {
    this.state.issueFocus = id;
    try {
      if (this.state.currentTab === 'issues') this.renderContent();
      else await this.switchTab('issues');
    } catch (e) { try { this.renderContent(); } catch (e2) {} }
    this._alertSeen();
    const self = this;
    setTimeout(function () {
      const el = document.querySelector('[data-issue-row="' + id + '"]');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('amy-issue-flash');
      }
    }, 700);
  },

  _alertKeyToBytes(key) {
    const s = String(key).replace(/-/g, '+').replace(/_/g, '/');
    const pad = s.length % 4 ? '='.repeat(4 - (s.length % 4)) : '';
    const raw = atob(s + pad);
    const out = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  },

  async enableRealtimeAlerts() {
    const self = this;
    const setStatus = function (t) {
      const s = document.getElementById('amy-alert-status');
      if (s) s.textContent = t;
    };
    const step = function (name, detail) {
      try { Api.pushDiag(self.state.phone, name, detail || ''); } catch (e) {}
    };
    const fail = function (msg, why) {
      setStatus('⚠️ ' + msg);
      self.showToast('⚠️ ' + msg, 'warn');
      step('开启失败', why || msg);
      try { self._alertRefreshStatus(); } catch (e) {}
    };
    step('点击开启', 'ua=' + String(navigator.userAgent || '').slice(0, 120));
    try {
      if (typeof Notification === 'undefined' || !('serviceWorker' in navigator)) {
        fail('这个浏览器不支持后台推送（微信里 / 普通网页都不支持），已改用页面内提醒', 'no_push_api');
        return;
      }
      setStatus('正在申请通知权限…');
      const perm = await Notification.requestPermission();
      step('通知权限', perm);
      if (perm !== 'granted') {
        fail('通知权限没给，页面内提醒仍会弹。到手机 设置 → 通知 允许本应用', 'perm=' + perm);
        return;
      }
      const cfg = self._alertCfg || await Api.pushConfigCached();
      if (!cfg || !cfg.enabled || !cfg.key) {
        fail('后台推送还没配好，已改用页面内提醒', 'no_vapid');
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      if (!reg.pushManager) {
        fail('当前页面拿不到推送能力：请从桌面图标打开（添加到主屏幕），别在微信里开', 'no_pushManager');
        return;
      }
      setStatus('正在把这台设备绑定上…');
      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: self._alertKeyToBytes(cfg.key),
        });
      }
      step('拿到订阅', String((sub && sub.endpoint) || '').slice(0, 70));
      const r = await Api.pushSubscribe(self.state.phone, sub.toJSON(),
        (navigator.userAgent || '').slice(0, 300));
      if (!r || !r.ok) { fail('登记到服务器失败，请再点一次', 'subscribe_http_failed'); return; }
      // 老师号写进 SW 也能读到的缓存：SW 收到 push 时要带它去拉通知文案。
      try {
        const cache = await caches.open('amy-alert-meta-v1');
        await cache.put('/__alert_teacher__', new Response(self.state.phone));
      } catch (e) {}
      step('开启成功', '已绑定');
      setStatus('✅ 后台实时提醒已开启：App 关着也会像微信一样弹消息');
      self.showToast('✅ 已开启，有学生卡住会立刻弹消息', 'info');
      try { self._alertRefreshStatus(); } catch (e) {}
      self.renderContent();
    } catch (e) {
      fail('开启失败（' + String((e && e.message) || e).slice(0, 60) + '）',
        'exception:' + String((e && e.message) || e).slice(0, 120));
    }
  },

  async testRealtimeAlert() {
    // ① 先弹一条看得见的页面内消息：不管后台推送成没成，点了就有反应。
    this._alertFeedback('📨 正在发送测试通知…（这条卡片本身就说明页面内提醒是正常的）');
    try { Api.pushDiag(this.state.phone, '点击测试', '开始'); } catch (e) {}
    // ② 顺手自愈：上次登记失败的设备，点测试时重新绑一遍。
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted'
          && 'serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.ready;
        if (reg.pushManager) {
          const cfg = this._alertCfg || await Api.pushConfigCached();
          if (cfg && cfg.enabled && cfg.key) {
            let sub = await reg.pushManager.getSubscription();
            if (!sub) sub = await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: this._alertKeyToBytes(cfg.key),
            });
            const rr = await Api.pushSubscribe(this.state.phone, sub.toJSON(),
              (navigator.userAgent || '').slice(0, 300));
            try {
              Api.pushDiag(this.state.phone, '测试时补登记', rr && rr.ok ? '成功' : '失败');
            } catch (e) {}
            const cache = await caches.open('amy-alert-meta-v1');
            await cache.put('/__alert_teacher__', new Response(this.state.phone));
          }
        }
      }
    } catch (e) {
      try {
        Api.pushDiag(this.state.phone, '测试时补登记失败',
          String((e && e.message) || e).slice(0, 120));
      } catch (e2) {}
    }
    // ③ 真正发一条，并把结果写在页面上（不只是一闪而过的提示）。
    const r = await Api.pushTest(this.state.phone);
    if (!r || !r.ok) { this._alertFeedback('⚠️ 测试发送失败：服务器没响应，稍后再试'); return; }
    if (r.skipped) { this._alertFeedback('⚠️ 后台推送还没配好，页面内提醒正常'); return; }
    const n = Number(r.sent || 0), total = Number(r.total || 0);
    let msg;
    if (n > 0) {
      msg = '✅ 已发往 ' + n + ' 台设备，去看手机通知栏（可能要等几秒）';
    } else if (total > 0) {
      msg = '⚠️ 服务器有 ' + total + ' 台订阅，但这次没发出去：'
        + ((r.errors && r.errors[0]) || '推送服务没响应')
        + '。多半是网络或密钥问题，留痕已记下，我这边能查。';
    } else {
      // v249：家长看到这行绿字以为「没绑定 = 收不到学生截图」，其实两件事无关。
      // 现场图走的是异常上报接口，从来不依赖老师设备订阅；订阅只管关着 App 时
      // 系统通知栏能不能弹。微信/普通网页本来就不支持后台推送，别再吓人了。
      const supported = (typeof Notification !== 'undefined' && 'PushManager' in window);
      msg = 'ℹ️ 后台推送设备 0 台 —— 这只影响「App 关着时手机通知栏弹消息」，'
        + '学生卡住的现场图不受影响，已经照常送到这个后台了（下面那张就是）。';
      if (!supported) {
        msg += '你现在是在微信 / 普通网页里打开的，这类浏览器本身不支持后台推送，'
          + '不是绑定失败；页面内实时提醒和现场图都是正常的。';
      } else {
        msg += '想要通知栏弹消息，点「🔔 开启实时提醒」并允许通知即可。';
      }
    }
    // ④ 把「他卡住的那张图」一起推到后台，让老师一眼看到图片确实送到了。
    let shotUrl = '';
    try {
      const ls = await Api.latestShot(this.state.phone);
      if (ls && ls.ok && !ls.empty && ls.id) {
        shotUrl = Api.alertShotUrl(ls.id);
        msg += ls.real_shot
          ? '；下面这张就是最近一位学生卡住那一屏的真实截图，第几题一眼能看见'
          : '；下面这张就是最近一位学生卡住时推到你后台的现场图';
      }
    } catch (e) {}
    this._alertFeedback(msg, shotUrl);
    try { await this._alertRefreshStatus(); } catch (e) {}
    try { await this._alertRefreshLatestShot(); } catch (e) {}
  },

  _renderAlertSettings() {
    const esc = this._escHtml.bind(this);
    const supported = (typeof Notification !== 'undefined' && 'PushManager' in window);
    const perm = (typeof Notification !== 'undefined') ? Notification.permission : 'unsupported';
    let status;
    if (!supported) status = '⚠️ 当前浏览器不支持后台推送，已自动启用「打开 App 就弹消息」';
    else if (perm === 'granted') status = '✅ 通知已授权；点一次「开启实时提醒」把这台设备绑定上';
    else if (perm === 'denied') status = '⚠️ 通知被拒了：手机 设置 → 通知 里允许本应用，或直接用页面内提醒';
    else status = '🔔 还没开启：点下面的按钮，允许通知后就能像微信一样收消息';
    const envLine = '当前环境：' + (supported ? '支持后台推送' : '不支持后台推送（微信里 / 普通网页）')
      + ' · 通知权限：' + ({ granted: '已允许', denied: '被拒绝', default: '还没问过', unsupported: '不可用' }[perm] || perm);
    const diag = this._alertStatusData
      ? this._alertDiagHtml(this._alertStatusData) : '正在读取推送体检结果…';
    return '<div class="card mb-16 amy-alert-settings">'
      + '<div class="card-title fs-12">🔔 实时提醒 <span class="text-sub">（学生卡住当场就推给你，不用等事后再点）</span></div>'
      + '<div id="amy-alert-status" class="fs-12 mt-8">' + esc(status) + '</div>'
      + '<div class="fs-12 text-sub mt-8">' + esc(envLine) + '</div>'
      + '<div class="flex gap-8 mt-8" style="flex-wrap:wrap">'
      + '<button class="btn btn-sm" onclick="App.enableRealtimeAlerts()">🔔 开启实时提醒</button>'
      + '<button class="btn btn-outline btn-sm" onclick="App.testRealtimeAlert()">📨 发一条测试通知</button>'
      + '<button class="btn btn-outline btn-sm" onclick="App._alertSeen()">清空未读</button>'
      + '<button class="btn btn-outline btn-sm" onclick="App._alertRefreshStatus()">🔍 刷新体检结果</button>'
      + '</div>'
      + '<div id="amy-alert-diag" class="fs-12 text-sub mt-8 amy-alert-diag">' + diag + '</div>'
      + '<div id="amy-latest-shot" class="mt-8">正在读取最近一次现场图…</div>'
      + '<div class="fs-12 text-sub mt-8">学生卡住时系统会自动截下那一屏真实画面（第几天 / 第几题 / '
      + '第几步都标在图上），直接送到上面这里，<b>不需要绑定任何设备</b>。'
      + '桌面图标未读数字、关着 App 也能弹的通知栏消息才需要「开启实时提醒」；'
      + 'iPhone 需 iOS 16.4+ 且把本页「添加到主屏幕」，微信里打开只有页面内提醒。</div>'
      + '</div>';
  },

  // v264：每轮云同步（15s）顺手拉一次「老师判过」。以前判过只在登录/切前台
  // 那一趟 _restoreCloudProgress 里读，而且 quiet=true 不重绘不跳题；老师在
  // 后台点完，孩子盯着的那屏纹丝不动，就成了「点了判过没用」。现在只要有新
  // 账本就就地补亮放行（audioBusy 时跳过，下一轮再来），无需孩子重登。
  _pollManualPassBusy: false,
  _manualPassSeen: null,
  async _pollManualPass() {
    if (this.isTeacher() || !this.state.phone || this.state.currentTab !== 'today') return;
    if (this._pollManualPassBusy) return;
    this._pollManualPassBusy = true;
    try {
      const passes = await Api.fetchManualPasses(this.state.phone);
      if (!passes || !passes.length) return;
      const day = this.state.currentDay, week = this._weekIdx();
      this._manualPassSeen = this._manualPassSeen || {};
      // 只认「比当前题更靠后」的判过：旧账本不把孩子往回拽；同一条只落一次账。
      for (let i = 0; i < passes.length; i++) {
        const p = passes[i];
        if (Number(p.week_idx) !== week || Number(p.day_idx) !== day) continue;
        if (this._manualPassSeen[p.id]) continue;
        if (this._applyManualPassHere(p)) this._manualPassSeen[p.id] = 1;
      }
    } catch (e) {} finally { this._pollManualPassBusy = false; }
  },

  async resolveIssue(id, action) {
    const msg = action === 'pass'
      ? '确认判过？学生下次打开会自动从这道题继续。'
      : '确认标记为已处理？';
    if (typeof confirm === 'function' && !confirm(msg)) return;
    const r = await Api.resolveIssue(id, action, action === 'pass' ? '老师判过' : '老师已处理', this.state.phone);
    if (!r) { this.showToast('⚠️ 处理失败，请重试', 'warn'); return; }
    // v247：老师原话「点完没太大反应」。给一条明确、醒目、说清当下状态的
    // 回执并清角标。学生端当时就已自动放行继续做了，这个按钮不再是补救。
    this._alertFeedback(action === 'pass'
      ? '✅ 已判过 · 这条现场已归档；学生端卡住时系统就自动放行了，不用再等老师点'
      : '✅ 已标记处理 · 未读已清，这条不会再提醒');
    try { this._alertSeen(); } catch (e) {}
    this.renderContent();
  },

  async manualPassDirect() {
    const g = (id) => { const e = document.getElementById(id); return e ? e.value : ''; };
    const phone = g('mp-student');
    const day = parseInt(g('mp-day'), 10);
    const step = parseInt(g('mp-step'), 10);
    if (!phone || !Number.isFinite(day) || !Number.isFinite(step) || step < 1) {
      this.showToast('⚠️ 请选择学生、日期，并填第几题', 'warn');
      return;
    }
    const s = this.state.students.find(x => x.phone === phone);
    const note = g('mp-note') || '老师直接判过';
    const r = await Api.reportManualPass({
      phone: phone,
      student_id: s ? s.id : ('s' + phone),
      student_name: s ? s.name : '',
      week_idx: this._weekIdx(),
      day_idx: day,
      module_idx: -1, q_idx: -1,
      step_idx: Math.max(0, step - 1),
      step_kind: 'manual',
      question: '老师判过：从第 ' + step + ' 题继续',
      note: note,
      teacher: this.state.phone,
    });
    if (!r) { this.showToast('⚠️ 判过失败，请重试', 'warn'); return; }
    this.showToast('✅ 已判过，学生下次打开从第 ' + step + ' 题继续');
    this.renderContent();
  },

  renderCheckin() {
    const wo = this.state.ckWeekOffset === -1 ? -1 : 0;
    let html = '<h2 style="color:var(--primary-dark);margin-bottom:12px">📊 打卡监控</h2>';
    // v263：本周 / 上周切换 —— 周一也能核对上周五那一格。
    html += '<div class="mb-12" style="display:flex;gap:8px;align-items:center">'
      + '<button class="btn ' + (wo === 0 ? 'btn-primary' : 'btn-outline') + ' btn-sm"'
      + ' onclick="App.setCheckinWeek(0,this)">本周</button>'
      + '<button class="btn ' + (wo === -1 ? 'btn-primary' : 'btn-outline') + ' btn-sm"'
      + ' onclick="App.setCheckinWeek(-1,this)">上周</button>'
      + '<span class="text-sub fs-12">' + (wo === 0 ? '看这周每天的打卡' : '看上周每天的打卡（含周五）') + '</span>'
      + '</div>';
    html += this._checkinSyncStrip();
    html += this._ckLiveStrip();
    // v150：只显示**本班在册**的学生（老师 2026-10-23：「除了少儿英语A班的
    // 几个学生以外，那些测试的多余的学生名字，小舟、Zoe 这些全部不要再出现
    // 在这里了。只出现现有分配班级的学生」）。以前这里遍历全部 students，
    // 五六十个测试号（小舟-Zoe 一堆）全铺在表里，真正的班级被淹掉。
    // v201：今天打过卡的同学连在一起排前面，没打卡的连在一起排后面，
    // 跟游戏页「今日打卡记录」同一口径，老师一眼就能数清谁打了谁没打。
    // 统一读取口：_clsCk(s.id, di) 读本周；_clsCk(s.id, di, wo) 读指定周。
    // 统计 / 表格 / 合计三处口径一致：_clsCk(s.id, di) 只认后台确认过的记录。
    // v162 红线，v263 只加周号参数不改变口径。
    const todayIdx = this.getTodayWeekdayIdx();
    const roster = this._classRoster().slice().sort((a, b) => {
      const ca = this._clsCkWeek(a.id, todayIdx, wo), cb = this._clsCkWeek(b.id, todayIdx, wo);
      const da = !!(ca && ca.done), db = !!(cb && cb.done);
      return da === db ? 0 : (da ? -1 : 1);
    });
    // Note: no auto-generated demo data - show real data only
    // Summary
    html += '<div class="stat-row mb-16">';
    let totalDone = 0, totalUndone = 0;
    roster.forEach(s => {
      HOMEWORK_DATA.forEach((d, di) => {
        // v161：只认后台确认过的记录（见 _clsCk 注释）
        const ck = this._clsCkWeek(s.id, di, wo);
        if (ck && ck.done) totalDone++;
        else totalUndone++;
      });
    });
    // v189：今天的打卡人数单独摆出来 —— 家长要的"周一有 5 个人打卡就显示 5"，
    // 最常用的就是今天这一格。v263：翻上周时这一格显示“周五打卡”。
    const today = this._ckDayCountsWeek(roster, wo === -1 ? 4 : this.getTodayWeekdayIdx(), wo);
    html += '<div class="stat-box"><div class="num" style="color:var(--success)">' + totalDone + '</div><div class="label">已打卡</div></div>';
    html += '<div class="stat-box"><div class="num" style="color:var(--danger)">' + totalUndone + '</div><div class="label">未打卡</div></div>';
    html += '<div class="stat-box"><div class="num">' + Math.round(totalDone/(totalDone+totalUndone)*100) + '%</div><div class="label">完成率</div></div>';
    html += '<div class="stat-box"><div class="num" style="color:var(--primary-dark)">' + today.done + '<span style="font-size:max(calc(12px*var(--fs-sm)),var(--fs-sm-min));color:var(--text-sub)">/' + today.total + '</span></div><div class="label">' + (wo === -1 ? '上周五打卡' : '今天打卡') + '</div></div>';
    html += '</div>';

    // Table
    html += '<div class="card"><div class="checkin-table"><table class="data-table"><thead><tr><th>学生</th>';
    HOMEWORK_DATA.forEach((d, di) => {
      const ph = this._ckDayPhase(di, wo);
      html += '<th' + (ph === 'today' ? ' class="ck-th-today"' : '') + '>' + d.day_cn
        + (ph === 'today' ? '·今天' : '')
        + '<br><span style="font-weight:400;font-size:max(calc(10px*var(--fs-sm)),var(--fs-sm-min));color:var(--text-sub,#888)">' + this.getDayDateLabel(di, wo) + '</span></th>';
    });
    html += '<th>总完成</th><th>平均正确率</th></tr></thead><tbody>';
    roster.forEach(s => {
      let doneCount = 0, totalCorrect = 0, correctCount = 0, any = false;
      // v189：先算一遍再拼格子 —— 名字后面要标"本周还没上传过"，
      // 那正是家长看 Gary 那行一片叉时最需要的一句话。
      HOMEWORK_DATA.forEach((d, di) => {
        const ck = this._clsCkWeek(s.id, di, wo);
        if (!ck) return;
        any = true;
        if (ck.done) doneCount++;
        if (ck.correctRate) { totalCorrect += ck.correctRate; correctCount++; }
      });
      const _todayCk = this._clsCkWeek(s.id, wo === -1 ? 4 : todayIdx, wo);
      html += '<tr><td>' + this._escHtml(s.name)
        + (_todayCk && _todayCk.done
            ? (wo === -1 ? ' <span class="ck-today-tag">周五已打卡</span>'
                        : ' <span class="ck-today-tag">今日已打卡</span>')
            : '')
        + (any ? '' : ' <span class="ck-none-tag">' + (wo === -1 ? '上周未上传' : '本周未上传') + '</span>') + '</td>';
      HOMEWORK_DATA.forEach((d, di) => {
        html += '<td>' + this._ckCell(this._clsCkWeek(s.id, di, wo), di, wo) + '</td>';
      });
      html += '<td>' + doneCount + '/' + HOMEWORK_DATA.length + '</td>';
      html += '<td>' + (correctCount > 0 ? Math.round(totalCorrect/correctCount) + '%' : '-') + '</td>';
      html += '</tr>';
    });
    html += '</tbody><tfoot>' + this._ckCountRow(roster, [
      (() => {
        let wk = 0;
        roster.forEach(s => HOMEWORK_DATA.forEach((d, di) => {
          const ck = this._clsCkWeek(s.id, di, wo);
          if (ck && ck.done) wk++;
        }));
        return '<b class="ck-num">' + wk + '</b><span class="ck-of">人次</span>';
      })(),
      (() => {
        let sum = 0, cnt = 0;
        roster.forEach(s => HOMEWORK_DATA.forEach((d, di) => {
          const ck = this._clsCkWeek(s.id, di, wo);
          if (ck && ck.correctRate) { sum += ck.correctRate; cnt++; }
        }));
        return cnt ? Math.round(sum / cnt) + '%' : '-';
      })(),
    ], wo) + '</tfoot></table></div></div>';
    html += '<p class="text-sub fs-12 mt-8">✓ 已完成　◐ 做了一部分　✗ 没有记录　· 还没到这一天。'
      + '最下面一行是每天实际打卡的人数（分母是本班在册人数），和谁登录、这个人自己打没打卡无关。</p>';
    return html;
  },

  // ===== Teacher: Score Analysis =====
  renderScores() {
    let html = '<h2 style="color:var(--primary-dark);margin-bottom:12px">📈 成绩分析</h2>';
    HOMEWORK_DATA.forEach((day, di) => {
      html += '<div class="card mb-16">';
      html += '<div class="card-title">' + day.day_cn + '（' + this.getDayDateLabel(di, 0) + '）· ' + day.theme_cn + '</div>';
      day.modules.forEach(m => {
        // Calculate demo scores（只统计本班学生）
        const scores = [];
        this._classRoster().forEach(s => {
          // v161：只认后台确认过的记录（见 _clsCk 注释）
          const ck = this._clsCk(s.id, di);
          if (ck && ck.done && ck.correctRate) scores.push(ck.correctRate);
        });
        if (scores.length > 0) {
          const avg = Math.round(scores.reduce((a,b)=>a+b,0)/scores.length);
          const max = Math.max(...scores);
          const min = Math.min(...scores);
          const passRate = Math.round(scores.filter(s=>s>=60).length/scores.length*100);
          html += '<div class="flex-between mb-8 p-8" style="background:var(--bg);border-radius:8px">';
          html += '<span>' + this.getModuleIcon(m.type) + ' ' + m.name_cn + '</span>';
          html += '<span>平均' + avg + '% | 最高' + max + '% | 最低' + min + '% | 及格率' + passRate + '%</span>';
          html += '</div>';
        }
      });
      html += '</div>';
    });
    return html;
  },

  // ===== Teacher: Error Book =====
  async renderErrorBook() {
    let html = '<h2 style="color:var(--primary-dark);margin-bottom:12px">❌ 班级错题本</h2>';
    html += '<p class="text-sub mb-12">学生答错的题会上传到云端，老师可在此查看全班错题汇总。</p>';
    await this._loadCloudWrongCache();
    // Real wrong answers. This used to invent them: it took any student whose
    // day-level correctRate was under 80 and flagged a random half of the
    // questions as wrong, so the same page showed different errors on reload.
    const errors = [];
    HOMEWORK_DATA.forEach((day, di) => {
      day.modules.forEach((m, mi) => {
        if (m.questions) {
          m.questions.forEach((q, qi) => {
            const wrongStudents = [];
            this._classRoster().forEach(s => {
              const a = this._lookupWrongAnswer(s.id, di, mi, qi);
              if (a && !a.correct) wrongStudents.push(s.name);
            });
            if (wrongStudents.length > 0) {
              // v175：整道题原样带下去，由 _errCard 统一渲染上下文/选项/讲题提示 ——
              // 以前这里只剩"正确答案 B"，老师拿它没法讲题，还得自己翻回题库。
              errors.push({ day: day.day_cn, module: m.name_cn, m: m, q: q, dayIdx: di, students: wrongStudents });
            }
          });
        }
      });
    });
    errors.sort((a,b) => b.students.length - a.students.length);
    errors.forEach((e, i) => {
      html += this._errCard(e, i);
    });
    if (errors.length === 0) html += '<p class="text-sub text-center">暂无错题记录</p>';
    return html;
  },

  // ===== Teacher: Error sheet — blank lines sized to the answer =====
  // 错题卷上这道题的标准答案（打印横线要用它的长度）。
  // 选择题的 answer 是选项下标，填空题的 answer 才是文本本身。
  _a4AnswerText(q) {
    if (q == null) return '';
    if (Array.isArray(q.options)) {
      // 极少数题虽然有 options，answer 却直接写了答案文本
      if (typeof q.answer === 'string' && !/^\d+$/.test(q.answer.trim())) return q.answer;
      const i = parseInt(q.answer, 10);
      if (isFinite(i) && i >= 0 && q.options[i] != null) return String(q.options[i]);
      return '';
    }
    if (Array.isArray(q.answer)) return q.answer.join('; ');
    return q.answer == null ? '' : String(q.answer);
  },

  // 把题目里的填空横线（___）换成"跟答案一样长"的书写线。
  // 家长反馈：原来不管答案多长，题目里永远只有三个下划线 —— 写 goes 勉强，
  // 写 was reading / talking 根本写不下。这里按标准答案的字数把横线拉长：
  // 一个字母留 1.6em，太短的答案（are、goes）也保证有 4 个字母的位置，太长
  // 的答案最多占满一行，免得把 A4 版心撑破。
  // 一道题可能有多个空（"___ of the students ... ___ girls."），标准答案里
  // 用 ";" 分隔（Two-thirds; are），按出现顺序一一对应；答案不够分时后面的
  // 空沿用最后一个。还有一种题是答案本身被空格分成两截
  // （"How long ___ you ___ (learn) English?" → have learned），空位和空格
  // 数对得上就按空格拆。
  _a4BlankLetters(q, blanks) {
    const n = Math.max(1, blanks || 1);
    const ans = typeof q === 'string' ? '' : this._a4AnswerText(q);
    let parts = String(ans).split(/[;；]/).map(function(s) { return s.trim(); }).filter(Boolean);
    if (n > 1 && parts.length === 1) {
      const bySpace = parts[0].split(/\s+/).filter(Boolean);
      if (bySpace.length === n) parts = bySpace;
    }
    return parts;
  },

  _a4QuestionHtml(q) {
    const text = (typeof q === 'string' ? q : (q && (q.question || q.sentence))) || '';
    const blanks = (String(text).match(/_{2,}/g) || []).length;
    const parts = this._a4BlankLetters(q, blanks);
    const PER = 1.6;        // 每个字母留多宽（em）——手写比印刷体宽
    const MIN = 4;          // 再短的答案也留 4 个字母的位置
    const MAX = 20;         // 再长的答案最多占满一行
    let n = 0;
    return String(text)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/_{2,}/g, function() {
        const p = parts.length ? parts[Math.min(n, parts.length - 1)] : '';
        n++;
        let letters = p ? p.length : MIN;
        if (letters < MIN) letters = MIN;
        if (letters > MAX) letters = MAX;
        return '<span class="a4-blank" style="width:' + (letters * PER).toFixed(1) + 'em"></span>';
      });
  },

  // ===== 错题标签上的"具体日期" =====
  // 家长反馈：卷面上只写「周一·语法」，翻回去对不上是哪天做的，没法跟踪。
  // 题库按自然周轮换（data.js 里 HOMEWORK_EPOCH = 第 1 周的周一 2026-09-28），
  // 所以「第几周的第几天」能唯一换算成一个具体日期：
  //   日期 = HOMEWORK_EPOCH + 本周序号 × 7 + 第几天
  // 用作业日的日期（而不是"实际答题那天"）是为了让日期和周几永远对得上 ——
  // 孩子周三补做周一的题，卷面上仍然是「2026-10-12 周一」，不会自相矛盾。
  _weekDayYmd(dayIdx) {
    const ep = (typeof HOMEWORK_EPOCH !== 'undefined' && HOMEWORK_EPOCH) ? HOMEWORK_EPOCH : null;
    if (!ep) return '';
    const d = new Date(ep.getTime());
    d.setDate(d.getDate() + this._weekIdx() * 7 + (Number(dayIdx) || 0));
    const p = n => (n < 10 ? '0' : '') + n;
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  },

  // 统一的错题标签：[2026-10-12 周一·语法]（拿不到日期时退回 [周一·语法]）
  _dayTag(dayCn, moduleCn, dayIdx) {
    const ymd = this._weekDayYmd(dayIdx);
    return '[' + (ymd ? ymd + ' ' : '') + (dayCn || '') + '·' + (moduleCn || '') + ']';
  },

  // ===== Teacher: Print Error Sheet =====
  renderPrint() {
    let html = '<h2 style="color:var(--primary-dark);margin-bottom:12px">🖨️ 错题卷打印</h2>';
    html += '<p class="text-sub mb-16">选择学生生成个性化A4错题卷，答案默认隐藏，可切换显示</p>';
    html += '<div class="flex gap-8 mb-16" style="flex-wrap:wrap">';
    // v150：错题卷只给本班学生出（和打卡监控同一套名单，见 _classRoster）。
    // 以前把五六十个测试号（小舟-Zoe 一堆）全铺成按钮，老师的班级被淹掉。
    this._classRoster().forEach(s => {
      html += '<button class="btn btn-outline btn-sm" onclick="App.genErrorSheet(\'' + s.id + '\')">' + s.name + '</button>';
    });
    html += '</div>';
    html += '<div id="print-area"></div>';
    return html;
  },

  async genErrorSheet(sid) {
    const student = this.state.students.find(s => s.id === sid);
    if (!student) return;
    await this._loadCloudWrongCache();
    // Collect this student's errors — the questions they actually got wrong.
    // Local-first, then cloud — the local row carries `value` and full record,
    // the cloud fallback is only needed when the kid answered on another device.
    const errors = [];
    HOMEWORK_DATA.forEach((day, di) => {
      day.modules.forEach((m, mi) => {
        if (m.questions) {
          m.questions.forEach((q, qi) => {
            const a = this._lookupWrongAnswer(student.id, di, mi, qi);
            if (a && !a.correct) {
              // v175：卷面上也要有上下文（原文／听力关键信息），不能只给一道光秃秃的题
              errors.push({ day: day.day_cn, module: m.name_cn, m: m, q: q, type: m.type, dayIdx: di });
            }
          });
        }
      });
    });
    // If too few errors, add similar questions
    const similarQuestions = [];
    if (errors.length < 5) {
      const pool = [
        { question: 'He ___ (go) to school by bus every day.', answer: 'goes', explanation_cn: '第三人称单数，every day 表示一般现在时，go 变 goes。', explanation_en: 'Third person singular with habitual action uses goes.' },
        { question: 'I ___ (read) a book when the phone rang.', answer: 'was reading', explanation_cn: '过去进行时，was/were + doing，表示过去某时刻正在进行的动作。', explanation_en: 'Past continuous: was/were + doing for an action in progress in the past.' },
        { question: 'She has ___ (finish) her homework already.', answer: 'finished', explanation_cn: '现在完成时 has + 过去分词，already 用于肯定句。', explanation_en: 'Present perfect: has + past participle, already for affirmative.' },
        { question: '___ interesting story it is!', answer: 'What an', explanation_cn: '感叹句 What (a/an) + adj + noun！story 可数名词单数，interesting 元音开头用 an。', explanation_en: 'Exclamatory: What (a/an) + adj + noun! Singular countable with vowel sound uses an.' },
        { question: 'There ___ many apples on the tree.', answer: 'are', explanation_cn: 'There be 就近原则，apples 复数用 are。', explanation_en: 'There be follows proximity principle; plural apples uses are.' },
      ];
      pool.forEach((p, i) => {
        if (errors.length + similarQuestions.length < 6) {
          similarQuestions.push(p);
        }
      });
    }

    let html = '<div class="a4-print-area" id="a4-print-' + sid + '">';
    html += '<div class="a4-sheet" id="a4-sheet-' + sid + '">';
    html += '<h1>英语错题巩固卷</h1>';
    html += '<div class="a4-info">姓名：___________  日期：___________  得分：___________</div>';
    if (errors.length > 0) {
      html += '<h3 style="margin:12px 0 8px">一、错题重做（共' + errors.length + '题）</h3>';
      errors.forEach((e, i) => {
        html += '<div class="a4-q">';
        html += '<div class="a4-q-num">' + (i+1) + '. ' + this._dayTag(e.day, e.module, e.dayIdx) + ' ' + this._a4QuestionHtml(e.q) + '</div>';
        html += this._errA4ContextHtml(e.m, e.q);
        if (e.q.options) {
          e.q.options.forEach((o, oi) => {
            html += '<div style="margin-left:20px">' + String.fromCharCode(65+oi) + '. ' + o + '</div>';
          });
        }
        html += '<div class="a4-write-area"></div>';
        html += '<div class="a4-write-area"></div>';
        // Hidden answer (teacher can toggle)
        html += '<div class="a4-ans" id="ans-' + sid + '-' + i + '">正确答案：' + (e.q.options ? String.fromCharCode(65+e.q.answer) : e.q.answer) + '<br>解析：' + (e.q.explanation_cn||'') + '<br>Explanation: ' + (e.q.explanation_en||'') + '</div>';
        html += '</div>';
      });
    }
    if (similarQuestions.length > 0) {
      html += '<h3 style="margin:16px 0 8px">二、相似题型巩固练习（共' + similarQuestions.length + '题）</h3>';
      similarQuestions.forEach((sq, i) => {
        html += '<div class="a4-q a4-similar">';
        html += '<div class="a4-q-num">' + (errors.length+i+1) + '. ' + this._a4QuestionHtml(sq) + '</div>';
        html += '<div class="a4-write-area"></div>';
        html += '<div class="a4-ans" id="sim-ans-' + sid + '-' + i + '">正确答案：' + sq.answer + '<br>解析：' + sq.explanation_cn + '<br>Explanation: ' + sq.explanation_en + '</div>';
        html += '</div>';
      });
    }
    html += '<div style="margin-top:20px;text-align:center;font-size:10pt;color:#999">Amy老师英语打卡平台 | 错题更少，进步更快</div>';
    html += '</div></div>';

    // Controls
    html += '<div class="no-print mt-16 text-center" style="padding:12px">';
    html += '<button class="btn btn-outline btn-sm" onclick="App.toggleAnswers(\'' + sid + '\',' + errors.length + ',' + similarQuestions.length + ')">👁️ 显示/隐藏答案</button> ';
    html += '<button class="btn btn-primary btn-sm" onclick="App.doPrint()">🖨️ 打印</button>';
    html += '</div>';

    document.getElementById('print-area').innerHTML = html;
  },

  toggleAnswers(sid, errCount, simCount) {
    for (let i = 0; i < errCount; i++) {
      const el = document.getElementById('ans-' + sid + '-' + i);
      if (el) el.classList.toggle('show');
    }
    for (let i = 0; i < simCount; i++) {
      const el = document.getElementById('sim-ans-' + sid + '-' + i);
      if (el) el.classList.toggle('show');
    }
  },

  doPrint() { window.print(); },

  // ===== Teacher: Speaking Records =====
  // Was unreachable: it referenced an undefined `di` and threw on open, and
  // the scores under it were Math.random(). Now it renders the real recording
  // records, or an honest empty state when there are none.
  renderSpeakingRecords() {
    let html = '<h2 style="color:var(--primary-dark);margin-bottom:12px">🎤 口语练习记录</h2>';
    html += '<p class="text-sub mb-16">学生朗读录音的得分记录</p>';

    const records = this.state.speakingRecords || [];
    if (records.length === 0) {
      html += '<div class="card text-center text-sub">暂无口语记录<br>' +
              '<span class="fs-12">学生在字母/音节模块完成朗读后，记录会出现在这里</span></div>';
      return html;
    }

    // Group by day, newest first within each day.
    const byDay = {};
    records.forEach(r => {
      const k = r.dayIdx === undefined ? 'other' : r.dayIdx;
      (byDay[k] = byDay[k] || []).push(r);
    });

    const nameOf = (sid) => {
      const s = this.state.students.find(st => st.id === sid);
      return s ? s.name : (sid || '未知学生');
    };

    Object.keys(byDay).sort((a, b) => a - b).forEach(k => {
      const day = HOMEWORK_DATA[k];
      const rows = byDay[k].slice().sort((a, b) => (b.at || '').localeCompare(a.at || ''));
      html += '<div class="card mb-16">';
      html += '<div class="card-title">' + (day ? day.day_cn + '（' + this.getDayDateLabel(Number(k), 0) + '）' : '未归类') + '</div>';
      html += '<table class="data-table"><thead><tr><th>学生</th><th>内容</th><th>轮次</th><th>得分</th><th>分数来源</th><th>时间</th><th>录音</th></tr></thead><tbody>';
      rows.forEach(r => {
        // v139：识别端没回话、按"确实读到了"放行的那一遍没有分数。
        // 这里必须显示"未判分"而不是 0 分 —— 0 分会让老师以为孩子没读。
        const hasScore = (typeof r.score === 'number');
        const score = hasScore ? r.score : null;
        // Where the number came from matters more than the number: none of
        // these measure pronunciation.
        const src = r.source === 'asr' ? '语音识别比对'
                  : r.source === 'self' ? '学生自评'
                  : r.source === 'voice' ? '已录下（识别未回结果）'
                  : '音量';
        html += '<tr><td>' + nameOf(r.studentId) + '</td>';
        html += '<td>' + (r.label || '-') + '</td>';
        html += '<td>' + (r.round || 1) + '</td>';
        html += '<td>' + (hasScore ? score : '<span class="fs-12 text-sub">未判分</span>')
             + (r.wordTotal ? ' <span class="fs-12 text-sub">(' + r.okCount + '/' + r.wordTotal + '词)</span>' : '') + '</td>';
        html += '<td class="fs-12 text-sub">' + src
             + (r.spoken ? '<br><span style="color:var(--ink-3)">识别：' + r.spoken + '</span>' : '')
             + ((r.wrongWords && r.wrongWords.length)
                 ? '<br><span style="color:#D6321F">读错：' + r.wrongWords.map(w=>w.expected+'→'+w.heard).join('、') + '</span>' : '')
             + ((r.missedWords && r.missedWords.length)
                 ? '<br><span style="color:var(--ink-3)">漏读：' + r.missedWords.join('、') + '</span>' : '')
             + '</td>';
        html += '<td class="fs-12">' + (r.at ? r.at.slice(11, 16) : '-') + '</td>';
        html += '<td>' + (r.audioUrl
          ? '<audio controls preload="none" src="' + r.audioUrl + '" style="height:30px;max-width:200px"></audio>'
          : '<span class="fs-12 text-sub">音频已失效</span>') + '</td></tr>';
      });
      html += '</tbody></table>';
      // The volume-based score says nothing about pronunciation — say so
      // rather than letting the teacher read it as an assessment.
      html += '<p class="fs-12 text-sub mt-8">以上分数来自音量、学生自评或语音识别比对，'
           + '<strong>都不能代表发音准确度</strong>。请点开录音试听判断。</p>';
      html += '</div>';
    });
    return html;
  },

  // ===== Teacher: Student Management =====
  //
  // 老师 2026-10-15：「这块还是太复杂了。显示所有的学生已分配的放在一起，未分配的
  // 都显示到一起，然后点删除就能删除掉，就直接从列表里消失。然后他们要再加入的话，
  // 就需要老师验证才能通过 —— 这个规则永远不变。这个页面调了好多次，你给调得太
  // 复杂了，搞最简单的。」
  //
  // 所以页面只剩两件事：
  //   ① 未分配（一群人）  —— 一个全选、一个删除
  //   ② 已分配（一群人）  —— 一个全选、一个删除
  // 其余（被拦截名单、重新入班申请、同步状态、班级数）统统折进最下面的「⚙️ 更多」，
  // 平时不展开、不占地方。功能一个没少，只是不再挤在孩子名单前面。
  //
  // 删除的规则（老师反复确认过的，**永远不变**）：
  //   从名单删掉 + 写进后台拦截名单 ⇒ 他再次登录必须经老师同意。
  //   顺序是「先落闸、验回来、再删人」（见 deletePicked），不许反过来。
  renderStudents() {
    // ===== v133：名单必须**扣掉已被删的人**（老师 2026-10-16）=====
    //
    // 老师：「这些学生名单删除了之后，还是存在少儿英语A班的田默涵，
    //        包括测试test这个账号，删除了仍然存在。我需要删除之后再也看不见。」
    //
    // 根因：这个函数原来直接拿 `this.state.students` 就渲染了，**从不看拦截名单**。
    // 而删除做的是两件事：①写后台拦截名单 ②从本机 students 里摘掉。
    // 只要 ② 因为任何原因没落干净（另一台设备推回旧快照、本机 blob 残留、
    // 学生在删除前刚注册过），这条记录就会**重新出现在页面上** ——
    // 后台明明拦着、老师眼里却"删不掉"。
    //
    // 所以这里加一道**渲染层的硬过滤**：只要手机号在拦截名单里，
    // 就不进这两个区。这是最后一道防线，跟后台拦截是**两个独立的保证** ——
    // 后台管"他进不进得来"，这里管"你看不看得见"。两个都要有。
    const gated = new Set((this.state.removedPhones || []).map(g => g && g.phone).filter(Boolean));
    const all = (this.state.students || []).filter(s => s && s.phone && !gated.has(s.phone));
    // 未分配 = 还没班级（或还没批准）；已分配 = 有班级且已批准。
    // 未分配按注册时间倒序，刚申请的人排最上面，老师一眼能看到。
    const pending = all.filter(s => !s.approved || !s.class)
      .slice()
      .sort((a, b) => new Date(b.registeredAt || 0) - new Date(a.registeredAt || 0));
    const approved = all.filter(s => s.approved && s.class);

    let html = '<h2 style="color:var(--primary-dark);margin-bottom:4px">👥 学生管理</h2>';
    html += '<p class="text-sub fs-12 mb-16">点<b>全选</b>→点<b>删除</b>，人就从列表里没了。'
         + '被删的人再登录，必须你点同意才能进来（这条永远不变）。</p>';

    // ===== v201：账号总览 + 名单外登录拦截通知 =====
    // 家长 2026-11-12：「到底几个孩子有账号？多的孩子登录我没收到拦截通知」。
    // 这里只报结果：正式账号几个、几个等着同意；不写任何内部同步话术。
    const nOutside = (this.state.loginAttempts || []).length;
    const nGatedTop = (this.state.removedPhones || []).length;
    html += '<div class="card mb-16" id="pending-card-top" style="border-left:4px solid var(--primary)">';
    html += '<div style="font-weight:700;margin-bottom:6px">📋 账号总览</div>';
    html += '<div class="fs-12" style="line-height:1.9">'
         + '✅ 正式账号 <b style="font-size:max(calc(16px*var(--fs)),var(--fs-min));color:var(--success)">' + approved.length + '</b> 人'
         + '　·　⏳ 等你同意 <b style="font-size:max(calc(16px*var(--fs)),var(--fs-min));color:var(--warning)">' + nOutside + '</b> 人'
         + '　·　🚫 已拦截 <b>' + nGatedTop + '</b> 人</div>';
    html += '<div class="text-sub fs-12" style="margin-top:4px">'
         + '不在这 ' + approved.length + ' 个正式账号里的号码，登录时会被拦住并在这里提醒你。</div>';
    html += '</div>';
    // v208：每个孩子的手机型号 / 是否自带浏览器 / 用的哪个浏览器。
    html += this._deviceCardHtml(approved);
    if (nOutside) {
      html += '<div class="card mb-16" style="border:2px solid var(--danger)">';
      html += '<h3 style="color:var(--danger);margin:0 0 6px">🔔 名单外登录（' + nOutside + ' 人）</h3>';
      html += '<p class="text-sub fs-12 mb-8">这些号码都被挡在外面，没有进到作业页面。你点同意后他们才能用。</p>';
      (this.state.loginAttempts || []).forEach(a => {
        const ph = this._escHtml(String(a.phone || ''));
        html += '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 0;border-top:1px solid var(--line)">'
          + '<span style="font-weight:600">' + this._escHtml(String(a.name || a.phone || '')) + '</span>'
          + '<span class="text-sub fs-12">' + ph + '</span>'
          + '<span style="margin-left:auto"></span>'
          + '<button class="btn btn-sm" onclick="App.resolveLoginAttempt(\'' + ph + '\',\'approve\')">✅ 同意</button>'
          + '<button class="btn btn-outline btn-sm" onclick="App.resolveLoginAttempt(\'' + ph + '\',\'deny\')">🚫 拒绝</button>'
          + '</div>';
      });
      html += '</div>';
    }

    // ===== ① 未分配 =====
    html += '<h3 style="color:var(--warning);margin:0 0 8px">⏳ 未分配（' + pending.length + '人）</h3>';
    if (!pending.length) {
      html += '<div class="card text-center text-sub fs-12" style="padding:14px">暂时没有未分配的学生</div>';
    } else {
      const pendPicked = pending.filter(s => this.isPicked('s', s.phone)).length;
      html += this._simplePickBar('pending', '未分配', pending.length, pendPicked);
      pending.forEach(s => {
        html += '<div class="assign-card">';
        html += '<div class="ac-info">';
        html += this._studentPickLabel(s);
        html += '</div>';
        html += '<div class="ac-actions">';
        html += '<select id="assign-sel-' + s.id + '" style="padding:4px 8px;border-radius:6px;border:1.5px solid #FFE0CC;font-size:max(calc(12px*var(--fs-sm)),var(--fs-sm-min))">';
        html += '<option value="">-- 选择班级 --</option>';
        (this.state.classes || []).forEach(c => { html += '<option value="' + c + '">' + c + '</option>'; });
        html += '</select>';
        html += '<button class="btn btn-primary btn-sm" onclick="App.assignStudent(\'' + s.id + '\')">✅ 分配班级</button>';
        html += '</div>';
        html += '</div>';
      });
    }

    // ===== ② 已分配 =====
    html += '<h3 style="color:var(--success);margin:20px 0 8px">✅ 已分配（' + approved.length + '人）</h3>';
    if (!approved.length) {
      html += '<div class="card text-center text-sub fs-12" style="padding:14px">暂时没有已分配的学生</div>';
    } else {
      const apprPicked = approved.filter(s => this.isPicked('s', s.phone)).length;
      html += this._simplePickBar('approved', '已分配', approved.length, apprPicked);
      approved.forEach(s => {
        html += '<div class="assign-card">';
        html += '<div class="ac-info">';
        html += this._studentPickLabel(s);
        html += '<span class="badge badge-assigned">' + (s.class || '-') + '</span>';
        html += '</div>';
        html += '</div>';
      });
    }

    if (!all.length) {
      html += '<div class="card text-center text-sub" style="margin-top:16px">暂无注册学生<br>'
           + '<span class="fs-12">学生登录后会自动出现在这里</span></div>';
    }

    // ===== ⚙️ 更多：其余那些老师平时不需要看的东西 =====
    // 按钮上只写"有几个"，让老师知道里面有没有需要处理的事，但不占用页面。
    const nGated = (this.state.removedPhones || []).length;
    const nJoin = (this.state.joinRequests || []).length;
    const moreHints = [];
    if (nJoin) moreHints.push('入班申请 ' + nJoin);
    if (nGated) moreHints.push('被删名单 ' + nGated);
    const moreLabel = this.state.showMore
      ? '▲ 收起'
      : ('⚙️ 更多' + (moreHints.length ? '（' + moreHints.join('、') + '）' : ''));
    html += '<div id="more-box" style="margin-top:24px">';
    html += '<button class="btn btn-outline btn-sm" onclick="App.toggleMore()">' + moreLabel + '</button>';
    if (this.state.showMore) {
      html += '<div class="card" style="margin-top:8px">';
      html += '<div class="fs-12" style="color:var(--text-sub);margin-bottom:8px">'
           + '✅ 云端同步：' + this._syncStatusText() + '（每15秒自动刷新）</div>';
      html += '<button class="btn btn-outline btn-sm" onclick="App.manualSync()">🔄 立即同步</button>';
      html += '<span class="fs-12 text-sub" style="margin-left:8px">共注册 ' + all.length
           + ' 人 · ' + (this.state.classes || []).length + ' 个班级</span>';
      html += '</div>';
      html += this._moreJoinRequestsHtml();
      html += this._moreGatedHtml();
    }
    html += '</div>';

    return html;
  },

  // 两区共用的那一行：全选 ☐ + 删除按钮。就这两样，老师要的就是这个。
  _simplePickBar(scope, label, total, pickedN) {
    const allPicked = pickedN > 0 && pickedN === total;
    let html = '<div class="pick-card">';
    html += '<div class="pick-tools">';
    html += '<label class="pick-label"><input type="checkbox" class="pick-box" '
         + (allPicked ? 'checked ' : '')
         + 'onclick="App.pickAllIn(this.checked,\'' + scope + '\')"> 全选（' + total + '）</label>';
    html += '<button class="btn btn-outline btn-sm" onclick="App.deleteInScope(\'' + scope + '\')">'
         + '🗑️ 删除选中（' + pickedN + '）</button>';
    html += '</div>';
    html += '<div class="pick-count">不想删谁，就点掉他前面的 ☐ —— 没勾的不会被删。</div>';
    html += '</div>';
    return html;
  },

  // 学生卡片左边那个「☐ + 名字 + 手机号」。两区长得一样。
  _studentPickLabel(s) {
    const phoneJs = String(s.phone || '').replace(/'/g, "\\'");
    const barred = (this.state.removedPhones || []).some(g => g.phone === s.phone);
    let html = '<label class="pick-label ac-pick">';
    html += '<input type="checkbox" class="pick-box" ' + (this.isPicked('s', s.phone) ? 'checked ' : '')
         + 'onclick="App.togglePick(\'s\',\'' + phoneJs + '\')">';
    html += '<span class="ac-grow"><span class="ac-name">' + s.name + '</span> '
         + '<span class="ac-phone">' + (s.phone || '-') + '</span></span>';
    html += '</label>';
    if (barred) html += '<span class="badge badge-pending">🚫 需你同意</span>';
    return html;
  },

  toggleMore() { this.state.showMore = !this.state.showMore; this.renderContent(); },

  // 「更多」里的：重新入班申请
  _moreJoinRequestsHtml() {
    const reqs = this.state.joinRequests || [];
    if (!reqs.length) return '';
    let html = '<h3 style="color:var(--primary-dark);margin:16px 0 8px">📮 申请重新入班（' + reqs.length + '人）</h3>';
    html += '<p class="text-sub fs-12 mb-8">这些学生被删过，正在申请回来。同意了他才能继续用。</p>';
    reqs.forEach(r => {
      html += '<div class="assign-card" style="border-color:var(--primary)">';
      html += '<div class="ac-info">';
      html += '<div><span class="ac-name">' + (r.name || '-') + '</span> <span class="ac-phone">' + (r.phone || '-') + '</span></div>';
      html += '<span class="badge badge-pending">申请重新加入</span>';
      html += '</div>';
      html += '<div class="ac-actions">';
      html += '<button class="btn btn-primary btn-sm" onclick="App.approveJoin(\'' + r.id + '\')">✅ 同意</button>';
      html += '<button class="btn btn-outline btn-sm" onclick="App.denyJoin(\'' + r.id + '\')">✖️ 拒绝</button>';
      html += '</div>';
      html += '</div>';
    });
    return html;
  },

  // 「更多」里的：被删过的号码名单。只保留「放行」和「删除」两件事，
  // 不再有全选/反选/收起那一堆 —— 这块平时没人动。
  _moreGatedHtml() {
    const gatedAll = this.state.removedPhones || [];
    if (!gatedAll.length) return '';
    let html = '<h3 style="color:var(--warning);margin:16px 0 8px">🚫 被删过的号码（' + gatedAll.length + '）</h3>';
    html += '<p class="text-sub fs-12 mb-8">这些人登录会被拦住，必须你同意。'
         + '点「🔓 放行」让他以后不用验证；点「🗑️ 删除」就彻底清掉这个号码。</p>';
    // v236：整张名单一次性清空——只删拦截记录、不加白名单。清掉的号码变回
    // 普通号码，再登录走「名单外 → 你同意」这条正常通道。
    html += '<div style="margin:0 0 10px;padding:8px 10px;border:1px dashed var(--warning);border-radius:8px">'
         + '<div class="fs-12 text-sub" style="margin-bottom:6px">清空后这些号码不再是「被删过」，'
         + '跟新号码一样：登录时会提醒你，由你决定同不同意。</div>'
         + '<button class="btn btn-outline btn-sm" onclick="App.clearRemovedAll()">🧹 一键清空全部（' + gatedAll.length + '）</button>'
         + '</div>';
    gatedAll.forEach(g => {
      const inRoster = (this.state.students || []).find(s => s.phone === g.phone);
      const name = (inRoster && inRoster.name) || g.name || '-';
      const phoneJs = String(g.phone).replace(/'/g, "\\'");
      const nameJs = String(name).replace(/'/g, "\\'");
      html += '<div class="assign-card" style="border-color:var(--warning)">';
      html += '<div class="ac-info">';
      html += '<span class="ac-grow"><span class="ac-name">' + name + '</span> '
           + '<span class="ac-phone">' + (g.phone || '-') + '</span></span>';
      html += '<span class="badge badge-pending">🚫 需你同意才能登录</span>';
      html += '</div>';
      html += '<div class="ac-actions">';
      html += '<button class="btn btn-primary btn-sm" onclick="App.unblockStudent(\'' + phoneJs + '\', \'' + nameJs + '\')">🔓 放行</button>';
      html += '<button class="btn btn-outline btn-sm" onclick="App.deleteGatedOne(\'' + phoneJs + '\', \'' + nameJs + '\')">🗑️ 删除</button>';
      html += '</div>';
      html += '</div>';
    });
    return html;
  },


  // Assign student to a class (also approves them)
  async assignStudent(sid) {
    const student = this.state.students.find(s => s.id === sid || s.phone === sid);
    if (!student) return;
    const sel = document.getElementById('assign-sel-' + sid);
    if (!sel || !sel.value) { alert('请选择一个班级'); return; }
    const className = sel.value;
    student.class = className;
    student.approved = true;
    await Api.saveStudent(student);
    this.syncToCloud();
    this.renderContent();
  },

  // ===== Teacher: re-join applications =====
  async fetchJoinRequests() {
    if (!this.isTeacher() || !this.state.phone) return;
    const reqs = await Api.classJoinRequests(this.state.phone);
    if (reqs === null) return;              // poll failed: keep the old list
    const prevCount = (this.state.joinRequests || []).length;
    this.state.joinRequests = reqs;
    // A new application arrived while the teacher is elsewhere in the app.
    if (reqs.length > prevCount) {
      this.showToast('📮 有新的入班申请，请到「学生管理」处理');
    }
  },

  // ===== Teacher: who is gated right now =====
  // 后台「移出名单」是本机看不到的真相：名单里的人，登录一定被拦住 —— 哪怕
  // 他已经重新出现在学生名单上（老师手动添加过、或云端同步又把他并回来了）。
  // 所以老师端必须把它拉出来显示，否则老师只会看到「这孩子怎么进不来」。
  async loadRemovedList() {
    if (!this.isTeacher() || !this.state.phone) return;
    const list = await Api.classRemovedList();
    if (list === null) return;              // 拉取失败：保持上一次的结果
    this.state.removedPhones = list;
  },

  // 老师显式放行。这是唯一一条「不经过学生申请」也能开门的路径，必须是点出来的。
  async unblockStudent(phone, name) {
    if (!this.isTeacher()) return;
    if (!confirm('解除对「' + (name || phone) + '」的登录拦截？\n\n解除后 TA 可以直接登录，不需要再申请。')) return;
    const ok = await Api.classUnblock(phone);
    if (!ok) { this.showToast('⚠️ 解除失败，再试一次就好', 'warn'); return; }
    // 后台放行了，本机也把墓碑清掉，否则下次合并又会把他藏起来。
    await Api.untombstonePhone(phone);
    // 放行了就别再把他留在「已收起」名单里 —— 否则以后他再被删时，会莫名其妙
    // 不进页面，老师会找不到这个人。
    const hid = this._hiddenGated();
    if (hid.indexOf(phone) >= 0) this._saveHiddenGated(hid.filter(p => p !== phone));
    const me = this.state.students.find(s => s.phone === phone);
    await this.loadRemovedList();
    this.showToast('✅ 已解除拦截，' + ((me && me.name) || name || phone) + ' 可以登录了');
    this.renderContent();
  },

  // 折叠/展开那批「不在名单里」的已拦截号码（多半是早年清掉的测试号）。
  toggleGatedRest() {
    this.state.showAllGated = !this.state.showAllGated;
    this.renderContent();
  },

  // ===== 老师端：批量管理（多选 / 全选 / 反选 / 一次删几个）=================
  // 老师 2026-10-14 原话：「有一个全选的功能，多选的功能，这样一次性可以多删几个」、
  // 「这 48 个号码，每个都有删除的按钮……点了全选之后就显示一键删除，然后点是否，
  //   我们就可以确认是或者否，删除了之后就不要再存在了」、「全选之后把不用的给反选」。
  // 所以「删除」对两种对象都是同一句话 —— 从你的列表里消失：
  //   · 学生（待分配 / 已分配）→ 从名单删掉 + 写进后台拦截名单（再次登录必须老师同意）
  //   · 拦截区里的号码 → 从后台拦截名单里彻底删掉（不再被拦，`_dropGates`）
  // 注意「🧹 收起不删」是另一条路：只是不显示，拦截一点没松（`_hiddenGated`）。
  _HIDDEN_GATED_KEY: 'amy-hidden-gated-v1',

  _hiddenGated() {
    try { return JSON.parse(localStorage.getItem(this._HIDDEN_GATED_KEY) || '[]') || []; }
    catch (e) { return []; }
  },
  _saveHiddenGated(list) {
    try { localStorage.setItem(this._HIDDEN_GATED_KEY, JSON.stringify(list || [])); } catch (e) {}
  },

  // 「和当前名单有关」的号码永远显示（名单里有名字却进不来，是老师最需要看到的事），
  // 只有与名单无关的旧号码才会被收起。渲染和「全选」共用这一份口径，不会两处打架。
  _gatedSplit() {
    const gatedAll = this.state.removedPhones || [];
    const rosterPhones = new Set((this.state.students || []).map(s => s.phone));
    const appliedPhones = new Set((this.state.joinRequests || []).map(r => r.phone));
    const hidden = new Set(this._hiddenGated());
    const related = gatedAll.filter(g => rosterPhones.has(g.phone) || appliedPhones.has(g.phone));
    const rest = gatedAll.filter(g => !rosterPhones.has(g.phone) && !appliedPhones.has(g.phone) && !hidden.has(g.phone));
    const tucked = gatedAll.filter(g => !rosterPhones.has(g.phone) && !appliedPhones.has(g.phone) && hidden.has(g.phone));
    const showRest = !!this.state.showAllGated;
    return {
      gatedAll: gatedAll, related: related, rest: rest, tucked: tucked,
      listed: related.concat(showRest ? rest : []),
      restCount: rest.length, tuckedCount: tucked.length,
    };
  },

  // 一个被拦号码的卡片。tucked = 老师已把它从页面收起（视觉上淡一点，
  // 但状态一模一样：仍然被拦着）。
  _gatedCardHtml(g, tucked) {
    const inRoster = this.state.students.find(s => s.phone === g.phone);
    const name = (inRoster && inRoster.name) || g.name || '-';
    const phoneJs = String(g.phone).replace(/'/g, "\\'");
    let html = '<div class="assign-card" style="border-color:var(--warning)' + (tucked ? ';opacity:.75' : '') + '">';
    html += '<div class="ac-info">';
    html += '<label class="pick-label ac-pick">';
    html += '<input type="checkbox" class="pick-box" ' + (this.isPicked('g', g.phone) ? 'checked ' : '')
         + 'onclick="App.togglePick(\'g\',\'' + phoneJs + '\')">';
    html += '<span class="ac-grow"><span class="ac-name">' + name + '</span> '
         + '<span class="ac-phone">' + (g.phone || '-') + '</span></span>';
    html += '</label>';
    html += '<span class="badge badge-pending">🚫 需你同意才能登录</span>';
    html += '</div>';
    html += '<div class="ac-actions">';
    html += '<button class="btn btn-primary btn-sm" onclick="App.unblockStudent(\'' + phoneJs + '\', \''
         + String(name).replace(/'/g, "\\'") + '\')">🔓 放行</button>';
    // 老师 2026-10-14：「这 48 个号码，每个都有删除的按钮……删除了之后就不要再存在了」
    html += '<button class="btn btn-outline btn-sm" onclick="App.deleteGatedOne(\'' + phoneJs + '\', \''
         + String(name).replace(/'/g, "\\'") + '\')">🗑️ 删除</button>';
    html += '</div>';
    html += '<div class="fs-12 text-sub mt-4">移出时间：'
         + (g.removed_at ? new Date(g.removed_at).toLocaleString('zh-CN') : '-') + '</div>';
    html += '</div>';
    return html;
  },

  _pickKey(kind, phone) { return kind + ':' + String(phone); },
  isPicked(kind, phone) { return (this.state.picked || []).indexOf(this._pickKey(kind, phone)) >= 0; },

  togglePick(kind, phone, checked) {
    const key = this._pickKey(kind, phone);
    let list = (this.state.picked || []).slice();
    const has = list.indexOf(key) >= 0;
    const want = (checked === undefined) ? !has : !!checked;
    if (want && !has) list.push(key);
    if (!want && has) list = list.filter(k => k !== key);
    this.state.picked = list;
    this.renderContent();
  },

  // 全选/反选 的公共实现。scope 决定作用范围（见 _studentsInScope）：
  //   'pending'  待分配区   'approved' 已分配区   'all' 全部学生
  // 只动 's:' 前缀的键，拦截区（'g:'）的勾选原样保留 —— 两套各选各的。
  _pickStudentsInScope(scope, keys) {
    const keep = (this.state.picked || []).filter(k => k.indexOf('s:') !== 0);
    this.state.picked = keep.concat(keys || []);
    this.renderContent();
  },
  _studentsInScope(scope) {
    const all = this.state.students || [];
    if (scope === 'pending') return all.filter(s => !s.approved || !s.class);
    if (scope === 'approved') return all.filter(s => s.approved && s.class);
    return all;
  },
  // 全选某一区（checked=false 即取消整区勾选）。故意不把「被拦号码」一起选上 ——
  // 那批号码动辄几十个；拦截区有它自己的全选。
  pickAll(checked) { this.pickAllPending(checked); this._pickStudentsInScope('all', checked ? (this.state.students || []).map(s => this._pickKey('s', s.phone)) : []); },
  pickAllPending(checked) {
    const keys = checked ? this._studentsInScope('pending').map(s => this._pickKey('s', s.phone)) : [];
    this._pickStudentsInScope('pending', keys);
  },
  pickAllApproved(checked) {
    const keys = checked ? this._studentsInScope('approved').map(s => this._pickKey('s', s.phone)) : [];
    this._pickStudentsInScope('approved', keys);
  },
  // 反选某一区：勾上的取消、没勾的勾上。老师要的就是「全选之后，把不用的给反选」。
  // 注意范围是**整区**（含当前没显示出来的行），否则点了反选会漏掉看不见的人。
  _invertStudentsInScope(scope) {
    const have = new Set((this.state.picked || []).filter(k => k.indexOf('s:') === 0));
    const keys = this._studentsInScope(scope)
      .map(s => this._pickKey('s', s.phone))
      .filter(k => !have.has(k));
    // 整区已有的勾选先清掉，再放上反选结果（这样才能真正"反"过来）
    const inScope = new Set(this._studentsInScope(scope).map(s => this._pickKey('s', s.phone)));
    const keep = (this.state.picked || []).filter(k => k.indexOf('s:') !== 0 || !inScope.has(k));
    this.state.picked = keep.concat(keys);
    this.renderContent();
  },
  invertPending() { this._invertStudentsInScope('pending'); },
  invertApproved() { this._invertStudentsInScope('approved'); },

  // ===== v128：页面精简后对外只留这两件事 =====
  // 老师 2026-10-15：「搞最简单的」。所以整个学生管理只剩「全选」+「删除」。
  // 这两个是新名字；下面 pickAllPending / deletePickedPending 等老名字全部
  // 保留成别名 —— 一是测试在用，二是万一别处还有调用点，不必一个个去改。
  // scope: 'pending'（未分配）| 'approved'（已分配）
  pickAllIn(checked, scope) {
    if (scope === 'approved') return this.pickAllApproved(checked);
    return this.pickAllPending(checked);
  },
  async deleteInScope(scope) {
    return this._deletePickedInScope(scope);
  },

  // 清空所有学生勾选（不动拦截区）
  clearPicked() {
    this.state.picked = (this.state.picked || []).filter(k => k.indexOf('s:') !== 0);
    this.renderContent();
  },

  // 拦截区自己的全选：一次勾上这一区**全部**号码（含默认折叠的「其它」
  // 和你收起来的那些）。老师 2026-10-14 说的就是「这 48 个号码的全选」，
  // 所以范围是整区，不是"当前看得见的那些"。
  pickAllGated(checked) {
    const keys = [];
    if (checked) (this.state.removedPhones || []).forEach(g => keys.push(this._pickKey('g', g.phone)));
    this.state.picked = (this.state.picked || []).filter(k => k.indexOf('g:') !== 0).concat(keys);
    this.renderContent();
  },

  // 反选：勾上的取消、没勾的勾上（同样以整区为范围）。老师要的就是
  // 「全选之后，把不用的给反选」——先一键全勾，再把不想删的那几个点掉。
  invertGated() {
    const have = new Set((this.state.picked || []).filter(k => k.indexOf('g:') === 0));
    const keys = (this.state.removedPhones || [])
      .map(g => this._pickKey('g', g.phone))
      .filter(k => !have.has(k));
    this.state.picked = (this.state.picked || []).filter(k => k.indexOf('g:') !== 0).concat(keys);
    this.renderContent();
  },

  _pickedGroups() {
    const students = [], gated = [];
    (this.state.picked || []).forEach(k => {
      const phone = k.slice(2);
      if (k.indexOf('s:') === 0) students.push(phone);
      else if (k.indexOf('g:') === 0) gated.push(phone);
    });
    return { students: students, gated: gated };
  },

  // 一个按钮两种对象，结果都是同一句话 —— 从你的列表里消失：
  //   · 学生（待分配 / 已分配）→ 从名单删掉 + 写进后台拦截名单（再次登录必须老师同意）
  //   · 已经被拦的号码 → 从这个拦截名单里**彻底删掉**（不再被拦）
  // 老师 2026-10-14 定的：「删除了之后就不要再存在了」。所以拦截区里的删除是真的删。
  // 一键删除某一区（待分配 / 已分配）。范围限死在本区，不会误伤另一区。
  async deletePickedPending() { return this._deletePickedInScope('pending'); },
  async deletePickedApproved() { return this._deletePickedInScope('approved'); },
  async _deletePickedInScope(scope) {
    const pickedInScope = this._studentsInScope(scope).filter(s => this.isPicked('s', s.phone));
    if (!pickedInScope.length) {
      this.showToast('先点「全选（' + this._studentsInScope(scope).length + '）」，或点掉不想删的人前面的 ☐');
      return;
    }
    // 只删本区里勾上的人，别的区就算也勾着也不动
    const phones = pickedInScope.map(s => s.phone);
    const prevPicked = this.state.picked;
    this.state.picked = prevPicked.filter(k => k.indexOf('s:') !== 0)
      .concat(phones.map(p => this._pickKey('s', p)));
    await this.deletePicked();
    // 删完后把本区残余的勾选清掉（另一区保留）
    this.state.picked = (this.state.picked || []).filter(k => k.indexOf('s:') !== 0);
    this.renderContent();
  },

  async deletePicked() {
    if (!this.isTeacher()) return;
    const picked = this._pickedGroups();
    if (!picked.students.length && !picked.gated.length) {
      this.showToast('先在要删的那一行前面打勾（或用「全选」）');
      return;
    }
    const targets = this.state.students.filter(s => picked.students.indexOf(s.phone) >= 0);
    let msg = '确认删除选中的 ' + (targets.length + picked.gated.length) + ' 项？\n\n';
    if (targets.length) msg += '· ' + targets.length + ' 名学生：从名单删除，再次登录必须经你同意\n';
    if (picked.gated.length) msg += '· ' + picked.gated.length + ' 个已被拦的号码：从拦截名单里彻底删除\n';
    msg += this._rosterWarn(picked.gated);
    msg += '\n删除后他们会从这个列表里消失。';
    if (!confirm(msg)) return;

    // ===== 顺序是关键（老师 2026-10-15）=====
    // 「只要删除了，任何人再进来都需要老师验证」。所以先把拦截写进后台、
    // **确认写成功**，再动本机名单。反过来做（先删本机 → 再写拦截）有一个
    // 致命窗口：名单已经没了、拦截却没写上，学生这时登录就是直接放行 ——
    // 而且本机状态已经被 syncToCloud 推上云，事后连人都找不回来。
    const phones = targets.map(s => s.phone).filter(Boolean);
    const entries = targets.map(s => ({ phone: s.phone, name: s.name }));
    let gateConfirmed = true;      // 没有要拦的人 = 无需确认
    if (phones.length) {
      const wrote = await Api.classRemoveMany(entries);
      if (wrote === null) gateConfirmed = false;
      // 写完一定要回读核对。接口返回 200 不等于那一行真的落库；老师端**不允许**
      // 在没有证据的情况下宣布"已删除"。
      const v = await Api.verifyGated(phones);
      if (v === null || !v.ok) gateConfirmed = false;
    }

    if (!gateConfirmed && phones.length) {
      // 拦截没坐实 —— 学生一个都不从名单上删。宁可让老师看到"没删掉"，
      // 也不能让他以为删掉了、实际上门还开着。
      await this.loadRemovedList();
      this.renderContent();
      this.showToast('⚠️ 后台拦截没写成功，为安全起见这次没有删除任何学生。再试一次就好', 'warn');
      return;
    }

    // 到这里后台拦截已经确认落库，再删本机名单是安全的。
    for (const st of targets) {
      this.state.students = await Api.deleteStudent(st);
      delete this.state.parentStudents[st.phone];
    }
    if (picked.gated.length) await this._dropGates(picked.gated);
    if (targets.length) await this.syncToCloud();
    await this.loadRemovedList();
    this.state.picked = [];
    this.state.showAllGated = false;
    this.renderContent();
    if (targets.length && picked.gated.length) {
      this.showToast('✅ 删除 ' + targets.length + ' 人（再次登录要你同意）+ ' + picked.gated.length + ' 个号码（已清掉）');
    } else if (picked.gated.length) {
      this.showToast('✅ 已删除 ' + picked.gated.length + ' 个号码，他们不再被拦了');
    } else {
      this.showToast('✅ 已删除 ' + targets.length + ' 名学生，再次登录都要你同意');
    }
  },

  // 每行自带的「🗑️ 删除」——不用先打勾，点一下就删这一个。
  // v236：整张被删名单清空。只删拦截记录、不写白名单——清掉的号码变回
  // 普通号码，下次登录走「名单外 → 老师同意」正常通道，不会直接放进来。
  async clearRemovedAll() {
    if (!this.isTeacher()) return;
    const n = (this.state.removedPhones || []).length;
    if (!n) { this.showToast('名单已经是空的了'); return; }
    if (!confirm('清空全部 ' + n + ' 个被删号码？\n\n'
      + '清空后它们不再是「被删过」，跟新号码一样：登录时会在「名单外登录」里提醒你，'
      + '由你点同意才会放行。不会直接放进来。')) return;
    const r = await Api.classRemovedClear();
    if (!r) { this.showToast('⚠️ 清空失败，再试一次就好', 'warn'); return; }
    this.state.removedPhones = [];
    this.state.joinRequests = [];
    this.renderContent();
    this.showToast('✅ 已清空 ' + (r.cleared != null ? r.cleared : n) + ' 个被删号码');
  },

  async deleteGatedOne(phone, name) {
    if (!this.isTeacher()) return;
    let msg = '删除「' + (name || phone) + '」？\n\n'
            + '删除后 TA 从这个拦截名单里彻底消失，不再需要你同意就能登录'
            + '（如果重新注册，会像新学生一样出现在「待分配」，你可以再删）。';
    const s = (this.state.students || []).find(x => x.phone === phone);
    if (s) msg += '\n\n⚠️ ' + s.name + ' 还在你的学生名单里：删掉拦截后 TA 能直接进来。';
    if (!confirm(msg)) return;
    const n = await this._dropGates([phone]);
    await this.loadRemovedList();
    this.renderContent();
    if (n === 0) this.showToast('⚠️ 删除失败，再试一次就好', 'warn');
    else this.showToast('✅ 已删除「' + (name || phone) + '」，不再被拦了');
  },

  // 勾中的号码里，有多少还在这位老师的学生名单里。删掉这些号码的拦截记录 =
  // 他们能直接登录，是老师最容易忽略的后果，所以弹窗必须点名。
  _rosterWarn(phones) {
    const hit = [];
    (phones || []).forEach(p => {
      const s = (this.state.students || []).find(x => x.phone === p);
      if (s) hit.push(s.name || p);
    });
    if (!hit.length) return '';
    const show = hit.slice(0, 6).join('、') + (hit.length > 6 ? ' 等' : '');
    return '\n⚠️ 其中 ' + hit.length + ' 个还在你的学生名单里：' + show
         + '\n删掉拦截后他们可以直接进来，不用再申请。\n';
  },

  // 真正把号码从后台拦截名单里删掉。返回成功个数；一批一次请求，
  // 48 个号码不会变成 48 次往返（手机上那是半分钟白屏）。
  async _dropGates(phones) {
    const list = (phones || []).filter(Boolean);
    if (!list.length) return 0;
    let n = await Api.classUnblockMany(list);
    if (n === null) {
      // 整批请求失败：退化成一个个来，能救几个是几个，绝不谎报成功
      n = 0;
      for (const p of list) { if (await Api.classUnblock(p)) n++; }
    }
    // 本机也把痕迹清掉：墓碑（否则下次合并又把他藏起来）和「已收起」
    //
    // v150：**只清拦截，不复活删除**。这里原来无脑 untombstonePhone，把
    // 「已删除学生」的墓碑直接翻成"复活"——于是老师删掉的 test / MATT，
    // 每清一次拦截名单就被放回来一次（老师 2026-10-23：「删除了之后下次
    // 显示还会再进来……顽固性的存在」）。云端 blob 里 revivedPhones 攒了
    // 五十多个号码，就是这条路径写进去的。
    // 门开不开（拦截）与人在不在名单里（墓碑）是两件事，不能混。
    for (const p of list) {
      if (Api.hasTombstonePhone(p)) continue;
      await Api.untombstonePhone(p);
    }
    const hid = this._hiddenGated();
    const left = hid.filter(p => list.indexOf(p) < 0);
    if (left.length !== hid.length) this._saveHiddenGated(left);
    return n;
  },

  // 一次性把那批早年的号码从页面上收起来（拦截照旧，规则不变）。
  async hideAllGated() {
    const split = this._gatedSplit();
    const related = new Set(split.related.map(g => g.phone));
    const targets = split.gatedAll.filter(g => !related.has(g.phone)).map(g => g.phone);
    if (!targets.length) { this.showToast('没有可收起的号码'); return; }
    if (!confirm('把这 ' + targets.length + ' 个号码从页面上收起来？\n\n'
      + '他们仍然被拦着 —— 下次登录一样要经过你同意，规则不变。\n'
      + '只是想看 / 想放行时，点「展开已收起的号码」就能找回来。')) return;
    const hidden = this._hiddenGated().slice();
    targets.forEach(p => { if (hidden.indexOf(p) < 0) hidden.push(p); });
    this._saveHiddenGated(hidden);
    this.state.showAllGated = false;
    this.state.picked = [];
    this.showToast('✅ 已收起 ' + targets.length + ' 个号码（仍然被拦着）');
    this.renderContent();
  },

  toggleHiddenGated() {
    this.state.showHiddenGated = !this.state.showHiddenGated;
    this.renderContent();
  },

  // 把收起的号码放回页面（只是显示，不改拦截状态）。
  restoreHiddenGated() {
    const n = this._hiddenGated().length;
    if (!n) return;
    if (!confirm('把收起的 ' + n + ' 个号码放回页面？\n\n他们仍然被拦着，只是重新显示出来方便你放行。')) return;
    this._saveHiddenGated([]);
    this.state.showHiddenGated = false;
    this.showToast('已放回页面');
    this.renderContent();
  },

  // 批量放行（只对勾选的被拦号码有效）——唯一能开门的按钮，必须是点出来的。
  async unblockPicked() {
    if (!this.isTeacher()) return;
    const phones = this._pickedGroups().gated;
    if (!phones.length) { this.showToast('先勾选要放行的号码'); return; }
    if (!confirm('解除对选中的 ' + phones.length + ' 个号码的登录拦截？\n\n解除后他们可以直接登录，不需要再申请。')) return;
    const done = await this._dropGates(phones);
    await this.loadRemovedList();
    this.state.picked = [];
    this.renderContent();
    if (done < phones.length) this.showToast('⚠️ ' + done + '/' + phones.length + ' 个已放行，其余失败请重试', 'warn');
    else this.showToast('✅ 已放行 ' + done + ' 个号码');
  },

  async approveJoin(id) {
    const req = (this.state.joinRequests || []).find(r => r.id === id);
    const res = await Api.classResolveJoinRequest(id, 'approve');
    if (!res || !res.ok) { this.showToast('⚠️ 操作失败，请重试', 'warn'); return; }
    this.showToast('✅ 已同意，学生端将自动进入待分配');
    // Approving means letting them back in, so clear the delete tombstone —
    // otherwise the merge keeps hiding the student we are about to restore.
    if (req && req.phone) await Api.untombstonePhone(req.phone);
    // Put the student back on the roster right away so the teacher can
    // assign a class without waiting for the student's device to re-register.
    if (req && req.phone) {
      let s = this.state.students.find(x => x.phone === req.phone);
      if (!s) {
        s = {
          id: 's' + Date.now(), name: req.name, phone: req.phone,
          parentPhone: req.phone, class: '', approved: false,
          registeredAt: new Date().toISOString(),
        };
        this.state.students.push(s);
      } else {
        s.name = req.name || s.name;
        s.class = '';
        s.approved = false;
      }
      await Api.saveStudent(s);
      this.syncToCloud();
    }
    await this.fetchJoinRequests();
    this.renderContent();
  },

  async denyJoin(id) {
    if (!confirm('拒绝这次申请？学生仍被移出，可再次申请。')) return;
    const res = await Api.classResolveJoinRequest(id, 'deny');
    if (!res || !res.ok) { this.showToast('⚠️ 操作失败，请重试', 'warn'); return; }
    this.showToast('已拒绝该申请');
    await this.fetchJoinRequests();
    this.renderContent();
  },

  // Reject / delete a student
  async rejectStudent(sid) {
    if (!confirm('确认删除该学生？删除后该手机号需申请并经你同意才能重新登录。')) return;
    const student = this.state.students.find(s => s.id === sid || s.phone === sid);
    if (!student) return;
    // 先写拦截、确认成功，再删本机（同 deletePicked 的顺序，理由见那里）。
    const gated = await Api.classRemove(student.phone, student.name);
    const v = gated ? await Api.verifyGated([student.phone]) : null;
    if (!gated || v === null || !v.ok) {
      await this.loadRemovedList();
      this.renderContent();
      this.showToast('⚠️ 后台拦截没写成功，为安全起见这次没有删除。再试一次就好', 'warn');
      return;
    }
    // Delete locally. Api.deleteStudent also records the phone as deleted —
    // without that tombstone the cloud merge put the student straight back,
    // which is why 删除 used to look like a no-op.
    this.state.students = await Api.deleteStudent(student);
    delete this.state.parentStudents[student.phone];
    this.syncToCloud();
    await this.loadRemovedList();
    this.renderContent();
  },

  addStudent() {
    let classOptions = this.state.classes.map(c => '<option value="' + c + '">' + c + '</option>').join('');
    this.showModal(
      '<div class="modal-header"><div class="modal-title">添加学生</div><button class="modal-close" onclick="App.closeModal()">&times;</button></div>' +
      '<div class="modal-body">' +
        '<div class="form-group"><label>备注名（中文名-英文名）</label><input type="text" id="add-name" placeholder="如：马慧-Amy"></div>' +
        '<div class="form-group"><label>班级</label><select id="add-class"><option value="">-- 不分配 --</option>' + classOptions + '</select></div>' +
        '<div class="form-group"><label>手机号</label><input type="tel" id="add-phone" placeholder="11位手机号"></div>' +
      '</div>' +
      '<div class="modal-footer"><button class="btn btn-primary" onclick="App.saveStudent()">添加</button><button class="btn btn-outline" onclick="App.closeModal()">取消</button></div>'
    );
  },

  async saveStudent() {
    const name = document.getElementById('add-name').value.trim();
    const cls = document.getElementById('add-class').value;
    const phone = document.getElementById('add-phone').value.trim();
    if (!name || !name.includes('-')) { alert('请按"中文名-英文名"格式填写'); return; }
    if (!phone || phone.length < 11) { alert('请输入正确的11位手机号'); return; }
    // Added back by hand — clear any "deleted" tombstone for this phone, or
    // the next cloud merge would filter the new record right out again.
    await Api.untombstonePhone(phone);
    const student = {
      id: 's' + Date.now(),
      name: name,
      phone: phone,
      parentPhone: phone,
      class: cls,
      approved: !!cls,
      registeredAt: new Date().toISOString()
    };
    this.state.students.push(student);
    this.state.parentStudents[phone] = { name: name, class: cls, approved: !!cls };
    await Api.saveStudent(student);
    await Api.saveParentStudent(phone, this.state.parentStudents[phone]);
    this.syncToCloud();
    this.closeModal();
    // 加进名单 ≠ 放进门：这个号如果还在后台拦截名单里，孩子照样进不来。
    // 与其让老师等孩子打电话来问，不如现在就说明白。
    if ((this.state.removedPhones || []).some(g => g.phone === phone)) {
      this.showToast('⚠️ ' + name + ' 曾被移出，还在拦截名单里：TA 登录会被拦住，点「🔓 放行」才能进', 'warn');
    }
    this.renderContent();
  },

  async removeStudent(sid) {
    if (!confirm('确认移除该学生？移除后该学生需申请并经你同意才能重新加入。')) return;
    const student = this.state.students.find(s => s.id === sid);
    if (!student) return;
    // Same gate as removeFromClass — a full removal must not be a loophole.
    // 先拦后台、确认成功再动本机名单；顺序不能反（见 deletePicked 的说明）。
    const gated = await Api.classRemove(student.phone, student.name);
    const v = gated ? await Api.verifyGated([student.phone]) : null;
    if (!gated || v === null || !v.ok) {
      await this.loadRemovedList();
      this.renderContent();
      this.showToast('⚠️ 后台拦截没写成功，为安全起见这次没有移除。再试一次就好', 'warn');
      return;
    }
    student.class = '';
    student.approved = false;
    await Api.saveStudent(student);
    this.syncToCloud();
    await this.loadRemovedList();
    this.renderContent();
  },

  // ===== Teacher: Class Management =====
  renderClassMgmt() {
    let html = '<h2 style="color:var(--primary-dark);margin-bottom:12px">🏫 班级管理</h2>';
    html += '<div class="stat-row mb-16">';
    html += '<div class="stat-box"><div class="num">' + this.state.classes.length + '</div><div class="label">班级数</div></div>';
    let totalStudents = this.state.students.filter(s => s.approved && s.class).length;
    html += '<div class="stat-box"><div class="num">' + totalStudents + '</div><div class="label">已分配学生</div></div>';
    html += '</div>';
    html += '<button class="btn btn-primary btn-sm mb-16" onclick="App.addClass()">+ 创建班级</button>';
    html += '<button class="btn btn-outline btn-sm mb-16" onclick="App.manualSync()" style="margin-left:8px">🔄 立即同步</button>';

    if (this.state.classes.length === 0) {
      html += '<div class="card text-center text-sub">暂无班级<br><span class="fs-12">点击上方按钮创建第一个班级</span></div>';
    }

    this.state.classes.forEach(cls => {
      const clsStudents = this.state.students.filter(s => s.class === cls && s.approved);
      const count = clsStudents.length;
      html += '<div class="card mb-16">';
      html += '<div class="flex-between">';
      html += '<span class="card-title">🏫 ' + cls + '</span>';
      html += '<div class="flex gap-8">';
      html += '<button class="btn btn-outline btn-sm" onclick="App.renameClass(\'' + cls.replace(/'/g,"\\'") + '\')">✏️ 改名</button>';
      html += '<button class="btn btn-outline btn-sm" onclick="App.deleteClass(\'' + cls.replace(/'/g,"\\'") + '\')">🗑️ 删除</button>';
      html += '</div>';
      html += '</div>';
      html += '<div class="text-sub fs-12 mt-8">学生人数：' + count + '人</div>';
      if (clsStudents.length > 0) {
        html += '<table class="data-table mt-8"><thead><tr><th>备注名</th><th>手机号</th><th>注册时间</th><th>操作</th></tr></thead><tbody>';
        clsStudents.forEach(s => {
          html += '<tr><td>' + s.name + '</td><td>' + (s.phone||'-') + '</td>';
          html += '<td class="fs-12">' + (s.registeredAt ? new Date(s.registeredAt).toLocaleDateString('zh-CN') : '-') + '</td>';
          html += '<td><button class="btn btn-outline btn-sm" onclick="App.removeFromClass(\'' + s.id + '\')">移出班级</button></td></tr>';
        });
        html += '</tbody></table>';
      } else {
        html += '<p class="text-sub fs-12 mt-8">暂无学生</p>';
      }
      html += '</div>';
    });
    // v257：AI 平台用量表放班级管理页底部（管理类页面，不新增选项卡）。
    html += this._aiUsageCard();
    return html;
  },

  // v257：AI 平台用量快照。数据来自 2026-12-10 阿里云费用中心 OpenAPI 实查，
  // 以及 Cloudflare 每日 neurons 上限。静态快照，升级时由助手重新查询更新。
  _aiUsageSnapshot: {
    updated: '2026-12-10 11:08',
    account: 'Amyma (1014784710486039)',
    balance: 10.47,
    monthCost: 5.20,
    rows: [
      { model: 'qwen3-tts-flash', use: '≈20,763 字符', cost: 1.66104, free: '1 万字符/90 天', freeNote: '本月无抵扣记录，按量计费' },
      { model: 'qwen3-asr-flash', use: '≈16,098 秒 (4.47 小时)', cost: 3.54156, free: '36,000 秒/90 天', freeNote: '本月无抵扣记录，按量计费' },
    ],
  },

  _aiUsageCard() {
    const d = this._aiUsageSnapshot;
    let h = '<div class="card mt-16">';
    h += '<div class="card-title" style="font-size:16px">💰 AI 平台用量与费用</div>';
    h += '<div class="text-sub fs-12 mt-8">数据更新：' + d.updated + ' · 账号：' + d.account + '</div>';
    h += '<div class="stat-row mt-8 mb-16">';
    h += '<div class="stat-box"><div class="num">¥' + d.balance.toFixed(2) + '</div><div class="label">账户可用余额</div></div>';
    h += '<div class="stat-box"><div class="num">¥' + d.monthCost.toFixed(2) + '</div><div class="label">本月已花</div></div>';
    h += '</div>';
    h += '<table class="data-table"><thead><tr><th>AI 模型 / 用途</th><th>本月用量(流量)</th><th>花费</th><th>免费额度</th><th>剩余说明</th></tr></thead><tbody>';
    d.rows.forEach(r => {
      h += '<tr><td>' + r.model + '</td><td>' + r.use + '</td><td>¥' + r.cost.toFixed(2) + '</td><td>' + r.free + '</td><td class="fs-12">' + r.freeNote + '</td></tr>';
    });
    h += '<tr><td><b>合计</b></td><td>—</td><td><b>¥' + d.monthCost.toFixed(2) + '</b></td><td>—</td><td class="fs-12">余额 ¥' + d.balance.toFixed(2) + ' 可继续用</td></tr>';
    h += '</tbody></table>';
    h += '<div class="text-sub fs-12 mt-8">说明：阿里云按字符/秒计费(非流量字节)；免费额度剩余费用接口不提供，需到百炼控制台查看；Cloudflare 每天 10,000 neurons，北京时间 08:00 重置。</div>';
    h += '</div>';
    return h;
  },

  addClass() {
    this.showModal(
      '<div class="modal-header"><div class="modal-title">创建班级</div><button class="modal-close" onclick="App.closeModal()">&times;</button></div>' +
      '<div class="modal-body">' +
        '<div class="form-group"><label>班级名称</label><input type="text" id="add-class-name" placeholder="如：五年级A班" autofocus></div>' +
      '</div>' +
      '<div class="modal-footer"><button class="btn btn-primary" onclick="App.saveClass()">创建</button><button class="btn btn-outline" onclick="App.closeModal()">取消</button></div>'
    );
  },

  async saveClass() {
    const name = document.getElementById('add-class-name').value.trim();
    if (!name) { alert('请输入班级名称'); return; }
    if (this.state.classes.includes(name)) { alert('该班级已存在'); return; }
    // Created (again) on purpose — a stale "deleted" tombstone for this name
    // would make it disappear on the next cloud merge.
    await Api.untombstoneClass(name);
    this.state.classes.push(name);
    await Api.saveClasses(this.state.classes);
    this.syncToCloud();
    this.closeModal();
    this.renderContent();
  },

  renameClass(oldName) {
    this.showModal(
      '<div class="modal-header"><div class="modal-title">重命名班级</div><button class="modal-close" onclick="App.closeModal()">&times;</button></div>' +
      '<div class="modal-body">' +
        '<div class="form-group"><label>当前名称</label><input type="text" value="' + oldName + '" disabled></div>' +
        '<div class="form-group"><label>新名称</label><input type="text" id="rename-class-name" placeholder="输入新班级名称" value="' + oldName + '" autofocus></div>' +
      '</div>' +
      '<div class="modal-footer"><button class="btn btn-primary" onclick="App.saveRenameClass(\'' + oldName.replace(/'/g,"\\'") + '\')">保存</button><button class="btn btn-outline" onclick="App.closeModal()">取消</button></div>'
    );
  },

  async saveRenameClass(oldName) {
    const newName = document.getElementById('rename-class-name').value.trim();
    if (!newName) { alert('请输入新班级名称'); return; }
    if (oldName === newName) { this.closeModal(); return; }
    if (this.state.classes.includes(newName)) { alert('该名称已存在'); return; }
    await Api.untombstoneClass(newName);
    // Update classes list
    const idx = this.state.classes.indexOf(oldName);
    if (idx >= 0) this.state.classes[idx] = newName;
    // Update all students in this class
    this.state.students.forEach(s => {
      if (s.class === oldName) {
        s.class = newName;
      }
    });
    await Api.saveClasses(this.state.classes);
    await Api.saveStudents(this.state.students);
    this.syncToCloud();
    this.closeModal();
    this.renderContent();
  },

  async deleteClass(cls) {
    const members = this.state.students.filter(s => s.class === cls);
    const count = members.filter(s => s.approved).length;
    if (count > 0) {
      if (!confirm('班级"' + cls + '"下还有' + count + '名学生。删除班级后学生将变为未分配状态。确认删除？')) return;
    } else if (members.length > 0) {
      if (!confirm('班级"' + cls + '"下有' + members.length + '名学生。确认删除该班级？')) return;
    } else {
      if (!confirm('确认删除班级"' + cls + '"？')) return;
    }
    // Second question only when there is somebody to clean up: teachers who
    // just want the testing班级 gone can drop the whole class in one go.
    let alsoDelete = false;
    if (members.length > 0) {
      alsoDelete = confirm('是否同时删除这 ' + members.length + ' 名学生？\n\n【确定】连学生一起从名单删除（他们需重新申请才能进班）\n【取消】只删班级，学生保留为「待分配」');
    }

    if (alsoDelete) {
      // 先一次批量写拦截、确认成功，再删本机名单（顺序见 deletePicked）。
      // 之前是 N 次单个 classRemove 的 fire-and-forget 数组，失败就静默漏人。
      const phones = members.map(s => s.phone).filter(Boolean);
      const wrote = await Api.classRemoveMany(members.map(s => ({ phone: s.phone, name: s.name })));
      const v = (wrote === null) ? null : await Api.verifyGated(phones);
      if (wrote === null || v === null || !v.ok) {
        await this.loadRemovedList();
        this.renderContent();
        this.showToast('⚠️ 后台拦截没写成功，为安全起见这次没有删除学生。再试一次就好', 'warn');
        return;
      }
      // Api.deleteStudent writes a tombstone per phone, so the cloud merge
      // cannot resurrect them on the next poll.
      for (const s of members) {
        this.state.students = await Api.deleteStudent(s);
        delete this.state.parentStudents[s.phone];
      }
      await this.loadRemovedList();
      this.showToast('✅ 已删除班级和 ' + members.length + ' 名学生');
    } else {
      // Unassign students
      this.state.students.forEach(s => {
        if (s.class === cls) {
          s.class = '';
          s.approved = false;
        }
      });
      await Api.saveStudents(this.state.students);
    }

    // 班级彻底消失的完整处方（老师 2026-10-15：「写定了没有了就是没有了，
    // 不要再出现了」）——四步一个都不能少，顺序也不能换：
    //   1) 先把墓碑写进本机（deletedClasses）
    //   2) 本机名录里立刻删掉这个班
    //   3) 把本机名录落盘
    //   4) **等**墓碑和名录一起推上云（await，不能再"挂着不管"）
    // 之前第 4 步是 fire-and-forget 的 syncToCloud()：一旦它失败（老师那会儿
    // 正没信号），云端 blob 里旧班级还在、墓碑却没上去，于是下次任何一台设备
    // 同步都会把「B班 / A班」原样拉回来 —— 这就是"删了又出来"的病根。
    this.state.classes = this.state.classes.filter(c => c !== cls);
    await Api.tombstoneClass(cls);          // 1) 本机墓碑，必须在 push 之前
    await Api.saveClasses(this.state.classes);  // 3) 本机名录落盘
    if (!Api.cloudAvailable()) { this.renderContent(); return; }
    const res = await Api.syncUp(this.state.students, this.state.classes, {
      authoritative: true,
    });
    if (!res.ok) {
      // 墓碑没推上云 —— 必须让老师知道，否则这个班下次还会冒出来
      this.showToast('⚠️ 班级已在本机删除，但没同步上云。请点「🔄 立即同步」重试', 'warn');
    } else {
      this.state.students = res.students;
      this.state.classes = res.classes;
      this.showToast('✅ 班级"' + cls + '"已删除，不会再出现');
    }
    this.renderContent();
  },

  async removeFromClass(sid) {
    if (!confirm('确认将该学生移出班级？移出后该学生需申请并经你同意才能重新加入。')) return;
    const student = this.state.students.find(s => s.id === sid);
    if (!student) return;
    // Server-side gate — without this the student just re-registers on next
    // login and lands back in 待分配. 先拦后台、确认成功再动本机（见 deletePicked）。
    const gated = await Api.classRemove(student.phone, student.name);
    const v = gated ? await Api.verifyGated([student.phone]) : null;
    if (!gated || v === null || !v.ok) {
      await this.loadRemovedList();
      this.renderContent();
      this.showToast('⚠️ 后台拦截没写成功，为安全起见这次没有移出。再试一次就好', 'warn');
      return;
    }
    student.class = '';
    student.approved = false;
    await Api.saveStudent(student);
    this.syncToCloud();
    await this.loadRemovedList();
    this.renderContent();
  },

  // ===== Student/Parent: Today's Homework =====
  renderToday() {
    // Students always see TODAY's real homework (weekday-based).
    // Teachers can freely switch days for preview (default: today).
    let todayIdx = this.state.currentDay;
    if (todayIdx === undefined || todayIdx === null) {
      todayIdx = this.getTodayWeekdayIdx();
    }
    if (!this.isTeacher()) {
      // Reset to real today on every render so the student never gets stuck
      // on an old day (e.g. app left open overnight)
      todayIdx = this.getTodayWeekdayIdx();
      this.state.currentDay = todayIdx;
    }
    // Students get the one-question-per-screen stage. The teacher keeps the
    // scrolling list — they preview whole days, not answer them.
    if (!this.isTeacher()) return this.renderStage(todayIdx);

    const day = HOMEWORK_DATA[todayIdx];
    const dateLabel = this.getDayDateLabel(todayIdx, 0);
    let html = '<h2 style="color:var(--primary-dark);margin-bottom:8px">📝 今日作业 · 第 ' + (this._weekIdx() + 1) + ' 周</h2>';
    html += '<div class="card mb-16" style="background:var(--primary-light);border:none">';
    html += '<div class="flex-between"><span>📅 ' + day.day_cn + ' · ' + dateLabel + (this.isDayToday(todayIdx, 0) ? '（今天）' : '') + '</span><span class="badge badge-primary">' + day.total_duration + '分钟</span></div>';
    html += '<div class="fs-12 text-sub mt-8">' + day.theme_cn + '</div>';
    html += '</div>';

    // Audio enable banner for non-teacher
    if (!this.isTeacher() && !this.state.audioEnabled) {
      html += '<div class="audio-enable-banner">';
      html += '<div class="ae-icon">🔊</div>';
      html += '<div class="ae-title">点击开启语音朗读</div>';
      html += '<div class="ae-desc">开启后，每道题会自动用纯正美音朗读英语</div>';
      html += '<button class="ae-btn" onclick="App.enableAudio()">🔊 开启语音</button>';
      html += '</div>';
    }

    // Day selector - only for teacher, non-teacher sees just today
    if (this.isTeacher()) {
      html += '<div class="day-grid mb-16">';
      HOMEWORK_DATA.forEach((d, i) => {
        const isToday = i === todayIdx;
        html += '<div class="day-card" style="' + (isToday?'border-color:var(--primary)':'') + '" onclick="App.switchTodayDay(' + i + ')">';
        html += '<div class="day-name">' + d.day_cn + '</div>';
        html += '<div class="day-type" style="font-size:max(calc(11px*var(--fs-sm)),var(--fs-sm-min))">' + this.getDayDateLabel(i, 0) + (this.isDayToday(i, 0) ? ' · 今天' : '') + '</div>';
        html += '<div class="day-type">' + d.modules.map(m=>m.name_cn).join('·') + '</div>';
        html += '</div>';
      });
      html += '</div>';
    }

    // Modules for today
    day.modules.forEach((m, mi) => {
      html += '<div class="module-card">';
      html += '<div class="module-header"><span class="m-name">' + this.getModuleIcon(m.type) + ' ' + m.name_cn + '</span><span class="m-duration">' + m.duration + '分钟</span></div>';
      html += '<div class="module-body" id="mod-body-' + mi + '">' + this.renderModuleInteractive(m, mi, todayIdx) + '</div>';
      html += '</div>';
    });
    return html;
  },

  switchTodayDay(idx) {
    this.state.currentDay = idx;
    this.renderContent();
  },

  renderModuleInteractive(m, mi, dayIdx) {
    if (m.type === 'speaking') {
      return this.renderSpeakingStudent(m, mi, dayIdx);
    } else if (m.type === 'vocabulary_game') {
      return this.renderVocabGame(m, mi, dayIdx);
    } else if (m.type === 'writing_template') {
      return this.renderWritingTemplate(m, mi, dayIdx);
    } else if (m.type === 'writing_drill') {
      return this.renderWritingRead(m, mi, dayIdx);
    } else if (m.questions) {
      return this.renderQuestionsStudent(m, mi, dayIdx);
    }
    return '<p class="text-sub">暂无内容</p>';
  },

  // Speaking - student interactive
  renderSpeakingStudent(m, mi, dayIdx) {
    let html = '<div id="speaking-area-' + mi + '">';
    // Audio enable check
    if (!this.state.audioEnabled) {
      html += '<div class="audio-enable-banner">';
      html += '<div class="ae-icon">🔊</div>';
      html += '<div class="ae-title">点击开启语音朗读</div>';
      html += '<div class="ae-desc">开启后，每道题会自动用纯正美音朗读英语</div>';
      html += '<button class="ae-btn" onclick="App.enableAudio()">🔊 开启语音</button>';
      html += '</div>';
      html += '</div>';
      return html;
    }
    html += '<div id="sp-content-' + mi + '">' + this.renderSpeakingQuestion(m, mi, 0, dayIdx) + '</div>';
    html += '</div>';
    return html;
  },

  // Shuffle array in place (for randomizing answer order)
  _shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  },

  // Get shuffled options for a speaking question, with mapping to original answer index
  //
  // v137：中文意思（q.options_cn）必须跟着一起打乱。它和 options 是一一对应的，
  // 只打乱英文、中文还按原顺序排，答错时给出的"你选的那句意思是……"就会指错
  // 句子 —— 比不给提示更糟。cn 用同一份 shuffledIndices 映射，错位不可能发生。
  _getShuffledSpeakingOptions(q) {
    var origOptions = q.options;
    var origAnswer = q.answer;
    var origCn = q.options_cn || null;
    var indices = origOptions.map(function(_, i) { return i; });
    var shuffledIndices = this._shuffle(indices);
    var shuffledOptions = shuffledIndices.map(function(i) { return origOptions[i]; });
    var newAnswerIdx = shuffledIndices.indexOf(origAnswer);
    var shuffledCn = (origCn && origCn.length === origOptions.length)
      ? shuffledIndices.map(function(i) { return origCn[i]; })
      : null;
    return { options: shuffledOptions, answer: newAnswerIdx, cn: shuffledCn };
  },

  renderSpeakingQuestion(m, mi, qi, dayIdx) {
    const q = m.questions[qi];
    // Shuffle options for this question
    var shuffled = this._getShuffledSpeakingOptions(q);
    // Store shuffled data for this question instance
    if (!this._speakingShuffle) this._speakingShuffle = {};
    this._speakingShuffle[mi + '-' + qi] = shuffled;

    // v211：徽标和「第N题」原来各占一行，头部就吃掉一截屏幕 —— 并成一行，
    // 题干和 ABCD 才有机会一屏放下。卡片加 id，录音时要把它切成录音模式。
    let html = '<div class="speaking-card" id="sp-card-' + mi + '">';
    html += '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px">'
         + '<div class="auto-read-badge" style="margin-bottom:0"><svg class="icon icon-sm speaking-anim"><use href="#i-sound"/></svg> 正在朗读…</div>'
         + '<div class="fs-12 text-sub">第' + (qi+1) + '题 / 共' + m.questions.length + '题</div></div>';
    html += '<div class="vocab-progress" style="margin-bottom:4px"><div class="fill" style="width:' + (qi/m.questions.length*100) + '%"></div></div>';
    // v224（家长 2026-11-25）：句子下面那条「本句短语」小卡片撤掉了 ——
    // 不用点就把中文摆在眼前，既占地方，孩子也不用自己想了。改回和别的
    // 题一样：题干、四个选项只画短语横线，孩子自己点一下才出读音和中文。
    html += '<div class="speak-sentence">' + this._wordSpans(q.sentence) + '</div>';
    html += '<div class="speak-sentence-cn">' + q.sentence_cn + '</div>';
    html += '<button class="speak-btn play" onclick="App.playSentence(' + mi + ',' + qi + ',\'' + dayIdx + '\')"><svg class="icon icon-sm"><use href="#i-sound"/></svg> 重新听</button>';
    // Options disabled until reading finishes
    html += '<div class="speak-options" id="sp-opts-' + mi + '" style="opacity:0.4;pointer-events:none">';
    shuffled.options.forEach((o, oi) => {
      html += '<div class="speak-option" onclick="App.selectSpeakAnswer(' + mi + ',' + qi + ',' + oi + ',' + dayIdx + ')">'
        + String.fromCharCode(65+oi) + '. ' + this._wordSpans(o, true) + '</div>';
      // v224：选项下面不再另起一行把短语中文摊开。选项里的短语横线本身
      // 可以点（见 _initWordLookup 对 .lk-phrase 的命中），点其余文字才选答案。
    });
    html += '</div>';
    html += '<div class="listen-wait" id="sp-wait-' + mi + '" style="text-align:center;padding:8px;color:var(--text-sub);font-size:max(calc(12px*var(--fs-sm)),var(--fs-sm-min))">⏳ 请先听完整朗读，再选择答案</div>';
    html += '<div class="speak-tip" id="sp-tip-' + mi + '"></div>';
    html += '<div id="sp-read-' + mi + '"></div>';
    html += '</div>';
    // v228：落帧后再出声 + 4 秒绝对兜底解锁（和词汇看图听音同一套保护）
    // 'cf' = 这一屏的示范读音要 Cloudflare 的母语音色（见 _stepTtsPrefer）
    this._safeAutoSpeak(q.sentence, function() {
      var optsEl = document.getElementById('sp-opts-' + mi);
      var waitEl = document.getElementById('sp-wait-' + mi);
      if (optsEl) { optsEl.style.opacity = '1'; optsEl.style.pointerEvents = 'auto'; }
      if (waitEl) { waitEl.style.display = 'none'; }
    }, 'cf');
    return html;
  },

  playSentence(mi, qi, dayIdx) {
    const m = HOMEWORK_DATA[dayIdx].modules[mi];
    const q = m.questions[qi];
    // Disable options while replaying
    var optsEl = document.getElementById('sp-opts-' + mi);
    var waitEl = document.getElementById('sp-wait-' + mi);
    if (optsEl) { optsEl.style.opacity = '0.4'; optsEl.style.pointerEvents = 'none'; }
    if (waitEl) { waitEl.style.display = 'block'; waitEl.textContent = '⏳ 请先听完整朗读，再选择答案'; }
    this.speak(q.sentence, { prefer: 'cf', onDone: function() {
      if (optsEl) { optsEl.style.opacity = '1'; optsEl.style.pointerEvents = 'auto'; }
      if (waitEl) { waitEl.style.display = 'none'; }
    }});
  },

  selectSpeakAnswer(mi, qi, oi, dayIdx) {
    const m = HOMEWORK_DATA[dayIdx].modules[mi];
    const q = m.questions[qi];
    // Use shuffled answer index
    var shuffled = this._speakingShuffle && this._speakingShuffle[mi + '-' + qi];
    var correctAnswer = shuffled ? shuffled.answer : q.answer;
    var options = shuffled ? shuffled.options : q.options;
    const isCorrect = oi === correctAnswer;
    const selectedText = options[oi];

    const opts = document.querySelectorAll('#sp-opts-' + mi + ' .speak-option');
    const waitEl = document.getElementById('sp-wait-' + mi);
    const tip = document.getElementById('sp-tip-' + mi);

    if (!isCorrect) {
      // 选错不点答案（v104）：划掉他选的那一句、把中文提示挂出来，正确项
      // 一律不亮绿 —— 让他自己听着、看着把对的那句找出来。
      const tryKey = 'sp-' + mi + '-' + qi;
      const attempt = this._wrongTryBump(tryKey);
      this._playWrongSound();
      // 先记下"这一次之前已经划掉过哪几句"，提示里要跳过它们。
      const dead = [];
      opts.forEach((el, i) => { if (el.classList.contains('wrong')) dead.push(i); });
      opts.forEach((el, i) => {
        el.classList.remove('correct');
        if (i === oi || el.classList.contains('wrong')) {
          el.classList.add('wrong');
          el.style.pointerEvents = 'none';
        } else {
          el.style.pointerEvents = 'auto';
        }
      });
      if (dead.indexOf(oi) < 0) dead.push(oi);
      if (tip) {
        // 中文意思优先用打乱后的那一份（和 screen 上的顺序一致）；万一没有
        // 打乱记录（直接调用 / 老缓存），退回原始顺序 —— 只有长度对得上才用，
        // 对不上就当作没有，绝不让订单错位。
        const cns = (shuffled && shuffled.cn) ? shuffled.cn
          : ((q.options_cn && q.options_cn.length === options.length) ? q.options_cn : null);
        this._showWrongHint(tip, this._speakWrongHintHtml({
          attempt: attempt,
          q: q,
          opts: options,
          cns: cns,
          answer: correctAnswer,
          picked: oi,
          dead: dead,
        }));
      }
      // 把选错的这句读出来给他听 —— 靠耳朵就能发现差在哪。提示词挂着不动，
      // 不用等读完就能改选。
      this.speak(selectedText, { prefer: 'cf' });
      return;
    }

    // 选对（第一次就中，或选错后重新点中）：先当场给回馈，再朗读答句，
    // 然后进入"问句 + 答句"整句跟读。
    //
    // 「当场」是重点。这几样原来是挂在 speak() 的 onDone 里的 —— 孩子点完
    // 选项得先把整句答句听完（音频还没取回来时更久）才听得到提示音、才看
    // 得到绿框，等于点下去那一下什么反应都没有。现在提示音、绿框、文字在
    // 手指落下的一瞬间就出来，朗读接在它后面。
    this._stopCurrentAudio();
    this._showSpeakingIndicator(false);
    this._playCorrectSound();
    this._recordAnswer(dayIdx, mi, qi, selectedText, true);
    this._wrongTryClear('sp-' + mi + '-' + qi);
    this._clearWrongHint(tip);
    opts.forEach((el, i) => {
      el.classList.remove('wrong', 'selected');
      el.style.pointerEvents = 'none';
      if (i === correctAnswer) el.classList.add('correct');
    });
    if (waitEl) {
      waitEl.style.display = 'block';
      waitEl.style.color = 'var(--success)';
      waitEl.textContent = '✅ 选对了！正在朗读答句…';
    }

    var self2 = this;
    this.speak(selectedText, { prefer: 'cf', onDone: function() {
      if (waitEl) waitEl.style.display = 'none';
      if (tip && q.pronunciation_tips) {
        tip.classList.add('show');
        tip.innerHTML = '🗣️ <strong>发音提示：</strong>' + q.pronunciation_tips;
      }
      // Show read-along section for the full Q + A sentence
      self2.startReadAlong(mi, qi, dayIdx);
    }});
  },

  // AI 口语练习答错后的中文提示（v137）。
  //
  // 家长 2026-10-17：「选错了答案，它会提示，但是提示得太傻了。他告诉不是 A
  // 就是 B、就是 C，从逻辑上告诉大家是错的，但是他没有告诉学生题是什么意思。
  // 比如说问句是什么意思、找的答句是什么意思，像老师一步一步启发学生那样
  // 的中文给提示出来。」
  //
  // 以前这里走的是 _wrongHintHtml 的通用三档：第 1 次"不是这个，再想想"、
  // 第 2 次报"正确答案有几个词、在 A、C、D 里挑"、第 3 次点名。对选择题也许
  // 够用，对口语题完全没用 —— 口语题的四个选项**全是英文**，孩子手里没有
  // 任何中文坐标，你跟他讲"不是 B 就是 C"，他能做的只有瞎猜字母。
  //
  // 所以这里换成老师的三步走（用的是每道题配好的 q.answer_cn_hint /
  // q.options_cn，见 data.js 的 SPEAK_HINTS）：
  //   ① 问句到底在问什么 → 答句必须说出哪一类东西（意思层面，不提字母）
  //      再把他刚点的那句翻成中文，当面告诉他"这句答的不是这个问题"
  //   ② 把还没划掉的几句全翻成中文，让他一句一句对回英文去找
  //   ③ 才点名，并给出中文意思 + 题库里的解析
  // 全程不提前点亮正确项，最后一下仍然要他自己点。
  _speakWrongHintHtml(o) {
    o = o || {};
    const q = o.q || {};
    const attempt = o.attempt || 1;
    const opts = o.opts || [];
    const cns = (o.cns && o.cns.length === opts.length) ? o.cns : null;
    const picked = (o.picked == null) ? null : o.picked;
    const dead = o.dead || (picked == null ? [] : [picked]);
    const qCn = String(q.sentence_cn || '');
    const want = String(q.answer_cn_hint || '').trim();
    const correctIdx = (o.answer == null) ? -1 : o.answer;
    const correctEn = (correctIdx >= 0 && opts[correctIdx] != null) ? String(opts[correctIdx]) : '';
    const correctCn = (cns && correctIdx >= 0 && cns[correctIdx]) ? String(cns[correctIdx]) : '';

    // 没有中文数据（题库更新了但提示没跟上）→ 退回通用提示，绝不瞎编意思。
    if (!cns) {
      return this._wrongHintHtml({
        attempt: attempt,
        opts: opts,
        answer: o.answer,
        correctText: correctEn,
        picked: picked,
        clue1: want || '先把问句的意思弄明白：它问的是「' + qCn + '」。',
        clue3: q.explanation_cn,
        retryTip: '先听完问句，再一句一句把选项翻成中文，看哪一句在回答这个问题。',
      });
    }

    // ① 第一次错：说清问什么、你选的那句什么意思、为什么对不上
    if (attempt <= 1) {
      let t = '🤔 这句回答不了这个问题。<br>';
      if (qCn) t += '📖 问句的意思是：「' + qCn + '」<br>';
      if (want) t += '💡 ' + want + '<br>';
      const pickEn = (picked != null && opts[picked] != null) ? String(opts[picked]) : '';
      const pickCn = (picked != null && cns[picked]) ? String(cns[picked]) : '';
      if (pickCn) {
        t += '🔤 你选的这句';
        if (pickEn) t += ' “' + this._escHtml(pickEn) + '”';
        t += ' 意思是：' + this._escHtml(pickCn) + '<br>'
          + '<span class="fs-12">　→ 它答的不是这个问题，所以对不上。</span><br>';
      }
      t += '<span class="fs-12">🎧 再听一遍问句，然后把每一句都在心里翻成中文再选。</span>';
      return t;
    }

    // ② 第二次错：把还没划掉的几句全翻成中文，让他自己对回英文 ——
    //    这一步才是"读懂意思再选"，而不是按字母排除。
    if (attempt === 2) {
      const rest = [];
      cns.forEach(function (cn, i) {
        if (dead.indexOf(i) >= 0) return;
        if (!cn) return;
        rest.push(this._escHtml(String(cn)));
      }, this);
      let t = '🔎 换个办法：一句一句翻成中文，再对一次。<br>';
      if (qCn) t += '📖 问句问的是：「' + qCn + '」<br>';
      if (rest.length) {
        t += '<span class="fs-12">上面还没划掉的句子，意思分别是：</span><br>'
          + rest.map(function (x) { return '· ' + x; }).join('<br>') + '<br>';
      }
      // 问句中文本身可能已经带问号，拼进去时先去掉，免得出现「……？」？」
      const qShort = qCn.replace(/[。．.！!？?\s]+$/, '');
      t += '❓ 上面哪一句在回答「' + (qShort || '这个问题') + '」？找到它，点它。';
      return t;
    }

    // ③ 第三次起：点名 + 中文意思 + 解析，但最后一下仍由孩子自己点
    let t = '👉 就差一点啦。答案是 ';
    const letter = correctIdx >= 0 ? String.fromCharCode(65 + correctIdx) : '';
    if (letter) t += letter + '：';
    if (correctEn) t += '“' + this._escHtml(correctEn) + '”';
    if (correctCn) t += '<br>　意思是：' + this._escHtml(correctCn);
    if (q.explanation_cn) t += '<br>📖 ' + q.explanation_cn;
    t += '<br><span class="fs-12">点它一下，我们就往下走。</span>';
    return t;
  },

  // 口语跟读：问句 + 答句整句连读。点一下开始、读完再点一下停止打分，
  // 读到的词实时变绿打勾；≥60 分才能进下一题。
  startReadAlong(mi, qi, dayIdx) {
    const parts = this._speakingReadParts(mi, qi, dayIdx);
    const sentence = parts ? (parts.a ? (parts.q + ' ' + parts.a) : parts.q) : '';
    const readArea = document.getElementById('sp-read-' + mi);
    if (!readArea || !sentence) return;
    // v156：问句一行、答句一行，标点一个不少（家长 2026-10-27）。
    // 以前问句答句拼成一行还没有标点，孩子分不清哪句是问、哪句是答。
    // 词盒顺序仍然是"问句的词在前、答句的词在后"，和打分用的整句
    // 完全同序，逐词高亮 / 判分 / 纠错都不受两行显示的影响。
    const sentHtml = (parts && parts.a)
      ? this._readSentenceHtml(parts.q)
        + '<div class="rd-aline">' + this._readSentenceHtml(parts.a) + '</div>'
      : this._readSentenceHtml(sentence);
    const gid = this._gid('sp', mi, qi);
    this._gateReset(gid);   // v184：重进这道口语题 = 重新先听（详见 _gateReset 注释）
    readArea.innerHTML = '<div class="speak-record show" style="text-align:center">'
      + '<p class="fs-12 text-sub">请把问句和答句连起来读：</p>'
      // v224：上方那条「问句和答句里的短语」提示条撤掉了 —— 中文不用点
      // 就摆在那儿，孩子读之前不用自己想。跟读判分的词盒一个都不动，
      // 短语仍画着横线，点一下才有读音和中文。
      + '<div class="rd-sentence" id="rd-sent-' + mi + '-' + qi + '">' + sentHtml + '</div>'
      + '<div class="rd-live-hint" id="rd-live-' + mi + '-' + qi + '"></div>'
      + '<div class="gate-bar">' + this._gateListenHtml(gid, sentence, '🔊 先听一遍示范', 'cf') + '</div>'
      + '<div id="sp-status-' + mi + '-' + qi + '" style="min-height:18px;margin:6px 0;color:var(--text-sub);font-size:max(calc(14px*var(--fs)),var(--fs-min))"></div>'
      + '<button id="sphr-' + mi + '-' + qi + '" class="speak-btn gate-locked" data-gate="' + gid + '" '
      + 'data-read-label="🎤 点我读" data-lock-label="先听一遍，再读" '
      + 'style="background:var(--primary);margin-top:6px;font-size:max(calc(16px*var(--fs)),var(--fs-min));padding:12px 22px;'
      + 'user-select:none;-webkit-user-select:none;touch-action:none;border-radius:22px;min-width:170px">'
      + '先听一遍，再读</button>'
      + '<p class="fs-12 text-sub" style="margin-top:8px">先听完上面的示范，再点「点我读」；读到的词会变绿打勾，读完了再点一下就打分。读错的词要读对了才能进下一题。</p>'
      + '<p class="fs-12 text-sub" style="margin-top:2px">不认识的词，点一下就有读音和中文意思。</p>'
      + '<div id="sp-clip-' + mi + '" class="mt-8"></div>'
      + '</div>';
    const btn = document.getElementById('sphr-' + mi + '-' + qi);
    if (!btn) return;
    const self = this;
    // 点一下：正在录音 → 结束打分；没在录 → 开始新一轮。
    // touchstart 上 preventDefault，避免手机补发一次 mousedown 算成两下。
    const onTap = function(e) {
      e.preventDefault();
      if (self._spReadActive) self._spReadEnd(mi, qi, dayIdx);
      else self._spReadStart(mi, qi, dayIdx);
    };
    btn.addEventListener('touchstart', onTap, { passive: false });
    btn.addEventListener('mousedown', onTap);
    btn.addEventListener('contextmenu', function(e) { e.preventDefault(); });
    // v143：刷新后把上次读错的词还原回去（台账里的错词只增不减）。
    this.restoreReadMarks(mi, qi, dayIdx, 'sp-status-' + mi + '-' + qi);
    // v211：跟读面板刚出现在卡片底部，直接把它滚进屏幕 —— 孩子答对题
    // 不用再往下滑找「点我读」。
    if (readArea.scrollIntoView) readArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  },

  // 问句 + 正确答句拼成整句。跟读面板和"听示范"都用这一句，
  // 所以孩子听到的、读的、打分对的都是同一段完整对话。
  _speakingReadSentence(mi, qi, dayIdx) {
    const p = this._speakingReadParts(mi, qi, dayIdx);
    if (!p) return '';
    return p.a ? (p.q + ' ' + p.a) : p.q;
  },

  // v156：把问句、答句拆开返回。跟读面板要「问句一行、答句一行」
  // （家长 2026-10-27），但打分、听示范仍然用拼好的整句 —— 两边共用
  // 这一个来源，显示和判分永远不会对不上。
  _speakingReadParts(mi, qi, dayIdx) {
    const m = HOMEWORK_DATA[dayIdx] && HOMEWORK_DATA[dayIdx].modules[mi];
    const q = m && m.questions[qi];
    if (!q) return null;
    const shuffled = this._speakingShuffle && this._speakingShuffle[mi + '-' + qi];
    const options = shuffled ? shuffled.options : q.options;
    const correctAnswer = shuffled ? shuffled.answer : q.answer;
    const ans = (options && options[correctAnswer] != null) ? String(options[correctAnswer]).trim() : '';
    const s = String(q.sentence || '').trim().replace(/[?？]\s*$/, '?');
    return { q: s, a: ans };
  },

  _spReadStart(mi, qi, dayIdx) {
    // v208：新的一遍重新判一次「是不是刚连点过」，别把上一次的标记带进来。
    this._holdAttemptBad = !!(this._dupGestureAt && Date.now() - this._dupGestureAt < 600);
    if (this._spReadActive) return;
    // 门禁双保险：全局捕获已经拦过一次，这里是兜底，保证"没听不会开录"。
    const gid = this._gid('sp', mi, qi);
    if (!this._gateOpen(gid)) { this._gateNudge(gid); return; }
    // 正在单独纠错某个词时不让整句录音插进来（两路录音会打架）。
    if (this._wordRepair && this._wordRepair.rec) return;
    // 主动放弃纠错模式，重新整句朗读。
    if (this._wordRepair) { clearTimeout(this._wordRepair.capTimer); this._wordRepair = null; }
    const m = HOMEWORK_DATA[dayIdx].modules[mi];
    const sentence = this._speakingReadSentence(mi, qi, dayIdx);
    if (!sentence) return;
    this._spReadActive = { mi: mi, qi: qi, dayIdx: dayIdx, sentence: sentence,
                           q: m.questions[qi], startedAt: Date.now() };
    Recorder.warmUp(); Api.warmup();
    this._startClipCapture();
    // 同一道题重读算下一轮，老师的记录里能看到第几轮读的。
    this._spRounds = this._spRounds || {};
    const rkey = dayIdx + '-' + mi + '-' + qi;
    this._spRounds[rkey] = (this._spRounds[rkey] || 0) + 1;
    this._spRound = this._spRounds[rkey];
    // 新一轮朗读：清掉上一轮的绿/红，把光标放回句首。
    this._clearReadMarks(mi, qi);
    const panel = document.getElementById('rd-sent-' + mi + '-' + qi);
    if (panel) { const first = panel.querySelector('.rd-w'); if (first) first.classList.add('rd-cur'); }
    const hint = document.getElementById('rd-live-' + mi + '-' + qi);
    if (hint) hint.textContent = '';
    this._liveStart(mi, qi, sentence);
    // v156：录音一开始就把问句答句钉在屏幕顶上，孩子边看边读。
    this._setSentenceSticky(mi, qi, true);
    // v211：录音模式 —— 卡片上的选项、徽标全部暂时隐藏，整屏只剩
    // 「句子 + 录音按钮」，读的时候句子不会跑出视线。
    var spCard = document.getElementById('sp-card-' + mi);
    if (spCard) spCard.classList.add('is-recording');
    // 20 秒兜底：问句 + 答句比单句长，防止忘了点停止麦克风一直开着。
    this._spReadTimer = setTimeout(() => this._spReadEnd(mi, qi, dayIdx), 20000);
    this._spReadUI(mi, qi, dayIdx, 'recording');
    this._recDockShow(() => this._spReadEnd(mi, qi, dayIdx), null, null, sentence);
  },

  // 第二次点击（或 20 秒兜底）就到这里：停识别、停录音，出分。
  // A 路手机自带识别优先（能逐词实时高亮），拿不到再走 B 路 whisper。
  _spReadEnd(mi, qi, dayIdx) {
    this._recDockHide();
    const ctx = this._spReadActive;
    clearTimeout(this._spReadTimer);
    if (!ctx || ctx._ended) return;
    ctx._ended = true;
    // v208：250ms 太短了 —— 双击间隔 300~500ms 就能绕过，一段空录音被
    // 当成「读过了」，直接亮出正确答案和 100 分。整句朗读至少要 900ms。
    if (Date.now() - ctx.startedAt < this.MIN_READ_MS) {
      this._holdAttemptBad = true;
      this._spClipMeta = { bad: true };
      this._spReadActive = null;
      this._liveStop();
      this._clearReadMarks(mi, qi);
      this._setSentenceSticky(mi, qi, false);
      this._exitRecordingMode(mi);
      this._spReadUI(mi, qi, dayIdx, 'mistap');
      return;
    }
    this._spReadActive = null;
    this._spReadUI(mi, qi, dayIdx, 'scoring');

    const self = this;
    // v131：松手 → 出分，算作"一次朗读"。清空重试预算并开一个性能样本。
    Api.asrResetBudget();
    Api.perfBegin('sentence');
    const perfT0 = (typeof performance !== 'undefined' && performance.now)
      ? performance.now() : Date.now();
    const liveP = this._liveStop();
    const clipP = this._finishClipCapture();
    // v153：出分总看门狗。家长实测（华为 nova 14 自带浏览器）：卡在
    // 「正在出分…」永远不动。不管 Promise.all 挂在哪一步，到点强制
    // 按"确实读了"结算，孩子永远能进下一题。晚到的正常结果被 settled 挡住，
    // 不会二刷界面。
    // v179：25 秒 → 9 秒。家长 2026-11-02 报 nova 13 Pro 上"一直显示正在出分"：
    // 孩子不可能对着一个转圈等半分钟，25 秒在体感上就等于"卡死了"。识别预算
    // 本身只有 5 秒，9 秒足够兜住晚到的正常结果。
    // 另外给 settle 套了 try/catch：结算代码本身抛错（渲染/本地存储）以前会
    // 把界面永久留在「正在出分」，现在出错也把按钮放回可读状态。
    let settled = false;
    let watchdog = null;
    const settle = function (spoken, source, verdict, voiceOk) {
      if (settled) return;
      settled = true;
      clearTimeout(watchdog);
      try {
        self._spShowResult(mi, qi, dayIdx, ctx, spoken, source, verdict,
                           voiceOk && !self._holdAttemptBad);
      } catch (e) {
        console.warn('Speaking settle failed:', e);
        try { self._spReadUI(mi, qi, dayIdx, 'noaudio'); } catch (e2) {}
      }
    };
    watchdog = setTimeout(function () {
      if (settled) return;
      console.warn('Speaking scoring watchdog (9s) fired — force settle');
      settle(null, null, null, true);
    }, 9000);
    Promise.all([liveP, clipP]).then(async function(res) {
      // 两路择优（v98）：A 路（手机自带识别）判过就立即出分，判不过才等
      // B 路（云端）复核 —— 见 _bestTranscript 的注释。
      const best = await self._bestTranscript(ctx.sentence, res[0], res[1], self._spClipSamples);
      // v143：兜底放行必须"真的像读了一整句"—— 门槛按词数算，哼一声过不了。
      const vMin = self._minVoiceSec(ctx.sentence);
      settle(best ? best.spoken : null,
        best ? best.source : null,
        best ? best.verdict : null,
        !best && self._lastClipVoiceOk(vMin));
      // v131：收口 —— 只记"耗时/趟数/结果档位"，不记文本内容。
      Api.perfEnd({ kind: (!best && !self._lastClipVoiceOk(vMin)) ? 'fail'
        : (!best ? 'voice' : (best.verdict && best.verdict.passed ? 'pass' : 'low')) });
    }).catch(function(e) {
      console.warn('Speaking read capture failed:', e);
      settle(null, null, null, self._lastClipVoiceOk(self._minVoiceSec(ctx.sentence)));
      Api.perfEnd({ kind: 'fail' });
    });
  },

  // ===== v179：核对不上时的放行规则 =====
  // 家长 2026-11-02（华为 nova 13 Pro 自带浏览器）：「提交读音后一直显示
  // 正在出分，刷新、退回去重做都一样」。识别链路现在处处有时限了，但万一
  // 这台机器的录音/识别就是不通，孩子会一遍遍重读、永远过不去 —— 那是比
  // 卡住更糟的死循环。规则：同一道题连续 3 次"核对不上"，这一遍按通过算，
  // 录音照样上传留档，老师事后能听。宁可老师听一遍，也不让孩子做不完作业。
  STALL_PASS_TRIES: 3,
  _stallBump(key) {
    if (this._holdAttemptBad) return 0;   // v208：连点刷不出「三次放行」
    this._stalls = this._stalls || {};
    this._stalls[key] = (this._stalls[key] || 0) + 1;
    return this._stalls[key];
  },
  _stallClear(key) { if (this._stalls) delete this._stalls[key]; },

  // 出分：逐词上色（绿勾/红波浪线），≥60 过、<60 锁下一题必须重读。
  _spShowResult(mi, qi, dayIdx, ctx, spoken, source, verdict, voiceOk) {
    const sentence = ctx.sentence;
    const stallKey = 'sp-' + dayIdx + '-' + mi + '-' + qi;
    // 出分了，句子不再需要吸顶（结果面板会接住孩子的视线）。
    this._setSentenceSticky(mi, qi, false);
    // v211：同时退出录音模式，选项等内容回到卡片上。
    this._exitRecordingMode(mi);
    if (!spoken) {
      // v139：识别端没回话，但录音里确实有人声 → 这道题算做完。
      // 家长 2026-10-17：「明明说得很清楚，他就说没听清，孩子要重复四五遍」——
      // 这一条就是那个"四五遍"的口子，现在堵上。
      if (voiceOk) {
        this._stallClear(stallKey);
        this._clearReadMarks(mi, qi);
        this._playCorrectSound();
        this._spReadUI(mi, qi, dayIdx, 'passed', null);
        this._persistSpeakingClip(mi, qi, dayIdx, ctx.q, null, {
          spoken: '', source: 'voice', lenient: true,
        });
        return;
      }
      // 真的没录到声音：只提示这一件事，让孩子再来一次。
      this._clearReadMarks(mi, qi);
      // v179：连续 3 次核对不上 → 放行（录音留档，老师能听）。
      if (this._stallBump(stallKey) >= this.STALL_PASS_TRIES) {
        this._stallClear(stallKey);
        // v244：连续 3 次没出分，按老规矩放行，同时留下设备/题目依据。
        this._issue('read_stuck', '连续 ' + this.STALL_PASS_TRIES + ' 次没识别出内容，已自动放行',
          { moduleIdx: mi, qIdx: qi, question: ctx && ctx.sentence });
        this._spReadUI(mi, qi, dayIdx, 'passed', null);
        this._persistSpeakingClip(mi, qi, dayIdx, ctx.q, null, {
          spoken: '', source: 'voice', lenient: true, stall: true,
        });
        return;
      }
      this._spReadUI(mi, qi, dayIdx, 'noaudio');
      return;
    }
    this._stallClear(stallKey);
    // 判定和上色同源：都用同一个对齐结果，红词不会再因为显示格子对不上而错算。
    const v = verdict || this._readVerdict(sentence, spoken);
    this._markReadProgress(mi, qi, sentence, spoken, false, v.align);
    const score = v.score;
    const badWords = v.badWords;
    // 通过 = 分数够 60 且没有读错的词。红色波浪线的词要原处重读对了
    // 才能进下一题（见 _startWordRepair）。
    const passed = v.passed;
    // v143：判分结果落台账。刷新页面不会再把这一遍的错词抹掉。
    this.readLedgerSave(mi, qi, dayIdx, {
      pass: passed, score: score,
      bad: badWords.map(function (x) { return x.expected; }),
    });
    if (passed) {
      this._playCorrectSound();
      this._spReadUI(mi, qi, dayIdx, 'passed', score);
    } else if (badWords.length) {
      // 有读错的词：逐个原处重读纠正，全对了才解锁下一题。
      this._playWrongSound();
      this._spReadUI(mi, qi, dayIdx, 'repair', score, { badCount: badWords.length });
      const self = this;
      this._startWordRepair(mi, qi, sentence, 'sp-status-' + mi + '-' + qi, function() {
        self._playCorrectSound();
        self._spReadUI(mi, qi, dayIdx, 'passed', score);
      }, function() {
        self._spReplay(mi, qi, dayIdx);
      });
    } else {
      this._playWrongSound();
      this._spReadUI(mi, qi, dayIdx, 'failed', score, { badWords: badWords });
    }
    this._persistSpeakingClip(mi, qi, dayIdx, ctx.q, score, {
      spoken: spoken, source: source,
      okCount: v.align.ok,
      wordTotal: v.align.total,
      wrongWords: badWords.map(x => ({ expected: x.expected, heard: x.heard })),
      missedWords: v.align.missing.map(x => x.target),
    });
  },

  // v179：出分卡死的最后一道保险。
  //
  // 家长 2026-11-02：华为 nova 13 Pro 自带浏览器，做到 20 多题后提交读音，
  // 一直显示「正在出分」；刷新、退回上一题再回来，还是同一个样子。
  // 上面几条路径现在都有自己的 9 秒看门狗，但看门狗本身也是 setTimeout ——
  // 只要有一条意料之外的路径没走到 settle（页面刚被切回前台、结算时抛错、
  // 按钮被别的代码重画过），孩子手上就是一个永远灰着、按不动的按钮。
  // 所以再放一个"扫全屏"的定时器：带 data-scoring-at 的按钮超过 14 秒还没
  // 恢复，一律复位成"可以重读"。它只认这个属性，不猜业务、不碰别的按钮。
  STALL_MS: 14000,
  // 打/摘时间戳。属性操作全用 try 兜住：老浏览器和测试桩上不一定有这两个方法，
  // 绝对不能因为"标记"这件事把出分流程本身弄挂。
  _markScoring(btn, on) {
    if (!btn) return;
    try {
      if (on) btn.setAttribute('data-scoring-at', String(Date.now()));
      else btn.removeAttribute('data-scoring-at');
    } catch (e) {}
  },
  _stallGuardStart() {
    if (this._stallGuard) return;
    const self = this;
    this._stallGuard = setInterval(function () {
      let els = null;
      try { els = document.querySelectorAll('[data-scoring-at]'); } catch (e) { return; }
      if (!els || !els.length) return;
      const now = Date.now();
      for (let i = 0; i < els.length; i++) {
        const el = els[i];
        const at = parseInt(el.getAttribute('data-scoring-at') || '0', 10) || 0;
        if (!at || now - at < self.STALL_MS) continue;
        try { el.removeAttribute('data-scoring-at'); } catch (e) {}
        const id = String(el.id || '');
        const mt = id.match(/^(sphr|hr)-(\d+)-(\d+)$/);
        if (!mt) continue;
        console.warn('Scoring stall guard reset:', id);
        try {
          if (mt[1] === 'sphr') self._spReadUI(parseInt(mt[2], 10), parseInt(mt[3], 10), self.state.currentDay, 'noaudio');
          else self._setHoldReadUI(parseInt(mt[2], 10), parseInt(mt[3], 10), 'noaudio', null, false);
        } catch (e) {}
      }
    }, 2000);
  },

  // status: 'recording' | 'scoring' | 'mistap' | 'passed' | 'failed' | 'noaudio'
  _spReadUI(mi, qi, dayIdx, status, score, extra) {
    const btn = document.getElementById('sphr-' + mi + '-' + qi);
    const statusEl = document.getElementById('sp-status-' + mi + '-' + qi);
    if (!btn) return;
    // v179：出分状态的"时间戳"。落在这个属性上的按钮会被 _stallGuardStart
    // 的定时器盯着 —— 它要是十几秒还停在「正在出分…」，就直接复位成可重读。
    this._markScoring(btn, status === 'scoring');
    // v214：口语整句跟读，录音中把「结束」按钮吸底。
    this._pinReadEndBtn(btn, status === 'recording');
    const m = HOMEWORK_DATA[dayIdx] && HOMEWORK_DATA[dayIdx].modules[mi];
    if (status === 'recording') {
      btn.style.background = 'var(--danger)';
      btn.innerHTML = '🔴 录音中 · 读完点我结束';
      btn.disabled = false;
      if (statusEl) statusEl.innerHTML = '';
      return;
    }
    if (status === 'scoring') {
      btn.style.background = 'var(--text-sub)';
      btn.innerHTML = '⏳ 正在出分…';
      btn.disabled = true;
      if (statusEl) statusEl.innerHTML =
        '<div style="font-size:max(calc(34px*var(--fs)),var(--fs-min));font-weight:700;color:var(--primary);line-height:1.15">…</div>'
        + '<span style="color:var(--text-sub);font-size:max(calc(13px*var(--fs-sm)),var(--fs-sm-min))">核对中，分数马上到</span>';
      return;
    }
    if (status === 'mistap') {
      btn.style.background = 'var(--primary)';
      btn.innerHTML = '🎤 点我读';
      btn.disabled = false;
      if (statusEl) statusEl.innerHTML = '<span style="color:var(--danger)">⚠️ 时间太短了，点一下开始，读完再点一下</span>';
      return;
    }
    if (status === 'noaudio') {
      btn.style.background = 'var(--primary)';
      btn.innerHTML = '🎤 点我读';
      btn.disabled = false;
      // v139：只有"真的没录到声音"才走到这里，措辞也只说这一件事。
      if (statusEl) statusEl.innerHTML = '<span style="color:var(--danger)">🎤 这次没录到声音，再点一下读</span>';
      return;
    }
    if (status === 'repair') {
      // 有读错的词待纠正：主按钮让位给纠错卡片，这里只提供"整句重读"
      // 的入口（不想逐词纠错的孩子可以整句再来一遍）。
      btn.style.background = 'var(--primary)';
      btn.innerHTML = '🎤 重读整句';
      btn.disabled = false;
      // v138：只动"这一题自己的"底部按钮 —— 晚到的回调不许去改别的屏。
      if (this._stepBelongsTo(mi, qi)) {
        const next = document.getElementById('stage-next-btn');
        if (next) { next.disabled = true; next.classList.remove('nudge'); }
      }
      return;
    }
    // v208：最后一道闸 —— 被双击污染的那一遍，谁都不许把它画成「已通过」。
    if (status === 'passed' && this._holdAttemptBad) {
      btn.style.background = 'var(--primary)';
      btn.innerHTML = '🎤 再读一遍';
      btn.disabled = false;
      if (statusEl) statusEl.innerHTML =
        '<span style="color:var(--danger)">这一遍不算分，读完再点一下结束</span>';
      return;
    }
    if (status === 'passed') {
      btn.style.background = 'var(--success)';
      // score 为 null = 本地判定"确实读了"，但识别端没给分 —— 只报通过。
      const hasScore = (typeof score === 'number');
      btn.setAttribute('data-read-done', '1');   // v243：别让 _syncGates 改回「点我读」
      btn.innerHTML = '✅ 已通过' + (hasScore ? ' ' + score + ' 分' : '');
      btn.disabled = true;
      // v138：通过 = 这道口语题真的做完了。先落状态（_speakingGateOpen 只认它），
      // 再去点亮底部按钮；而且只在"这一屏还是这道题"时才点 —— 否则上一题
      // 打完分才回来的回调会把孩子正看着的下一题也点亮（就是这么"虚"的）。
      // v243：统一走 _markReadPass（内存 + 落盘一次做完）。
      this._markReadPass(dayIdx, mi, qi, hasScore ? score : 60);
      if (this._stepBelongsTo(mi, qi)) {
        const next = document.getElementById('stage-next-btn');
        if (next) { next.disabled = false; next.classList.add('nudge'); }
      }
      if (statusEl) {
        let html = (hasScore
          ? '<div style="font-size:max(calc(34px*var(--fs)),var(--fs-min));font-weight:700;color:var(--success);line-height:1.15">' + score + ' 分</div>'
          : '<div style="font-size:max(calc(34px*var(--fs)),var(--fs-min));font-weight:700;color:var(--success);line-height:1.15">✓</div>')
                 + '<span style="color:var(--success);font-weight:600">'
                 + (hasScore ? '✅ 读得很好，通过！' : '✅ 读到了，通过！录音已经存下来')
                 + '</span>';
        if (m && m.questions && qi < m.questions.length - 1) {
          html += '<div style="margin-top:10px"><button class="speak-btn" style="background:var(--success)" '
                + 'onclick="App.nextSpeaking(' + mi + ',' + (qi + 1) + ',\'' + dayIdx + '\')">下一题 →</button></div>';
        } else {
          html += '<div class="badge badge-success mt-8" style="font-size:max(calc(16px*var(--fs)),var(--fs-min))">🎉 全部完成！</div>';
        }
        statusEl.innerHTML = html;
        // v211：分数和「下一题 →」按钮必须当场可见，不许再让孩子往下滑。
        const ra = document.getElementById('sp-read-' + mi);
        if (ra && ra.scrollIntoView) ra.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      return;
    }
    if (status === 'failed') {
      btn.style.background = 'var(--primary)';
      btn.innerHTML = '🎤 再点一次重读';
      btn.disabled = false;
      if (this._stepBelongsTo(mi, qi) && !this._speakingGateOpen(mi, qi, dayIdx)) {
        // <60 分：底部"下一题"保持灰色锁定，重读通过后才会解锁。
        const next = document.getElementById('stage-next-btn');
        if (next) { next.disabled = true; next.classList.remove('nudge'); }
      }
      if (statusEl) {
        const bad = (extra && extra.badWords) || [];
        let html = '<div style="font-size:max(calc(34px*var(--fs)),var(--fs-min));font-weight:700;color:var(--danger);line-height:1.15">'
                 + score + ' 分</div>'
                 + '<span style="color:var(--danger);font-weight:600">⚠️ 不到 60 分，带 ✗ 的红词再读清楚些</span>';
        if (bad.length) {
          const list = bad.slice(0, 6).map(function(x) {
            return x.heard ? '<b>' + x.expected + '</b>（听成了 ' + x.heard + '）' : '<b>' + x.expected + '</b>（没读到）';
          }).join('、');
          html += '<div class="fs-12 text-sub" style="margin-top:6px">没读对的词：' + list
                + '<br>先听一遍示范，再把<b>整句</b>重读一次。'
                + '<div style="margin-top:6px"><button class="speak-btn" style="font-size:max(calc(13px*var(--fs-sm)),var(--fs-sm-min));padding:6px 14px" '
                + 'onclick="App._spReplay(' + mi + ',' + qi + ',\'' + dayIdx + '\')">🔊 听一遍示范</button></div></div>';
        } else {
          html += '<div class="fs-12 text-sub" style="margin-top:6px">把整句再读一次，注意读清楚每个词。'
                + '<div style="margin-top:6px"><button class="speak-btn" style="font-size:max(calc(13px*var(--fs-sm)),var(--fs-sm-min));padding:6px 14px" '
                + 'onclick="App._spReplay(' + mi + ',' + qi + ',\'' + dayIdx + '\')">🔊 听一遍示范</button></div></div>';
        }
        statusEl.innerHTML = html;
        // v211：同上 —— 没通过时，重读入口和示范按钮也要当场可见。
        const ra2 = document.getElementById('sp-read-' + mi);
        if (ra2 && ra2.scrollIntoView) ra2.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      return;
    }
  },

  // 重读前先听一遍标准示范（问句 + 答句整句）。音色跟上面那一屏一致（cf）。
  _spReplay(mi, qi, dayIdx) {
    const s = this._speakingReadSentence(mi, qi, dayIdx);
    if (s) this.speak(s, { prefer: 'cf' });
  },

  // Self-assessment mode (when speech recognition is not available)
  _showSelfAssessment(mi, qi, dayIdx, q, reason) {
    const readArea = document.getElementById('sp-read-' + mi);
    var sentence = this._speakingReadSentence(mi, qi, dayIdx).replace(/'/g, "\\'");
    var html = '<div class="speak-record show" style="text-align:center">';
    html += '<p style="font-size:max(calc(15px*var(--fs)),var(--fs-min));font-weight:600;color:var(--primary);margin-bottom:8px">请给自己打分</p>';
    // Be explicit about why the automatic comparison is not shown.
    html += '<p class="fs-12 text-sub mb-8">' + (reason ? reason + '，改为自评。' : '')
         + '听一听标准发音，对比自己的朗读</p>';
    html += '<button class="speak-btn play" style="margin-bottom:12px" onclick="App.speak(\'' + sentence + '\',{prefer:\'cf\'})">🔊 听标准发音</button>';
    html += '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">';
    html += '<button class="speak-btn" style="background:var(--success)" onclick="App._selfScore(' + mi + ',' + qi + ',\'' + dayIdx + '\',90)">⭐ 很好 (90分)</button>';
    html += '<button class="speak-btn" style="background:var(--warning)" onclick="App._selfScore(' + mi + ',' + qi + ',\'' + dayIdx + '\',75)">👍 还不错 (75分)</button>';
    html += '<button class="speak-btn" style="background:var(--danger)" onclick="App._selfScore(' + mi + ',' + qi + ',\'' + dayIdx + '\',50)">💪 需练习 (50分)</button>';
    html += '</div>';
    html += '</div>';
    readArea.innerHTML = html;
  },

  // Handle self-assessment score
  _selfScore(mi, qi, dayIdx, score) {
    const m = HOMEWORK_DATA[dayIdx].modules[mi];
    const q = m.questions[qi];
    const readArea = document.getElementById('sp-read-' + mi);
    const passed = score >= 60;
    var html = '<div class="speak-record show" style="text-align:center">';
    html += '<div class="speak-score" style="color:' + (passed?'var(--success)':'var(--danger)') + '">' + score + '分</div>';
    if (passed) {
      html += '<div class="badge badge-success mt-8" style="font-size:max(calc(14px*var(--fs)),var(--fs-min))">✅ 继续加油！</div>';
      this._playCorrectSound();
      // v252：自评通过和机器通过走同一套落账 —— 以前这里只画界面、不写
      // _spPassed，也不点亮底部按钮，状态门 _speakingGateOpen 一直是关的，
      // 孩子点「下一题」被弹「这题还没做完」，就卡死在第一题（家长报 HAVEY）。
      this._markReadPass(dayIdx, mi, qi, score);
      this._unlockNextIfCurrent(mi, qi);
    } else {
      html += '<div class="badge badge-warning mt-8">多听多读，你会越来越好！</div>';
    }
    html += '<div style="display:flex;gap:8px;justify-content:center;margin-top:12px">';
    html += '<button class="speak-btn" onclick="App.startReadAlong(' + mi + ',' + qi + ',\'' + dayIdx + '\')">🎤 再读一次</button>';
    if (passed && qi < m.questions.length - 1) {
      html += '<button class="speak-btn" style="background:var(--success)" onclick="App.nextSpeaking(' + mi + ',' + (qi+1) + ',\'' + dayIdx + '\')">下一题 →</button>';
    } else if (passed) {
      html += '<div class="badge badge-success" style="font-size:max(calc(16px*var(--fs)),var(--fs-min));align-self:center">🎉 全部完成！</div>';
    }
    html += '</div>';
    html += '<div id="sp-clip-' + mi + '" class="mt-8"></div>';
    html += '</div>';
    readArea.innerHTML = html;
    this._persistSpeakingClip(mi, qi, dayIdx, q, score, { source: 'self' });
  },

  // fallbackPron removed - replaced by _showSelfAssessment for better UX

  nextSpeaking(mi, qi, dayIdx) {
    // In the student's one-question stage each speaking question IS a step —
    // advancing in place would leave the progress counter behind.
    // v138：预览也是"一题一屏"，老师在这里也必须走 nextStep，否则题换了、
    // 底部那颗按钮还挂在上一题身上，门禁就对不上了。
    if (!this.isTeacher() || this.state.currentTab === 'preview') { this.nextStep(); return; }
    const m = HOMEWORK_DATA[dayIdx].modules[mi];
    document.getElementById('sp-content-' + mi).innerHTML = this.renderSpeakingQuestion(m, mi, qi, dayIdx);
  },

  // ===== Speaking: real audio capture =====
  // The read-along UI used to say "正在录音…" while capturing nothing — it
  // only ran speech recognition. Now the audio is actually kept, so the
  // teacher can listen and judge pronunciation themselves.
  _startClipCapture() {
    this._spClip = null;
    this._spClipBlob = null;
    // v139：上一遍的波形/meta 必须清掉。_lastClipVoiceOk() 靠它们判断"这次
    // 有没有出声" —— 留着上一次的，就会把一次真的没录到的朗读判成"读过"。
    this._spClipSamples = null;
    this._spClipMeta = null;
    if (!Recorder.supported()) {
      this._spClipStarting = null;
      return Promise.resolve(false);
    }
    // Held so that a finish() arriving before the mic is ready still waits for
    // the recorder — otherwise the clip is lost AND the mic stays open.
    this._spClipStarting = Recorder.start()
      .then(() => { this._spClip = true; return true; })
      .catch(e => {
        // Denied or unavailable: the read-along still works, just without audio.
        console.warn('Clip capture unavailable:', e);
        // v244：麦克风打不开是设备类问题，后台必须看到是谁的哪台手机。
        this._issue('mic_failed', String((e && (e.name || e.message)) || e || 'getUserMedia failed'));
        return false;
      });
    return this._spClipStarting;
  },

  // Idempotent: called as soon as the child stops reading (so the mic is
  // released and we don't record the silence while they self-score), and
  // again when the result is persisted. The blob is buffered in between.
  async _finishClipCapture() {
    if (this._spClipPending) return this._spClipPending;
    // Wait for a capture that is still starting up, so a fast recognition
    // result cannot leave the microphone running.
    if (this._spClipStarting) {
      // v153：起录在某些华为/荣耀机型的浏览器上可能永远不回来（recorder.js
      // 里已给每个 await 套了超时，这里是第二道保险）。最多再等 3 秒，
      // 等不到就放弃这一遍的音频，判分走"有没有出声"的兜底 ——
      // 绝不让孩子停在「正在出分…」不动。
      const starting = this._spClipStarting;
      this._spClipStarting = null;
      try {
        await Promise.race([starting, new Promise(function (r) { setTimeout(r, 3000); })]);
      } catch (e) {}
    }
    if (!this._spClip) return this._spClipBlob || null;
    this._spClip = null;
    this._spClipPending = Recorder.stop()
      .then(out => {
        this._spClipBlob = out ? out.blob : null;
        this._spClipMeta = out ? { duration: out.duration, sampleRate: out.sampleRate,
                                   peak: out.peak, health: out.health || null,
                                   bad: !!(this._holdAttemptBad || out._holdBad) } : null;
        this._spClipSamples = out ? out.samples : null;
        this._spClipPending = null;
        if (out) this._micNote(out, 'sp');
        return this._spClipBlob;
      })
      .catch(e => { console.warn('Recorder.stop failed:', e); this._spClipPending = null; return null; });
    return this._spClipPending;
  },

  // Persist the clip + score, then drop a player into the result view.
  async _persistSpeakingClip(mi, qi, dayIdx, q, score, extra) {
    const blob = await this._finishClipCapture();
    this._spClipBlob = null;              // consumed; next attempt starts clean
    const meta = Object.assign({
      studentId: this._myStudentId(),
      dayIdx: dayIdx, moduleIdx: mi, itemIdx: qi, round: this._spRound || 1,
      type: 'speaking', label: q.sentence, score: score,
    }, extra || {});

    let clipId = null, url = null;
    if (blob) {
      if (this.isTeacher()) {
        // v134 老师预览：录音只在本机放给自己听，不上传、不留档。
        //
        // 不加这一道的后果是实打实的：老师身上没有 students 记录，
        // _myStudentId() 会退化成 's' + 手机号，于是老师每录一遍，就往
        // 「口语记录」里多一条挂在这个假学号下的记录，还白占上传带宽。
        // 老师是来检查题的，不该在她自己的档案里留东西。
        try { url = URL.createObjectURL(blob); } catch (e) { url = null; }
      } else {
        try {
          const saved = await Api.uploadRecording(blob, meta);
          clipId = saved.id; url = saved.url;
        } catch (e) { console.warn('Speaking clip upload failed:', e); }
      }
    }
    // 评分同理：老师预览不提交，但下面的分数照常显示 —— 她要看的正是
    // "这个评分到底对不对"，只是不该写进任何人的账里。
    if (!this.isTeacher()) {
      try { await Api.submitSpeakingScore(Object.assign({ clipId }, meta)); }
      catch (e) { console.warn('Speaking score save failed:', e); }
    }

    const slot = document.getElementById('sp-clip-' + mi);
    if (slot) {
      slot.innerHTML = url
        ? '<div class="fs-12 text-sub mb-4">你的朗读</div>'
          + '<audio controls src="' + url + '" style="width:100%;max-width:280px;height:32px"></audio>'
        : '<div class="fs-12 text-sub">本次没有录到音频（可能未授权麦克风）</div>';
    }
  },

  // ===== Speech-recognition comparison =====
  // Word-level alignment between the target sentence and what the recogniser
  // heard. The old version tested `spoken.includes(target)` per word, which
  // matched "think" against "sink" and "in" against "interesting" — it could
  // not tell a mispronunciation from a correct read.
  // Digits are spoken as words: a child reading "10-year-old" says "ten year
  // old", so comparing the written form against the transcript marked a
  // correctly read sentence wrong.
  NUM_WORDS: ['zero','one','two','three','four','five','six','seven','eight',
              'nine','ten','eleven','twelve','thirteen','fourteen','fifteen',
              'sixteen','seventeen','eighteen','nineteen','twenty'],

  _spellNumber(n) {
    const v = parseInt(n, 10);
    if (isNaN(v)) return String(n);
    if (v <= 20) return this.NUM_WORDS[v];
    if (v < 100) {
      const tens = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];
      const t = tens[Math.floor(v / 10)], o = v % 10;
      return o ? t + ' ' + this.NUM_WORDS[o] : t;
    }
    return String(v);
  },

  // 缩写摊平表（v96）。识别端经常把 "I'm" 吐成 "I am"、"don't" 吐成
  // "do not"、"what's" 吐成 "what is" —— 孩子嘴里读的就是一个词，逐字比对
  // 却会把它判成读错。两边都先摊平成同一个写法，这一整类误判消失。
  CONTRACTIONS: {
    "i'm": 'i am', "i've": 'i have', "i'll": 'i will', "i'd": 'i would',
    "you're": 'you are', "you've": 'you have', "you'll": 'you will', "you'd": 'you would',
    "we're": 'we are', "we've": 'we have', "we'll": 'we will', "we'd": 'we would',
    "they're": 'they are', "they've": 'they have', "they'll": 'they will', "they'd": 'they would',
    "he's": 'he is', "she's": 'she is', "it's": 'it is', "that's": 'that is',
    "what's": 'what is', "where's": 'where is', "who's": 'who is', "how's": 'how is',
    "there's": 'there is', "here's": 'here is', "let's": 'let us',
    "don't": 'do not', "doesn't": 'does not', "didn't": 'did not',
    "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "weren't": 'were not',
    "can't": 'cannot', "couldn't": 'could not', "won't": 'will not', "wouldn't": 'would not',
    "shouldn't": 'should not', "mustn't": 'must not',
    "haven't": 'have not', "hasn't": 'has not', "hadn't": 'had not',
    "gonna": 'going to', "wanna": 'want to', "gotta": 'got to', "ok": 'okay',
  },

  _expandContractions(toks) {
    const map = this.CONTRACTIONS;
    const out = [];
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      // "can not" / "cannot" / "can't" 在识别结果里三种写法都出现过，统一
      // 收成 "cannot"，否则同一个词会因为写法不同被判成读错。
      if (t === 'can' && toks[i + 1] === 'not') { out.push('cannot'); i++; continue; }
      const e = map[t];
      if (e) { const parts = e.split(' '); for (let k = 0; k < parts.length; k++) out.push(parts[k]); }
      else out.push(t);
    }
    return out;
  },

  _tokens(s) {
    const self = this;
    const raw = String(s).toLowerCase()
      .replace(/(\d+)/g, function(_, d) { return ' ' + self._spellNumber(d) + ' '; })
      .replace(/[^a-z'\s]/g, ' ')
      .split(/\s+/).filter(Boolean)
      // v262：引号上的撇号不算词的一部分 —— 'not / expensive' 的撇号只是引号，
      // 得剥掉才和 _readTokens 的显示格子对得上（否则一格显示 not、整句却是
      // 'not，逐词上色整体错位）。词中间的撇号（don't）不受影响。
      .map(function(w) { return w.replace(/^'+|'+$/g, ''); })
      .filter(Boolean);
    // 缩写摊平放在最后一步：_readTokens 也是逐词调这里，所以显示格子的
    // data-n 会自动跟着变成 2（"What's" 占两个词位），高亮与判分仍然对齐
    // —— tools/verify-read-tokens.js 守着这条一致性。
    return this._expandContractions(raw);
  },

  // 纯语法连接词（v96）。识别端最爱吞的就是这一小撮：孩子嘴里读了 "the"，
  // 回来的转写里没有它。判定要求"一个红词都不许有"，被吞一个 the 就能把整句
  // 卡死 —— 而句子的实词一个都没少。这类词漏读/听岔不计入错词。
  GLUE_WORDS: {
    a: 1, an: 1, the: 1, is: 1, am: 1, are: 1, was: 1, were: 1, be: 1, been: 1,
    do: 1, does: 1, did: 1, of: 1, to: 1, and: 1, or: 1, in: 1, on: 1, at: 1,
    as: 1, so: 1, but: 1, for: 1, with: 1, that: 1, this: 1, us: 1, not: 1,
  },

  // v154：太简单的词不进单词修复、不进错词巩固 —— 家长原话：「太简单的单词
  // 就不要出来了，真正读错的给弄出来」。判定口径：3 个字母以内、纯语法连接
  // 词（GLUE_WORDS）、纯数字，都算"太简单"。识别端对这类短词本来就最不稳，
  // 把孩子拉去单独重读全是白费功夫。
  _isSimpleWord(raw) {
    const w = String(raw || '').toLowerCase().replace(/[^a-z'\-]/g, '');
    if (!w) return true;
    if (/^\d+$/.test(w)) return true;
    if (this.GLUE_WORDS[w]) return true;
    return w.length <= 3;
  },

  // 词尾变化（v96）：同一个词的复数 / 三单 / 过去式 / 进行时 / 比较级。
  // cats/cat 那条由 _wordSame ③ 覆盖掉了；helped/help、visited/visit、
  // years/year、reading/read 得剥掉 -ed/-s/-ing 才相等，单独补一条。
  // 要求两边都不短于 4 个字母 —— 否则 an/and、be/bed 这种短词会互相认领。
  _inflectSame(a, b) {
    if (a.length < 4 || b.length < 4) return false;
    const rules = [['ies', 'y'], ['ing', ''], ['est', ''], ['ed', ''], ['es', ''],
                   ['er', ''], ['ly', ''], ['s', ''], ['d', '']];
    const strip = function(w) {
      const out = [w];
      for (let i = 0; i < rules.length; i++) {
        const suf = rules[i][0];
        // 剥完至少还剩 3 个字母，免得把 help 剥成 he
        if (w.length > suf.length + 2 && w.slice(-suf.length) === suf) {
          out.push(w.slice(0, w.length - suf.length) + rules[i][1]);
        }
      }
      return out;
    };
    const A = strip(a), B = strip(b);
    for (let i = 0; i < A.length; i++) {
      for (let j = 0; j < B.length; j++) if (A[i] === B[j]) return true;
    }
    return false;
  },

  // 一个词算不算「读的就是这个」（v96）。判分要同时满足两件相反的事：
  // 读对的别冤枉（识别噪声、拼写变体），读错的别放过（think/sink 要能分开）。
  // 四条口径，一条比一条松：
  //   ① 拼写完全一样
  //   ② 音形归一后一样（favorite/favourite、library/libary、full/ful）
  //   ③ 音形归一只差一个字母 —— 但只认"长度不一样"的那种差（多一个 s / d / ed
  //      的去尾：cats/cat、subjects/subject、help/helped），因为那是同一个词的
  //      词形变化；等长的一个字母之差（cat/cut、pen/pan、run/ran）是另一个词，
  //      不认。两边都 ≥4 个字母时放宽到等长也认（school/schoo 之类的手滑）。
  //   ④ 剥掉词尾后相等（helped/help、visited/visit、years/year）
  //   ⑤ 音形归一后互为前缀，且都不短于 6 个字母（recognize/recognition）
  _wordSame(expected, heard) {
    const a0 = String(expected == null ? '' : expected).toLowerCase();
    const b0 = String(heard == null ? '' : heard).toLowerCase();
    if (!a0 || !b0) return false;
    if (a0 === b0) return true;
    const x = this._soundKey(a0), y = this._soundKey(b0);
    if (!x || !y) return false;
    if (x === y) return true;
    if (this._editDistance(x, y) <= 1 && (x.length !== y.length || (x.length >= 4 && y.length >= 4))) return true;
    if (this._inflectSame(a0, b0)) return true;
    if (x.length >= 6 && y.length >= 6 && (x.indexOf(y) === 0 || y.indexOf(x) === 0)) return true;
    return false;
  },

  // 「这一串识别结果里有没有出现过这个词」—— 不看位置。单词纠错用。
  _heardAny(expected, heard) {
    const toks = String(heard || '').toLowerCase().replace(/[^a-z0-9'\s]/g, ' ').split(/\s+/).filter(Boolean);
    for (let i = 0; i < toks.length; i++) {
      if (this._wordSame(expected, toks[i])) return true;
    }
    return false;
  },

  _editDistance(a, b) {
    const n = a.length, m = b.length;
    if (!n) return m;
    if (!m) return n;
    let prev = Array.from({ length: m + 1 }, (_, j) => j);
    for (let i = 1; i <= n; i++) {
      const cur = [i];
      for (let j = 1; j <= m; j++) {
        cur[j] = Math.min(
          prev[j] + 1,
          cur[j - 1] + 1,
          prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
      }
      prev = cur;
    }
    return prev[m];
  },

  // Levenshtein over word arrays, with backtrace, so each target word gets a
  // verdict: ok / wrong (something else was said there) / missing (skipped),
  // plus any extra words that were not in the sentence.
  //
  // v96：位置上的「一样」不再要求拼写逐字相同，改走 _wordSame（音形归一 +
  // 一个字母的容错）——识别噪声本来就不该算孩子读错。虚词（a/the/is/to…）
  // 一旦漏读或被吞，也不计入错词（见 GLUE_WORDS）。
  alignSpeech(target, spoken) {
    const t = this._tokens(target), s = this._tokens(spoken);
    const n = t.length, m = s.length;
    const d = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    const bt = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(''));
    for (let i = 1; i <= n; i++) { d[i][0] = i; bt[i][0] = 'del'; }
    for (let j = 1; j <= m; j++) { d[0][j] = j; bt[0][j] = 'ins'; }
    for (let i = 1; i <= n; i++) {
      for (let j = 1; j <= m; j++) {
        const same = this._wordSame(t[i - 1], s[j - 1]);
        const sub = d[i - 1][j - 1] + (same ? 0 : 1);
        const del = d[i - 1][j] + 1;
        const ins = d[i][j - 1] + 1;
        const best = Math.min(sub, del, ins);
        d[i][j] = best;
        bt[i][j] = best === sub ? (same ? 'match' : 'sub') : (best === del ? 'del' : 'ins');
      }
    }
    const out = [];
    let i = n, j = m;
    while (i > 0 || j > 0) {
      const op = i === 0 ? 'ins' : j === 0 ? 'del' : bt[i][j];
      if (op === 'match' || op === 'sub') {
        out.push({ target: t[i - 1], spoken: s[j - 1], status: op === 'match' ? 'ok' : 'wrong' });
        i--; j--;
      } else if (op === 'del') {
        out.push({ target: t[i - 1], spoken: null, status: 'missing' }); i--;
      } else {
        out.push({ target: null, spoken: s[j - 1], status: 'extra' }); j--;
      }
    }
    out.reverse();
    // 复合词拆合（v96）：识别端很爱把 storybooks 写成 "story book"、basketball
    // 写成 "basket ball" —— 孩子读得完全没错，逐词比对却必挂。做一次局部合并：
    // ① 一个没判过的目标词，把它左右紧邻的"多出来的词"拼进来再比一次
    //    （storybooks ← "story" + "book" 两半，哪一半落在左边都可能）；
    // ② 反过来（目标句是 "story books" 两个词、识别回来粘成 "storybooks"）。
    const self = this;
    for (let i = 0; i < out.length; i++) {
      const it = out[i];
      if (!it.target || it.status === 'ok') continue;
      const left = [], right = [];
      for (let j = i - 1; j >= 0; j--) {
        const pv = out[j];
        if (!pv || pv.target || pv.status !== 'extra') break;
        left.unshift(j);
      }
      for (let j = i + 1; j < out.length; j++) {
        const nx = out[j];
        if (!nx || nx.target || nx.status !== 'extra') break;
        right.push(j);
      }
      if (!left.length && !right.length) continue;
      const L = left.map(function(k) { return String(out[k].spoken || ''); });
      const R = right.map(function(k) { return String(out[k].spoken || ''); });
      let hit = null;
      for (let a = L.length; a >= 0 && !hit; a--) {
        for (let b = 0; b <= R.length && !hit; b++) {
          const acc = L.slice(0, a).join('') + String(it.spoken || '') + R.slice(0, b).join('');
          if (acc.length > 1 && self._wordSame(it.target, acc)) hit = { a: a, b: b, acc: acc };
        }
      }
      if (hit) {
        it.status = 'ok'; it.merged = hit.acc;
        for (let k = 0; k < hit.a; k++) out[left[k]].consumed = true;
        for (let k = 0; k < hit.b; k++) out[right[k]].consumed = true;
      }
    }
    for (let i = 0; i + 1 < out.length; i++) {
      const a = out[i], b = out[i + 1];
      if (!a || !b || !a.target || !b.target) continue;
      if (a.status === 'ok' && b.status === 'ok') continue;
      const joined = String(a.target) + String(b.target);
      if (a.spoken && this._wordSame(joined, a.spoken)) {
        a.status = 'ok'; b.status = 'ok'; a.merged = joined;
      }
    }
    const items = out.filter(function(x) { return !x.consumed; });
    // 虚词豁免：漏读 / 听岔的连接词按"读到了"记，soft 标记留下来给排查用。
    const glue = this.GLUE_WORDS;
    for (let k = 0; k < items.length; k++) {
      const it = items[k];
      if (it.target && it.status !== 'ok' && glue[it.target]) { it.status = 'ok'; it.soft = true; }
    }
    const total = n || 1;
    const ok = items.filter(x => x.status === 'ok').length;
    return {
      items: items,
      total: n,
      ok: ok,
      score: Math.round(ok / total * 100),
      wrong: items.filter(x => x.status === 'wrong'),
      missing: items.filter(x => x.status === 'missing'),
      extra: items.filter(x => x.status === 'extra'),
    };
  },

  calcPronScore(target, spoken) {
    return this.alignSpeech(target, spoken).score;
  },

  findWrongWords(target, spoken) {
    const a = this.alignSpeech(target, spoken);
    return a.wrong.concat(a.missing).map(x => x.target).filter(w => w && w.length > 1);
  },

  // Old speak() removed - now using new TTS system above

  // Sequentially speak items and highlight corresponding DOM elements
  // items: array of strings to speak
  // prefix: DOM id prefix (e.g., 'letter', 'syllable')
  // mi: module index used in id
  // onDone: callback when all rounds complete
  _speakAndHighlight(items, prefix, mi, onDone) {
    var self = this;
    var idx = 0;
    var round = 0;
    function next() {
      if (round >= 2) { if (onDone) onDone(); return; }
      if (idx >= items.length) { idx = 0; round++; next(); return; }
      var el = document.getElementById(prefix + '-' + mi + '-' + idx);
      if (el) { el.classList.add('active'); el.classList.remove('done'); }
      self.speak(items[idx], { onDone: function() {
        if (el) { el.classList.remove('active'); el.classList.add('done'); }
        idx++;
        setTimeout(next, 500);
      }});
    }
    next();
  },

  // Vocab game (Baicizhan style)
  renderVocabGame(m, mi, dayIdx) {
    // 断点续做：词汇闯关是"一天 5 个词、词内 8 个阶段"的连续闯关，它的内部
    // 坐标（第几个词 / 第几个阶段 / 分数）不在题号体系里，只放内存的话重登录
    // 一定回到第 1 个词（家长报的"明明读到 dinosaur 了，重进去又是 museum"）。
    // 这里先从本机记录里恢复，恢复不了才是全新开始。
    this.state.vocabMi = mi;
    const pos = this._getPos(dayIdx);
    const v = pos && pos.vocab;
    const usable = v && v.mi === mi && typeof v.wordIdx === 'number'
                && isFinite(v.wordIdx) && v.wordIdx >= 0 && v.wordIdx <= m.words.length;
    if (usable) {
      this.state.vocabWordIdx = Math.floor(v.wordIdx);
      this.state.vocabScore = Math.max(0, Math.floor(v.score) || 0);
      this.state.vocabReviewDone = !!v.reviewDone;
      // v136：上次学到第几个词**学完了**。没这个记录（旧版本存的位置）一律
      // 当作"还没学完"——宁可让孩子把当前这个词重走一遍，也不许跳过。
      this.state.vocabDoneIdx = (typeof v.doneIdx === 'number' && isFinite(v.doneIdx))
        ? Math.floor(v.doneIdx) : -1;
      // 阶段号要按当前这个词的阶段数夹一下，否则数据一变就会渲染到
      // 不存在的阶段（stage 为 undefined，取 .type 直接炸）
      const stCount = (((m.words[this.state.vocabWordIdx] || m.words[0] || {}).stages) || []).length || 1;
      let st = Math.floor(v.stage);
      if (!isFinite(st) || st < 0) st = 0;
      if (st > stCount - 1) st = stCount - 1;
      this.state.vocabStage = st;
    } else {
      this.state.vocabStage = 0;
      this.state.vocabWordIdx = 0;
      this.state.vocabScore = 0;
      this.state.vocabReviewDone = false;
      this.state.vocabDoneIdx = -1;
    }
    // Check if previous day has learned words for review —— 已经点过
    // "复习完成"就不再回放这一屏，否则断点续做会先被按回复习页。
    var reviewWords = this._getLearnedWords(dayIdx - 1);
    if (reviewWords && reviewWords.length > 0 && !this.state.vocabReviewDone) {
      return '<div class="vocab-game" id="vocab-game-' + mi + '">' + this._renderVocabReview(mi, dayIdx, reviewWords, m) + '</div>';
    }
    return '<div class="vocab-game" id="vocab-game-' + mi + '">' + this.renderVocabStage(m, mi, dayIdx) + '</div>';
  },

  // Save learned words for next-day review
  _saveLearnedWords(dayIdx, words) {
    const slim = words.map(function(w) {
      return { word: w.word, meaning: w.meaning, emoji: w.emoji, phonetic: w.phonetic };
    });
    this.state.learnedWords['day_' + dayIdx] = slim;
    // Fire-and-forget: the in-memory copy above is what the renderer reads.
    Api.saveLearnedWords(dayIdx, slim);
  },

  // Get learned words for a specific day. Stays synchronous — it is called
  // from inside a render function that builds HTML in one pass.
  _getLearnedWords(dayIdx) {
    return this.state.learnedWords['day_' + dayIdx] || null;
  },

  // Render review screen
  _renderVocabReview(mi, dayIdx, reviewWords, m) {
    var self = this;
    var html = '<div class="vocab-progress"><div class="fill" style="width:5%"></div></div>';
    html += '<div class="vocab-stage vocab-review">';
    html += '<div class="vr-title">📚 复习昨日单词</div>';
    html += '<div class="vr-sub">先复习昨天学的' + reviewWords.length + '个单词，再学新词</div>';
    reviewWords.forEach(function(w, i) {
      html += '<div class="vr-word-item">';
      html += '<span class="vrw-emoji tap-speak-sm" onclick="App.speak(\'' + w.word.replace(/'/g, "\\'") + '\')" title="点一下听发音">' + (w.emoji || '📖') + '</span>';
      html += '<div class="vrw-info"><div class="vrw-word">' + w.word + '</div><div class="vrw-meaning">' + w.meaning + '</div></div>';
      html += '<button class="vrw-play" onclick="App.speak(\'' + w.word.replace(/'/g, "\\'") + '\')" aria-label="听发音"><svg class="icon icon-sm"><use href="#i-sound"/></svg></button>';
      html += '</div>';
    });
    html += '<button class="vocab-btn" style="margin-top:16px" onclick="App._finishReview(' + mi + ',' + dayIdx + ')">复习完成，开始学新词 →</button>';
    html += '</div>';
    return html;
  },

  // Finish review, start actual vocab game
  _finishReview(mi, dayIdx) {
    this.state.vocabReviewDone = true;
    this.state.vocabMi = mi;
    this._savePos(dayIdx);          // 复习这一屏也过了，断点不再回到它
    var m = HOMEWORK_DATA[dayIdx].modules[mi];
    var el = document.getElementById('vocab-game-' + mi);
    if (el) el.innerHTML = this.renderVocabStage(m, mi, dayIdx);
  },

  // 中文提示的"内嵌槽位"（v118）：选图片 / 选释义两屏都把它埋在题目（图片）
  // 正下方。原来答错时提示是 append 到整张词汇卡片的最末尾，手机上要往下滑
  // 一屏才看得见 —— 家长原话"中文提示需要滑动屏幕才能看见"。
  _vocabHintSlot(mi) {
    return '<div class="vocab-hint-slot" id="vocab-hint-' + mi + '" style="display:none"></div>';
  },

  // 提示往哪儿落：优先内嵌槽位（题目正下方），没有再退回老位置
  //（拼写填空的 spell-result / 动态创建的卡片尾部）。
  _vocabHintEl(mi) {
    return document.getElementById('vocab-hint-' + mi)
        || document.getElementById('spell-result-' + mi)
        || document.getElementById('vocab-retry-area-' + mi);
  },

  // 提示一出现，就把上面那张大图收小一圈 —— 给提示腾出地方，让"图片 + 提示 +
  // 选项"在手机上同屏放得下（不然多出来的这几行还是会把选项挤出屏幕）。
  _vocabTightenForHint(mi) {
    var box = document.querySelector('#vocab-game-' + mi + ' .vocab-stage');
    if (box) box.classList.add('hint-open');
  },

  renderVocabStage(m, mi, dayIdx) {
    // 拼读进度是「本阶段」的状态：切阶段/切单词必须清掉，否则上一个单词
    // 的 _spell 残留会把底部按钮错误地锁住（或放行）。
    this._spell = null;
    const wIdx = this.state.vocabWordIdx;
    const sIdx = this.state.vocabStage;
    if (wIdx >= m.words.length) {
      // Completion screen with score and word list
      var maxScore = m.words.reduce(function(s, w) { return s + w.stages.length; }, 0);
      var scorePct = maxScore > 0 ? Math.round(this.state.vocabScore / maxScore * 100) : 0;
      var stars = scorePct >= 90 ? '⭐⭐⭐' : scorePct >= 70 ? '⭐⭐' : '⭐';
      var html = '<div class="vocab-progress"><div class="fill" style="width:100%"></div></div>';
      html += '<div class="vocab-stage vocab-complete">';
      html += '<div class="vocab-emoji-card" style="background:linear-gradient(135deg,#FFF9E6,#FFE082)">🎉</div>';
      html += '<div class="vc-title">全部学完啦！</div>';
      html += '<div class="vc-stars">' + stars + '</div>';
      html += '<div class="vc-score">答对 ' + this.state.vocabScore + ' / ' + maxScore + ' 题（' + scorePct + '%）</div>';
      html += '<div class="vc-word-list">';
      m.words.forEach(function(w) {
        html += '<div class="vc-word-item"><span class="vcw-emoji tap-speak-sm" onclick="App.speak(\'' + w.word.replace(/'/g, "\\'") + '\')" title="点一下听发音">' + w.emoji + '</span><div class="vcw-info"><div class="vcw-word">' + w.word + '</div><div class="vcw-meaning">' + w.meaning + '</div></div><button class="vrw-play" onclick="App.speak(\'' + w.word.replace(/'/g, "\\'") + '\')" aria-label="听发音"><svg class="icon icon-sm"><use href="#i-sound"/></svg></button></div>';
      });
      html += '</div>';
      html += '<div style="font-size:max(calc(13px*var(--fs-sm)),var(--fs-sm-min));color:var(--text-sub);margin-top:8px">明天学习新单词时，会先复习这' + m.words.length + '个单词哦</div>';
      html += '</div>';
      // Save completed words for next-day review
      this._saveLearnedWords(dayIdx, m.words);
      return html;
    }
    const word = m.words[wIdx];
    const stage = word.stages[sIdx];
    const totalStages = m.words.length * word.stages.length;
    const currentProgress = (wIdx * word.stages.length + sIdx) / totalStages * 100;

    html = '<div class="vocab-progress"><div class="fill" style="width:' + currentProgress + '%"></div></div>';
    html += '<div class="vocab-stars">' + '⭐'.repeat(Math.min(this.state.vocabScore, 10)) + '</div>';
    html += '<div class="vocab-stage">';

    if (stage.type === 'learn') {
      html += this._wordImage(word, false);
      html += '<div class="vocab-word">' + word.word + '</div>';
      html += '<div class="vocab-phonetic">' + word.phonetic + '</div>';
      html += '<div class="vocab-meaning">' + word.meaning + '</div>';
      html += '<div class="vocab-example">"' + word.example_en + '"<br>' + word.example_cn + '</div>';
      html += '<button class="vocab-btn" onclick="App.speak(\'' + word.word.replace(/'/g,"\\'") + '\')">🔊 听发音</button>';
      html += '<button class="vocab-btn" onclick="App.nextVocabStage(' + mi + ',' + dayIdx + ',' + m.words.length + ',' + word.stages.length + ')">我学会了 →</button>';
      // v228：落帧后再出声，render 同步栈里不碰浏览器音频 API（Gary 卡死）
      this._safeAutoSpeak(word.word);
    } else if (stage.type === 'image_choice') {
      html += '<div class="auto-read-badge"><svg class="icon icon-sm speaking-anim"><use href="#i-sound"/></svg> 正在朗读…</div>';
      html += '<div class="vocab-meaning">' + stage.prompt + '</div>';
      html += this._wordImage(word, true);
      // v118：中文提示的内嵌槽位就埋在**图片正下方**。答错时它原地长出来，
      // 孩子一眼就能看到，不用往下滑一屏（家长反馈"提示要滑动才看得见"）。
      html += this._vocabHintSlot(mi);
      html += '<div class="vocab-options" id="vo-' + mi + '" style="opacity:0.4;pointer-events:none">';
      stage.options.forEach((opt, oi) => {
        html += '<div class="vocab-option-card" onclick="App.checkVocabAnswer(' + mi + ',' + oi + ',' + stage.answer + ',' + dayIdx + ',' + m.words.length + ',' + word.stages.length + ')">' + opt + '</div>';
      });
      html += '</div>';
      html += '<div class="listen-wait" id="vw-' + mi + '" style="text-align:center;padding:8px;color:var(--text-sub);font-size:max(calc(12px*var(--fs-sm)),var(--fs-sm-min))">⏳ 请先听完整朗读，再选择答案</div>';
      // v228：落帧后再出声 + 4 秒绝对兜底解锁（朗读卡住也能继续答题）
      this._safeAutoSpeak(word.word, function() {
        var el = document.getElementById('vo-' + mi);
        var w = document.getElementById('vw-' + mi);
        if (el) { el.style.opacity = '1'; el.style.pointerEvents = 'auto'; }
        if (w) w.style.display = 'none';
      });
    } else if (stage.type === 'meaning_choice') {
      html += '<div class="auto-read-badge"><svg class="icon icon-sm speaking-anim"><use href="#i-sound"/></svg> 正在朗读…</div>';
      html += this._wordImage(word, true);
      html += '<div class="vocab-word">' + word.word + '</div>';
      html += '<div class="vocab-phonetic">' + word.phonetic + '</div>';
      html += '<div class="vocab-meaning">' + stage.prompt + '</div>';
      // v118：和"选图片"一样，提示槽位埋在题目正下方（图片 → 题目 → 提示 → 选项），
      // 答错时不用滑动就能看见。
      html += this._vocabHintSlot(mi);
      html += '<div class="vocab-options" id="vo-' + mi + '" style="opacity:0.4;pointer-events:none">';
      stage.options.forEach((opt, oi) => {
        html += '<div class="vocab-option-card" style="font-size:max(calc(16px*var(--fs)),var(--fs-min));padding:14px 8px" onclick="App.checkVocabAnswer(' + mi + ',' + oi + ',' + stage.answer + ',' + dayIdx + ',' + m.words.length + ',' + word.stages.length + ')">' + opt + '</div>';
      });
      html += '</div>';
      html += '<div class="listen-wait" id="vw-' + mi + '" style="text-align:center;padding:8px;color:var(--text-sub);font-size:max(calc(12px*var(--fs-sm)),var(--fs-sm-min))">⏳ 请先听完整朗读，再选择答案</div>';
      // v228：落帧后再出声 + 4 秒绝对兜底解锁（朗读卡住也能继续答题）
      this._safeAutoSpeak(word.word, function() {
        var el = document.getElementById('vo-' + mi);
        var w = document.getElementById('vw-' + mi);
        if (el) { el.style.opacity = '1'; el.style.pointerEvents = 'auto'; }
        if (w) w.style.display = 'none';
      });
    } else if (stage.type === 'letter_read') {
      html += this._renderSpellRead(m, mi, dayIdx, word,
        word.letters || word.word.split(''), 'letter');
    } else if (stage.type === 'syllable_blend') {
      html += this._renderSpellRead(m, mi, dayIdx, word,
        word.syllables || [word.word], 'syllable');
    } else if (stage.type === 'spell_fill') {
      // Multi-blank support: format like "di__co__r" or "b__autiful"
      var wordWithBlank = stage.prompt.split(': ').pop();
      var parts = wordWithBlank.split('__');
      var blankCount = parts.length - 1;
      // If answer is a single string, split into chars for multi-blank
      var answerChars = stage.answer.split('');
      // Distribute answer chars across blanks
      var blankLengths = [];
      if (blankCount === 1) {
        blankLengths = [answerChars.length];
      } else {
        // Distribute evenly or use explicit lengths if available
        var base = Math.floor(answerChars.length / blankCount);
        var rem = answerChars.length % blankCount;
        for (var bi = 0; bi < blankCount; bi++) {
          blankLengths.push(base + (bi < rem ? 1 : 0));
        }
      }

      var hintText = answerChars.length === 1 ? '缺少一个字母' : '缺少 ' + answerChars.length + ' 个字母';

      html += this._wordImage(word, true);
      html += '<div class="vocab-word">' + word.meaning + '</div>';
      html += '<div class="vocab-meaning">补全拼写</div>';
      html += '<div class="fs-12 text-sub" style="color:var(--primary)">' + hintText + '</div>';
      html += '<div class="spell-inline-container mt-16">';
      var charIdx = 0;
      for (var pi = 0; pi < parts.length; pi++) {
        if (parts[pi]) {
          html += '<span class="spell-letter">' + parts[pi] + '</span>';
        }
        if (pi < parts.length - 1) {
          var bl = blankLengths[pi] || 1;
          html += '<input type="text" class="spell-blank-input" id="vocab-spell-' + mi + '-' + pi + '" maxlength="' + bl + '" size="' + bl + '" placeholder="' + '\u2014'.repeat(bl) + '" autocomplete="off" autocorrect="off" autocapitalize="none" style="width:' + (bl * 28 + 16) + 'px">';
        }
      }
      html += '</div>';
      html += '<div id="spell-result-' + mi + '"></div>';
      html += '<button class="vocab-btn" onclick="App.checkSpell(' + mi + ',\'' + stage.answer.replace(/'/g,"\\'") + '\',' + dayIdx + ',' + m.words.length + ',' + word.stages.length + ',\'' + word.word.replace(/'/g,"\\'") + '\')">确认</button>';
      this._spellFocusId = 'vocab-spell-' + mi + '-0';
    }
    html += '</div>';
    return html;
  },

  checkVocabAnswer(mi, selected, correct, dayIdx, wordCount, stageCount) {
    const opts = document.querySelectorAll('#vocab-game-' + mi + ' .vocab-option-card');
    const mod = HOMEWORK_DATA[dayIdx].modules[mi] || {};
    const vw = (mod.words || [])[this.state.vocabWordIdx];
    const stage = vw && vw.stages ? vw.stages[this.state.vocabStage] : null;
    const optTexts = stage && stage.options ? stage.options.slice() : null;

    if (selected === correct) {
      // Correct answer
      const tryKey = 'v-' + mi + '-' + this.state.vocabWordIdx + '-' + this.state.vocabStage;
      // 只有第一次就点对才计分 —— 试错之后点对的算"改对了"，跟原来"错的那张
      // 只能点绿框跳过、不计分"的口径一致，星级不会被刷高。
      const firstTry = this._wrongTries(tryKey) === 0;
      this._wrongTryClear(tryKey);
      opts.forEach((el, i) => {
        el.style.pointerEvents = 'none';
        if (i === correct) el.classList.add('correct');
      });
      if (firstTry) this.state.vocabScore++;
      this._playCorrectSound();
      var correctEl = opts[correct];
      if (correctEl) this._showCelebration(correctEl);
      var resultDiv = this._vocabHintEl(mi);
      if (resultDiv) {
        this._clearWrongHint(resultDiv);
        resultDiv.style.display = 'block';   // 内嵌槽位默认藏着，这里要显出来
        resultDiv.innerHTML = '<div style="color:var(--success);font-size:max(calc(14px*var(--fs)),var(--fs-min));font-weight:600;margin-top:8px">✅ 正确！</div>';
      }
      // v106：答对之后停 800ms 就走（原来 1200ms）。孩子一天要在词汇模块里
      // 点几十次，每次多等 0.4 秒就是"点久了不耐烦"（家长原话）。庆祝动画
      // 本身不到 700ms，800 足够看见，不会被切得突兀。
      setTimeout(() => this.nextVocabStage(mi, dayIdx, wordCount, stageCount), 800);
    } else {
      // 答错不点答案（v104）：卡片上没有 A/B/C/D，提示词只能说"第几个"；
      // 正确卡片一律不亮绿、也不代替孩子点。他自己点对了才进下一阶段。
      // 错词进复习队列（v89）：今天作业末尾的"错词巩固"会再练它
      if (vw && vw.word) this._reviewAdd(vw.word);
      const tryKey = 'v-' + mi + '-' + this.state.vocabWordIdx + '-' + this.state.vocabStage;
      const attempt = this._wrongTryBump(tryKey);
      opts.forEach((el, i) => {
        if (i === selected || el.classList.contains('wrong')) {
          el.classList.add('wrong');           // 选错的那张当场划掉
          el.style.pointerEvents = 'none';
        } else {
          el.style.pointerEvents = 'auto';     // 没点过的还能再点
        }
      });
      this._playWrongSound();
      var resultDiv = this._vocabHintEl(mi);
      if (!resultDiv) {
        resultDiv = document.createElement('div');
        resultDiv.id = 'vocab-retry-area-' + mi;
        var stageEl = document.getElementById('vocab-game-' + mi);
        if (stageEl) stageEl.appendChild(resultDiv);
      }
      // 提示就在图片下方：顺手把大图收小，保证"图片 + 提示 + 选项"同屏放得下
      this._vocabTightenForHint(mi);
      // 中文提示（v107）：第 1 次错就把这个词的"场景化中文提示"（hint_cn，
      // 见 data.js 的 VOCAB_HINTS）端出来 —— 围绕词义、搭配、用途去说，
      // 但**不含释义原文**（选意思那两题的选项就是释义，写进去等于给答案）。
      //   "选图片"那题（选项是表情）→ 第 2 次错给中文例句，第 3 次起才给
      //     释义（要懂意思才选得对图，但**不给表情本身**，表情才是答案）；
      //   "选意思"那题（选项就是中文释义）→ 释义**永远不给**，第 2 次错让
      //     _choiceShape 去说"这几个字有多长"，第 3 次起给中文例句，让他自己
      //     把"句子说的是什么"和四张卡片对起来。
      // 词汇题全程不点名是哪一张，也不代孩子点（neverReveal）—— 家长原话
      // "没有提示正确答案，让学生自己思考"。
      var isImagePick = !!(stage && stage.type === 'image_choice');
      var clue1 = '';
      var clue2 = '';
      var revealStrong = '';
      var finalTail = '';
      if (vw) {
        clue1 = String(vw.hint_cn || '');
        var exampleLine = vw.example_cn ? '我们学过的一句话：「' + vw.example_cn + '」' : '';
        if (attempt >= 3) {
          if (isImagePick) {
            revealStrong = '💡 ' + vw.word + ' 的意思是「' + vw.meaning + '」。'
                         + '对着这个意思，挑出配得上的那张图。';
            finalTail = '把对上意思的那张，自己点下去。';
          } else {
            // 选意思那题：选项就是释义，所以例句里"就是答案的那几个字"要挖成
            // ○○ 再端出来（见 _maskMeanings）—— 给语境，不给答案。
            var mk = this._maskMeanings(vw.example_cn, vw.meaning);
            revealStrong = mk.text
              ? '我们学过的一句话：「' + mk.text + '」<br>'
                + (mk.masked ? '想想 ○○ 那儿说的是什么，再对着四张卡片挑一个。'
                             : '哪张卡片的意思，跟这句话说的是同一件事？')
              : '';
            finalTail = '对得上意思的那一张，自己点下去。';
          }
        } else if (attempt === 2 && isImagePick) {
          clue2 = exampleLine;
        }
      }
      this._showWrongHint(resultDiv, this._wrongHintHtml({
        attempt: attempt,
        naming: 'index',
        opts: optTexts,
        answer: correct,
        correctText: optTexts ? String(optTexts[correct]) : '',
        picked: selected,
        clue1: clue1,
        clue2: clue2,
        revealStrong: revealStrong,
        neverReveal: true,
        finalTail: finalTail,
        retryTip: '先点一下 🔊 再听一遍发音，想想它是什么意思。',
      }));
    }
  },

  checkSpell(mi, answer, dayIdx, wordCount, stageCount, fullWord) {
    // Collect all spell inputs for this module
    var collected = '';
    var inputEls = [];
    var idx = 0;
    while (true) {
      var inp = document.getElementById('vocab-spell-' + mi + '-' + idx);
      if (!inp) break;
      collected += inp.value.trim().toLowerCase();
      inputEls.push(inp);
      idx++;
    }
    // Fallback to single input if no multi-input found
    if (inputEls.length === 0) {
      var singleInp = document.getElementById('vocab-spell-' + mi);
      if (singleInp) {
        collected = singleInp.value.trim().toLowerCase();
        inputEls.push(singleInp);
      }
    }

    const resultDiv = document.getElementById('spell-result-' + mi);
    const spellKey = 'sf-' + mi + '-' + this.state.vocabWordIdx + '-' + this.state.vocabStage;
    const spellWord = ((HOMEWORK_DATA[dayIdx].modules[mi] || {}).words || [])[this.state.vocabWordIdx] || null;
    if (collected === answer.toLowerCase()) {
      this._wrongTryClear(spellKey);
      inputEls.forEach(function(el) {
        el.classList.add('correct');
        el.classList.remove('wrong');
        el.disabled = true;
      });
      this.state.vocabScore++;
      this._playCorrectSound();
      if (resultDiv) {
        resultDiv.innerHTML = '<div class="spell-result-word">' + fullWord + '</div><div class="spell-result-phonetic">🔊 ' + fullWord + '</div>';
      }
      this.speak(fullWord);
      // v106：拼对之后停 900ms 就走（原来 1500ms），同 _checkVocabAnswer 的理由。
      setTimeout(() => this.nextVocabStage(mi, dayIdx, wordCount, stageCount), 900);
    } else {
      inputEls.forEach(function(el) {
        el.classList.add('wrong');
        el.classList.remove('correct');
        el.value = '';
      });
      this._playWrongSound();
      // 拼写错了，单词进复习队列（v89）
      if (fullWord) this._reviewAdd(fullWord);
      if (resultDiv) {
        var hintText = answer.length === 1 ? '还差一个字母，再试一次' : '还差 ' + answer.length + ' 个字母，再试一次';
        var attemptS = this._wrongTryBump(spellKey);
        var lines = ['<div style="color:var(--danger);font-size:max(calc(13px*var(--fs-sm)),var(--fs-sm-min));margin-top:8px">❌ ' + hintText + '</div>'];
        // v107：拼写题同样是"记词"，答错就给围绕词义的提示，而不是干说一句
        // "还差几个字母" —— 孩子缺的往往不是字母个数，是"这是哪个词"。
        // 答错两次起再补上我们学过的中文例句，但**始终不给整词**（要他打出来）。
        if (spellWord && spellWord.hint_cn) {
          lines.push('<div class="fs-12" style="margin-top:4px">💡 ' + spellWord.hint_cn + '</div>');
        }
        if (attemptS >= 2 && spellWord && spellWord.example_cn) {
          lines.push('<div class="fs-12" style="margin-top:2px">📖 我们学过的一句话：「' + spellWord.example_cn + '」</div>');
        }
        resultDiv.innerHTML = lines.join('');
      }
      setTimeout(function() {
        inputEls.forEach(function(el) {
          el.classList.remove('wrong');
        });
        if (inputEls[0]) inputEls[0].focus();
      }, 600);
    }
  },

  nextVocabStage(mi, dayIdx, wordCount, stageCount) {
    const m = HOMEWORK_DATA[dayIdx].modules[mi];
    this.state.vocabStage++;
    if (this.state.vocabStage >= stageCount) {
      // v136：这个词的最后一个阶段走完了 —— 记下"第几个词学完了"，
      // 底部「下一个单词」就靠它亮。见 _vocabFootLocked。
      this.state.vocabDoneIdx = this.state.vocabWordIdx;
      this.state.vocabStage = 0;
      this.state.vocabWordIdx++;
    }
    this.state.vocabMi = mi;
    this._savePos(dayIdx);          // 阶段/词一往前走就落盘，重登录接着这一屏
    const el = document.getElementById('vocab-game-' + mi);
    if (el) el.innerHTML = this.renderVocabStage(m, mi, dayIdx);
    // Auto-focus spell input if present
    if (this._spellFocusId) {
      var focusId = this._spellFocusId;
      this._spellFocusId = null;
      setTimeout(function() {
        var inp = document.getElementById(focusId);
        if (inp) inp.focus();
      }, 200);
    }
  },

  // ====== Student Voice Recording (Recorder -> 16kHz WAV -> Workers AI) ======
  // NO machine TTS — student records their own voice, system analyzes volume for auto-scoring

  // Start recording a letter — NO machine audio, just microphone
  // Skip to the next word in the vocabulary game; once the words run out,
  // hand over to the stage and move to the next question.
  nextVocabWord(mi, dayIdx) {
    var m = HOMEWORK_DATA[dayIdx] && HOMEWORK_DATA[dayIdx].modules[mi];
    if (!m || !m.words) { this.nextStep(); return; }
    // v136：这个词没学完，就别想跳到下一个词 —— 页面上的按钮是灰的，
    // 这里再挡一道（旧缓存页面里的按钮、或程序化调用绕不过去）。
    if (this._vocabFootLocked(mi, dayIdx)) {
      this.showToast('先把这个词学完，再点下一个单词', 'warn');
      return;
    }
    if (this.state.vocabWordIdx >= m.words.length - 1) {
      // 最后一个词学完了 → 直接进下一屏。顺手把"学完了"记下来，
      // 万一孩子退回来，底部按钮不会又变成灰的。
      this.state.vocabDoneIdx = this.state.vocabWordIdx;
      this.nextStep();
      return;
    }
    // 拼读阶段（逐字母/音节）没读完、或还有字母没读对，都不放行 —— 双保险：
    // 按钮本身 disabled，这里再挡一道（防止旧缓存页面里的按钮、或程序化
    // 调用绕过去）。v93 起加了 allOk；v119 起再加 contDone（连起来读过一遍）。
    var sp0 = this._spell;
    if (!this.isTeacher() && sp0 && sp0.mi === mi) {
      if (!sp0.finished || sp0.allOk === false) {
        this.showToast('还有字母没读对，按住红色的格子再读一次', 'warn');
        return;
      }
      if (sp0.contDone !== true) {
        this.showToast('先把字母和单词连着读一遍，才能到下一个单词', 'warn');
        return;
      }
    }
    this.state.vocabDoneIdx = this.state.vocabWordIdx;   // v136：这个词学完了
    this.state.vocabWordIdx++;
    this.state.vocabStage = 0;
    this.state.vocabMi = mi;
    this._savePos(dayIdx);          // 点「下一个单词」立刻记位置（不用等做完）
    var el = document.getElementById('vocab-game-' + mi);
    if (el) el.innerHTML = this.renderVocabStage(m, mi, dayIdx);
    this._syncVocabFootLabel(mi, dayIdx);
  },

  // 词汇游戏底部那颗按钮该不该锁（v136）。
  //
  // "这个词学完了"有两条路都算数：
  //   ① 拼读那一屏：每个格子读对 + 整词 + 连起来读一遍（_spell 三个条件）
  //      —— 这是旧版本就在用的判据，保留；
  //   ② 这个词的所有阶段都走完了（vocabDoneIdx）。
  // 以前只有 ①，而 _spell 由 renderVocabStage 在每屏开头清成 null、只有在
  // 拼读屏才重新赋值 —— 「看图选词」「选释义」两屏的底部按钮等于没门，
  // 孩子一张图都不用点就能一路「下一个单词」点到头，整个词汇模块被跳过去
  // （家长 2026-10-17：「题没做完，下一题又能开始做了」）。
  _vocabFootLocked(mi, dayIdx) {
    // v138：老师预览也照锁 —— 预览要验的就是"能不能不做就往前走"。
    // v225：学生端没有跳过键；老师预览有「跳过本题（老师）」可快进。
    var m = HOMEWORK_DATA[dayIdx] && HOMEWORK_DATA[dayIdx].modules[mi];
    if (!m || !m.words) return false;
    var wIdx = this.state.vocabWordIdx;
    if (wIdx >= m.words.length) return false;              // 全学完的完成页
    var sp = this._spell;
    if (sp && sp.mi === mi && sp.finished && sp.allOk !== false && sp.contDone === true) {
      return false;                                        // 拼读这一关过了
    }
    if (this.state.vocabDoneIdx >= wIdx) return false;      // 这个词已经学完
    return true;
  },

  // Last word in the game? Then the button really is 下一题.
  _syncVocabFootLabel(mi, dayIdx) {
    var m = HOMEWORK_DATA[dayIdx] && HOMEWORK_DATA[dayIdx].modules[mi];
    var btn = document.getElementById('stage-next-' + mi);
    if (!m || !m.words || !btn) return;
    var last = this.state.vocabWordIdx >= m.words.length - 1;
    btn.textContent = last ? '下一题' : '下一个单词';
    // v93：全部字母读对；v119：连起来读通过；v136：当前这个词整个学完。
    // 老师预览不锁。_finishSpell / nextVocabStage 完成后都会再调到这里。
    btn.disabled = this._vocabFootLocked(mi, dayIdx);
  },

  // Every word picture is a play button. Children reach for the picture, not
  // for a separate speaker icon next to it.
  _wordImage(word, big) {
    var w = String(word.word || '').replace(/'/g, "\\'");
    return '<div class="vocab-emoji-card tap-speak"'
         + (big ? ' style="width:100px;height:100px;font-size:max(calc(52px*var(--fs)),var(--fs-min))"' : '')
         + ' onclick="App.speak(\'' + w + '\')" title="点一下听发音"'
         + ' role="button" aria-label="听 ' + w + ' 的发音">'
         + word.emoji + '<span class="tap-speak-badge"><svg class="icon icon-sm"><use href="#i-sound"/></svg></span></div>';
  },

  // Punctuation ends a sentence. Abbreviations would trip this up, but the
  // passages are graded readers — plain sentences, no "Dr." or "e.g.".
  _splitSentences(text) {
    // v135 两处修正（都来自真实课文的踩坑）：
    // ① 引号结尾："…colour." Amy wants…" —— 句号在引号**里面**，
    //    原来的 lookbehind（只认 [.!?]）在引号后切不开，两句粘成一句，
    //    中英句数永远对不上（WEEK2 周六撞过）。lookbehind 放宽到 [.!?]["']?。
    // ② 缩写点："His science teacher, Mr. Brown, encourages…" —— "Mr." 的点
    //    被当成句号，一句劈成两句（WEEK1 周三撞过）。切完之后把以缩写结尾的
    //    碎片并回前一段。
    const parts = String(text || '')
      .replace(/\s+/g, ' ')
      .split(/(?<=[.!?]["']?)\s+(?=[A-Z0-9"“'])/)
      .map(function(x) { return x.trim(); })
      .filter(function(x) { return x.length > 1; });
    // \b 必须有：否则 "coast." 尾部的 "st" 会被当成缩写 "St."（大小写不敏感），
    // 一整句并进前一句 —— 第一版就栽在这里。
    const ABBR = /(?:\b(?:Mr|Mrs|Ms|Dr|St|Prof|Sr|Jr|vs|etc))\.?$/i;
    const out = [];
    for (let i = 0; i < parts.length; i++) {
      if (out.length && ABBR.test(out[out.length - 1])) {
        out[out.length - 1] += ' ' + parts[i];
      } else {
        out.push(parts[i]);
      }
    }
    return out;
  },

  // ===== 完形填空的空位（v126）===========================================
  //
  // 完形填空的题干是 "4___" 这种编号，孩子要听的是**它所在的那句课文**。
  // 麻烦在于同一句里可能挖了好几个空（今天的 "You 4___ take care of it, and
  // it will make you 5___."），以前把空读作 blank，孩子听到的是
  // "You blank take care of it... blank" —— 完全不成句，也不知道该填哪儿。
  //
  // 现在统一：找到这个空所在的句子，把**这一句里所有的空**都用它们的正确
  // 答案填好，朗读的是填满后的完整句子。孩子听到的就是一句正常的话。
  // 空位编号本身的空（"4___" 里那个 4）不单独念。
  _clozeAnswerOf(q) {
    if (!q) return '';
    if (q.options && typeof q.answer === 'number' && q.options[q.answer] != null) {
      return String(q.options[q.answer]).trim();
    }
    if (q.answer != null && typeof q.answer === 'string') return q.answer.trim();
    return '';
  },

  // 题干 "4___" / "___" / "3 ____" 里那个空位标记（含前面的编号），
  // 以及它前面紧挨着的数字（"4" + "___"），用于在课文里定位。
  _clozeMarker(q) {
    const m = String((q && q.question) || '').match(/(\d*)\s*(_{2,})/);
    if (!m) return null;
    return { full: m[0], num: m[1] || '', blanks: m[2] };
  },

  // 一个模块里所有的空位，按它们在 passage 里出现的先后排好，带上各自的
  // 正确答案。返回 [{ num, raw, answer, qIdx }]。raw 是课文里那一小段标记
  // （"4___"），用于 replace。
  _clozeBlanks(m) {
    if (!m || m.type !== 'cloze' || !Array.isArray(m.questions)) return [];
    const self = this;
    const out = [];
    m.questions.forEach(function(q, qi) {
      const mk = self._clozeMarker(q);
      if (!mk) return;
      out.push({ num: mk.num, raw: mk.full, answer: self._clozeAnswerOf(q), qIdx: qi });
    });
    return out;
  },

  // 这句课文里都有哪些空（按下标比对，比字符串匹配稳）。
  _clozeSentenceOf(m, q) {
    const mk = this._clozeMarker(q);
    if (!mk || !m || !m.passage) return null;
    const sents = this._splitSentences(m.passage);
    // 先按「这句话里含有这个空位标记」找；找不到再用编号回退匹配。
    let hit = sents.filter(function(s) { return s.indexOf(mk.full) >= 0; })[0];
    if (!hit && mk.num) {
      hit = sents.filter(function(s) {
        return new RegExp('\\b' + mk.num + '\\s*_{2,}').test(s);
      })[0];
    }
    return hit || null;
  },

  // 把一句话里**所有的空**都填上正确答案，得到可以直接朗读 / 显示的完整句。
  // 已经答过的空用孩子当时的答案（对错都算，错题回顾才看得到他写了什么）；
  // 没答过的用正确答案 —— 示范朗读要读对的。
  _clozeFillSentence(m, sentence, preferPicked) {
    if (!sentence) return '';
    const blanks = this._clozeBlanks(m);
    let s = sentence;
    for (const b of blanks) {
      if (s.indexOf(b.raw) < 0) continue;
      let fill = b.answer;
      if (preferPicked) {
        const picked = this._pickedClozeAnswer(m, b);
        if (picked) fill = picked;
      }
      if (!fill) continue;
      s = s.replace(b.raw, fill);
    }
    // 兜底：还有没填上的空（数据里标记写法和题干对不上），一律抹掉那个
    // 编号+下划线，别留下 "4___" 或者 "blank" 给孩子听。
    s = s.replace(/\d*\s*_{2,}/g, ' ');
    return s.replace(/\s+/g, ' ').replace(/\s+([,.!?;:])/g, '$1').trim();
  },

  // 孩子在这道空上选过什么（答对答错都返回），没有就返回空串。
  _pickedClozeAnswer(m, b) {
    try {
      const mi = this.state.currentModuleIdx;
      const rec = this.state.answers && this.state.answers[this.state.currentDay]
                && this.state.answers[this.state.currentDay][mi];
      if (!rec) return '';
      const a = rec[b.qIdx];
      if (!a || a.picked == null) return '';
      if (m.questions[b.qIdx].options) {
        const o = m.questions[b.qIdx].options[a.picked];
        return o == null ? '' : String(o).trim();
      }
      return String(a.picked).trim();
    } catch (e) { return ''; }
  },

  // 把完形填空的题目按"所在课文句子"分组（v126）。同一句里的多个空
  // 归成一组，孩子一屏做完：这是今天第 4、5 空同句的根治办法。
  // 找不到所在句的题各自成一组，保证一题都不会漏。
  _clozeQuestionGroups(m) {
    if (!m || m.type !== 'cloze' || !Array.isArray(m.questions)) return [];
    const self = this;
    const groups = [];
    const bySentence = {};
    m.questions.forEach(function(q, qi) {
      const sent = self._clozeSentenceOf(m, q);
      const key = sent || ('__solo_' + qi);
      if (!bySentence[key]) { bySentence[key] = []; groups.push(bySentence[key]); }
      bySentence[key].push(qi);
    });
    return groups;
  },

  // Pair each English sentence with its Chinese counterpart — but only when
  // the two really line up. Across the current passages 4 of 5 match; one has
  // 8 English sentences against 7 Chinese, because a translator merged two.
  // Pairing by index there would show the wrong reference answer, which is
  // worse than showing none, so that passage keeps whole-passage translation.
  _pairSentences(m) {
    if (!m || !m.passage || !m.passage_cn) return null;
    const en = this._splitSentences(m.passage);
    let cn = String(m.passage_cn).replace(/\s+/g, '')
      .split(/(?<=[。！？])/).map(function (x) { return x.trim(); })
      .filter(function (x) { return x.length > 1; });
    // v135：中文句数多于英文时，先把"说话尾缀"并回前一句再比。
    // 英文把引语和说话人写在同一句 —— "Dolphins!" she shouted. ——
    // 中文按标点切却是「海豚！」「她喊道。」两段，句数永远对不上，
    // 整篇就退化成"一口气翻全文"（老师原话：学生会有压力）。
    // 尾缀的特征：≤8 个字、以 说/喊/问/答/叫/笑/叹/道 类动词收尾，
    // 短到不像一句独立的话（WEEK3 周六撞过）。
    if (en.length && cn.length > en.length) {
      const merged = [];
      for (let i = 0; i < cn.length; i++) {
        const f = cn[i];
        if (merged.length && f.length <= 8 && /(说|喊|问|答|叫|笑|叹|道)[。！？]?$/.test(f)) {
          merged[merged.length - 1] += f;
        } else {
          merged.push(f);
        }
      }
      cn = merged;
    }
    if (!en.length || en.length !== cn.length) return null;
    return en.map(function (e, i) { return { en: e, cn: cn[i] }; });
  },

  // ===== Reading: translate a sentence aloud =====
  renderTranslateStep(m, mi, si, dayIdx) {
    const pairs = this._pairSentences(m);
    const pair = pairs && pairs[si];
    if (!pair) return '<div class="card text-center text-sub">这篇课文暂不支持逐句翻译</div>';
    Recorder.warmUp(); Api.warmup();

    let html = '<div class="sent-step hold-zone">';
    html += '<div class="sent-progress">翻译 ' + (si + 1) + ' / ' + pairs.length + ' 句</div>';
    // 同阅读逐句：词可点（查意思），整句听英文改由下面的按钮承担。
    html += '<div class="sent-text sent-words">' + this._wordSpans(pair.en) + '</div>';
    // v173（家长 2026-10-30）：进屏系统自己读，不用孩子点（见 _autoSpeakTranslate）
    html += '<div class="sent-tip">👆 点单词看中文意思 · 英文会自动读，想再听就点下面的按钮</div>';
    html += '<div class="sent-listen">'
         + this._gateListenHtml(this._gid('trsg', mi, si), pair.en, '🔊 再听一遍') + '</div>';
    // v171（家长 2026-10-30 下午）：译文**不再**一说了就常驻 —— 那样孩子会
    // 照着念，等于没思考。现在只有"这一遍没到 60 分"才把参考译文摆出来让
    // 他背；背好了点按钮重说，录音一开始这块会立刻藏起来（_trBlind）。
    this._trMemo = this._trMemo || {};
    const memoKey = 'tr-' + this.state.currentDay + '-' + mi + '-' + si;
    const needMemo = !!this._trMemo[memoKey];
    if (needMemo) {
      html += '<div class="tr-block tr-inline" id="trs-memo-' + mi + '-' + si + '">'
           + '<div class="tr-label">📖 参考译文（背一背，背好再点按钮）</div>'
           + '<div class="tr-text ref">' + pair.cn + '</div></div>';
    }
    html += '<div class="sent-hint">英文已经自动读过，听完想清楚意思，再点按钮说中文'
         + (needMemo ? ' · 说的时候答案会藏起来' : '') + '</div>';
    // v137：先说中文也得先听英文。家长 2026-10-17：「按住说中文的时候，
    // 之前是要点一下英文听完，然后去说中文，现在不点也能直接说」——
    // 这一屏的听入口有 data-gate，但"按住说中文"这颗按钮一直没挂门，
    // 于是孩子可以跳过听力直接把中文蒙一遍。现在挂同一个 gid：
    // 听完那句英文（_gateUnlock）按钮才摘锁，没听就按住会被 _gateNudge
    // 拦下来，并闪一下上面那颗「听整句英文」。
    // v173：进屏自动朗读，读完立刻 _gateUnlock —— 门还在，但不再需要孩子点。
    html += '<button class="word-read-btn hold-target gate-locked" id="trs-btn-' + mi + '-' + si + '"'
         + ' data-gate="' + this._gid('trsg', mi, si) + '"'
         + ' data-nudge="🔊 先听一遍这句英文，再用中文说意思"'
         + ' onpointerdown="App._translateSentence(event,' + mi + ',' + si + ')"'
         + ' oncontextmenu="return false">'
         + (needMemo ? '🎤 我背好了，再说一遍' : '🎤 点一下说中文') + '</button>';
    html += '<div id="trs-status-' + mi + '-' + si + '"></div>';
    html += '<div id="trs-result-' + mi + '-' + si + '"></div>';
    html += '</div>';
    return html;
  },

  _translateSentence(ev, mi, si) {
    const self = this;
    const m = HOMEWORK_DATA[this.state.currentDay].modules[mi];
    const pair = (this._pairSentences(m) || [])[si];
    if (!pair) return;
    const btn = document.getElementById('trs-btn-' + mi + '-' + si);
    const status = document.getElementById('trs-status-' + mi + '-' + si);
    // v171：门还没开（没听英文）就什么都别动 —— 别把答案先藏了又不录。
    if (btn && btn.classList.contains('gate-locked')) return;
    if (btn) btn.classList.add('reading');

    // v163 一键录音：第一下开始，再点一下结束。
    if (this._holdKey === 'trs-' + mi + '-' + si) return this._holdEnd();
    // v171（家长 2026-10-30）：开录的这一刻先把答案遮住 —— 家长原话
    // 「在录的过程中，把译文隐藏起来」，孩子只能靠自己想出来的说。
    this._trBlind('trs', mi, si);
    this._holdToggleNext = true;
    this._holdStart(ev, 'trs-' + mi + '-' + si, '这句的意思', status, function (out, text) {
      // 孩子说的是中文 —— 必须用多语种模型识别
      if (btn) btn.classList.remove('reading');
      if (!out) { self._trRestore(); return; }
      const heard = text ? self._toSimplified(text) : '';
      // v139：出声了就算数。识别端没回话（晚高峰吐空）不再让孩子重说。
      self._micNote(out, 'v148');
      const voiceOk = !heard && self._judgeSilence(out).voiceOk;
      const r = self.scoreTranslation(pair.cn, heard);

      // v171：<60 分 → 记成"要背"；达标 → 清掉标记（下次进来不再剧透）。
      // v170 的"无论对错都出参考译文"仍然保留（结果区里给对照），但译文
      // 不再常驻在说话按钮上方。
      const below = !!heard && r.score < self.PASS_SCORE;
      self._trMemo = self._trMemo || {};
      const mk = 'tr-' + self.state.currentDay + '-' + mi + '-' + si;
      if (below) self._trMemo[mk] = true; else delete self._trMemo[mk];

      let html = '<div class="spell-summary">';
      html += '<div class="ss-head"><span class="ss-score">'
           + (heard ? r.score : (voiceOk ? '✓' : '—')) + '</span>'
           + '<span class="ss-label">' + (heard ? '意思覆盖 ' + r.covered + '/' + r.total + ' 字'
                                                : (voiceOk ? self.VOICE_PASS_LABEL
                                                           : '这次没录到声音，再说一次')) + '</span></div>';
      if (heard) {
        html += '<div class="tr-block"><div class="tr-label">你说的</div>'
             + '<div class="tr-text">' + heard + '</div></div>';
      }
      html += '<div class="tr-block"><div class="tr-label">'
           + (below ? '参考译文（先背一背）' : '参考答案') + '</div>'
           + '<div class="tr-text ref">' + pair.cn + '</div></div>';
      if (out.samples) {
        const joined = Recorder.join([out.samples], 0);
        if (joined) html += '<audio controls src="' + URL.createObjectURL(joined.blob)
                         + '" style="width:100%;max-width:280px;height:32px"></audio>';
      }
      if (below) {
        html += '<div class="tr-memo-tip">📖 这一遍 ' + r.score + ' 分，还没到 ' + self.PASS_SCORE
             + ' 分。先背一背上面的参考译文，背好了再点「🎤 我背好了，再说一遍」——'
             + '录音的时候答案会藏起来，要靠自己说出来。</div>';
      }
      html += '</div>';
      const slot = document.getElementById('trs-result-' + mi + '-' + si);
      if (slot) { slot.style.display = ''; slot.innerHTML = html; }
      if (status) status.innerHTML = '';
      // 按钮跟着状态走：没达标 → 变成"我背好了，再说一遍"。
      if (btn) btn.textContent = below ? '🎤 我背好了，再说一遍' : '🎤 点一下说中文';

      // v221（Harvey 平板 2026-11-21 卡在第 19 题）：阅读理解逐句翻译原来
      // 只有 >=60 分才放行，而第 19 题是「海水用非常大的重量压着潜水器，
      // 就像一头大象站在一张小桌上」这种长比喻句，LCS 覆盖率天然偏低；
      // 孩子反复说也过不了，底部「下一句」永远灰着，一整天的打卡就停在
      // 这一屏。现在与完形填空逐句翻译统一口径：
      //   · 有声音但识别端没回话 → 放行（v148 原有）
      //   · 40~60 分（soft，意思差一点）→ 放行，参考译文照样给
      //   · 只有"出入太大 / 完全没录到"才要求重说，且连续两次自动放行
      const band = self._transBand(heard ? r.score : 0, !!heard);
      let okSpeak = voiceOk ? true : (heard ? band !== 'hard' : false);
      const failKey = 'tr-' + self.state.currentDay + '-' + mi + '-' + si;
      self._trFail = self._trFail || {};
      if (!okSpeak) {
        self._trFail[failKey] = (self._trFail[failKey] || 0) + 1;
        if (self._trFail[failKey] >= 2) okSpeak = true;   // 绝不把孩子锁死在一题上
      } else {
        delete self._trFail[failKey];
      }
      const passed = okSpeak ? self._gateStep(self.TRANS_PASS, true)
                             : self._gateStep(0, false);
      if (slot && !passed) {
        slot.insertAdjacentHTML('beforeend', self._retryHint(false, !!heard));
      } else if (okSpeak && slot && band === 'soft') {
        slot.insertAdjacentHTML('beforeend',
          '<div class="retry-hint" style="color:#8A6D3B">意思差不多，回头再练一遍这句～</div>');
      }

      if (heard) {
        Api.submitSpeakingScore({
          studentId: self._myStudentId(), dayIdx: self.state.currentDay,
          moduleIdx: mi, itemIdx: si, round: 1, type: 'translate-sentence',
          label: pair.en, score: r.score, spoken: heard, source: 'asr',
        });
      }
    }, true, 'zh');
  },

  // ===== v171：录音时"遮答案" ===========================================
  //
  // 家长 2026-10-30：「翻译是个大文章，要求孩子们要学会独立思考。说一遍
  // 没说对，或者是随便点一下就被看译文其实没有起到作用……在录的过程中，
  // 把译文隐藏起来。然后如果没说对，低于 60 分，让孩子们背一背。」
  //
  // 所以：开录那一刻把「背一背」块和上一次的结果区一起收起来 —— 想说就得
  // 自己记住，不能照着屏幕念。评分完再把结果区放回来（display 复原），
  // 屏上该显示什么由评分结果决定。
  _trBlind(prefix, mi, si) {
    const memo = document.getElementById(prefix + '-memo-' + mi + '-' + si);
    if (memo) memo.style.display = 'none';
    const slot = document.getElementById(prefix + '-result-' + mi + '-' + si);
    if (slot) slot.style.display = 'none';
  },

  // 录音没开始 / 没录上时把遮起来的块放回原样（不然译文就永久消失了）。
  _trRestore() {
    try {
      const nodes = document.querySelectorAll('[id*="-memo-"],[id*="-result-"]');
      for (let i = 0; i < nodes.length; i++) nodes[i].style.display = '';
    } catch (e) {}
  },

  // A step is cleared only when the child actually got it. Below the mark
  // they are asked to try again instead of being able to click past it.
  PASS_SCORE: 60,

  // ===== v139：本地"到底有没有出声"判定 ===================================
  //
  // 家长 2026-10-17：「明明按住说得很清楚，他偏说没听清，孩子要重复四五遍」。
  //
  // 根子在**把"识别端没回话"当成了"孩子没读"**。识别端（阿里云/whisper）在
  // 晚高峰会偶发吐空 —— 音频完整传上去了，模型一个字都没产出。以前这个空结果
  // 被当成"没过"，孩子只能一遍遍重读，可他明明每遍都读对了。这就是最伤兴趣
  // 的那件事：不是他不行，是系统听不见。
  //
  // 现在多一把尺子：录音本身在本地就有波形，可以直接量"这一段里有没有人声、
  // 有多长"。只要量到确实出了声，就绝不判他重来 —— 该给的分给分，该放的行
  // 放行，录音留给老师听。真正没出声（误触、麦克风没开）才提示再来一次。
  //
  // 阈值取的是"有人声"的量级：麦克风开了 AGC，正常说话峰值 0.1~0.5，
  // 安静房间底噪在 0.01 上下。v143 把门槛从 0.02/0.2 秒抬到 0.05/0.35 秒，
  // 并要求"有声帧占一定比例"—— 家长 2026-10-19：「孩子什么都没做，只是偷了
  // 个懒」也能过。以前一声咳嗽、一阵风声（0.2 秒超过 0.02）就算读过。
  VOICE_MIN_PEAK: 0.05,
  VOICE_MIN_SEC: 0.35,
  // 有声帧至少占全段这么一点。零星咔嗒声占比极低，正常说话远高于它。
  //
  // v147（家长 2026-10-20）：原来卡 18%，手机上误杀太多 —— 手机麦克风增益
  // 差异极大，华为/UC 里同一句话的峰值可能只有 0.06～0.09，落在阈值之上
  // 的帧本来就少，加上起手那几百毫秒没录到（v147 之前的真问题），占比一算
  // 就掉到 10% 以下，孩子读得再对也被判"没录到声音"。现在只降到 8%：
  // 仍能挡住"一下咔嗒声 + 长静音"，但正常朗读不会再被冤枉。
  VOICE_MIN_RATIO: 0.08,

  // minSec：这一段至少要"真出声"多久。整句跟读按词数算（见 _minVoiceSec），
  // 单词朗读给固定的小值。不传就用默认 0.45 秒。
  //
  // v148（家长 2026-10-20：红米 note 9 5G 特别容易判"没录到声音"）：
  // 有些机型（千元机居多）会把 AudioContext 要的 16k 直接降成 8k —— 4kHz 以上
  // 的频带全丢，孩子读的 /s/ /f/ /θ/ 全靠那一段，能量整体小一截，于是同一句
  // 在小米 11/13 上能过、在红米上过不了。录音器现在会量出这段的"体质"
  // （out.health.lowRate），**只在设备确实降采样时才放宽**，不搞全局降标准。
  _voiceOk(out, minSec) {
    if (!out) return false;
    const need = (typeof minSec === 'number' && minSec > 0) ? minSec : this.VOICE_MIN_SEC;
    const health = out.health || null;
    const lowRate = !!(health && health.lowRate);
    // 削波（波形顶到天花板）的录音峰值恒为 ~1、且大量采样都"够响"，
    // 但它恰恰是最脏的一段 —— 不能因为响就放行，反而要更严。
    const th = lowRate ? this.VOICE_MIN_PEAK * 0.5 : this.VOICE_MIN_PEAK;
    const ratioNeed = lowRate ? this.VOICE_MIN_RATIO * 0.6 : this.VOICE_MIN_RATIO;
    const s = out.samples;
    if (s && s.length) {
      let peak = 0, voiced = 0;
      for (let i = 0; i < s.length; i++) {
        const v = s[i] < 0 ? -s[i] : s[i];
        if (v > peak) peak = v;
        if (v > th) voiced++;
      }
      if (peak < th || !voiced) return false;
      if (voiced / s.length < ratioNeed) return false;   // 太稀疏 → 不是说话
      return voiced / (Recorder.TARGET_RATE || 16000) >= need;
    }
    // 只留了 meta 的路径（片段已经被收走）：退化成 peak + 时长两个数。
    const peak = Number(out.peak) || 0;
    const dur = Number(out.duration) || 0;
    return peak >= th && dur >= need;
  },

  // v208：点一下开始、读完再点一下结束的模式，两次点击之间至少要隔这么久。
  // 双击无论多快都过不了这道闸，也不再有机会进入「有声音就算过」的兜底。
  MIN_READ_MS: 900,

  // 一整句要读多久才算"读过了"？0.16 秒/词，夹在 0.5~2.5 秒之间。
  // 孩子整句读下来通常远超这个数；随便哼一声远不到。
  _minVoiceSec(sentence) {
    const words = (this._tokens ? this._tokens(String(sentence || '')) : []).length || 1;
    return Math.max(0.5, Math.min(2.5, 0.16 * words));
  },

  // 整句跟读/口语那两条路只在 _spClipSamples / _spClipMeta 里留着这一段。
  _lastClipVoiceOk(minSec) {
    // v208：这一遍是被双击打断的假录音，不许靠「有声音」判过。
    if (this._spClipMeta && this._spClipMeta.bad) return false;
    if (this._spClipSamples && this._spClipSamples.length) {
      return this._voiceOk({ samples: this._spClipSamples, peak: (this._spClipMeta || {}).peak }, minSec);
    }
    const meta = this._spClipMeta || {};
    return this._voiceOk({ peak: meta.peak, duration: meta.duration, health: meta.health }, minSec);
  },

  // 出声了但识别端没给文本 —— 这一条统一的说法。**不再出现"没听清"。**
  VOICE_PASS_LABEL: '✅ 过（这段朗读已经存下来了）',

  // ==========================================================================
  // v148：录音"体质"上报 + 兜底判定的共享逻辑
  // ==========================================================================
  //
  // 家长 2026-10-20 的原话值得抄在这里，因为它定义了什么叫"修好了"：
  //   「说改了，结果还是没有太大的改善，我很生气！…孩子已经很用心在读了，
  //     每字每句都在卡着，然后过不去。并且有时候录出来的声音是很渣的、
  //     很嘈杂的，这是为什么？」
  //
  // 前几版治的是"门槛"，这一版治的是**设备**：红米 note 9 5G 这一档机器会把
  // 16k 采样降成 8k、会掉帧、会削波。这三个都能从样本里量出来（recorder.js
  // 的 _micHealth），量出来之后就有两件事可做：
  //
  //   ① 判定用设备自己的基准，而不是全系统一把尺（见 _voiceOk 的 lowRate 分支）；
  //   ② 确实录到人声就放行，不再让孩子为"识别端空手"重读 —— 这一条以前只散落
  //      在各个页面里各写一遍，现在收成一个函数，谁漏了都看得见。
  //
  // 顺带把每次录音的体质记进 Api.perfEnd，以后家长再说"就这个手机有问题"，
  // 直接查后台就知道是 8k 还是削波，不用再猜。

  // 这一段的设备是否"先天吃亏"（降采样）。
  _micLowRate(out) {
    return !!(out && out.health && out.health.lowRate);
  },

  // 削波严重：波形顶到天花板。这种录音"听着响"，其实是最脏的一段 ——
  // 识别模型在这种波形上最容易吐空。提示孩子离远一点比让他重读有用。
  _micClipping(out) {
    return !!(out && out.health && out.health.clipRatio > 0.02);
  },

  // 录完一按的统一体检：把体质记进性能样本（只记数值，不记内容）。
  _micNote(out, where) {
    if (!out || !out.health) return;
    try {
      Api.perfEnd({
        kind: 'mic',
        at: where || '',
        rate: out.health.srcRate,
        clip: Math.round(out.health.clipRatio * 1000) / 1000,
        drop: out.health.dropouts,
        voiced: Math.round(out.health.voicedRatio * 100),
      });
    } catch (e) {}
  },

  // 削波时的提示语：不说"你没读清"，说"设备这边太响了"。
  _clipHintHtml() {
    return '<div class="rf-tip">🎤 这次录音有点"爆音"（离嘴太近了），稍微离远一点点再读，会更清楚。</div>';
  },

  // --------------------------------------------------------------------------
  // 唯一一个"要不要判孩子重读"的出口。
  //
  // 以前每个页面各写一行 `const voiceOk = !text && self._voiceOk(out)`，
  // 于是一个页面补了兜底、另一个页面忘了补，家长就会觉得"这里好了那里没好"。
  // 现在全部走这一个函数，判定口径只有一处：
  //
  //   · 有识别文本          → 交给逐词打分（不在这里管）
  //   · 没文本，但确实有人声 → **放行**（孩子读得对不对不该由识别端的空结果决定）
  //   · 没文本，也没人声     → 才让孩子重读
  //
  // 第三档才允许提示"再读一次"，而且提示语要说清是"没听到声音"而不是
  // "你没读清" —— 家长最生气的就是被系统倒打一耙。
  _judgeSilence(out, minSec) {
    // v208：被双击 / 连点打断的那一遍，录音再响也不算读过。
    const bad = !!(out && out._holdBad);
    const heard = !bad && this._voiceOk(out, minSec);
    return {
      voiceOk: heard,
      clipping: heard && this._micClipping(out),
      lowRate: this._micLowRate(out),
    };
  },

  // 翻译三档（v126，家长定的松紧）：
  //   ≥60        过（跟阅读理解同一把尺）
  //   40 ~ 59    「错得不多」→ 把中文原文亮出来给他自己对照，仍然放行
  //   < 40       「出入太大」→ 必须重说一遍，不放行
  TRANS_PASS: 60,
  TRANS_SOFT: 40,

  // ===== 完形填空逐句翻译（v126）========================================
  //
  // 家长原话：「所有句子主读完了之后，要翻译每个句子……就像之前做阅读理解
  // 一样，每个句子点出来去翻译，然后每个句子的单词可以点一下出来中文意思，
  // 让学生自己先翻译。如果他翻译错了，就出来听力，就出来翻译的原文。错的
  // 不多的话，就错放过。如果错的太多，出入太大的话，就要重新读。」
  //
  // 完形填空的课文本身**没有** passage_cn（不像阅读理解是一句一句配好的
  // 中文），所以这里不能用 _pairSentences 那套。参考译文来自题目自带的
  // explanation_cn 汇总，或者模块上的 passage_cn（如果某天补上了）。
  renderClozeTransStep(m, mi, si, dayIdx) {
    const sents = this._splitSentences(m.passage);
    const sent = sents[si] || '';
    Recorder.warmUp(); Api.warmup();

    let html = '<div class="sent-step hold-zone">';
    html += '<div class="sent-progress">翻译 ' + (si + 1) + ' / ' + sents.length + ' 句</div>';
    // 空位在这句里 → 显示填好正确答案的完整句，孩子翻译的是完整的一句话。
    const shown = this._clozeFillSentence(m, sent, false) || sent;
    html += '<div class="sent-text sent-words">' + this._wordSpans(shown) + '</div>';
    html += '<div class="sent-tip">👆 点单词看中文意思 · 英文会自动读，想再听就点下面的按钮</div>';
    html += '<div class="sent-listen">'
         + this._gateListenHtml(this._gid('cqtrsg', mi, si), shown, '🔊 再听一遍') + '</div>';
    // v171（家长 2026-10-30）：同阅读逐句 —— 只有没到 60 分才把参考译文摆出来
    // 让他背；录音一开始这块就被 _trBlind 收起来，不能照着念。
    this._trMemo = this._trMemo || {};
    const refCnShown = this._clozeSentenceRefCn(m, si, sent);
    const needMemo = !!refCnShown
      && !!this._trMemo['cqtr-' + this.state.currentDay + '-' + mi + '-' + si];
    if (needMemo) {
      html += '<div class="tr-block tr-inline" id="cqtrs-memo-' + mi + '-' + si + '">'
           + '<div class="tr-label">📖 参考译文（背一背，背好再点按钮）</div>'
           + '<div class="tr-text ref">' + refCnShown + '</div></div>';
    }
    html += '<div class="sent-hint">英文已经自动读过，听完想清楚意思，再点一下按钮说中文'
         + '（说完再点一下结束）' + (needMemo ? ' · 说的时候答案会藏起来' : '') + '</div>';
    // v137：同上，完形填空的逐句翻译也要"先听英文，再说中文"。
    html += '<button class="word-read-btn hold-target gate-locked" id="cqtrs-btn-' + mi + '-' + si + '"'
         + ' data-gate="' + this._gid('cqtrsg', mi, si) + '"'
         + ' data-nudge="🔊 先听一遍这句英文，再用中文说意思"'
         + ' onpointerdown="App._translateClozeSentence(event,' + mi + ',' + si + ')"'
         + ' oncontextmenu="return false">'
         + (needMemo ? '🎤 我背好了，再说一遍' : '🎤 点一下说中文') + '</button>';
    html += '<div id="cqtrs-status-' + mi + '-' + si + '"></div>';
    html += '<div id="cqtrs-result-' + mi + '-' + si + '"></div>';
    html += '</div>';
    return html;
  },

  // 这句课文的参考中文。「弹原文」时用它。取不到就返回空串，此时只给
  // 分档提示、不亮参考译文。
  //
  // v127：完形填空的课文没有 passage_cn，唯一带中文的是题目上的
  // explanation_cn —— 而那是**解析**不是译文（"水很干净，人们能在里面钓鱼，
  // 用 catch（捕）。catch fish 意为捕鱼。"）。拿它当译文去和孩子说的中文做
  // LCS 比对，分数天然偏低，没挖空的句子更是**一个字都没有** → 孩子读得再
  // 清楚也判"出入太大"还被锁住（家长 2026-10-15 报的就是这个）。
  // 所以现在优先取数据里逐句写好的 CLOZE_SENTENCE_CN，解析只当最后兜底。
  _clozeSentenceRefCn(m, si, sentence) {
    if (!m) return '';
    // 1) 专为完形填空写的逐句译文（首选，教研口径，和 _splitSentences 对齐）
    const tbl = (typeof CLOZE_SENTENCE_CN !== 'undefined' && CLOZE_SENTENCE_CN)
      ? CLOZE_SENTENCE_CN[m.id] : null;
    if (tbl && tbl[si]) return tbl[si];
    // 2) 模块整体配了 passage_cn 且句数对得上 → 直接用这一句
    const pairs = this._pairSentences(m);
    if (pairs && pairs[si]) return pairs[si].cn;
    // 3) 这句里挖了空 → 用那个空的 explanation_cn（是解析，但总比没有强）
    const blanks = this._clozeBlanks(m).filter(function(b) {
      return sentence && sentence.indexOf(b.raw) >= 0;
    });
    if (blanks.length) {
      const q = m.questions[blanks[0].qIdx];
      if (q && q.explanation_cn) return q.explanation_cn;
    }
    // 4) 整篇 passage_cn 只有一句、句数对不上 → 当作整篇参考给出
    if (m.passage_cn && String(m.passage_cn).length) return String(m.passage_cn);
    return '';
  },

  _translateClozeSentence(ev, mi, si) {
    const self = this;
    const m = HOMEWORK_DATA[this.state.currentDay].modules[mi];
    const sents = this._splitSentences(m.passage);
    const raw = sents[si] || '';
    const shown = this._clozeFillSentence(m, raw, false) || raw;
    const refCn = this._clozeSentenceRefCn(m, si, raw);
    const btn = document.getElementById('cqtrs-btn-' + mi + '-' + si);
    const status = document.getElementById('cqtrs-status-' + mi + '-' + si);
    if (btn && btn.classList.contains('gate-locked')) return;   // v171：门没开别动屏幕
    if (btn) btn.classList.add('reading');

    // v163 一键录音：第一下开始，再点一下结束。
    if (this._holdKey === 'cqtrs-' + mi + '-' + si) return this._holdEnd();
    // v171：开录先把"背一背"块和上次结果遮住（同阅读逐句）。
    this._trBlind('cqtrs', mi, si);
    this._holdToggleNext = true;
    this._holdStart(ev, 'cqtrs-' + mi + '-' + si, '这句的意思', status, function(out, text) {
      if (btn) btn.classList.remove('reading');
      if (!out) { self._trRestore(); return; }
      const heard = text ? self._toSimplified(text) : '';
      const slot = document.getElementById('cqtrs-result-' + mi + '-' + si);
      // 没有参考译文就没法判分 —— 绝不能因此把孩子卡在"出入太大"里
      // （v127：家长报的"明明说得很清楚却判没听清、也没有下一题"就是
      //   这里的 refCn 为空导致的）。没参考 = 只要说了就算过。
      const canScore = !!refCn;
      // v139：确实出声了但识别端没回话 → 直接放行，不让孩子重说。
      self._micNote(out, 'v148');
      const voiceOk = !heard && self._judgeSilence(out).voiceOk;   // v148
      const r = canScore ? self.scoreTranslation(refCn, heard)
                         : { score: 0, covered: 0, total: 0 };
      const band = canScore ? self._transBand(heard ? r.score : 0, !!heard)
                            : (heard ? 'pass' : 'retry');

      // v171（家长 2026-10-30）：<60 分才记"要背"（背好了重说）；达标就清标记。
      const below = !!heard && canScore && r.score < self.PASS_SCORE;
      self._trMemo = self._trMemo || {};
      const mk = 'cqtr-' + self.state.currentDay + '-' + mi + '-' + si;
      if (below) self._trMemo[mk] = true; else delete self._trMemo[mk];

      let html = '<div class="spell-summary">';
      if (canScore) {
        html += '<div class="ss-head"><span class="ss-score">'
             + (heard ? r.score : (voiceOk ? '✓' : '—')) + '</span>'
             + '<span class="ss-label">'
             + (voiceOk ? self.VOICE_PASS_LABEL : self._transBandLabel(band, r)) + '</span></div>';
      } else {
        html += '<div class="ss-head"><span class="ss-score">'
             + ((heard || voiceOk) ? '✓' : '—') + '</span>'
             + '<span class="ss-label">'
             + ((heard || voiceOk) ? '说得不错，继续下一句' : '这次没录到声音，再说一次') + '</span></div>';
      }
      if (heard) {
        html += '<div class="tr-block"><div class="tr-label">你说的</div>'
             + '<div class="tr-text">' + heard + '</div></div>';
      }
      // v170：无论对错都亮参考 —— 家长 2026-10-30："无论对错，孩子们翻译完
      // 一遍之后都出来正确的译文"。过了也让他看到标准说法。
      if (refCn) {
        html += '<div class="tr-block"><div class="tr-label">' + (band === 'pass' ? '参考译文' : (band === 'soft' ? '参考答案' : '原文（照着说一遍）'))
             + '</div><div class="tr-text ref">' + refCn + '</div></div>';
      }
      if (out.samples) {
        const joined = Recorder.join([out.samples], 0);
        if (joined) html += '<audio controls src="' + URL.createObjectURL(joined.blob)
                         + '" style="width:100%;max-width:280px;height:32px"></audio>';
      }
      if (below) {
        html += '<div class="tr-memo-tip">📖 这一遍 ' + r.score + ' 分，还没到 ' + self.PASS_SCORE
             + ' 分。先背一背上面的参考译文，背好了再点「🎤 我背好了，再说一遍」——'
             + '录音的时候答案会藏起来，要靠自己说出来。</div>';
      }
      html += '</div>';
      if (slot) { slot.style.display = ''; slot.innerHTML = html; }
      if (status) status.innerHTML = '';
      if (btn) btn.textContent = below ? '🎤 我背好了，再说一遍' : '🎤 点一下说中文';

      // 只有"出入太大"才锁住不放行，并让他照着原文再说一遍。
      // v139：识别端没回话但确实出了声 → 放行，不重说。
      const passed = voiceOk ? true : (!canScore ? !!heard : (band !== 'hard'));
      if (!passed && slot) {
        slot.insertAdjacentHTML('beforeend',
          heard ? self._retryHint(false, true) : self._retryHint(false, false));
      }
      // 放行时给满档分数解锁底部「下一句」；不放行时明确锁住。
      self._gateStep(passed ? self.TRANS_PASS : 0, passed);

      if (canScore) {
        Api.submitSpeakingScore({
          studentId: self._myStudentId(), dayIdx: self.state.currentDay,
          moduleIdx: mi, itemIdx: si, round: 1, type: 'translate-sentence',
          label: shown, score: r.score, spoken: heard, source: 'asr',
        });
      }
    }, true, 'zh');
  },

  // 没听清也算"要重来"，但不叫"错"（识别问题不该算孩子的账）。
  _transBand(score, hasSpeech) {
    if (!hasSpeech) return 'hard';
    if (score >= this.TRANS_PASS) return 'pass';
    if (score >= this.TRANS_SOFT) return 'soft';
    return 'hard';
  },

  _transBandLabel(band, r) {
    if (band === 'pass') return '意思对上了（覆盖 ' + r.covered + '/' + r.total + ' 字）';
    if (band === 'soft') return '意思差一点（覆盖 ' + r.covered + '/' + r.total + ' 字）· 对一下参考答案';
    // v139：这里原来写的是"没听清"。既然确实没录到声音，就说清楚是没录到 ——
    // 家长明确要求这句别再出现，孩子看到"没听清"只会以为是自己读错了。
    return r.total ? '出入太大，照着原文再说一遍' : '这次没录到声音，再说一次';
  },

  // v261：逐句跟读/翻译（sentence/translate/cqtrans/passage）的"通过"持久标记。
  // 病根（家长 2026-12-12 报 Harvey 又卡住）：这些题型满分后只有 _gateStep
  // 当场点亮按钮，没有可离开 DOM 的判据；后续任何一次重绘把按钮锁灰，
  // 看门狗 _stepDefinitelyDone 又明确 return false，就再也救不回来 —— 系统
  // 明明检测到了满分、也说"全部没问题"，下一题标志却出不来，孩子卡死。
  // 现在 _gateStep 通过时记一笔（内存 + localStorage，只增不减），看门狗照
  // 正向证据补亮。没做过的题不会有标记，绝不虚标（v138 红线不变）。
  _GATE_PASS_KEY: 'amyGatePassV1',
  _gatePassAll() {
    try { return JSON.parse(localStorage.getItem(this._GATE_PASS_KEY) || '{}') || {}; }
    catch (e) { return {}; }
  },
  _gatePassSet(day, stepIdx) {
    try {
      const all = this._gatePassAll();
      all[day + ':' + stepIdx] = 1;
      const keys = Object.keys(all);
      if (keys.length > 400) keys.slice(0, keys.length - 400).forEach(function (k) { delete all[k]; });
      localStorage.setItem(this._GATE_PASS_KEY, JSON.stringify(all));
    } catch (e) {}
  },
  _gatePassHas(day, stepIdx) {
    return !!this._gatePassAll()[day + ':' + stepIdx];
  },

  _gateStep(score, hasSpeech) {
    const next = document.getElementById('stage-next-btn');
    let passed = !!hasSpeech && score >= this.PASS_SCORE;
    // v221 防卡死：同一屏连续两次没过（识别没回话 / 分数不够 / 设备不出声 /
    // 平板录音异常），就不再把「下一题」锁死。第一次仍按老规矩要求，
    // 教学口径不变；两次还不行说明是设备或识别的问题，不该算孩子的账。
    const key = this.state.currentDay + ':' + this.state.stepIdx;
    this._gateFail = this._gateFail || {};
    if (!passed) {
      this._gateFail[key] = (this._gateFail[key] || 0) + 1;
      if (this._gateFail[key] >= 2) {
        passed = true;
        // v244：自动放行可以，但后台要留一笔：是哪台设备哪道题不过。
        this._issue('gate_stuck', '同一屏连续两次未达标，已自动放行');
        // v225：家长要求「学生端不要再出现这道题不做了 / 过这种话」——
        // 自动放行时的提示也不能带「过 / 跳过 / 不做」，只说记下来回头练。
        this.showToast('这题先记下，回头再练一遍就好', 'warn');
      }
    } else {
      delete this._gateFail[key];
    }
    // v261：满分/达标通过时记下持久标记，让看门狗在按钮被后续重绘锁灰后
    // 仍能凭正向证据补亮「下一题」标志。未达标绝不写，绝不虚标。
    if (passed) this._gatePassSet(this.state.currentDay, this.state.stepIdx);
    if (next) {
      next.disabled = !passed;
      next.classList.toggle('nudge', passed);
    }
    return passed;
  },

  _retryHint(passed, hasSpeech) {
    if (passed) return '';
    return '<div class="retry-hint">'
         + (hasSpeech ? '没到 ' + this.PASS_SCORE + ' 分，请重试' : '这次没录到声音，再按住说一遍')
         + '</div>';
  },

  // Steps that must be passed start with the forward button disabled.
  _applyStepLock() {
    // v138：老师预览也照锁。v136 曾给老师开个"免锁"口子（想让老师能一路翻着
    // 看题），结果家长在预览里看到的就是"我还没做题呢，下一题已经可以点了"
    // —— 预览不照学生规矩来，就验不出学生那边的问题。老师现在改用下面那颗
    // v225：锁对学生、老师一视同仁；老师预览另有明说的跳过键可快进。
    if (!this._lockNextOnRender) return;
    this._lockNextOnRender = false;
    const next = document.getElementById('stage-next-btn');
    if (next) { next.disabled = true; next.classList.remove('nudge'); }
  },

  // ===== 门禁（v138）======================================================
  //
  // 家长 2026-10-17：「今天的 AI 口语练习，我还没做题呢，下一题就已经出现了，
  // 已经可以点选了。这个还没有改，赶紧改。」
  //
  // 屏幕上的按钮是不是灰的，只是**表现**；真正的判据要能离开 DOM 单独回答
  // "这一屏到底做完没有"。以前没有这个判据，于是：
  //   · 任何一处 `next.disabled = false`（上一屏跟读通过的回调、晚到的
  //     上传/打分、别的题型收尾）都能把**当前这一屏**点亮；
  //   · 老师端预览干脆完全不锁，看到的就是"没做题也能点"。
  // 下面两个函数把判据立起来，nextStep() 只认它们，不认按钮长什么样。

  // 这一屏是不是正属于这道题。晚到的异步回调（上一题的打分、纠错、上传）
  // 只该点亮它自己的那一屏，绝不能去点亮孩子正看着的另一题。
  _stepBelongsTo(mi, qi) {
    const steps = this._buildSteps(this.state.currentDay);
    const st = steps[this.state.stepIdx];
    if (!st) return false;
    if (mi !== undefined && mi !== null && st.mi !== mi) return false;
    if (qi !== undefined && qi !== null && st.qi !== qi) return false;
    return true;
  },

  // 口语这一题做完了没有：选对答案 + 整句跟读通过，缺一不可。
  // 只认状态（_spPassed），不看按钮 —— 按钮被谁点亮都不算数。
  _speakingGateOpen(mi, qi, dayIdx) {
    const k = (dayIdx === undefined ? this.state.currentDay : dayIdx) + '-' + mi + '-' + qi;
    return !!(this._spPassed && this._spPassed[k]);
  },

  // 当前这一屏的"能不能翻页"，纯状态判断（不看 DOM）。
  // 目前只有口语有独立判据；其余题型的判据仍由各自的 DOM 锁 + nextStep
  // 里的 disabled 检查兜着（v136 起已在 215 屏上逐屏验过）。
  _stepGateOpen(step, dayIdx) {
    if (!step) return true;
    const di = (dayIdx === undefined || dayIdx === null) ? this.state.currentDay : dayIdx;
    if (step.kind === 'speaking') return this._speakingGateOpen(step.mi, step.qi, di);
    // v241：选择题/阅读题只要"有跟读句子"，就必须真的跟读通过才放行 ——
    // 家长反复报"只选了、没读，下一题却是开的"。判据只认持久的 _readPassed，
    // 不认 DOM 按钮，也不认"答对过"（答对≠读过）。填空题没有跟读入口，
    // 走它自己的"写对"判据，不受此限。
    if (step.kind === 'question') {
      const day = HOMEWORK_DATA[di];
      const m = day && day.modules && day.modules[step.mi];
      const q = m && m.questions && m.questions[step.qi];
      if (!q) return true;
      const blanked = !q.options;                     // 填空：没有跟读入口
      const qHasRead = !!this._buildReadSentence(m, q);
      if (!blanked && qHasRead && !this._readPassed(di, step.mi, step.qi)) return false;
    }
    return true;
  },

  // ===== 完形填空：一句里的空一起做完（v126）============================
  //
  // 家长原话：「完形填空今天的第四空和第五空是同一个句子，挖了两个空。
  // 也就是说，在做题的时候，一次性把 4 和 5 一次性在选择里头做完，以至于
  // 后面他跟着系统读的时候，系统不会再说 4 blank 或者 5 blank，而是一起
  // 会把这个 blank 的空词给真正的写出来，成为一个完整的句子。」
  //
  // 这一屏做的就是这个：上面是被挖空的那句话（没有空的那部分照原样显示，
  // 空的位置显示成带编号的槽位），下面每一行是一个空 + 它的 ABCD。孩子
  // 一次性把这一句里所有空都选对，然后跟读**填满后的完整句子**。
  //
  // 和单题模式共用同一套判分/跟读积木（_renderHoldReadPanel /
  // _buildReadSentence / selectAnswer 的判定逻辑），所以对错反馈、跟读
  // ≥60 分门槛、错题上报全部一致。
  renderClozeGroupStep(m, mi, qis, dayIdx) {
    Recorder.warmUp(); Api.warmup();
    const g = qis || [m.questions.map(function(_, i) { return i; })];
    const list = Array.isArray(g) ? qis : [qis];
    const firstQ = m.questions[list[0]];
    const sent = this._clozeSentenceOf(m, firstQ) || '';
    const numLabel = list.map(function(i) { return (i + 1); }).join('、');

    let html = '<div class="cloze-group">';
    html += '<div class="sent-progress">第 ' + numLabel + ' 空 · 同一句话一起做完</div>';

    // 句子本体：空的位置换成槽位（显示编号），其余部分可点（查词）。
    html += '<div class="cq-sentence sent-words">'
         + this._clozeSentenceHtml(m, sent) + '</div>';
    html += '<div class="sent-tip">👆 点单词看中文意思 · 下面每个空都选好再读整句</div>';

    // v242（家长 2026-12-01）：「完形填空今天的题有几句没有读出来，在选项
    // 中需要读……没有再听一次的选项来支持听」。以前这一屏只有句子+选项，
    // 整句要等选对之后才在跟读面板读 —— 孩子做题时想先听一遍、想再听一遍
    // 都没有入口。现在做题屏就给一颗「🔊 再听一遍整句」，落屏自动读一遍，
    // 想再听随时点。读的是**填好所有空的完整句**（和跟读面板同一句）。
    const fullSent = this._buildReadSentence(m, firstQ) || sent;
    const listenGid = this._gid('cqg', mi, list[0]);
    html += '<div class="sent-listen">'
         + this._gateListenHtml(listenGid, fullSent, '🔊 再听一遍整句') + '</div>';

    // 每个空一小组：标签 + 四个选项。选对了就锁住这一组。
    list.forEach(function(qi) {
      const q = m.questions[qi];
      const solved = this._questionSolved(mi, qi, dayIdx);
      html += '<div class="cq-blank" id="cq-b-' + mi + '-' + qi + '">';
      html += '<div class="cq-blank-num">第 ' + (qi + 1) + ' 空'
           + (q.qtype_cn ? '<span class="q-qtype">🔎 考点 · ' + this._escHtml(q.qtype_cn) + '</span>' : '')
           + '</div>';
      html += '<div class="q-options cq-options" id="qo-' + mi + '-' + qi + '"'
           + (solved ? ' style="pointer-events:none"' : '') + '>';
      (q.options || []).forEach(function(o, oi) {
        const cls = solved && oi === q.answer ? ' correct' : '';
        html += '<div class="q-option' + cls + '"'
             + (solved ? ' style="pointer-events:none"' : '')
             + ' onclick="App.selectClozeBlank(' + mi + ',' + qi + ',' + oi + ',' + dayIdx + ')">'
             + String.fromCharCode(65 + oi) + '. ' + o + '</div>';
      });
      html += '</div>';
      html += '<div class="q-answer" id="ans-' + mi + '-' + qi + '" style="display:none"></div>';
      html += '<div class="q-explanation" id="exp-' + mi + '-' + qi + '"><div class="cn">'
           + (q.explanation_cn || '') + '</div></div>';
      html += '</div>';
    }, this);

    // 跟读区：整组共用一个 —— 读的是**填满所有空之后的完整句子**。
    // 所有空都选对了才把跟读面板端出来。
    const allSolved = list.every(qi => this._questionSolved(mi, qi, dayIdx));
    html += '<div id="cq-follow-' + mi + '-' + list[0] + '" class="qr-follow"></div>';
    if (allSolved) {
      html += '<div id="cq-ready-' + mi + '-' + list[0] + '" style="display:none"></div>';
    }
    html += '</div>';
    return html;
  },

  // 一句话的展示版：空位换成槽位标签，旁边保留编号，其余按可点单词渲染。
  _clozeSentenceHtml(m, sentence) {
    if (!sentence) return '';
    // 先把每个空替换成一个占位符，再把剩下的文字交给 _wordSpans。
    const blanks = this._clozeBlanks(m);
    const PH = '\u0001';                     // 不可能出现在课文里的分隔符
    let s = sentence;
    const slots = [];
    for (const b of blanks) {
      if (s.indexOf(b.raw) < 0) continue;
      s = s.replace(b.raw, ' ' + PH + b.num + PH + ' ');
      slots.push(b.num);
    }
    // 还没对上标记的残留空位（数据写法不一）也一起收进槽位
    s = s.replace(/(\d*)\s*_{2,}/g, function(mm, n) {
      const num = n || '';
      slots.push(num);
      return ' ' + PH + num + PH + ' ';
    });
    const parts = s.split(PH);
    let out = '';
    parts.forEach(function(p, i) {
      if (i % 2 === 1) {
        out += '<span class="cq-slot">' + (p ? '第' + p + '空' : '＿＿') + '</span>';
      } else {
        out += this._wordSpans(p);
      }
    }, this);
    return out;
  },

  // 点一个空里的选项。判分逻辑和 selectAnswer 的学生分支完全一致：
  //   · 选错 → 只划掉他点的那个，给一句中文提示，不进跟读
  //   · 选对 → 亮绿 + 记分；**这一组全选对了**才端出跟读面板
  selectClozeBlank(mi, qi, oi, dayIdx) {
    const m = HOMEWORK_DATA[dayIdx].modules[mi];
    const q = m.questions[qi];
    const isCorrect = oi === q.answer;
    const ansEl = document.getElementById('ans-' + mi + '-' + qi);
    const opts = document.querySelectorAll('#qo-' + mi + '-' + qi + ' .q-option');

    if (this.isTeacher()) {
      this._recordAnswer(dayIdx, mi, qi, oi, isCorrect);
      opts.forEach((el, i) => {
        el.classList.remove('correct', 'wrong');
        el.style.pointerEvents = 'none';
        if (i === q.answer) el.classList.add('correct');
        if (i === oi && !isCorrect) el.classList.add('wrong');
      });
      if (ansEl) {
        ansEl.style.display = 'block';
        ansEl.innerHTML = isCorrect ? '✅ 正确！'
          : '❌ 错误。正确答案：' + String.fromCharCode(65 + q.answer);
      }
      if (!isCorrect) {
        const ex = document.getElementById('exp-' + mi + '-' + qi);
        if (ex) ex.classList.add('show');
      }
      return;
    }

    if (!isCorrect) {
      const attempt = this._wrongTryBump('q-' + mi + '-' + qi);
      opts.forEach((el, i) => {
        el.classList.remove('correct');
        if (i === oi || el.classList.contains('wrong')) {
          el.classList.add('wrong');
          el.style.pointerEvents = 'none';
        } else {
          el.style.pointerEvents = 'auto';
        }
      });
      if (ansEl) {
        this._showWrongHint(ansEl, this._wrongHintHtml({
          attempt: attempt, opts: q.options, answer: q.answer,
          correctText: (q.options && q.options[q.answer]) || '',
          picked: oi, clue3: q.explanation_cn,
          retryTip: '把这一句再听一遍，想想哪个词最合得上。',
        }));
      }
      this._playWrongSound();
      const pickedText = (q.options && q.options[oi] != null) ? String(q.options[oi]) : '';
      if (pickedText && this.state.audioEnabled) this.speak(pickedText);
      return;
    }

    // 选对
    this._stopCurrentAudio();
    this._playCorrectSound();
    this._wrongTryClear('q-' + mi + '-' + qi);
    opts.forEach((el, i) => {
      el.classList.remove('wrong');
      el.style.pointerEvents = 'none';
      if (i === q.answer) el.classList.add('correct');
    });
    if (ansEl) {
      ansEl.style.display = 'block';
      this._clearWrongHint(ansEl);
      ansEl.innerHTML = '✅ 选对了';
    }
    // 记下这一次的选择：跟读面板（和它内部走错的修复流程）收尾时会用它
    // 去 _recordAnswer —— 和普通选择题同一条路，别让跟读面板找不到这题。
    this._lastPick = this._lastPick || {};
    this._lastPick[mi + '-' + qi] = { oi: oi, isCorrect: true };
    this._recordAnswer(dayIdx, mi, qi, oi, true);

    // 这一组是不是全选完了？
    const group = (this._currentClozeGroup && this._currentClozeGroup.mi === mi)
      ? this._currentClozeGroup.qis : [qi];
    // v136：这里原来是 `every(function(x) { return this._questionSolved(...) })`
    // —— 普通 function 的 this 不是 App，一选中整组就抛 TypeError，
    // 后面"把跟读面板端出来"和"解锁下一题"两步全被跳过：孩子把整组空都
    // 选对了，界面却像没反应。箭头函数保住 this。
    const allSolved = group.every(x => this._questionSolved(mi, x, dayIdx));
    if (!allSolved) return;

    // 全选对了：把跟读面板端出来，读的是填满后的完整句子。
    const followEl = document.getElementById('cq-follow-' + mi + '-' + group[0]);
    const firstQ = m.questions[group[0]];
    const sentence = this._buildReadSentence(m, firstQ);
    if (followEl) this._renderHoldReadPanel(followEl, mi, group[0], dayIdx, sentence);
    // v136：整组选对只是**拿到跟读资格**，离"做完"还差跟读这一关。
    // 以前这里直接 next.disabled = false —— 孩子把 ABCD 选完、一个字没读，
    // 底部「下一题」就亮了（家长 2026-10-17：「题没做完，下一题又能开始做了」）。
    // 现在保持锁，等跟读面板打分通过时由 _gateStep 解锁。
    const next = document.getElementById('stage-next-btn');
    if (next) { next.disabled = true; next.classList.remove('nudge'); }
  },

  // ===== Reading: one sentence at a time =====
  // 一屏一句：上面是这句话（每个词都能点开看意思），中间一颗「听整句」，
  // 下面按住跟读。Deliberately no Chinese here — the child is listening and
  // imitating, not translating.
  renderSentenceStep(m, mi, si, dayIdx) {
    const sents = this._splitSentences(m.passage);
    const sent = sents[si] || '';
    Recorder.warmUp(); Api.warmup();

    // 听与读拆成两件事（v109，家长反馈："点单词就能够出现单词的意思，
    // 这个界面里点单词是不行的，因为一点就是整个句子的发音"）：
    //   · 句子本体 = 一串可点的词 → 点哪个词查哪个词（音标 + 中文 + 读音）；
    //   · 整句示范 = 下面那颗「🔊 先听一遍整句」按钮，它也是"先听后读"的门禁。
    // 落地这一屏仍会自动播一遍整句并把门禁放行（见 _speakOnRender），
    // 按钮是给孩子"再听一遍"用的。
    const gid = this._gid('sentg', mi, si);
    this._gateReset(gid);   // v184：重进这一屏 = 重新先听（落屏自动播完才开门）
    let html = '<div class="sent-step hold-zone">';
    html += '<div class="sent-progress">第 ' + (si + 1) + ' / ' + sents.length + ' 句</div>';
    html += '<div class="sent-text sent-words" id="sent-' + mi + '-' + si + '">'
         + this._wordSpans(sent) + '</div>';
    html += '<div class="sent-tip">👆 点单词看中文意思 · 点下面听整句</div>';
    html += '<div class="sent-listen">' + this._gateListenHtml(gid, sent, '🔊 先听一遍整句') + '</div>';
    html += '<button class="word-read-btn hold-target gate-locked" data-gate="' + gid + '"'
         + ' id="sent-btn-' + mi + '-' + si + '"'
         + ' data-read-label="🎤 点一下跟读" data-lock-label="先听一遍，再跟读"'
         + ' onpointerdown="App._readSentence(event,' + mi + ',' + si + ')"'
         + ' oncontextmenu="return false">先听一遍，再跟读</button>';
    html += '<div id="sent-status-' + mi + '-' + si + '"></div>';
    html += '<div id="sent-result-' + mi + '-' + si + '"></div>';
    html += '</div>';

    // Register the sentence to be spoken; the navigation call speaks it while
    // still inside the tap. iOS Safari only allows playback from within the
    // synchronous call stack of a user gesture — a setTimeout here worked on
    // desktop and silently did nothing on iPhone.
    // 这一遍自动示范播完，同样算"听过了"，把门禁一起放行。
    this._speakOnRender = sent;
    this._speakOnRenderGate = gid;
    return html;
  },

  _readSentence(ev, mi, si) {
    const self = this;
    const gid = this._gid('sentg', mi, si);
    if (!this._gateOpen(gid)) { this._gateNudge(gid); return; }   // 先听再读
    Api.warmup();                              // 手指按下就把连接热好
    const m = HOMEWORK_DATA[this.state.currentDay].modules[mi];
    const sent = this._splitSentences(m.passage)[si] || '';
    const btn = document.getElementById('sent-btn-' + mi + '-' + si);
    const status = document.getElementById('sent-status-' + mi + '-' + si);
    if (btn) btn.classList.add('reading');

    // v163 一键录音：第一下开始，再点一下结束。
    if (this._holdKey === 'sent-' + mi + '-' + si) return this._holdEnd();
    this._holdToggleNext = true;
    this._holdStart(ev, 'sent-' + mi + '-' + si, '这句话', status, function(out, text) {
      if (btn) btn.classList.remove('reading');
      if (!out) return;
      const a = self.alignSpeech(sent, text || '');
      const slot = document.getElementById('sent-result-' + mi + '-' + si);
      // v139：识别端没回话，但录音里确实有人声 → 算过，不让孩子重读。
      self._micNote(out, 'v148');
      const voiceOk = !text && self._judgeSilence(out).voiceOk;   // v148

      let html = '<div class="spell-summary">';
      html += '<div class="ss-head"><span class="ss-score">'
           + (text ? a.score : (voiceOk ? '✓' : '—')) + '</span>'
           + '<span class="ss-label">'
           + (text ? '读对 ' + a.ok + '/' + a.total + ' 个词'
                   : (voiceOk ? self.VOICE_PASS_LABEL : '这次没录到声音，再读一次')) + '</span></div>';
      if (text) {
        html += '<div class="align-sentence">';
        a.items.forEach(function(x) {
          if (x.status === 'extra') return;
          const cls = x.status === 'ok' ? 'w-ok' : x.status === 'wrong' ? 'w-bad' : 'w-miss';
          // v109：逐词标记里每个词也是一个可点的盒子 —— 红色那个（读错的）
          // 点一下就能看中文、听读音，并顺手点亮下面修复框里对应那颗芯片。
          const bad = (x.status === 'wrong' || x.status === 'missing');
          html += '<span class="lk-word ' + cls + '"'
               + (bad ? ' data-repair-word="' + self._escHtml(x.target) + '"' : '')
               + '>' + x.target + '</span> ';
        });
        html += '</div>';
      }
      if (out.samples) {
        const joined = Recorder.join([out.samples], 0);
        if (joined) html += '<audio id="sent-audio-' + mi + '-' + si + '" controls src="'
                         + URL.createObjectURL(joined.blob) + '" style="width:100%;max-width:280px;height:32px"></audio>';
      }
      html += '</div>';
      if (slot) slot.innerHTML = html;
      if (status) status.innerHTML = '';

      const audio = document.getElementById('sent-audio-' + mi + '-' + si);
      if (audio) { const p = audio.play(); if (p && p.catch) p.catch(function(){}); }

      // v87 修复流程：只要有读错/漏读的词，整句就不算过 —— 先把这些单词
      // 一个个读对，才解锁「再读整句」，整句读对才放行下一句。
      // （对齐结果里 wrong = 读错，miss = 漏读，两者都要修复。）
      // v154：太简单的词不收（家长：「太简单的单词就不要出来了」），
      // 简单词读错也不再挡整句 —— 说了没大问题就过。
      const wrongs = [];
      if (text) {
        a.items.forEach(function(x) {
          if ((x.status === 'wrong' || x.status === 'missing') && wrongs.indexOf(x.target) < 0
              && !self._isSimpleWord(x.target)) {
            wrongs.push(x.target);
          }
        });
      }
      const allOk = !!text && wrongs.length === 0;

      // v139：出了声就算过（识别端空手而归不是孩子的错）。
      const passed = (voiceOk && !text) ? self._gateStep(self.PASS_SCORE, true)
                                        : self._gateStep(allOk ? a.score : 0, allOk);
      const slotEl = document.getElementById('sent-result-' + mi + '-' + si);
      if (slotEl && !passed) {
        if (wrongs.length) {
          self._renderSentenceRepair('sent', mi, si, wrongs);
        } else {
          slotEl.insertAdjacentHTML('beforeend', self._retryHint(false, !!text));
        }
      }

      if (text) {
        Api.submitSpeakingScore({
          studentId: self._myStudentId(), dayIdx: self.state.currentDay,
          moduleIdx: mi, itemIdx: si, round: 1, type: 'sentence',
          label: sent, score: a.score, spoken: text, source: 'asr',
        });
      }
      Api.uploadRecording(out.blob, {
        studentId: self._myStudentId(), dayIdx: self.state.currentDay,
        moduleIdx: mi, itemIdx: si, round: 1, type: 'sentence',
        label: sent, score: a.score,
      }).catch(function(){});
    }, true, 'en', sent);
  },

  // ===== 读错单词修复（v87）：先读对单词，才能再读整句 ==================
  // 规则来自家长：所有读错的词都必须重新读 —— 重新先读单词，单词读对了，
  // 才能读句子。每个词两步：点一下听示范（先听后读的门禁在这也成立），
  // 再按住跟读；识别比对 ≥60 分算过。全部读对后解锁「再读整句」。
  // 阅读理解逐句（prefix='sent'）和写作朗读全文（prefix='wr'）共用。
  // 词卡读错只是练习，不上传录音、不记分 —— 和"拼词是练习不是测试"同一条理。
  //
  // v109 三处调整：
  //   · 芯片两态分明：虚框 = 还没听过（点一下听读音），实框 = 可以按住读了；
  //   · 修复框出现后自动滚到看得见的地方（家长："界面上要能看见单词"）；
  //   · 同一个词连错 3 次就放行 —— 识别有时候就是听不准（家长："识别的不准"），
  //     不能因为机器的判断把孩子永远锁在这一屏。放行时说明是"先算过"。
  _renderSentenceRepair(prefix, mi, si, words) {
    const self = this;
    const key = prefix + '-' + mi + '-' + si;
    // 读错/漏读的单词全部进复习队列（v89）：今天作业末尾逐个巩固，
    // 连对 2 次才出队 —— "读错的单词要重新读"不只在这一次朗读里。
    (words || []).forEach(w => this._reviewAdd(w));
    this._repair = { key: key, prefix: prefix, words: words.slice(),
                     listened: {}, done: {}, tries: {}, chipIds: [], total: words.length };
    const btn = document.getElementById(prefix + '-btn-' + mi + '-' + si);
    if (btn) { btn.disabled = true; btn.textContent = '先读对红色单词'; }
    const slot = document.getElementById(prefix + '-result-' + mi + '-' + si);
    if (!slot) return;
    // 已经有修复框就不再叠一个（同一屏重读会再进这里）
    const old = document.getElementById('repair-box-' + key);
    if (old && old.remove) { try { old.remove(); } catch (e) {} }
    let html = '<div class="repair-box" id="repair-box-' + key + '">';
    html += '<div class="repair-title">📖 有 ' + words.length + ' 个单词没读对，先把它们读会：</div>';
    html += '<div class="repair-words">';
    words.forEach(function(w, i) {
      const cid = 'repair-w-' + prefix + '-' + mi + '-' + si + '-' + i;
      self._repair.chipIds.push(cid);
      html += '<button class="repair-word repair-locked" id="' + cid + '"'
           + ' onpointerdown="App._repairWordStart(event,\'' + prefix + '\',' + mi + ',' + si + ',' + i + ')"'
           + ' onpointerup="App._holdEnd(event)" onpointercancel="App._holdEnd(event)"'
           + ' oncontextmenu="return false">🔊 ' + self._escHtml(w) + '</button>';
    });
    html += '</div>';
    html += '<div class="repair-hint" id="repair-hint-' + prefix + '-' + mi + '-' + si + '">先点一下单词听读音，再按住它跟读</div>';
    html += '</div>';
    slot.insertAdjacentHTML('beforeend', html);
    // 滚进视野：句子上面还有分数、标记、录音条，修复框常常落在框外，
    // 孩子只看到"按钮变灰了"却不知道下面要他做什么。
    const box = document.getElementById('repair-box-' + key);
    if (box && box.scrollIntoView) {
      try { box.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
    }
  },

  // 一个词连错几次就放行（v109）。识别不是百分百准，三次都没认出来的话，
  // 多半是它的问题而不是孩子的 —— 继续较真只会把孩子卡死在这一屏。
  REPAIR_GIVE_UP: 3,

  // 点逐词判分结果里那个红词，除了弹出意思，顺手把下面修复框里对应的那颗
  // 芯片点亮 + 滚进来 —— 家长："读错的单词点出错的单词来读"。两个地方原来
  // 只有"颜色一样"这一层联系，孩子得自己去找下面哪一颗是它。
  _focusRepairChip(word) {
    const r = this._repair;
    if (!r || !r.chipIds || !r.chipIds.length) return;
    const w = String(word || '').toLowerCase();
    let idx = -1;
    (r.words || []).forEach(function(x, i) { if (String(x).toLowerCase() === w && idx < 0) idx = i; });
    if (idx < 0) return;
    const chip = document.getElementById(r.chipIds[idx]);
    if (!chip) return;
    chip.classList.add('repair-focus');
    if (chip.scrollIntoView) { try { chip.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {} }
    setTimeout(function() { if (chip.classList) chip.classList.remove('repair-focus'); }, 1800);
  },

  _repairWordStart(ev, prefix, mi, si, idx) {
    ev.preventDefault();
    const r = this._repair;
    if (!r || r.key !== prefix + '-' + mi + '-' + si) return;
    if (ev.pointerId !== undefined && ev.currentTarget.setPointerCapture) {
      try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (e) {}
    }
    const word = r.words[idx];
    const chip = document.getElementById('repair-w-' + prefix + '-' + mi + '-' + si + '-' + idx);
    const status = document.getElementById('repair-hint-' + prefix + '-' + mi + '-' + si);
    if (!r.listened[idx]) {
      r.listened[idx] = true;                    // 先听一遍示范才解锁跟读
      if (chip) chip.classList.remove('repair-locked');
      // 句子里的词不在静态朗读表里（表里只有整句和固定单词），走 CF 的母语
      // 音色（v98）—— 跟词汇模块、查词的单词示范音保持一致，同一个人。
      this.speak(word, { prefer: 'cf' });
      if (status) status.textContent = '现在按住「' + word + '」读一遍';
      return;                                    // 这一按只听不录
    }
    if (r.done[idx]) return;                     // 已经读对的词不用再读
    const self = this;
    // v109：孤立单词和字母/音节属于同一类（短、没有上下文），走 CF 才对得上；
    // 自动收尾用 900ms 静音窗口（比字母的 600ms 宽一点，别把词尾的辅音切掉）。
    this._holdStart(ev, 'repair-' + prefix + '-' + mi + '-' + si + '-' + idx, word, status, function(out, text) {
      // v139：识别端没回话，但录音里确实有人声 —— 这一格算过。
      // 以前这里直接判"没听清"让孩子再读，是"重复四五遍"的主要来源之一：
      // 整句里每个红词都要走这一关，卡一格就过不去。
      self._micNote(out, 'v148');
      const voiceOk = !text && self._judgeSilence(out).voiceOk;   // v148
      if (!text && !voiceOk) {
        if (status) status.textContent = '这次没录到声音，点一下单词听读音，再按住读一次';
        return;
      }
      const a = self.alignSpeech(word, text || '');
      // 判"读对了"：位置上对得上，或者这一串识别结果里任意位置出现过这个词。
      // 后者挡住对齐偶尔把词吃进"多余的词"里的情况。
      // v154：分数线 60 → 40（家长：「说了就过，说了没大问题就过，不要卡太严」）。
      const hit = voiceOk || (a.ok >= 1 && a.score >= 40) || self._heardAny(word, text);
      const tries = (r.tries[idx] || 0) + 1;
      r.tries[idx] = tries;
      if (hit || tries >= self.REPAIR_GIVE_UP) {
        r.done[idx] = true;
        if (chip) {
          chip.classList.remove('repair-shake');
          chip.classList.add('repair-done');
          chip.textContent = '✓ ' + word;
          chip.disabled = true;
        }
        const n = Object.keys(r.done).length;
        // 连错 3 次放过的那一个：告诉孩子"这次先算过"，别让他以为读对是假的。
        const lenient = !hit;
        if (n >= r.total) {
          if (status) status.innerHTML = '🎉 单词全对了！点上面「再读整句」';
          const btn = document.getElementById(r.prefix + '-btn-' + mi + '-' + si);
          if (btn) { btn.disabled = false; btn.textContent = '再读整句'; }
        } else if (status) {
          status.textContent = (lenient ? '这次先算过～' : '✓ 读对了！')
                             + '还剩 ' + (r.total - n) + ' 个单词';
        }
      } else {
        if (chip) { chip.classList.add('repair-shake'); setTimeout(function() { chip.classList.remove('repair-shake'); }, 500); }
        if (status) status.innerHTML = '❌ 还没读对，再听一遍、再读一次（识别到：' + self._escHtml(text) + '）';
      }
    }, true, 'en', word, 'cf', 900);
  },

  // The whole passage, English only, once every sentence has been read.
  renderPassageStep(m, mi, dayIdx) {
    const esc = String(m.passage).replace(/'/g, "\\'");
    Recorder.warmUp(); Api.warmup();
    let html = '<div class="passage-full">';
    html += '<div class="pf-title">全文</div>';
    html += '<div class="pf-text sent-words">' + this._wordSpans(m.passage) + '</div>';
    html += '<div class="sent-tip">👆 点单词看中文意思</div>';
    html += '<div class="pf-actions">';
    html += '<button class="btn-ghost" onclick="App.speak(\'' + esc + '\')">听全文</button>';
    // v171（家长 2026-10-30）：整篇翻译也一样 —— 只有没到 60 分才把参考翻译
    // 摆出来让他背，开录就藏起来（不许照着念）。
    this._trMemo = this._trMemo || {};
    const needMemo = !!m.passage_cn && !!this._trMemo['pass-' + this.state.currentDay + '-' + mi];
    if (needMemo) {
      html += '<div class="tr-block tr-inline" id="tr-memo-' + mi + '">'
           + '<div class="tr-label">📖 参考翻译（背一背，背好再点按钮）</div>'
           + '<div class="tr-text ref">' + m.passage_cn + '</div></div>';
    }
    if (m.passage_cn) {
      html += '<button class="word-read-btn" id="tr-btn-' + mi + '" onclick="App.toggleTranslate(' + mi + ')">'
           + (needMemo ? '🎤 我背好了，再说一遍' : '开始翻译录音') + '</button>';
    }
    html += '</div>';
    html += '<div id="tr-status-' + mi + '"></div>';
    html += '<div id="tr-result-' + mi + '"></div>';
    html += '</div>';
    return html;
  },

  // ===== Translate the passage aloud =====
  // Tap to start, tap to stop — not press-and-hold. Translating a whole
  // passage takes a while and holding a button for a minute is not something
  // to ask of a child.
  async toggleTranslate(mi) {
    const btn = document.getElementById('tr-btn-' + mi);
    const status = document.getElementById('tr-status-' + mi);
    const m = HOMEWORK_DATA[this.state.currentDay].modules[mi];

    if (this._trRecording) {
      this._trRecording = false;
      clearInterval(this._trTimer);
      if (btn) { btn.textContent = '开始翻译录音'; btn.classList.remove('reading'); }
      if (status) status.innerHTML = '<div class="tap-rec"><span class="tap-spin"></span>正在识别…</div>';

      let out = null;
      try { out = await Recorder.stop(); } catch (e) {}
      if (!out || !out.blob) {
        if (status) status.innerHTML = '<div class="tap-result bad">没有录到声音，再试一次</div>';
        // v171：这一遍没录上就把刚才藏起来的参考/结果放回来，别让孩子摸不着北。
        const memoBack = document.getElementById('tr-memo-' + mi);
        if (memoBack) memoBack.style.display = '';
        const resBack = document.getElementById('tr-result-' + mi);
        if (resBack) resBack.style.display = '';
        return;
      }
      const forAsr = (out.samples && Recorder.padForAsr(out.samples)) || out.blob;
      // 整篇翻译说的是中文 —— turbo + mode=zh（v86），同逐句翻译。
      // v131：清预算 + 开性能样本（中文口述翻译）
      Api.asrResetBudget();
      Api.perfBegin('zh-translate-whole');
      const res = await Api.transcribe(forAsr, null, { fast: true, lang: 'zh', budgeted: true });
      const heard = res && res.text && !Api.isFillerTranscript(res.text) ? res.text : '';
      // v139：出声了就给过 —— 识别端没回话不算孩子没说。
      this._micNote(out, 'v148');
      const voiceOk = !heard && this._judgeSilence(out).voiceOk;   // v148
      const r = this.scoreTranslation(m.passage_cn, heard);
      // v131：中文口述的"结果档位"只看有没有真的说出内容 —— 不做分数档判断，
      // 因为它本来就不判对错（意思覆盖而已）。
      Api.perfEnd({ kind: (heard || voiceOk) ? 'pass' : 'fail' });

      // v171（家长 2026-10-30）：低于 60 分 → 记"要背"，重说时先看参考；
      // 达标 → 清标记，下次进来不再剧透。
      const below = !!heard && r.score < this.PASS_SCORE;
      this._trMemo = this._trMemo || {};
      const mk = 'pass-' + this.state.currentDay + '-' + mi;
      if (below) this._trMemo[mk] = true; else delete this._trMemo[mk];

      let html = '<div class="spell-summary">';
      html += '<div class="ss-head"><span class="ss-score">'
           + (heard ? r.score : (voiceOk ? '✓' : '—')) + '</span>'
           + '<span class="ss-label">'
           + (heard ? '意思覆盖 ' + r.covered + '/' + r.total + ' 字'
                    : (voiceOk ? this.VOICE_PASS_LABEL : '这次没录到声音，再试一次')) + '</span></div>';
      if (heard) {
        html += '<div class="tr-block"><div class="tr-label">你说的</div><div class="tr-text">'
             + this._toSimplified(heard) + '</div></div>';
      }
      html += '<div class="tr-block"><div class="tr-label">参考翻译</div><div class="tr-text ref">'
           + m.passage_cn + '</div></div>';
      if (heard) {
        html += '<p class="fs-12 text-sub">翻译没有标准答案，这个分数只看意思覆盖了多少，说法不同不代表错。</p>';
      }
      const joined = out.samples ? Recorder.join([out.samples], 0) : null;
      if (joined) html += '<audio controls src="' + URL.createObjectURL(joined.blob)
                       + '" style="width:100%;max-width:280px;height:32px"></audio>';
      if (below) {
        html += '<div class="tr-memo-tip">📖 这一遍 ' + r.score + ' 分，还没到 ' + this.PASS_SCORE
             + ' 分。先背一背上面的参考翻译，背好了再点「🎤 我背好了，再说一遍」——'
             + '录音的时候答案会藏起来，要靠自己说出来。</div>';
      }
      html += '</div>';
      const slot = document.getElementById('tr-result-' + mi);
      if (slot) { slot.style.display = ''; slot.innerHTML = html; }
      if (status) status.innerHTML = '';
      if (btn) btn.textContent = below ? '🎤 我背好了，再说一遍' : '开始翻译录音';

      Api.submitSpeakingScore({
        studentId: this._myStudentId(), dayIdx: this.state.currentDay,
        moduleIdx: mi, itemIdx: 96, round: 1, type: 'translation',
        label: '整篇翻译', score: r.score, spoken: heard, source: 'asr',
      });
      if (joined) {
        Api.uploadRecording(joined.blob, {
          studentId: this._myStudentId(), dayIdx: this.state.currentDay,
          moduleIdx: mi, itemIdx: 96, round: 1, type: 'translation',
          label: '整篇翻译', score: r.score,
        }).catch(function(){});
      }
      return;
    }

    if (!Recorder.supported()) {
      if (status) status.innerHTML = '<div class="tap-result bad">此浏览器不支持录音</div>';
      return;
    }
    this._trRecording = true;
    // v173：进屏会自动朗读全文，孩子一按录音就先把朗读掐掉 —— 否则示范声
    // 会被一起录进去，识别出来的中文里掺着英文。
    this._stopCurrentAudio();
    // v171：开录先把参考翻译和上次结果遮住 —— 不许照着念。
    const memoEl = document.getElementById('tr-memo-' + mi);
    if (memoEl) memoEl.style.display = 'none';
    const resEl = document.getElementById('tr-result-' + mi);
    if (resEl) resEl.style.display = 'none';
    if (btn) { btn.textContent = '结束录音'; btn.classList.add('reading'); }
    let secs = 0;
    if (status) status.innerHTML = '<div class="tap-rec"><span class="tap-dot"></span>'
      + '用中文说出这篇文章的意思 <span class="tap-hint" id="tr-time-' + mi + '">0秒</span></div>';
    clearInterval(this._trTimer);
    this._trTimer = setInterval(function() {
      secs++;
      const t = document.getElementById('tr-time-' + mi);
      if (t) t.textContent = secs + '秒';
    }, 1000);

    try { await Recorder.start(); }
    catch (e) {
      this._trRecording = false;
      clearInterval(this._trTimer);
      if (btn) { btn.textContent = '开始翻译录音'; btn.classList.remove('reading'); }
      if (status) status.innerHTML = '<div class="tap-result bad">无法访问麦克风，请允许权限</div>';
    }
  },


  // ===== Chinese translation check =====
  // Whisper transcribes Mandarin in Traditional characters and ignores any
  // language hint (@cf/openai/whisper takes only `audio` — a Simplified
  // prompt was tried and made no difference), so the transcript is folded to
  // Simplified here before it is compared with the reference translation.
  //
  // Coverage is the common everyday set, which is what graded readers use.
  // A character that is not in the table simply stays as it is.
  TRAD: '這來個們時們國學會後間對開實發當經動樣進點種說實過還將產業務員來機關與體現們爾種學裡對後隻歡歡喜聽讀書愛媽爸媽學運動風雲電話語問題長長門馬鳥魚鳥飛車東頭興爾龍龜歲兒兒歲數樓錢銀鐵鋼銅顏線紙筆畫圖書園場農漁牧獵豬雞鴨鵝馬羊狗貓蟲蝦蟹龍鳳凰麗華貴賤買賣價貨財貧富續斷續轉輪車軍陣戰爭勝負將帥兵刀劍槍砲彈藥醫藥療養護衛檢驗診斷術學習慣練習題號碼碼頭條約結約續紹紅綠藍紫綢緞織繡縫繩結網絡線續維綜統緊繼績纖鮮鹽醬醋糖麵飯餅餃麥穀糧倉庫儲藏積蓄豐盈虧損盡歸還償贈賞罰責備懲獎勵勸諫諮詢議論談話語言詞語謠謎謝誠謹謙讓認識記憶讀誦講課試驗證據調查訪問訊詢誤誤譯譯詩詞誌誌湯姆麼沒總聲藝豐辦壓陽陰際隨險難靜華萬與專屬層屆屬島嶺峽帶幫幾廣廳應廠處備複雜賦稟賽獎勵誇讚讓態勢豐績優劣佳績勤懇認眞聰穎穎悟嚴謹積極熱愛興趣趣味關註註意專註堅持毅力鼓勵讚揚驕傲滿意輕鬆愉快興奮激動溫暖親切熱情開朗樂觀積極師傅級課題練習講話語詞說讀寫聽談論述評論斷續識記憶課堂學校教師學生同學朋友夥伴親戚鄰居醫生護士司機農民工人職業',
  SIMP: '这来个们时们国学会后间对开实发当经动样进点种说实过还将产业务员来机关与体现们尔种学里对后只欢欢喜听读书爱妈爸妈学运动风云电话语问题长长门马鸟鱼鸟飞车东头兴尔龙龟岁儿儿岁数楼钱银铁钢铜颜线纸笔画图书园场农渔牧猎猪鸡鸭鹅马羊狗猫虫虾蟹龙凤凰丽华贵贱买卖价货财贫富续断续转轮车军阵战争胜负将帅兵刀剑枪炮弹药医药疗养护卫检验诊断术学习惯练习题号码码头条约结约续绍红绿蓝紫绸缎织绣缝绳结网络线续维综统紧继绩纤鲜盐酱醋糖面饭饼饺麦谷粮仓库储藏积蓄丰盈亏损尽归还偿赠赏罚责备惩奖励劝谏咨询议论谈话语言词语谣谜谢诚谨谦让认识记忆读诵讲课试验证据调查访问讯询误误译译诗词志志汤姆么没总声艺丰办压阳阴际随险难静华万与专属层届属岛岭峡带帮几广厅应厂处备复杂赋禀赛奖励夸赞让态势丰绩优劣佳绩勤恳认真聪颖颖悟严谨积极热爱兴趣趣味关注注意专注坚持毅力鼓励赞扬骄傲满意轻松愉快兴奋激动温暖亲切热情开朗乐观积极师傅级课题练习讲话语词说读写听谈论述评论断续识记忆课堂学校教师学生同学朋友伙伴亲戚邻居医生护士司机农民工人职业',

  _toSimplified(text) {
    if (!this._tsMap) {
      this._tsMap = {};
      for (var i = 0; i < this.TRAD.length && i < this.SIMP.length; i++) {
        if (this.TRAD[i] !== this.SIMP[i]) this._tsMap[this.TRAD[i]] = this.SIMP[i];
      }
    }
    var map = this._tsMap, out = '';
    for (var j = 0; j < text.length; j++) out += map[text[j]] || text[j];
    return out;
  },

  // Meaning, not wording. 「非常有天赋」 and 「很有天赋」 are the same answer,
  // but as character strings they overlap only 3 of 5. Degree adverbs and
  // near-synonyms are folded to one form, and grammatical particles dropped,
  // before anything is compared — otherwise a correct translation phrased
  // differently from the reference is marked down for no good reason.
  ZH_FOLD: {
    // degree
    '非常':'很','十分':'很','特别':'很','格外':'很','相当':'很','挺':'很','极其':'很',
    '极为':'很','异常':'很','尤其':'很','分外':'很','好':'很',
    // frequency / time
    '经常':'常','时常':'常','往往':'常','总是':'常','老是':'常',
    '每日':'每天','天天':'每天','日常':'每天',
    // like / love
    '喜爱':'喜欢','热爱':'喜欢','爱好':'喜欢','钟爱':'喜欢','酷爱':'喜欢',
    // ability
    '天分':'天赋','才能':'天赋','才华':'天赋','资质':'天赋',
    // common nouns
    '男孩子':'男孩','小男孩':'男孩','女孩子':'女孩','小女孩':'女孩',
    '足球运动':'足球','体育运动':'运动','体育':'运动',
    // verbs
    '喜欢做':'喜欢','进行':'','从事':'',
  },
  ZH_DROP: '的了着地得呢吧啊吗呀嘛哦噢欸',

  _zhChars(text) {
    let t = this._toSimplified(String(text || ''));
    // Longest keys first so 「非常」 is folded before 「常」 can match inside it.
    const keys = Object.keys(this.ZH_FOLD).sort((a, b) => b.length - a.length);
    for (const k of keys) t = t.split(k).join(this.ZH_FOLD[k]);
    const drop = this.ZH_DROP;
    return t.replace(/[^\u4e00-\u9fa5]/g, '')
      .split('')
      .filter(c => drop.indexOf(c) < 0);
  },

  // Longest common subsequence over characters. Translation is free-form —
  // two correct translations of the same sentence share content words but not
  // word order or particles — so this measures overlap, not exactness. It is
  // a "did you get the meaning across" indicator, not a translation grade.
  scoreTranslation(reference, spoken) {
    var a = this._zhChars(reference), b = this._zhChars(spoken);
    if (!a.length) return { score: 0, covered: 0, total: 0, spoken: spoken };
    if (!b.length) return { score: 0, covered: 0, total: a.length, spoken: spoken };
    var prev = new Array(b.length + 1).fill(0);
    for (var i = 1; i <= a.length; i++) {
      var cur = [0];
      for (var j = 1; j <= b.length; j++) {
        cur[j] = a[i - 1] === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
      }
      prev = cur;
    }
    var lcs = prev[b.length];
    return {
      score: Math.round(lcs / a.length * 100),
      covered: lcs, total: a.length, spoken: spoken,
    };
  },

  // ===== 手机录音自检（v148）=====
  // Open ?micdiag=1 on the phone.
  //
  // 家长 2026-10-20：「红米 note 9 5G 用自带浏览器容易出问题，小米 11 / 13 就还好」。
  // 这类"就这个机型不行"的问题，靠改代码反复猜是最慢的路 —— 先让那台手机自己
  // 说出它到底哪一项不达标（采样率被降？爆音？掉帧？），再对症下药。
  //
  // 用法：让孩子在那台手机上打开 https://amyeng.top/?micdiag=1
  //   1. 点「开始检测」，允许麦克风；
  //   2. 正常读一句书上的英文（页面会显示实时音量条和峰值）；
  //   3. 松手后看报告 —— 把整段截图发给老师即可。
  runMicDiag() {
    const self = this;
    document.body.innerHTML = '';
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:99999;overflow:auto;'
      + 'padding:18px 16px 60px;font:15px/1.75 -apple-system,"PingFang SC",sans-serif;color:#222';
    box.innerHTML = '<h2 style="font-size:max(calc(19px*var(--fs)),var(--fs-min));margin:0 0 6px">🎤 手机录音自检</h2>'
      + '<p style="color:#666;margin:0 0 14px;font-size:max(calc(13px*var(--fs-sm)),var(--fs-sm-min))">老师排查用。孩子读一句英文就好，'
      + '读完把这一页截图发出来。</p>'
      + '<div id="md-status" style="min-height:52px;padding:12px;border-radius:10px;'
      + 'background:#f4f6fa;font-size:max(calc(14px*var(--fs)),var(--fs-min))">点下面的按钮开始</div>'
      + '<div id="md-meter" style="height:12px;border-radius:6px;background:#e6eaf2;margin:12px 0;overflow:hidden">'
      + '<div id="md-bar" style="height:100%;width:0%;background:#2ecc71;transition:width .05s"></div></div>'
      + '<button id="md-go" style="width:100%;padding:16px;border:0;border-radius:12px;'
      + 'background:#2b6cff;color:#fff;font-size:max(calc(17px*var(--fs)),var(--fs-min));font-weight:600">按住这里，读一句英文</button>'
      + '<div id="md-report" style="margin-top:18px"></div>';
    document.body.appendChild(box);

    const statusEl = box.querySelector('#md-status');
    const bar = box.querySelector('#md-bar');
    const btn = box.querySelector('#md-go');
    const rep = box.querySelector('#md-report');

    let holding = false;
    const start = function (ev) {
      if (ev) ev.preventDefault();
      if (holding) return;
      holding = true;
      statusEl.textContent = '正在录音…请正常读一句英文（读完松手）';
      Promise.resolve(Recorder.prime()).then(function () {
        return Recorder.start({
          onLevel: function (v) {
            const pct = Math.min(100, Math.round(v * 140));
            bar.style.width = pct + '%';
            bar.style.background = v > 0.9 ? '#e74c3c' : (v > 0.02 ? '#2ecc71' : '#e6eaf2');
          },
        });
      }).catch(function (e) {
        holding = false;
        statusEl.textContent = '打不开麦克风：' + (e && e.message ? e.message : e)
          + '\n请检查浏览器是否允许了麦克风权限。';
      });
    };
    const end = function (ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      if (!holding) return;
      holding = false;
      statusEl.textContent = '分析中…';
      Recorder.stop().then(function (out) {
        if (!out) { statusEl.textContent = '这一段什么都没录到（麦克风没出数据），再试一次。'; return; }
        statusEl.textContent = '✅ 录到了 ' + out.duration.toFixed(2) + ' 秒。报告在下面。';
        bar.style.width = '0%';
        const h = out.health || {};
        const rows = [
          ['录音采样率', (h.srcRate || 0) + ' Hz',
            h.lowRate ? '⚠️ 偏低（正常 16000）—— 高频丢失，声音会发闷' : '✅ 正常'],
          ['峰值', (h.peak || 0).toFixed(3),
            (h.peak || 0) < 0.03 ? '⚠️ 太小 —— 可能离太远 / 麦克风被挡' : '✅ 正常'],
          ['爆音占比', ((h.clipRatio || 0) * 100).toFixed(2) + '%',
            (h.clipRatio || 0) > 0.02 ? '⚠️ 偏高 —— 离嘴太近，声音会嘈杂' : '✅ 正常'],
          ['掉帧', (h.dropouts || 0) + ' 处',
            (h.dropouts || 0) > 0 ? '⚠️ 有空洞 —— 声音会断续' : '✅ 正常'],
          ['人声占比', ((h.voicedRatio || 0) * 100).toFixed(0) + '%',
            (h.voicedRatio || 0) < 0.05 ? '⚠️ 很少 —— 几乎没说话' : '✅ 正常'],
          ['录音时长', out.duration.toFixed(2) + ' 秒', ''],
        ];
        let html = '<div style="font-weight:600;margin-bottom:8px">报告</div>'
          + '<table style="width:100%;border-collapse:collapse;font-size:max(calc(13px*var(--fs-sm)),var(--fs-sm-min))">';
        rows.forEach(function (r) {
          html += '<tr>'
            + '<td style="padding:7px 4px;border-bottom:1px solid #eef1f6;color:#666;white-space:nowrap">' + r[0] + '</td>'
            + '<td style="padding:7px 4px;border-bottom:1px solid #eef1f6;font-weight:600;white-space:nowrap">' + r[1] + '</td>'
            + '<td style="padding:7px 4px;border-bottom:1px solid #eef1f6">' + r[2] + '</td>'
            + '</tr>';
        });
        html += '</table>';
        html += '<div style="margin-top:12px;font-size:max(calc(12px*var(--fs-sm)),var(--fs-sm-min));color:#888">'
          + '设备：' + ((navigator.userAgent || '').slice(0, 120)) + '</div>';
        html += '<div style="margin-top:6px;font-size:max(calc(12px*var(--fs-sm)),var(--fs-sm-min));color:#888">'
          + '判定：' + (out.healthLabel || '—') + '</div>';
        // 回放：家长自己也听一遍，比任何数字都直观
        try {
          const url = URL.createObjectURL(out.blob);
          html += '<div style="margin-top:14px"><div style="font-size:max(calc(13px*var(--fs-sm)),var(--fs-sm-min));color:#666;margin-bottom:6px">'
            + '听一下刚才的录音（这一条就是要发出去的那份）：</div>'
            + '<audio controls src="' + url + '" style="width:100%;height:40px"></audio></div>';
        } catch (e) {}
        html += '<div style="margin-top:18px;padding:12px;border-radius:10px;background:#f4f6fa;font-size:max(calc(13px*var(--fs-sm)),var(--fs-sm-min));line-height:1.8">'
          + '<b>怎么读这一页：</b><br>'
          + '· 采样率偏低 + 爆音偏高 → 这台机器的音频通路有问题，请先试试<b>关掉其他正在用麦克风的 App</b>，'
          + '或在系统设置里把"录音"权限重新授予浏览器；<br>'
          + '· 只有爆音偏高 → 让孩子离手机 10~15 厘米说话，不要贴着嘴；<br>'
          + '· 只有峰值太小 → 离远了一点，稍微靠近些；<br>'
          + '· 全部正常 → 这台机器的录音没问题，问题在识别端，把截图发出来。</div>';
        rep.innerHTML = html;
      }).catch(function (e) {
        statusEl.textContent = '收尾失败：' + (e && e.message ? e.message : e);
      });
    };

    btn.addEventListener('pointerdown', start);
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('pointerleave', function (e) { if (holding) end(e); });
  },

  // ===== TTS self-test =====
  // Open ?ttstest=1 on the phone. Two guesses have already been shipped
  // blind; this reports which step actually fails on the device that is
  // failing — fetch, decode, or play — for each endpoint and text length.
  async runTtsTest() {
    const WORD = 'beautiful';
    const SENT = 'Tom is a 10-year-old boy from England.';
    const enc = encodeURIComponent;
    const srcs = [
      ['同源 /api/tts', t => '/api/tts?av=' + this.ttsVer() + '&text=' + enc(t)],
      ['有道 dictvoice', t => 'https://dict.youdao.com/dictvoice?audio=' + enc(t) + '&type=2'],
      ['百度 gettts',    t => 'https://fanyi.baidu.com/gettts?lan=en&text=' + enc(t) + '&spd=3&source=web'],
    ];

    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;background:#fff;z-index:99999;overflow:auto;padding:16px;font:14px/1.7 -apple-system,sans-serif';
    box.innerHTML = '<h3 style="margin-bottom:8px">语音自检</h3>'
      + '<div id="tt-out">点下面的按钮开始（必须点一下，浏览器才允许播放）</div>'
      + '<button id="tt-go" style="margin-top:14px;padding:12px 22px;border-radius:999px;background:#F07000;color:#fff;font-size:max(calc(16px*var(--fs)),var(--fs-min))">开始测试</button>'
      + '<button id="tt-close" style="margin-left:8px;padding:12px 18px;border-radius:999px;background:#eee">关闭</button>';
    document.body.appendChild(box);
    box.querySelector('#tt-close').onclick = () => box.remove();

    box.querySelector('#tt-go').onclick = async () => {
      const out = box.querySelector('#tt-out');
      const lines = [];
      const say = m => { lines.push(m); out.innerHTML = lines.join('<br>'); };
      say('UA: ' + navigator.userAgent.slice(0, 70));
      say('speechSynthesis: ' + (window.speechSynthesis ? '有' : '无'));

      for (const [name, mk] of srcs) {
        for (const [label, text] of [['单词', WORD], ['句子', SENT]]) {
          const url = mk(text);
          // 1) can the file be fetched at all?
          let fetched = '—';
          try {
            const r = await fetch(url, { method: 'GET' });
            fetched = r.status + ' ' + (r.headers.get('content-type') || '');
          } catch (e) { fetched = '取不到 (' + (e.message || e) + ')'; }

          // 2) will the audio element actually play it?
          const played = await new Promise(resolve => {
            const a = new Audio();
            let done = false;
            const finish = v => { if (!done) { done = true; try { a.pause(); } catch (e) {} resolve(v); } };
            a.onplaying = () => finish('播放成功');
            a.onerror = () => finish('播放失败 code=' + (a.error && a.error.code));
            setTimeout(() => finish('超时未播放'), 6000);
            a.src = url;
            const p = a.play();
            if (p && p.catch) p.catch(e => finish('被拒绝: ' + (e.name || e)));
          });
          say('<b>' + name + ' · ' + label + '</b>：取 ' + fetched + ' ｜ ' + played);
        }
      }
      say('<br>把这一屏截图发给我。');
    };
  },

  // ===== Sound-alike matching =====
  // A syllable read correctly still comes back spelled differently: Whisper
  // wrote "No." for /noʊ/ (know), "Full." for ful, "T" for ti, "shine." for
  // chine. Comparing letters would fail a child who read it perfectly, so both
  // sides are reduced to a rough sound key first.
  _soundKey(w) {
    var x = String(w).toLowerCase().replace(/[^a-z]/g, '');
    if (!x) return '';
    x = x.replace(/^kn/, 'n').replace(/^wr/, 'r').replace(/^gn/, 'n')
         .replace(/^ps/, 's').replace(/^x/, 'z')
         .replace(/dge/g, 'j').replace(/tch/g, 'ch')
         .replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/qu/g, 'kw')
         .replace(/ch/g, 'sh')                 // chine -> shine
         .replace(/gh/g, '')                   // silent
         .replace(/([a-z])\1+/g, '$1');         // full -> ful
    // Silent-final-e and the w/vowel rules only make sense on a real word.
    // Applied to a single letter they erase it — "e" became "" and then
    // matched nothing, so a correctly read E scored as missed.
    if (x.length > 2) {
      x = x.replace(/e$/, '').replace(/([aeiou])w$/, '$1');
    }
    x = x.replace(/([aeiou])\1/g, '$1');
    return x || String(w).toLowerCase().replace(/[^a-z]/g, '');
  },

  // Lenient on purpose: one edit apart still counts. Being strict here means
  // telling a child they read it wrong when the recogniser simply spelled it
  // another way.
  _soundAlike(expected, heard) {
    if (!heard) return false;
    var a = this._soundKey(expected);
    if (!a) return false;
    var toks = String(heard).toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
    var self = this;
    return toks.some(function(t) {
      var b = self._soundKey(t);
      if (!b) return false;
      if (a === b) return true;
      if (a.length >= 3 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) return true;
      return self._editDistance(a, b) <= 1;
    });
  },

  // v93：字母判定。_soundAlike 不能拿来判单个字母 —— 它最后那条
  // `_editDistance <= 1` 在 26 个字母的宇宙里等于"几乎都对"：
  // B 和 P、B 和 D、M 和 N 的距离都是 1，会被判成读对了。
  // 这里认三件事：识别结果里直接出现了这个字母（"b"）、出现了它的字母名
  // 拼写（B → "bee" / "be"）、或者出现了它的读音写法（B → "buh"）。
  // v99 补齐第三类并压掉重复字母（"peee" → "pe"）—— 判别力不变（b/p、b/d、
  // m/n 仍然分得开），但识别端换一种写法不会再冤枉孩子。
  _letterOk(target, heard) {
    var t = String(target || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!t) return false;
    if (t.length !== 1) return this._soundAlike(target, heard);
    var s = String(heard || '').toLowerCase();
    if (!s) return false;
    var LNAMES = this._LNAMES;
    // v99：两边都先把重复字母压成一个再比 —— 识别端把短音写成 "peee"、"mmm"、
    // "buh"（读的是 /p/ /m/ /b/ 的音而不是字母名）很常见。以前只认字母名，
    // 孩子读对了反而被要求重读，卡在"全部读对才能走"上过不去（家长反馈）。
    var squash = function (x) { return String(x).replace(/([a-z])\1+/g, '$1'); };
    var allowed = (t + ' ' + (LNAMES[t] || '')).split(' ')
                   .filter(Boolean).map(squash);
    var toks = s.replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
    for (var i = 0; i < toks.length; i++) {
      if (allowed.indexOf(squash(toks[i])) >= 0) return true;
    }
    // 注意：这里**不**做"子串包含"兜底（比如 "sea" 里含 e 就算 e 读对）——
    // 那会让 c 的字母名反过来匹配给 e，把读错的判成读对。宁可让它重读。
    return false;
  },

  // 26 个字母的"字母名 / 读音 / 字母本身"三种写法（v99 建立，v101 提到外面
  // 给 _letterNear、_letterish 共用）。识别端对同一个字母可能吐出其中任一种。
  _LNAMES: {
    a: 'ay eh ei ey ah uh',  b: 'be bee bi buh',    c: 'ce see sea cee',
    d: 'de dee di duh',      e: 'ee eh ey',         f: 'ef eff fuh',
    g: 'ge gee guh',         h: 'aitch haitch ech huh',
    i: 'eye ai ay ih',       j: 'jay je juh',       k: 'kay ka kah kuh',
    l: 'el ell luh',         m: 'em emm muh',       n: 'en enn nuh',
    o: 'oh owe',             p: 'pe pee pea puh',   q: 'cue queue que kyu',
    r: 'are ar ruh',         s: 'es ess suh',       t: 'te tea tee ti tuh',
    u: 'you yu uh',          v: 've vee vuh',       w: 'double www wuh',
    x: 'ex eks axe',         y: 'why wye',          z: 'zee zed ze',
  },

  // 清浊 / 易混辅音对（v101）。这两者之间只差一个音，但**是另一个字母** ——
  // 孩子把 B 读成 /p/、把 D 读成 /t/，那是真读错，不许走"发音不准"这条放行路。
  _MIX_PAIRS: { b: 'p', p: 'b', d: 't', t: 'd', g: 'k', k: 'g', v: 'f', f: 'v',
                z: 's', s: 'z', m: 'n', n: 'm' },

  // 字母名首音相同的一小撮（g/j 都是 /dʒ/，c/k 都是 /k/，s/c 都是 /s/）：
  // 识别端把 G 写成 "jee"、把 K 写成 "see" 是同一个音换了拼法，不是读错。
  _SAME_INITIAL: { g: 'j', j: 'g', c: 's', s: 'c', k: 'c', i: 'y', y: 'i',
                   u: 'w', w: 'u', o: 'u' },

  // v101：发音**不准** ≠ 读**错**。家长原话：「如果是字母发音不准，不是很严重
  // 的话，就给过 60 分以上。如果单个字母读错了，那该错的就是错，要求重读。」
  //
  // 识别回来的东西不是目标字母的标准写法，但听得出就是它 —— 口音、拖长
  // （"deek" ≈ dee）、被写成同音的另一种拼法（x → "ks"、g → "jee"）—— 算过。
  // 拦在门外的是 _MIX_PAIRS：一步之差落到另一个字母的读音上，那是读错。
  _letterNear(target, heard) {
    var t = String(target || '').toLowerCase().replace(/[^a-z]/g, '');
    if (t.length !== 1) return false;
    var toks = String(heard || '').toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
    if (!toks.length) return false;
    var self = this;
    var squash = function (x) { return String(x).replace(/([a-z])\1+/g, '$1'); };
    var forms = ((this._LNAMES[t] || '') + ' ' + t).split(' ').filter(Boolean).map(squash);
    for (var i = 0; i < toks.length; i++) {
      var tok = squash(toks[i]);
      if (!tok || tok.length > 7) continue;
      if (this._letterOk(t, tok)) return true;
      // 明确是**另一个字母**的读法（K 的 "kay" 出现在读 C 的时候、P 的 "puh"
      // 出现在读 B 的时候）—— 那不是"发音不准"，是真读错，走重读。
      var other = false;
      for (var c = 97; c <= 122; c++) {
        var L = String.fromCharCode(c);
        if (L !== t && this._letterOk(L, tok)) { other = true; break; }
      }
      if (other) continue;
      for (var j = 0; j < forms.length; j++) {
        var f = forms[j];
        var sameHead = tok.charAt(0) === f.charAt(0);
        var sameSoundHead = self._SAME_INITIAL[tok.charAt(0)] === f.charAt(0);
        // 尾音写法（X 的 "ks" ⊂ "eks"）：首字母对不上，但尾部一模一样
        var suffixy = tok.length >= 2 && f.length >= 2 && f.slice(-tok.length) === tok;
        var prefixy = tok.length >= 2 && f.length >= 2 && tok.indexOf(f) === 0;
        if (!(sameHead || sameSoundHead || suffixy || prefixy)) continue;
        var dist = this._editDistance(tok, f);
        var close = Math.abs(tok.length - f.length) <= 2;
        if (dist <= 1 && !this._mixOnly(tok, f)) return true;
        // 长字母名（W 的 "double"、H 的 "aitch"）容易被听走形一位两位；
        // 短形式（"ah" ↑ "are"）只认长度差不超过 1 的吞音。
        // v106：差两位的那一档再松一格 —— 只要有一边 ≥3 个字母就认（"aye" ≈ "ay"、
        // "deed" ≈ "de"）。这是"听走形"不是"读成别的字母"：落到另一个字母的读音上
        // 的那一步，已经在上面 `other` 那道闸里被拦掉了，这一格放宽碰不到 b/p、m/n。
        if (dist === 2 && close && Math.max(tok.length, f.length) >= 3) return true;
      }
    }
    return false;
  },

  // 两个短 token 的唯一差别是不是"清浊 / 易混对"那一步（b↔p、d↔t…）。
  _mixOnly(a, b) {
    if (a.length !== b.length) return false;
    var diff = -1;
    for (var i = 0; i < a.length; i++) {
      if (a.charAt(i) === b.charAt(i)) continue;
      if (diff >= 0) return false;
      diff = i;
    }
    if (diff < 0) return false;
    return this._MIX_PAIRS[a.charAt(diff)] === b.charAt(diff);
  },

  // 识别结果到底像不像"某个字母音"。不像 = 识别幻觉（实测 E 回来 "Capitoli"、
  // W 回来 "www."），不该算孩子读错，归到"没听清"。
  _letterish(heard) {
    var toks = String(heard || '').toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
    if (!toks.length) return false;
    var squash = function (x) { return String(x).replace(/([a-z])\1+/g, '$1'); };
    for (var i = 0; i < toks.length; i++) {
      var tok = squash(toks[i]);
      if (!tok || tok.length > 7) continue;
      for (var c = 97; c <= 122; c++) {
        var L = String.fromCharCode(c);
        if (this._letterOk(L, tok) || this._letterNear(L, tok)) return true;
      }
    }
    return false;
  },

  // 识别端只回了一个孤立单字母、而且不是目标字母 —— 这是它自己在猜（实测孩子
  // 读 D 回来 "N"），不足以定性"读错"。真读错要有读音证据（"puh" 之类）。
  _singleLetterGuess(heard) {
    var toks = String(heard || '').toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
    for (var i = 0; i < toks.length; i++) if (toks[i].length === 1) return true;
    return false;
  },

  // v119：音节格子的"没听清"判定。一个音节（beau / ti / ful）是 0.3~0.5 秒的
  // 短音，识别端经常把它写成一整串别的东西（读 "beau" 回来 "bow and arrow"）。
  // 这种结果里没有"孩子读了另一个音节"的证据，不该判红挡路（家长：
  // "只要不是明显的错，都让过"）。只有**单** token、而且长度和目标差不多时，
  // 才算真的读出了另一个音 —— 那种仍然判错、要他重读。
  _syllableUnclear(target, heard) {
    var t = String(target || '').toLowerCase().replace(/[^a-z]/g, '');
    var toks = String(heard || '').toLowerCase().replace(/[^a-z\s]/g, ' ').split(/\s+/).filter(Boolean);
    if (!toks.length) return true;
    if (toks.length > 1) return true;
    return toks[0].length >= t.length + 3;
  },

  // ===== Spell-then-say =====
  // One implementation for every spelling exercise (letters, syllables, and
  // anything added later): hold each piece to read it, hold the whole word,
  // then hear the takes stitched together.
  //
  // Syllables ARE scored; letters are not. A syllable is a pronounceable
  // chunk the recogniser handles well (know, ledge, ful all came back right,
  // via _soundAlike). An isolated letter is not: E came back as "Capitoli"
  // and W as "www." — scoring those would fail a child who read correctly.
  _renderSpellRead(m, mi, dayIdx, word, units, kind) {
    var self = this;
    Recorder.warmUp(); Api.warmup();          // so the first hold does not clip the start
    var selfSync = this;
    setTimeout(function(){ selfSync._syncVocabFootLabel(mi, dayIdx); }, 0);
    this._spell = { mi: mi, kind: kind, word: word.word, total: units.length,
                    takes: {}, unitScores: {}, wordTake: null, score: null,
                    units: units.slice(), phase: 'pieces',
                    // v119：连读读完之前不许去下一个单词。finished/allOk 只说明
                    // "逐格读完了"，contDone 才说明"整串连起来读通过了"。
                    contDone: false };

    var html = '<div class="vocab-step-label">' + (kind === 'letter' ? '字母跟读' : '音节拼合') + '</div>';
    html += this._wordImage(word, true);
    html += '<div class="vocab-word">' + word.word + '</div>';
    html += '<div class="vocab-phonetic">' + word.phonetic + '</div>';
    html += '<div class="read-instruction">按住每个格子读一遍，再按住整词读一遍</div>';

    // v119：这一屏**不再放示范**，也不再挂"先听一遍"的门禁 —— 家长要求
    // "点住单个字母就能读，不要为了听示范先等一段合成、也不要每格都等评分"。
    // 于是整个词卡流程里只留**一处**听：读完所有格子的最后一屏「连起来读」
    // （见 startContinuous），那一段示范与这里的 _spellDemo 逐字相同。
    // 示范这一屏就先预取好，孩子走到连读那屏时点下去是零等待。
    this.prefetchTts(this._spellDemo(kind, units, word.word));

    html += '<div class="spell-row" id="spell-row-' + mi + '">';
    units.forEach(function(u, i) {
      html += '<div class="spell-box hold-target" id="spell-' + mi + '-' + i + '"'
           + ' onpointerdown="App._readUnit(event,' + mi + ',' + i + ')"'
           + ' onpointerup="App._holdEnd(event)" onpointercancel="App._holdEnd(event)"'
           + ' oncontextmenu="return false">'
           + (kind === 'letter' ? String(u).toUpperCase() : u) + '</div>';
    });
    // The whole word is just another box — same shape, on its own line but
    // still sized to the word, not stretched across the row.
    html += '<div class="spell-break"></div>';
    html += '<div class="spell-box spell-word hold-target" id="spell-word-' + mi + '"'
         + ' onpointerdown="App._readFullWord(event,' + mi + ')"'
         + ' onpointerup="App._holdEnd(event)" onpointercancel="App._holdEnd(event)"'
         + ' oncontextmenu="return false">' + word.word + '</div>';
    html += '</div>';

    html += '<div id="spell-status-' + mi + '"></div>';
    html += '<div id="spell-result-area-' + mi + '"></div>';
    html += '<div id="letter-read-btn-' + mi + '" style="display:none;margin-top:12px">';
    html += '<button class="vocab-btn" onclick="App.nextVocabStage(' + mi + ',' + dayIdx + ',' + m.words.length + ',' + word.stages.length + ')">我读好了 →</button>';
    html += '</div>';
    return html;
  },

  // 按住格子的瞬间，把正在读的字母/音节放大悬浮在页面上方 —— 手指正好
  // 挡住格子里的小字，孩子按着 D 却看不见 D（家长实测反馈）。悬浮层
  // pointer-events:none，不挡任何手势，松手即消失。
  _spellPeekShow(label) {
    this._spellPeekHide();
    var d = document.createElement('div');
    d.id = 'spell-peek';
    d.className = 'spell-peek';
    d.textContent = label;
    document.body.appendChild(d);
  },
  _spellPeekHide() {
    var d = document.getElementById('spell-peek');
    if (d && d.remove) { try { d.remove(); } catch (e) {} }
  },

  // 拼读示范串（v94）：字母阶段 = "Letters: G-U-I-T-A-R, guitar"。
  //
  // 这一句是整块拼读的地基，写法是实测出来的，改之前先看这段结论
  // （线上 TTS → ASR 往返，20 个高频词 × 一轮格式矩阵）：
  //   · 逗号分隔（v93 前："G, U, I, T, A, R. guitar"）：字母串本身正好能
  //     拼成真词时，阿里云会"自作聪明"把整串读成那个单词 —— guitar 听到
  //     "GUITAR GUITAR"、beautiful 听到 "BEAUTIFUL BEAUTIFUL"，孩子根本
  //     没听到字母。家长说"不自然、不够丝滑"根子在这。
  //   · 换成连字符接整词（v93："G-U-I-T-A-R - guitar"）：guitar 修好了，
  //     camera 又栽了（C-A-M-E-R-A 同样被读成 "CAMERA CAMERA"）—— 只换
  //     分隔符是按不住的，它换一种拼读路径照样能合并。
  //   · 句点分隔（"G. U. I. T. A. R."）、斜杠、零宽字符：全部更差，成段乱读。
  //   · 真正稳的是「先声明这是字母，再一口气连读，最后用逗号接整词」：
  //     "Letters: C-A-M-E-R-A, camera" —— 20 个词全部逐字母读对，
  //     字母之间没有停顿（比逗号版本更连），也不再触发那个"智能拼读"。
  //
  // v102：连字符版漏了一类情况 —— **局部**子串拼成真词。前缀 + 连字符只挡住
  // 了"整串拼成词"（GUITAR），挡不住"中间几个字母恰好是一个词"：
  //   panda  的 P-[A-N-D]-A     → A-N-D 被读成英文单词 "and"
  //   island 的 I-S-L-[A-N-D]   → 同上
  // 实测（线上 TTS → ASR 回灌）：
  //   "Letters: P-A-N-D-A, panda"  → 识别 "Letters P, A, and D."
  //   ↑ N 的字母名 /en/ 直接消失（听感就是 /n/），末尾的 A 和整词 panda 也没读。
  //   这正是家长反馈的"字母 N 发音不好，读成了 n"。
  // 换成逗号（保留 Letters: 前缀，它负责挡"智能拼读"）后同一句实测：
  //   "Letters: P, A, N, D, A, panda" → "Letters P A N D"
  //   "Letters: I, S, L, A, N, D, island" → "Letters I S L A N D island."
  //   "Letters: G, U, I, T, A, R, guitar" → "Letters G U I T A R guitar."
  // 字母与整词都完整。逗号本身不会被读出来（斜杠就会 —— 实测 "P/A/N/D/A"
  // 识别成 "P S L E San"，那是在读单词 slash）。
  // 音节阶段（beau, ti, ful）拼起来本来就是词的读音，就是教学目标，沿用原样。
  _spellDemo(kind, units, word) {
    if (kind === 'letter') {
      var us = (units || []).map(function(u) { return String(u).toUpperCase(); });
      return 'Letters: ' + us.join(', ') + ', ' + word;
    }
    return (units || []).join(', ') + '. ' + word;
  },

  _readUnit(ev, mi, idx) {
    var self = this;
    // v119：不再有"先听完示范才能读"的门禁 —— 家长要的是"点住就能读、
    // 一格一格往下走，别为了一段示范在原地等合成"。这一屏的示范已取消，
    // 唯一那一段留在连读屏（startContinuous）。
    var el = document.getElementById('spell-' + mi + '-' + idx);
    if (!el) return;
    var label = el.textContent.trim();
    var status = document.getElementById('spell-status-' + mi);
    var isLetter = this._spell.kind === 'letter';
    // v93：把整串字母喂给识别端当 initial_prompt。孤立字母本来就是
    // whisper 的软肋（v91 实测 E 回来是 "Capitoli"、W 是 "www."），
    // 偏置之后它朝这串字母解码，读对的字母被听岔的比例明显下降。
    var hint = isLetter ? this._spell.units.join(', ') : label;
    el.classList.add('reading');
    this._spellPeekShow(isLetter ? label.toUpperCase() : label);
    // v96：这一格是「一个字母」或「一个音节」，都是 0.5 秒上下的孤立音，
    // 先要 Cloudflare 认 —— 阿里云对这类音频基本吐空（实测 10 个字母 9 个
    // 返回空）。整句跟读不受影响，仍走更快的阿里云。
    this._holdStart(ev, 'unit-' + mi + '-' + idx, label, status, function(out, text) {
      el.classList.remove('reading');
      self._spellPeekHide();
      if (!out) return;
      el.classList.add('read-done');
      if (out.samples) self._spell.takes[idx] = out.samples;   // kept for the joined playback
      self._spell.finished = false;      // a new take must re-run the summary

      // v93：这里原来有一句 self.speak(label) —— 松开手后机器念一遍这个字母。
      // 家长明确不要（"读 B 就不要读出来 B，直接让学生点一下 B，学生自己说 B"），
      // 所以字母跟读全程静音。音节保留回放。
      if (!isLetter) self.speak(label);

      // v93：字母也判对错 —— 家长的规则是「哪个字母读错了要显出来，
      // 全部读对才能走到下一个单词」。判定用专门的 _letterOk，不能拿
      // _soundAlike 判单字母：它容忍一个编辑距离，而 26 个字母两两距离
      // 几乎都是 1（b/p、b/d、m/n 全判"对"），等于没判。
      var ok = isLetter ? self._letterOk(label, text) : self._soundAlike(label, text);
      // v101：发音**不准**但听得出就是这个字母 → 也算过。家长原话：「如果是字母
      // 发音不准，不是很严重的话，就给过 60 分以上；如果单个字母读错了，那该错
      // 的就是错，要求重读」。落到另一个字母的读音上（b→"puh"、d→"tee"）由
      // _letterNear 里的 _MIX_PAIRS 拦住，仍然算错。
      var near = !ok && isLetter && self._letterNear(label, text);
      if (near) ok = true;
      // v99：识别端一个字都没回来 ≠ 孩子读错了。孤立字母/短音节本来就难识别
      // （prefer=cf 的说明见 _holdStart），把"没听清"也算成错，孩子就会
      // 卡在"全部读对才能走"上永远过不去 —— 家长反馈的"跑不通"就是这个。
      // v101 再补两种"定不了性"的情形：识别端自己猜的孤立单字母（实测读 D 回来
      // "N"）、以及根本不像任何字母音的幻觉词（读 E 回来 "Capitoli"）——
      // 两者都没有"孩子读了别的字母"的证据，不该判红。
      // v119：家长再次强调「只要不是明显的错，都让过」—— 判定再放一档：
      //   ① 音节这一格也不再要求"认出音节本身"才算过，凡是**没有**听到
      //      "另一个音节"的证据（识别回来是一串词、或者音节被拆成好几个
      //      token）一律按"没听清"放行；
      //   ② 只有 `_letterNear` / `_soundAlike` 明确落到另一个字母/另一个
      //      音节的读法上，才判错、才要求重读。
      var unclear = !text;
      if (!unclear && !ok) {
        unclear = isLetter
          ? (self._singleLetterGuess(text) || !self._letterish(text))
          : self._syllableUnclear(label, text);
      }
      self._spell.unitScores[idx] = { label: label, ok: unclear ? undefined : ok,
                                     unclear: unclear, near: near, heard: text };
      el.classList.toggle('read-miss', !unclear && !ok);
      el.classList.toggle('read-unclear', unclear);
      el.classList.toggle('read-near', near);
      if (status) {
        // v119：这里不再报分数、也不再报"识别成什么" —— 家长要的是「哪一格
        // 是错的、重读那一格」，不是每一格都停下来等一个分数。所以只有两种
        // 反馈：过了（打勾）、要重读（点名那一格）。
        status.innerHTML = '<div class="tap-result ' + ((ok || unclear) ? 'good' : 'bad') + '">'
          + (ok ? (near ? '✅ 有点不准，算你过' : '✅ 读对了')
                : (unclear ? '✅ 过（这个音算对了）'
                           : '🔁 这一格再读一次「' + label + '」'))
          + '</div>';
      }
      // v119：删掉了这里的 Api.submitSpeakingScore（原来每个字母/音节都提交
      // 一次分数）。家长："不用每个都判分，只要标出哪个字母是错的、重读那一格，
      // 这样不用等分能快一些"。老师端看到的是整词与连读的分（_readFullWord /
      // _readContinuous 仍在提交），字母级的细粒度分数不再上报。
      self._spellProgress(mi);
    }, true, 'en', hint, 'cf', true);  // v99：v96 的注释说字母/音节要 CF 先认，代码却
                                  // 一直没把 'cf' 传下来 —— 结果是先白等阿里云
                                  // （它对孤立音基本吐空）再排 CF。补上，
                                  // 单个字母的识别时长直接砍掉一段。
                                  // v106 第 10 参 true：说完了自动收，不用一直按着。
  },

  async _readFullWord(ev, mi) {
    var self = this;
    // v119：同 _readUnit —— 这一屏没有门禁了，按住就读。
    var el = document.getElementById('spell-word-' + mi);
    var status = document.getElementById('spell-status-' + mi);
    var wordText = this._spell.word;
    if (el) el.classList.add('reading');
    this._spellPeekShow(wordText);
    this._holdStart(ev, 'word-' + mi, wordText, status, async function(out, text) {
      if (el) el.classList.remove('reading');
      self._spellPeekHide();
      if (!out) return;
      if (el) el.classList.add('read-done');
      self.speak(wordText);
      self._spell.finished = false;      // re-reading must re-score and redraw
      var a = self.alignSpeech(wordText, text || '');
      // v139：识别端没回话但确实出了声 → 算读过。分数按及格给，不判 0 分 ——
      // 判 0 分会让「连续读」那一格一直灰着，孩子只能反复重读整词。
      self._micNote(out, 'v148');
      var voiceOk = !text && self._judgeSilence(out).voiceOk;   // v148
      var score = voiceOk ? self.PASS_SCORE : self._wordTakeScore(wordText, text || '', a);
      self._spell.wordTake = out.samples || null;
      self._spell.score = score;
      self._spell.heard = text || (voiceOk ? '（这段已经录下来了）' : null);
      if (status) {
        status.innerHTML = '<div class="tap-result ' + (score >= 60 ? 'good' : 'bad') + '">'
          + (voiceOk ? '✅ 整词读过了' : '整词 ' + score + ' 分')
          + (text ? '<span class="tap-heard">识别：' + text + '</span>'
                  : '<span class="tap-heard">' + (voiceOk ? '录音已保存，可以继续' : '没识别出内容') + '</span>') + '</div>';
      }
      Api.submitSpeakingScore({
        studentId: self._myStudentId(), dayIdx: self.state.currentDay,
        moduleIdx: mi, itemIdx: 99, round: 1, type: 'word',
        label: wordText, score: score, spoken: text, source: 'asr',
      });
      self._spellProgress(mi);
    }, null, 'en', wordText, '', true);   // v106：整词也说完了自动收（第 10 参）
  },

  // 整词打分（v92）：逐词对齐对"目标只有一个词"的目标太狠了 —— 识别把
  // breakfast 听成 "break fast" 两个词，逐词对齐 0 分；孩子明明读对了。
  // 单词目标改成字符级比对：把识别结果的字母连成一串和目标比编辑距离，
  // 轻微口音/个别字母含糊扣得少，多出来的幻觉音节照实扣。
  _wordTakeScore(target, heard, align) {
    var t = String(target || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    var s = String(heard || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!t || !s) return align ? align.score : 0;
    if (s === t) return 100;
    var dist = this._editDistance(t, s);
    var pen = (dist / Math.max(t.length, s.length)) * 100 * 1.3;   // 放宽：个别字母含糊不挡过关
    return Math.max(align ? align.score : 0, Math.max(0, Math.round(100 - pen)));
  },

  // Nothing advances on its own — the child decides when to finish.
  _spellProgress(mi) {
    var sp = this._spell;
    var done = Object.keys(sp.takes).length;
    var area = document.getElementById('spell-result-area-' + mi);
    if (!area) return;
    if (done >= sp.total && sp.wordTake) {
      // Everything is read — play the stitched take back and show the score
      // straight away. Only moving on to the NEXT exercise waits for a tap.
      if (!sp.finished) { sp.finished = true; this._finishSpell(mi); }
      return;
    } else {
      area.innerHTML = '<div class="fs-12 text-sub">已读 ' + done + '/' + sp.total
        + (sp.wordTake ? '，整词已读' : '，整词未读') + '</div>';
    }
  },

  // Stitch every take into one clip so the child hears the pieces then the
  // whole word in sequence, and show the word score.
  // Phase A summary. Deliberately compact: it has to fit the fixed stage
  // height without scrolling, so scores go in a grid rather than one row per
  // letter, and there is no audio player here — the recording belongs to
  // phase B, where the whole thing is read in one breath.
  _finishSpell(mi) {
    var sp = this._spell;
    var area = document.getElementById('spell-result-area-' + mi);
    if (!area) return;

    var cells = '';
    var missed = [];
    for (var i = 0; i < sp.total; i++) {
      var u = sp.unitScores[i];
      var lbl = (u && u.label) || (sp.units && sp.units[i]) || '·';
      if (sp.kind === 'letter') lbl = String(lbl).toUpperCase();
      // v101：多一档 near（发音不准但算过）—— 汇总里它既不是红（读错）也不是
      // 纯黄（没听清），单独一色，家长一眼能看出"这个音还要再练"。
      var state = !u ? 'na'
        : (u.unclear ? 'unclear'
                     : (u.ok === undefined ? 'done'
                                           : (u.near ? 'near' : (u.ok ? 'ok' : 'bad'))));
      // v99：只有"确认读错"才进重读名单。"没听清"（识别端没回内容）不算 ——
      // 把识别失败当成孩子的错，就是这条路上"永远过不去"的根源。
      if (state === 'bad') missed.push(lbl);
      cells += '<span class="sc-cell ' + state + '">' + lbl + '</span>';
    }
    // v93：家长要求「哪个字母读错了要显出来，全部读对才能走到下一个单词」。
    // 以前这里只看「每个格子都读过了」，读错照样解锁 —— 现在按对错解锁。
    sp.allOk = missed.length === 0;
    var noSpeech = !sp.heard;

    var html = '<div class="spell-summary">';
    html += '<div class="ss-head"><span class="ss-score">'
         + (noSpeech || sp.score === null ? '—' : sp.score) + '</span>'
         + '<span class="ss-label">' + (noSpeech ? '整词还没读到（再按一次就好）' : '整词得分') + '</span></div>';
    html += '<div class="sc-grid">' + cells + '</div>';
    if (sp.allOk) {
      // v119：全部读对 → **弹一个卡片**出来（原来只是汇总末尾一颗普通按钮，
      // 孩子常常看不到、直接去点底部那个灰着的「下一个单词」）。卡片里只有
      // 一件事可做：连起来读一遍。读完它底部按钮才会亮。
      html += '<div class="spell-pop" id="spell-pop-' + mi + '">'
           +  '<div class="spell-pop-card">'
           +  '<div class="spc-emoji">🎉</div>'
           +  '<div class="spc-title">全部读对啦！</div>'
           +  '<div class="spc-sub">最后一步：先听一遍，再连起来读</div>'
           +  '<button class="word-read-btn" onclick="App.startContinuous(' + mi + ')">连续读一遍 →</button>'
           +  '</div></div>';
    } else {
      html += '<div class="spell-retry-hint">还有 ' + missed.length + ' 个要重读：'
           + missed.join('、') + '<span>按住红色格子再读一次</span></div>';
    }
    html += '</div>';
    area.innerHTML = html;
    // v90 修复：这里原来调的 this._playCelebrate() 根本不存在（历史笔误），
    // 每次读完都会抛 TypeError，把后面的 _syncVocabFootLabel 一起打断 ——
    // 在新的「读完才放行」逻辑下这会让孩子永远过不去。换成真函数。
    // v93：只有全读对才庆祝 —— 还有错字母时放庆祝动画等于告诉他"过了"。
    if (sp.allOk) this._showCelebration(area);
    this._syncVocabFootLabel(mi, this.state.currentDay);
  },

  // ===== Phase B: read the whole thing in one take =====
  // One hold, letters then the word, straight through. This is the take that
  // gets recorded, played back and scored — the phase A drill is for hearing
  // each piece against the model.
  startContinuous(mi) {
    var sp = this._spell;
    if (!sp) return;
    sp.phase = 'continuous';
    sp.contMiss = false;     // v93：重进连读阶段时清掉上一次的判定
    // v119：还没读出结果之前，这一遍不算数 —— 底部「下一个单词」重新锁上。
    sp.contDone = false;
    this._syncVocabFootLabel(mi, this.state.currentDay);
    var seq = (sp.units || []).map(function(u) {
      return sp.kind === 'letter' ? String(u).toUpperCase() : u;
    }).concat([sp.word]);
    var area = document.getElementById('spell-result-area-' + mi);
    var row = document.getElementById('spell-row-' + mi);
    if (row) row.style.display = 'none';
    var instr = document.querySelector('.read-instruction');
    if (instr) instr.textContent = '按住不放，把下面的字母和单词连着读一遍';

    // 先听再读：连读也要先听一遍完整串法，孩子才知道"连着读"是什么节奏。
    // v119：这是整个词卡流程里**唯一**的一段示范（逐字母那一屏的示范去掉了，
    // 家长只留这一处）。它在逐字母那一屏就已经预取过，这里点下去即出声音。
    var cgid = this._gid('contg', mi);
    this._gateReset(cgid);   // v184：重进连读屏 = 重新先听示范串（详见 _gateReset 注释）
    var contDemo = this._spellDemo(sp.kind, sp.units, sp.word);
    this.prefetchTts(contDemo);
    var html = '<div class="gate-bar"><button type="button" class="gate-listen" data-gate="' + cgid
         + '" data-say="' + this._escHtml(contDemo) + '">🔊 先听一遍（连起来读）</button></div>';
    html += '<div class="cont-seq gate-locked" data-gate="' + cgid + '">' + seq.map(function(x, i) {
      return '<span class="cont-item" id="cont-' + mi + '-' + i + '">' + x + '</span>';
    }).join('') + '</div>';
    html += '<button class="word-read-btn hold-target gate-locked" data-gate="' + cgid + '" id="cont-btn-' + mi + '"'
         + ' onpointerdown="App._readContinuous(event,' + mi + ')"'
         + ' onpointerup="App._holdEnd(event)" onpointercancel="App._holdEnd(event)"'
         + ' oncontextmenu="return false">按住连续读</button>';
    html += '<div id="cont-status-' + mi + '"></div>';
    html += '<div id="cont-result-' + mi + '"></div>';
    if (area) area.innerHTML = html;
  },

  _readContinuous(ev, mi) {
    var self = this;
    var cgid = this._gid('contg', mi);
    if (!this._gateOpen(cgid)) { this._gateNudge(cgid); return; }   // 先听再读
    var sp = this._spell;
    var btn = document.getElementById('cont-btn-' + mi);
    var status = document.getElementById('cont-status-' + mi);
    var seq = (sp.units || []).concat([sp.word]);
    if (btn) btn.classList.add('reading');
    // v93：把整串（字母 + 整词）喂给识别端做 initial_prompt 偏置 —— 串读时
    // whisper 更容易按顺序把每个字母听出来，这是「全对才放行」能成立的前提。
    var contHint = seq.map(function(x) {
      return sp.kind === 'letter' ? String(x).toUpperCase() : x;
    }).join(', ');

    this._holdStart(ev, 'cont-' + mi, sp.word, status, function(out, text) {
      if (btn) btn.classList.remove('reading');
      if (!out) return;
      // v139：识别端没回话但确实出了声 → 连读成立，不让孩子重复整串。
      self._micNote(out, 'v148');
      var voiceOk = !text && self._judgeSilence(out).voiceOk;   // v148
      var res = self._scoreSequence(seq, text);
      sp.contScore = voiceOk ? self.PASS_SCORE : res.score;
      sp.contHeard = text;
      // v93：连续读也必须整串都被听到才放行（家长："同样也是全部读的
      // 没问题了才能走"）。没读全就把底部按钮重新按下去；上面已经给每个
      // 片段标了 ok / miss，孩子看得见漏的是哪个。
      // v100：整词被听到（res.wordHit）就算连读成立 —— 孤立字母识别不到不是
      // 孩子的错，不能因为这个把人锁在门外（家长：读得很好却十几分、过不去）。
      sp.contMiss = voiceOk ? false : (!text || (!res.wordHit && res.ok < seq.length));
      // v119：这一遍读全了，才算"这个单词读完了" —— 底部「下一个单词」这才
      // 亮起来。没读全就一直是灰的（家长："这个单词没有读完，下一个单词这个
      // 地方永远是虚的"）。
      sp.contDone = !sp.contMiss;

      // Mark which pieces were actually heard.
      seq.forEach(function(x, i) {
        var el = document.getElementById('cont-' + mi + '-' + i);
        if (el) el.className = 'cont-item ' + (res.hits[i] ? 'ok' : 'miss');
      });

      var joined = out.samples ? Recorder.join([out.samples], 0) : null;
      var html = '<div class="spell-summary">';
      html += '<div class="ss-head"><span class="ss-score">'
           + (text ? res.score : (voiceOk ? '✓' : '—')) + '</span><span class="ss-label">'
           + (voiceOk ? self.VOICE_PASS_LABEL
                      : (text ? (res.wordHit
                        // v100：整词读对但字母格没被识别到时，别再写「读到 2/6」
                        // 让孩子以为读漏了大半 —— 那句话本身就是误报。
                        ? '连续读得分 · 整词读对了'
                        : '连续读得分 · 读到 ' + res.ok + '/' + seq.length)
                   : '这次没录到声音，再读一次')) + '</span></div>';
      if (joined) {
        html += '<audio id="cont-audio-' + mi + '" controls src="' + URL.createObjectURL(joined.blob)
             + '" style="width:100%;max-width:280px;height:32px"></audio>';
      }
      html += '<div class="ss-actions">';
      html += '<button class="btn-ghost" onclick="App.startContinuous(' + mi + ')">再读一次</button>';
      html += '</div></div>';
      var slot = document.getElementById('cont-result-' + mi);
      if (slot) slot.innerHTML = html;
      if (status) status.innerHTML = '';

      var audio = document.getElementById('cont-audio-' + mi);
      if (audio) { var p = audio.play(); if (p && p.catch) p.catch(function(){}); }

      Api.uploadRecording(out.blob, {
        studentId: self._myStudentId(), dayIdx: self.state.currentDay,
        moduleIdx: mi, itemIdx: 97, round: 1, type: 'continuous',
        label: sp.word, score: res.score, spoken: text,
      }).catch(function(){});
      Api.submitSpeakingScore({
        studentId: self._myStudentId(), dayIdx: self.state.currentDay,
        moduleIdx: mi, itemIdx: 97, round: 1, type: 'continuous',
        label: sp.word, score: res.score, spoken: text, source: 'asr',
      });
      self._syncVocabFootLabel(mi, self.state.currentDay);
    }, true, 'en', contHint, 'cf', 1200);    // v96：连读是一串字母，同 _readUnit 走 Cloudflare
                                             // v106：连读串本身 2~4 秒，安静窗口放宽到
                                             // 1200ms —— 字母之间、字母与整词之间不会停这么久，
                                             // 但孩子读完了就不用一直按着（家长："点久了不耐烦"）。
  },

  // How much of the expected sequence turned up, in order. Each expected item
  // is matched by sound, not spelling — the recogniser writes "No." for know
  // and "T" for ti.
  _scoreSequence(expected, transcript) {
    var hits = new Array(expected.length).fill(false);
    if (!transcript) return { score: 0, ok: 0, hits: hits };
    var toks = String(transcript).toLowerCase().replace(/[^a-z0-9\s]/g, ' ')
                 .split(/\s+/).filter(Boolean);
    var cursor = 0, ok = 0;
    var self = this;
    for (var i = 0; i < expected.length; i++) {
      var hit = false;
      // v93：单个字母改走 _letterOk —— _soundAlike 对 26 个字母等于不判
      // （任意两个的距离基本都是 1）。音节和整词仍用 _soundAlike。
      // v101：字母再加一档 _letterNear（发音不准也算过），与逐字母阶段同一把尺子。
      var one = String(expected[i]).replace(/[^a-zA-Z]/g, '');
      for (var j = cursor; j < toks.length; j++) {
        var match = (one.length === 1)
          ? (this._letterOk(expected[i], toks[j]) || this._letterNear(expected[i], toks[j]))
          : this._soundAlike(expected[i], toks[j]);
        if (match) {
          hits[i] = true; ok++; cursor = j + 1; hit = true; break;
        }
      }
      // 整词和 _readFullWord 同一把尺子：识别把 breakfast 听成 "break fast"
      // 两个词时，逐词匹配必挂 —— 用剩余 token 连成一串做字符级比对。
      if (!hit && i === expected.length - 1 && String(expected[i]).indexOf(' ') < 0) {
        var rest = toks.slice(cursor).join('');
        if (rest && self._wordTakeScore(expected[i], rest, null) >= 70) {
          hits[i] = true; ok++;
        }
      }
    }
    // v100：连读的分数不能只看「逐格听到几个」。孤立字母是识别端最不稳的输入
    // —— 孩子把 "p a n d a panda" 整串读得清清楚楚，回来常常只剩一个
    // "panda"（字母全被吞掉），逐格一算 1/6 = 17 分。家长实测就是这句：
    // 「学生读得很好，还是读了好几次，十几分」。整词的识别比孤立字母可靠得多，
    // 所以把「整词被听到」当作连读成立的凭证：字母格只决定 82~99 的细节分，
    // 整词有没有读出来决定过不过。读错整词（panda 读成 penda）仍然不给保底。
    const total = expected.length || 1;
    const lastIdx = total - 1;
    const word = String(expected[lastIdx] || '').replace(/[^a-zA-Z]/g, '');
    let wordHit = false;
    if (word.length >= 3) {
      for (let j = 0; j < toks.length; j++) {
        if (toks[j].length < 3) continue;   // 单字母 token 不算整词凭证
        if (this._soundAlike(word, toks[j])
            || this._wordTakeScore(word, toks[j], null) >= 70) { wordHit = true; break; }
      }
    }
    if (wordHit && !hits[lastIdx]) { hits[lastIdx] = true; ok++; }
    let score = Math.round(ok / total * 100);
    if (wordHit) {
      const pieces = Math.max(0, total - 1);
      const pieceOk = hits.slice(0, lastIdx).filter(Boolean).length;
      score = Math.max(score, Math.round(82 + 17 * (pieces ? pieceOk / pieces : 1)));
    }
    return { score: score, ok: ok, hits: hits, wordHit: wordHit };
  },


  // ===== Press and hold to record =====
  // Hold to speak, release to stop — the gesture from a voice message. Pointer
  // events (not mouse/touch pairs) so one code path covers finger, pen and
  // mouse, and setPointerCapture so releasing outside the button still ends
  // the recording instead of leaving the mic open.
  // lang: 'en'（默认，朗读跟读）| 'zh'（逐句翻译，说的是中文）。
  // 两条路都走 turbo 快模型：英文 ?model=turbo（language=en），
  // 中文 ?model=turbo&mode=zh（language=zh + 简体提示词，v86 起）。
  // 中文不再留在默认模型上 —— 那条路要整数数组 JSON，请求体膨胀三四倍，
  // 孩子说完要盯着"核对中"多等好几秒。
  // asrHint（v87）：把目标句/目标词传给识别端做 initial_prompt 偏置，
  // Whisper 会朝这个内容解码，读对的词被误判漏读的比例明显下降。
  // asrPrefer（v96）：'cf' = 这次朗读先要 Cloudflare 认（字母/音节这种极短
  // 孤立音只有它认得出来，见 Api.transcribe 的注释），不传就走更快的阿里云。
  // autoStop（v106）：true = 说完了就自动收；数字 = 自定义"安静多久算说完"
  // 的毫秒数。字母跟读是一段 0.5 秒的孤立音，孩子按着不知道什么时候该松手，
  // 一直按着又"不耐烦"（家长原话）。开了它，孩子读完松手就行、甚至不松手
  // 也行 —— 系统听见声音之后再安静够久，自己收尾进评分。
  _holdStart(ev, key, promptLabel, statusEl, onDone, needsTranscript, lang, asrHint, asrPrefer, autoStop, tapToggle) {
    // v163：调用方也可以在调用前置 _holdToggleNext = true（比加第 11 参省事）。
    if (this._holdToggleNext) { tapToggle = true; this._holdToggleNext = false; }
    // v208：正在录音时再来一次按下（双击的第二个 pointerdown）必须**在任何
    // 指针捕获动作之前**直接退出。以前这里会重设 setPointerCapture，浏览器
    // 随即收回第一次的 capture，触发 lostpointercapture 立刻收尾 —— 一段没
    // 读完的录音被当成「读过了」。
    if (this._holdKey) {
      if (ev && ev.preventDefault) ev.preventDefault();
      // v216：隔了一秒以上的「第二次按下」不是双击，是孩子想停却点偏了
      // （按钮被裁出屏幕 / 手指落在了旁边）。这时候直接收尾，别把人锁在
      // 录音里。真正 300~500ms 的连点仍然按 v208 的防双击作废处理。
      if (this._holdStartedAt && Date.now() - this._holdStartedAt > 1000) {
        this._holdEnd(ev);
        return;
      }
      this._dupGestureAt = Date.now();
      this._holdAttemptBad = true;
      return;
    }
    // v208：这一遍朗读的凭据。被双击 / 连点污染的一遍不许换到任何分数。
    this._holdAttemptBad = !!(this._dupGestureAt && Date.now() - this._dupGestureAt < 600);
    this._holdAttemptAt = Date.now();
    this._holdAttemptId = (this._holdAttemptId || 0) + 1;
    if (ev) {
      ev.preventDefault();
      // v163：一键录音模式（点一下开始、再点一下结束）下**不**捕获指针 ——
      // 捕获后手指抬起就触发 lostpointercapture → 立刻收尾，等于还是"按住"。
      if (!tapToggle && ev.pointerId !== undefined && ev.currentTarget.setPointerCapture) {
        try {
          ev.currentTarget.setPointerCapture(ev.pointerId);
          // v129：被浏览器抢走指针时（弹了复制菜单 / 切应用 / 手势返回），
          // 系统会把 capture 收回去 —— 这就是「收不到 pointerup」的信号。
          // 一丢就跑收尾，别让孩子对着红按钮干等 15 秒。
          var capEl = ev.currentTarget, capId = ev.pointerId, selfCap = this;
          this._holdCapEl = capEl;
          this._holdCapId = capId;
          capEl._lostCapture = function(e) {
            if (!selfCap._holdKey) return;
            clearTimeout(selfCap._holdCap);
            selfCap._holdEnd(e);
          };
          capEl.addEventListener('lostpointercapture', capEl._lostCapture);
        } catch (e) {}
      }
    }
    if (this._holdKey) return;                 // already recording something
    var self = this;
    Api.warmup();                              // 手指按下就把连接热好
    // v219：开录即弹出当前句。作文/阅读逐句等已把目标句放在 asrHint 里，
    // 老入口从 DOM 就近抓；tag 标出「第几句」，五六个句子不漏读。
    var rsText = String(asrHint || '').slice(0, 300)
      || this._rsFromDom(statusEl, ev) || this._rsActiveText();
    var rsTag = this._rsTag(key);
    // v219：带读还没放完就开录 —— 掐掉示范、停掉带读队列，免得机器声被
    // 一起录进去，也别让带读回头抢这张句子卡片（按钮文案一并复原）。
    if (this._leadReadRunning) {
      this._leadReadRunning = false;
      try { this._stopCurrentAudio(); } catch (e) {}
      var leadBtn = document.querySelector('.wr-lead.playing');
      if (leadBtn) {
        leadBtn.classList.remove('playing');
        leadBtn.textContent = '▶ 再带读一遍';
      }
    }
    this._holdKey = key;
    // v216：这一层覆盖了点一下说中文、翻译句、写作句、复习词等所有入口。
    // tap-toggle 的孩子靠它结束；按住模式松手照旧结束，浮条只是多一层保险。
    this._recDockShow(function () { self._holdEnd(); },
      tapToggle ? '🔴 录音中' : '🔴 正在听你说',
      tapToggle ? '读完点我结束' : '松手即可结束',
      rsText, rsTag);
    this._holdDone = onDone;
    this._holdNeedsTranscript = needsTranscript !== false;
    this._holdFast = lang !== 'zh';
    this._holdHint = String(asrHint || '').slice(0, 200);
    this._holdPrefer = asrPrefer || '';
    this._holdStatusEl = statusEl;
    this._holdStartedAt = Date.now();
    // v147：手指一按就把录音管道热起来。手机上建管道要 150～500ms，
    // 孩子是按下去就开口的 —— 不预热，第一个音（甚至整句）录不进去，
    // 于是"明明读了还显示没录到声音"。Recorder.start 里会复用这条管道。
    try { if (Recorder.prime) Recorder.prime(); } catch (e) {}

    // 自动收尾的看门狗（v106）。只看音量，不看时长：孩子说完了就收，
    // 不逼他一直按着。松手那条路（_holdEnd）不受影响 —— 它先到就先算，
    // 两个入口都走 _holdEnd，第二个人会被 `if (!key) return` 挡掉。
    var stopOn = !!autoStop;
    var silMs = typeof autoStop === 'number' ? autoStop : this.AUTO_STOP_SILENCE_MS;
    // 没有自动收尾的屏（"按住说中文"、"按住跟读"…）：松手才是唯一的收尾信号。
    // v129：上限从 15 秒收到 HOLD_MAX_MS。指针真被浏览器抢走（弹了复制菜单），
    // 靠 lostpointercapture 兜底；这条超时是最后一道，也别让孩子等太久。
    // v163：一键录音的屏由孩子自己点停止 —— 上限放到 2 分钟，
    // 只防"忘了关"。其余屏维持 HOLD_MAX_MS。
    var capMs = tapToggle ? 120000 : (stopOn ? this.AUTO_STOP_CAP_MS : this.HOLD_MAX_MS);
    this._holdWasToggle = !!tapToggle;
    var spoke = false, lastLoudAt = 0;
    var t0 = Date.now();

    var setStatus = function(html) { if (statusEl) statusEl.innerHTML = html; };
    setStatus('<div class="tap-rec"><span class="tap-dot"></span>正在录「' + promptLabel + '」'
            + '<span class="tap-hint">' + (tapToggle ? '读完再点一下结束' : '松开结束') + '</span>'
            + '<div class="rec-wave"><div class="rec-wave-bar" id="tap-wave" style="width:0%"></div></div></div>');

    if (!Recorder.supported()) {
      setStatus('<div class="tap-result bad">此浏览器不支持录音</div>');
      this._holdKey = null;
      this._recDockHide();
      return;
    }

    // v147：先接上预热管道（手指按下那一刻已经开录），不等 getUserMedia。
    // 预热还没建好的话 prime() 会把这条 start 一起做掉，不会重复开麦。
    var begin = function () {
      return Recorder.start({
        onLevel: function(v) {
          var bar = document.getElementById('tap-wave');
          if (bar) bar.style.width = Math.min(100, Math.round(v * 140)) + '%';
          if (!stopOn) return;
          var now = Date.now();
          if (v >= self.AUTO_STOP_LEVEL) { spoke = true; lastLoudAt = now; return; }
          if (spoke && now - lastLoudAt >= silMs && now - t0 >= self.AUTO_STOP_MIN_MS) {
            stopOn = false;                      // 只收一次
            self._holdEnd();
          }
        }
      });
    };
    var started = false;
    var primeP = (typeof Recorder.prime === 'function') ? Recorder.prime() : Promise.resolve(false);
    primeP
      .then(function () { started = true; return begin(); })
      .catch(function () { started = true; return begin(); })
      .catch(function() {
        setStatus('<div class="tap-result bad">无法访问麦克风，请允许权限</div>');
        self._holdKey = null;
        self._recDockHide();
        // v171：录音根本没开成 —— 把刚才遮起来的译文/结果放回来。
        if (self._trRestore) self._trRestore();
      });
    void started;

    clearTimeout(this._holdCap);
    this._holdCap = setTimeout(function() { self._holdEnd(); }, capMs);
  },

  // 自动收尾的量（v106）。阈值取的是"有人声"的量级：麦克风已开 AGC，
  // 正常说话每帧峰值 0.1~0.5，安静房间底噪在 0.01 上下 —— 0.05 正好落在
  // 两者中间，既不会被底噪骗成"说完了"，也不会漏掉轻声的字母。
  AUTO_STOP_LEVEL: 0.05,
  AUTO_STOP_SILENCE_MS: 600,     // 字母/整词：说完安静 0.6 秒就收
  AUTO_STOP_MIN_MS: 350,         // 按下到能自动收，至少留 350ms（别把起手的音切掉）
  AUTO_STOP_CAP_MS: 8000,        // 自动收的那几屏，最长也就等 8 秒（原来 15 秒）
  // v129：非自动收的屏（按住说中文 / 跟读）的超时上限。孩子读一句话用不了
  // 10 秒；真被浏览器抢走指针时，早一点收尾、早一点能重来。
  // v195：10s → 9s。孩子读一句话用不了 9 秒，早点收尾、早点出分。
  // 仍比「自动收」那几屏的 8 秒长（说整句本来就比读字母久）。
  HOLD_MAX_MS: 9000,

  async _holdEnd(ev) {
    this._recDockHide();
    if (ev && ev.preventDefault) ev.preventDefault();
    var key = this._holdKey, onDone = this._holdDone, statusEl = this._holdStatusEl;
    var needs = this._holdNeedsTranscript;
    var fast = this._holdFast !== false;
    var heldMs = Date.now() - (this._holdStartedAt || 0);
    this._holdKey = null; this._holdDone = null;
    clearTimeout(this._holdCap);
    // v129：解掉上一步挂的 lostpointercapture 监听，别越积越多。
    if (this._holdCapEl && this._holdCapEl._lostCapture) {
      try { this._holdCapEl.removeEventListener('lostpointercapture', this._holdCapEl._lostCapture); } catch (e) {}
      this._holdCapEl._lostCapture = null;
    }
    this._holdCapEl = null;
    if (!key) return;

    // v208：双击 / 连点造成的这一遍，一律不判分、不亮正确答案、不解锁下一题。
    // 直接把空录音交给上层，它只会显示「再读一遍」，不会再有任何兜底放行。
    if (this._holdAttemptBad) {
      try { await Recorder.stop(); } catch (e) {}
      if (statusEl) statusEl.innerHTML =
        '<div class="tap-result bad">慢一点，按住读完再松手，这一遍不算分</div>';
      if (onDone) { try { onDone(null, null); } catch (e) {} }
      return;
    }

    // A stray tap is not an attempt — drop it rather than scoring silence.
    // v106：门槛从 220ms 收到 140ms。字母本来就只有半秒长，孩子快按快松是
    // 正常的读法（家长："不要让学生点那么久"），220 会把认真的快读判成
    // "没按住"，逼他按得更久 —— 正好是要治的那个毛病。防误触仍然靠
    // "录到的音频"这一关：真误触的录音里没有人声，识别为空 → 走"没听清"。
    if (heldMs < 140) {
      try { await Recorder.stop(); } catch (e) {}
      if (statusEl) statusEl.innerHTML = '<div class="tap-result bad">' + (this._holdWasToggle ? '太快了，点一下开始读，读完再点一下结束' : '太快了，按住读一下再松手') + '</div>';
      return;
    }

    // v195（家长 2026-11-12）：「总显示网络有些慢、正在上传、最多等待 10 秒，
    //   这种话不要说，没有用。」——状态只留两个字，不报秒数、不解释网络。
    if (statusEl && needs) statusEl.innerHTML = '<div class="tap-rec"><span class="tap-spin"></span>出分中…</div>';
    var out = null;
    try { out = await Recorder.stop(); } catch (e) { console.warn('hold stop failed', e); }
    if (!out || !out.blob) {
      if (statusEl) statusEl.innerHTML = '<div class="tap-result bad">没有录到声音，再按住试一次</div>';
      if (onDone) onDone(null, null);
      return;
    }
    // Pieces of a word are practice, not a test — no upload, no recognition.
    if (!needs) { if (onDone) onDone(out, null); return; }

    // v179（家长 2026-11-02 晚，华为 nova 13 Pro 自带浏览器）：
    // 「提交读音后一直显示正在出分，刷新、退回去重做都一样」。
    // 这条路径（作文朗读、阅读逐句跟读、单词跟读都走它）以前**没有**总看门狗，
    // 识别链路上任何一个 await 不回来，孩子就被永久锁在「核对中」——
    // 按钮是灰的，点不动，只能关页面。现在整段最多 9 秒：到点就当"识别端
    // 没回话"结算（上层会用本地录音判断到底有没有出声，出了声照样算过）。
    // v195：删掉 4 秒后那句解释网络状态的提示。孩子既看不懂也帮不上
    //   忙，只会觉得又卡了；改为全程一个「出分中…」，到点直接结算。
    if (out) {
      out._holdAttempt = this._holdAttemptId;
      out._holdBad = !!this._holdAttemptBad;
    }
    var done = false;
    var hardCap = null;
    var finish = function(payload, txt) {
      if (done) return;
      done = true;
      clearTimeout(hardCap);
      if (statusEl) statusEl.innerHTML = '';
      if (onDone) { try { onDone(payload, txt); } catch (e) { console.warn('hold onDone failed:', e); } }
    };
    hardCap = setTimeout(function() {
      if (done) return;
      console.warn('Hold scoring watchdog (5.5s) fired — settle without transcript');
      finish(out, null);
    }, 5500);

    // Send the padded copy — short clips make Whisper hallucinate.
    var forAsr = (out.samples && Recorder.padForAsr(out.samples)) || out.blob;
    // 中文也走 turbo（mode=zh），worker 会传 language=zh + 简体提示词；
    // turbo 失败或返回空时服务端自动降级回默认多语种模型。
    // hint：目标句/词的提示词偏置（v87），识别更准、误判漏读更少。
    // v99：这一层必须自己兜住错误。以前没兜，识别链路整个抛错时 onDone
    // 不会被调用 —— 页面就永远停在"核对中，马上出分…"，孩子白读一遍、
    // 按钮也一直是按不下去的红色（家长反馈的"这里跑不通"）。
    var res = null;
    try {
      // v131：清预算（每次按住都是一个独立的朗读），并带上 budgeted 让它
      // 受统一预算约束 —— 字母/音节那条带 prefer 的本来就只打一趟。
      Api.asrResetBudget();
      res = await Api.transcribe(forAsr, null,
        fast ? { fast: true, hint: this._holdHint || '', prefer: this._holdPrefer || '', budgeted: true }
             : { fast: true, lang: 'zh', budgeted: true });
    } catch (e) { console.warn('hold transcribe failed:', e); }
    var text = res && res.text ? res.text : null;
    // v195：worker 随这一趟一起算好的「AI 合分」（Azure 词级置信度 + 目标句
    // 词级对齐），挂在录音对象上交给判分层，不多打一趟、不多等一秒。
    if (res && typeof res.aiScore === 'number') out.aiScore = res.aiScore;
    if (Api.isFillerTranscript(text)) text = null;
    // v244：识别端整趟没回话（超时/网络/额度），后台记一笔。
    if (!text && !res) this._issue('transcribe_failed', '识别接口没有返回结果（超时或网络失败）');
    finish(out, text);
  },

  // Writing template
  renderWritingTemplate(m, mi, dayIdx) {
    const blanks = m.blanks || [];
    // 参考单词的中文是「不会的时候才去翻」的：默认藏着，点了才摊开，
    // 顺手把这个词念一遍。所以**不**做「点哪个空就点亮哪个词」的联动 ——
    // 那等于系统直接把答案递过去，孩子就不用自己想了。
    const kws = this._kwList(m);
    // 上次填过的答案回填 —— 从「朗读」那一步点上一题回来时不用重打一遍
    const sid = this._myStudentId();
    const fst = this._writingFillState(mi);
    const prevVal = (bi) => {
      let v = (fst[bi] && fst[bi].v != null) ? String(fst[bi].v) : null;
      if (v == null) {
        const rec = this.state.answers[Api.answerKey(sid, dayIdx, mi, bi)];
        v = rec ? String(rec.value == null ? '' : rec.value) : '';
      }
      return v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    };

    let html = '<div class="writing-template">';
    html += '<div class="writing-banner">⚠️ ' + m.requirement_cn + '</div>';

    // 参考单词：粘在滚动区顶部。作文一长，孩子滑到后半段时原始的
    // 参考单词：粘在滚动区顶部。作文一长，孩子滑到后半段时原始的
    // 关键词条早就滚出去了，遇到不会写的词得往回翻 —— 这里让它常驻。
    //
    // 这里只给英文，**中文要孩子自己配对出来**：点某个词 → 听发音 + 从
    // 打乱的中文里挑出它的意思。配对上了才显示「英文 · 中文」。
    // 系统不主动把「英文＝中文」摆在他面前，认一遍比看一眼记得住。
    html += '<div class="writing-kwbar">';
    html += '<div class="wk-title">📌 参考单词（点一下听发音 → 找出它的中文意思）</div>';
    html += '<div class="writing-keywords">';
    // v178（家长）：「写的时候，我的英文就是要藏起来，不让学生看」——
    // 配对全做完、横线一解锁，词条就翻面成「中文朝上」：英文全部藏到眼睛
    // 后面，想不起来的词点 👁 才能瞟一眼（1.5 秒后自动遮回）。配对阶段
    // 照旧（那个环节考的就是看英文找中文）。
    const kwBlind = !this.isTeacher() && this._kwAllPaired(mi, m);
    kws.forEach((it, ki) => {
      html += this._kwChipHtml(mi, ki, it, !!this._kwState(mi)[ki], this._kwShown(mi, ki), kwBlind);
    });
    html += '</div>';
    // 中文候选池：默认不出现，点了英文词才摊开，配对成功就收回去
    html += '<div class="wk-pool" id="wk-pool-' + mi + '" style="display:none">'
         +  '<div class="wk-pool-hint" id="wk-pool-hint-' + mi + '"></div>'
         +  '<div class="wk-pool-items" id="wk-pool-items-' + mi + '"></div>'
         +  '</div>';
    html += '</div>';
    // 点下去就要响：多词短语先预取一份音频（单个词走的是有道词典，不进预取）
    kws.forEach(it => this.prefetchTts(it.en));

    // 配对没做完，横线上就填不了 —— 先认词，再动笔（老师端是预览，不锁）
    const lockHtml = this._writingLockHintHtml(mi, m);
    if (lockHtml) html += '<div class="wf-lock" id="wf-lock-' + mi + '">' + lockHtml + '</div>';

    html += '<div class="card mb-16"><div class="card-title fs-12">📝 完成作文（填入空白处）</div>';
    html += '<div class="writing-essay">';
    // v169（家长 2026-10-30）：作文正文也要「点词听意思」，短语要带「短语」
    // 标识 —— "Every morning / in the park / junk food / make me" 这类常见
    // 短语一个都不能漏。原来模板是纯文本，孩子对着整段蒙。现在按 {{n}} 把
    // 模板切开：文字段走 _wordSpans（单词包成点词盒、表内短语自动合并成
    // 带「短语」角标的短语盒），空位照旧替换成输入框。老师端学生端同一份。
    const fillOpen = this.isTeacher() || this._kwAllPaired(mi, m);
    const inputs = {};
    m.blanks.forEach((b, bi) => {
      const v = prevVal(bi);
      // v178（家长 2026-11-02）：横线输入框的字号必须 ≥16px —— 手机上小于
      // 16px 的输入框一聚焦 iOS 就整页放大，界面一下子变得又小又乱；再加
      // focus/blur 处理（见 _writingInputFocus），键盘弹出来后自动把光标
      // 所在的那一行滚到屏幕中间，不再被输入法挡住、也不再"跳到别的一行"。
      inputs[b.id] = '<input type="text" class="writing-blank-input' + (fillOpen ? '' : ' locked') + '" data-blank="' + b.id + '" data-answer="' + b.answer + '" value="' + v + '" placeholder="' + b.hint_cn + '"'
        + (fillOpen ? '' : ' readonly onclick="App._writingLockedClick(' + mi + ')"')
        + ' autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done"'
        + ' onfocus="App._writingInputFocus(event)" onblur="App._writingInputBlur(event,' + mi + ',' + bi + ')"'
        + ' style="border:none;border-bottom:2px solid var(--primary);text-align:center;color:var(--primary);font-weight:600;width:140px;background:transparent;font-size:max(calc(16px*var(--fs)),var(--fs-min));padding:3px 10px;margin:0 2px;border-radius:10px 10px 0 0">';
    });
    const self = this;
    String(m.template).split(/(\{\{[0-9A-Za-z_-]+\}\})/).forEach(function (seg) {
      const mm = /^\{\{([0-9A-Za-z_-]+)\}\}$/.exec(seg || '');
      if (mm) html += (inputs[mm[1]] != null) ? inputs[mm[1]] : self._escHtml(seg);
      else html += seg ? self._wordSpans(seg) : '';
    });
    html += '</div></div>';
    html += '<button class="btn btn-primary" onclick="App.submitWriting(' + mi + ',' + dayIdx + ')">提交批改</button>';
    html += '<div id="writing-result-' + mi + '">' + this._writingReviewHtml(m, mi, dayIdx) + '</div>';
    html += '</div>';
    return html;
  },

  // 空填成什么样自己记一份（本地）。不能复用 Api 的答题记录：那份是
  // 一次写入不再改的（saveAnswer 见到已存在的 key 直接返回），孩子第一次
  // 填错、改对之后再提交，记录里留的还是错的那个值，门禁就永远开不了。
  _WF_STORE_KEY: 'amy-writing-fill-v1',
  _writingFillStore() {
    if (!this._wfStore) {
      try { this._wfStore = JSON.parse(localStorage.getItem(this._WF_STORE_KEY) || '{}') || {}; }
      catch (e) { this._wfStore = {}; }
    }
    return this._wfStore;
  },
  _writingFillState(mi) {
    const store = this._writingFillStore();
    const k = this._writingReadKey(mi);
    if (!store[k] || typeof store[k] !== 'object') store[k] = {};
    return store[k];
  },
  _saveWritingFill() {
    try { localStorage.setItem(this._WF_STORE_KEY, JSON.stringify(this._writingFillStore())); } catch (e) {}
  },
  _writingAllBlanksRight(m, mi, dayIdx) {
    const blanks = m.blanks || [];
    if (!blanks.length) return false;
    const st = this._writingFillState(mi);
    return blanks.every(function (_, bi) { return !!(st[bi] && st[bi].ok); });
  },
  // 重新进入这一屏（上一题回来 / 刷新后回到这题）时，把「填对了就点底部
  // 开始朗读」的提示还原出来，不用孩子再点一次提交。
  _writingReviewHtml(m, mi, dayIdx) {
    // 配对记录被清掉（换设备/清缓存）时别出现「全部填对」和横线锁着同时在场
    if (!this.isTeacher() && !this._kwAllPaired(mi, m)) return '';
    if (!this._writingAllBlanksRight(m, mi, dayIdx)) return '';
    return '<div class="wr-start-hint ok">✅ 全部填对！点底部「开始朗读」，读完才能进入下一题</div>';
  },

  // 关键词列表归一化：keywords 可以是字符串数组（中文另给 keywords_cn），
  // 也可以直接写成 [{en, cn}]。中文三级兜底，最后从对应空的中文提示里借。
  _kwList(m) {
    const blanks = (m && m.blanks) || [];
    const cns = (m && m.keywords_cn) || [];
    return ((m && m.keywords) || []).map(function (k, ki) {
      let en = '', cn = '';
      if (k && typeof k === 'object') {
        en = String(k.en || k.word || '');
        cn = String(k.cn || k.hint_cn || '');
      } else {
        en = String(k == null ? '' : k);
      }
      if (!cn) cn = String(cns[ki] || '');
      if (!cn) {
        const lk = en.toLowerCase();
        const b = blanks.filter(function (x) {
          return String(x.answer || '').toLowerCase() === lk
              || String(x.hint_en || '').toLowerCase() === lk;
        })[0];
        cn = b ? String(b.hint_cn || '') : '';
      }
      return { en: en, cn: cn };
    });
  },

  _kwModule(mi) {
    const day = HOMEWORK_DATA[this.state.currentDay];
    return (day && day.modules && day.modules[mi]) || null;
  },

  // 配对进度要落 localStorage：它现在是填空的前置关卡 —— 刷新一下
  // 配对记录没了、横线却还填着上次的答案，门禁就自相矛盾了。
  _KW_PAIR_KEY: 'amy-writing-kwpair-v1',
  _kwState(mi) {
    if (!this._kwPairCache) {
      try { this._kwPairCache = JSON.parse(localStorage.getItem(this._KW_PAIR_KEY) || '{}') || {}; }
      catch (e) { this._kwPairCache = {}; }
    }
    const k = this._writingReadKey(mi);
    if (!this._kwPairCache[k] || typeof this._kwPairCache[k] !== 'object') this._kwPairCache[k] = {};
    return this._kwPairCache[k];
  },
  _saveKwPair() {
    try { localStorage.setItem(this._KW_PAIR_KEY, JSON.stringify(this._kwPairCache || {})); } catch (e) {}
  },
  // 配对好了的中文是不是正被眼睛挡着。只在内存里：刷新后一律重新遮上，
  // 「要看自己点」才是默认状态。
  _kwShown(mi, ki) {
    const key = this._writingReadKey(mi);
    return !!(this._kwShownMap && this._kwShownMap[key] && this._kwShownMap[key][ki]);
  },
  _setKwShown(mi, ki, on) {
    if (!this._kwShownMap) this._kwShownMap = {};
    const key = this._writingReadKey(mi);
    if (!this._kwShownMap[key]) this._kwShownMap[key] = {};
    if (on) this._kwShownMap[key][ki] = true;
    else delete this._kwShownMap[key][ki];
  },
  _kwUnpairedCount(mi, m) {
    const kws = this._kwList(m);
    const paired = this._kwState(mi);
    let n = 0;
    kws.forEach(function (_, ki) { if (!paired[ki]) n++; });
    return n;
  },
  // 5 个词全配对上了没有 —— 这是「能不能往横线上写字」的门槛
  _kwAllPaired(mi, m) {
    return this._kwList(m).length > 0 && this._kwUnpairedCount(mi, m) === 0;
  },

  // 一个参考单词长什么样：
  //   没配对 → 🔊 best friend                      （点它＝听发音 + 开始配中文）
  //   配好了 → ✓ best friend  👁  + 被眼睛遮住的中文（点 👁 才露出来）
  //   v178 翻面模式(blind) → ✓ 中文  👁 + 被眼睛遮住的英文（写的时候不能
  //   让英文一直摊在眼前 —— 点 👁 瞟一眼，KW_HIDE_MS 后自动遮回）
  _kwChipHtml(mi, ki, it, paired, revealed, blind) {
    const e = this._escHtml;
    let h = '<div class="keyword-chip kw-tap' + (paired ? ' paired' : '') + (revealed ? ' reveal' : '')
          + (blind ? ' blind' : '')
          + '" id="kw-' + mi + '-' + ki + '">';
    h += '<button type="button" class="kw-hit" id="kwhit-' + mi + '-' + ki + '"'
       + ' onclick="App._kwPeek(' + mi + ',' + ki + ')" aria-pressed="false">'
       + '<span class="kw-en">' + e(it.en) + '</span>'
       + (blind ? '<span class="kw-hit-cn">' + e(it.cn) + '</span>' : '')
       + '</button>';
    h += '<button type="button" class="kw-eye" id="kweye-' + mi + '-' + ki + '"'
       + ' onclick="App.' + (blind ? '_kwEnPeek(' + mi + ',' + ki + ')' : '_kwReveal(' + mi + ',' + ki + ')') + '"'
       + ' aria-label="' + (blind ? '瞟一眼英文' : '看中文意思') + '">'
       + '<svg class="icon"><use href="#' + (revealed ? 'i-eye' : 'i-eye-off') + '"/></svg></button>';
    h += '<span class="kw-cn">' + e(it.cn) + '</span>';
    h += '</div>';
    return h;
  },

  // v178 翻面模式：点眼睛瞟一眼英文拼写，1.5 秒后自动遮回 ——
  // 「不会的时候才去翻」；英文一直摊着，填空就退化成照抄。
  _kwEnPeek(mi, ki) {
    const m = this._kwModule(mi);
    if (!m) return;
    const kws = this._kwList(m);
    if (kws[ki] && kws[ki].en) this.speak(kws[ki].en);
    const chip = document.getElementById('kw-' + mi + '-' + ki);
    if (!chip || !chip.classList) return;
    chip.classList.add('peek');
    clearTimeout(this._kwEnTimer && this._kwEnTimer[mi + '-' + ki]);
    if (!this._kwEnTimer) this._kwEnTimer = {};
    this._kwEnTimer[mi + '-' + ki] = setTimeout(function () {
      const c = document.getElementById('kw-' + mi + '-' + ki);
      if (c && c.classList) c.classList.remove('peek');
    }, this.KW_HIDE_MS);
  },

  // 点眼睛：把遮住的中文露出来；再点一下重新遮上。
  // 这不是考他 —— 想看随时能看，只是不让他一直盯着中文不动脑。
  _kwReveal(mi, ki) {
    const m = this._kwModule(mi);
    if (!m) return;
    if (!this._kwState(mi)[ki]) return;                 // 还没配对，没有可看的中文
    this._setKwShown(mi, ki, !this._kwShown(mi, ki));
    this._kwRenderBar(mi, m);
  },
  _kwPickMap() {
    if (!this._kwPick) this._kwPick = {};
    return this._kwPick;
  },
  // 中文候选的顺序：第一次摊开时打乱一次并存起来。顺序固定的话孩子会去
  // 背位置，配对就退化成「点第三个」，白练了。
  _kwShufflePool(mi, kws, paired) {
    if (!this._kwPool) this._kwPool = {};
    const k = this._writingReadKey(mi);
    let order = this._kwPool[k];
    if (!order) {
      order = [];
      for (let i = 0; i < kws.length; i++) if (!paired[i]) order.push(i);
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = order[i]; order[i] = order[j]; order[j] = t;
      }
      this._kwPool[k] = order;
    }
    return order.filter(function (ki) { return !paired[ki]; });
  },

  // 点参考单词：听发音 + 开始给它找中文（摊开打乱的中文候选）。
  // 已经配对过的词再点就只发声（中文一直显示在那儿了）。
  _kwPeek(mi, ki) {
    const m = this._kwModule(mi);
    if (!m) return;
    const it = this._kwList(m)[ki];
    if (!it) return;
    const paired = this._kwState(mi);
    if (it.en) this.speak(it.en);                 // 先让耳朵记住这个词
    if (paired[ki]) return;                       // 已配好，中文已经在上面了
    this._kwPickMap()[this._writingReadKey(mi)] = ki;
    this._kwRenderBar(mi, m);
  },

  // 点中文候选：对上了才算配对成功 —— 错了抖一下、提示再想想，
  // 但绝不把正确答案指出来，答案要孩子自己找。
  _kwPair(mi, ki) {
    const m = this._kwModule(mi);
    if (!m) return;
    const kws = this._kwList(m);
    const paired = this._kwState(mi);
    const key = this._writingReadKey(mi);
    const pick = this._kwPickMap()[key];
    if (pick == null || paired[pick]) return;

    if (pick !== ki) {
      const chip = document.getElementById('wkcn-' + mi + '-' + ki);
      if (chip) {
        chip.classList.add('wk-wrong');
        setTimeout(function () {
          const c = document.getElementById('wkcn-' + mi + '-' + ki);
          if (c) c.classList.remove('wk-wrong');
        }, 700);
      }
      const hint = document.getElementById('wk-pool-hint-' + mi);
      if (hint) hint.textContent = '🤔 不是这个，再想想';
      return;
    }

    paired[ki] = true;
    this._saveKwPair();
    delete this._kwPickMap()[key];
    // 配对成功先亮一下：让他看见「选的就是它」，随后自动把中文遮回眼睛后面，
    // 想看再点眼睛。中文一直摊着的话，配对就变成抄一遍了。
    this._setKwShown(mi, ki, true);
    // 配对成功再读一遍：把「音 — 形 — 义」这一次绑牢
    if (kws[ki].en) this.speak(kws[ki].en);
    this._kwRenderBar(mi, m);
    const self = this;
    setTimeout(function () {
      self._setKwShown(mi, ki, false);
      self._kwRenderBar(mi, m);
    }, this.KW_HIDE_MS);
  },

  // 按状态重画参考区：哪些已配对（显示中文 + ✓）、哪个正在配对（高亮）、
  // 候选池里还剩哪些中文没被认领。
  _kwRenderBar(mi, m) {
    // 配对进度一变，横线上的锁也要跟着变（配对全做完才让写字）
    this._writingSyncFillLock(mi, m);
    const kws = this._kwList(m);
    const paired = this._kwState(mi);
    const key = this._writingReadKey(mi);
    const pick = this._kwPickMap()[key];
    const picking = (pick != null && !paired[pick]) ? pick : null;
    // v178：配对全做完（学生端）词条翻面 —— 英文藏到眼睛后面
    const blind = !this.isTeacher() && kws.length > 0 && this._kwUnpairedCount(mi, m) === 0;

    kws.forEach((it, ki) => {
      const chip = document.getElementById('kw-' + mi + '-' + ki);
      if (!chip) return;
      const on = !!paired[ki];
      chip.classList.toggle('paired', on);
      chip.classList.toggle('picking', picking === ki);
      chip.classList.toggle('blind', blind);
      if (blind) chip.classList.remove('reveal');
      else chip.classList.toggle('reveal', on && this._kwShown(mi, ki));
      const hit = document.getElementById('kwhit-' + mi + '-' + ki);
      if (hit) hit.setAttribute('aria-pressed', picking === ki ? 'true' : 'false');
      const eye = document.getElementById('kweye-' + mi + '-' + ki);
      if (eye) {
        eye.innerHTML = '<svg class="icon"><use href="#'
          + (blind ? 'i-eye-off' : (this._kwShown(mi, ki) ? 'i-eye' : 'i-eye-off'))
          + '"/></svg>';
        if (blind) eye.setAttribute('onclick', 'App._kwEnPeek(' + mi + ',' + ki + ')');
      }
    });

    const pool = document.getElementById('wk-pool-' + mi);
    const items = document.getElementById('wk-pool-items-' + mi);
    const hint = document.getElementById('wk-pool-hint-' + mi);
    if (!pool || !items) return;

    if (picking == null) { pool.style.display = 'none'; items.innerHTML = ''; return; }

    const rest = this._kwShufflePool(mi, kws, paired);
    if (!rest.length) {
      if (hint) hint.textContent = '🎉 全部配对完成，作文就靠这些词写出来';
      items.innerHTML = '';
      pool.style.display = '';
      return;
    }
    if (hint) hint.textContent = '👆 找出「' + kws[picking].en + '」的中文意思';
    let h = '';
    rest.forEach(ki => {
      h += '<button type="button" class="wk-cn-chip" id="wkcn-' + mi + '-' + ki + '"'
         + ' onclick="App._kwPair(' + mi + ',' + ki + ')">' + this._escHtml(kws[ki].cn) + '</button>';
    });
    items.innerHTML = h;
    pool.style.display = '';
  },

  // ===== 写作：填空横线的锁（配对没做完就不让动笔）=====
  // 配对成功的中文先亮这么久，然后自动遮回眼睛后面（测试里会调小）
  KW_HIDE_MS: 1500,

  // 横线上那把锁：参考单词没配对完，横线就填不了 —— 先认词，再动笔。
  // 老师端是预览，不锁。
  _writingLockHintHtml(mi, m) {
    if (this.isTeacher()) return '';
    const total = this._kwList(m).length;
    const left = this._kwUnpairedCount(mi, m);
    if (!left) return '✅ 参考单词都配对好了，可以填横线上的词了';
    return '🔒 先把上面 ' + total + ' 个单词和中文意思配对好（还剩 <b>' + left
         + '</b> 个），才能填横线上的词';
  },
  _writingSyncFillLock(mi, m) {
    const open = this.isTeacher() || this._kwAllPaired(mi, m);
    (m.blanks || []).forEach(function (b) {
      const input = document.querySelector('[data-blank="' + b.id + '"]');
      if (!input) return;
      if (open) {
        if (input.removeAttribute) input.removeAttribute('readonly');
        if (input.classList) input.classList.remove('locked');
      } else {
        if (input.setAttribute) input.setAttribute('readonly', 'readonly');
        if (input.classList) input.classList.add('locked');
      }
    });
    const lock = document.getElementById('wf-lock-' + mi);
    if (!lock) return;
    lock.innerHTML = this._writingLockHintHtml(mi, m);
    if (lock.classList) lock.classList.toggle('ok', open);
  },
  // 锁着的时候点横线：把提示条抖一下，免得孩子以为是手机没反应
  _writingLockedClick(mi) {
    const lock = document.getElementById('wf-lock-' + mi);
    if (!lock || !lock.classList) return;
    lock.classList.add('shake');
    setTimeout(function () {
      const l = document.getElementById('wf-lock-' + mi);
      if (l && l.classList) l.classList.remove('shake');
    }, 700);
  },

  // ===== v178：横线输入的键盘/光标处理 =====
  // 家长反馈：手机上写单词时输入法把字挡住；想写"游泳"那一行，视图却跳到
  // "入口"那一行。三件事：
  //   1) 聚焦后（等键盘弹完）把光标所在的那一行滚到屏幕中间 —— 字永远看得见，
  //      光标就待在点到的那一行，不乱跑；
  //   2) 键盘高度变化（visualViewport resize）时再校一次位置；
  //   3) 打字期间给 body 挂 wf-typing：粘性的参考单词条让位收起，整段英文
  //      拿回全部空间（配合 CSS）。
  _writingInputFocus(ev) {
    const el = ev && ev.target;
    if (!el || !el.classList || !el.classList.contains('writing-blank-input')) return;
    document.body.classList.add('wf-typing');
    const scrollHere = function () {
      try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) {
        try { el.scrollIntoView(); } catch (e2) {}
      }
    };
    clearTimeout(this._wfFocusTimer);
    this._wfFocusTimer = setTimeout(scrollHere, 350);   // 键盘弹起动画结束后
    if (window.visualViewport) {
      const self = this;
      if (this._wfVvHandler) window.visualViewport.removeEventListener('resize', this._wfVvHandler);
      this._wfVvHandler = scrollHere;
      window.visualViewport.addEventListener('resize', this._wfVvHandler);
    }
  },
  _writingInputBlur(ev, mi, bi) {
    document.body.classList.remove('wf-typing');
    clearTimeout(this._wfFocusTimer);
    if (window.visualViewport && this._wfVvHandler) {
      window.visualViewport.removeEventListener('resize', this._wfVvHandler);
      this._wfVvHandler = null;
    }
    // 打一半切到别的空 / 退出屏幕：先把值存下，别让孩子白打（提交时才判对错）
    const el = ev && ev.target;
    if (el && el.value != null) {
      const st = this._writingFillState(mi);
      st[bi] = st[bi] || {};
      st[bi].v = el.value;
      this._saveWritingFill();
    }
  },

  // ===== 写作：写完之后的朗读全文 =====
  // 作文的英文按句拆开 —— 和阅读模块的逐句跟读是同一份规则
  //（_splitSentences 的 lookbehind 切句 + 逗号不进句尾）。
  _writingSentences(m) {
    const all = this._splitSentences((m && m.full_text) || '');
    // v177：信末尾的署名（"Luca" / "Li Hua"）单独一行、没有句末标点 —— 那不是
    // 要朗读的句子，不该占一个动作、也不该单独出张卡让孩子念名字。
    // 判据：两个词以上，或者带句末标点（"Thanks!" 这种一个字也算一句）。
    return all.filter(function (s) {
      const t = String(s).trim();
      if (!/\w/.test(t)) return false;
      return t.split(/\s+/).length >= 2 || /[.!?]$/.test(t);
    });
  },

  // 读对过哪几句存在本机（localStorage）。刷新 / 重进这一屏不用重读已经
  // 读过的句子，断点续做也才有依据。
  _WR_STORE_KEY: 'amy-writing-read-v1',
  _writingReadStore() {
    if (!this._wrStore) {
      try { this._wrStore = JSON.parse(localStorage.getItem(this._WR_STORE_KEY) || '{}') || {}; }
      catch (e) { this._wrStore = {}; }
    }
    return this._wrStore;
  },
  _writingReadKey(mi) {
    // 多周轮换（v87）：写作练习的本地进度按周分段，第 1 周沿用旧格式。
    return (this._weekIdx() > 0 ? this._weekIdx() + '-' : '') + this.state.currentDay + '-' + mi;
  },
  _writingReadState(mi) {
    const store = this._writingReadStore();
    const k = this._writingReadKey(mi);
    if (!store[k] || typeof store[k] !== 'object') store[k] = { passed: {} };
    if (!store[k].passed) store[k].passed = {};
    return store[k];
  },
  _saveWritingRead() {
    try { localStorage.setItem(this._WR_STORE_KEY, JSON.stringify(this._writingReadStore())); } catch (e) {}
  },
  // 整篇都读对了没有 —— 门禁和解锁都以它为准
  _writingAllRead(m, mi) {
    const sents = this._writingSentences(m);
    if (!sents.length) return true;
    const st = this._writingReadState(mi);
    return sents.every(function (_, i) { return !!st.passed[i]; });
  },
  // 当前这一步是不是「写作朗读」，以及它放行了没有。nextStep 的硬门禁用。
  _writingReadGateOpen() {
    const steps = this._buildSteps(this.state.currentDay);
    const s = steps[this.state.stepIdx];
    if (!s || s.kind !== 'writingread') return true;
    // v138：老师预览也不再豁免 —— 预览要验的就是"能不能不读就过去"。
    // v225：学生端没有任何绕开这里的按钮（老师预览的跳过键另算）。
    const m = HOMEWORK_DATA[this.state.currentDay].modules[s.mi];
    return this._writingAllRead(m, s.mi);
  },

  // ===== 写作第二步：朗读全文 =====
  // 一句话一张卡：点句子听朗读，按住按钮跟读。读对≥60 分变绿打勾，
  // 没到分只能重读这一句。全部读对才出现全文中文翻译，并解锁「下一题」。
  renderWritingRead(m, mi, dayIdx) {
    const sents = this._writingSentences(m);
    if (!sents.length) return '';
    const st = this._writingReadState(mi);
    const allRead = this._writingAllRead(m, mi);
    Recorder.warmUp(); Api.warmup();

    let html = '<div class="writing-read">';
    const isDrill = m.type === 'writing_drill';
    html += '<div class="wr-head">' + (isDrill ? '🎤 作文跟读 · 背诵' : '🎤 朗读全文') + '</div>';
    if (isDrill && (m.title || m.focus_cn)) {
      html += '<div class="wr-focus">'
           + (m.title ? '<b>' + this._escHtml(m.title) + '</b>' : '')
           + (m.focus_cn ? '<span class="hint">' + this._escHtml(m.focus_cn) + '</span>' : '')
           + '</div>';
    }
    html += '<div class="wr-sub">'
         + (isDrill
            ? '先点「系统先带读一遍」，让机器把这 ' + sents.length + ' 句连起来读给你听；再一句一句跟读，每句读满 60 分过关。全过完，今天这段背诵就打卡了。'
            : '点单词看中文意思，点 🔊 先听一遍，再点一下按钮跟读（读完再点一下结束）。读对全部 ' + sents.length + ' 句才能进入下一题。')
         + '</div>';
    html += '<button type="button" class="wr-lead" id="wr-lead-' + mi + '"'
         + ' onclick="App._leadReadDrill(' + mi + ')">▶ 系统先带读一遍（' + sents.length + ' 句）</button>';
    html += '<div class="wr-progress" id="wr-progress-' + mi + '"></div>';
    sents.forEach((s, si) => {
      const ok = !!st.passed[si];
      // v188：作文跟读每句先挖空再跟读。blank_list[si] 是要填的词，
      // 填对前这一句只显示 "____"，麦克风按钮也被拦住（_readWritingSentence 里拦）。
      const blank = (isDrill && m.blank_list) ? String(m.blank_list[si] || '').trim() : '';
      const blankCn = (m.blank_cn_list && m.blank_cn_list[si]) || '';
      const blanked = blank ? this._wrBlankDone(m, mi, si) : true;
      // v109 同阅读逐句：句子分成"可点的词"和"独立的听示范按钮"两块 ——
      // 以前整句就是听入口，孩子点单词只会听整句，查不到意思。
      const gid = this._gid('wrg', mi, si);
      // v184：作文跟读列表每次渲染都把没读过的句子重新上锁 —— 已读过的句子
      // 不受影响（gate 只管那颗麦克风按钮，done 句本来就不必再读）。
      if (!ok) this._gateReset(gid);
      html += '<div class="wr-item' + (ok ? ' done' : '') + '" id="wr-item-' + mi + '-' + si + '">';
      html += '<div class="wr-sent">'
           + '<span class="wr-no">' + (si + 1) + '</span>'
           + '<span class="wr-words">'
           + (blank && !blanked
              ? this._escHtml(String(s).replace(new RegExp('\\b' + blank.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'), '____'))
              : this._wordSpans(s))
           + '</span>'
           + '<span class="wr-flag">' + (ok ? '✅' : (blank && !blanked ? '✏️' : '')) + '</span>'
           + this._gateListenHtml(gid, s, '🔊 听这句')
           + '</div>';
      if (blank && !blanked) {
        html += '<div class="wr-blank-row">'
             + '<input id="wr-blank-in-' + mi + '-' + si + '" class="wr-blank-in" autocomplete="off"'
             + ' placeholder="填空提示：' + this._escHtml(blankCn || '听 🔊 按发音填') + '"'
             + ' onkeydown="if(event.key===\'Enter\'){App._wrBlankCheck(' + mi + ',' + si + ');}">'
             + '<button type="button" class="wr-blank-btn" onclick="App._wrBlankCheck(' + mi + ',' + si + ')">✅ 填好了</button>'
             + '</div>'
             + '<div id="wr-blank-msg-' + mi + '-' + si + '" class="fs-12 text-sub">先把空里的词填对，才能跟读这一句。</div>';
      }
      html += '<button class="word-read-btn hold-target gate-locked" data-gate="' + gid + '"'
           + ' id="wr-btn-' + mi + '-' + si + '"'
           + ' data-read-label="' + (ok ? '重读这句' : '🎤 点一下跟读') + '" data-lock-label="先听一遍，再跟读"'
           + ' onpointerdown="App._readWritingSentence(event,' + mi + ',' + si + ')"'
           + ' oncontextmenu="return false">先听一遍，再跟读</button>';
      html += '<div id="wr-status-' + mi + '-' + si + '"></div>';
      html += '<div id="wr-result-' + mi + '-' + si + '"></div>';
      html += '</div>';
    });
    html += '<div id="wr-cn-' + mi + '">' + (allRead ? this._writingTranslationHtml(m) : '') + '</div>';
    html += '</div>';
    // 渲染完把进度条和门禁状态按已有记录补一次
    setTimeout(() => this._refreshWritingRead(mi, m), 0);
    return html;
  },

  // ===== v188：作文跟读的挖空关 =====
  // 家长 2026-11-07：「每天都得有专门的句子的练习，可以挖空啊，可以练跟读啊」。
  // 每句先看中文提示（或点 🔊 听发音）把空里的词敲对，这一句的麦克风才放行。
  // 填对记进本机（和跟读进度同一个 store），刷新/重进不用重填。
  _wrBlankCheck(mi, si) {
    const day = HOMEWORK_DATA[this.state.currentDay];
    const m = day && day.modules && day.modules[mi];
    const ans = m && m.blank_list && String(m.blank_list[si] || '').trim();
    if (!ans) return;
    const inp = document.getElementById('wr-blank-in-' + mi + '-' + si);
    const msg = document.getElementById('wr-blank-msg-' + mi + '-' + si);
    const norm = (x) => String(x || '').trim().toLowerCase().replace(/[^a-z']/g, '');
    const val = norm(inp && inp.value);
    const want = norm(ans);
    if (val === want) {
      const st = this._writingReadState(mi);
      if (!st.blanked) st.blanked = {};
      st.blanked[si] = true;
      this._saveWritingRead();
      // 原地把这句刷成完整句：可点词 + 正常跟读按钮
      const s = this._writingSentences(m)[si] || '';
      const words = document.querySelector('#wr-item-' + mi + '-' + si + ' .wr-words');
      if (words) words.innerHTML = this._wordSpans(s);
      const row = document.querySelector('#wr-item-' + mi + '-' + si + ' .wr-blank-row');
      if (row) row.remove();
      if (msg) msg.innerHTML = '✅ 填对了：<b>' + this._escHtml(ans) + '</b>，现在点麦克风跟读这句。';
      const item = document.getElementById('wr-item-' + mi + '-' + si);
      if (item && item.scrollIntoView) {
        try { item.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
      }
    } else if (msg) {
      const cn = (m.blank_cn_list && m.blank_cn_list[si]) || '';
      msg.textContent = '不对哦，再想想' + (cn ? '（提示：' + cn + '）' : '') + '。拿不准就点上面的 🔊 听发音。';
      if (inp) { inp.focus(); inp.select && inp.select(); }
    }
  },
  // 这句的挖空填了没有（没有挖空 = 视为已填；这句跟读已过关的也视为已填 ——
  // 升级前读过的孩子不必回头补填）。
  _wrBlankDone(m, mi, si) {
    const blank = (m.type === 'writing_drill' && m.blank_list) ? String(m.blank_list[si] || '').trim() : '';
    if (!blank) return true;
    const st = this._writingReadState(mi);
    if (st.passed && st.passed[si]) return true;
    return !!(st.blanked && st.blanked[si]);
  },

  // ===== v177：系统带读一遍 =====
  // 家长 2026-11-01：「机器系统能先带着读，学生能跟读」。点一下，从第一句
  // 连着读到这一屏的最后一句：读到哪句，那句就高亮并滚进视野；每读完一句，
  // 那句的麦克风随即解锁（和「点 🔊 听这句」用的是同一个门），孩子顺手就能读。
  // 正在读的时候再点一下 = 停（不然一条长句能把孩子锁在那儿等）。
  _leadReadDrill(mi) {
    const self = this;
    const day = HOMEWORK_DATA[this.state.currentDay];
    const m = day && day.modules && day.modules[mi];
    if (!m) return;
    const sents = this._writingSentences(m);
    if (!sents.length) return;
    const btn = document.getElementById('wr-lead-' + mi);
    const idle = function (txt) {
      if (btn) { btn.textContent = txt; btn.classList.remove('playing'); }
    };
    if (this._leadReadStop) {                       // 正在带读 → 再点一下停
      this._leadReadStop = true;
      try { this._stopCurrentAudio(); } catch (e) {}
      (document.querySelectorAll('.wr-item.lead-cur') || []).forEach(function (el) {
        el.classList.remove('lead-cur');
      });
      this._leadReadRunning = false;
      if (!this._holdKey) this._rsHide();   // v219：停带读就收起弹出的句子
      idle('▶ 再带读一遍（' + sents.length + ' 句）');
      return;
    }
    this._leadReadStop = false;
    this._leadReadRunning = true;
    if (btn) { btn.textContent = '⏸ 正在带读…（点一下停）'; btn.classList.add('playing'); }
    let i = 0;
    const tick = function () {
      if (self._leadReadStop || !self._leadReadRunning) return;
      if (i >= sents.length) {
        self._leadReadDone = true;
        self._leadReadRunning = false;
        if (!self._holdKey) self._rsHide();   // v219：带读完了收起卡片
        idle('▶ 再带读一遍（' + sents.length + ' 句）');
        return;
      }
      const idx = i++;
      const item = document.getElementById('wr-item-' + mi + '-' + idx);
      if (item) {
        item.classList.add('lead-cur');
        try { item.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) {}
      }
      // v219：系统读到哪句，哪句也弹出来 —— 孩子跟着看，不用在长列表里找
      if (!self._holdKey) {
        self._rsShow(sents[idx], '🔊 系统带读 · 第 ' + (idx + 1) + ' 句');
      }
      self.speak(sents[idx], {
        onDone: function () {
          if (self._leadReadStop || !self._leadReadRunning) return;
          const el = document.getElementById('wr-item-' + mi + '-' + idx);
          if (el) el.classList.remove('lead-cur');
          // 这一句听过了 → 它的麦克风解锁（跟「点 🔊 听这句」走同一个门）
          self._gateUnlock(self._gid('wrg', mi, idx));
          setTimeout(tick, 320);
        },
      });
    };
    tick();
  },

  _readWritingSentence(ev, mi, si) {
    const self = this;
    const day0 = HOMEWORK_DATA[this.state.currentDay];
    const m0 = day0 && day0.modules && day0.modules[mi];
    // v188：先挖空后跟读 —— 空没填对，麦克风不放行。
    if (m0 && !this._wrBlankDone(m0, mi, si)) {
      const msg = document.getElementById('wr-blank-msg-' + mi + '-' + si);
      if (msg) {
        msg.textContent = '先把空里的词填对（看中文提示，或点 🔊 听发音），再跟读这句。';
        msg.classList.add('wr-blank-warn');
        setTimeout(function () { msg.classList.remove('wr-blank-warn'); }, 1200);
      }
      const inp = document.getElementById('wr-blank-in-' + mi + '-' + si);
      if (inp) { inp.focus(); }
      return;
    }
    const gid = this._gid('wrg', mi, si);
    if (!this._gateOpen(gid)) { this._gateNudge(gid); return; }   // 先听再读
    Api.warmup();                              // 手指按下就把连接热好
    const m = HOMEWORK_DATA[this.state.currentDay].modules[mi];
    const sent = this._writingSentences(m)[si] || '';
    const btn = document.getElementById('wr-btn-' + mi + '-' + si);
    const status = document.getElementById('wr-status-' + mi + '-' + si);
    if (btn) btn.classList.add('reading');

    // v163 一键录音：第一下开始，再点一下结束。
    if (this._holdKey === 'wr-' + mi + '-' + si) return this._holdEnd();
    this._holdToggleNext = true;
    this._holdStart(ev, 'wr-' + mi + '-' + si, '这一句', status, function(out, text) {
      if (btn) btn.classList.remove('reading');
      if (!out) return;
      const a = self.alignSpeech(sent, text || '');
      const slot = document.getElementById('wr-result-' + mi + '-' + si);
      // v139：出了声就算过 —— 识别端没回话不让孩子重读。
      self._micNote(out, 'v148');
      const voiceOk = !text && self._judgeSilence(out).voiceOk;   // v148

      let html = '<div class="spell-summary">';
      html += '<div class="ss-head"><span class="ss-score">'
           + (text ? a.score : (voiceOk ? '✓' : '—')) + '</span>'
           + '<span class="ss-label">'
           + (text ? '读对 ' + a.ok + '/' + a.total + ' 个词'
                   : (voiceOk ? self.VOICE_PASS_LABEL : '这次没录到声音，再读一次')) + '</span></div>';
      if (text) {
        html += '<div class="align-sentence">';
        a.items.forEach(function(x) {
          if (x.status === 'extra') return;
          const cls = x.status === 'ok' ? 'w-ok' : x.status === 'wrong' ? 'w-bad' : 'w-miss';
          const bad = (x.status === 'wrong' || x.status === 'missing');
          html += '<span class="lk-word ' + cls + '"'
               + (bad ? ' data-repair-word="' + self._escHtml(x.target) + '"' : '')
               + '>' + x.target + '</span> ';
        });
        html += '</div>';
      }
      if (out.samples) {
        const joined = Recorder.join([out.samples], 0);
        if (joined) html += '<audio id="wr-audio-' + mi + '-' + si + '" controls src="'
                         + URL.createObjectURL(joined.blob) + '" style="width:100%;max-width:280px;height:32px"></audio>';
      }
      html += '</div>';
      if (slot) slot.innerHTML = html;
      if (status) status.innerHTML = '';

      const audio = document.getElementById('wr-audio-' + mi + '-' + si);
      if (audio) { const p = audio.play(); if (p && p.catch) p.catch(function(){}); }

      // v87：和阅读逐句同一条规则 —— 有读错/漏读的词就先进单词修复，
      // 全部读对才能再读整句，整句读对（无错词）才算这句通过。
      // v154：太简单的词不收、不挡（家长：「太简单的单词就不要出来了，
      // 真正读错的给弄出来」）。
      const wrongs = [];
      if (text) {
        a.items.forEach(function(x) {
          if ((x.status === 'wrong' || x.status === 'missing') && wrongs.indexOf(x.target) < 0
              && !self._isSimpleWord(x.target)) {
            wrongs.push(x.target);
          }
        });
      }
      const allOk = !!text && wrongs.length === 0;
      // v177：作文跟读按家长定的口径「60 分过关」—— 每天 3 句，读顺比读准重要，
      // 个别词没咬准也让孩子过去（红字已经标出来，明天还会再读这几句）。
      // 周一「背诵作文」那一屏不改，仍然要求逐词读对，那是要默写的。
      const drillPass = m.type === 'writing_drill' && !!text
        && a.score >= (m.pass_score || self.PASS_SCORE);

      // v139：识别端空手而归但确实出了声 —— 这句算过。
      // v179：连续 3 次连声音都没核对上，也放行（录音留档给老师）——
      // 不能让孩子在一句上永远过不去。
      const wkey = 'wr-' + self.state.currentDay + '-' + mi + '-' + si;
      if (allOk || drillPass || (voiceOk && !text)) {
        self._stallClear(wkey);
        self._markWritingSentenceDone(mi, si, m);
      } else if (!text && self._stallBump(wkey) >= self.STALL_PASS_TRIES) {
        self._stallClear(wkey);
        self._markWritingSentenceDone(mi, si, m);
        if (slot) {
          slot.insertAdjacentHTML('beforeend',
            '<div class="fs-12 text-sub">这句先通过啦，录音已经交给老师听。</div>');
        }
      } else if (slot) {
        if (wrongs.length) self._renderSentenceRepair('wr', mi, si, wrongs);
        else slot.insertAdjacentHTML('beforeend', self._retryHint(false, !!text));
      }

      if (text) {
        Api.submitSpeakingScore({
          studentId: self._myStudentId(), dayIdx: self.state.currentDay,
          moduleIdx: mi, itemIdx: si, round: 1, type: 'writing-sentence',
          label: sent, score: a.score, spoken: text, source: 'asr',
        });
      }
      Api.uploadRecording(out.blob, {
        studentId: self._myStudentId(), dayIdx: self.state.currentDay,
        moduleIdx: mi, itemIdx: si, round: 1, type: 'writing-sentence',
        label: sent, score: a.score,
      }).catch(function(){});
    }, true, 'en', sent);
  },

  _markWritingSentenceDone(mi, si, m) {
    const st = this._writingReadState(mi);
    st.passed[si] = true;
    this._saveWritingRead();
    const item = document.getElementById('wr-item-' + mi + '-' + si);
    if (item) {
      item.classList.add('done');
      const flag = item.querySelector('.wr-flag');
      if (flag) flag.textContent = '✅';
      const b = document.getElementById('wr-btn-' + mi + '-' + si);
      if (b) b.textContent = '重读这句';
    }
    this._refreshWritingRead(mi, m);
  },

  // 数一遍读对了几句：全对了就放全文中文翻译 + 解锁「下一题」。
  _refreshWritingRead(mi, m) {
    const sents = this._writingSentences(m);
    const st = this._writingReadState(mi);
    let done = 0;
    sents.forEach(function (_, i) { if (st.passed[i]) done++; });
    const allRead = done >= sents.length;

    const prog = document.getElementById('wr-progress-' + mi);
    if (prog) {
      prog.innerHTML = allRead
        ? '<span class="wr-allok">🎉 全部读完了，中文翻译在下面</span>'
        : '已读对 <b>' + done + '</b> / ' + sents.length + ' 句';
    }

    // v219：把「现在该读哪一句」亮出来 —— 一屏五六个句子，按顺序读不漏句
    var nextIdx = -1;
    for (var i = 0; i < sents.length; i++) {
      if (!st.passed[i]) { nextIdx = i; break; }
    }
    var items = document.querySelectorAll('.wr-item[id^="wr-item-"]');
    for (var j = 0; j < items.length; j++) items[j].classList.remove('wr-now');
    if (nextIdx >= 0) {
      var nowEl = document.getElementById('wr-item-' + mi + '-' + nextIdx);
      if (nowEl) nowEl.classList.add('wr-now');
    }

    if (allRead) {
      const cn = document.getElementById('wr-cn-' + mi);
      if (cn && !cn.innerHTML) {
        cn.innerHTML = this._writingTranslationHtml(m);
        setTimeout(function () {               // 翻译直接送进视野，别让孩子自己找
          const el = document.getElementById('wr-cn-' + mi);
          if (el && el.scrollIntoView) {
            try { el.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) {}
          }
        }, 160);
      }
      this._unlockStep();
    }
    // 老师端是预览，不设门槛
    if (this.isTeacher()) this._unlockStep();
  },

  // v177：老师预览里「作文跟读」这一屏只有句子，没有空也没有题 —— 得能看见
  // 今天读哪几句、对应中文，老师才好带着孩子过。
  _writingDrillPreviewHtml(m) {
    const sents = this._writingSentences(m);
    const cn = m.cn_list || [];
    let html = '<div class="q-item">';
    html += '<div class="q-text">🎙️ ' + this._escHtml(m.title || m.name_cn || '作文跟读') + '</div>';
    if (m.focus_cn) {
      html += '<div class="fs-12 text-sub" style="margin-bottom:6px">' + this._escHtml(m.focus_cn) + '</div>';
    }
    sents.forEach((s, i) => {
      const bl = (m.blank_list && String(m.blank_list[i] || '').trim()) || '';
      const bc = (m.blank_cn_list && m.blank_cn_list[i]) || '';
      html += '<div style="margin:6px 0;line-height:1.6;font-size:max(calc(15px*var(--fs)),var(--fs-min))">' + (i + 1) + '. '
           + (bl ? this._escHtml(String(s).replace(new RegExp('\\b' + bl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'), '____（' + bl + '）'))
                 : this._escHtml(s))
           + (cn[i] ? '<div class="fs-12 text-sub">' + this._escHtml(cn[i]) + '</div>' : '')
           + (bl ? '<div class="fs-12 text-sub">挖空：' + this._escHtml(bl) + (bc ? '（' + this._escHtml(bc) + '）' : '') + '</div>' : '')
           + '</div>';
    });
    html += '<div class="fs-12 text-sub" style="margin-top:6px">跟读要求：先听「系统带读」，再逐句跟读，每句 '
         + (m.pass_score || 60) + ' 分过关。</div>';
    html += '</div>';
    return html;
  },

  _writingTranslationHtml(m) {
    // v177：作文跟读只有 3 句，逐句对照更好背（整段中文反而找不到对应）
    if (m.cn_list && m.cn_list.length) {
      let list = '<div class="wr-cn">';
      list += '<div class="wr-cn-title">🀄 中文对照（读顺了再背，明天还要读）</div>';
      m.cn_list.forEach(function (c, i) {
        list += '<div class="wr-cn-line"><span class="n">' + (i + 1) + '</span><span>' + c + '</span></div>';
      });
      list += '</div>';
      return list;
    }
    if (!m.full_text_cn) return '';
    let html = '<div class="wr-cn">';
    html += '<div class="wr-cn-title">🀄 全文中文翻译</div>';
    html += '<div class="wr-cn-text">' + m.full_text_cn + '</div>';
    html += '</div>';
    return html;
  },

  // 解锁「下一题」——和 _gateStep 通过时的表现保持一致。
  // v138：先过一遍状态门 —— 这函数是给填空/写作那几屏收尾用的，绝不能拿来
  // 点亮一道还没做完的口语题。
  _unlockStep() {
    const steps = this._buildSteps(this.state.currentDay);
    if (!this._stepGateOpen(steps[this.state.stepIdx], this.state.currentDay)) return;
    const next = document.getElementById('stage-next-btn');
    if (next) { next.disabled = false; next.classList.add('nudge'); }
  },

  // v252：口语/自评通过后的「点亮下一题」统一入口。
  // 和 _spReadUI 里原来的判断一致：只点亮「这一屏确实是这道题」的按钮，
  // 上一题的晚到回调不许点亮孩子正看着的下一题（v138 红线）。
  // 自评分支以前漏了这一步，落账做了、按钮没亮，孩子卡在第一题。
  _unlockNextIfCurrent(mi, qi) {
    if (!this._stepBelongsTo(mi, qi)) return;
    const next = document.getElementById('stage-next-btn');
    if (next) { next.disabled = false; next.classList.add('nudge'); }
  },

  // v254：全局门禁自愈哨兵 ——「已经达标，下一题却还是灰的」自己修好。
  // 家长 2026-12-08：做完一道题 100 分，下一题按钮仍然灰色，孩子卡在原地。
  // v252 只补了口语一种题型；现在按「正向证据」统一判：只有答题记录确实做对、
  // 且跟读台账确实达标（或写作全对）时才补亮，绝不因为"看起来该开了"就去动
  // 没做完的屏（v138 红线）。自愈本身静默完成；同时报一条 ui_gate_mismatch，
  // 老师端照样实时收到，方便回头查是哪台设备/哪种题型在漏解锁。
  _stepDefinitelyDone(step, dayIdx) {
    try {
      if (!step) return false;
      const day = HOMEWORK_DATA[dayIdx];
      const m = day && day.modules && day.modules[step.mi];
      if (step.kind === 'speaking')
        return this._speakingGateOpen(step.mi, step.qi, dayIdx);
      if (step.kind === 'question') {
        if (!m || !m.questions) return false;
        const q = m.questions[step.qi];
        if (!q) return false;
        const solved = this._questionSolved(step.mi, step.qi, dayIdx);
        if (!q.options) return solved;              // 填空：写对即达标
        if (!this._buildReadSentence(m, q)) return solved;
        const led = this.readLedgerGet(step.mi, step.qi, dayIdx);
        const readOk = !!(led && led.pass && Number(led.score) >= (this.PASS_SCORE || 60));
        return solved && readOk && this._readPassed(dayIdx, step.mi, step.qi);
      }
      if (step.kind === 'clozegroup') {
        const list = step.qis || [step.qi];
        return list.every((qi) => this._questionSolved(step.mi, qi, dayIdx)
          && this._readPassed(dayIdx, step.mi, qi));
      }
      if (step.kind === 'writing') return !!m && this._writingAllBlanksRight(m, step.mi, dayIdx);
      if (step.kind === 'writingread') return !!m && this._writingAllRead(m, step.mi);
      // v261：逐句跟读 / 逐句翻译 / 完形翻译这几类题型，满分达标时由 _gateStep
      // 记下 _gatePass 持久标记（离开 DOM 的正向证据）。以前这里一律 false，
      // 孩子读满分、系统也说没问题，但按钮被重绘锁灰后看门狗救不了 → 卡死
      // （家长 2026-12-12 报 Harvey 又卡住）。现在凭标记补亮，只在确实通过
      // 过才认，没做过的题绝不会被点亮。
      if (step.kind === 'sentence' || step.kind === 'translate'
          || step.kind === 'cqtrans' || step.kind === 'passage') {
        return this._gatePassHas(dayIdx, this.state.stepIdx);
      }
      return false;   // 其余题型（错词等）解锁判据不同，不在这里乱动
    } catch (e) { return false; }
  },
  _selfHealGate(quiet) {
    try {
      if (this.isTeacher() || this.state.currentTab !== 'today') return;
      const steps = this._buildSteps(this.state.currentDay);
      const st = steps[this.state.stepIdx];
      if (!this._stepDefinitelyDone(st, this.state.currentDay)) return;
      const nb = document.getElementById('stage-next-btn');
      if (!nb || !nb.disabled) return;
      nb.disabled = false;
      nb.classList.add('nudge');
      if (quiet) return;
      const key = this.state.currentDay + ':' + this.state.stepIdx + ':'
        + st.mi + ':' + st.qi + ':' + (st.kind || '');
      this._gateHealed = this._gateHealed || {};
      if (this._gateHealed[key]) return;    // 每一步只报一次，别刷屏
      this._gateHealed[key] = 1;
      this._issue('ui_gate_mismatch',
        '已自愈：本题已达标但下一题按钮灰着（' + (st.kind || '题') + '）',
        { stepKind: st.kind });
    } catch (e) {}
  },
  // 老调用点保留：渲染时静默补亮，不重复上报。
  _selfHealSpeakingGate() { this._selfHealGate(true); },
  // 每 2 秒巡一次：哪怕某次重绘又把按钮锁回去，下一轮也会自己补亮。
  _gateWatchdogStart() {
    if (this._gateWatchdog) return;
    const self = this;
    this._gateWatchdog = setInterval(function () {
      try {
        if (document.visibilityState !== 'visible') return;
        self._selfHealGate(false);
      } catch (e) {}
    }, 2000);
  },

  submitWriting(mi, dayIdx) {
    const m = HOMEWORK_DATA[dayIdx].modules[mi];
    // 兜一道：配对没做完不让提交（横线本来就是 readonly，防的是脚本/旧页面绕过）
    if (!this.isTeacher() && !this._kwAllPaired(mi, m)) {
      const r0 = document.getElementById('writing-result-' + mi);
      if (r0) {
        r0.innerHTML = '<div class="wr-start-hint bad">🔒 先把上面 '
          + this._kwList(m).length + ' 个参考单词和中文意思配对好，再来提交批改</div>';
      }
      this._writingSyncFillLock(mi, m);
      return;
    }
    const inputs = document.querySelectorAll('[data-blank]');
    const fst = this._writingFillState(mi);
    let correct = 0, total = m.blanks.length;
    let detail = '';
    m.blanks.forEach((b, bi) => {
      const input = document.querySelector('[data-blank="' + b.id + '"]');
      const val = input.value.trim().toLowerCase();
      const ans = b.answer.toLowerCase();
      const isCorrect = val === ans;
      fst[bi] = { v: input.value, ok: isCorrect };   // 以最近一次提交为准
      this._recordAnswer(dayIdx, mi, bi, val, isCorrect);
      if (isCorrect) correct++;
      detail += '<div class="fs-12 mb-8"><span class="badge ' + (isCorrect?'badge-success':'badge-danger') + '">' + (isCorrect?'✅':'❌') + '</span> 空白' + b.id + '：你填 "' + (input.value||'(空)') + '" | 正确：' + b.answer + '</div>';
      if (isCorrect) { input.style.color = 'var(--success)'; input.style.borderColor = 'var(--success)'; }
      else { input.style.color = 'var(--danger)'; input.style.borderColor = 'var(--danger)'; }
    });
    this._saveWritingFill();
    const score = Math.round(correct / total * 100);
    const result = document.getElementById('writing-result-' + mi);
    result.innerHTML = '<div class="card mt-16" style="background:var(--primary-light)"><div class="card-title">📊 批改结果</div><div class="text-center mb-16"><span style="font-size:max(calc(36px*var(--fs)),var(--fs-min));font-weight:700;color:' + (score>=80?'var(--success)':score>=60?'var(--warning)':'var(--danger)') + '">' + score + '</span><span class="text-sub">分/100</span></div>' + detail + '<div class="q-explanation show mt-8"><div class="cn">📖 ' + (m.explanation_cn||'') + '</div><div class="en">📘 ' + (m.explanation_en||'') + '</div></div><div class="card mt-16" style="background:var(--success-light)"><div class="card-title fs-12">✅ 完整范文</div><div class="mt-8" style="white-space:pre-line">' + m.full_text + '</div></div><div class="writing-banner mt-16">📝 请背诵这篇作文！明天将进行挖空默写测试</div></div>';

    // 填对了才放行去朗读 —— 要读的必须是写对的那篇作文。空没填对就先
    // 别往下走，改对了再提交一次，「开始朗读」才会亮。
    if (correct === total) {
      result.insertAdjacentHTML('beforeend',
        '<div class="wr-start-hint ok">✅ 全部填对！点底部「开始朗读」，读完才能进入下一题</div>');
      this._unlockStep();
    } else {
      result.insertAdjacentHTML('beforeend',
        '<div class="wr-start-hint bad">还有 ' + (total - correct)
        + ' 个空没填对，改对后再点一次「提交批改」，就能开始朗读全文</div>');
      const next = document.getElementById('stage-next-btn');
      if (next && !this.isTeacher()) { next.disabled = true; next.classList.remove('nudge'); }
    }
  },

  // ===== One question per screen =====
  // Flattens the day into a linear list of steps. Modules with their own
  // internal progression (vocab game, writing template) stay one step each;
  // everything else contributes one step per question.
  // ===== 错词巩固（v89）：错过的词自动进复习队列 =====
  //
  // 数据来源（都是孩子真实错过的瞬间，自动收集，不用老师手动加）：
  //   1. 词卡闯关选错（看图选词 / 选释义 / 补全拼写）
  //   2. 阅读逐句、写作朗读里识别出读错或漏读的单词（修复词卡弹出的那些）
  //
  // 规则：每个词要**连续 2 次跟读 ≥60 分**才算掌握出队；中途读错一次就
  // 清零重来并排到队尾。每天从队列里取最多 REVIEW_PER_DAY 个，插在当天
  // 作业的最后当"错词巩固"环节 —— 错得多的词（反复进队列）自然出现得
  // 更频繁，这就是"错得多就多练"的自适应。
  //
  // 存储在本机 localStorage（按学生 id 分 key）：复习是练习行为，不需要
  // 跨设备同步，也不该给服务端加写入压力。
  REVIEW_PER_DAY: 5,

  _reviewKey() {
    return 'amyReviewV1_' + (this._myStudentId() || 'guest');
  },
  _reviewLoad() {
    try {
      const list = JSON.parse(localStorage.getItem(this._reviewKey()) || '[]');
      return Array.isArray(list) ? list.filter(e => e && typeof e.w === 'string') : [];
    } catch (e) { return []; }
  },
  _reviewSave(list) {
    try { localStorage.setItem(this._reviewKey(), JSON.stringify(list.slice(0, 60))); } catch (e) {}
  },
  _reviewAdd(rawWord) {
    const word = String(rawWord || '').trim().toLowerCase();
    if (!word || word.length > 40 || !/^[a-z][a-z'\- ]*$/i.test(word)) return;
    if (this._isSimpleWord(word)) return;   // v154：太简单的词不进巩固
    const list = this._reviewLoad();
    const e = list.find(x => x.w === word);
    if (e) { e.n = (e.n || 1) + 1; e.ok = 0; e.t = Date.now(); }
    else list.push({ w: word, n: 1, ok: 0, t: Date.now() });
    this._reviewSave(list);
  },
  // 一次跟读通过。连续 ok≥2 → 出队（掌握）。
  _reviewPass(rawWord) {
    const word = String(rawWord || '').trim().toLowerCase();
    const list = this._reviewLoad();
    const e = list.find(x => x.w === word);
    if (!e) return 0;
    e.ok = (e.ok || 0) + 1;
    e.t = Date.now();
    if (e.ok >= 2) this._reviewSave(list.filter(x => x.w !== word));
    else this._reviewSave(list);
    return e.ok;
  },
  // 一次跟读失败：连对清零、排到队尾（明天还会见到它）。
  _reviewFail(rawWord) {
    const word = String(rawWord || '').trim().toLowerCase();
    const list = this._reviewLoad();
    const idx = list.findIndex(x => x.w === word);
    if (idx < 0) return;
    const e = list.splice(idx, 1)[0];
    e.ok = 0; e.n = (e.n || 1) + 1; e.t = Date.now();
    list.push(e);
    this._reviewSave(list);
  },
  // 今天要练的词：队列前 N 个（最久没练对的排最前）。
  _reviewDue(n) {
    return this._reviewLoad().slice(0, n || this.REVIEW_PER_DAY);
  },
  // v120 删掉了 _reviewSkip / _reviewSkipClick 和它们的「这个先跳过，下次
  // 再练 →」出口。家长原话：「不要出现这次不读了，下次再读这个选项，必须
  // 读完才能走」。错词本来就是孩子读错过的，给一个出口等于告诉他"读不出来
  // 可以溜"，而溜掉的那些词明天仍然在队列里，只是白等一天。

  // 错词巩固这一屏：先点单词听示范，再按住跟读。跟修复词卡同一套交互
  // （孩子已经熟悉），过线 = alignSpeech ≥60 分。
  //
  // v120：去掉「这个先跳过，下次再练 →」。家长原话：「不要出现这次不读了，
  // 下次再读这个选项，必须读完才能走」。错词本来就是孩子读错过的，给一个
  // 出口等于告诉他"读不出来可以溜" —— 溜掉的那些词明天仍然在队列里，只是
  // 白等一天。
  renderReviewStep(step) {
    const word = String(step.word || '');
    const esc = word.replace(/'/g, "\\'");
    Recorder.warmUp(); Api.warmup();
    this._reviewCtx = { word: word, tries: step.tries || 0, attempts: 0 };
    this._reviewListened = false;   // 每个新词都要先听一遍示范才能跟读
    const n = this._reviewDue(60).length;
    const ph = this._wordPhonetic(word);
    let html = '<div class="review-step">';
    html += '<div class="review-badge">🎯 错词巩固 · 还剩 ' + n + ' 个待巩固</div>';
    html += '<div class="review-card">';
    html += '<div class="review-word tap-speak-sm" onclick="App.speak(\'' + esc + '\')" title="点一下听发音">' + this._escHtml(word) + '</div>';
    if (ph) html += '<div class="review-phonetic">' + this._escHtml(ph) + '</div>';
    html += '<div class="review-sub">这是你之前读错/答错的单词</div>';
    html += '</div>';
    html += '<div class="review-goal">' + (step.tries > 0
      ? '已连对 ' + step.tries + ' / 2 次，再读对 ' + (2 - step.tries) + ' 次就毕业'
      : '规则：连续跟读对 2 次，这个词就从错题本里毕业') + '</div>';
    html += '<button class="word-read-btn hold-target" id="review-btn"'
      + ' onpointerdown="App._reviewWordStart(event)"'
      + ' onpointerup="App._holdEnd(event)" onpointercancel="App._holdEnd(event)"'
      + ' oncontextmenu="return false">🔊 ' + this._escHtml(word) + '</button>';
    html += '<div class="review-hint" id="review-hint">第一按听示范读音，第二按住跟读</div>';
    html += '</div>';
    return html;
  },

  // 从词库里查音标（纠音要用）。错词队列是跨周的，所以四周都翻一遍。
  // 真的查不到就返回空串 —— 页面里不显示这一行，而不是显示个空括号。
  _wordPhonetic(rawWord) {
    const want = String(rawWord || '').trim().toLowerCase();
    if (!want) return '';
    const weeks = (typeof HOMEWORK_WEEKS !== 'undefined' && HOMEWORK_WEEKS) ? HOMEWORK_WEEKS : [HOMEWORK_DATA];
    for (let w = 0; w < weeks.length; w++) {
      const days = weeks[w] || [];
      for (let d = 0; d < days.length; d++) {
        const mods = (days[d] && days[d].modules) || [];
        for (let i = 0; i < mods.length; i++) {
          const ws = mods[i].words || [];
          for (let k = 0; k < ws.length; k++) {
            if (String(ws[k].word || '').toLowerCase() === want) return ws[k].phonetic || '';
          }
        }
      }
    }
    return '';
  },

  // 纠音（v120）。家长原话：「纠音这里没有，而且提交之后还是反应太慢了」。
  // 原来是干巴巴一句「还没读对」，孩子不知道自己错在哪个音，只能一遍遍瞎试，
  // 越试越慢。现在说清楚差在哪儿（漏了哪个、哪个没读准），并且**当场把正确
  // 读音放一遍** —— 跟读的本质就是"听—模仿"，不给听的机会就没有纠音。
  _reviewFixHtml(word, heard, a) {
    const miss = ((a && a.missing) || []).map(x => x.target).filter(Boolean);
    const wrong = ((a && a.wrong) || []).map(x => x.target).filter(Boolean);
    const bits = [];
    if (miss.length) bits.push('漏了「' + miss.join('、') + '」');
    if (wrong.length) bits.push('「' + wrong.join('、') + '」没读准');
    let html = '<div class="review-fix">';
    html += '<div class="rf-head">❌ ' + (bits.length ? bits.join('，') : '这一遍差一点') + '</div>';
    if (heard) html += '<div class="rf-heard">听到的是：' + this._escHtml(heard) + '</div>';
    html += '<div class="rf-tip">🔊 正确读音已经放了一遍，跟着它再按住读一次</div>';
    html += '</div>';
    return html;
  },

  _reviewWordStart(ev) {
    ev.preventDefault();
    const ctx = this._reviewCtx;
    if (!ctx) return;
    if (ev.pointerId !== undefined && ev.currentTarget.setPointerCapture) {
      try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (e) {}
    }
    const status = document.getElementById('review-hint');
    if (!this._reviewListened) {
      this._reviewListened = true;              // 先听一遍示范才解锁跟读
      if (status) status.textContent = '听好了？再按住它，大声读出来';
      this.speak(ctx.word);
      return;
    }
    const word = ctx.word;
    const self = this;
    // v120：最后一个参数 autoStop=true —— 说完静 0.6 秒自动收尾，不必一直
    // 按着。家长说「提交之后还是反应太慢了」，一半的等待其实来自"按着不放
    // 才敢松"；识别只有一次往返，收尾越早开始就越快。
    this._holdStart(ev, 'review-' + word, word, status, function(out, text) {
      // v139：识别端没回话但确实出了声 → 按读对算（孤立单词本来就是识别
      // 最不稳的一类，不能让孩子为识别端的空结果买单）。
      // v148：判定口径统一收进 _judgeSilence，并把设备录音体质记进样本。
      self._micNote(out, 'review');
      const judge = self._judgeSilence(out);
      const voiceOk = !text && judge.voiceOk;
      if (!text && !voiceOk) {
        // v154：连续 3 次"没录到声音"也放行 —— 识别端一直空手而归多半不是
        // 孩子的错，不能让她在这一格无限循环（家长：「说了就过」）。
        ctx.attempts = (ctx.attempts || 0) + 1;
        if (ctx.attempts >= 3) {
          self._reviewPass(word);
          const btn2 = document.getElementById('review-btn');
          if (btn2) { btn2.classList.add('review-done'); btn2.disabled = true; }
          if (status) status.innerHTML = '👍 这一轮先算过，明天再巩固一次';
          const next2 = document.getElementById('stage-next-btn');
          if (next2) { next2.disabled = false; next2.classList.add('nudge'); }
          return;
        }
        if (status) status.innerHTML = '<div class="review-fix">'
          + '<div class="rf-head">这次没录到声音</div>'
          + '<div class="rf-tip">点一下上面的单词听读音，再按住大声读一次</div></div>';
        return;
      }
      const a = self.alignSpeech(word, text || '');
      // v154：说了就过（家长原话）。分数线 60 → 40；另外连试 3 次自动放行
      // （跟修复词的 REPAIR_GIVE_UP 同一个道理 —— 识别不准不能让孩子白读
      // 一遍又一遍，读了好多遍还不过，问题多半在识别不在孩子）。
      ctx.attempts = (ctx.attempts || 0) + 1;
      const hit = voiceOk || (a.ok >= 1 && a.score >= 40) || self._heardAny(word, text);
      if (hit || ctx.attempts >= 3) {
        const lenient = !hit;
        const okN = self._reviewPass(word);
        const btn = document.getElementById('review-btn');
        if (btn) { btn.classList.add('review-done'); btn.disabled = true; }
        if (status) status.innerHTML = lenient
          ? '👍 这一轮先算过，明天再巩固一次'
          : (okN >= 2
            ? '🎉 连续 2 次读对，这个词毕业啦！'
            : '✓ 第 1 次读对！明天还要再读一次巩固');
        const next = document.getElementById('stage-next-btn');
        if (next) { next.disabled = false; next.classList.add('nudge'); }
      } else {
        self._reviewFail(word);
        // 纠音（v120）：当场把正确读音放一遍，再说清楚差在哪儿。没有这一步，
        // 孩子看到的只是"还没读对"，只能一遍遍瞎试 —— 又慢又挫败。
        self.speak(word);
        if (status) status.innerHTML = self._reviewFixHtml(word, text, a)
          + '<div class="rf-tip">再读 1 遍还差一点就直接过（不卡人）</div>';
      }
    }, true, 'en', word, '', true);
  },

  _buildSteps(dayIdx) {
    const day = HOMEWORK_DATA[dayIdx];
    const steps = [];
    if (!day || !day.modules) return steps;
    day.modules.forEach((m, mi) => {
      if (m.type === 'vocabulary_game')       { steps.push({ mi, kind: 'vocab' }); return; }
      // v177：作文跟读（每天 3 句轮换）—— 只有"朗读"这一屏，没有挖空。
      // 家长：「每天都去跟读作文……系统带着读，让孩子们读熟背诵」。
      if (m.type === 'writing_drill') {
        if (this._writingSentences(m).length) steps.push({ mi, kind: 'writingread' });
        return;
      }
      if (m.type === 'writing_template') {
        // 写完作文之后朗读全文，是独立的一屏：读对全部句子才放行下一题
        steps.push({ mi, kind: 'writing' });
        if (this._writingSentences(m).length) steps.push({ mi, kind: 'writingread' });
        return;
      }
      if (m.type === 'speaking' && m.questions) {
        m.questions.forEach((q, qi) => steps.push({ mi, qi, kind: 'speaking' }));
        return;
      }
      // A passage is read aloud sentence by sentence first — listen, then read
      // it back — and only after the whole text does the child answer on it.
      if (m.passage) {
        this._splitSentences(m.passage).forEach((sent, si) =>
          steps.push({ mi, si, kind: 'sentence' }));
        if (m.type === 'cloze') {
          // 完形填空（v126）：整篇课文逐句翻译，和阅读理解同一套 ——
          // 一屏一句、词可点、按住说中文、三档判定。翻译完再开始填空。
          this._splitSentences(m.passage).forEach((sent, si) =>
            steps.push({ mi, si, kind: 'cqtrans' }));
        } else {
          const pairs = this._pairSentences(m);
          if (pairs) {
            // Read it sentence by sentence, then translate it sentence by
            // sentence. No full-text screen in between.
            pairs.forEach((pr, si) => steps.push({ mi, si, kind: 'translate' }));
          } else {
            // Falls back to the whole-passage screen only where the English and
            // Chinese sentences do not line up, so that passage still gets a
            // translation exercise rather than none at all.
            steps.push({ mi, kind: 'passage' });
          }
        }
      }
      // 完形填空的题目：**同一句里挖的多个空合成一屏**（v126）。
      // 今天的第 4、5 空同属 "You 4___ take care of it, and it will make
      // you 5___."，孩子一次性选完这两个空，跟读的也是一句完整的
      // "You must take care of it, and it will make you happy."，
      // 不会再出现"第4空 / 第5空"分开做、也没有 blank。
      if (m.type === 'cloze' && m.questions) {
        const groups = this._clozeQuestionGroups(m);
        groups.forEach(g => steps.push({ mi, qi: g[0], qis: g, kind: 'clozegroup' }));
        return;
      }
      if (m.questions) m.questions.forEach((q, qi) => steps.push({ mi, qi, kind: 'question' }));
    });
    // 错题巩固排在当天全部模块之后：先把正课做完，最后把错的过一遍。
    // 老师预览路径不掺这个 —— 复习是学生自己的账。
    //
    // v120 起分两段：
    //   ① 错题重练（retry）：当天**答错的题**，换成三选一快速过一遍
    //   ② 错词跟读（review）：**读错的词**，连对 2 次才算毕业
    // 先做题、后读词 —— 题目是"想"的、单词是"说"的，把要张嘴的放最后，
    // 孩子读完就收工，不用再切回思考状态。
    if (!this.isTeacher()) {
      this._retryWrongQuestions(dayIdx).forEach(s => steps.push(s));
      this._reviewDue(this.REVIEW_PER_DAY)
        .filter(e => e && e.w)
        .forEach(e => steps.push({ kind: 'review', word: e.w, tries: e.ok || 0 }));
    }
    return steps;
  },

  // ===== 错题重练（v120）=================================================
  //
  // 家长原话：「错题巩固的话，在最后面进行一个巩固，把错题再给返回练一下。
  // 这个部分可以相对快一点，例如多加一些中文翻译，比如说之前没有中文翻译
  // 的，这下加上中文翻译，或者变一个题型……让孩子们觉得做错题也是一种快乐，
  // 不要太死板，而且还要快速一些。」
  //
  // 做法：把当天**答错的题**收进来，统一改成**三选一** —— 比原来的填空、
  // 长选项快得多，而且干扰项取自同一模块的其他答案，考的仍然是同一个知识点。
  // 每题配一句中文（题目自带的中文优先，否则用解析），这就是家长要的
  // "之前没有中文翻译的，这下加上中文翻译"。
  //
  // 重练**不碰**原始答题记录与打卡统计：这是"补考"，回填会让正确率虚高。
  RETRY_MAX: 6,

  // 当天已经"练对过"的题。存本机（和错词队列一样，复习是练习行为，不必
  // 跨设备同步）。key 带 dayIdx —— 换一天重新出现，这才是"巩固"。
  // 答错、看了答案就走的不记：那说明还没记住，下次还得再练。
  _retryKey(dayIdx) {
    return 'amyRetryV1_' + (this._myStudentId() || 'guest')
         + this._weekTag() + '_d' + dayIdx;
  },
  _retryDone(dayIdx) {
    try {
      const raw = JSON.parse(localStorage.getItem(this._retryKey(dayIdx)) || '[]');
      return Array.isArray(raw) ? raw : [];
    } catch (e) { return []; }
  },
  _retryMarkDone(dayIdx, mi, qi) {
    const list = this._retryDone(dayIdx);
    const k = mi + '_' + qi;
    if (list.indexOf(k) < 0) list.push(k);
    try { localStorage.setItem(this._retryKey(dayIdx), JSON.stringify(list.slice(0, 80))); } catch (e) {}
  },

  _retryWrongQuestions(dayIdx) {
    const day = HOMEWORK_DATA[dayIdx];
    if (!day || !day.modules) return [];
    const sid = this._myStudentId();
    const done = this._retryDone(dayIdx);
    const out = [];
    (day.modules || []).forEach((m, mi) => {
      if (!m.questions) return;
      m.questions.forEach((q, qi) => {
        if (done.indexOf(mi + '_' + qi) >= 0) return;    // 今天已经练对了
        const rec = this.state.answers[Api.answerKey(sid, dayIdx, mi, qi)];
        if (rec && !rec.correct) out.push({ mi: mi, qi: qi, kind: 'retry', dayIdx: dayIdx });
      });
    });
    return out.slice(0, this.RETRY_MAX);
  },

  // 这道错题的中文说明：题目自带的中文优先，没有就用解析。
  // 两者都是题库里现成的，不新造内容 —— 新造的翻译没有教研把关，宁可不用。
  _retryZh(q) {
    if (!q) return '';
    return String(q.sentence_cn || q.question_cn || q.explanation_cn || '').trim();
  },

  // 三选一的选项：正确答案 + 同模块里另外两个答案。
  // 用题目 id 做定序种子 —— 同一道题每次渲染顺序一致（老师端预览、
  // 孩子重进这一屏都不会突然换位置）。
  _retryOptions(m, q, dayIdx, qi) {
    const right = this._a4AnswerText(q);
    if (!right) return null;
    const pool = [];
    (m.questions || []).forEach(qq => {
      if (qq === q) return;
      const t = this._a4AnswerText(qq);
      if (t && t !== right && pool.indexOf(t) < 0) pool.push(t);
    });
    // 同模块不够（比如一整个模块只有一个错项）就从当天其它模块拿。
    const day = HOMEWORK_DATA[dayIdx];
    if (pool.length < 2 && day) {
      (day.modules || []).forEach(mm => (mm.questions || []).forEach(qq => {
        const t = this._a4AnswerText(qq);
        if (t && t !== right && pool.indexOf(t) < 0) pool.push(t);
      }));
    }
    if (pool.length < 2) return null;          // 凑不出干扰项就别做三选一

    // 用题目 id 的字符和做种子，稳定地挑两个干扰项与插入位置。
    const seed = String(q.id || '').split('').reduce((a, c) => a + c.charCodeAt(0), 0) + (qi || 0);
    const d1 = pool[seed % pool.length];
    let d2 = pool[(seed * 7 + 3) % pool.length];
    if (d2 === d1) d2 = pool[(pool.indexOf(d1) + 1) % pool.length];
    // 先把干扰项排好，再把正确答案**插进** at 位置 —— 不能先 splice 再 splice，
    // 那样删掉的不一定是 right，right 会被插两次（三个选项里两个一模一样）。
    const shuffled = [d1, d2];
    const at = seed % 3;                        // 正确答案落在哪个位置
    shuffled.splice(at, 0, right);
    return { options: shuffled, answerIdx: at };
  },

  renderRetryStep(step, dayIdx, left) {
    const day = HOMEWORK_DATA[dayIdx];
    const m = day && day.modules[step.mi];
    const q = m && m.questions && m.questions[step.qi];
    if (!m || !q) return '<div class="card text-sub">这一题找不到了</div>';
    const pack = this._retryOptions(m, q, dayIdx, step.qi);
    if (!pack) return '<div class="card text-sub">这一题暂时不能重练</div>';

    const zh = this._retryZh(q);
    let html = '<div class="retry-step">';
    html += '<div class="retry-badge">📕 错题重练 · 还剩 ' + left + ' 题</div>';
    html += '<div class="retry-note">这题你之前做错过，再选一次就记住啦</div>';
    html += '<div class="retry-stem">' + this._a4QuestionHtml(q) + '</div>';
    if (zh) html += '<div class="retry-zh">💡 ' + this._escHtml(zh) + '</div>';
    html += '<div class="retry-options" id="retry-opts-' + step.mi + '-' + step.qi + '">';
    pack.options.forEach((opt, oi) => {
      html += '<div class="retry-option" onclick="App.retryPick(this,' + oi + ',' + pack.answerIdx
            + ',' + step.mi + ',' + step.qi + ',' + dayIdx + ')">'
            + String.fromCharCode(65 + oi) + '. ' + this._escHtml(opt) + '</div>';
    });
    html += '</div>';
    html += '<div class="retry-verdict" id="retry-verdict-' + step.mi + '-' + step.qi + '"></div>';
    html += '</div>';
    return html;
  },

  // 答对/答错都不卡人：这是补考，目的是"再来一次就记住"，不是筛人。
  // 答对 → 记下"今天练过了"，底部「下一题」亮起；答错 → 直接标出正确项并
  // 放行，孩子看着答案走到下一题，比逼他再猜一遍快得多，也不会因为一道题
  // 反复受挫（家长："让孩子们觉得做错题也是一种快乐，不要太死板"）。
  retryPick(el, picked, right, mi, qi, dayIdx) {
    if (!el || el.parentElement.dataset.done === '1') return;
    const box = el.parentElement;
    box.dataset.done = '1';
    box.querySelectorAll('.retry-option').forEach((o, i) => {
      if (i === right) o.classList.add('correct');
      else if (i === picked) o.classList.add('wrong');
    });
    const hint = document.getElementById(box.id.replace('retry-opts-', 'retry-verdict-'));
    const hit = picked === right;
    if (hint) {
      hint.className = 'retry-verdict ' + (hit ? 'good' : 'bad');
      hint.innerHTML = hit
        ? '✅ 对了！这题以后不会再错啦'
        : '🙂 正确答案是 ' + String.fromCharCode(65 + right) + '，记住它就好';
    }
    if (hit && dayIdx !== undefined && mi !== undefined && qi !== undefined) {
      this._retryMarkDone(dayIdx, mi, qi);
    }
    this._playCorrectSound();
    const next = document.getElementById('stage-next-btn');
    if (next) { next.disabled = false; next.classList.add('nudge'); }
  },

  // 自动翻页已废弃：现在所有题型都靠 stage-next-btn 自己解锁，孩子在屏幕
  // 底部自己点。保留函数以防外部旧引用炸出 ReferenceError。
  _scheduleAdvance(delay) {
    if (this.isTeacher()) return;
    clearTimeout(this._advanceTimer);
    this._advanceTimer = setTimeout(() => this.nextStep(), delay || 1400);
  },

  // Speak whatever the freshly rendered step registered, still inside the tap
  // that triggered it. If audio has not been unlocked yet, park it for the
  // first tap instead of losing it.
  _flushSpeakOnRender() {
    this._applyStepLock();
    var sent = this._speakOnRender;
    var gate = this._speakOnRenderGate;
    this._speakOnRender = null;
    this._speakOnRenderGate = null;
    if (!sent) return;
    var self = this;
    // 这一遍系统自动示范播完，就当作"听过"，顺手把门禁放行 —— 孩子确实是
    // 听着示范进来的，没必要让他再点一次才解锁。
    var opts = gate ? { onDone: function() { self._gateUnlock(gate); } } : undefined;
    if (this._ttsUnlocked) this.speak(sent, opts);
    else { this._pendingSpeak = sent; this._pendingSpeakGate = gate; }
    // v217（家长 2026-11-20）：「全部听完才能亮起来」，所以解锁只认播完那一下。
    // 但"一个音都没响"是另一回事 —— 静音、断网、系统拦了自动播，onDone 永远
    // 不来，孩子就对着一个灰按钮一直点（这就是他说的"多点几次才动"）。
    // 这条只管"压根没播出来"的兜底：正常播放时它早就被 onDone 抢先解锁了。
    if (gate) {
      var g = gate;
      setTimeout(function() {
        if (!self._gateOpen(g)) {
          self._gateUnlock(g);
          if (!self._audioStarted) self.showToast('🔇 没听到示范？点按钮可以再听一遍', 'warn');
        }
      }, this._gateFallbackMs(sent) + 2000);
    }
  },

  nextStep(force) {
    clearTimeout(this._advanceTimer);
    this._stopCurrentAudio();
    // v225：force 只认老师预览那颗「跳过本题（老师）」。学生端任何调用、
    // 别的路径传 true 也一律不算数 —— 否则又是一个能让门禁失效的口子。
    if (force && !(this.isTeacher() && this.state.currentTab === 'preview')) force = false;
    const steps = this._buildSteps(this.state.currentDay);
    const st0 = steps[this.state.stepIdx];
    if (!force) {
      // ① 状态门（v138）：不看按钮长什么样，只看这一屏做完没有。
      //    家长 2026-10-17：「我还没做题呢，下一题就已经出现了，已经可以点选了」
      //    —— 按钮被别处的异步回调点亮过，这一层照样不放行。
      if (!this._stepGateOpen(st0, this.state.currentDay)) {
        const nb = document.getElementById('stage-next-btn');
        if (nb && !nb.disabled) {
          nb.disabled = true; nb.classList.remove('nudge');
          this.showToast('🔒 这题还没做完：先选对答案，再把整句读完', 'warn');
        }
        return;
      }
      // ② 按钮门（v136）：还灰着就不许翻页。按钮 disabled 时孩子点不到，但
      //    旧计时器、残留的自动翻页、程序化调用都能绕过 DOM 叫到这里。
      const nb0 = document.getElementById('stage-next-btn')
               || (st0 && st0.mi !== undefined ? document.getElementById('stage-next-' + st0.mi) : null);
      if (nb0 && nb0.disabled) return;
      // ③ 硬门禁：写作朗读这一屏必须读完最后一句才放行。按钮本身也是锁的，
      //    这里是防止别处（旧计时器、外部调用）把这一屏替孩子翻过去。
      if (!this._writingReadGateOpen()) {
        const nextBtn = document.getElementById('stage-next-btn');
        if (nextBtn) { nextBtn.disabled = true; nextBtn.classList.remove('nudge'); }
        return;
      }
    }
    if (this.state.stepIdx < steps.length - 1) {
      this.state.stepIdx++;
      this.renderContent();
      this._flushSpeakOnRender();
    } else {
      this.state.stepIdx = steps.length;   // -> completion screen
      this.renderContent();
    }
  },

  // v225：学生端不留任何「跳过」出口（不做 / 过 / 先跳过，一个字都不显示）；
  // 老师预览保留「跳过本题（老师）」用于快速翻题。判分/录音门照常执行。

  prevStep() {
    clearTimeout(this._advanceTimer);
    this._stopCurrentAudio();
    if (this.state.stepIdx > 0) { this.state.stepIdx--; this.renderContent(); this._flushSpeakOnRender(); }
  },

  goToStep(i) {
    clearTimeout(this._advanceTimer);
    this._stopCurrentAudio();
    this.state.stepIdx = i;
    this.renderContent();
    this._flushSpeakOnRender();
  },

  // The fixed, non-scrolling stage. Only the passage box scrolls internally
  // so a long reading text stays reachable without the page moving.
  renderStage(dayIdx) {
    // v216：换题/重渲染时不许把上一题的录音浮条带过去；但**录音还在进行**
    // 时的重渲染不能把浮条收掉，否则孩子又找不到「结束」了。
    var busy = !!this._holdKey || !!this._holdReadActive || !!this._spReadActive
      || !!(this._wordRepair && this._wordRepair.rec);
    if (!busy) {
      this._recDockHide();
      // v246：换题 / 重渲染时顺手收掉可能残留的「读哪句弹哪句」fixed 浮层，
      // 它盖在题目上方会把字整片挡住（家长截图里读不了的那块）。
      try { document.body.classList.remove('rec-sentence-on'); } catch (e) {}
    }
    const day = HOMEWORK_DATA[dayIdx];
    const steps = this._buildSteps(dayIdx);
    if (steps.length === 0) return '<div class="card text-center text-sub">今天没有作业</div>';
    // 每渲染一屏都重新判定门槛：这个标记是"渲染时要不要锁住下一题"的一次性
    // 信号，上一屏若因故没被 _applyStepLock 消费掉，会连累下一屏莫名其妙锁死。
    this._lockNextOnRender = false;

    // v246：完成页真实性校验。若正停在「今天的作业做完了」，但今天只留下
    // 两三道题的痕迹，说明是被脏坐标 / 云端完成位顶上来的 —— 拉回真实位置，
    // 顺手把本机账本改对。真做完的孩子有几十条记录，不会被碰到。
    if (!this.isTeacher() && this.state.stepIdx >= steps.length
        && this._todayDoneCount(dayIdx) <= 3) {
      const real = this._resumeStepIdx(dayIdx);
      if (real < steps.length) {
        this.state.stepIdx = real;
        this._forcePos(dayIdx);
      }
    }

    if (this.state.stepIdx >= steps.length) {
      const sid = this._myStudentId();
      const ck = this.state.checkins[Api.checkinKey(sid, dayIdx)];
      let done = '<div class="stage"><div class="stage-done">';
      done += '<svg class="icon icon-xl"><use href="#i-check"/></svg>';
      done += '<div class="sd-title">今天的作业做完了</div>';
      if (ck) done += '<div class="sd-sub">答对 ' + (ck.answered - ck.wrongCount) + ' / ' + ck.answered + ' 题 · 正确率 ' + ck.correctRate + '%</div>';
      done += '<button class="btn-primary-lg" onclick="App.goToStep(0)">再看一遍</button>';
      done += '</div></div>';
      return done;
    }

    const step = steps[this.state.stepIdx];
    // 错词巩固步骤没有所属模块（step.mi 为 undefined），m 允许为 null
    const m = step.mi !== undefined ? day.modules[step.mi] : null;

    // 孩子看这一题、听这一题、读这一题的时间，正好用来把后面几句的音频取回来。
    // 等到切到下一题时，朗读不用再等网络。
    this.prefetchUpcoming(steps, dayIdx, this.state.stepIdx);

    let html = '<div class="stage">';

    // Head: module name + progress
    // v154：右上角计数改成按"题"（单元），不再显示步骤下标 —— 家长原话：
    // 「每天的练习题都是四五十道，并不是总题30道」。现在 25 题 + 5 词（或
    // 30 题）恒等于 30；逐句翻译这些过程屏不涨数，错题巩固不占 30。
    const totalU = Math.max(this._dayUnits(dayIdx), 1);
    const curU = Math.min(this._unitsBeforeStep(steps, this.state.stepIdx, dayIdx)
      + (this._unitsOfStep(step, day) > 0 ? 1 : 0), totalU);
    const isConsolid = (step.kind === 'retry' || step.kind === 'review');
    html += '<div class="stage-head">';
    html += '<span class="sh-name">' + (m ? m.name_cn : '🎯 错词巩固') + '</span>';
    html += '<div class="stage-progress"><i style="width:' + Math.round((this.state.stepIdx) / steps.length * 100) + '%"></i></div>';
    html += '<span class="sh-count">' + (isConsolid ? '🎯 巩固' : '第 ' + curU + ' / ' + totalU + ' 题') + '</span>';
    html += '</div>';

    html += '<div class="stage-body">';
    // No "开启语音" gate. Browsers unlock audio on the first user gesture and
    // the child's first action here IS a tap — the banner was a screen to get
    // past, nothing more.
    if (!this.state.audioEnabled) this.state.audioEnabled = true;

    if (step.kind === 'sentence') {
      html += this.renderSentenceStep(m, step.mi, step.si, dayIdx);
      this._lockNextOnRender = true;
    } else if (step.kind === 'cqtrans') {
      // 完形填空的整篇逐句翻译（v126）：和阅读理解逐句翻译同一套交互。
      html += this.renderClozeTransStep(m, step.mi, step.si, dayIdx);
      this._lockNextOnRender = true;
      // v173：进屏自动读这句（读完自动解锁「说中文」），不用孩子先点。
      const selfCq = this;
      setTimeout(function() {
        if (!document.getElementById('cqtrs-btn-' + step.mi + '-' + step.si)) return;   // 已经翻走了
        selfCq._autoSpeakTranslate('cqtrans', m, step.mi, step.si, dayIdx);
      }, 180);
    } else if (step.kind === 'clozegroup') {
      // 同一句里的多个空合成一屏做完（v126）。
      this._currentClozeGroup = { mi: step.mi, qis: step.qis || [step.qi] };
      html += '<div class="stage-q stage-scroll">'
           + this.renderClozeGroupStep(m, step.mi, step.qis || [step.qi], dayIdx) + '</div>';
      // 整组都选对了才有资格跟读；读完（面板打分通过）才放行。
      // v136：不再因为"上次已经全对"就直接放行 —— 那等于让孩子选完 ABCD
      // 跳过跟读就进下一题。宁可让他回退到这一屏时再读一遍。
      // v138：老师预览不再免锁。
      this._lockNextOnRender = true;
      const grp = step.qis || [step.qi];
      const allDone = grp.every(qi => this._questionSolved(step.mi, qi, dayIdx));
      // v242：落屏自动读一遍填好空的完整句（旁边另有「再听一遍整句」可重听）。
      // 用 setTimeout 等 DOM 落定再读，四年级平板上不会抢在渲染前发声。
      const selfCqSpeak = this;
      setTimeout(function() {
        selfCqSpeak._autoSpeakClozeGroup(m, step.mi, grp, dayIdx);
      }, 250);
      // 全对过又退回这一屏：跟读面板要自己回来，否则孩子看到一句全绿的选项
      // 却没有"读完整句"的入口，只能对着灰按钮干等。
      if (allDone) {
        const self2 = this;
        setTimeout(function() {
          const fe = document.getElementById('cq-follow-' + step.mi + '-' + grp[0]);
          if (fe && !fe.innerHTML.trim()) {
            const fq = m.questions[grp[0]];
            self2._renderHoldReadPanel(fe, step.mi, grp[0], dayIdx,
              self2._buildReadSentence(m, fq));
          }
        }, 0);
      }
    } else if (step.kind === 'passage') {
      html += this.renderPassageStep(m, step.mi, dayIdx);
      // v173：这一屏（英中句对不齐时的整篇翻译）落屏也自动读全文，
      // 孩子一按「开始翻译录音」就停（见 toggleTranslate），不会录进示范声。
      if (m.passage_cn && m.passage) {
        const selfPs = this;
        setTimeout(function() {
          if (!document.getElementById('tr-btn-' + step.mi)) return;
          selfPs.autoSpeak(m.passage);
        }, 180);
      }
    } else if (step.kind === 'translate') {
      html += this.renderTranslateStep(m, step.mi, step.si, dayIdx);
      this._lockNextOnRender = true;
      // v173：同上 —— 落屏就读，读完自动解锁，孩子直接开口。
      const selfTr = this;
      setTimeout(function() {
        if (!document.getElementById('trs-btn-' + step.mi + '-' + step.si)) return;
        selfTr._autoSpeakTranslate('translate', m, step.mi, step.si, dayIdx);
      }, 180);
    } else if (step.kind === 'question') {
      // English only — the child has already read this passage aloud.
      if (m.passage) {
        html += '<div class="stage-passage"><div class="fs-12 text-sub mb-4">阅读材料 · 点单词看中文</div>'
             + '<p class="sent-words">' + this._wordSpans(m.passage) + '</p></div>';
      }
      if (m.audio_text) {
        html += '<div class="mb-8"><button class="btn btn-outline btn-sm" onclick="App.speakDialog(\'' + m.audio_text.replace(/'/g,"\\'") + '\')">听录音</button></div>';
      }
      html += '<div class="stage-q">' + this._renderOneQuestion(m, step.mi, step.qi, dayIdx) + '</div>';
      // 学生路径：题目可跟读时先把 stage-next-btn 锁住，必须跟读 ≥60 分
      // 才能进下一题——避免孩子在没读完/读得太糊的情况下被自动跳走。
      //
      // 但**填空题（没有 options）根本没有跟读入口**（跟读区只跟着 q.options
      // 渲染），所以它的门槛只能是"写对"：写对了立刻放行（submitFill 里
      // _unlockStep），已经写对过（从下一题退回来 / 昨天做过）也直接放行。
      // 以前这里不看题型一律锁，填空写对了底部按钮还是灰的、点不动，孩子
      // 只能把同一句答案再写一遍 —— 家长 2026-10-14 报的就是这个：
      // 「写对了没有任何错误，就弹出来下一题这个可选的项，而不是虚的显示，
      //   让学生点不了」。
      const q = m.questions[step.qi];
      const blanked = !q.options;
      const qHasRead = !!this._buildReadSentence(m, q);
      const solved = blanked && this._questionSolved(step.mi, step.qi, dayIdx);
      // v241：选择题"做对过"不再自动放行 —— 家长反复报「只是选了、没读，
      // 下一题也是开的」。现在必须"做对 + 跟读通过"才开门；只有持久化
      // 的 _readPassed 记录才算数（刷新/退回来都认，不会让孩子重读已经
      // 读过的题）。填空题仍只看"写对"。
      const solvedChoice = !blanked
        && this._questionSolved(step.mi, step.qi, dayIdx)
        && this._readPassed(dayIdx, step.mi, step.qi);
      // v138：老师预览同样照锁（见 _applyStepLock 的说明）。
      if (blanked ? !solved : (qHasRead && !solvedChoice)) this._lockNextOnRender = true;
      const self = this;
      setTimeout(function(){ self._autoSpeakQuestion(m, step.mi, step.qi, dayIdx); }, 250);
    } else if (step.kind === 'speaking') {
      html += '<div class="stage-q" id="sp-content-' + step.mi + '">'
           + this.renderSpeakingQuestion(m, step.mi, step.qi, dayIdx) + '</div>';
      // 口语：选对选项 + 整句跟读 ≥60 分才放行。
      // v138：判据换成状态（_speakingGateOpen），学生和老师预览同一套 ——
      // 已经做完过（从下一题退回来）就直接放行，没做完一率灰着。
      if (!this._speakingGateOpen(step.mi, step.qi, dayIdx)) this._lockNextOnRender = true;
    } else if (step.kind === 'vocab') {
      html += '<div class="stage-q">' + this.renderVocabGame(m, step.mi, dayIdx) + '</div>';
    } else if (step.kind === 'writing') {
      html += '<div class="stage-q stage-scroll">' + this.renderWritingTemplate(m, step.mi, dayIdx) + '</div>';
      // 空没填对之前不放行；上一题回来时若已经全对就直接放行
      if (!this._writingAllBlanksRight(m, step.mi, dayIdx)) this._lockNextOnRender = true;
    } else if (step.kind === 'writingread') {
      html += '<div class="stage-q">' + this.renderWritingRead(m, step.mi, dayIdx) + '</div>';
      // 全部句子读对（≥60 分）之前不放行
      if (!this._writingAllRead(m, step.mi)) this._lockNextOnRender = true;
    } else if (step.kind === 'retry') {
      // 「还剩 N 题」按当前这一步往后数，孩子知道还有多远到头。
      let left = 0;
      for (let i = this.state.stepIdx; i < steps.length; i++) {
        if (steps[i].kind === 'retry') left++;
      }
      html += '<div class="stage-q">' + this.renderRetryStep(step, dayIdx, left) + '</div>';
      // 选之前锁着；选完（对或错都算）由 retryPick 就地解锁。
      if (!this.isTeacher()) this._lockNextOnRender = true;
    } else if (step.kind === 'review') {
      html += '<div class="stage-q">' + this.renderReviewStep(step) + '</div>';
      // 跟读读对才放行下一题。v120 起没有"先跳过"这个出口 —— 家长明确要求
      // "不要出现这次不读了，下次再读这个选项，必须读完才能走"。
      if (!this.isTeacher()) this._lockNextOnRender = true;
    }
    html += '</div>';

    // Foot: going back is always allowed. On the vocabulary step the forward
    // button walks the words INSIDE the game — a single global 下一题 there
    // skipped the whole game in one stray tap. Only after the last word does
    // it move on to the next question.
    html += '<div class="stage-foot">';
    html += '<button class="btn-ghost" onclick="App.prevStep()"' + (this.state.stepIdx === 0 ? ' disabled' : '') + '>上一题</button>';
    if (step.kind === 'vocab') {
      // 拼读阶段没读完先禁用（_renderSpellRead 刚设置过 _spell），0ms 后
      // _syncVocabFootLabel 会再校准一次 —— 这里先按当前状态渲染，避免闪一下。
      // v119：连读（contDone）没通过也先禁用。
      // v136：判据统一收进 _vocabFootLocked —— 当前这个词没学完就是灰的。
      var vLocked = this._vocabFootLocked(step.mi, dayIdx);
      html += '<button class="btn-ghost" id="stage-next-' + step.mi + '"' + (vLocked ? ' disabled' : '')
           + ' onclick="App.nextVocabWord(' + step.mi + ',' + dayIdx + ')">下一个单词</button>';
      // v225：学生端不留任何跳过出口；老师预览要能快速翻题，锁着时给一颗
      // 明说的「跳过本题（老师）」。学生端（today + !isTeacher）绝不渲染。
      if (vLocked && this.isTeacher() && this.state.currentTab === 'preview') {
        html += '<button class="btn-ghost" id="pv-skip-btn" style="font-size:max(calc(12px*var(--fs-sm)),var(--fs-sm-min));opacity:.75"'
             + ' onclick="App.nextStep(true)">跳过本题（老师）</button>';
      }
    } else {
      // Name the button after what actually comes next: reading a passage is
      // a run of sentences, not a run of questions.
      var nextStep = steps[this.state.stepIdx + 1];
      var label;
      if (this.state.stepIdx === steps.length - 1) label = '完成';
      else if (step.kind === 'sentence')
        label = nextStep && nextStep.kind === 'sentence' ? '下一句'
              : nextStep && nextStep.kind === 'translate' ? '开始翻译'
              : nextStep && nextStep.kind === 'cqtrans' ? '开始翻译'
              : nextStep && nextStep.kind === 'passage' ? '整篇翻译' : '下一题';
      else if (step.kind === 'cqtrans')
        label = nextStep && nextStep.kind === 'cqtrans' ? '下一句'
              : (nextStep && nextStep.kind === 'clozegroup') ? '开始填空' : '下一题';
      else if (step.kind === 'clozegroup')
        label = nextStep && nextStep.kind === 'clozegroup' ? '下一句的空' : '下一题';
      else if (step.kind === 'translate') label = nextStep && nextStep.kind === 'translate' ? '下一句' : '开始做题';
      else if (step.kind === 'passage') label = '开始做题';
      else if (step.kind === 'writing') label = '开始朗读';
      else if (step.kind === 'retry')
        label = nextStep && nextStep.kind === 'retry' ? '下一题'
              : nextStep && nextStep.kind === 'review' ? '开始错词巩固' : '完成巩固';
      else if (step.kind === 'review') label = nextStep && nextStep.kind === 'review' ? '下一个错词' : '完成复习';
      else label = '下一题';
      // v136：锁**直接写进 HTML**。以前只在 innerHTML 落地之后由
      // _applyStepLock() 补一次 disabled，任何一次重绘（切 tab 回来、
      // 静默更新、局部刷新）都会把这颗按钮还原成"亮的"，孩子一点就跳过去
      // —— 家长反复报的"虚的、能点"就是这么来的。现在渲染即带锁，
      // _applyStepLock 只当第二道保险。
      // v138：老师预览也带锁 —— 预览要验的正是"学生能不能蒙过去"，免锁就白看。
      var lockedNow = !!this._lockNextOnRender;
      html += '<button class="btn-ghost" id="stage-next-btn"' + (lockedNow ? ' disabled' : '')
           + ' onclick="App.nextStep()">' + label + '</button>';
      // v225：只有老师预览、且这一屏还锁着时，才给这颗明说的跳过键。
      // 学生端（today）永远不会走到这个分支，右下角只有「上一题 / 下一题」。
      if (lockedNow && this.isTeacher() && this.state.currentTab === 'preview') {
        html += '<button class="btn-ghost" id="pv-skip-btn" style="font-size:max(calc(12px*var(--fs-sm)),var(--fs-sm-min));opacity:.75"'
             + ' onclick="App.nextStep(true)">跳过本题（老师）</button>';
      }
    }
    html += '</div>';

    html += '</div>';
    return html;
  },

  // Questions (reading, grammar, etc.)
  renderQuestionsStudent(m, mi, dayIdx) {
    let html = '';
    // Audio enable check
    if (!this.state.audioEnabled) {
      html += '<div class="audio-enable-banner">';
      html += '<div class="ae-icon">🔊</div>';
      html += '<div class="ae-title">点击开启语音朗读</div>';
      html += '<div class="ae-desc">开启后，每道题会自动用纯正美音朗读英语</div>';
      html += '<button class="ae-btn" onclick="App.enableAudio()">🔊 开启语音</button>';
      html += '</div>';
      return html;
    }
    if (m.passage) {
      html += '<div class="card mb-16" style="background:var(--bg)"><div class="fs-12 text-sub mb-4">📄 阅读材料：</div>' + (m.passage_cn||'') + '<br><br>' + m.passage + '</div>';
    }
    if (m.audio_text) {
      html += '<div class="card mb-16" style="background:var(--info-light)"><button class="speak-btn play" onclick="App.speakDialog(\'' + m.audio_text.replace(/'/g,"\\'") + '\')">🔊 听录音</button>';
      html += '</div>';
    }
    m.questions.forEach((q, qi) => {
      html += this._renderOneQuestion(m, mi, qi, dayIdx);
    });

    // After rendering, auto-play audio_text first, then first question
    // This avoids the forEach race condition where all speak() calls cancel each other
    var self = this;
    setTimeout(function() {
      if (m.audio_text && self.state.audioEnabled) {
        // Play audio_text first, then first question
        // v166：这段是对话稿（"Girl: ... Mum: ..."）就按角色逐段播，男女分开
        self.speakDialog(m.audio_text, { onDone: function() {
          self._autoSpeakQuestion(m, mi, 0, dayIdx);
        }});
      } else if (m.questions && m.questions.length > 0) {
        // No audio_text, just play first question
        self._autoSpeakQuestion(m, mi, 0, dayIdx);
      }
    }, 300);

    return html;
  },

  // 跟读用的完整英文句。题目里的横杠（"I ___ to school."）要替换成正确
  // 选项，这样跟读面板上显示的是一句完整的话，孩子按住麦克风读到的是
  // 完整句子（不会卡在横杠处）。同时按 _questionSpeechText 的规则剥掉
  // 指令词（"Choose the correct answer."）和中文，所以孩子不会跟着读
  // "KET choose the correct answer" 这种话。
  // v156：把跟读句拆成「问句一行 + 答句一行」。q = 题干（含答案填好的空），
  // a = 问句后面的正确回答（可能为空 = 这题不是一问一答）。
  // _buildReadSentence 仍然返回拼好的整句（TTS、判分都靠它），
  // 显示层用 parts 拆行 —— 同一个来源，显示和判分永远同序。
  _buildReadParts(m, q) {
    if (!q) return null;
    // 听力题直接用听力原文
    if (q.audio_text) {
      var at = this._ttsText(q.audio_text);
      if (at) return { q: at, a: '' };
    }
    // 完形填空（v126）：跟读的是「这一句把所有空都填好」的完整句子。
    // 同句挖了 4、5 两个空时，两个都填上，孩子读到的是一句完整的人话。
    // 实测过：以前这里只填当前这个空，同句另一个空留着 ___ → 孩子跟着读
    // 到一半卡住。
    if (m && m.type === 'cloze') {
      var csent = this._clozeSentenceOf(m, q);
      if (csent) {
        var cfilled = this._clozeFillSentence(m, csent, false);
        var ctts = this._ttsText(cfilled);
        if (ctts) return { q: ctts, a: '' };
      }
    }
    var parts = this._stemParts(q.question);
    var rest = parts.rest;
    if (!rest) return null;
    // 把 ___ 替换成正确选项，构出一句完整的话
    var filled = rest;
    if (/_{2,}/.test(filled)) {
      var ans = '';
      if (q.options && typeof q.answer === 'number' && q.options[q.answer] != null) {
        ans = String(q.options[q.answer]).trim();
      } else if (q.answer != null) {
        ans = String(q.answer).trim();
      }
      if (ans) filled = filled.replace(/_{2,}/g, ans);
    }
    var stem = this._ttsText(filled);
    // 问句题干：把正确答案拼在后面一起读。孩子跟读的是"问句 + 回答"
    // 一来一回的完整对话（"Do you like apples? — Yes, I do."），而不是
    // 只读半截问句。带横杠的题干填空后已是完整句，不重复拼。
    if (!/_{2,}/.test(rest) && /[?？]\s*$/.test(String(rest).trim())) {
      var ansOpt = '';
      if (q.options && typeof q.answer === 'number' && q.options[q.answer] != null) {
        ansOpt = String(q.options[q.answer]).trim();
      } else if (q.answer != null) {
        ansOpt = String(q.answer).trim();
      }
      if (ansOpt) return { q: stem.replace(/[?？]\s*$/, '?'), a: ansOpt };
    }
    // 兜底：完形填空的题号（"2___"）且 rest 太短，从 passage 里找原句并
    // 把同句所有空都填上（v126：不再只填当前这一个）。
    var words = stem.match(/[A-Za-z][A-Za-z'-]*/g) || [];
    if (words.length < 2) {
      var marker = String(q.question || '').match(/\d*_{2,}/);
      if (marker && m && m.passage) {
        var target = marker[0];
        var hit = this._splitSentences(m.passage).filter(function(s) {
          return s.indexOf(target) >= 0;
        })[0];
        if (hit) {
          var filledAll = this._clozeFillSentence(m, hit, false);
          if (filledAll) return { q: this._ttsText(filledAll), a: '' };
        }
      }
    }
    return { q: stem, a: '' };
  },

  _buildReadSentence(m, q) {
    const p = this._buildReadParts(m, q);
    if (!p) return '';
    return p.a ? (p.q + ' ' + p.a) : p.q;
  },

  // v181：填空题答对后的「完整句子」——把题干里的空用正确答案补上。
  // 家长 2026-11-02：「像这种题，把正确的答案写上去，There are some
  // apples。学生就顺便去跟着系统读……所有的题都是这样，以后的也都是
  // 这个逻辑。」
  // 提法：题干是"用 is/are + a/an/some/any 填空: There ___ apples."这种，
  // 完整句只要**含空的那一段**，别把词库一起带进去 —— 所以按中文和
  // [提示] 切开，取含空的那块；再剥掉 (visit) 这类括号提示，把空换答案。
  // 多空的题凑不出一个"整句"（答案只有一个），宁可不跟读也不端出怪句。
  _fillReadSentence(m, q) {
    const raw = String((q && q.question) || '');
    const ans = (q && q.answer != null) ? String(q.answer).trim() : '';
    if (!raw || !ans) return '';
    if ((raw.match(/_{2,}/g) || []).length !== 1) return '';   // 多空不凑合
    let chunk = raw.split(/\[[^\]]*\]|[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]+/)
      .filter(function (c) { return /_{2,}/.test(c); })[0] || '';
    if (!chunk) return '';
    chunk = chunk.replace(/\([^)]*\)/g, ' ');
    // 块首残留的分隔符剥掉："填空: There ___ apples." 的半角冒号贴在中文
    // 后面切不干净，词库斜杠同理 —— 只剥头，句尾标点要留。
    chunk = chunk.replace(/^[\s:：,，.。;；、!！?？\/+\-—]+/, '');
    // 空槽：**紧贴字母**的下划线和那些字母一起是"答案的骨架"（p________、
    // P____port，v180 听写题的写法）—— 整个槽一起换成答案；只换空的话
    // 会拼出 "ppassenger" 这种怪词。骨架字母和答案对不上（罕见脏数据）
    // 才退回只换空。前后都有空格的空（There ___ apples）不受影响。
    chunk = chunk.replace(/([A-Za-z][A-Za-z'-]*)?_{2,}([A-Za-z'-]*)?/, function (m0, pre, post) {
      const low = ans.toLowerCase();
      const preOk = !pre || low.indexOf(pre.toLowerCase()) === 0;
      const postOk = !post || low.slice(-post.length) === post.toLowerCase();
      return (preOk && postOk) ? ans : m0.replace(/_{2,}/, ans);
    });
    chunk = chunk.replace(/\s{2,}/g, ' ').replace(/\s+([,.!?;:])/g, '$1').trim();
    if (!/[A-Za-z]/.test(chunk)) return '';
    return chunk;
  },

  // v181：完整句展示 —— 补进去的答案加粗标橙，孩子一眼看到"答案落在哪"。
  _fillSentenceHtml(chunk, ans) {
    const esc = this._escHtml ? this._escHtml(String(chunk || '')) : String(chunk || '');
    const a = String(ans || '').trim();
    if (!a) return esc;
    const escA = this._escHtml ? this._escHtml(a) : a;
    const i = esc.indexOf(escA);
    if (i < 0) return esc;
    return esc.slice(0, i)
      + '<b style="color:var(--primary-dark)">' + escA + '</b>'
      + esc.slice(i + escA.length);
  },

  // 一道题该朗读哪一段英文。规则只有一条：读题，不读答案，不读中文。
  //   - 听力题：读 audio_text（听力原文）；题干（v167 起是英文，如
  //     "Listen to the dialogue. ..."）也不读 —— 孩子要听的是原文本身，
  //   - 阅读理解/语法/时态/单选/KET：读英文题干
  //   - 完形填空：题干只是"4___"这样的空格编号，读它所在的课文原句 ——
  //     而且**把这一句里所有的空都填上答案**（v126）。以前读作 blank，孩子
  //     听到 "You blank take care of it ... blank"，既不成句也不知道填哪儿；
  //     今天这句挖了 4、5 两个空，两个空一起补全才是人话。
  //   - 键盘拼写听写题（v180）："乘客：p________" 只露首字母的这种，朗读
  //     读**整词**——屏幕上藏着，耳朵里给全，孩子听到再拼出来。
  //   - 都没有英文可读（例如纯中文题干又没原文）→ 返回空串，不朗读
  // 解释（explanation_cn / explanation_en）从来不在这里，答题对错才显示。
  _questionSpeechText(m, q) {
    if (!q) return '';
    if (q.audio_text) return this._ttsText(q.audio_text);
    // 完形填空优先走「整句补全」：题干本身就是编号，没什么可读的。
    if (m && m.type === 'cloze') {
      const sent = this._clozeSentenceOf(m, q);
      if (sent) {
        const filled = this._clozeFillSentence(m, sent, false);
        const t = this._ttsText(filled);
        if (t) return t;
      }
    }
    // v180：键盘拼写的「听写题」（"乘客：p________ [填完整单词]"）。屏幕上
    // 只给首字母和空格，以前朗读照念题干 —— 中文剥掉后只剩 "p blank"，
    // 孩子听到一声孤零零的 P，根本不知道要写哪个词（家长 2026-11-02：
    // passport 只读了个 P）。改成：**屏幕照旧只露首字母，朗读改读整词** ——
    // 孩子听到 passenger，再把拼写写回横线上，这才是真正的听写。
    // 判定（全满足才走这条路）：
    //   ① 不是选择题（选择题的答案在选项里，读出来等于报答案）；
    //   ② 空格紧贴在一个字母后面，且这个字母和答案的首字母一致；
    //   ③ 答案是单个英文单词；
    //   ④ 题干去掉中文和 [提示] 后剩下的「骨架」只有字母段和空格段，把
    //      空格当通配符能拼出答案 —— "p________" 和 "P____port"（首字母
    //      +中间挖空+尾巴）都算；"She ___ (go) to school." 这种句子有括号
    //      有别的词，骨架对不上答案，自然不会误伤。
    if (!q.options && !q.audio_text) {
      var raw = String(q.question || '');
      var lead = raw.match(/([A-Za-z])\s*_{2,}/);
      var ans = (q.answer == null) ? '' : String(q.answer).trim();
      if (lead && /^[A-Za-z][A-Za-z'-]*$/.test(ans)
          && lead[1].toLowerCase() === ans.charAt(0).toLowerCase()) {
        var skel = raw.replace(/\[[^\]]*\]/g, ' ')
          .replace(/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/g, ' ').trim();
        if (/^[\sA-Za-z_']+$/.test(skel)) {
          var reStr = '^' + skel.split(/_{2,}/).map(function (p) {
            return p.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          }).join('[A-Za-z]*') + '$';
          try {
            if (new RegExp(reStr, 'i').test(ans)) return this._ttsText(ans);
          } catch (e) {}
        }
      }
    }
    // "KET: Choose the correct answer." 这类指令不读，只读题目本体
    var parts = this._stemParts(q.question);
    var stem = this._ttsText(parts.rest);
    // 至少要有两个英文单词才算"一句能读的题"，否则像 "1 blank" 这种
    // 空位编号读出来毫无意义。
    var words = stem.match(/[A-Za-z][A-Za-z'-]*/g) || [];
    if (words.length >= 2) return stem;

    var marker = String(q.question || '').match(/\d*_{2,}/);
    if (marker && m && m.passage) {
      var target = marker[0];
      var hit = this._splitSentences(m.passage).filter(function(s) {
        return s.indexOf(target) >= 0;
      })[0];
      // 兜底也要补全同句的其他空，不再吐 blank。
      if (hit) return this._ttsText(this._clozeFillSentence(m, hit, false));
    }
    return words.length >= 1 ? stem : '';
  },

  // v242（家长 2026-12-01）：听力对话读完之后，要像真实听力考试那样把
  // 「问题」也读出来，前面加一个 Question: ——「听力对话的男女生问答
  // 特别好，但对话问完了之后把问题说一下，就像平时听到的听力一样，会
  // 把要听的问题读出来，学生更好地作答」。
  // 题干常写成 "Listen to the dialogue. What did Ben see at the air show?"
  // ——前半句只是操作指令，不能念；用 _stemParts 剥掉后只剩真正的问句。
  // 返回的文本交给 speak()（内部再过一遍 _ttsText），中文/标点自然滤掉。
  _listeningQuestionSpeech(q) {
    if (!q) return '';
    var raw = String(q.question || '');
    var rest = this._stemParts(raw).rest || raw;
    var t = this._ttsText(rest);
    if (!t) return '';
    return 'Question: ' + t;
  },

  // One question's markup. Extracted so both the scrolling list (teacher
  // preview) and the one-question-per-screen stage render identical DOM —
  // the ids the answer handlers manipulate stay the same either way.
  _renderOneQuestion(m, mi, qi, dayIdx) {
    const q = m.questions[qi];
    var qId = 'q-' + mi + '-' + qi;
    // v142（家长 2026-10-18）：「阅读理解界面等系统先读句子的声音太久」。
    // 两件事：
    //   1) 阅读题的选项**不等题干读完**就能点 —— 一进屏就能选，题干朗读
    //      照旧在旁边读，孩子想听可以点「重新听」。以前要灰着等朗读
    //      （最长 6 秒），感觉就是"半天转不出来"。
    //   2) 点选项要读的**整句（问句+答句）**在渲染这一刻就预取音频，
    //      点下去直接播本地缓存，不再现场请求 TTS。
    var isReading = (m.type === 'reading');
    var qHasAudio = !!this._questionSpeechText(m, q);
    if (isReading) {
      var say = this._buildReadSentence(m, q);
      if (say) this.prefetchTts(say, (this.state && typeof this.state.stepIdx === 'number') ? this.state.stepIdx : 0);
    }
    let html = '<div class="q-item" id="' + qId + '">';
    html += '<div class="q-num">第' + (qi+1) + '题</div>';
    // Add listen button if the question has audio content
    // (listening audio_text, an English stem, or the cloze sentence the
    // blank lives in — see _questionSpeechText)
    if (qHasAudio) {
      html += '<div class="auto-read-badge" id="arb-' + mi + '-' + qi + '"><svg class="icon icon-sm speaking-anim"><use href="#i-sound"/></svg> 正在朗读…</div>';
      html += '<div class="flex gap-8 mb-8"><button class="btn btn-outline btn-sm" onclick="App.replayQuestion(\'' + qId + '\',' + mi + ',' + qi + ',\'' + dayIdx + '\')"><svg class="icon icon-sm"><use href="#i-sound"/></svg> 重新听</button></div>';
    }
    // v206：阅读 / 完形每题先亮出「这题考什么」，孩子复习同一篇短文时
    // 也能顺手学会一个新的解题角度（推理、词义、语法、固定搭配…）。
    if (q.qtype_cn) {
      html += '<div class="q-qtype">🔎 考点 · ' + this._escHtml(q.qtype_cn) + '</div>';
    }
    html += '<div class="q-text">' + this._stemHtml(q.question) + '</div>';
    if (q.options) {
      // v165（家长 2026-10-29）：听力「听句子选图片」—— 选项是图片不是句子，
      // 排成 2×2 大图格子，字号拉满，字母标号缩到角上。孩子听到 The train is
      // leaving the platform 就去点 🚉，比在四行相似英文里挑一句像真正的听力。
      var isPic = !!q.picture_options;
      // Options disabled until reading finishes（阅读题例外：立即可点，见上）
      html += '<div class="q-options' + (isPic ? ' pic-grid' : '') + '" id="qo-' + mi + '-' + qi + '"' + (isReading ? '' : ' style="opacity:0.4;pointer-events:none"') + '>';
      q.options.forEach((o, oi) => {
        var head = String.fromCharCode(65+oi);
        html += '<div class="q-option' + (isPic ? ' pic-opt' : '') + '" onclick="App.selectAnswer(' + mi + ',' + qi + ',' + oi + ',' + dayIdx + ')">'
          + (isPic ? '<span class="pic-tag">' + head + '</span>' + o : head + '. ' + o) + '</div>';
      });
      html += '</div>';
      if (!isReading) {
        html += '<div class="listen-wait" id="qw-' + mi + '-' + qi + '" style="text-align:center;padding:8px;color:var(--text-sub);font-size:max(calc(12px*var(--fs-sm)),var(--fs-sm-min))">⏳ 请先听完整朗读，再选择答案</div>';
      }
    } else {
      html += '<input type="text" class="vocab-input" style="width:100%;letter-spacing:1px;border:1.5px solid #FFE0CC;margin-top:8px" id="fill-' + mi + '-' + qi + '" placeholder="填入答案" onkeyup="if(event.key===\'Enter\')App.submitFill(' + mi + ',' + qi + ',' + dayIdx + ')">';
      html += '<button class="btn btn-primary btn-sm mt-8" onclick="App.submitFill(' + mi + ',' + qi + ',' + dayIdx + ')">确认</button>';
    }
    html += '<div class="q-answer" id="ans-' + mi + '-' + qi + '" style="display:none"></div>';
    // 孩子只看到中文解释：答错时再甩一段英文解释，看不懂，只是多一屏噪音。
    html += '<div class="q-explanation" id="exp-' + mi + '-' + qi + '"><div class="cn">' + (q.explanation_cn||'') + '</div>';
    // The correction area that used to live here is gone: the child corrects
    // in the original box — re-tapping an ABCD option, or retyping in the same
    // fill-in input. A second, separate answer box asked them to write the
    // answer twice and told them nothing the original field didn't.
    html += '</div>';
    // Follow-read area: after the child picks an ABCD option, we force them to
    // read the question sentence aloud. score >= 60 unlocks either finishing
    // (if the pick was right) or re-picking (if it was wrong).
    // v181：跟读容器**所有题都渲染**（以前只有选择题有）。填空题答对后
    // 也要在这格里挂「系统先读、学生跟读」的面板（家长 2026-11-02：
    // There ___ apples 填对后要把 There are some apples 写出来并跟着读，
    // 所有的题都是这个逻辑，以后的题也是）。
    html += '<div id="qr-follow-' + mi + '-' + qi + '" class="qr-follow"></div>';
    html += '</div>';
    return html;
  },

  // Auto-speak a specific question and enable its options when done
  _autoSpeakQuestion(m, mi, qi, dayIdx) {
    var q = m.questions[qi];
    var unlock = function() {
      var optsEl = document.getElementById('qo-' + mi + '-' + qi);
      var waitEl = document.getElementById('qw-' + mi + '-' + qi);
      if (optsEl) { optsEl.style.opacity = '1'; optsEl.style.pointerEvents = 'auto'; }
      if (waitEl) waitEl.style.display = 'none';
    };
    var speakText = this._questionSpeechText(m, q);
    if (!speakText) { unlock(); return; }
    // Only the English stem is read. Chinese meanings and the answer
    // explanation are never spoken; speak() filters once more as a net.
    // v141：朗读卡住时的兜底 —— 最多等 6 秒就解锁选项，不让「⏳ 请先听完整
    // 朗读」把孩子锁在屏幕外（speak() 自己的绝对超时是 12 秒，家长反馈
    // 「点了没反应」的一大来源就是这段等待）。音频还在放也不影响：选项
    // 解锁只是允许他提前选，选完还有一整句示范要听。
    var done = false;
    var open = function() { if (!done) { done = true; unlock(); } };
    // v166：听力对话稿（"Girl: ... Mum: ..."）逐段播，一人一个嗓子；
    // 其它题型照旧整句播。
    var dlgRaw = (m && m.type === 'listening' && q && q.audio_text) ? String(q.audio_text) : '';
    var dlgTurns = dlgRaw ? this._dialogTurns(dlgRaw) : [];
    // v242：听力原文/对话读完，接着把「问题」读一遍（Question: …），读完
    // 才解锁选项 —— 像真实听力考试一样先听清楚问什么，再作答。
    var self = this;
    var afterAudio = function() {
      if (m && m.type === 'listening') {
        var qsay = self._listeningQuestionSpeech(q);
        if (qsay && self.state.audioEnabled) { self.speak(qsay, { onDone: open }); return; }
      }
      open();
    };
    if (dlgTurns.length > 1) this.autoSpeakDialog(dlgRaw, afterAudio);
    else this.autoSpeak(speakText, afterAudio);
    // v165：听对话、听短文比听一句长得多，6 秒兜底会把孩子放进去太早（还没
    // 听完就能点，等于没听）。听力题按音频长度放长兜底：约 90ms/字符，最少
    // 6 秒、最多 18 秒；v166 每多一个角色再加 300ms 接缝；v242 再加一段问题
    // 朗读的估时。正常播放完 onDone 会立刻解锁，这里只防朗读卡死。
    var waitMs = 6000;
    if (m && m.type === 'listening' && q.audio_text) {
      waitMs = Math.round(String(q.audio_text).length * 90);
      if (dlgTurns.length > 1) waitMs += (dlgTurns.length - 1) * 300;
      var qsayMs = self._listeningQuestionSpeech(q);
      if (qsayMs) waitMs += Math.round(qsayMs.length * 90);
      waitMs = Math.max(6000, Math.min(18000, waitMs));
    }
    setTimeout(open, waitMs);
  },

  // v242：完形填空做题屏落屏自动读一遍「填好所有空的完整句」。
  // 家长：「完形填空今天的题有几句没有读出来，在选项中需要读……没有再听
  // 一次的选项来支持听。」以前整句要选对之后才在跟读面板读，做题时想先听
  // 一遍没入口；现在落屏就读一遍，旁边还有「🔊 再听一遍整句」可反复点。
  // 只读一遍、不解锁任何门禁 —— 做题屏的门禁是「选对 + 跟读通过」，跟读
  // 面板出现后才生效，这里纯粹是让孩子做题前先听到句子。
  _autoSpeakClozeGroup(m, mi, qis, dayIdx) {
    if (!m || !qis || !qis.length) return;
    var q = m.questions[qis[0]];
    var sent = q ? this._buildReadSentence(m, q) : '';
    if (sent && this.state.audioEnabled) this.speak(sent);
  },

  replayQuestion(qId, mi, qi, dayIdx) {
    const m = HOMEWORK_DATA[dayIdx].modules[mi];
    const q = m.questions[qi];
    // Disable options while replaying
    var optsEl = document.getElementById('qo-' + mi + '-' + qi);
    var waitEl = document.getElementById('qw-' + mi + '-' + qi);
    if (optsEl) { optsEl.style.opacity = '0.4'; optsEl.style.pointerEvents = 'none'; }
    if (waitEl) { waitEl.style.display = 'block'; }
    var speakText = this._questionSpeechText(m, q);
    if (!speakText) {                       // nothing English to read — unlock now
      if (optsEl) { optsEl.style.opacity = '1'; optsEl.style.pointerEvents = 'auto'; }
      if (waitEl) waitEl.style.display = 'none';
      return;
    }
    // v166：重听也按角色分声部（"重新听"是孩子最常点的按钮）
    var onDone = function() {
      if (optsEl) { optsEl.style.opacity = '1'; optsEl.style.pointerEvents = 'auto'; }
      if (waitEl) waitEl.style.display = 'none';
    };
    // v242：重听同样在读完听力原文/对话之后，把问题再读一遍（Question: …）。
    var self = this;
    var afterAudio = function() {
      if (m && m.type === 'listening') {
        var qsay = self._listeningQuestionSpeech(q);
        if (qsay && self.state.audioEnabled) { self.speak(qsay, { onDone: onDone }); return; }
      }
      onDone();
    };
    var dlgRaw = (q && q.audio_text) ? String(q.audio_text) : '';
    if (dlgRaw && this._dialogTurns(dlgRaw).length > 1) this.speakDialog(dlgRaw, { onDone: afterAudio });
    else this.speak(speakText, { onDone: afterAudio });
  },

  selectAnswer(mi, qi, oi, dayIdx) {
    const m = HOMEWORK_DATA[dayIdx].modules[mi];
    const q = m.questions[qi];
    const isCorrect = oi === q.answer;

    if (this.isTeacher()) {
      // Teacher scrolling list — keep the original "answer → lock → next"
      // behaviour. The mandatory hold-to-read is a student-side guard.
      this._recordAnswer(dayIdx, mi, qi, oi, isCorrect);
      const opts = document.querySelectorAll('#q-' + mi + '-' + qi + ' .q-option');
      opts.forEach((el, i) => {
        el.classList.remove('correct', 'wrong', 'selected');
        el.style.pointerEvents = 'none';
        if (i === q.answer) el.classList.add('correct');
        if (i === oi && !isCorrect) el.classList.add('wrong');
      });
      const ansEl = document.getElementById('ans-' + mi + '-' + qi);
      ansEl.style.display = 'block';
      ansEl.innerHTML = isCorrect ? '✅ 正确！' : '❌ 错误。正确答案：' + String.fromCharCode(65+q.answer);
      if (isCorrect) {
        this._playCorrectSound();
        // v172（家长 2026-10-30）：老师预览里也要看见孩子那一屏的跟读面板。
        // 以前老师在预览里点单选只有一句"✅ 正确！"，跟读面板永远是空的 ——
        // 家长据此判断"单项选择题没有跟读"。现在预览同样把面板端出来（能听
        // 示范、能点一下录、能出分），只是**不锁**预览的翻页按钮，老师照样
        // 可以自由翻遍全天的题。
        const fsent = this._buildReadSentence(m, q);
        const fEl = document.getElementById('qr-follow-' + mi + '-' + qi);
        if (fEl && fsent) {
          this._lastPick = this._lastPick || {};
          this._lastPick[mi + '-' + qi] = { oi: oi, isCorrect: true };
          this._renderHoldReadPanel(fEl, mi, qi, dayIdx, fsent);
          this._gateUnlock(this._gid('hrg', mi, qi));
        }
      } else {
        this._playWrongSound();
        document.getElementById('exp-' + mi + '-' + qi).classList.add('show');
      }
      if (qi < m.questions.length - 1) {
        const self = this;
        setTimeout(function() {
          self._autoSpeakQuestion(m, mi, qi + 1, dayIdx);
        }, isCorrect ? 1500 : 2500);
      }
      return;
    }

    // Student path: pick first, read only on a confirmed-correct answer.
    //   - Wrong pick: lock just that option red+disabled, others come back
    //     on the same ABCD row, prompt "请在原 ABCD 上点选正确答案". NO
    //     recording happens — the child just re-taps until they pick the
    //     right one.
    //   - Correct pick (first try OR after one or more wrongs): lock the
    //     whole row and require a HOLD-to-read of the question sentence
    //     with score >= 60 before the answer is recorded.
    // v140（家长 2026-10-18）：阅读理解点选项，**先把「问句 + 答句」整句
    // 读出来，读完才算"选了"**。v140 第一版只读所选的那个选项 —— 家长实测
    // 打回：「没有将问句和答句连到一起，像之前一样，系统先读，学生再读」。
    // 现在点一下读的是 _buildReadSentence 拼好的完整一句（跟读面板同一句），
    // 示范只放这一遍，后面两个分支直接用。
    // v141：点下的**第一瞬间**就要有反馈 —— 选项按压缩动 + 手机震一下 +
    // 高亮，然后才轮到朗读（家长：「没有弹动也没有任何提示」）。
    if (m.type === 'reading' && this.state.audioEnabled) {
      const pickedText = (q.options && q.options[oi] != null) ? String(q.options[oi]) : '';
      // —— 即时反馈，不等任何网络 ——
      const pickedEl = document.querySelectorAll('#q-' + mi + '-' + qi + ' .q-option')[oi];
      if (pickedEl) {
        pickedEl.classList.add('picking');
        setTimeout(function() { pickedEl.classList.remove('picking'); }, 600);
      }
      try { if (navigator.vibrate) navigator.vibrate(18); } catch (e) {}
      const ansEl0 = document.getElementById('ans-' + mi + '-' + qi);
      if (ansEl0) {
        ansEl0.style.display = 'block';
        if (!ansEl0.textContent) ansEl0.innerHTML = '🔊 听一听这句话…';
      }
      const joined = this._buildReadSentence(m, q);
      const sayText = (joined && this._ttsText(joined)) ? joined : pickedText;
      if (sayText && this._ttsText(sayText)) {
        const optsEl = document.getElementById('qo-' + mi + '-' + qi);
        if (optsEl) optsEl.style.pointerEvents = 'none';   // 朗读期间不许连点
        const self = this;
        // 兜底：朗读万一卡住（TTS 慢/超时），3.5 秒后照常结算，绝不把孩子
        // 锁死（v142：原来 8 秒 —— 音频没起来时那就是干等 8 秒）。
        // 另外 1.2 秒还没出声就直接结算：预取的音频命中时几乎立刻响，
        // 迟迟不出声说明这一趟 TTS 不顺，没必要继续等。
        let settled = false;
        const decide = function() {
          if (settled) return;
          settled = true;
          if (optsEl) optsEl.style.pointerEvents = 'auto';
          self._readingDecide(m, mi, qi, oi, dayIdx);
        };
        this.speak(sayText, { onDone: decide });
        setTimeout(function() {
          if (!self._audioStarted) decide();
        }, 1200);
        setTimeout(decide, 3500);
        return;
      }
    }
    this._readingDecide(m, mi, qi, oi, dayIdx);
  },

  // selectAnswer 的结算段（v140 拆出来的）：走到这里才算真正"选了"。
  // 阅读理解的答错走 _readingWrongFlow（老师式引导），其余题型走原来的
  // 三档文字提示。
  _readingDecide(m, mi, qi, oi, dayIdx) {
    const q = m.questions[qi];
    const isCorrect = oi === q.answer;

    this._lastPick = this._lastPick || {};
    this._lastPick[mi + '-' + qi] = { oi: oi, isCorrect: isCorrect };

    const opts = document.querySelectorAll('#q-' + mi + '-' + qi + ' .q-option');
    const ansEl = document.getElementById('ans-' + mi + '-' + qi);

    if (!isCorrect) {
      if (m.type === 'reading') {
        this._readingWrongFlow(m, mi, qi, oi, dayIdx);
        return;
      }
      // 答错不点答案（v104）：只划掉他点错的那一项、给一句中文提示，
      // 正确项一律不亮绿 —— 孩子得自己把它找出来。
      const tryKey = 'q-' + mi + '-' + qi;
      const attempt = this._wrongTryBump(tryKey);
      opts.forEach((el, i) => {
        el.classList.remove('correct', 'selected');
        if (i === oi || el.classList.contains('wrong')) {
          el.classList.add('wrong');            // 错过的就地划掉，越选范围越小
          el.style.pointerEvents = 'none';
        } else {
          el.style.pointerEvents = 'auto';
        }
      });
      this._showWrongHint(ansEl, this._wrongHintHtml({
        attempt: attempt,
        opts: q.options,
        answer: q.answer,
        correctText: (q.options && q.options[q.answer]) || '',
        picked: oi,
        clue3: q.explanation_cn,
        retryTip: '把题目再听一遍，先弄清楚它在问什么。',
      }));
      this._playWrongSound();
      // Wrong pick clears any stale hold-read panel — a wrong pick is just a
      // "try again" hint, no recording has happened yet.
      const followEl = document.getElementById('qr-follow-' + mi + '-' + qi);
      if (followEl) followEl.innerHTML = '';
      // 和口语模块一致：把点错的这句立刻读出来给他听——听力题尤其重要，
      // 孩子要靠耳朵发现自己选的句子和原文差在哪。**提示词全程挂着**，
      // 不用等读完就能改选（v104：不再等朗读结束去改写提示，改写等于把
      // 孩子刚读到的引导擦掉）。
      // speak() 自己会分流：单词走有道、句子走自家端点；渲染时四个选项
      // 全都预取好了（见 prefetchUpcoming 的 copts 循环），点下去零等待。
      // 这是 v70/v76 两次修过的行为，删掉守卫等于回归红线，勿再收窄。
      var pickedText = (q.options && q.options[oi] != null) ? String(q.options[oi]) : '';
      if (pickedText && this.state.audioEnabled) {
        this.speak(pickedText);
      }
      return;
    }

    // Correct pick — gate the answer behind a recorded read-aloud.
    // 选对的一瞬间就给成功提示音（和词汇游戏一致），同时停掉可能还在播的
    // 错句朗读——别让它漏进接下来的跟读录音里。
    this._stopCurrentAudio();
    this._showSpeakingIndicator(false);
    this._playCorrectSound();
    this._wrongTryClear('q-' + mi + '-' + qi);
    opts.forEach((el, i) => {
      el.classList.remove('correct', 'wrong', 'selected');
      el.style.pointerEvents = 'none';
      // 点对哪一项，那一项就当场亮绿 —— 提示音得有个"落点"，不然孩子
      // 听到一声响却不知道是冲着哪一项来的。跟读门槛完全不受影响：
      // 下一题仍然要读够 60 分才开（见 _setHoldReadUI 的 passed 分支）。
      // 这是全程唯一一处"亮绿"（v104）：答错时一次都不会亮。
      if (i === q.answer) el.classList.add('correct');
    });
    if (ansEl) {
      ansEl.style.display = 'block';
      this._clearWrongHint(ansEl);
      // v141：措辞改成孩子能照着做的两步 —— 跟着读一遍，读完就能点下一题。
      ansEl.innerHTML = '✅ 选对了！点下方按钮跟着读这句话（读够 60 分就解锁下一题）';
    }

    const followEl = document.getElementById('qr-follow-' + mi + '-' + qi);
    if (followEl) {
      // 用 _buildReadSentence：剥指令词、剥中文、横杠处用正确答案补全
      const sentence = this._buildReadSentence(m, q);
      this._renderHoldReadPanel(followEl, mi, qi, dayIdx, sentence);
      // v172（家长 2026-10-30）：单项选择题选对之后，系统先把「填好正确答案
      // 的整句」读一遍 —— 和阅读理解、完形填空点选项时一样，孩子先听到一句
      // 完整的话，再跟着读。以前这里只有一声"叮"，示范得孩子自己去点，很多人
      // 根本没点就开始录，读的自然是半截。
      // 只在**选对**时读：选错时读整句等于把答案念给他听（选错照旧读他点错的
      // 那一项，见上面的 !isCorrect 分支）。
      if (sentence && this.state.audioEnabled) {
        const selfSpeak = this;
        setTimeout(function() {
          // 孩子手快，260ms 内已经按下跟读 —— 这时候不能再放示范，会盖住他的声音。
          if (selfSpeak._holdReadActive) return;
          selfSpeak.speak(sentence);
        }, 260);
      }
      // v141 关键修复：示范在孩子点选项的那一刻已经整句放过一遍了（见
      // selectAnswer 的 reading 分支），跟读面板不能再锁 —— 以前这里既不
      // 自动放示范也不解锁，「🎤 点我读」灰着点不动，孩子做完题卡在这一屏，
      // 下一题永远灰的（家长 2026-10-18 报的就是这个）。现在直接开门，
      // 门上的「先听一遍」按钮保留，想再听随时点。
      this._gateUnlock(this._gid('hrg', mi, qi));
    }
  },

  // v140（家长 2026-10-18）：阅读理解答错 —— 不再说"在 B、C 里面挑一个"，
  // 改成老师式的引导，一套固定顺序：
  //   1. 系统把「问句 + 答句」（_buildReadSentence 拼好的整句）先读出来；
  //   2. 孩子按住跟读这一句（同一个跟读面板）；
  //   3. 读完后中文讲解已经摆出来，选项解锁，孩子自己再选一遍。
  // 正确答案自始至终不亮绿 —— 最后那一下仍然要孩子自己找、自己点。
  _readingWrongFlow(m, mi, qi, oi, dayIdx) {
    const q = m.questions[qi];
    const opts = document.querySelectorAll('#q-' + mi + '-' + qi + ' .q-option');
    const ansEl = document.getElementById('ans-' + mi + '-' + qi);
    this._playWrongSound();
    // 点错的就地划掉、锁住（越选范围越小）；其余项引导期间全部锁住，
    // 等跟读完再放 —— 引导做完才有资格再选。
    opts.forEach((el, i) => {
      el.classList.remove('correct', 'selected');
      if (i === oi || el.classList.contains('wrong')) {
        el.classList.add('wrong');
      }
      el.style.pointerEvents = 'none';
    });
    if (ansEl) {
      ansEl.style.display = 'block';
      this._clearWrongHint(ansEl);
      ansEl.innerHTML = '🔔 听完了吧？点下方按钮跟着读，读完再选一次。';
    }
    // 中文讲解摆出来（引导式解释结构保留）
    const expEl = document.getElementById('exp-' + mi + '-' + qi);
    if (expEl) expEl.classList.add('show');

    const sentence = this._buildReadSentence(m, q);
    const followEl = document.getElementById('qr-follow-' + mi + '-' + qi);
    if (!sentence || !followEl) {
      // 没有可跟读的句子：解锁没划掉的选项，让孩子直接再选
      opts.forEach(el => { if (!el.classList.contains('wrong')) el.style.pointerEvents = 'auto'; });
      if (ansEl) ansEl.innerHTML = '🔔 再想一想，选一次。';
      return;
    }
    this._renderHoldReadPanel(followEl, mi, qi, dayIdx, sentence);
    // 结算标记：这个面板是"引导跟读"，不是正选题 —— 跟读完不记答案、
    // 不进下一题，只解锁选项让孩子再选一次（见 _showHoldReadResult）。
    this._guidedPick = mi + '-' + qi;
    // v141：示范不用再放第二遍 —— 孩子点选项的那一刻，「问句 + 答句」整句
    // 已经读过一遍了（selectAnswer 的 reading 分支），直接开门。门上那颗
    // 「先听一遍」保留，孩子想再听随时点。以前这里再 speak 一遍 + 8 秒兜底，
    // 示范卡住时门迟迟不开，「点我读」灰着点不动，孩子就卡死在引导里。
    this._gateUnlock(this._gid('hrg', mi, qi));
  },

  // Mandatory follow-read for ABCD-style questions. Records the child
  // reading `sentence`, scores it against the same model that drives
  // speaking questions, and invokes onResult(score, passed) where `passed`
  // is true when score >= 60. The recorder state is shared with the
  // speaking module — only one read can be in flight at a time.
  _runReadAlongForQuestion(mi, qi, dayIdx, sentence, onResult) {
    // Deprecated path — kept as a no-op shim so any leftover caller doesn't
    // crash. The new flow uses _renderHoldReadPanel / _holdReadStart /
    // _holdReadEnd (press-and-hold UX).
    try { onResult(0, false); } catch (e) {}
  },

  _stopQrRead(mi, qi) {
    // Deprecated: the new hold-read panel doesn't have a manual stop button.
    // If something is mid-recording, finish it so the mic is released.
    if (typeof this._holdReadEnd === 'function') this._holdReadEnd(mi, qi, null);
  },

  _startQrRead(mi, qi, dayIdx) {
    // Deprecated: re-render the hold-read panel to retry.
    const m = HOMEWORK_DATA && HOMEWORK_DATA[dayIdx] && HOMEWORK_DATA[dayIdx].modules[mi];
    if (!m) return;
    const q = m.questions[qi];
    const sentence = this._buildReadSentence(m, q);
    const followEl = document.getElementById('qr-follow-' + mi + '-' + qi);
    if (followEl) this._renderHoldReadPanel(followEl, mi, qi, dayIdx, sentence);
  },

  _qrSelfScore(mi, qi, dayIdx, score) {
    // Deprecated: re-render the hold-read panel so the child can press-and-
    // hold again. The new flow has no self-score buttons.
    const m = HOMEWORK_DATA && HOMEWORK_DATA[dayIdx] && HOMEWORK_DATA[dayIdx].modules[mi];
    if (!m) return;
    const q = m.questions[qi];
    const sentence = this._buildReadSentence(m, q);
    const followEl = document.getElementById('qr-follow-' + mi + '-' + qi);
    if (followEl) this._renderHoldReadPanel(followEl, mi, qi, dayIdx, sentence);
  },

  // Press-and-hold read-along panel. The mic button stays open while the
  // child has it pressed; on release we score the captured audio against
  // the question sentence. Threshold is 60. Compared to the old auto-stop
  // pipeline the timing is fully user-controlled, so we never wait for
  // silence detection — that shaves a couple of seconds off every pick.
  // 点击跟读面板。点一下麦克风开始录音，读完再点一下就结束并打分。
  // 相比按住不放，孩子不用一直压着按钮，读长句也不会手累；15 秒兜底
  // 自动收一次，防止忘了点停止、麦克风一直开着。
  _renderHoldReadPanel(followEl, mi, qi, dayIdx, sentence, promptText) {
    const sid = 'hr-' + mi + '-' + qi;
    const stid = 'qr-status-' + mi + '-' + qi;
    const sentid = 'rd-sent-' + mi + '-' + qi;
    const gid = this._gid('hrg', mi, qi);
    this._gateReset(gid);   // v184：重渲染 = 重新要求先听（详见 _gateReset 注释）
    // v181：提示语可换 —— 阅读理解/选择题保持原文案；填空题答对后的跟读
    // 传自己的（"请朗读你刚补好的完整句子"），别再说"问句和答案都读出来"。
    const prompt = promptText || '请朗读下面这句完整的话（问句和答案都读出来）：';
    // v156：问答句拆成「问句一行、答句一行」，标点也要显示。
    // parts 从 _buildReadParts 拿（和 sentence 同一个来源），拼回去必须
    // 等于 sentence 才拆行 —— 对不上（万一将来调用方传了别的句子）就
    // 退回单行，绝不冒险错位。
    let sentHtml = null;
    const m0 = HOMEWORK_DATA && HOMEWORK_DATA[dayIdx] && HOMEWORK_DATA[dayIdx].modules[mi];
    const q0 = (m0 && m0.questions && m0.questions[qi]) || null;
    const p0 = q0 ? this._buildReadParts(m0, q0) : null;
    if (p0 && p0.a && sentence === (p0.q + ' ' + p0.a)) {
      sentHtml = this._readSentenceHtml(p0.q)
        + '<div class="rd-aline">' + this._readSentenceHtml(p0.a) + '</div>';
    }
    if (!sentHtml) sentHtml = this._readSentenceHtml(sentence);
    followEl.innerHTML = '<div class="speak-record show" style="text-align:center">'
      + '<p class="fs-12 text-sub">' + prompt + '</p>'
      + '<div class="rd-sentence" id="' + sentid + '">' + sentHtml + '</div>'
      + '<div class="rd-live-hint" id="rd-live-' + mi + '-' + qi + '"></div>'
      + '<div class="gate-bar">' + this._gateListenHtml(gid, sentence, '🔊 先听一遍示范') + '</div>'
      + '<div id="' + stid + '" style="min-height:18px;margin:6px 0;color:var(--text-sub);font-size:max(calc(14px*var(--fs)),var(--fs-min))"></div>'
      + '<button id="' + sid + '" class="speak-btn qr-hold-btn gate-locked" data-gate="' + gid + '" '
      + 'data-read-label="🎤 点我读" data-lock-label="先听一遍，再读" '
      + 'style="background:var(--primary);margin-top:8px;font-size:max(calc(18px*var(--fs)),var(--fs-min));padding:18px 32px;'
      + 'user-select:none;-webkit-user-select:none;touch-action:none;border-radius:24px;min-width:200px">'
      + '先听一遍，再读</button>'
      + '<p class="fs-12 text-sub" style="margin-top:8px">先听完上面的示范，再点「点我读」；读到的词会变绿打勾，读完了再点一下就打分。读错的词要读对了才能进下一题。</p>'
      + '<p class="fs-12 text-sub" style="margin-top:2px">不认识的词，点一下就有读音和中文意思。</p>'
      + '</div>';
    const btn = document.getElementById(sid);
    if (!btn) return;
    const self = this;
    // 点一下：正在录音 → 结束打分；没在录 → 开始新一轮。
    // touchstart 上 preventDefault，避免手机再补发一次 mousedown 点了两下。
    const onTap = function(e) {
      e.preventDefault();
      if (self._holdReadActive) self._holdReadEnd(mi, qi, dayIdx);
      else self._holdReadStart(mi, qi, dayIdx, sentence);
    };
    btn.addEventListener('touchstart', onTap, { passive: false });
    btn.addEventListener('mousedown', onTap);
    btn.addEventListener('contextmenu', function(e) { e.preventDefault(); });
    // v143：同上 —— 刷新后红词还在。
    this.restoreReadMarks(mi, qi, dayIdx, stid);
  },

  // ===== 跟读：逐词标记 =====
  //
  // 句子拆成一个个词渲染。读对的词变绿打勾，读错的标红波浪线，光标（浅橙）
  // 停在他还没读到的那个词上。孩子一眼能看出读到哪、哪个词没过。
  //
  // 出词有两条路，按"能不能用"自动挑：
  //   A. 手机自带识别（iOS 走 Apple 服务，境内可用）：边说边出词，松手瞬间
  //      就有分，完全不等网络 —— 这是唯一能把等待压到 0 的办法。
  //   B. 录下来送 whisper（安卓浏览器在国内基本调不到识别服务）：松手后
  //      1.5–3.5s 出分，分数到的同时逐词标出来。
  //   两条同时开着，A 报错就把 A 关掉（_srBroken），B 照常兜底 —— 不会因为
  //   试 A 失败而白丢一次录音。
  _escHtml(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  },

  // 词典的中文释义压到最短：去掉词性标注（adv. / v. / n. …），只取第一个
  // 义项的第一小段。"v. 描述，形容；做……运动" → "描述"，两三个字扫一眼就懂。
  _shortZh(zh) {
    let s = String(zh || '').trim();
    if (!s) return '';
    s = s.replace(/^[a-zA-Z]+\.+\s*/, '');           // 词性标注
    s = s.split(/;|；/)[0];                            // 只留第一个义项
    s = s.split(/,|，|、/)[0];                         // 义项里只留第一小段
    s = s.replace(/……/g, '').replace(/[（(].*?[)）]/g, '').trim();
    return s;
  },

  // 把句子切成「显示片段」，每个可读片段带一个序号；数字按朗读时展开后的
  // 个数记在 n 上（"21" 读作 "twenty one"，占 2 个归一化词，"3D" 占 2 个），
  // 这样和 alignSpeech 的逐词结果能一一对上，不会整体错位。
  _readTokens(sentence) {
    const parts = String(sentence || '').match(/[A-Za-z0-9][A-Za-z0-9'\-]*|[^A-Za-z0-9]+/g) || [];
    const display = [];
    const words = [];
    let wi = 0;
    parts.forEach(function(p) {
      if (/^[A-Za-z0-9]/.test(p)) {
        const sub = App._tokens(p);
        display.push({ text: p, word: true, wi: wi, n: sub.length || 1 });
        for (let k = 0; k < sub.length; k++) words.push(sub[k]);
        wi++;
      } else {
        display.push({ text: p, word: false, wi: -1, n: 0 });
      }
    });
    return { display: display, words: words, wordCount: wi };
  },

  // v143：一句话里哪些位置开始有固定搭配。
  // 传进来的是"纯单词"数组（不含标点），返回 { 起始下标: {len, en, zh, surface} }。
  // 贪心最长匹配，所以 look forward to 不会被拆成 look 和 forward。
  // v192：rich=true 时启用"规则搭配"（WordHelp.phraseAtRich），阅读材料、
  // 作文、选项这些"看和查"的地方能标出更多短语；跟读判分句仍用默认
  // 的手写表，免得把逐词打勾的词盒切得太碎。
  _phraseMask(words, rich) {
    const mask = {};
    if (typeof WordHelp === 'undefined' || !words || !words.length) return mask;
    const pick = rich ? 'phraseAtRich' : 'phraseAt';
    let i = 0;
    while (i < words.length) {
      const p = WordHelp[pick](words, i);
      if (p) { mask[i] = p; i += p.len; } else { i++; }
    }
    return mask;
  },

  // v193：AI 口语练习的「本句短语」提示条取词逻辑。
  // 正文横线用贪心不重叠分割（_phraseMask）；这里额外从每个词出发再扫一次
  // （允许重叠），专补短句 —— "I like swimming." 贪心只认出 I like，
  // 补一次就多出 like swimming，一句能看到两三个短语和中文，点都不用点。
  _phraseHints(text, limit) {
    const cap = limit || 4;
    const out = [], seen = {};
    if (typeof WordHelp === 'undefined') return out;
    const toks = (String(text || '').match(/[A-Za-z][A-Za-z'\-]*/g) || [])
      .map(w => w.toLowerCase());
    if (!toks.length) return out;
    const add = p => {
      if (!p || !p.zh || seen[p.en]) return;
      seen[p.en] = 1;
      out.push({ en: p.en, zh: p.zh });
    };
    let i = 0;
    while (i < toks.length) {
      const p = WordHelp.phraseAtRich(toks, i);
      if (p) { add(p); i += p.len; } else i++;
    }
    for (let k = 0; k < toks.length && out.length < cap; k++) {
      add(WordHelp.phraseAtRich(toks, k));
    }
    // ③ 短句兜底：像 "It is Sunday." 这种一共三个词的句子，物理上凑不出
    // 两个短语。补一两个句中实词的中文（本地词典，不联网），孩子刚学翻译
    // 时本来就要一个一个查，这一步正好省掉查的动作。带「词」角标区分。
    if (out.length < Math.min(cap, 2)) {
      const used = {};
      out.forEach(h => String(h.en).split(' ').forEach(w => { used[w] = 1; }));
      for (let k = 0; k < toks.length && out.length < Math.min(cap, 2); k++) {
        const w = toks[k];
        if (used[w] || seen[w] || w.length < 3) continue;
        if (WordHelp.isStop && WordHelp.isStop(w)) continue;
        const z = WordHelp.zhOf ? WordHelp.zhOf(w) : '';
        if (!z || z.length > 8 || /[\[\]【】A-Za-z]/.test(z)) continue;
        used[w] = 1; seen[w] = 1;
        out.push({ en: w, zh: z, word: true });
      }
    }
    return out.slice(0, cap);
  },

  // v224 起停用：家长要求短语不直接把中文摆在句子下面，改回「画横线、
  // 点了才出读音和中文」。函数留着不调用（历史测试脚本还要抠它做短语表
  // 质量校验），任何一屏都不会再输出 .sp-ph-bar。
  _spPhraseBar(text, label, limit, extraText) {
    const cap = limit || 4;
    let hints = this._phraseHints(text, cap);
    if (extraText) {
      const seen = {};
      hints.forEach(h => { seen[h.en] = 1; });
      this._phraseHints(extraText, cap).forEach(h => {
        if (!seen[h.en]) { seen[h.en] = 1; hints.push(h); }
      });
      hints = hints.slice(0, cap);
    }
    if (!hints.length) return '';
    let html = '<div class="sp-ph-bar"><span class="sp-ph-label">'
      + (label || '短语') + '</span>';
    hints.forEach(h => {
      html += '<span class="sp-ph-chip' + (h.word ? ' sp-ph-word' : '')
        + '" data-en="' + this._escHtml(h.en)
        + '" onclick="App._spTapPhrase(this)">'
        + (h.word ? '<em>词</em>' : '')
        + '<b>' + this._escHtml(h.en)
        + '</b><i>' + this._escHtml(h.zh) + '</i></span>';
    });
    return html + '</div>';
  },

  _spTapPhrase(el) {
    const en = el && el.getAttribute ? el.getAttribute('data-en') : '';
    if (en) this._openWordSheet(en);
  },

  // v156：问句答句的标点必须显示出来（家长 2026-10-27：「把所有的标点给
  // 加上」）。以前这里只输出 .rd-w 词盒，词和词之间的空格、问号、句号、
  // 逗号全被吞掉，孩子看到的是一串没有标点的词。现在把非词片段（空格 +
  // 标点）按原样夹在词盒之间输出；词盒的顺序、data-n 一个不变，
  // 逐词判分 / 实时高亮 / 纠错 / 台账全部不受影响。
  _readSentenceHtml(sentence) {
    const t = this._readTokens(sentence);
    const esc = this._escHtml;
    // 先把每个"词片段"在 display 里的下标列出来，短语合并才找得到范围。
    const pos = [];
    t.display.forEach(function (d, k) { if (d.word) pos.push(k); });
    const mask = this._phraseMask(t.display.filter(d => d.word)
      .map(d => String(d.text).replace(/[^A-Za-z'\-]/g, '')));
    let html = '';
    let wi = 0;                       // 第几个词片段（不是 display 下标）
    let emitted = 0;                  // display 里已输出到的下标（不含）
    const emitNonWord = (to) => {     // 把 (emitted, to) 之间的空格/标点原样输出
      for (let k = emitted; k < to; k++) html += esc(t.display[k].text);
    };
    while (wi < pos.length) {
      const p = mask[wi];
      if (p && pos[wi + p.len - 1] !== undefined) {
        // giving up 这种：两个词（连同它们中间的空格）合成一个盒子，
        // 孩子点哪一半都是查这一整个短语。
        const from = pos[wi], to = pos[wi + p.len - 1];
        emitNonWord(from);
        let text = '', n = 0;
        for (let k = from; k <= to; k++) {
          text += t.display[k].text;
          // 只数"词"：中间的空格/标点没有读音，不能算进 data-n，
          // 否则逐词判分会整体错位（gave up 会被当成 3 个词）。
          if (t.display[k].word) n += (t.display[k].n || 1);
        }
        html += '<span class="rd-w lk-word lk-phrase" data-w="' + t.display[from].wi
             + '" data-n="' + n + '" data-phrase="' + esc(p.en) + '">' + esc(text) + '</span>';
        emitted = to + 1;
        wi += p.len;
        continue;
      }
      const d = t.display[pos[wi]];
      emitNonWord(pos[wi]);
      html += '<span class="rd-w" data-w="' + d.wi + '" data-n="' + d.n + '">' + esc(d.text) + '</span>';
      emitted = pos[wi] + 1;
      wi++;
    }
    emitNonWord(t.display.length);    // 句尾的问号/句号也要挂出来
    return html;
  },

  // v156：录音时把句子「钉」在屏幕顶部（家长 2026-10-27：按住录音的时候
  // 问句答句有时候看不见，孩子还得手动去找）。开始录音 → 加 rd-rec 吸顶
  // 并把句子滚到顶上；出分/误触 → 摘掉。两个跟读面板（口语、阅读问答）
  // 共用这一个开关。
  _setSentenceSticky(mi, qi, on) {
    const panel = document.getElementById('rd-sent-' + mi + '-' + qi);
    if (!panel) return;
    if (on) {
      panel.classList.add('rd-rec');
      try { panel.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {}
    } else {
      panel.classList.remove('rd-rec');
    }
  },

  // v211：退出口语卡片的录音模式（CSS .is-recording 会隐藏其他内容）。
  // 出分、误触、看门狗复位等所有"录音结束"的出口都要走这里。
  // v214：录音中的「结束」按钮固定吸底（CSS 见 index.html .rd-end-pin）。
  // 长句子把跟读面板撑出舞台可视区时，按钮仍钉在屏幕底部，孩子读完随时
  // 能点，不用被动等 15~20 秒看门狗自动结算。on=true 只在真正开录时给。
  // ===== v216：统一录音控制条 =============================================
  //
  // 所有录音入口（口语整句跟读、阅读理解/选择/填空跟读、错词重读、按住说
  // 中文、翻译句、写作句、复习词……）共用这一颗「读完点我结束」。它挂在
  // body 顶层、position:fixed、z-index 2000，不受任何祖先的 display:none /
  // overflow:hidden 影响，也不依赖原按钮还在不在屏幕里。
  // 点它直接调当前录音的结束函数，绕开"按钮被裁掉 / 双击被当误触"两条死路。

  // ===== v219：读哪句，哪句弹出来 =========================================
  // 家长 2026-11-21：作文一屏五六个句子，读到第三、四句一点录音，那句就
  // "哗"地不见了，只能靠背。根因是录音时舞台 overflow:hidden→auto 一切换，
  // 整个列表重排、滚动位置丢失。不再试图"滚回去"—— 把当前句做成 body 顶层
  // 的 fixed 卡片，脱离所有滚动/裁切容器，读哪句就弹哪句，长短都完整可见。
  _rsShow(text, tag) {
    var card = document.getElementById('rec-sentence');
    var el = document.getElementById('rec-sentence-text');
    var tagEl = document.getElementById('rec-sentence-tag');
    if (!card || !el) return;
    var t = String(text || '').replace(/\s+/g, ' ').trim();
    if (!t) { this._rsHide(); return; }
    if (tagEl) tagEl.textContent = tag || '🎤 现在读这一句';
    document.body.classList.add('rec-sentence-on');
    this._rsText = t;
    this._rsFit(t);
    if (!this._rsResizeBound) {
      this._rsResizeBound = true;
      var selfR = this;
      window.addEventListener('resize', function () {
        if (document.body.classList.contains('rec-sentence-on') && selfR._rsText) {
          selfR._rsFit(selfR._rsText);
        }
      });
    }
  },
  _rsHide() {
    document.body.classList.remove('rec-sentence-on');
    this._rsText = '';
  },
  // A- / A+ 手动调字号，按本机记住（老师调过一次，以后都按这个来）
  _rsFont(d) {
    var s = 1;
    try { s = parseFloat(localStorage.getItem('amy-rs-scale') || '1') || 1; } catch (e) {}
    s = Math.max(0.7, Math.min(1.4, Math.round((s + d * 0.1) * 10) / 10));
    try { localStorage.setItem('amy-rs-scale', String(s)); } catch (e) {}
    this._rsScale = s;
    if (this._rsText) this._rsFit(this._rsText);
  },
  // 字号自适应：短句用"手机屏幕放得下的最大字"，长句逐级缩到整句能完整
  // 落在一屏里。量的是真实渲染高度，比按字数估行数准（换行随屏宽变）。
  _rsFit(text) {
    var box = document.getElementById('rec-sentence-box');
    var el = document.getElementById('rec-sentence-text');
    if (!box || !el) return;
    el.textContent = text;
    if (this._rsScale == null) {
      var saved = 1;
      try { saved = parseFloat(localStorage.getItem('amy-rs-scale') || '1') || 1; } catch (e) {}
      this._rsScale = Math.max(0.7, Math.min(1.4, saved));
    }
    var fs = 1;
    try { fs = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fs')) || 1; } catch (e) {}
    var vw = Math.min(window.innerWidth || 390, 480);
    var size = Math.round(Math.max(22, Math.min(42, 30 * fs * Math.min(1.12, vw / 390) * this._rsScale)));
    var min = 14;
    el.style.fontSize = size + 'px';
    for (var i = 0; i < 48 && size > min; i++) {
      if (el.scrollHeight <= el.clientHeight + 1) break;
      size -= 1;
      el.style.fontSize = size + 'px';
    }
    // 极长的句子缩到最小仍差一点：允许在卡片内部上下滑，绝不裁掉半句
    if (el.scrollHeight > el.clientHeight + 1) {
      el.style.overflowY = 'auto';
      el.style.pointerEvents = 'auto';
    } else {
      el.style.overflowY = 'hidden';
      el.style.pointerEvents = 'none';
    }
  },
  // 没显式传目标句时，从当前录音按钮/面板就近抓一句（覆盖所有老入口）
  _rsActiveText() {
    var btn = document.querySelector('.word-read-btn.reading, .hold-target.reading');
    if (btn) return this._rsFromDom(null, { currentTarget: btn });
    var sels = ['.rd-sentence.rd-rec', '.speaking-card.is-recording .rd-sentence',
                '.sp-card.is-recording .speak-phrase'];
    for (var i = 0; i < sels.length; i++) {
      var hit = document.querySelector(sels[i]);
      if (hit) {
        var t = (hit.textContent || '').replace(/\s+/g, ' ').trim();
        if (t.length > 2) return t.slice(0, 300);
      }
    }
    return '';
  },
  // 从 status 元素 / 事件按钮向上找最近的一句英文
  _rsFromDom(statusEl, ev) {
    var roots = [];
    if (statusEl) roots.push(statusEl);
    if (ev && ev.currentTarget) roots.push(ev.currentTarget);
    var sels = '.wr-words,.sent-text,.rd-sentence,.speak-phrase,.q-text,.passage-full';
    for (var r = 0; r < roots.length; r++) {
      var node = roots[r];
      for (var up = 0; node && up < 5; up++, node = node.parentElement) {
        var hit = node.querySelector ? node.querySelector(sels) : null;
        if (hit && (hit.textContent || '').trim().length > 2) {
          return (hit.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 300);
        }
      }
    }
    return '';
  },
  _rsTag(key) {
    var m = /^(?:wr|sent|trs|cqtrs)-(\d+)-(\d+)$/.exec(String(key || ''));
    if (m) return '🎤 第 ' + (Number(m[2]) + 1) + ' 句 · 看着读';
    return '🎤 现在读这一句';
  },

  _recDockShow(stopFn, label, btnLabel, sentence, sentenceTag) {
    this._recDockStop = (typeof stopFn === 'function') ? stopFn : null;
    var lab = document.getElementById('rec-dock-label');
    var btn = document.getElementById('rec-dock-stop');
    if (lab) lab.textContent = label || '🔴 录音中';
    if (btn) btn.textContent = btnLabel || '读完点我结束';
    document.body.classList.add('rec-dock-on');
    // v219：把「当前正在读的这一句」弹到屏幕上层。列表怎么重排、滚到哪儿
    // 都不影响这张 fixed 卡片 —— 抬眼就能看着读，不用把句子背下来。
    this._rsShow(sentence || this._rsActiveText(), sentenceTag);
    clearTimeout(this._recDockTimer);
    var self = this;
    // 最后一道兜底：切页 / 崩溃 / 录音卡死，浮条都不许赖在屏幕上。
    this._recDockTimer = setTimeout(function () { self._recDockHide(); }, 130000);
  },
  _recDockHide() {
    clearTimeout(this._recDockTimer);
    this._recDockTimer = null;
    this._recDockStop = null;
    document.body.classList.remove('rec-dock-on');
    this._rsHide();                 // v219：录音一结束，弹出的句子一起收起来
  },
  _recDockTap(e) {
    if (e && e.preventDefault) e.preventDefault();
    var fn = this._recDockStop;
    this._recDockHide();            // 先收，结束函数里再收一次也无害
    if (!fn) return;
    try { fn(); } catch (err) { console.warn('rec dock stop failed', err); }
  },

  _pinReadEndBtn(btn, on) {
    if (!btn) return;
    if (on) {
      btn.classList.add('rd-end-pin');
      document.body.classList.add('rd-end-on');
    } else {
      btn.classList.remove('rd-end-pin');
      document.body.classList.remove('rd-end-on');
      this._recDockHide();
    }
  },

  // v214：兜底清理 —— 任何录音结束的出口都不许把吸底按钮留在屏幕上。
  _unpinAllReadBtns() {
    var pins = document.querySelectorAll('.rd-end-pin');
    for (var i = 0; i < pins.length; i++) pins[i].classList.remove('rd-end-pin');
    document.body.classList.remove('rd-end-on');
    this._recDockHide();
  },

  _exitRecordingMode(mi) {
    const card = document.getElementById('sp-card-' + mi);
    if (card) card.classList.remove('is-recording');
    this._unpinAllReadBtns();
    this._recDockHide();
  },

  _clearReadMarks(mi, qi) {
    const panel = document.getElementById('rd-sent-' + mi + '-' + qi);
    if (!panel) return;
    panel.querySelectorAll('.rd-w').forEach(function(el) {
      el.classList.remove('rd-ok', 'rd-bad', 'rd-cur');
    });
  },

  // ===== v143：逐句判分台账 ===============================================
  //
  // 家长 2026-10-19：「有读错的单词，多刷新几次，错的单词就会被冲掉，显示读成
  // 了 100 分。但其实孩子什么都没做，只是偷了个懒。」
  //
  // 根子：红词只活在 DOM 上。刷新一下页面，句子重新渲染成干干净净的一行，
  // 孩子/家长看到的就像"没读错过"，再读一遍随手过了就变成满分。
  //
  // 台账 = 这一句**至今为止**的判分结果，记在本机（跟着学生 + 周次 + 天 +
  // 模块 + 题号），规则只有一条：**错词只增不减**。
  //   · 新一遍读错了 → 并进旧错词里；分数取两遍里低的那个（成绩不会因为
  //     刷新而变好）；
  //   · 新一遍真的全读对了 → 清空。这是唯一的清零方式，靠"读对"，不靠刷新。
  _READ_LEDGER_KEY: 'amy_read_ledger_v1',

  _readLedgerAll() {
    try { return JSON.parse(localStorage.getItem(this._READ_LEDGER_KEY) || '{}') || {}; }
    catch (e) { return {}; }
  },

  // v243：这里原来也叫 _readKey(mi, qi, dayIdx)，与上面 v241 新增的
  // _readKey(dayIdx, mi, qi) 同名 —— 对象字面量里后写的会覆盖先写的，
  // 于是 _saveReadPass/_readPassed 全被悄悄改成用「台账」的键格式，
  // _loadReadPasses 的 /_d(\d+)_m(\d+)_q(\d+)$/ 一条都匹配不上，刷新就丢。
  // 台账专用键改名，两个键从此彻底分开。
  _ledgerKey(mi, qi, dayIdx) {
    let wk = '';
    try { wk = (typeof Api !== 'undefined' && Api._weekTag) ? Api._weekTag() : ''; } catch (e) {}
    return this._myStudentId() + wk + '|d' + dayIdx + '|' + mi + '|' + qi;
  },

  readLedgerGet(mi, qi, dayIdx) {
    const all = this._readLedgerAll();
    return all[this._ledgerKey(mi, qi, dayIdx)] || null;
  },

  readLedgerSave(mi, qi, dayIdx, rec) {
    try {
      const all = this._readLedgerAll();
      const key = this._ledgerKey(mi, qi, dayIdx);
      const prev = all[key] || null;
      let out;
      if (rec && rec.pass) {
        out = { pass: true, score: Number(rec.score) || 0, bad: [], at: Date.now() };
      } else {
        const bad = [];
        ((prev && prev.bad) || []).concat((rec && rec.bad) || []).forEach(function (w) {
          if (w && bad.indexOf(w) < 0) bad.push(w);
        });
        const prevScore = (prev && typeof prev.score === 'number') ? prev.score : null;
        const nowScore = (rec && typeof rec.score === 'number') ? rec.score : null;
        let score = nowScore;
        if (prevScore !== null && nowScore !== null) score = Math.min(prevScore, nowScore);
        else if (prevScore !== null) score = prevScore;
        out = { pass: false, score: score, bad: bad, at: Date.now() };
      }
      all[key] = out;
      // 只留最近 300 条，别把 localStorage 撑爆
      const keys = Object.keys(all);
      if (keys.length > 300) {
        keys.sort(function (a, b) { return (all[a].at || 0) - (all[b].at || 0); });
        keys.slice(0, keys.length - 300).forEach(function (k) { delete all[k]; });
      }
      localStorage.setItem(this._READ_LEDGER_KEY, JSON.stringify(all));
    } catch (e) {}
  },

  // 把台账里的红词重新画回句子上，并在状态区说明"上次错在哪"。
  // 刷新之后孩子看到的仍然是那几个红词，不会以为自己做完了。
  restoreReadMarks(mi, qi, dayIdx, statusElId) {
    const rec = this.readLedgerGet(mi, qi, dayIdx);
    if (!rec || rec.pass) return;
    const panel = document.getElementById('rd-sent-' + mi + '-' + qi);
    if (!panel) return;
    const bad = rec.bad || [];
    if (bad.length) {
      const lower = bad.map(function (w) { return String(w).toLowerCase(); });
      panel.querySelectorAll('.rd-w').forEach(function (el) {
        const w = String(el.textContent || '').toLowerCase().replace(/[^a-z'\-]/g, '');
        if (!w) return;
        // 短语盒子按整块比，单词按词比
        if (lower.indexOf(w) >= 0) el.classList.add('rd-bad');
        else if (w.split(/\s+/).some(function (x) { return lower.indexOf(x) >= 0; })) el.classList.add('rd-bad');
      });
    }
    const statusEl = statusElId ? document.getElementById(statusElId) : null;
    if (statusEl) {
      const scoreTxt = (typeof rec.score === 'number') ? (' ' + rec.score + ' 分') : '';
      statusEl.innerHTML = '<span style="color:var(--danger);font-weight:600">还没读对' + scoreTxt + '</span>'
        + (bad.length
          ? '<div class="fs-12 text-sub">上次读错的词：' + bad.slice(0, 6).map(function (w) {
              return '<b>' + this._escHtml(w) + '</b>';
            }, this).join('、') + '（刷新不会把它们清掉，读对了才会消失）</div>'
          : '<div class="fs-12 text-sub">这一句还没读对，再读一遍。</div>');
    }
  },

  // ===== 实时逐词高亮：只回答一个问题 ——「他现在读到第几个词」===========
  //
  // 这里和出分是两条完全不同的路，分开看：
  //   实时（正在读） —— 用的就是下面这条"单调前缀推进"。识别出一个新词就把
  //                    位置往前推一格，永不回退，不解释后半句。
  //   出分（读完了） —— 才走 _markReadProgress 里那套全局对齐，逐词判对错。
  //
  // 为什么实时不能沿用全局对齐：Levenshtein 算的是"对整句话的最优解释"。孩子
  // 才读到一半，它已经把后半句一起拉进来匹配了，最优解常常是"把中间几个词判成
  // 漏读"——落到界面上就是光标卡住不动、或者来回跳，看上去就是高亮慢了半拍、
  // 不跟嘴。前缀推进只做加法，识别到哪就推到哪，天然跟手，而且复杂度从 O(n·m)
  // 掉到 O(m·窗口)，interim 结果一秒来十次也扛得住。
  //
  // 识别本身有噪声（cat 被听成 cut、多吐一个词），这一层刻意"听不出来就不动"：
  // 没匹配上的当噪声跳过，光标停在那儿等孩子重读，而不是乱标红冤枉人。
  _liveRaf: null,
  _livePending: null,

  // interim 结果可能一帧来好几次，合并到每帧最多画一次，省掉多余的重排
  _liveFlush(mi, qi, sentence, spoken) {
    this._livePending = { mi: mi, qi: qi, sentence: sentence, spoken: spoken };
    if (this._liveRaf) return;
    const self = this;
    const raf = window.requestAnimationFrame || function(cb) { return setTimeout(cb, 16); };
    this._liveRaf = raf(function() {
      self._liveRaf = null;
      const p = self._livePending;
      self._livePending = null;
      if (p) self._liveAdvance(p.mi, p.qi, p.sentence, p.spoken);
    });
  },

  // 纯计算，不碰 DOM：目标词序列 T 对上已说词序列 S，回答两件事 ——
  // 哪些目标词确实读到了（hit），以及嘴巴推进到了第几个词（cursor）。
  // 规则只有一条：cursor 只能前进。识别出一个新词就往前走一格，找不着就当
  // 噪声跳过。绝不回退、绝不重排，所以光标不会来回跳。
  _advanceCursor(T, S, WINDOW) {
    const hit = new Array(T.length).fill(false);
    let cursor = 0;
    for (let si = 0; si < S.length; si++) {
      const w = S[si];
      const end = Math.min(T.length, cursor + WINDOW);
      let idx = -1;
      for (let k = cursor; k < end; k++) {
        if (T[k] === w) { idx = k; break; }
      }
      if (idx < 0) continue;                   // 识别噪声，跳过，光标不动
      hit[idx] = true;
      cursor = idx + 1;                        // 单调前进，绝不回退
    }
    return { hit: hit, cursor: cursor };
  },

  _liveAdvance(mi, qi, sentence, spoken) {
    const panel = document.getElementById('rd-sent-' + mi + '-' + qi);
    if (!panel) return;
    const spans = panel.querySelectorAll('.rd-w');
    if (!spans.length) return;

    const T = this._tokens(sentence);
    const S = this._tokens(spoken || '');
    if (!T.length) return;

    const WINDOW = 3;                          // 往后看几个词，容忍多说/漏说
    const r = this._advanceCursor(T, S, WINDOW);
    const hit = r.hit;
    const cursor = r.cursor;
    let k = 0;
    let curSet = false;
    spans.forEach(function(sp) {
      const n = parseInt(sp.getAttribute('data-n') || '1', 10) || 1;
      const k0 = k;
      k += n;
      if (k0 >= T.length) { sp.classList.remove('rd-ok', 'rd-cur'); return; }
      const seg = hit.slice(k0, Math.min(k, T.length));
      const done = seg.length > 0 && seg.every(Boolean);
      sp.classList.toggle('rd-ok', done);
      // 光标 = 第一个还没读对的词。但如果它已经被嘴甩下两个词以上，那多半是
      // 这一处识别听岔了（孩子其实读对了），光标继续跟着嘴走，不为一个噪声卡住。
      const stale = (k0 + n) <= (cursor - 2);
      if (!done && !stale && !curSet) { sp.classList.add('rd-cur'); curSet = true; }
      else sp.classList.remove('rd-cur');
    });

    // 长句子会折行，光标跑出视野孩子就看不见自己读到哪了 —— 轻轻带回视野。
    const cur = panel.querySelector('.rd-cur');
    if (cur && cur.scrollIntoView) {
      try { cur.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) {}
    }
  },

  // 出分口径的**唯一入口**（v98）：句子 + 识别文本 → 分数 / 红词 / 过没过。
  //
  // 以前这个判断散在 _spShowResult 和 _showHoldReadResult 里，各自读一遍
  // _markReadProgress 的 spans 结果；而 spans 是"显示格子"，万一某个格子对不上
  // 目标词的个数，红词就会漏算或多算。这里直接从对齐结果里取，永远和分数同源。
  _readVerdict(sentence, spoken) {
    const a = this.alignSpeech(sentence, spoken || '');
    const badWords = a.items
      .filter(function (x) { return x.target && x.status !== 'ok'; })
      .map(function (x) { return { expected: x.target, heard: x.spoken || null }; });
    return {
      align: a,
      score: a.score,
      badWords: badWords,
      passed: a.score >= 60 && badWords.length === 0,
    };
  },

  // 两个候选转写谁更"像这句"：先看有没有过，再看分数，最后看红词多少。
  _verdictRank(v) {
    return (v.passed ? 1000 : 0) + v.score - v.badWords.length * 3;
  },

  // 两路识别结果比一遍，取更像目标句的那个（v98）。
  //
  // 为什么必须比：A 路是手机自带的语音识别 —— 快（不用出网，孩子松手就有分），
  // 但它本质是个语言模型，孩子读得稍微含糊，它会把整句"润色"成另一句通顺的话。
  // 孩子明明读对了，逐词一比却红成一片，还得进纠错重读一遍。B 路（云端阿里云 /
  // whisper）是照声音转写，宽容得多。
  //
  // 所以：A 路先判一次，**过了就立刻出分，一秒都不多等**（绝大多数情况走这里）；
  // 没过才等 B 路复核，谁更接近目标句就用谁的结果。代价只有一个 —— 判不过的那
  // 次多等一两秒，可它本来就要重读，比冤枉人强得多。
  async _bestTranscript(sentence, liveText, blob, samples) {
    let best = null;
    if (liveText && !Api.isFillerTranscript(liveText)) {
      const t = String(liveText).toLowerCase();
      best = { spoken: t, source: 'live', verdict: this._readVerdict(sentence, t) };
      if (best.verdict.passed) return best;
    }
    if (!blob) return best;
    const forAsr = (samples && Recorder.padForAsr(samples)) || blob;
    try {
      // hint 把目标句喂给识别端当偏置（v98）：题库是固定的，孩子要读的就是这
      // 一句 —— 把句子给它，同音词（there/their、`see/sea`）和吞音都会少一大截。
      const out = await Api.transcribe(forAsr, null, { fast: true, hint: sentence, budgeted: true });
      if (out && out.text && !Api.isFillerTranscript(out.text)) {
        const t = out.text.toLowerCase();
        const v = this._readVerdict(sentence, t);
        if (!best || this._verdictRank(v) > this._verdictRank(best.verdict)) {
          best = { spoken: t, source: 'whisper', verdict: v };
        }
      }
      // v124：一路到这儿还是空的（live 没有 + 云端空手）—— 孩子那一遍就是白读了。
      // 家长 2026-10-15 晚高峰的原话："明明按住说话是清楚的，系统就判我没听清"。
      // 换用不带 hint 的默认模式再试一次（hint 太强的偏置在高峰期偶发把结果
      // 压成空），拿到就是用，拿不到才认"没听清"。
      //
      // v131：这一手仍然保留（它是真正救回"被冤枉"的那一道），但**必须**
      // 受统一预算约束 —— 原来它和 Api.transcribe 内部的重试叠加，最坏会打
      // 到 20 次云端调用 / 等 72 秒。现在 asrCanRetry() 说了算：
      // 趟数到顶或时间超预算，就认这一遍没听清，让孩子重读（而不是干等）。
      if (!best && Api.asrCanRetry()) {
        const retry = await Api.transcribe(forAsr, null, { fast: true, budgeted: true });
        if (retry && retry.text && !Api.isFillerTranscript(retry.text)) {
          const t2 = retry.text.toLowerCase();
          best = { spoken: t2, source: 'whisper', verdict: this._readVerdict(sentence, t2) };
        }
      }
    } catch (e) { console.warn('verify transcribe failed:', e); }
    return best;
  },

  // 按逐词对齐结果给句子上色。live=true 直接交给前缀推进那条快路；live=false
  // 才做全局对齐，逐词判 ok / wrong / missing，红色只在这时候出现才作数。
  // preAlign 是已经算好的对齐结果，出分路径会传进来，省掉一次重复计算。
  _markReadProgress(mi, qi, sentence, spoken, live, preAlign) {
    if (live) { this._liveAdvance(mi, qi, sentence, spoken); return null; }
    const panel = document.getElementById('rd-sent-' + mi + '-' + qi);
    if (!panel) return null;
    const spans = panel.querySelectorAll('.rd-w');
    const a = preAlign || this.alignSpeech(sentence, spoken || '');
    const targets = a.items.filter(function(x) { return x.target; });
    const badWords = [];
    let k = 0;
    let curSet = false;

    spans.forEach(function(sp) {
      const n = parseInt(sp.getAttribute('data-n') || '1', 10) || 1;
      let bad = 0, seen = 0;
      const localBad = [];
      for (let i = 0; i < n; i++) {
        const it = targets[k++];
        if (!it) break;
        seen++;
        if (it.status === 'ok') continue;
        bad++;
        localBad.push({ expected: it.target, heard: it.spoken || null });
      }
      sp.classList.remove('rd-ok', 'rd-bad', 'rd-cur');
      if (!seen) {
        if (!curSet) { sp.classList.add('rd-cur'); curSet = true; }
        return;
      }
      if (bad) {
        sp.classList.add('rd-bad');
        localBad.forEach(function(x) { badWords.push(x); });
      } else {
        sp.classList.add('rd-ok');
      }
    });
    return { align: a, badWords: badWords };
  },

  // ---- 错词原处重读：句子里红色波浪线的词，要单独读对了才能进下一题 ----
  // 一轮朗读出分后逐个过没读对的词：卡片上亮出当前词 → 孩子点「读这个
  // 单词」→ 再点一下停止 → whisper 只核对这一个词。读对了，原句里那个词
  // 当场从红色波浪线变绿打勾；全部变绿这句话才算通过。阅读选择题和口语
  // 练习两个面板共用这一套。
  _wordRepair: null,

  _startWordRepair(mi, qi, sentence, statusElId, onAllFixed, hearSentence) {
    if (this._wordRepair) return;
    const panel = document.getElementById('rd-sent-' + mi + '-' + qi);
    if (!panel) return;
    this._wordRepair = {
      mi: mi, qi: qi, sentence: sentence,
      statusElId: statusElId, onAllFixed: onAllFixed,
      hearSentence: hearSentence || null,
      rec: false, startedAt: 0, capTimer: null, word: '',
    };
    this._wordRepairNext();
  },

  // 找下一个红波浪线的词亮出来；没有了就走各自的"通过"回调。
  _wordRepairNext() {
    const R = this._wordRepair;
    if (!R) return;
    const panel = document.getElementById('rd-sent-' + R.mi + '-' + R.qi);
    const statusEl = document.getElementById(R.statusElId);
    if (!panel) { this._wordRepair = null; return; }
    panel.querySelectorAll('.rd-cur').forEach(function(el) { el.classList.remove('rd-cur'); });
    const bads = panel.querySelectorAll('.rd-bad');
    if (!bads.length) {
      const done = R.onAllFixed;
      this._wordRepair = null;
      if (done) done();
      return;
    }
    const cur = bads[0];
    cur.classList.add('rd-cur');
    // v143：短语盒子（giving up）要连着读，别把空格也删掉变成 "givingup"。
    const word = (cur.getAttribute && cur.getAttribute('data-phrase')
      ? cur.getAttribute('data-phrase')
      : (cur.textContent || ''))
      .replace(/[^A-Za-z'\- ]/g, '').replace(/\s+/g, ' ').trim();
    R.word = word;
    // 每个词单独一道门禁：换词就重新要求先听一遍（id 里带上词本身）
    const wgid = this._gid('wrep', R.mi, R.qi, word);
    this._gateReset(wgid);   // v184：纠错卡重渲染 = 重新先听这个词（详见 _gateReset 注释）
    if (statusEl) {
      statusEl.innerHTML =
        '<div class="rd-repair-card">'
        + '<div class="rd-repair-word">' + this._escHtml(word)
        + '<span class="rd-repair-zh" id="wrep-zh"></span></div>'
        + '<div class="fs-12 text-sub">先把这个词听一遍，再点下面读它；读对了才能进下一题（也可以重读整句）</div>'
        + '<div class="gate-bar">' + this._gateListenHtml(wgid, word, '🔊 先听这个词') + '</div>'
        + '<div style="display:flex;gap:8px;justify-content:center;margin-top:8px;flex-wrap:wrap">'
        + '<button class="speak-btn" style="background:var(--primary)" onclick="App._wordRepairHearSentence()">🔊 听整句</button>'
        + '<button class="speak-btn gate-locked" data-gate="' + wgid + '" id="wrep-btn" style="background:var(--danger);font-size:max(calc(18px*var(--fs)),var(--fs-min));padding:16px 28px;border-radius:22px;user-select:none;-webkit-user-select:none;touch-action:none">🎤 点我读这个单词</button>'
        + '</div>'
        + '<div id="wrep-hint" class="fs-12 text-sub" style="margin-top:8px;min-height:18px"></div>'
        + '</div>';
      const self = this;
      // 词旁边带上最常见的中文意思——只留最短的那一个，两三个字，
      // 方便孩子扫一眼就知道这个词是什么，不用读一长串释义。
      // v143：短语（giving up）先问本地表 —— 词典接口不收带空格的词。
      const phInfo = (typeof WordHelp !== 'undefined') ? WordHelp.phraseInfo(word) : null;
      if (phInfo) {
        const zhEl = document.getElementById('wrep-zh');
        if (zhEl) zhEl.textContent = phInfo.zh;
      } else {
        Api.dict(word).then(function(info) {
          if (R !== self._wordRepair || R.word !== word) return;   // 已经换词了
          const zhEl = document.getElementById('wrep-zh');
          if (!zhEl) return;
          const zh = self._shortZh(info && info.zh);
          if (zh) zhEl.textContent = zh;
        });
      }
      const rbtn = document.getElementById('wrep-btn');
      if (rbtn) {
        const onRtap = function(e) {
          e.preventDefault();
          self._wordRepairTap();
        };
        rbtn.addEventListener('touchstart', onRtap, { passive: false });
        rbtn.addEventListener('mousedown', onRtap);
        rbtn.addEventListener('contextmenu', function(e) { e.preventDefault(); });
      }
    }
  },

  _wordRepairHear() {
    const R = this._wordRepair;
    if (R && R.word) this.speak(R.word);
  },

  _wordRepairHearSentence() {
    const R = this._wordRepair;
    if (R && typeof R.hearSentence === 'function') R.hearSentence();
  },

  _wordRepairTap() {
    const R = this._wordRepair;
    if (!R) return;
    const wgid = this._gid('wrep', R.mi, R.qi, R.word);
    if (!this._gateOpen(wgid)) { this._gateNudge(wgid); return; }   // 先听再读
    if (R.rec) this._wordRepairStop();
    else this._wordRepairRec();
  },

  _wordRepairRec() {
    const R = this._wordRepair;
    if (!R || R.rec) return;
    R.rec = true;
    R.startedAt = Date.now();
    Recorder.warmUp(); Api.warmup();
    this._startClipCapture();
    const btn = document.getElementById('wrep-btn');
    const hint = document.getElementById('wrep-hint');
    if (btn) btn.innerHTML = '🔴 录音中 · 读完点我结束';
    this._pinReadEndBtn(btn, true);
    this._recDockShow(() => this._wordRepairStop(), null, null, R.word);
    if (hint) hint.textContent = '';
    clearTimeout(R.capTimer);
    R.capTimer = setTimeout(() => this._wordRepairStop(), 6000);
  },

  _wordRepairStop() {
    this._recDockHide();
    const R = this._wordRepair;
    if (!R || !R.rec) return;
    R.rec = false;
    clearTimeout(R.capTimer);
    // v214：错词重读结束，同步撤掉吸底按钮。
    this._unpinAllReadBtns();
    // v208：误触保护从 250ms 提到 MIN_READ_MS，双击不再能换到分数。
    if (Date.now() - R.startedAt < this.MIN_READ_MS) {
      this._holdAttemptBad = true;
      this._finishClipCapture();
      const btn = document.getElementById('wrep-btn');
      if (btn) btn.innerHTML = '🎤 点我读这个单词';
      return;
    }
    const btn = document.getElementById('wrep-btn');
    const hint = document.getElementById('wrep-hint');
    if (btn) { btn.innerHTML = '⏳ 核对中…'; btn.disabled = true; }
    if (hint) hint.textContent = '正在听你读「' + (R.word || '') + '」';
    const self = this;
    // v179：单读一个词也会卡在「核对中…」—— 这条路径以前同样没有看门狗，
    // 识别不回来按钮就一直灰着。9 秒到点按"有没有出声"结算，绝不锁死。
    let done = false;
    const settleRepair = function (text) {
      if (done) return;
      done = true;
      clearTimeout(wd);
      self._wordRepairJudge(text, !text && self._lastClipVoiceOk());
    };
    const wd = setTimeout(function () {
      if (done) return;
      console.warn('Word repair watchdog (9s) fired — settle without transcript');
      settleRepair(null);
    }, 9000);
    this._finishClipCapture().then(async function(blob) {
      let text = null;
      if (blob) {
        const forAsr = (self._spClipSamples && Recorder.padForAsr(self._spClipSamples)) || blob;
        try {
          // v131：清预算 + 性能样本（错词修复）。带 hint 走偏置，识别更准。
          Api.asrResetBudget();
          Api.perfBegin('word-repair');
          const out = await Api.transcribe(forAsr, null, {
            fast: true, hint: (R.word || ''), budgeted: true,
          });
          if (out && out.text && !Api.isFillerTranscript(out.text)) text = out.text.toLowerCase();
        } catch (e) { console.warn('word repair transcribe failed', e); }
        Api.perfEnd({ kind: text ? 'pass' : 'fail' });
      }
      // v139：把"本地有没有出声"一起交给判定 —— 识别端没回话时靠它放行。
      settleRepair(text);
    }).catch(function (e) {
      console.warn('word repair capture failed:', e);
      settleRepair(null);
    });
  },

  _wordRepairJudge(text, voiceOk) {
    const R = this._wordRepair;
    if (!R) return;
    const btn = document.getElementById('wrep-btn');
    const hint = document.getElementById('wrep-hint');
    if (btn) { btn.disabled = false; btn.innerHTML = '🎤 点我读这个单词'; }
    // v96：单词语音本来就是识别最不稳的场景（一个孤立的词没有任何上下文），
    // 原来这里用逐字比对，识别把 subject 写成 subjects、把 library 写成
    // libary 就判"读错"，孩子得一遍遍重读、每遍还要等一次识别 —— 家长反馈
    // 的"读得好好的却判错、还特别慢"有一大半是这一处。
    // 现在两把尺子任意一把过就算过：句子对齐里这个位置是 ok，或者这段识别
    // 结果里任何一处跟目标词同音形（_soundAlike，孤立词的宽口径）。
    const a = this.alignSpeech(R.word || '', text || '');
    const aligned = !!(a && a.items && a.items.some(function(x) { return x.target && x.status === 'ok'; }));
    const ok = !!voiceOk || aligned || this._heardAny(R.word, text) || this._soundAlike(R.word || '', text);
    // v191：这个词连续 3 次连声音都核对不上 → 当作读对放行（v179 规则）。
    // 一个孤立的词识别本来就最不稳，识别链路又不通的机器上不兜底就是死循环。
    const wStall = 'wrep-' + R.mi + '-' + R.qi + '-' + (R.word || '');
    if (!ok && this._stallBump(wStall) >= this.STALL_PASS_TRIES) {
      this._stallClear(wStall);
      const panel2 = document.getElementById('rd-sent-' + R.mi + '-' + R.qi);
      if (panel2) {
        const sp2 = panel2.querySelector('.rd-bad.rd-cur');
        if (sp2) { sp2.classList.remove('rd-bad', 'rd-cur'); sp2.classList.add('rd-ok'); }
      }
      if (hint) hint.innerHTML = '<span style="color:var(--success)">✅ 「' + (R.word || '') + '」先算读对，录音已经交给老师听</span>';
      const self2 = this;
      setTimeout(function() { self2._wordRepairNext(); }, 900);
      return;
    }
    if (ok) {
      this._stallClear(wStall);
      // 在原单词的位置上：红波浪线当场变绿打勾。
      const panel = document.getElementById('rd-sent-' + R.mi + '-' + R.qi);
      if (panel) {
        const sp = panel.querySelector('.rd-bad.rd-cur');
        if (sp) { sp.classList.remove('rd-bad', 'rd-cur'); sp.classList.add('rd-ok'); }
      }
      this._playCorrectSound();
      if (hint) hint.innerHTML = '<span style="color:var(--success)">✅ 「' + R.word + '」读对了！</span>';
      const self = this;
      setTimeout(function() { self._wordRepairNext(); }, 900);
    } else {
      this._playWrongSound();
      if (hint) hint.innerHTML = '<span style="color:var(--danger)">'
        + (text ? '听到的是「' + text + '」，听一遍再读' : '这次没录到声音，点一下听读音再按住读')
        + '</span>';
    }
  },

  // 手机自带识别。iOS Safari 用 Apple 的服务，境内可用；安卓浏览器大多调
  // 不到 Google 的服务，一启动就报错，这时把整条路关掉（_srBroken），后面
  // 的题不再重复试 —— 否则每道题都要白等一次失败。
  _liveRec: null,
  _srBroken: false,

  _srCtor() {
    if (this._srBroken) return null;
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  },

  _liveStart(mi, qi, sentence) {
    const Ctor = this._srCtor();
    if (!Ctor || this._liveRec) return;
    const self = this;
    let rec;
    try { rec = new Ctor(); } catch (e) { this._srBroken = true; return; }

    rec.lang = 'en-US';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    const live = { rec: rec, final: '', interim: '', stopped: false, errored: false, _hintAt: 0 };
    this._liveRec = live;

    rec.onresult = function(ev) {
      let fin = '', inter = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) fin += r[0].transcript + ' ';
        else inter += r[0].transcript + ' ';
      }
      if (fin) live.final += fin;
      live.interim = inter;
      const spoken = (live.final + ' ' + live.interim).trim();
      if (!spoken) return;
      // 高亮先走 —— 这是孩子盯着看的东西，一帧都不能等。
      self._liveFlush(mi, qi, sentence, spoken);
      // "听到：…" 是旁白，节流到 200ms 一次。每个 interim 都写一遍
      // textContent 会白触发一次重排，把光标那点响应拖慢。
      const now = Date.now();
      if (!live._hintAt || now - live._hintAt > 200) {
        live._hintAt = now;
        const hint = document.getElementById('rd-live-' + mi + '-' + qi);
        if (hint) hint.textContent = '🔵 听到：' + spoken;
      }
    };

    rec.onerror = function(ev) {
      live.errored = true;
      self._srBroken = true;   // 这台设备走不通，整场不再试
      console.warn('live speech recognition unavailable:', ev && ev.error);
      const hint = document.getElementById('rd-live-' + mi + '-' + qi);
      if (hint) hint.textContent = '';
    };

    rec.onend = function() {
      // iOS 上 continuous 会被忽略，孩子一停顿它自己就结束了。
      // 只要还在读（作业跟读按住式 _holdReadActive、口语跟读点击式
      // _spReadActive 都算）、也没报错，就接着开一段继续听。
      if ((self._holdReadActive || self._spReadActive) && !live.stopped && !live.errored) {
        try { rec.start(); } catch (e) { /* 下一段开不起来就算了，B 路兜底 */ }
      }
    };

    try { rec.start(); }
    catch (e) { this._srBroken = true; this._liveRec = null; }
  },

  // 松手时收尾：等最后一段 final 结果吐出来（最迟 450ms），拿不到就返回 null。
  _liveStop() {
    const live = this._liveRec;
    this._liveRec = null;
    if (!live) return Promise.resolve(null);
    live.stopped = true;
    return new Promise(function(resolve) {
      let settled = false;
      const done = function() {
        if (settled) return;
        settled = true;
        const txt = (live.final + ' ' + live.interim).trim();
        resolve(txt || null);
      };
      try { live.rec.onend = done; live.rec.stop(); }
      catch (e) { done(); return; }
      setTimeout(done, 450);
    });
  },

  _holdReadStart(mi, qi, dayIdx, sentence) {
    // v208：同上，每一遍独立判定。
    this._holdAttemptBad = !!(this._dupGestureAt && Date.now() - this._dupGestureAt < 600);
    if (this._holdReadActive) return;
    // 门禁双保险：这一句必须先听过示范
    const gid = this._gid('hrg', mi, qi);
    if (!this._gateOpen(gid)) { this._gateNudge(gid); return; }
    // 正在单独纠错某个词时不让整句录音插进来（两路录音会打架）。
    if (this._wordRepair && this._wordRepair.rec) return;
    // 主动放弃纠错模式，重新整句朗读。
    if (this._wordRepair) { clearTimeout(this._wordRepair.capTimer); this._wordRepair = null; }
    this._holdReadActive = { mi: mi, qi: qi, dayIdx: dayIdx, sentence: sentence, startedAt: Date.now() };
    // v172：系统刚播的示范句如果还在响，先掐掉再开麦 —— 否则示范会录进去，
    // 孩子自己读的那一遍被盖住，分数就乱了。
    this._stopCurrentAudio();
    this._showSpeakingIndicator(false);
    Recorder.warmUp(); Api.warmup();
    this._startClipCapture();

    // 新一轮朗读：清掉上一轮的绿/红，把光标放回句首。
    this._clearReadMarks(mi, qi);
    const panel = document.getElementById('rd-sent-' + mi + '-' + qi);
    if (panel) { const first = panel.querySelector('.rd-w'); if (first) first.classList.add('rd-cur'); }
    const hint = document.getElementById('rd-live-' + mi + '-' + qi);
    if (hint) hint.textContent = '';

    this._liveStart(mi, qi, sentence);

    // v156：同口语 —— 录音时句子吸顶，问句答句一直在眼前。
    this._setSentenceSticky(mi, qi, true);

    // Tap-to-stop 的兜底：最多录 15 秒自动收一次（问句 + 回答比单句长），
    // 防止孩子忘了点停止、麦克风一直开着。
    this._holdReadTimer = setTimeout(() => this._holdReadEnd(mi, qi, dayIdx), 15000);
    this._setHoldReadUI(mi, qi, 'recording', null, false);
    this._recDockShow(() => this._holdReadEnd(mi, qi, dayIdx), null, null, sentence);
  },

  _holdReadEnd(mi, qi, dayIdx) {
    this._recDockHide();
    const ctx = this._holdReadActive;
    clearTimeout(this._holdReadTimer);
    if (!ctx || ctx._ended) return;
    ctx._ended = true;
    // Mis-tap guard: v208 从 250ms 提到 MIN_READ_MS。华为 nova 14 的头条
    // 浏览器双击间隔常在 300~500ms，旧的 250ms 挡不住，半截录音被判过。
    if (Date.now() - ctx.startedAt < this.MIN_READ_MS) {
      this._holdAttemptBad = true;
      this._spClipMeta = { bad: true };
      this._holdReadActive = null;
      this._liveStop();
      this._clearReadMarks(mi, qi);
      this._setSentenceSticky(mi, qi, false);
      this._setHoldReadUI(mi, qi, 'mistap', null, false);
      return;
    }
    this._holdReadActive = null;
    this._setHoldReadUI(mi, qi, 'scoring', null, false);

    const self = this;
    // v131：同样清预算 + 开性能样本（这条是「按住读整句」那条路）
    Api.asrResetBudget();
    Api.perfBegin('hold-sentence');
    const liveP = this._liveStop();
    const clipP = this._finishClipCapture();

    // v153：跟读出分总看门狗（和口语那条路同一个道理，华为 nova 14 实测
    // 会永远停在「正在出分…」）。到点强制结算，晚到的结果不二刷。
    // v179：25 秒 → 9 秒；settle 里的结算代码出错也不再把界面锁死。
    let settled = false;
    let watchdog = null;
    const settle = function (spoken, source, verdict, voiceOk) {
      if (settled) return;
      settled = true;
      clearTimeout(watchdog);
      try {
        self._showHoldReadResult(mi, qi, dayIdx, ctx.sentence, spoken, source, verdict,
                                 voiceOk && !self._holdAttemptBad);
      } catch (e) {
        console.warn('Hold-read settle failed:', e);
        try { self._setHoldReadUI(mi, qi, 'noaudio', null, false); } catch (e2) {}
      }
    };
    watchdog = setTimeout(function () {
      if (settled) return;
      console.warn('Hold-read scoring watchdog (9s) fired — force settle');
      settle(null, null, null, true);
    }, 9000);

    Promise.all([liveP, clipP]).then(async function(res) {
      // 两路择优（v98）：A 路判过就立即出分，判不过才等 B 路复核。
      const best = await self._bestTranscript(ctx.sentence, res[0], res[1], self._spClipSamples);
      // v143：兜底放行按"这句有多少词"设时长门槛（见 _minVoiceSec）。
      const hMin = self._minVoiceSec(ctx.sentence);
      settle(best ? best.spoken : null,
        best ? best.source : null,
        best ? best.verdict : null,
        !best && self._lastClipVoiceOk(hMin));
      Api.perfEnd({ kind: (!best && !self._lastClipVoiceOk(hMin)) ? 'fail'
        : (!best ? 'voice' : (best.verdict && best.verdict.passed ? 'pass' : 'low')) });
    }).catch(function(e) {
      console.warn('Hold-read capture failed:', e);
      settle(null, null, null, self._lastClipVoiceOk(self._minVoiceSec(ctx.sentence)));
      Api.perfEnd({ kind: 'fail' });
    });
  },

  // status is one of: 'recording' | 'scoring' | 'mistap' | 'passed' | 'failed' | 'noaudio'
  _setHoldReadUI(mi, qi, status, score, passed, extra) {
    const btn = document.getElementById('hr-' + mi + '-' + qi);
    const statusEl = document.getElementById('qr-status-' + mi + '-' + qi);
    if (!btn) return;
    // v179：同 _spReadUI —— 给看门狗留时间戳。
    this._markScoring(btn, status === 'scoring');
    // v214：阅读理解 / 选择题 / 填空的跟读同样吸底。
    this._pinReadEndBtn(btn, status === 'recording');
    if (status === 'recording') {
      btn.style.background = 'var(--danger)';
      btn.innerHTML = '🔴 录音中 · 读完点我结束';
      btn.disabled = false;
      if (statusEl) statusEl.innerHTML = '';
      return;
    }
    if (status === 'scoring') {
      // 松手就把结果卡片的架子摆出来，分数一到直接填进这个位置。
      // 孩子看到的是"分已经在算"，不是整屏灰着等。
      btn.style.background = 'var(--text-sub)';
      btn.innerHTML = '⏳ 正在出分…';
      btn.disabled = true;
      if (statusEl) statusEl.innerHTML =
        '<div style="font-size:max(calc(34px*var(--fs)),var(--fs-min));font-weight:700;color:var(--primary);line-height:1.15">…</div>'
        + '<span style="color:var(--text-sub);font-size:max(calc(13px*var(--fs-sm)),var(--fs-sm-min))">核对中，分数马上到</span>';
      return;
    }
    if (status === 'mistap') {
      btn.style.background = 'var(--primary)';
      btn.innerHTML = '🎤 点我读';
      btn.disabled = false;
      if (statusEl) statusEl.innerHTML = '<span style="color:var(--danger)">⚠️ 时间太短了，点一下开始，读完再点一下</span>';
      return;
    }
    if (status === 'noaudio') {
      // v179：出分链路真的没回来（识别端没回话 / 结算代码抛错）时的复位。
      // 关键只有一件事：按钮必须重新可按，孩子不能被一个灰按钮锁死。
      btn.style.background = 'var(--primary)';
      btn.innerHTML = '🎤 再读一遍';
      btn.disabled = false;
      if (statusEl) statusEl.innerHTML =
        '<span style="color:var(--danger)">再读一遍就好啦</span>';
      return;
    }
    // v208：最后一道闸 —— 被双击污染的那一遍，谁都不许把它画成「已通过」。
    if (status === 'passed' && this._holdAttemptBad) {
      btn.style.background = 'var(--primary)';
      btn.innerHTML = '🎤 再读一遍';
      btn.disabled = false;
      if (statusEl) statusEl.innerHTML =
        '<span style="color:var(--danger)">这一遍不算分，读完再点一下结束</span>';
      return;
    }
    if (status === 'passed') {
      btn.style.background = 'var(--success)';
      // score 为空 = 本地判定"确实读了，但识别端没给分数"，只报通过不报分。
      const hasScore = (typeof score === 'number');
      btn.setAttribute('data-read-done', '1');   // v243：别让 _syncGates 改回「点我读」
      btn.innerHTML = '✅ 已通过' + (hasScore ? ' ' + score + ' 分' : '');
      btn.disabled = true;
      if (statusEl) statusEl.innerHTML = hasScore
        ? ('<div style="font-size:max(calc(34px*var(--fs)),var(--fs-min));font-weight:700;color:var(--success);line-height:1.15">' + score + ' 分</div>'
          + '<span style="color:var(--success);font-weight:600">✅ 每个词都读到了，通过！</span>')
        : ('<div style="font-size:max(calc(34px*var(--fs)),var(--fs-min));font-weight:700;color:var(--success);line-height:1.15">✓</div>'
          + '<span style="color:var(--success);font-weight:600">✅ 读到了，通过！录音已经存下来</span>');
      return;
    }
    if (status === 'failed') {
      btn.style.background = 'var(--primary)';
      btn.innerHTML = '🎤 再点一次重读';
      btn.disabled = false;
      if (statusEl) {
        const bad = (extra && extra.badWords) || [];
        let html = '<div style="font-size:max(calc(34px*var(--fs)),var(--fs-min));font-weight:700;color:var(--danger);line-height:1.15">'
                 + score + ' 分</div>'
                 + '<span style="color:var(--danger);font-weight:600">⚠️ 未达 60 分，需要重读</span>';
        if (bad.length) {
          const list = bad.slice(0, 6).map(function(x) {
            return x.heard ? '<b>' + x.expected + '</b>（听成了 ' + x.heard + '）' : '<b>' + x.expected + '</b>（没读到）';
          }).join('、');
          html += '<div class="rd-retry">带 ✗ 的红词就是没读对的：' + list
                + '<br>先听一遍示范，再把<b>整句</b>重读一次。'
                + '<div><button class="speak-btn rd-again-btn" style="font-size:max(calc(13px*var(--fs-sm)),var(--fs-sm-min));padding:6px 14px" '
                + 'onclick="App._replayReadSentence(' + mi + ',' + qi + ')">🔊 听一遍示范</button></div></div>';
        } else {
          html += '<div class="rd-retry">把整句再读一次，注意读清楚每个词。</div>';
        }
        statusEl.innerHTML = html;
      }
      return;
    }
    if (status === 'repair') {
      // 有读错的词待纠正：主按钮让位给纠错卡片，这里只提供"整句重读"
      // 的入口（不想逐词纠错的孩子可以整句再来一遍）。
      btn.style.background = 'var(--primary)';
      btn.innerHTML = '🎤 重读整句';
      btn.disabled = false;
      return;
    }
    if (status === 'noaudio') {
      btn.style.background = 'var(--primary)';
      btn.innerHTML = '🎤 点我读';
      btn.disabled = false;
      // v139：只有"真的没录到声音"才走到这里，措辞也只说这一件事。
      if (statusEl) statusEl.innerHTML = '<span style="color:var(--danger)">🎤 这次没录到声音，再点一下读</span>';
      return;
    }
  },

  // 重读前先听一遍标准示范。句子从当前题目现算，不依赖面板里存了什么。
  _replayReadSentence(mi, qi) {
    const m = HOMEWORK_DATA && HOMEWORK_DATA[this.state.currentDay]
           && HOMEWORK_DATA[this.state.currentDay].modules[mi];
    const q = m && m.questions && m.questions[qi];
    if (!q) return;
    const s = this._buildReadSentence(m, q);
    if (s) this.speak(s);
  },

  _showHoldReadResult(mi, qi, dayIdx, sentence, spoken, source, verdict, voiceOk) {
    const m = HOMEWORK_DATA[dayIdx].modules[mi];
    const q = m.questions[qi];
    // 出分了，句子摘掉吸顶。
    this._setSentenceSticky(mi, qi, false);
    // v140：阅读理解答错后的「引导跟读」面板 —— 结算不走正选题的那套
    // （不记答案、不进下一题）。只要这一遍有内容（识别出字，或确实出了
    // 声），就解锁没划掉的选项让孩子自己再选一次；引导不是考试，没录到
    // 声音也照样解锁，只不给音效。
    if (this._guidedPick === (mi + '-' + qi)) {
      this._guidedPick = null;
      this._clearReadMarks(mi, qi);
      const gOpts = document.querySelectorAll('#q-' + mi + '-' + qi + ' .q-option');
      gOpts.forEach(function(el) {
        if (!el.classList.contains('wrong')) el.style.pointerEvents = 'auto';
      });
      const gAns = document.getElementById('ans-' + mi + '-' + qi);
      if (gAns) gAns.innerHTML = '👍 读完了。想一想刚才读的那句，再选一次。';
      const gFollow = document.getElementById('qr-follow-' + mi + '-' + qi);
      if (gFollow) gFollow.innerHTML = '';
      if (spoken || voiceOk) this._playCorrectSound();
      return;
    }
    // v181：填空题答对后的跟读结算 —— 走在 _lastPick 之前（填空没有
    // lastPick）。答案在 submitFill 里已经记过了，这里只管"读没读够"：
    //   通过（60 分 / 没识别到但确实出声 / 错词全部纠完）→ 解锁下一题；
    //   没通过 → 和选择题同一套：有错词就逐词原处重读，没有就整句重来。
    if (this._fillReadPending && this._fillReadPending[mi + '-' + qi]) {
      if (!spoken) {
        // v191：连续 3 次连声音都核对不上 → 放行（同 v179 口语那条路的规则）。
        // 华为 nova 13 Pro 实测：识别不通的机器上孩子会永远停在
        // 「这次没核对上」循环里，题做不完 —— 宁可老师多听一遍录音。
        const hrStall = 'hr-' + dayIdx + '-' + mi + '-' + qi;
        if (!voiceOk && this._stallBump(hrStall) >= this.STALL_PASS_TRIES) {
          this._stallClear(hrStall);
          this._fillReadPending[mi + '-' + qi] = false;
          this._clearReadMarks(mi, qi);
          this._markReadPass(dayIdx, mi, qi, null);   // v243：落账，状态门才放行
          this._playCorrectSound();
          this._setHoldReadUI(mi, qi, 'passed', null, true);
          const fAnsEl0 = document.getElementById('ans-' + mi + '-' + qi);
          if (fAnsEl0) fAnsEl0.innerHTML = '✅ 这句先通过，录音已经交给老师听';
          if (this._stepBelongsTo(mi, qi)) {
            const fNext0 = document.getElementById('stage-next-btn');
            if (fNext0) { fNext0.disabled = false; fNext0.classList.add('nudge'); }
          }
          return;
        }
        if (voiceOk) {
          this._stallClear(hrStall);
          this._fillReadPending[mi + '-' + qi] = false;
          this._clearReadMarks(mi, qi);
          this._markReadPass(dayIdx, mi, qi, null);   // v243：落账
          this._playCorrectSound();
          this._setHoldReadUI(mi, qi, 'passed', null, true);
          const fAnsEl = document.getElementById('ans-' + mi + '-' + qi);
          if (fAnsEl) fAnsEl.innerHTML = '✅ 读到了，通过';
          if (this._stepBelongsTo(mi, qi)) {
            const fNext = document.getElementById('stage-next-btn');
            if (fNext) { fNext.disabled = false; fNext.classList.add('nudge'); }
          }
          return;
        }
        this._clearReadMarks(mi, qi);
        this._setHoldReadUI(mi, qi, 'noaudio', null, false);
        return;
      }
      // v191：识别出字了 = 链路是通的，清掉"连续核对不上"的计数。
      this._stallClear('hr-' + dayIdx + '-' + mi + '-' + qi);
      const fV = verdict || this._readVerdict(sentence, spoken);
      this._markReadProgress(mi, qi, sentence, spoken, false, fV.align);
      this.readLedgerSave(mi, qi, dayIdx, {
        pass: fV.passed, score: fV.score,
        bad: fV.badWords.map(function (x) { return x.expected; }),
      });
      if (fV.passed) {
        this._fillReadPending[mi + '-' + qi] = false;
        this._clearReadMarks(mi, qi);
        const fAnsEl2 = document.getElementById('ans-' + mi + '-' + qi);
        if (fAnsEl2) fAnsEl2.innerHTML = '✅ 跟读通过！ ' + fV.score + ' 分';
        this._markReadPass(dayIdx, mi, qi, fV.score);   // v243：落账
        this._playCorrectSound();
        this._setHoldReadUI(mi, qi, 'passed', fV.score, true);
        if (this._stepBelongsTo(mi, qi)) {
          const fNext2 = document.getElementById('stage-next-btn');
          if (fNext2) { fNext2.disabled = false; fNext2.classList.add('nudge'); }
        }
        return;
      }
      // 没通过：有错词 → 逐词原处重读（纠完走 _fillRepairDone）；
      // 没有明确错词 → 整句重来。
      // v265：填空题（写单词题）在 submitFill 写对时已经放行，跟读只是
      // "练习加分"。这里绝不把下一题重新锁回去 —— 否则读不准的孩子又被
      // 卡死在同一题（家长 2026-12-18 反复报的老问题）。只有选择题的跟读
      // 才继续走"没读够不让过"的门禁。
      if (this._stepBelongsTo(mi, qi) && this._lastPick && this._lastPick[mi + '-' + qi]) {
        const fNext3 = document.getElementById('stage-next-btn');
        if (fNext3) { fNext3.disabled = true; fNext3.classList.remove('nudge'); }
      }
      this._playWrongSound();
      if (fV.badWords.length) {
        this._setHoldReadUI(mi, qi, 'repair', fV.score, false, { badCount: fV.badWords.length });
        const selfFill = this;
        this._startWordRepair(mi, qi, sentence, 'qr-status-' + mi + '-' + qi, function () {
          selfFill._fillRepairDone(mi, qi, dayIdx, fV.score);
        }, function () {
          selfFill._replayReadSentence(mi, qi);
        });
      } else {
        this._setHoldReadUI(mi, qi, 'failed', fV.score, false, { badWords: fV.badWords });
      }
      return;
    }

    const lastPick = this._lastPick && this._lastPick[mi + '-' + qi];
    if (!lastPick) return;
    const { oi, isCorrect } = lastPick;
    const hint = document.getElementById('rd-live-' + mi + '-' + qi);
    if (hint) hint.textContent = '';
    // v191：识别出字了就说明链路是通的，清掉连续失败的计数。
    const hrStall2 = 'hr-' + dayIdx + '-' + mi + '-' + qi;

    if (!spoken) {
      // v139：识别端一个字都没回来，但录音里确实有人声 —— 这一遍算读过了。
      // 以前这里让孩子"再读一次"，他读得再清楚也一样卡住，是家长报的
      // 「重复四五遍」最直接的来源。现在按通过走，录音留着给老师听。
      if (voiceOk) {
        this._stallClear(hrStall2);
        this._clearReadMarks(mi, qi);
        this._recordAnswer(dayIdx, mi, qi, oi, isCorrect);
        const opts = document.querySelectorAll('#q-' + mi + '-' + qi + ' .q-option');
        opts.forEach((el, i) => {
          el.classList.remove('wrong', 'selected');
          if (i === q.answer) el.classList.add('correct');
          el.style.pointerEvents = 'none';
        });
        const ansEl = document.getElementById('ans-' + mi + '-' + qi);
        if (ansEl) { ansEl.style.display = 'block'; ansEl.innerHTML = '✅ 读到了，通过'; }
        this._markReadPass(dayIdx, mi, qi, null);   // v243：落账
        this._playCorrectSound();
        this._setHoldReadUI(mi, qi, 'passed', null, true);
        if (this._stepBelongsTo(mi, qi)) {
          const next = document.getElementById('stage-next-btn');
          if (next) { next.disabled = false; next.classList.add('nudge'); }
        }
        return;
      }
      // v191：连续 3 次核对不上 → 按上面 voiceOk 的同一套放行（v179 规则，
      // 填空/选择题的跟读此前漏了这道保险，华为 nova 13 Pro 上死循环）。
      if (this._stallBump(hrStall2) >= this.STALL_PASS_TRIES) {
        this._stallClear(hrStall2);
        this._clearReadMarks(mi, qi);
        this._recordAnswer(dayIdx, mi, qi, oi, isCorrect);
        const opts2 = document.querySelectorAll('#q-' + mi + '-' + qi + ' .q-option');
        opts2.forEach((el, i) => {
          el.classList.remove('wrong', 'selected');
          if (i === q.answer) el.classList.add('correct');
          el.style.pointerEvents = 'none';
        });
        const ansEl2 = document.getElementById('ans-' + mi + '-' + qi);
        if (ansEl2) { ansEl2.style.display = 'block'; ansEl2.innerHTML = '✅ 这句先通过，录音已经交给老师听'; }
        this._markReadPass(dayIdx, mi, qi, null);   // v243：落账
        this._playCorrectSound();
        this._setHoldReadUI(mi, qi, 'passed', null, true);
        if (this._stepBelongsTo(mi, qi)) {
          const next2 = document.getElementById('stage-next-btn');
          if (next2) { next2.disabled = false; next2.classList.add('nudge'); }
        }
        return;
      }
      // 真的没录到声音 —— 只提示这一件事，不说"没听清"。
      this._clearReadMarks(mi, qi);
      this._setHoldReadUI(mi, qi, 'noaudio', null, false);
      return;
    }
    this._stallClear(hrStall2);

    // 逐词上色：读对的绿勾、读错/漏读的红色波浪线，光标全部撤掉。
    // 判定和上色同源（v98）：红词直接取对齐结果，不再依赖显示格子的个数。
    const v = verdict || this._readVerdict(sentence, spoken);
    this._markReadProgress(mi, qi, sentence, spoken, false, v.align);
    const score = v.score;
    const badWords = v.badWords;
    // 通过 = 分数够 60 且没有读错的词。红色波浪线的词要原处重读对了
    // 才能进下一题（见 _startWordRepair）。
    const passed = v.passed;

    // v143：落台账 —— 错词只增不减，刷新冲不掉；只有真读对才清零。
    this.readLedgerSave(mi, qi, dayIdx, {
      pass: passed, score: score,
      bad: badWords.map(function (x) { return x.expected; }),
    });

    if (this._debugRead) console.log('[read] source=' + source + ' score=' + score + ' spoken=' + spoken);

    if (passed) {
      this._recordAnswer(dayIdx, mi, qi, oi, isCorrect);
      const opts = document.querySelectorAll('#q-' + mi + '-' + qi + ' .q-option');
      opts.forEach((el, i) => {
        el.classList.remove('wrong', 'selected');
        if (i === q.answer) el.classList.add('correct');
        el.style.pointerEvents = 'none';
      });
      const ansEl = document.getElementById('ans-' + mi + '-' + qi);
      if (ansEl) {
        ansEl.style.display = 'block';
        ansEl.innerHTML = '✅ 跟读通过！ ' + score + ' 分';
      }
      this._markReadPass(dayIdx, mi, qi, score);   // v243：落账（本次卡住的正是这条）
      this._playCorrectSound();
      this._setHoldReadUI(mi, qi, 'passed', score, true);
      if (this._stepBelongsTo(mi, qi)) {
        // 把 stage-next-btn 解锁，让孩子/家长自己点下一题。
        // 不再 setTimeout 自动朗读——上一题读音还停在孩子耳边，会盖住
        // 朗读下一题的提示，反而容易让节奏乱掉。
        // v138：预览里的老师走同一条路（只认这一屏是不是这道题）。
        const next = document.getElementById('stage-next-btn');
        if (next) { next.disabled = false; next.classList.add('nudge'); }
      } else if (qi < m.questions.length - 1) {
        const self = this;
        setTimeout(function() {
          self._autoSpeakQuestion(m, mi, qi + 1, dayIdx);
        }, 1500);
      }
      return;
    }

    // 没通过：有读错的词 → 逐个原处重读纠正；一个词都没有读错的低分
    // （比如多读了一堆别的词）→ 按原来的流程整句重读。
    if (badWords.length) {
      this._setHoldReadUI(mi, qi, 'repair', score, false, { badCount: badWords.length });
      if (this._stepBelongsTo(mi, qi)) {
        const next = document.getElementById('stage-next-btn');
        if (next) { next.disabled = true; next.classList.remove('nudge'); }
      }
      this._playWrongSound();
      const self = this;
      this._startWordRepair(mi, qi, sentence, 'qr-status-' + mi + '-' + qi, function() {
        self._holdRepairDone(mi, qi, dayIdx, score);
      }, function() {
        self._replayReadSentence(mi, qi);
      });
      return;
    }

    this._setHoldReadUI(mi, qi, 'failed', score, false, { badWords: badWords });
    if (this._stepBelongsTo(mi, qi)) {
      const next = document.getElementById('stage-next-btn');
      if (next) { next.disabled = true; next.classList.remove('nudge'); }
    }
    this._playWrongSound();
  },

  // 错词全部纠正完 → 走和整句通过一样的收尾：记答案、亮选项、解锁下一题。
  // v181：填空跟读的错词全部纠完 → 和 _holdRepairDone 同款收尾，但没有
  // 选项可亮、答案也早已记过 —— 只管放音效、开下一题。
  _fillRepairDone(mi, qi, dayIdx, score) {
    this.readLedgerSave(mi, qi, dayIdx, { pass: true, score: score, bad: [] });
    this._markReadPass(dayIdx, mi, qi, score);   // v243：逐词纠完也要落账
    if (this._fillReadPending) this._fillReadPending[mi + '-' + qi] = false;
    const ansEl = document.getElementById('ans-' + mi + '-' + qi);
    if (ansEl) {
      ansEl.style.display = 'block';
      ansEl.innerHTML = '✅ 每个词都读对了，通过！';
    }
    this._playCorrectSound();
    this._setHoldReadUI(mi, qi, 'passed', score, true);
    if (this._stepBelongsTo(mi, qi)) {
      const next = document.getElementById('stage-next-btn');
      if (next) { next.disabled = false; next.classList.add('nudge'); }
    }
  },

  _holdRepairDone(mi, qi, dayIdx, score) {
    const m = HOMEWORK_DATA[dayIdx].modules[mi];
    const q = m.questions[qi];
    // v143：这一句真的读对了 —— 台账清零（这是唯一的清零路径）。
    this.readLedgerSave(mi, qi, dayIdx, { pass: true, score: score, bad: [] });
    this._markReadPass(dayIdx, mi, qi, score);   // v243：逐词纠完也要落账
    const lastPick = this._lastPick && this._lastPick[mi + '-' + qi];
    if (lastPick) this._recordAnswer(dayIdx, mi, qi, lastPick.oi, lastPick.isCorrect);
    const opts = document.querySelectorAll('#q-' + mi + '-' + qi + ' .q-option');
    opts.forEach((el, i) => {
      el.classList.remove('wrong', 'selected');
      if (i === q.answer) el.classList.add('correct');
      el.style.pointerEvents = 'none';
    });
    const ansEl = document.getElementById('ans-' + mi + '-' + qi);
    if (ansEl) {
      ansEl.style.display = 'block';
      ansEl.innerHTML = '✅ 每个词都读对了，通过！';
    }
    this._playCorrectSound();
    this._setHoldReadUI(mi, qi, 'passed', score, true);
    if (this._stepBelongsTo(mi, qi)) {
      const next = document.getElementById('stage-next-btn');
      if (next) { next.disabled = false; next.classList.add('nudge'); }
    } else if (qi < m.questions.length - 1) {
      const self = this;
      setTimeout(function() {
        self._autoSpeakQuestion(m, mi, qi + 1, dayIdx);
      }, 1500);
    }
  },

  submitFill(mi, qi, dayIdx) {
    const m = HOMEWORK_DATA[dayIdx].modules[mi];
    const q = m.questions[qi];
    const input = document.getElementById('fill-' + mi + '-' + qi);
    // 大小写敏感：答案是 "big enough"，孩子写 "Big enough" 不算对，
    // 不再 toLowerCase。答案本身是规范化小写，孩子照着写就行。
    const val = input.value.trim();
    const ans = String(q.answer).trim();
    const isCorrect = val === ans;
    this._recordAnswer(dayIdx, mi, qi, val, isCorrect);
    const ansEl = document.getElementById('ans-' + mi + '-' + qi);
    ansEl.style.display = 'block';
    if (isCorrect) {
      this._wrongTryClear('f-' + mi + '-' + qi);
      this._clearWrongHint(ansEl);
      input.style.borderColor = 'var(--success)';
      input.style.color = 'var(--success)';
      this._playCorrectSound();
      // v181（家长 2026-11-02）：填空答对不算完 —— 把正确答案补回句子里
      // （There are some apples.）写给孩子看，系统先读一遍，孩子跟着读，
      // 读够了才解锁下一题。和阅读理解/选择题的跟读是同一套面板、同一个
      // 门槛（60 分 / 确实出声也放行 / 错词原处重读），**所有**填空题都走
      // 这条逻辑（按题干结构判定，以后的题不用改数据）。
      const fillSent = this._fillReadSentence(m, q);
      const fillEl = document.getElementById('qr-follow-' + mi + '-' + qi);
      if (fillSent && fillEl) {
        const done = '✅ 正确！完整句子：' + this._fillSentenceHtml(fillSent, ans);
        const isWord = !/\s/.test(fillSent.trim());
        const prompt = isWord ? '这个单词你拼对了，请跟着读一遍：'
                              : '请朗读你刚补好的完整句子：';
        if (this.isTeacher()) {
          // v172 同款：老师预览也把面板端出来（能听示范、能录、能出分），
          // 只是不锁预览翻页。
          ansEl.innerHTML = done;
          this._renderHoldReadPanel(fillEl, mi, qi, dayIdx, fillSent, prompt);
          this._gateUnlock(this._gid('hrg', mi, qi));
        } else {
          ansEl.innerHTML = done
            + '<div class="fs-12 text-sub" style="margin-top:4px">点下方按钮跟着读一遍（读完就解锁下一题）</div>';
          this._fillReadPending = this._fillReadPending || {};
          this._fillReadPending[mi + '-' + qi] = true;
          this._renderHoldReadPanel(fillEl, mi, qi, dayIdx, fillSent, prompt);
          // v172 同款：选对/填对的那一刻系统先把整句读一遍，孩子先听到
          // 完整的话再跟读。孩子手快已经开始录时不再放示范（会盖住声音）。
          if (this.state.audioEnabled) {
            const selfSpeak = this;
            setTimeout(function () {
              if (selfSpeak._holdReadActive) return;
              selfSpeak.speak(fillSent);
            }, 260);
          }
          // 示范自动放过了，跟读门直接开（「先听一遍」按钮保留，随时可点）
          this._gateUnlock(this._gid('hrg', mi, qi));
          // v265：写对单词就直接放行下一题 —— 跟读只能当"练习加分"，
          // 绝不能再当过题的硬门槛。Matt 卡在「更瘦的：______ 填完整单词」
          // 就是这里：写了 thinner 明明对了，却要跟读识别≥60 才解锁，
          // 识别不出/没声音就永远过不去（家长 2026-12-18：「写单词的时候
          // 不过下一个，真的很烦人」）。口径与状态门一致：填空题写对即达标
          // （_stepGateOpen 的 blanked 分支 + _stepDefinitelyDone 的 return solved）。
          this._unlockStep();
        }
      } else if (this.isTeacher()) {
        ansEl.innerHTML = '✅ 正确！';
      } else {
        // 凑不出完整句（多空/无空的罕见题）：保持老行为，直接放行
        this._unlockStep();
        const nb = document.getElementById('stage-next-btn');
        const nbName = (nb && nb.textContent) ? nb.textContent.trim() : '下一题';
        ansEl.innerHTML = '✅ 正确！点下面的「' + nbName + '」继续';
      }
    } else {
      // 答错不报答案（v104）：先用中文提示一步步收窄（词性/时态 → 首字母
      // 和字数 → 整词），最后一次才把答案给全 —— 但永远是他自己打进去。
      const attempt = this._wrongTryBump('f-' + mi + '-' + qi);
      this._showWrongHint(ansEl, this._wrongHintHtml({
        attempt: attempt,
        correctText: ans,
        clue3: q.explanation_cn,
        retryTip: '先想这句话缺的是什么词、什么时态，再想拼写。',
        finalTail: '照着打进上面的框里就对了。',
      }));
      input.style.borderColor = 'var(--danger)';
      // 解析面板不再一上来就摊开——它常常等于答案，改由提示词按层级带出来
      // （见 _wrongHintHtml 的第 2/3 级）。
      // 改在原框里：清掉错的、光标放进去，直接重打。以前会再弹一个"请手写
      // 改正"的框，等于让孩子把同一个答案写两遍。
      input.value = '';
      input.style.color = 'var(--text)';
      try { input.focus(); } catch (e) {}
      this._playWrongSound();
    }
    // Auto-speak the next question after a short delay.
    // Only in the teacher's scrolling list, where the next question is already
    // on screen. In the student's one-question stage the next question is not
    // shown yet, so reading it here would speak ahead of the transition —
    // the stage speaks the question itself when it mounts.
    if (this.isTeacher() && qi < m.questions.length - 1) {
      var self = this;
      setTimeout(function() {
        self._autoSpeakQuestion(m, mi, qi + 1, dayIdx);
      }, isCorrect ? 1500 : 2500);
    }
  },

  // ==========================================================================
  // v175 错题解析：一道错题要能自己把"前因后果"讲清楚
  //
  // 家长 2026-11-01 的原话：
  //   「改错本里缺少上下文联系。第一题是听力题，听不出来原文是什么，当然不用
  //    写出来 —— 听力不用把听力原文放出来，但是要把听力的内容给展现出来。
  //    为什么要选这个空？比如说听数字就用单词把这个数字写出来：数字是三千，
  //    就要把 3000 的英文单词写出来，让孩子去把这个 3000 往上填。」
  //   「完形填空、阅读理解，你列给我都只有选项 B、A，没有 B 和 A 的具体解释。
  //    A 为什么选，也要有一个适当的提示，让老师知道这个题是怎么回事，可以
  //    想到这个场景给学生去讲。所有错题本的题逻辑都是这样的，不能断章取义。」
  //
  // 所以每道错题都补四样东西：
  //   ① 上下文 —— 阅读/完形给出原文并标出依据句；听力给出"挖空的关键信息句
  //      + 可点的关键词"，而不是把听力原文整句摊开（摊开等于白听）；
  //   ② 全部选项 —— A/B/C/D 一字不落，正确的打勾、孩子选的那个标出来；
  //   ③ 每一项差在哪 —— 错项与正确项做词级对齐，指出"lunch → breakfast"，
  //      能查到词形的顺手说清（did 是 do 的过去式）；
  //   ④ 讲题提示 —— 一句老师能照着说的话：先说什么、再问什么。
  // ==========================================================================

  // 题型 → 徽标 + 讲题口径
  _ERR_KIND: {
    listening: { icon: '🎧', name: '听力' },
    reading: { icon: '📄', name: '阅读理解' },
    cloze: { icon: '🧩', name: '完形填空' },
    grammar: { icon: '📐', name: '语法' },
    multiple_choice: { icon: '✏️', name: '单项选择' },
    ket_pet: { icon: '🎯', name: 'KET/PET' },
    tense: { icon: '⌨️', name: '填空拼写' },
    speaking: { icon: '🗣️', name: '口语问答' },
    vocabulary_game: { icon: '📚', name: '高频词汇' },
    writing_template: { icon: '✍️', name: '写作' },
    writing_drill: { icon: '🎙️', name: '作文跟读' }
  },

  // 差异词里的"虚词"：这些词不一样不代表考点，别拿来当关键信息。
  _ERR_STOP: ('a an the is am are was were be been being to of in on at for and or but '
    + "i you he she it we they me him her us them my your his its our their this that these those "
    + 'do does did has have had will would can could shall should may might must not no yes '
    + 'so as with by from there here than then very too also just only').split(/\s+/),

  // 常见词的中文（只收题库选项里真出现过的高频实词，拿不准的不写，
  // 宁可只显示英文对照，也不给孩子一个错的意思）。
  _ERR_CN_SRC: ('school 学校|teacher 老师|teachers 老师|student 学生|students 学生|parents 父母|'
    + 'mother 妈妈|father 爸爸|brother 兄弟|sister 姐妹|friend 朋友|friends 朋友|family 家庭|'
    + 'children 孩子们|people 人们|farmers 农民|boy 男孩|girl 女孩|grandma 奶奶|doctor 医生|'
    + 'yesterday 昨天|tomorrow 明天|today 今天|now 现在|night 夜晚|morning 早上|afternoon 下午|'
    + 'evening 傍晚|week 星期|weekend 周末|month 月|year 年|years 岁|day 天|days 天|birthday 生日|'
    + 'summer 夏天|winter 冬天|spring 春天|autumn 秋天|march 三月|last 上一个|next 下一个|'
    + 'breakfast 早餐|lunch 午餐|dinner 晚餐|food 食物|water 水|milk 牛奶|apple 苹果|bread 面包|'
    + 'rice 米饭|meat 肉|egg 鸡蛋|cake 蛋糕|tea 茶|juice 果汁|fruit 水果|vegetables 蔬菜|'
    + 'home 家|house 房子|park 公园|zoo 动物园|shop 商店|city 城市|cities 城市|china 中国|'
    + 'beijing 北京|shanghai 上海|mountain 山|river 河|wall 墙|window 窗户|desk 桌子|'
    + 'hospital 医院|hospitals 医院|space 太空|mars 火星|museum 博物馆|library 图书馆|'
    + 'station 车站|street 街道|farm 农场|money 钱|paper 纸|book 书|books 书|homework 作业|'
    + 'bike 自行车|car 汽车|cars 汽车|bus 公交车|buses 公交车|game 游戏|games 游戏|tv 电视|'
    + 'film 电影|trip 旅行|photo 照片|dream 梦想|job 工作|work 工作|time 时间|question 问题|'
    + 'answer 答案|story 故事|letter 信|holiday 假期|weather 天气|clothes 衣服|shoes 鞋|'
    + 'dress 连衣裙|skirt 半身裙|hat 帽子|glasses 眼镜|wallet 钱包|change 零钱|scissors 剪刀|'
    + 'peach 桃子|fish 鱼|animal 动物|animals 动物|monkey 猴子|elephant 大象|tiger 老虎|'
    + 'panda 熊猫|dog 狗|cat 猫|bird 鸟|paper 纸|race 比赛|poet 诗人|festival 节日|'
    + 'big 大的|small 小的|long 长的|short 短的|old 老的／旧的|young 年轻的|new 新的|'
    + 'good 好的|bad 坏的|happy 高兴的|sad 难过的|easy 容易的|difficult 困难的|hard 难的|'
    + 'expensive 贵的|cheap 便宜的|fast 快的|slow 慢的|heavy 重的|light 轻的|clean 干净的|'
    + 'dirty 脏的|hot 热的|cold 冷的|warm 暖和的|cool 凉爽的|busy 忙的|free 空闲的|'
    + 'important 重要的|interesting 有趣的|beautiful 美丽的|delicious 美味的|healthy 健康的|'
    + 'safe 安全的|dangerous 危险的|quiet 安静的|loud 大声的|low 低的|high 高的|near 近的|'
    + 'far 远的|rich 富有的|poor 贫穷的|same 相同的|different 不同的|best 最好的|better 更好的|'
    + 'more 更多|most 最多|many 许多（可数）|much 许多（不可数）|little 少的|few 很少|'
    + 'some 一些|any 任何|all 全部|both 两者都|each 每个|every 每个|'
    + 'go 去|goes 去|went 去了|get 得到|got 得到|do 做|did 做了|does 做|have 有|had 有|'
    + 'make 制作|made 做了|take 拿|took 拿了|give 给|gave 给了|see 看见|saw 看见|'
    + 'come 来|came 来了|eat 吃|ate 吃了|drink 喝|drank 喝了|buy 买|bought 买了|'
    + 'sell 卖|sold 卖了|pay 付钱|paid 付了钱|cost 花费|spend 花（时间/钱）|spent 花了|'
    + 'bring 带来|brought 带来了|keep 保持|kept 保持|leave 离开|left 离开|find 找到|found 找到|'
    + 'feel 感觉|felt 感觉|know 知道|knew 知道|think 认为|thought 认为|tell 告诉|told 告诉|'
    + 'say 说|said 说了|speak 说（语言）|spoke 说了|talk 谈话|read 读|write 写|wrote 写了|'
    + 'learn 学习|learned 学了|teach 教|taught 教了|study 学习|play 玩|played 玩了|'
    + 'watch 观看|watched 看了|look 看|listen 听|hear 听见|heard 听见了|run 跑|ran 跑了|'
    + 'walk 走|jump 跳|swim 游泳|swam 游泳|sleep 睡觉|slept 睡了|sit 坐|sat 坐|'
    + 'stand 站|stood 站|open 打开|close 关上|start 开始|starts 开始|begin 开始|'
    + 'finish 完成|finished 完成了|help 帮助|need 需要|use 使用|live 居住|lives 居住|'
    + 'love 爱|like 喜欢|want 想要|hope 希望|try 尝试|wait 等待|meet 遇见|met 遇见|'
    + 'call 打电话|visit 拜访|cook 做饭|wash 洗|carry 携带|build 建造|built 建造了|'
    + 'grow 生长|grew 生长|pick 摘|plant 种植|share 分享|send 寄|sent 寄了|'
    + 'show 展示|showed 展示了|choose 选择|chose 选择了|wear 穿着|wore 穿着|worn 穿旧|'
    + 'put 放|cut 切|hold 握住|held 握住|hang 挂|hung 挂了|'
    + 'hundred 百|thousand 千|million 百万|first 第一|second 第二|third 第三'),

  _errCnMap() {
    if (this._ERR_CN) return this._ERR_CN;
    const map = {};
    String(this._ERR_CN_SRC || '').split('|').forEach(function (pair) {
      const i = pair.indexOf(' ');
      if (i > 0) map[pair.slice(0, i).trim().toLowerCase()] = pair.slice(i + 1).trim();
    });
    this._ERR_CN = map;
    return map;
  },

  _errEsc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },

  // 阿拉伯数字 → 英文单词。家长点名要的：3000 要写成 three thousand，
  // 让孩子对着空格把词填回去。
  _NUM1: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
    'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
    'seventeen', 'eighteen', 'nineteen'],
  _NUM10: ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'],
  _numToEnglish(n) {
    n = Math.floor(Math.abs(Number(n)));
    if (!isFinite(n)) return '';
    if (n < 20) return this._NUM1[n];
    if (n < 100) {
      const t = Math.floor(n / 10), r = n % 10;
      return this._NUM10[t] + (r ? '-' + this._NUM1[r] : '');
    }
    if (n < 1000) {
      const h = Math.floor(n / 100), r = n % 100;
      return this._NUM1[h] + ' hundred' + (r ? ' and ' + this._numToEnglish(r) : '');
    }
    const units = [[1e9, 'billion'], [1e6, 'million'], [1e3, 'thousand']];
    for (let i = 0; i < units.length; i++) {
      if (n >= units[i][0]) {
        const q = Math.floor(n / units[i][0]), r = n % units[i][0];
        return this._numToEnglish(q) + ' ' + units[i][1] + (r ? ' ' + this._numToEnglish(r) : '');
      }
    }
    return '';
  },

  // 拆 token，标点单独留一份，好让差异高亮不破坏原来的标点。
  _errTok(s) {
    const out = [];
    const re = /[A-Za-z0-9']+|[^A-Za-z0-9']+/g;
    let m;
    while ((m = re.exec(String(s == null ? '' : s)))) {
      out.push({ w: m[0], isWord: /[A-Za-z0-9']/.test(m[0].charAt(0)) });
    }
    return out;
  },
  _errWords(s) {
    return String(s == null ? '' : s).match(/[A-Za-z0-9']+/g) || [];
  },

  // 词级 LCS，返回 same / del(正确句多出来的) / ins(错项多出来的)
  _errLcsOps(a, b) {
    const n = a.length, m = b.length;
    if (!n || !m) {
      const ops = [];
      a.forEach(function (x) { ops.push({ t: 'del', x: x }); });
      b.forEach(function (x) { ops.push({ t: 'ins', x: x }); });
      return ops;
    }
    const dp = [];
    for (let i = 0; i <= n; i++) dp.push(new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = a[i].toLowerCase() === b[j].toLowerCase()
          ? dp[i + 1][j + 1] + 1
          : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const ops = [];
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (a[i].toLowerCase() === b[j].toLowerCase()) { ops.push({ t: 'same', x: a[i] }); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { ops.push({ t: 'del', x: a[i] }); i++; }
      else { ops.push({ t: 'ins', x: b[j] }); j++; }
    }
    while (i < n) ops.push({ t: 'del', x: a[i++] });
    while (j < m) ops.push({ t: 'ins', x: b[j++] });
    return ops;
  },

  // 正确项 vs 错项：连续的不同归成一组，得到 "lunch → breakfast"
  _errDiffPairs(correct, other) {
    const ops = this._errLcsOps(this._errWords(correct), this._errWords(other));
    const pairs = [];
    let cur = null;
    ops.forEach(function (op) {
      if (op.t === 'same') { if (cur) { pairs.push(cur); cur = null; } return; }
      cur = cur || { from: [], to: [] };
      if (op.t === 'del') cur.from.push(op.x); else cur.to.push(op.x);
    });
    if (cur) pairs.push(cur);
    return pairs.map(function (p) {
      return { from: p.from.join(' '), to: p.to.join(' ') };
    });
  },

  // 把错项里"跟正确项不一样"的词标红。差异太多就不标（满屏红反而看不清）。
  _errMarkOther(correct, other) {
    const cw = this._errWords(correct);
    const ops = this._errLcsOps(cw, this._errWords(other));
    const marks = {};
    let wi = 0;
    ops.forEach(function (op) {
      if (op.t === 'ins') { marks[wi] = true; wi++; }
      else if (op.t === 'same') wi++;
    });
    const nMark = Object.keys(marks).length;
    if (!nMark || nMark > Math.max(6, Math.ceil(cw.length * 0.6))) {
      return { html: this._errEsc(other), marked: 0 };
    }
    const self = this;
    let wi2 = 0, html = '';
    this._errTok(other).forEach(function (t) {
      if (!t.isWord) { html += self._errEsc(t.w); return; }
      html += marks[wi2] ? '<em class="dif">' + self._errEsc(t.w) + '</em>' : self._errEsc(t.w);
      wi2++;
    });
    return { html: html, marked: nMark };
  },

  // 一个词的"说法"：数字给英文，变形给"谁的过去式"，认识的给中文
  _errWordHint(raw) {
    const s = String(raw == null ? '' : raw).trim();
    if (!s) return '';
    const num = s.replace(/,/g, '');
    if (/^\d+(\.\d+)?$/.test(num)) {
      const en = this._numToEnglish(parseFloat(num));
      return en ? ('数字 ' + s + ' = ' + en) : '';
    }
    const w = s.toLowerCase().replace(/[^a-z']/g, '');
    if (!w) return '';
    const inf = (typeof WordHelp !== 'undefined' && WordHelp.inflectionOf)
      ? WordHelp.inflectionOf(w) : null;
    if (inf && inf.base && inf.base !== w) {
      const label = (inf.labels && inf.labels.length) ? inf.labels[0] : '变形';
      return w + ' 是 ' + inf.base + ' 的' + label;
    }
    const cn = this._errCnMap()[w];
    if (cn) return w + '：' + cn;
    return '';
  },

  // 剥掉两个选项共同的开头和结尾，只留真正不同的那一截
  _errTrimPair(correct, other) {
    const a = this._errWords(correct), b = this._errWords(other);
    let i = 0;
    while (i < a.length && i < b.length && a[i].toLowerCase() === b[i].toLowerCase()) i++;
    let j = 0;
    while (j < a.length - i && j < b.length - i
      && a[a.length - 1 - j].toLowerCase() === b[b.length - 1 - j].toLowerCase()) j++;
    return {
      from: a.slice(i, a.length - j).join(' '),
      to: b.slice(i, b.length - j).join(' ')
    };
  },

  // 错项相对正确项"差在哪"，给老师/孩子一句能看懂的话
  _errDiffNote(correct, other) {
    const pairs = this._errDiffPairs(correct, other);
    if (!pairs.length) return '';
    const self = this;
    if (pairs.length === 1) {
      const p = pairs[0];
      const hint = this._errWordHint(p.to) || this._errWordHint(p.from);
      const core = p.from && p.to
        ? '<b>' + this._errEsc(p.from) + '</b> → <b>' + this._errEsc(p.to) + '</b>'
        : (p.to ? '多出 <b>' + this._errEsc(p.to) + '</b>' : '少了 <b>' + this._errEsc(p.from) + '</b>');
      return '这一处和正确答案不同：' + core + (hint ? '<span class="h">（' + this._errEsc(hint) + '）</span>' : '');
    }
    if (pairs.length <= 3) {
      // 两处以上时，"剥掉共同的头尾"比逐段列更接近人话：
      // The Palace Museum / The Summer Palace → "Palace Museum → Summer Palace"
      const cut = this._errTrimPair(correct, other);
      if (cut.from && cut.to) {
        const hint = this._errWordHint(cut.to) || this._errWordHint(cut.from);
        return '说法不同：<b>' + this._errEsc(cut.from) + '</b> → <b>' + this._errEsc(cut.to) + '</b>'
          + (hint ? '<span class="h">（' + this._errEsc(hint) + '）</span>' : '');
      }
      return '差 ' + pairs.length + ' 处：' + pairs.map(function (p) {
        if (!p.from) return '多了 <b>' + self._errEsc(p.to) + '</b>';
        if (!p.to) return '少了 <b>' + self._errEsc(p.from) + '</b>';
        return '<b>' + self._errEsc(p.from) + '</b>→<b>' + self._errEsc(p.to) + '</b>';
      }).join('、');
    }
    return '整句说法不同（见红色词）';
  },

  // 听力题的关键信息：数字转英文，其余取"正确项里有、别的选项里没有"的实词。
  // 只给词条，不给整句 —— 让错题本还能当听力练。
  _errListenKeys(q) {
    const out = [];
    const seen = {};
    const self = this;
    function push(en, cn) {
      const k = String(en || '').toLowerCase();
      if (!k || seen[k]) return;
      seen[k] = 1;
      out.push({ en: String(en), cn: cn || '' });
    }
    const ci = Number(q.answer);
    if (!Array.isArray(q.options)) {
      // 听写填空：答案本身就是要听出来的那个词
      push(String(q.answer == null ? '' : q.answer), self._errWordHint(q.answer));
      return out;
    }
    const correct = q.options[ci] || '';
    // ① 正确项里的数字 → 英文单词（3000 → three thousand）
    (String(correct).match(/\d[\d,\.]*/g) || []).forEach(function (n) {
      const en = self._numToEnglish(parseFloat(n.replace(/,/g, '')));
      if (en) push(en, '数字 ' + n);
    });
    // ② 正确项独有的实词就是"听出来的关键信息"
    const others = [];
    q.options.forEach(function (o, i) { if (i !== ci) others.push(self._errWords(o).map(function (x) { return x.toLowerCase(); })); });
    this._errWords(correct).forEach(function (w) {
      const lw = w.toLowerCase();
      if (self._ERR_STOP.indexOf(lw) >= 0 || lw.length < 2) return;
      const unique = others.every(function (t) { return t.indexOf(lw) < 0; });
      if (!unique) return;
      push(w, self._errWordHint(w));
    });
    return out.slice(0, 6);
  },

  // 听力"骨架句"：把要听出来的信息挖空，其余照旧 —— 孩子能顺着句子回想，
  // 又不用白读一遍原文。选项是 emoji 或单词的题不生成骨架。
  _errListenFrame(q) {
    const ci = Number(q.answer);
    if (!Array.isArray(q.options)) {
      let s = String(q.question || '').replace(/^Listen and fill in the blank[:：]\s*/i, '');
      if (!s) return null;
      return { html: this._errEsc(s).replace(/_{2,}/g, '<span class="ef-blank"></span>') };
    }
    const correct = q.options[ci] || '';
    const words = this._errWords(correct);
    if (words.length < 5) return null;
    const marks = {};
    const self = this;
    q.options.forEach(function (o, i) {
      if (i === ci) return;
      const ops = self._errLcsOps(words, self._errWords(o));
      let ai = 0;
      ops.forEach(function (op) {
        if (op.t === 'same') ai++;
        else if (op.t === 'del') { marks[ai] = 1; ai++; }
      });
    });
    const nMark = Object.keys(marks).length;
    if (!nMark || nMark > Math.ceil(words.length * 0.6)) return null;
    let wi = 0, html = '';
    this._errTok(correct).forEach(function (t) {
      if (!t.isWord) { html += self._errEsc(t.w); return; }
      html += marks[wi] ? '<span class="ef-blank"></span>' : self._errEsc(t.w);
      wi++;
    });
    return { html: html };
  },

  // 阅读/完形：把原文摆出来，并定位到"依据句"
  _errPassageHtml(m, q) {
    const passage = String(m.passage || '');
    if (!passage) return '';
    const sents = passage.match(/[^.!?]+[.!?]*/g) || [passage];
    const self = this;
    let hit = -1;
    let why = '';

    // ① 完形填空：题号 1 → 原文里的 "1___"
    const num = (String(q.question || '').match(/^\s*(\d+)\s*_/) || [])[1];
    if (num) {
      hit = sents.findIndex(function (s) {
        return new RegExp('\\b' + num + '\\s*_+').test(s) || s.indexOf(num + '___') >= 0;
      });
      if (hit >= 0) why = '第' + (hit + 1) + '句';
    }
    // ② 解析里引了英文原句的，直接拿那句去原文里找
    if (hit < 0) {
      const quotes = String(q.explanation_cn || '').match(/[“"']([A-Za-z][^”"']{5,90})[”"']/g) || [];
      for (let i = 0; i < quotes.length && hit < 0; i++) {
        const core = quotes[i].replace(/^[“"']|[”"']$/g, '').trim().toLowerCase();
        const idx = sents.findIndex(function (s) { return s.toLowerCase().indexOf(core) >= 0; });
        if (idx >= 0) { hit = idx; why = '第' + (idx + 1) + '句'; }
      }
    }
    // ③ 兜底：正确答案的关键词命中最多的一句
    if (hit < 0) {
      const ci = Number(q.answer);
      const correct = Array.isArray(q.options) ? (q.options[ci] || '') : String(q.answer || '');
      const kws = this._errWords(correct).filter(function (w) {
        return w.length > 2 && self._ERR_STOP.indexOf(w.toLowerCase()) < 0;
      });
      if (kws.length) {
        let best = -1, bestScore = 0;
        sents.forEach(function (s, i) {
          const low = s.toLowerCase();
          let sc = 0;
          kws.forEach(function (k) { if (low.indexOf(k.toLowerCase()) >= 0) sc++; });
          if (sc > bestScore) { bestScore = sc; best = i; }
        });
        if (best >= 0 && bestScore >= Math.min(2, kws.length)) { hit = best; why = '第' + (best + 1) + '句'; }
      }
    }

    const body = sents.map(function (s, i) {
      const t = self._errEsc(String(s).trim());
      return i === hit ? '<mark>' + t + '</mark>' : t;
    }).join(' ');

    let html = '<div class="err-ctx err-passage"><div class="err-ctx-t">📄 原文' +
      (hit >= 0 ? '（依据在' + why + '，已标黄）' : '') + '</div>';
    if (passage.length <= 480 || hit < 0) {
      html += '<p class="err-para">' + body + '</p>';
    } else {
      html += '<p class="err-para">… <mark>' + this._errEsc(String(sents[hit]).trim()) + '</mark> …</p>';
      html += '<details class="err-more"><summary>看完整原文</summary><p class="err-para">' + body + '</p></details>';
    }
    if (m.passage_cn) {
      html += '<details class="err-more"><summary>看中文大意</summary><p class="err-para cn">' +
        this._errEsc(m.passage_cn) + '</p></details>';
    }
    html += '</div>';
    return html;
  },

  // 听力原文里的「Boy: / Woman:」是给角色音色用的，念之前先剥掉，
  // 不然"再听一遍"会先读一个 Boy 出来。
  _errNoSpeakers(text) {
    return String(text == null ? '' : text)
      .replace(/\b(Boy|Girl|Man|Woman|Mum|Mom|Dad|Grandma|Grandpa|Teacher|Student|Tom|Lily|Ben|Anna|Amy|Mike|Sam|Lucy)\s*[:：]\s*/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .trim();
  },

  // 上下文块总入口：听力 / 阅读 / 完形 各一套
  _errContextHtml(m, q) {
    const type = m.type;
    if (type === 'listening') {
      const frame = this._errListenFrame(q);
      const keys = this._errListenKeys(q);
      if (!frame && !keys.length) return '';
      let html = '<div class="err-ctx err-listen"><div class="err-ctx-t">🎧 听到的内容（关键信息，不摊原文）</div>';
      if (frame && frame.html) html += '<div class="err-frame">' + frame.html + '</div>';
      if (keys.length) {
        html += '<div class="err-keys">';
        keys.forEach(function (k) {
          html += '<button class="err-key" data-say="' + this._errEsc(k.en) + '" onclick="App._errSay(this)">'
            + '<b>' + this._errEsc(k.en) + '</b>'
            + (k.cn ? '<i>' + this._errEsc(k.cn) + '</i>' : '')
            + '<span class="sp">🔊</span></button>';
        }, this);
        html += '</div>';
      }
      if (q.audio_text) {
        html += '<button class="err-replay" data-say="' + this._errEsc(this._errNoSpeakers(q.audio_text)) + '" onclick="App._errSay(this)">🎧 再听一遍</button>';
      }
      html += '</div>';
      return html;
    }
    if (type === 'reading' || type === 'cloze') return this._errPassageHtml(m, q);
    return '';
  },

  // 正确项"为什么是它"：取解析的第一句（考点句），太长就截断 ——
  // 家长要的是 A、B 两边都有说法，不是只给一个字母。
  _errWhyItHtml(q) {
    const txt = String(q.explanation_cn || '').replace(/\s+/g, ' ').trim();
    if (!txt) return '';
    let first = txt.split(/[。；;]/)[0].trim().replace(/^[:：,，]\s*/, '');
    // "第一句：xxx" 这种前缀在标签后面会变成两个冒号，剥掉
    first = first.replace(/^第[一二三四五六七八九十\d]+[句段][:：]\s*/, '');
    if (!first) return '';
    if (first.length > 76) first = first.slice(0, 76) + '…';
    return '依据：' + this._errEsc(first);
  },

  // 打印卷上的上下文（不带答案）：阅读给原文，听力给挖空的关键信息句 +
  // 中文提示 —— 家长照着读原句，孩子把英文填回去，卷子才做得下去。
  _errA4ContextHtml(m, q) {
    if (!m) return '';
    if (m.type === 'listening') {
      const frame = this._errListenFrame(q);
      const keys = this._errListenKeys(q);
      const hint = keys.map(function (k) { return k.cn; }).filter(Boolean).join('；');
      if (!frame && !hint) return '';
      let html = '<div class="a4-ctx"><b>🎧 听力</b>（请家长／老师先读一遍原句，再作答）';
      if (frame && frame.html) html += '<div class="a4-frame">' + frame.html + '</div>';
      if (hint) html += '<div class="a4-hint">关键词提示：' + this._errEsc(hint) + '</div>';
      return html + '</div>';
    }
    if ((m.type === 'reading' || m.type === 'cloze') && m.passage) {
      return '<div class="a4-ctx"><b>📄 原文</b><p class="a4-passage">' + this._errEsc(m.passage) + '</p></div>';
    }
    return '';
  },

  // 全部选项，一个不落；正确项打勾，孩子选的那个标出来，每项差在哪写在下面
  _errOptionsHtml(q, picked) {
    if (!Array.isArray(q.options) || !q.options.length) return '';
    const ci = Number(q.answer);
    let html = '<div class="err-opts">';
    for (let i = 0; i < q.options.length; i++) {
      const o = q.options[i];
      const ok = i === ci;
      const pick = picked != null && String(picked) === String(i);
      html += '<div class="err-opt' + (ok ? ' ok' : '') + (pick && !ok ? ' picked' : '') + '">';
      html += '<span class="k">' + String.fromCharCode(65 + i) + '</span>';
      html += '<span class="t">' + (ok ? this._errEsc(o) : this._errMarkOther(q.options[ci], o).html) + '</span>';
      if (ok) html += '<span class="tag ok">✔ 正确答案</span>';
      else if (pick) html += '<span class="tag bad">✗ 你选的</span>';
      html += '</div>';
      if (!ok) {
        const note = this._errDiffNote(q.options[ci], o);
        if (note) html += '<div class="err-opt-note">↳ ' + note + '</div>';
      } else {
        // 正确项也要说清"为什么是它"——家长要的是 A 和 B 都有解释，不是只给答案字母
        const why = this._errWhyItHtml(q);
        if (why) html += '<div class="err-opt-note ok-note">↳ ' + why + '</div>';
      }
    }
    html += '</div>';
    return html;
  },

  // 讲题提示：老师照着念就能上课
  _errTeachTip(m, q) {
    const type = m.type;
    const point = String(q.explanation_cn || '').split(/[。；;]/)[0].trim();
    let pre = (point && point.length <= 44) ? '考点：' + point + '。' : '';
    if (type === 'listening') {
      const keys = this._errListenKeys(q).slice(0, 3).map(function (k) { return k.en; }).join(' / ');
      return pre + '先让孩子只听不看，说出听到的关键信息' + (keys ? '（' + keys + '）' : '')
        + '，再问一句「你选的那句里，哪一处跟听到的不一样？」——能说出这一处，才算真的听懂了。';
    }
    if (type === 'reading') {
      return pre + '带孩子回到标黄的原文句读一遍，先问「文章里写的是谁／什么时候／做了什么」，再回头看选项；别让孩子凭印象选。';
    }
    if (type === 'cloze') {
      return pre + '把空格前一句和后一句连起来读，先判断这里缺什么词性（名词／动词／形容词），再挑选项；选完把整段再读一遍，看通不通。';
    }
    if (type === 'tense') {
      return pre + '让孩子把整句读一遍，先想缺什么词、什么形式（时态／单三／复数），说得出理由再动手拼写。';
    }
    if (type === 'speaking') {
      return pre + '先放标准答案让孩子听两遍、跟着说一遍，再问"题目问的是什么"——答错多半是没听懂问句，不是不会说。';
    }
    return pre + '先让孩子说出考点是什么（时态／固定搭配／词义辨析），再让他用排除法讲清每个错项错在哪里；讲得出来才算会。';
  },

  // 点关键词/再听一遍 —— 走本地语音通道，点下去就响
  _errSay(el) {
    const t = el && el.getAttribute ? el.getAttribute('data-say') : '';
    if (!t) return;
    if (this._speakPhraseNow) this._speakPhraseNow(t);
    else this.speak(t, { prefer: 'cf' });
  },

  // 一张错题卡
  _errCard(e, idx) {
    const q = e.q || {};
    const m = e.m || {};
    const kind = this._ERR_KIND[m.type] || { icon: '📝', name: e.module || '练习' };
    const self = this;
    let html = '<div class="error-item err-card">';
    // v199：家长「答错题的同学的名字出现在题目的第一行，让老师第一眼看出谁
    // 做错了，而不是最后一行需要去找」。以前名单塞在卡片最末尾，老师讲题得
    // 一路往下翻；现在做成卡片第一行的醒目姓名条，人数 + 全部姓名一次看全。
    // 学生端「我的错题本」没有 e.students，这一行自然不出现，不受影响。
    if (e.students && e.students.length) {
      html += '<div class="err-who"><span class="n">❌ 做错学生 ' + e.students.length + ' 人</span>'
        + '<span class="names">' + this._errEsc(e.students.join('、')) + '</span></div>';
    }
    html += '<div class="err-head"><span class="err-tag">' + this._dayTag(e.day, e.module, e.dayIdx) + '</span>'
      + '<span class="err-kind">' + kind.icon + ' ' + kind.name + '</span></div>';

    html += this._errContextHtml(m, q);

    const stem = q.question || q.sentence || '';
    if (stem) {
      // 完形填空的题干就是"3___"，光看这个不知道是第几空，标签直接写出来
      let lab = '题目';
      let stemTxt = stem;
      if (m.type === 'cloze') {
        const no = String(stem).match(/^\s*(\d+)\s*_+/);
        lab = no ? ('第 ' + no[1] + ' 空') : '填空';
        // 题干只有"1___"时，数字已经在标签里说过了，别再重复一遍
        if (/^\s*\d+\s*_+\s*$/.test(stem)) stemTxt = '____';
      }
      html += '<div class="err-stem"><span class="lab">' + lab + '</span>'
        + this._errEsc(stemTxt).replace(/_{2,}/g, '<span class="ef-blank"></span>') + '</div>';
    }

    html += this._errOptionsHtml(q, e.picked);

    if (!Array.isArray(q.options)) {
      const ans = String(q.answer == null ? '' : q.answer);
      const hint = this._errWordHint(ans);
      if (ans) {
        html += '<div class="err-ans">✅ 正确答案：<b>' + this._errEsc(ans) + '</b>'
          + (hint ? '<span class="h">（' + this._errEsc(hint) + '）</span>' : '')
          + '<button class="err-mini" data-say="' + this._errEsc(ans) + '" onclick="App._errSay(this)">🔊</button></div>';
      }
      if (e.picked != null && String(e.picked).trim()) {
        html += '<div class="err-you">✍️ 你写的是：<s>' + this._errEsc(e.picked) + '</s></div>';
      }
    }

    html += '<div class="err-why">';
    if (q.explanation_cn) html += '<div class="err-cn">📖 ' + this._errEsc(q.explanation_cn) + '</div>';
    const tip = this._errTeachTip(m, q);
    if (tip) html += '<div class="err-tip">💡 <b>讲题提示</b>：' + this._errEsc(tip) + '</div>';
    html += '</div>';

    // v199：名单已经搬到卡片第一行，末尾不再重复一份（免得老师以为有两处）。
    if (e.allowPractice) {
      html += '<button class="btn btn-outline btn-sm mt-8" onclick="App.practiceSimilar(' + idx + ')">🔄 做相似题</button>';
      html += '<div id="similar-' + idx + '"></div>';
    }
    html += '</div>';
    return html;
  },

  // ===== Student/Parent: My Errors =====
  renderMyErrors() {
    let html = '<h2 style="color:var(--primary-dark);margin-bottom:12px">❌ 我的错题本</h2>';
    // The questions this child actually got wrong. Was a random 40% of every
    // question in the week, reshuffled on each render.
    const sid = this._myStudentId();
    const errors = [];
    HOMEWORK_DATA.forEach((day, di) => {
      day.modules.forEach((m, mi) => {
        if (m.questions) {
          m.questions.forEach((q, qi) => {
            const a = this.state.answers[Api.answerKey(sid, di, mi, qi)];
            if (a && !a.correct) {
              // m 一起带下去：阅读/完形要用它的 passage 定位依据句
              errors.push({ day: day.day_cn, module: m.name_cn, m: m, q: q, dayIdx: di, picked: a.value });
            }
          });
        }
      });
    });
    if (errors.length === 0) {
      html += '<div class="card text-center text-sub">暂无错题，继续加油！</div>';
    } else {
      html += '<p class="text-sub mb-12">每道错题都带着原文／听力关键信息、全部选项和讲解，不用再翻回题目去对。</p>';
      errors.forEach((e, i) => {
        e.allowPractice = true;
        html += this._errCard(e, i);
      });
    }
    return html;
  },

  practiceSimilar(idx) {
    const similar = {
      question: 'Choose the correct answer: She ___ to school every day.',
      options: ['go', 'goes', 'going', 'went'],
      answer: 1,
      explanation_cn: '第三人称单数 She + 一般现在时 → goes。注意 every day 是一般现在时标志词。',
      explanation_en: 'Third person singular She + simple present tense → goes. Every day is a present tense marker.'
    };
    let html = '<div class="card mt-8" style="background:var(--warning-light)"><div class="card-title fs-12">🔄 相似练习题</div>';
    html += '<div class="q-text">' + this._stemHtml(similar.question) + '</div>';
    html += '<div class="q-options">';
    similar.options.forEach((o, oi) => {
      html += '<div class="q-option" onclick="this.parentElement.querySelectorAll(\'.q-option\').forEach((el,i)=>{if(i===' + similar.answer + ')el.classList.add(\'correct\');if(i===' + oi + '&&i!==' + similar.answer + ')el.classList.add(\'wrong\')})">' + String.fromCharCode(65+oi) + '. ' + o + '</div>';
    });
    html += '</div>';
    html += '<div class="q-explanation show"><div class="cn">📖 ' + similar.explanation_cn + '</div></div>';
    html += '</div>';
    document.getElementById('similar-' + idx).innerHTML = html;
  },

  // ===== Non-teacher: My Child Progress =====
  renderMyProgress() {
    const myName = this.state.userName;
    const myClass = this.state.className;
    // Identify by phone, not by name+class. The teacher can rename a student
    // and the cloud merge overwrites the local name, both of which broke the
    // old name match — and the fallback minted a fresh 's'+Date.now() id on
    // every render, so this student's check-ins could never be found.
    let myStudent = this.state.students.find(s => s.phone === this.state.phone);
    if (!myStudent) {
      myStudent = { id: this._myStudentId(), name: myName, phone: this.state.phone, parentPhone: this.state.phone, class: myClass };
    }
    let html = '<h2 style="color:var(--primary-dark);margin-bottom:12px">📊 ' + this._escHtml(myName) + ' 的打卡情况</h2>';
    html += '<div class="card mb-16" style="background:var(--primary-light);border:none">';
    html += '<div class="flex-between"><span>👤 ' + this._escHtml(myName) + '</span><span class="badge badge-primary">' + this._escHtml(myClass) + '</span></div>';
    html += '</div>';
    html += this._ckLiveStrip();

    // v194：小游戏入口。放在打卡页最上面，家长一眼能看到「今天错几道、
    // 能玩多久」，也把「少错就多玩」的换算天天摆在面前。
    if (typeof WordGame !== 'undefined') {
      var gi = WordGame.todayInfo(), gs = WordGame.grantSec(gi), gcfg = WordGame.config();
      var gmm = Math.floor(gs / 60), gss = gs % 60;
      var gTime = gmm + ':' + (gss < 10 ? '0' : '') + gss;
      html += '<div class="card mb-16" style="background:linear-gradient(110deg,#FFF0E5,#E0F7F4);border:none">';
      html += '<div class="flex-between"><span>🚀 <b>单词星球 · 能量收集站</b></span>' +
              '<span class="badge badge-primary">今日可玩 ' + gTime + '</span></div>';
      html += '<div class="fs-12 text-sub mt-8">今日错题 ' + gi.wrong + ' 道 · ' +
              (gi.done ? '全对玩满 ' + Math.floor(gcfg.maxSec / 60) + ' 分钟，每错 1 道少 ' +
                gcfg.secPerWrong + ' 秒' : '完成今日作业后按错题数发时长') +
              ' · 每轮结算、积分累计（已攒 ' + WordGame.total() + ' 分）</div>';
      html += '<button class="btn btn-primary btn-sm mt-8" onclick="App.switchTab(\'wordgame\')">🚀 去玩一轮</button>';
      html += '</div>';
    }

    // Summary stats
    let doneCount = 0, totalCorrect = 0, correctCount = 0, dueDays = 0;
    HOMEWORK_DATA.forEach((d, di) => {
      if (this._ckDayPhase(di) !== 'future') dueDays++;   // v189：还没到的天不算欠
      const k = myStudent.id + this._weekTag() + '_d' + di;
      const ck = this.state.checkins[k];
      if (ck && ck.done) {
        doneCount++;
        if (ck.correctRate) { totalCorrect += ck.correctRate; correctCount++; }
      }
    });
    html += '<div class="stat-row mb-16">';
    html += '<div class="stat-box"><div class="num" style="color:var(--success)">' + doneCount + '</div><div class="label">已完成天数</div></div>';
    html += '<div class="stat-box"><div class="num" style="color:var(--danger)">' + Math.max(0, dueDays - doneCount) + '</div><div class="label">待完成天数</div></div>';
    html += '<div class="stat-box"><div class="num">' + (correctCount > 0 ? Math.round(totalCorrect/correctCount) : 0) + '%</div><div class="label">平均正确率</div></div>';
    html += '</div>';

    // Daily detail table
    html += '<div class="card"><table class="data-table"><thead><tr><th>日期</th><th>类型</th><th>打卡状态</th><th>完成时间</th><th>正确率</th><th>错题数</th></tr></thead><tbody>';
    HOMEWORK_DATA.forEach((d, di) => {
      const k = myStudent.id + this._weekTag() + '_d' + di;
      const ck = this.state.checkins[k];
      html += '<tr><td>' + d.day_cn + '（' + this.getDayDateLabel(di, 0) + '）' + (this.isDayToday(di, 0) ? ' 📍今天' : '') + '</td>';
      html += '<td>' + (d.is_speaking_day ? 'AI口语日' : '练习日') + '</td>';
      if (ck) {
        html += '<td><span class="badge ' + (ck.done ? 'badge-success">已打卡' : 'badge-warning">进行中') + '</span></td>';
        html += '<td>' + (ck.time||'-') + '</td>';
        html += '<td><span class="badge ' + (ck.correctRate>=85?'badge-success':ck.correctRate>=60?'badge-warning':'badge-danger') + '">' + (ck.correctRate||0) + '%</span></td>';
        html += '<td>' + (ck.wrongCount||0) + '</td>';
      } else if (this._ckDayPhase(di) === 'future') {
        // v189：还没到的那一天不写"未打卡" —— 它本来就不该有记录
        html += '<td><span class="badge">还没到</span></td>';
        html += '<td>-</td><td>-</td><td>-</td>';
      } else {
        html += '<td><span class="badge badge-danger">未打卡</span></td>';
        html += '<td>-</td><td>-</td><td>-</td>';
      }
      html += '</tr>';
    });
    html += '</tbody></table></div>';
    return html;
  },

  // ===== Non-teacher: Class Comparison =====
  renderCompare() {
    const myClass = this.state.className;
    let html = '<h2 style="color:var(--primary-dark);margin-bottom:12px">🏆 全班完成率对比</h2>';
    html += '<div class="card mb-16" style="background:var(--primary-light);border:none">';
    html += '<div class="flex-between"><span>🏫 ' + this._escHtml(myClass) + '</span><span class="badge badge-primary">' + this.state.students.filter(s => s.class === myClass).length + '人</span></div>';
    html += '</div>';
    // v189：家长 2026-11-08「什么时候登录都要和当下的数据对上」——
    // 这一页原来只在切进来时拉一次，拉到没"变化"就干脆不重画，屏幕上留的
    // 是上一屏的快照。现在顶上写明"几点拉的"，还给了手动刷新按钮。
    html += this._ckLiveStrip();

    // Build rankings
    const classStudents = this.state.students.filter(s => s.class === myClass);
    const rankings = classStudents.map(s => {
      let doneCount = 0, totalCorrect = 0, correctCount = 0, firstTime = '', any = false;
      HOMEWORK_DATA.forEach((d, di) => {
        // v161：只认后台确认过的记录 —— 班级排名必须人手一份相同（_clsCk）
        const ck = this._clsCk(s.id, di);
        if (!ck) return;
        any = true;
        if (ck.done) {
          doneCount++;
          if (ck.correctRate) { totalCorrect += ck.correctRate; correctCount++; }
          if (di === 0 && ck.time) firstTime = ck.time;
        }
      });
      return {
        sid: s.id, name: s.name, doneCount, any, firstTime,
        avgCorrect: correctCount > 0 ? Math.round(totalCorrect/correctCount) : 0,
        isMe: s.name === this.state.userName,
      };
    });
    rankings.sort((a, b) => b.doneCount - a.doneCount || b.avgCorrect - a.avgCorrect);

    // Ranking table
    html += '<div class="card">';
    html += '<table class="data-table"><thead><tr><th>排名</th><th>姓名</th><th>完成天数</th><th>平均正确率</th></tr></thead><tbody>';
    rankings.forEach((r, i) => {
      const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : (i+1);
      const highlight = r.isMe ? ' style="background:var(--primary-light)"' : '';
      html += '<tr' + highlight + '><td>' + medal + '</td><td>' + this._escHtml(r.name) + (r.isMe ? ' <span class="badge badge-primary">我</span>' : '') + '</td>';
      html += '<td>' + r.doneCount + '/' + HOMEWORK_DATA.length + '</td>';
      html += '<td><span class="badge ' + (r.avgCorrect>=85?'badge-success':r.avgCorrect>=70?'badge-primary':'badge-warning') + '">' + r.avgCorrect + '%</span></td>';
      html += '</tr>';
    });
    html += '</tbody></table></div>';

    // Daily check-in status for all
    html += '<h3 class="mt-16" style="color:var(--primary-dark)">📅 每日打卡状态</h3>';
    html += '<div class="card"><div class="checkin-table"><table class="data-table"><thead><tr><th>姓名</th>';
    HOMEWORK_DATA.forEach((d, di) => {
      const ph = this._ckDayPhase(di);
      html += '<th' + (ph === 'today' ? ' class="ck-th-today"' : '') + '>' + d.day_cn
        + (ph === 'today' ? '·今天' : '')
        + '<br><span style="font-weight:400;font-size:max(calc(10px*var(--fs-sm)),var(--fs-sm-min));color:var(--text-sub,#888)">' + this.getDayDateLabel(di, 0) + '</span></th>';
    });
    html += '<th>完成率</th></tr></thead><tbody>';
    rankings.forEach(r => {
      const highlight = r.isMe ? ' style="background:var(--primary-light)"' : '';
      html += '<tr' + highlight + '><td>' + this._escHtml(r.name) + (r.isMe ? ' ⭐' : '')
        + (r.any ? '' : ' <span class="ck-none-tag">本周未上传</span>') + '</td>';
      let doneCount = 0;
      HOMEWORK_DATA.forEach((d, di) => {
        // v161：只认后台确认过的记录（见 _clsCk 注释）
        const ck = this._clsCk(r.sid, di);
        if (ck && ck.done) doneCount++;
        html += '<td>' + this._ckCell(ck, di) + '</td>';
      });
      html += '<td>' + Math.round(doneCount/HOMEWORK_DATA.length*100) + '%</td>';
      html += '</tr>';
    });
    html += '</tbody><tfoot>' + this._ckCountRow(classStudents, [
      (() => {
        let d = 0;
        classStudents.forEach(s => HOMEWORK_DATA.forEach((x, di) => {
          const ck = this._clsCk(s.id, di);
          if (ck && ck.done) d++;
        }));
        const all = classStudents.length * HOMEWORK_DATA.length;
        return all ? Math.round(d / all * 100) + '%' : '—';
      })(),
    ]) + '</tfoot></table></div></div>';
    html += '<p class="text-sub fs-12 mt-8">✓ 已完成　◐ 做了一部分　✗ 没有记录　· 还没到这一天。'
      + '最下面一行是每天实际打卡的人数（分母是全班人数），和谁登录、自己打没打卡无关。</p>';
    return html;
  },

  // ===== Invite =====
  showInvite() {
    const link = window.location.href + '?invite=1';
    this.showModal(`
      <div class="modal-header"><div class="modal-title">🔗 邀请加入班级</div><button class="modal-close" onclick="App.closeModal()">&times;</button></div>
      <div class="modal-body invite-content">
        <div class="qr-placeholder"><img src="photo.jpeg?v=52" alt="Amy老师英语打卡" style="width:100%;height:100%;object-fit:cover;border-radius:8px"></div>
        <p class="text-sub fs-12">扫码或分享链接加入</p>
        <div class="invite-link">${link}</div>
        <button class="btn btn-primary" onclick="navigator.clipboard.writeText('${link}');alert('链接已复制')">📋 复制链接</button>
        <ul class="invite-rules">
          <li>1. 点击链接进入平台</li>
          <li>2. 输入手机号注册登录</li>
          <li>3. 按格式填写备注名：中文名-英文名（如：马慧-Amy）</li>
          <li>4. 等待老师审核并分配班级</li>
        </ul>
      </div>
    `);
  },

  // ===== Modal =====
  showModal(html) {
    document.getElementById('modal-box').innerHTML = html;
    document.getElementById('modal-overlay').classList.add('show');
  },

  closeModal() {
    document.getElementById('modal-overlay').classList.remove('show');
  },

  // 把一句英文的每个单词包成 <span class="lk-word">，标点留在外面。
  //
  // 家长的原话：「只要是有单词句子的地方，点单词就能够出现单词的意思」。
  // 全局的 caretRangeFromPoint 取词（见下面 _wordAtPoint）本身是能用的，
  // 但在句子这种**又长又会换行**的排版里，手指落点常常落进行间空隙，取不到
  // 文本节点，孩子点了没反应。包一层之后点击目标是一个实实在在的盒子，
  // 命中稳定、可以给视觉反馈（下划虚线 + 按下变橘），也不会误伤整句那个
  // 「听示范」的动作 —— 两者现在各自是独立的元素了。
  //
  // 标点必须留在 span 外面：句末的 "park." 如果连着包进去，查词会拿
  // "park." 去查，查不到。
  // v193：plain=true 时普通单词**不包 .lk-word**（AI 口语练习的选项要用）。
  // 选项整块自带 onclick 选答案，若单词被包成词盒，全局点词捕获器会抢走
  // 这次点击（stopPropagation），孩子就选不动答案了。短语盒子仍保留，
  // 只是去掉 lk-word，纯做视觉提示。
  _wordSpans(text, plain) {
    const self = this;
    const raw = String(text == null ? '' : text);
    const toks = raw.split(/(\s+)/);
    // 先看有没有固定搭配：把词单独抽出来判一次，命中的那两个（三个）词在
    // 排版上合成一个盒子 —— 家长要的「giving up 连起来」就是这一步。
    const info = [];        // 每个 tok 是词的话给出词本身，否则 null
    const words = [];
    toks.forEach(function (tok) {
      const mm = /^([^A-Za-z]*)([A-Za-z][A-Za-z'\-]*)([^A-Za-z]*)$/.exec(tok || '');
      info.push(mm ? mm[2] : null);
      if (mm) words.push(mm[2]);
    });
    // v192：阅读材料/作文/选项启用规则搭配，家长要的「一句画出五六个、
    // 三四个短语」就是这一步。手写表优先，规则只补漏。
    const mask = this._phraseMask(words, true);
    let out = '', wi = 0;
    // v172：这一屏出现的短语全部记下来，渲染完统一预取音频。
    // 单词不用管（点下去已经是本机语音秒读），短语才是"点了要等网络"的那一类。
    const phrases = [];
    for (let i = 0; i < toks.length; i++) {
      const tok = toks[i];
      if (!tok) continue;
      // v176：换行不再压成空格（作文信件排版靠它）；.writing-essay 已开
      // pre-line，别处没有 pre-line 时换行照旧按空格显示，不影响老版面。
      if (!info[i]) { out += /^\s+$/.test(tok) ? (/[\r\n]/.test(tok) ? '\n' : ' ') : self._escHtml(tok); continue; }
      const p = mask[wi];
      if (p) {
        let phrase = info[i], got = 1, j = i + 1, last = i;
        while (got < p.len && j < toks.length) {
          if (!info[j]) {
            if (!/^\s+$/.test(toks[j] || '')) break;   // 中间夹了标点 → 不算一个短语
            j++;
            continue;
          }
          phrase += ' ' + info[j];
          got++;
          last = j;
          j++;
        }
        if (got >= p.len) {
          out += '<span class="' + (plain ? 'lk-phrase sp-opt-ph' : 'lk-word lk-phrase')
               + '" data-phrase="' + self._escHtml(p.en) + '">'
               + self._escHtml(phrase) + '</span>';
          phrases.push(p.en);
          wi += p.len;
          i = last;
          continue;
        }
      }
      const mm = /^([^A-Za-z]*)([A-Za-z][A-Za-z'\-]*)([^A-Za-z]*)$/.exec(tok);
      out += self._escHtml(mm[1])
           + (plain ? '' : '<span class="lk-word">') + self._escHtml(mm[2])
           + (plain ? '' : '</span>') + self._escHtml(mm[3]);
      wi++;
    }
    if (phrases.length) this._notePhrases(phrases);
    return out;
  },

  // v172（家长 2026-10-30）：「短语点了之后要等英文发音」。
  // 短语点开时意思是本地的（立刻出来），声音却是现场去合成 —— 一次网络往返
  // 加一次模型生成，孩子就是干等。这里在**渲染这一屏的时候**就把短语的读音
  // 排进预取队列，等孩子真点开时音频已经躺在本地，点下去就响。
  // 只取短语、不取单词：单词点下去已经走本机语音，零延迟，不必浪费请求。
  _notePhrases(list) {
    if (!list || !list.length) return;
    const self = this;
    const bag = this._spanPhrases = this._spanPhrases || [];
    for (let i = 0; i < list.length; i++) {
      const t = String(list[i] || '').trim();
      if (t && bag.indexOf(t) < 0) bag.push(t);
    }
    // 同一屏会连着调好多次 _wordSpans（句子、范文、选项…），攒 120ms 一次发出去。
    if (this._spanPhraseTimer) return;
    this._spanPhraseTimer = setTimeout(function() {
      self._spanPhraseTimer = null;
      const arr = self._spanPhrases || [];
      self._spanPhrases = [];
      const st = (self.state && typeof self.state.stepIdx === 'number') ? self.state.stepIdx : 0;
      // 每一步最多取 24 条短语：翻页才重置额度。老师预览会把一整天的题一次
      // 渲染出来，不设额度会一口气发出上百个 TTS 请求，白花流量也拖慢正题。
      if (self._spanPhraseStep !== st) { self._spanPhraseStep = st; self._spanPhraseBudget = 24; }
      let budget = (typeof self._spanPhraseBudget === 'number') ? self._spanPhraseBudget : 24;
      for (let i = 0; i < arr.length && budget > 0; i++) {
        self.prefetchTts(arr[i], st, 'cf');
        budget--;
      }
      self._spanPhraseBudget = budget;
    }, 120);
  },

  // ===== Tap-a-word lookup =====
  //
  // 孩子读到不认识的词（cinema 这种），点一下就要有音标、中文意思和读音。
  //
  // 两条路一起用（v109）：
  //   ① 明确的词盒 .lk-word（_wordSpans 包出来的句子 / 范文 / 逐词判分结果）
  //      —— 直接命中，稳，还带视觉反馈；
  //   ② 其余任何位置：全局代理，用 caretRangeFromPoint 拿到手指下面那个文字
  //      的字符偏移，再往两边扩到词边界。新加的界面不用做任何事就自动可点。
  //
  // 三道闸门，防止误触：
  //   1. 点到的元素在 button/input/label/a 里 → 不查词（那是功能操作）；
  //   2. 取出来的词必须至少 2 个字母，且全是 a-z/'/-；
  //   3. 弹层开着的时候再点别处 → 只关弹层。
  _lookupEl: null,
  _lookupWord: '',

  _initWordLookup() {
    if (this._lookupBound) return;
    this._lookupBound = true;
    const self = this;
    const handler = function(ev) {
      // 长按选择文字时不打扰
      try {
        const sel = window.getSelection && window.getSelection();
        if (sel && sel.toString && sel.toString().trim()) return;
      } catch (e) {}

      // ① 明确标好的词盒（.lk-word / .lk-phrase）—— 句子、范文、逐词判分
      //    结果里的词都走这条。v224：选项里的短语横线用的是 plain 模式，
      //    只有 .lk-phrase、没有 .lk-word（不能抢走整块选答案的点击），
      //    这里一并认下来：点短语横线 → 弹读音+中文，点其余文字 → 选答案。
      //    不依赖 caretRangeFromPoint：那个 API 在 iOS / 微信里取不到落点时
      //    会静默失败，孩子点了没反应；词盒是实实在在的点击目标，稳定得多。
      const t = ev.target;
      const span = (t && t.closest) ? t.closest('.lk-word,.lk-phrase') : null;
      if (span) {
        // v143：短语盒子（giving up）里带空格，也要能点 —— 以前这里只认
        // 单个单词，整块短语反而点不开。
        const ph = span.getAttribute && span.getAttribute('data-phrase');
        // v230：词盒文字常带着标点（"Over," / "(the)"）。以前原样拿去校验，
        // 正则一失败就掉进下面的 caret 取词，手机上 caret 偏偏会偏到相邻词
        // —— 家长反馈「点 Over 弹出 the」。先削掉首尾非字母再判。
        const w = String(ph || span.textContent || '').trim()
          .replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '');
        if (ph || /^[A-Za-z][A-Za-z'\-]*$/.test(w)) {
          ev.preventDefault();
          ev.stopPropagation();
          self._openWordSheet(w);
          // 这是逐词判分里"读错/漏读"的那个词 → 顺手点亮下面修复框里的芯片
          if (span.getAttribute && span.getAttribute('data-repair-word')) self._focusRepairChip(w);
          return;
        }
      }

      // ② 其余位置的英文单词：按落点取词（tab、表格、卡片里到处都能点）
      const pt = self._eventPoint(ev);
      if (!pt) return;
      const word = self._wordAtPoint(pt.x, pt.y);
      if (!word) { self._closeWordSheet(); return; }
      ev.preventDefault();
      ev.stopPropagation();
      self._openWordSheet(word);
    };
    document.addEventListener('click', handler, true);
  },

  _eventPoint(ev) {
    let x = null, y = null;
    if (ev.changedTouches && ev.changedTouches.length) {
      x = ev.changedTouches[0].clientX; y = ev.changedTouches[0].clientY;
    } else if (typeof ev.clientX === 'number' && ev.clientX) {
      x = ev.clientX; y = ev.clientY;
    }
    if (x === null || y === null) return null;
    return { x: x, y: y };
  },

  // 手指落点下面的那个英文单词，取不到就返回 null。
  _wordAtPoint(x, y) {
    // v230：先问「手指到底落在哪个词盒上」，别只信 caretRangeFromPoint。
    // iOS / 微信 / UC 上 caret 会偏到相邻文本节点（家长：点 Over 弹出 the），
    // 而 elementFromPoint 给的才是真正被点中的元素。逐词判分的 .rd-w
    // 词盒没有 .lk-word 类，上面的 ① 分支够不着，全靠这里兜住。
    try {
      const hit = document.elementFromPoint && document.elementFromPoint(x, y);
      const box = (hit && hit.closest)
        ? hit.closest('.lk-word,.lk-phrase,.rd-w[data-w]') : null;
      if (box) {
        const ph = box.getAttribute && box.getAttribute('data-phrase');
        const w = String(ph || box.textContent || '').trim()
          .replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '');
        if (w && /^[A-Za-z][A-Za-z'\- ]*$/.test(w)) return w;
      }
    } catch (e) {}
    let node = null, offset = 0;
    try {
      if (document.caretRangeFromPoint) {
        const r = document.caretRangeFromPoint(x, y);
        if (r) { node = r.startContainer; offset = r.startOffset; }
      } else if (document.caretPositionFromPoint) {
        const p = document.caretPositionFromPoint(x, y);
        if (p) { node = p.offsetNode; offset = p.offset; }
      }
    } catch (e) { return null; }
    if (!node || node.nodeType !== 3) return null;

    // 只认纯文本节点。按钮、输入框、链接、以及**自带点击行为**的元素里的
    // 字不查 —— 否则孩子点选项想选答案，却被弹层抢走了这次点击，
    // 答题流程直接断掉。选项、按钮一律让它们自己的 onclick 生效。
    const el = node.parentElement;
    if (!el) return null;
    if (el.closest && el.closest(
      'button,input,textarea,select,a,option,[onclick],[data-nolookup],'
      + '.q-option,.btn,.tab,.tab-item,.modal-close,.speak-btn,.qr-hold-btn'
    )) return null;

    const text = node.nodeValue || '';
    if (!text) return null;

    // 从 caret 往两边扩。caret 可能落在词尾（offset == 词末），所以先看
    // offset 处是不是字母，不是就往左挪一格再判。
    const isWordChar = c => /[A-Za-z'\-]/.test(c);
    let i = Math.min(offset, text.length - 1);
    if (!isWordChar(text[i] || '')) {
      if (i === 0 || !isWordChar(text[i - 1] || '')) return null;
      i = i - 1;
    }
    let a = i, b = i;
    while (a > 0 && isWordChar(text[a - 1])) a--;
    while (b < text.length - 1 && isWordChar(text[b + 1])) b++;
    let word = text.slice(a, b + 1).replace(/^['\-]+|['\-]+$/g, '');

    if (word.length < 2 || !/^[A-Za-z][A-Za-z'\-]*$/.test(word)) return null;
    // v143：这个位置落在固定搭配里吗？（giving up / look after…）
    // 落在里面就把整串短语交给弹层，别只给一个 giving 或一个 give。
    const ph = this._phraseAround(text, a, b);
    if (ph) return ph;
    // 全大写的缩写（OK、USA）查出来没意义，但保留，孩子可能真想查。
    return word;
  },

  // 同一个文本节点里，[a,b] 这段落在哪个固定搭配上 → 返回整串短语（含中间空格）
  _phraseAround(text, a, b) {
    if (typeof WordHelp === 'undefined') return null;
    // 把这个文本节点切成词，同时记住每个词的位置
    const toks = [];
    const re = /[A-Za-z][A-Za-z'\-]*/g;
    let m;
    while ((m = re.exec(text))) toks.push({ w: m[0], a: m.index, b: m.index + m[0].length - 1 });
    if (!toks.length) return null;
    let idx = -1;
    for (let k = 0; k < toks.length; k++) {
      if (a >= toks[k].a && b <= toks[k].b) { idx = k; break; }
    }
    if (idx < 0) return null;
    // 短语可能从当前词往前一两个词开始。v163：短语最长放到 6 词，
    // 往回看也要跟着放到 5 个词 —— 不然点 on the other hand 的 hand
    // 只会查到一个 hand，还是"短语被漏掉"。
    for (let back = 5; back >= 0; back--) {
      const start = idx - back;
      if (start < 0) continue;
      const p = WordHelp.phraseAtRich
        ? WordHelp.phraseAtRich(toks.map(t => t.w), start)
        : WordHelp.phraseAt(toks.map(t => t.w), start);
      if (!p) continue;
      if (idx >= start && idx < start + p.len) {
        const from = toks[start].a, to = toks[start + p.len - 1].b;
        return text.slice(from, to + 1).replace(/\s+/g, ' ');
      }
    }
    return null;
  },

  _wordSheetEl() {
    if (this._lookupEl && document.body.contains(this._lookupEl)) return this._lookupEl;
    const wrap = document.createElement('div');
    wrap.id = 'word-sheet';
    wrap.setAttribute('data-nolookup', '1');
    wrap.className = 'word-sheet';
    wrap.innerHTML =
      '<div class="ws-mask" data-nolookup="1"></div>'
      + '<div class="ws-card" data-nolookup="1">'
      +   '<div class="ws-head">'
      +     '<span class="ws-word" id="ws-word"></span>'
      +     '<span class="ws-phon" id="ws-phon"></span>'
      +     '<button class="ws-speak" id="ws-speak" title="听读音">🔊</button>'
      +     '<button class="ws-close" id="ws-close" title="关闭">×</button>'
      +   '</div>'
      +   '<div class="ws-zh" id="ws-zh"></div>'
      +   '<div class="ws-note" id="ws-note"></div>'
      +   '<div class="ws-forms" id="ws-forms"></div>'
      + '</div>';
    document.body.appendChild(wrap);
    const self = this;
    wrap.querySelector('.ws-mask').addEventListener('click', function() { self._closeWordSheet(); });
    wrap.querySelector('#ws-close').addEventListener('click', function() { self._closeWordSheet(); });
    wrap.querySelector('#ws-speak').addEventListener('click', function() {
      // v230：查词读音统一走同源 /api/tts 的默认音色（Azure 外教腔女声 /
      // 静态预生成 mp3）。以前点名 cf，那条会绕开静态表、现场合成更慢，
      // 而且和点开时自动读出来的那一声不是同一个嗓子。
      if (self._lookupWord) self.speak(self._lookupWord);
    });
    this._lookupEl = wrap;
    return wrap;
  },

  _closeWordSheet() {
    if (this._lookupEl) this._lookupEl.classList.remove('show');
  },

  async _openWordSheet(word) {
    const el = this._wordSheetEl();
    this._lookupWord = word.toLowerCase();
    el.querySelector('#ws-word').textContent = word;
    el.querySelector('#ws-phon').textContent = '';
    // v192（家长 2026-11-11）：「解释还是正在查询，还需要从云端调数据」。
    // 本地静态词典 + 短语表都是同步的，先把中文摆上再去 await —— 屏幕
    // 上连一帧「正在查…」都不该出现。只有真·课外新词才保留网络兜底。
    const quickPh = (typeof WordHelp !== 'undefined' && WordHelp.phraseInfo)
      ? WordHelp.phraseInfo(word) : null;
    const quick = quickPh ? null : (Api.dictLocal ? Api.dictLocal(word) : null);
    if (quickPh && quickPh.zh) {
      el.querySelector('#ws-zh').textContent = quickPh.zh;
    } else if (quick && quick.zh) {
      el.querySelector('#ws-zh').textContent = quick.zh;
      if (quick.phon) el.querySelector('#ws-phon').textContent = '/' + quick.phon + '/';
    } else {
      el.querySelector('#ws-zh').innerHTML = '<span class="ws-loading">正在查…</span>';
    }
    const noteEl = el.querySelector('#ws-note');
    const formsEl = el.querySelector('#ws-forms');
    if (noteEl) { noteEl.className = 'ws-note'; noteEl.innerHTML = ''; }
    if (formsEl) { formsEl.className = 'ws-forms'; formsEl.innerHTML = ''; }
    el.classList.add('show');

    // ===== v143：先问本地那两张表 =====
    // ① 整个词是不是固定搭配（giving up / gave up / look after…）
    const ph = (typeof WordHelp !== 'undefined') ? WordHelp.phraseInfo(word) : null;
    if (ph) {
      // 短语整体读、整体解释。孩子点 giving 也拿到 give up —— 不再只给 "give"
      // 或半截 "giving"，那样他根本看不出这是一个搭配。
      this._lookupWord = ph.en.toLowerCase();
      el.querySelector('#ws-word').textContent = ph.en;
      if (noteEl) {
        noteEl.className = 'ws-note show';
        noteEl.innerHTML = '🔗 <b>固定搭配（短语）</b>'
          + (ph.surface && ph.surface.toLowerCase() !== ph.en.toLowerCase()
              ? '：这里是 <b>' + this._escHtml(ph.surface) + '</b>，来自 <b>' + this._escHtml(ph.en) + '</b>' : '');
      }
      el.querySelector('#ws-zh').textContent = ph.zh;
      // v172「点开就自己说出来」；v230：不再用本机语音先凑一声，统一走
      // 同源 /api/tts 的高质量音色（静态 mp3 / Azure 外教腔）。v229 起播
      // 已在手势内同步发起，点下去照样立刻响。
      if (this._speakPhraseNow) this._speakPhraseNow(ph.en);
      else this.speak(ph.en);
      const binfo0 = await Api.dict(ph.en.split(' ')[0]).catch(function () { return null; });
      if (this._lookupWord !== ph.en.toLowerCase()) return;
      if (binfo0 && binfo0.phon) el.querySelector('#ws-phon').textContent = '/' + binfo0.phon + '/';
      return;
    }

    // ② 点的是变形（felt / went / children / better）→ 先说清它是谁的什么形
    const inf = (typeof WordHelp !== 'undefined') ? WordHelp.inflectionOf(word) : null;
    // ③ 点的是原型 → 顺手把它的各种变形列出来
    const forms = (typeof WordHelp !== 'undefined') ? WordHelp.formsOf(word) : [];

    // 点词即读：孩子点这个词多半就是不认识，先让他听见怎么念。
    // v230：去掉设备内建 speechSynthesis（家长嫌音色难听），统一走同源
    // /api/tts 的高质量音色；v229 起播已在手势内同步发起，不用再等网络。
    // 字母仍由 worker 转发有道（v91 红线不变）。
    if (this._speakWordInstant) this._speakWordInstant(word);
    else this.speak(word);

    const info = await Api.dict(word);
    if (this._lookupWord !== word.toLowerCase()) return;   // 已经点了别的词

    // 变形词：同时把原型的意思也取回来。felt 这种词，词典只给"毛毡"，
    // 孩子要的其实是 feel（感觉）—— 原型的意思才是他真正要找的。
    let baseInfo = null;
    if (inf) {
      baseInfo = await Api.dict(inf.base).catch(function () { return null; });
      if (this._lookupWord !== word.toLowerCase()) return;
    }

    if (info && info.phon) el.querySelector('#ws-phon').textContent = '/' + info.phon + '/';
    else if (baseInfo && baseInfo.phon) el.querySelector('#ws-phon').textContent = '/' + baseInfo.phon + '/';

    if (inf) {
      if (noteEl) {
        noteEl.className = 'ws-note show';
        noteEl.innerHTML = '📌 这是 <b>' + this._escHtml(inf.base) + '</b> 的'
          + inf.labels.join(' / ') + '，意思是「'
          + this._escHtml(this._shortZh((baseInfo && baseInfo.zh) || '')) + '」';
      }
      // 释义优先给原型的意思；词典对变形词的解释里常夹着一堆无关义项。
      const baseZh = (baseInfo && baseInfo.zh) ? baseInfo.zh : '';
      el.querySelector('#ws-zh').textContent = baseZh || (info && info.zh) || '';
      // 原型还有别的变形，一并列出来（felt 的现在分词 feeling 之类）
      const baseForms = (typeof WordHelp !== 'undefined') ? WordHelp.formsOf(inf.base) : [];
      if (baseForms.length && formsEl) {
        formsEl.className = 'ws-forms show';
        formsEl.innerHTML = '<b style="color:var(--text)">' + this._escHtml(inf.base) + '</b> 的变化：'
          + baseForms.map(f => '<span class="ws-form-tag">' + f.label + ' <em>' + this._escHtml(f.word) + '</em></span>').join('');
      }
      if (!baseZh && !(info && info.zh)) {
        el.querySelector('#ws-zh').innerHTML = '<span class="ws-none">暂时查不到中文意思，点 🔊 听读音</span>';
      }
      return;
    }

    if (info && info.zh) {
      el.querySelector('#ws-zh').textContent = info.zh;
    } else {
      el.querySelector('#ws-zh').innerHTML = '<span class="ws-none">暂时查不到中文意思，点 🔊 听读音</span>';
    }
    if (forms.length && formsEl) {
      formsEl.className = 'ws-forms show';
      formsEl.innerHTML = '这个词的变化：'
        + forms.map(f => '<span class="ws-form-tag">' + f.label + ' <em>' + this._escHtml(f.word) + '</em></span>').join('');
    }
  },

};

// ===== v198：把顶层 const / let 全局桥到 window ==========================
// game.js 是独立模块（排在 app.js 之前加载），运行时读的是 window.App /
// window.Api / window.HOMEWORK_DATA / window.WordHelp。经典脚本里顶层
// const / let 只进「全局词法环境」，**不会**变成 window 的属性 —— 所以这
// 四个一直是 undefined：老师试玩被当成"没打卡"只给 30 秒、积分报不上云、
// 全班榜拉不到、大厅「去完成今日作业」点了没反应。必须在 App.init() 之前
// 挂好：自动登录时 init 会同步渲染一次，刷新正好停在游戏页就靠这一下。
if (typeof window !== 'undefined') {
  window.App = App;
  try { if (typeof Api !== 'undefined') window.Api = Api; } catch (e) {}
  try { if (typeof WordHelp !== 'undefined') window.WordHelp = WordHelp; } catch (e) {}
  try { if (typeof HOMEWORK_DATA !== 'undefined') window.HOMEWORK_DATA = HOMEWORK_DATA; } catch (e) {}
  // v227：Recorder 是 const，经典脚本里不会自动挂到 window —— 而 index.html
  // 的 __safeReload 一直用 window.Recorder 判断"正在录音"，等于这层保护
  // 从来没生效过。补上桥接，刷新看门狗才真的看得见录音状态。
  try { if (typeof Recorder !== 'undefined') window.Recorder = Recorder; } catch (e) {}
}

// v216：统一录音控制条 —— 一次绑定，所有录音入口共用。
// touchstart 上 preventDefault 挡住手机补发的 mousedown/click，click 留作
// 老内核兜底；_recDockTap 自己先收回调，重复触发也只会停一次。
(function () {
  var stop = document.getElementById('rec-dock-stop');
  if (!stop) return;
  var tap = function (e) { if (e && e.preventDefault) e.preventDefault(); App._recDockTap(e); };
  stop.addEventListener('touchstart', tap, { passive: false });
  stop.addEventListener('mousedown', tap);
  stop.addEventListener('click', tap);
})();

// Init
App.init();
// v142：脚本改成了 defer —— 登录页会在 app.js 下载/解析完之前就显示出来。
// 这个标记让登录按钮知道"点下去有没有人接"：还没就绪就提示等一下，
// 而不是抛 ReferenceError 让人以为按钮坏了。
window.__appReady = true;

// ===== 点词秒出读音（v163 引入，v230 换音色）============================
// v163 为了让「点下去就响」用设备内建 speechSynthesis 先凑一声，
// 家长 2026-11-26 明确反馈「这个语音不好听，换成别的语音」：手机自带
// 英文合成又硬又平，微信 / UC 内核还常挑到最差的那个 voice。
// v230 彻底去掉内建合成，查词链路（点开自动读 + 🔊 重听）统一走同源
// /api/tts 的高质量音色：
//   · 固定课程词命中静态预生成 mp3，边缘直出；
//   · 其余走 Azure 外教腔女声，响应 immutable 一年缓存；
//   · v229 已把起播改成手势内同步发起，点下去照样立刻出声，不再需要
//     「本机先凑一声、1.2 秒后再落回网络」这条拐弯。
// 想换童声 / 男声时，给这里的 App.speak 传 { voice: 'f1' } 之类的角色
// 参数即可（worker 的 TTS_VOICES_EN 里有 Ana / Andrew / Brian 等），
// 不用再动别处。
App._speakWordInstant = function (word) {
  const w = String(word || '').trim();
  if (!w) return;
  App.speak(w);
};

// v172 引入，v230 统一音色：短语点开同样不再用本机语音凑一声。
// speak() 自己会先查本地预取 blob，命中就是瞬时起播；没命中直接同源
// URL 同步播放，浏览器 immutable 缓存兜着，第二次点就是秒响。
App._speakPhraseNow = function (text) {
  const t = String(text || '').trim();
  if (!t) return;
  App.speak(t);
};

// 点词查义：全局代理，页面上任何英文单词点一下都有音标、中文意思和读音。
// 挂一次就够，跟路由/渲染无关。
App._initWordLookup();

// Preload voices (some browsers need this)
if (window.speechSynthesis) {
  // Trigger voice loading
  window.speechSynthesis.getVoices();
  window.speechSynthesis.onvoiceschanged = function() {
    if (App && App.state) {
      App.state.voices = window.speechSynthesis.getVoices();
    }
  };
  // Retry loading voices
  setTimeout(function() { window.speechSynthesis.getVoices(); }, 500);
  setTimeout(function() { window.speechSynthesis.getVoices(); }, 1500);
}
