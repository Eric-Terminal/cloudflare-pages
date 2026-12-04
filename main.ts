type Stage = "cf-1" | "cf-2" | "google-1" | "google-2" | "google-3" | "final-mockery";
type MessageTone = "ok" | "warn" | "info";
type ThemeMode = "light" | "night";
type MotionProfile = "standard" | "balanced";
type Language = "zh" | "en";

interface StageCopy {
  chip: string;
  title: string;
  subtitle: string;
  helper: string;
}

interface LocaleCopy {
  htmlLang: string;
  pageTitle: string;
  captchaAreaLabel: string;
  themeToggleToLight: string;
  themeToggleToNight: string;
  audioOn: string;
  audioOff: string;
  loadSecurityMessage: string;
  missingNodeError: (id: string) => string;
  missingButtonError: (id: string) => string;
  turnstileScriptLoadError: string;
  recaptchaScriptLoadError: string;
  turnstileLoading: (currentAttempt: number, totalAttempts: number) => string;
  turnstileNetworkRestricted: string;
  turnstileLoadRetryExceeded: (reason: string, maxRetries: number) => string;
  turnstileLoadRetrying: (nextAttempt: number, totalAttempts: number) => string;
  turnstileInitRetryExceeded: (maxRetries: number) => string;
  turnstileInitRetrying: (nextAttempt: number, totalAttempts: number) => string;
  turnstileLoadTimeout: string;
  recaptchaLoading: (currentAttempt: number, totalAttempts: number) => string;
  recaptchaNetworkRestricted: string;
  recaptchaLoadRetryExceeded: (reason: string, maxRetries: number) => string;
  recaptchaLoadRetrying: (nextAttempt: number, totalAttempts: number) => string;
  recaptchaInitRetryExceeded: (maxRetries: number) => string;
  recaptchaInitRetrying: (nextAttempt: number, totalAttempts: number) => string;
  recaptchaLoadTimeout: string;
  turnstileSuccessMessage: string;
  turnstileEscalationMessage: string;
  recaptchaSuccessMessage: string;
  recaptchaNeedMoreMessage: string;
  finalChip: string;
  finalTitle: string;
  finalLines: [string, string, string, string];
  stageCopy: Record<Exclude<Stage, "final-mockery">, StageCopy>;
}

const THEME_STORAGE_KEY = "eric-terminal-home-theme";
const TURNSTILE_SCRIPT_ID = "turnstile-api-script";
const TURNSTILE_SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstileScriptLoad&render=explicit";
const TURNSTILE_POLL_INTERVAL_MS = 250;
const TURNSTILE_MAX_WAIT_MS = 5000;
const TURNSTILE_MAX_RELOAD_RETRIES = 3;
const TURNSTILE_RETRY_DELAY_MS = 700;
const TURNSTILE_TOTAL_LOAD_ATTEMPTS = TURNSTILE_MAX_RELOAD_RETRIES + 1;
const TURNSTILE_MAX_INIT_RETRIES = 3;
const TURNSTILE_TOTAL_INIT_ATTEMPTS = TURNSTILE_MAX_INIT_RETRIES + 1;
const RECAPTCHA_SCRIPT_ID = "recaptcha-api-script";
const RECAPTCHA_SCRIPT_SRC = "https://www.recaptcha.net/recaptcha/api.js?render=explicit";
const RECAPTCHA_POLL_INTERVAL_MS = 250;
const RECAPTCHA_MAX_WAIT_MS = 5000;
const RECAPTCHA_MAX_RELOAD_RETRIES = 3;
const RECAPTCHA_RETRY_DELAY_MS = 700;
const RECAPTCHA_TOTAL_LOAD_ATTEMPTS = RECAPTCHA_MAX_RELOAD_RETRIES + 1;
const RECAPTCHA_MAX_INIT_RETRIES = 3;
const RECAPTCHA_TOTAL_INIT_ATTEMPTS = RECAPTCHA_MAX_INIT_RETRIES + 1;
const FINAL_VIDEO_WEBM_URL = "https://assets.ericterminal.com/Rickroll.webm";
const FINAL_VIDEO_MP4_FALLBACK_URL = "./rick.mp4";

interface TurnstileAPI {
  render: (
    container: string,
    options: { sitekey: string; callback: (token: string) => void }
  ) => string;
  reset: (widgetId?: string) => void;
}

interface ReCaptchaAPI {
  render: (
    container: string,
    options: { sitekey: string; callback: (token: string) => void }
  ) => number;
  reset: (widgetId: number) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileAPI;
    grecaptcha?: ReCaptchaAPI;
    onTurnstileScriptLoad: () => void;
    __turnstileReadyEventFired?: boolean;
  }
}

const LOCALE_COPY: Record<Language, LocaleCopy> = {
  zh: {
    htmlLang: "zh-CN",
    pageTitle: "Eric-Terminal的个人主页",
    captchaAreaLabel: "验证区域",
    themeToggleToLight: "切换为日间主题",
    themeToggleToNight: "切换为夜间主题",
    audioOn: "开启声音",
    audioOff: "关闭声音",
    loadSecurityMessage: "安全组件加载中，请稍候...",
    missingNodeError: (id: string) => `页面缺少关键节点：${id}`,
    missingButtonError: (id: string) => `页面缺少按钮节点：${id}`,
    turnstileScriptLoadError: "Turnstile 脚本加载失败",
    recaptchaScriptLoadError: "reCAPTCHA 脚本加载失败",
    turnstileLoading: (currentAttempt: number, totalAttempts: number) =>
      `Turnstile 安全组件加载中（第 ${currentAttempt}/${totalAttempts} 次尝试），请稍候...`,
    turnstileNetworkRestricted: "Turnstile 安全组件受网络限制",
    turnstileLoadRetryExceeded: (reason: string, maxRetries: number) => `${reason}，已重试 ${maxRetries} 次后自动跳过该步骤。`,
    turnstileLoadRetrying: (nextAttempt: number, totalAttempts: number) =>
      `Turnstile 加载异常，正在准备第 ${nextAttempt}/${totalAttempts} 次尝试...`,
    turnstileInitRetryExceeded: (maxRetries: number) =>
      `Turnstile 组件初始化失败，已重试 ${maxRetries} 次后自动跳过该步骤。`,
    turnstileInitRetrying: (nextAttempt: number, totalAttempts: number) =>
      `Turnstile 组件初始化异常，正在准备第 ${nextAttempt}/${totalAttempts} 次尝试...`,
    turnstileLoadTimeout: "Turnstile 加载超时（5 秒）",
    recaptchaLoading: (currentAttempt: number, totalAttempts: number) =>
      `Google 验证组件加载中（第 ${currentAttempt}/${totalAttempts} 次尝试），请稍候...`,
    recaptchaNetworkRestricted: "Google 验证组件受网络限制",
    recaptchaLoadRetryExceeded: (reason: string, maxRetries: number) => `${reason}，已重试 ${maxRetries} 次后自动跳过该步骤。`,
    recaptchaLoadRetrying: (nextAttempt: number, totalAttempts: number) =>
      `Google 验证加载异常，正在准备第 ${nextAttempt}/${totalAttempts} 次尝试...`,
    recaptchaInitRetryExceeded: (maxRetries: number) =>
      `Google 验证组件初始化失败，已重试 ${maxRetries} 次后自动跳过该步骤。`,
    recaptchaInitRetrying: (nextAttempt: number, totalAttempts: number) =>
      `Google 验证组件初始化异常，正在准备第 ${nextAttempt}/${totalAttempts} 次尝试...`,
    recaptchaLoadTimeout: "Google 验证加载超时（5 秒）",
    turnstileSuccessMessage: "✓ 验证成功，正在进行安全复核...",
    turnstileEscalationMessage: "检测到环境异常，需追加验证...",
    recaptchaSuccessMessage: "✓ 图像识别通过，正在校验置信度...",
    recaptchaNeedMoreMessage: "置信度不足，请继续完成下一轮验证...",
    finalChip: "访问拒绝",
    finalTitle: "你被耍了",
    finalLines: [
      "恭喜你完成了五轮验证，但这里从来没有放行入口。",
      "你刚刚点过的每一个验证码，都只是流程演出的一部分。",
      "下次看到“验证进度 98%”，记得先怀疑一下页面动机。",
      "后面补的：个人主页是真懒得写（骗你的我UI换了3次差不多100次代码提交但是坑人没有变过），但是有个真博客可以看看 <a href=\"https://blog.ericterminal.com\" target=\"_blank\" style=\"color: #8ab7ff; text-decoration: underline;\">blog.ericterminal.com</a>，<a href=\"/pgp/\" style=\"color: #8ab7ff; text-decoration: underline;\">PGP 公钥</a>也在这里，这个真的没有诈骗了",
    ],
    stageCopy: {
      "cf-1": {
        chip: "安全网关",
        title: "Eric-Terminal的个人主页",
        subtitle: "检测到当前会话存在风险特征，请先完成一次行为验证。",
        helper: "通常仅需一次验证，完成后系统将自动处理后续流程。",
      },
      "cf-2": {
        chip: "二次校验",
        title: "继续验证",
        subtitle: "网络环境命中轻度风险标记，需要额外的 Turnstile 验证。",
        helper: "完成本轮后将自动切换到最终验证方式。",
      },
      "google-1": {
        chip: "高级验证",
        title: "图像识别校验",
        subtitle: "系统已切换为 Google reCAPTCHA，请按提示完成图像选择。",
        helper: "建议按图中要求精确选择，通常 1 至 2 组即可通过。",
      },
      "google-2": {
        chip: "进度 66%",
        title: "核验进行中",
        subtitle: "系统正在交叉校验识别结果，请继续完成下一组。",
        helper: "已接近完成，保持当前验证节奏即可。",
      },
      "google-3": {
        chip: "进度 98%",
        title: "最终校验",
        subtitle: "最后一轮验证正在执行，完成后将进行最终判定。",
        helper: "请耐心完成本轮，系统会自动给出结果。",
      },
    },
  },
  en: {
    htmlLang: "en-US",
    pageTitle: "Eric-Terminal's Homepage",
    captchaAreaLabel: "Verification area",
    themeToggleToLight: "Switch to light theme",
    themeToggleToNight: "Switch to night theme",
    audioOn: "Enable sound",
    audioOff: "Mute sound",
    loadSecurityMessage: "Security component is loading. Please wait...",
    missingNodeError: (id: string) => `Missing required element: ${id}`,
    missingButtonError: (id: string) => `Missing required button element: ${id}`,
    turnstileScriptLoadError: "Failed to load Turnstile script",
    recaptchaScriptLoadError: "Failed to load reCAPTCHA script",
    turnstileLoading: (currentAttempt: number, totalAttempts: number) =>
      `Turnstile security component is loading (attempt ${currentAttempt}/${totalAttempts}). Please wait...`,
    turnstileNetworkRestricted: "Turnstile is blocked by the current network",
    turnstileLoadRetryExceeded: (reason: string, maxRetries: number) =>
      `${reason}. This step was skipped after ${maxRetries} retries.`,
    turnstileLoadRetrying: (nextAttempt: number, totalAttempts: number) =>
      `Turnstile load failed. Preparing attempt ${nextAttempt}/${totalAttempts}...`,
    turnstileInitRetryExceeded: (maxRetries: number) =>
      `Turnstile initialization failed. This step was skipped after ${maxRetries} retries.`,
    turnstileInitRetrying: (nextAttempt: number, totalAttempts: number) =>
      `Turnstile initialization failed. Preparing attempt ${nextAttempt}/${totalAttempts}...`,
    turnstileLoadTimeout: "Turnstile loading timed out (5 seconds)",
    recaptchaLoading: (currentAttempt: number, totalAttempts: number) =>
      `Google verification component is loading (attempt ${currentAttempt}/${totalAttempts}). Please wait...`,
    recaptchaNetworkRestricted: "Google verification component is blocked by the current network",
    recaptchaLoadRetryExceeded: (reason: string, maxRetries: number) =>
      `${reason}. This step was skipped after ${maxRetries} retries.`,
    recaptchaLoadRetrying: (nextAttempt: number, totalAttempts: number) =>
      `Google verification load failed. Preparing attempt ${nextAttempt}/${totalAttempts}...`,
    recaptchaInitRetryExceeded: (maxRetries: number) =>
      `Google verification initialization failed. This step was skipped after ${maxRetries} retries.`,
    recaptchaInitRetrying: (nextAttempt: number, totalAttempts: number) =>
      `Google verification initialization failed. Preparing attempt ${nextAttempt}/${totalAttempts}...`,
    recaptchaLoadTimeout: "Google verification loading timed out (5 seconds)",
    turnstileSuccessMessage: "✓ Verification passed. Running security review...",
    turnstileEscalationMessage: "Environment anomaly detected. Additional verification is required...",
    recaptchaSuccessMessage: "✓ Image recognition passed. Verifying confidence...",
    recaptchaNeedMoreMessage: "Confidence is insufficient. Please complete another round...",
    finalChip: "Access Denied",
    finalTitle: "You got played",
    finalLines: [
      "You cleared five rounds, but there was never an allow path.",
      "Every captcha you clicked was just part of the show.",
      "Next time you see \"Verification 98%\", question the page motive first.",
      "P.S. I'm too lazy to build a real homepage (just kidding, I redesigned the UI 3 times and made about 100 commits, but the trolling never changed), but there is a real blog you can check out: <a href=\"https://blog.ericterminal.com\" target=\"_blank\" style=\"color: #8ab7ff; text-decoration: underline;\">blog.ericterminal.com</a>, plus my <a href=\"/pgp/\" style=\"color: #8ab7ff; text-decoration: underline;\">PGP public keys</a>. No scam this time, seriously.",
    ],
    stageCopy: {
      "cf-1": {
        chip: "Security Gateway",
        title: "Eric-Terminal's Homepage",
        subtitle: "Risk signals were detected in this session. Please complete one behavior check first.",
        helper: "It usually takes one check, then the system handles the rest automatically.",
      },
      "cf-2": {
        chip: "Secondary Check",
        title: "Continue Verification",
        subtitle: "Your network hit a low-risk marker, so an additional Turnstile check is required.",
        helper: "After this round, the final verification mode will load automatically.",
      },
      "google-1": {
        chip: "Advanced Check",
        title: "Image Recognition",
        subtitle: "The system switched to Google reCAPTCHA. Follow the prompt and choose matching images.",
        helper: "Precise selections usually pass within one or two groups.",
      },
      "google-2": {
        chip: "Progress 66%",
        title: "Review In Progress",
        subtitle: "The system is cross-checking recognition results. Please continue with the next group.",
        helper: "You are close to completion. Keep the current verification rhythm.",
      },
      "google-3": {
        chip: "Progress 98%",
        title: "Final Review",
        subtitle: "The last verification round is running and the final decision will follow.",
        helper: "Please finish this round. The system will show the final result automatically.",
      },
    },
  },
};

class VerifyLandingPage {
  private readonly cfSiteKey = "0x4AAAAAAB8gIz-w588B8gQ-";
  private readonly googleSiteKey = "6Lf2dvYrAAAAAI4-JSRGx_0Cp4keDrsxgLsbfBSm";
  private readonly language: Language;
  private readonly copy: LocaleCopy;

  private stage: Stage = "cf-1";
  private turnstileReady = false;
  private turnstileWidgetId: string | undefined;
  private turnstileWaitTimer: number | undefined;
  private turnstileFallbackTimeout: number | undefined;
  private turnstileRetryTimer: number | undefined;
  private turnstileInitRetryTimer: number | undefined;
  private turnstileScriptPromise: Promise<void> | null = null;
  private turnstileRetryCount = 0;
  private turnstileInitRetryCount = 0;
  private turnstileAttemptToken = 0;
  private recaptchaWidgetId: number | undefined;
  private recaptchaWaitTimer: number | undefined;
  private recaptchaFallbackTimeout: number | undefined;
  private recaptchaRetryTimer: number | undefined;
  private recaptchaInitRetryTimer: number | undefined;
  private recaptchaScriptPromise: Promise<void> | null = null;
  private recaptchaRetryCount = 0;
  private recaptchaInitRetryCount = 0;
  private recaptchaAttemptToken = 0;
  private preloadedVideo: HTMLVideoElement | null = null;
  private themeMode: ThemeMode = "light";
  private motionProfile: MotionProfile = "standard";
  private tiltBounds: DOMRect | null = null;
  private tiltRafId: number | null = null;
  private pointerX = 0;
  private pointerY = 0;
  private hasPendingPointer = false;
  private lastTiltX = 0;
  private lastTiltY = 0;
  private lastSpotX = 50;
  private lastSpotY = 35;

  private readonly body: HTMLElement;
  private readonly card: HTMLElement;
  private readonly stageChip: HTMLElement;
  private readonly titleEl: HTMLElement;
  private readonly subtitleEl: HTMLElement;
  private readonly helperEl: HTMLElement;
  private readonly messageEl: HTMLElement;
  private readonly captchaArea: HTMLElement;
  private readonly turnstileContainer: HTMLElement;
  private readonly recaptchaContainer: HTMLElement;
  private readonly particleLayer: HTMLElement;
  private readonly themeToggleButton: HTMLButtonElement;
  private finalThemeToggleButton: HTMLButtonElement | null = null;

  constructor() {
    this.language = this.detectLanguage();
    this.copy = LOCALE_COPY[this.language];

    this.body = document.body;
    this.card = this.mustGetById("main-container");
    this.stageChip = this.mustGetById("stage-chip");
    this.titleEl = this.mustGetById("title");
    this.subtitleEl = this.mustGetById("subtitle");
    this.helperEl = this.mustGetById("helper");
    this.messageEl = this.mustGetById("message");
    this.captchaArea = this.mustGetById("captcha-area");
    this.turnstileContainer = this.mustGetById("turnstile-container");
    this.recaptchaContainer = this.mustGetById("recaptcha-container");
    this.particleLayer = this.mustGetById("particle-layer");
    this.themeToggleButton = this.mustGetButtonById("theme-toggle");

    this.applyLocalizedStaticCopy();
    this.initializeTheme();
    this.initializeMotionProfile();
    this.themeToggleButton.addEventListener("click", this.handleThemeToggle);

    this.bootstrapUIEffects();
    this.setMessage(this.copy.loadSecurityMessage, "info");

    window.addEventListener("turnstile-script-ready", this.handleTurnstileReady);

    if (window.turnstile || window.__turnstileReadyEventFired) {
      this.handleTurnstileReady();
    } else {
      this.renderStage();
    }
  }

  private readonly handleTurnstileReady = (): void => {
    this.turnstileReady = true;
    this.resetTurnstileLoadingState();
    this.renderStage();
  };

  private detectLanguage(): Language {
    const queryLanguage = this.readLanguageFromQuery();
    if (queryLanguage) {
      return queryLanguage;
    }

    const candidateLanguages: string[] = [...(navigator.languages ?? [])];
    if (navigator.language) {
      candidateLanguages.push(navigator.language);
    }

    for (const candidate of candidateLanguages) {
      const parsedLanguage = this.parseLanguageTag(candidate);
      if (parsedLanguage) {
        return parsedLanguage;
      }
    }

    return "zh";
  }

  private readLanguageFromQuery(): Language | null {
    const params = new URLSearchParams(window.location.search);
    return this.parseLanguageTag(params.get("lang"));
  }

  private parseLanguageTag(value: string | null | undefined): Language | null {
    if (!value) {
      return null;
    }

    const normalized = value.trim().toLowerCase();
    if (normalized.startsWith("zh")) {
      return "zh";
    }

    if (normalized.startsWith("en")) {
      return "en";
    }

    return null;
  }

  private applyLocalizedStaticCopy(): void {
    document.documentElement.lang = this.copy.htmlLang;
    document.title = this.copy.pageTitle;
    this.captchaArea.setAttribute("aria-label", this.copy.captchaAreaLabel);
  }

  private mustGetById(id: string): HTMLElement {
    const element = document.getElementById(id);
    if (!element) {
      throw new Error(this.copy.missingNodeError(id));
    }
    return element;
  }

  private mustGetButtonById(id: string): HTMLButtonElement {
    const element = document.getElementById(id);
    if (!(element instanceof HTMLButtonElement)) {
      throw new Error(this.copy.missingButtonError(id));
    }
    return element;
  }

  private initializeTheme(): void {
    const storedTheme = this.readStoredTheme();
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme: ThemeMode = storedTheme ?? (prefersDark ? "night" : "light");

    this.applyTheme(initialTheme, false);
  }

  private readStoredTheme(): ThemeMode | null {
    try {
      const value = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (value === "light" || value === "night") {
        return value;
      }
    } catch {
      return null;
    }

    return null;
  }

  private initializeMotionProfile(): void {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
    const lowConcurrency =
      typeof navigator.hardwareConcurrency === "number" &&
      navigator.hardwareConcurrency > 0 &&
      navigator.hardwareConcurrency <= 6;
    const deviceMemory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    const lowMemory = typeof deviceMemory === "number" && deviceMemory <= 8;
    const shouldBalanceMotion = prefersReducedMotion || coarsePointer || lowConcurrency || lowMemory;

    this.motionProfile = shouldBalanceMotion ? "balanced" : "standard";
    this.body.classList.toggle("motion-balanced", shouldBalanceMotion);
  }

  private readonly handleThemeToggle = (): void => {
    const nextTheme: ThemeMode = this.themeMode === "light" ? "night" : "light";
    this.applyTheme(nextTheme, true);
  };

  private applyTheme(theme: ThemeMode, persist: boolean): void {
    this.themeMode = theme;
    const isNight = theme === "night";
    const nextThemeLabel = isNight ? this.copy.themeToggleToLight : this.copy.themeToggleToNight;
    this.body.classList.toggle("theme-night", theme === "night");
    this.applyThemeToggleButtonState(this.themeToggleButton, isNight, nextThemeLabel);
    this.applyThemeToggleButtonState(this.finalThemeToggleButton, isNight, nextThemeLabel);

    if (!persist) {
      return;
    }

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      return;
    }
  }

  private applyThemeToggleButtonState(
    button: HTMLButtonElement | null,
    isNight: boolean,
    nextThemeLabel: string
  ): void {
    if (!button) {
      return;
    }

    button.classList.toggle("is-night", isNight);
    button.setAttribute("aria-pressed", isNight ? "true" : "false");
    button.setAttribute("aria-label", nextThemeLabel);
    button.setAttribute("title", nextThemeLabel);
  }

  private bootstrapUIEffects(): void {
    this.createParticles();
    this.enableCardTilt();
  }

  private createParticles(): void {
    const tones = ["#8ab7ff", "#ffb5df", "#94ffdc", "#c3c8ff"];
    const isBalanced = this.motionProfile === "balanced";
    const count = isBalanced ? 14 : 22;
    const baseDuration = isBalanced ? 11 : 8;
    const durationRange = isBalanced ? 9 : 8;
    const riseMin = isBalanced ? 170 : 180;
    const riseRange = isBalanced ? 55 : 90;
    const driftRange = isBalanced ? 18 : 30;

    for (let index = 0; index < count; index += 1) {
      const particle = document.createElement("span");
      const duration = (baseDuration + Math.random() * durationRange).toFixed(2);
      const delay = (-Math.random() * 12).toFixed(2);
      const size = (2 + Math.random() * 4).toFixed(2);
      const tone = tones[Math.floor(Math.random() * tones.length)] || tones[0];
      const driftX = ((Math.random() - 0.5) * driftRange).toFixed(2);
      const riseDistance = `-${(riseMin + Math.random() * riseRange).toFixed(2)}px`;

      particle.className = "particle";
      particle.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      particle.style.bottom = `${(-15 + Math.random() * 45).toFixed(2)}px`;
      particle.style.setProperty("--duration", `${duration}s`);
      particle.style.setProperty("--delay", `${delay}s`);
      particle.style.setProperty("--size", `${size}px`);
      particle.style.setProperty("--tone", tone);
      particle.style.setProperty("--drift-x", `${driftX}px`);
      particle.style.setProperty("--rise-distance", riseDistance);

      this.particleLayer.appendChild(particle);
    }
  }

  private enableCardTilt(): void {
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    if (!isFinePointer) {
      return;
    }

    const refreshBounds = (): void => {
      this.tiltBounds = this.card.getBoundingClientRect();
    };

    const scheduleTiltUpdate = (): void => {
      if (this.tiltRafId !== null) {
        return;
      }

      this.tiltRafId = window.requestAnimationFrame(() => {
        this.tiltRafId = null;
        this.applyTiltFromPointer();
      });
    };

    this.card.addEventListener("mouseenter", refreshBounds);

    window.addEventListener(
      "pointermove",
      (event: PointerEvent) => {
        if (event.pointerType === "touch") {
          return;
        }

        this.pointerX = event.clientX;
        this.pointerY = event.clientY;
        this.hasPendingPointer = true;
        scheduleTiltUpdate();
      },
      { passive: true }
    );

    window.addEventListener("blur", () => {
      this.hasPendingPointer = false;
      if (this.tiltRafId !== null) {
        window.cancelAnimationFrame(this.tiltRafId);
        this.tiltRafId = null;
      }
      this.resetTilt();
    });
    window.addEventListener("pointerdown", refreshBounds, { passive: true });
    window.addEventListener("resize", refreshBounds, { passive: true });
    window.addEventListener("scroll", refreshBounds, { passive: true });
  }

  private applyTiltFromPointer(): void {
    if (!this.hasPendingPointer) {
      return;
    }

    this.tiltBounds = this.card.getBoundingClientRect();
    const bounds = this.tiltBounds;
    if (!bounds || bounds.width <= 0 || bounds.height <= 0) {
      return;
    }

    const isInsideBounds =
      this.pointerX >= bounds.left &&
      this.pointerX <= bounds.right &&
      this.pointerY >= bounds.top &&
      this.pointerY <= bounds.bottom;
    if (!isInsideBounds) {
      this.resetTilt();
      return;
    }

    const relativeX = this.clamp((this.pointerX - bounds.left) / bounds.width, 0, 1);
    const relativeY = this.clamp((this.pointerY - bounds.top) / bounds.height, 0, 1);
    const rotateY = (relativeX - 0.5) * 8;
    const rotateX = (0.5 - relativeY) * 6;
    const spotX = relativeX * 100;
    const spotY = relativeY * 100;

    const tiltChanged = Math.abs(this.lastTiltX - rotateX) > 0.08 || Math.abs(this.lastTiltY - rotateY) > 0.08;
    const spotChanged = Math.abs(this.lastSpotX - spotX) > 0.8 || Math.abs(this.lastSpotY - spotY) > 0.8;
    if (!tiltChanged && !spotChanged) {
      return;
    }

    this.lastTiltX = rotateX;
    this.lastTiltY = rotateY;
    this.lastSpotX = spotX;
    this.lastSpotY = spotY;

    this.card.classList.add("is-tilting");
    this.card.style.setProperty("--tilt-x", `${rotateX.toFixed(2)}deg`);
    this.card.style.setProperty("--tilt-y", `${rotateY.toFixed(2)}deg`);
    this.card.style.setProperty("--spot-x", `${spotX.toFixed(1)}%`);
    this.card.style.setProperty("--spot-y", `${spotY.toFixed(1)}%`);
  }

  private resetTilt(): void {
    if (
      this.lastTiltX === 0 &&
      this.lastTiltY === 0 &&
      this.lastSpotX === 50 &&
      this.lastSpotY === 35 &&
      !this.card.classList.contains("is-tilting")
    ) {
      return;
    }

    this.lastTiltX = 0;
    this.lastTiltY = 0;
    this.lastSpotX = 50;
    this.lastSpotY = 35;
    this.card.classList.remove("is-tilting");
    this.card.style.setProperty("--tilt-x", "0deg");
    this.card.style.setProperty("--tilt-y", "0deg");
    this.card.style.setProperty("--spot-x", "50%");
    this.card.style.setProperty("--spot-y", "35%");
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
  }

  private renderStage(): void {
    if (this.stage === "final-mockery") {
      this.resetTurnstileLoadingState();
      this.resetRecaptchaLoadingState();
      this.showFinalStage();
      return;
    }

    const stageCopy = this.copy.stageCopy[this.stage];
    this.card.classList.add("is-updating");
    window.setTimeout(() => {
      this.card.classList.remove("is-updating");
    }, 360);

    this.stageChip.textContent = stageCopy.chip;
    this.titleEl.textContent = stageCopy.title;
    this.subtitleEl.textContent = stageCopy.subtitle;
    this.helperEl.textContent = stageCopy.helper;

    switch (this.stage) {
      case "cf-1":
        this.resetRecaptchaLoadingState();
        this.useTurnstileView();
        this.mountOrResetTurnstile();
        break;

      case "cf-2":
        this.resetRecaptchaLoadingState();
        this.useTurnstileView();
        this.mountOrResetTurnstile();
        break;

      case "google-1":
        this.resetTurnstileLoadingState();
        this.useRecaptchaView();
        this.preloadVideo();
        this.mountOrResetRecaptcha();
        break;

      case "google-2":
      case "google-3":
        this.resetTurnstileLoadingState();
        this.useRecaptchaView();
        this.mountOrResetRecaptcha();
        break;

      default:
        break;
    }
  }

  private useTurnstileView(): void {
    this.turnstileContainer.classList.remove("hidden");
    this.recaptchaContainer.classList.add("hidden");
  }

  private useRecaptchaView(): void {
    this.turnstileContainer.classList.add("hidden");
    this.recaptchaContainer.classList.remove("hidden");
  }

  private mountOrResetTurnstile(): void {
    if (!this.turnstileReady || !window.turnstile) {
      this.waitForTurnstile();
      return;
    }

    this.setMessage("", "warn");

    try {
      if (!this.turnstileWidgetId) {
        this.turnstileWidgetId = window.turnstile.render("#turnstile-container", {
          sitekey: this.cfSiteKey,
          callback: (token: string) => this.onTurnstileSuccess(token),
        });
      } else {
        window.turnstile.reset(this.turnstileWidgetId);
      }
    } catch {
      this.handleTurnstileInitFailure();
      return;
    }

    this.resetTurnstileLoadingState();
  }

  private ensureTurnstileScript(): Promise<void> {
    if (window.turnstile) {
      return Promise.resolve();
    }

    if (this.turnstileScriptPromise) {
      return this.turnstileScriptPromise;
    }

    this.turnstileScriptPromise = new Promise<void>((resolve, reject) => {
      const existingScript = document.getElementById(TURNSTILE_SCRIPT_ID);
      if (existingScript instanceof HTMLScriptElement) {
        if (window.turnstile || existingScript.dataset.loaded === "true" || window.__turnstileReadyEventFired) {
          resolve();
          return;
        }
        existingScript.addEventListener(
          "load",
          () => {
            existingScript.dataset.loaded = "true";
            resolve();
          },
          { once: true }
        );
        existingScript.addEventListener("error", () => reject(new Error(this.copy.turnstileScriptLoadError)), {
          once: true,
        });
        return;
      }

      const script = document.createElement("script");
      script.id = TURNSTILE_SCRIPT_ID;
      script.src = TURNSTILE_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        script.dataset.loaded = "true";
        resolve();
      };
      script.onerror = () => reject(new Error(this.copy.turnstileScriptLoadError));
      document.head.appendChild(script);
    }).catch((error: unknown) => {
      this.turnstileScriptPromise = null;
      throw error;
    });

    return this.turnstileScriptPromise;
  }

  private reloadTurnstileScript(): Promise<void> {
    this.turnstileReady = false;
    window.__turnstileReadyEventFired = false;
    this.turnstileScriptPromise = null;
    const existingScript = document.getElementById(TURNSTILE_SCRIPT_ID);
    if (existingScript instanceof HTMLScriptElement) {
      existingScript.remove();
    }
    return this.ensureTurnstileScript();
  }

  private waitForTurnstile(): void {
    if (this.turnstileWaitTimer !== undefined) {
      return;
    }

    this.clearTurnstileInitRetryTimer();
    this.turnstileInitRetryCount = 0;
    this.turnstileRetryCount = 0;
    this.startTurnstileLoadAttempt(false);

    this.turnstileWaitTimer = window.setInterval(() => {
      if (window.turnstile) {
        this.turnstileReady = true;
        this.resetTurnstileLoadingState();
        this.renderStage();
      }
    }, TURNSTILE_POLL_INTERVAL_MS);
  }

  private startTurnstileLoadAttempt(forceReload: boolean): void {
    if (window.turnstile || !this.isTurnstileStage()) {
      return;
    }

    const currentAttempt = this.turnstileRetryCount + 1;
    this.setMessage(this.copy.turnstileLoading(currentAttempt, TURNSTILE_TOTAL_LOAD_ATTEMPTS), "info");

    const attemptToken = ++this.turnstileAttemptToken;
    this.startTurnstileFallbackTimeout(attemptToken);

    const loadPromise = forceReload ? this.reloadTurnstileScript() : this.ensureTurnstileScript();
    void loadPromise.catch(() => {
      this.handleTurnstileLoadAttemptFailure(attemptToken, this.copy.turnstileNetworkRestricted);
    });
  }

  private handleTurnstileLoadAttemptFailure(attemptToken: number, reason: string): void {
    if (attemptToken !== this.turnstileAttemptToken || window.turnstile || !this.isTurnstileStage()) {
      return;
    }

    this.turnstileAttemptToken += 1;
    this.clearTurnstileFallbackTimeout();

    if (this.turnstileRetryCount >= TURNSTILE_MAX_RELOAD_RETRIES) {
      this.handleTurnstileUnavailable(this.copy.turnstileLoadRetryExceeded(reason, TURNSTILE_MAX_RELOAD_RETRIES));
      return;
    }

    this.turnstileRetryCount += 1;
    const nextAttempt = this.turnstileRetryCount + 1;
    this.setMessage(this.copy.turnstileLoadRetrying(nextAttempt, TURNSTILE_TOTAL_LOAD_ATTEMPTS), "info");
    this.clearTurnstileRetryTimer();
    this.turnstileRetryTimer = window.setTimeout(() => {
      this.turnstileRetryTimer = undefined;
      this.startTurnstileLoadAttempt(true);
    }, TURNSTILE_RETRY_DELAY_MS);
  }

  private handleTurnstileInitFailure(): void {
    if (!this.isTurnstileStage()) {
      return;
    }

    if (this.turnstileInitRetryCount >= TURNSTILE_MAX_INIT_RETRIES) {
      this.handleTurnstileUnavailable(this.copy.turnstileInitRetryExceeded(TURNSTILE_MAX_INIT_RETRIES));
      return;
    }

    this.turnstileInitRetryCount += 1;
    const nextAttempt = this.turnstileInitRetryCount + 1;
    this.setMessage(this.copy.turnstileInitRetrying(nextAttempt, TURNSTILE_TOTAL_INIT_ATTEMPTS), "info");
    this.clearTurnstileInitRetryTimer();
    this.turnstileInitRetryTimer = window.setTimeout(() => {
      this.turnstileInitRetryTimer = undefined;
      if (!this.isTurnstileStage()) {
        return;
      }
      this.mountOrResetTurnstile();
    }, TURNSTILE_RETRY_DELAY_MS);
  }

  private clearTurnstileWaitTimer(): void {
    if (this.turnstileWaitTimer === undefined) {
      return;
    }

    window.clearInterval(this.turnstileWaitTimer);
    this.turnstileWaitTimer = undefined;
  }

  private startTurnstileFallbackTimeout(attemptToken: number): void {
    this.clearTurnstileFallbackTimeout();
    this.turnstileFallbackTimeout = window.setTimeout(() => {
      this.turnstileFallbackTimeout = undefined;
      this.handleTurnstileLoadAttemptFailure(attemptToken, this.copy.turnstileLoadTimeout);
    }, TURNSTILE_MAX_WAIT_MS);
  }

  private clearTurnstileFallbackTimeout(): void {
    if (this.turnstileFallbackTimeout === undefined) {
      return;
    }

    window.clearTimeout(this.turnstileFallbackTimeout);
    this.turnstileFallbackTimeout = undefined;
  }

  private clearTurnstileRetryTimer(): void {
    if (this.turnstileRetryTimer === undefined) {
      return;
    }

    window.clearTimeout(this.turnstileRetryTimer);
    this.turnstileRetryTimer = undefined;
  }

  private clearTurnstileInitRetryTimer(): void {
    if (this.turnstileInitRetryTimer === undefined) {
      return;
    }

    window.clearTimeout(this.turnstileInitRetryTimer);
    this.turnstileInitRetryTimer = undefined;
  }

  private resetTurnstileLoadingState(): void {
    this.clearTurnstileWaitTimer();
    this.clearTurnstileFallbackTimeout();
    this.clearTurnstileRetryTimer();
    this.clearTurnstileInitRetryTimer();
    this.turnstileRetryCount = 0;
    this.turnstileInitRetryCount = 0;
    this.turnstileAttemptToken += 1;
  }

  private isTurnstileStage(): boolean {
    return this.stage === "cf-1" || this.stage === "cf-2";
  }

  private handleTurnstileUnavailable(message: string): void {
    this.turnstileReady = false;
    this.resetTurnstileLoadingState();

    if (!this.isTurnstileStage()) {
      return;
    }

    this.setMessage(message, "warn");
    window.setTimeout(() => {
      if (!this.isTurnstileStage()) {
        return;
      }
      this.stage = "google-1";
      this.renderStage();
    }, 900);
  }

  private mountOrResetRecaptcha(): void {
    if (!window.grecaptcha) {
      this.waitForRecaptcha();
      return;
    }

    this.setMessage("", "warn");

    try {
      if (this.recaptchaWidgetId === undefined) {
        this.recaptchaWidgetId = window.grecaptcha.render("recaptcha-container", {
          sitekey: this.googleSiteKey,
          callback: (token: string) => this.onRecaptchaSuccess(token),
        });
      } else {
        window.grecaptcha.reset(this.recaptchaWidgetId);
      }
    } catch {
      this.handleRecaptchaInitFailure();
      return;
    }

    this.resetRecaptchaLoadingState();
  }

  private ensureRecaptchaScript(): Promise<void> {
    if (window.grecaptcha) {
      return Promise.resolve();
    }

    if (this.recaptchaScriptPromise) {
      return this.recaptchaScriptPromise;
    }

    this.recaptchaScriptPromise = new Promise<void>((resolve, reject) => {
      const existingScript = document.getElementById(RECAPTCHA_SCRIPT_ID);
      if (existingScript instanceof HTMLScriptElement) {
        if (window.grecaptcha || existingScript.dataset.loaded === "true") {
          resolve();
          return;
        }
        existingScript.addEventListener("load", () => resolve(), { once: true });
        existingScript.addEventListener("error", () => reject(new Error(this.copy.recaptchaScriptLoadError)), {
          once: true,
        });
        return;
      }

      const script = document.createElement("script");
      script.id = RECAPTCHA_SCRIPT_ID;
      script.src = RECAPTCHA_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      script.onload = () => {
        script.dataset.loaded = "true";
        resolve();
      };
      script.onerror = () => reject(new Error(this.copy.recaptchaScriptLoadError));
      document.head.appendChild(script);
    }).catch((error: unknown) => {
      this.recaptchaScriptPromise = null;
      throw error;
    });

    return this.recaptchaScriptPromise;
  }

  private reloadRecaptchaScript(): Promise<void> {
    this.recaptchaScriptPromise = null;
    const existingScript = document.getElementById(RECAPTCHA_SCRIPT_ID);
    if (existingScript instanceof HTMLScriptElement) {
      existingScript.remove();
    }
    return this.ensureRecaptchaScript();
  }

  private waitForRecaptcha(): void {
    if (this.recaptchaWaitTimer !== undefined) {
      return;
    }

    this.clearRecaptchaInitRetryTimer();
    this.recaptchaInitRetryCount = 0;
    this.recaptchaRetryCount = 0;
    this.startRecaptchaLoadAttempt(false);

    this.recaptchaWaitTimer = window.setInterval(() => {
      if (window.grecaptcha) {
        this.resetRecaptchaLoadingState();
        this.renderStage();
      }
    }, RECAPTCHA_POLL_INTERVAL_MS);
  }

  private startRecaptchaLoadAttempt(forceReload: boolean): void {
    if (window.grecaptcha || !this.isGoogleStage()) {
      return;
    }

    const currentAttempt = this.recaptchaRetryCount + 1;
    this.setMessage(this.copy.recaptchaLoading(currentAttempt, RECAPTCHA_TOTAL_LOAD_ATTEMPTS), "info");

    const attemptToken = ++this.recaptchaAttemptToken;
    this.startRecaptchaFallbackTimeout(attemptToken);

    const loadPromise = forceReload ? this.reloadRecaptchaScript() : this.ensureRecaptchaScript();
    void loadPromise.catch(() => {
      this.handleRecaptchaLoadAttemptFailure(attemptToken, this.copy.recaptchaNetworkRestricted);
    });
  }

  private handleRecaptchaLoadAttemptFailure(attemptToken: number, reason: string): void {
    if (attemptToken !== this.recaptchaAttemptToken || window.grecaptcha || !this.isGoogleStage()) {
      return;
    }

    this.recaptchaAttemptToken += 1;
    this.clearRecaptchaFallbackTimeout();

    if (this.recaptchaRetryCount >= RECAPTCHA_MAX_RELOAD_RETRIES) {
      this.handleRecaptchaUnavailable(this.copy.recaptchaLoadRetryExceeded(reason, RECAPTCHA_MAX_RELOAD_RETRIES));
      return;
    }

    this.recaptchaRetryCount += 1;
    const nextAttempt = this.recaptchaRetryCount + 1;
    this.setMessage(this.copy.recaptchaLoadRetrying(nextAttempt, RECAPTCHA_TOTAL_LOAD_ATTEMPTS), "info");
    this.clearRecaptchaRetryTimer();
    this.recaptchaRetryTimer = window.setTimeout(() => {
      this.recaptchaRetryTimer = undefined;
      this.startRecaptchaLoadAttempt(true);
    }, RECAPTCHA_RETRY_DELAY_MS);
  }

  private handleRecaptchaInitFailure(): void {
    if (!this.isGoogleStage()) {
      return;
    }

    if (this.recaptchaInitRetryCount >= RECAPTCHA_MAX_INIT_RETRIES) {
      this.handleRecaptchaUnavailable(this.copy.recaptchaInitRetryExceeded(RECAPTCHA_MAX_INIT_RETRIES));
      return;
    }

    this.recaptchaInitRetryCount += 1;
    const nextAttempt = this.recaptchaInitRetryCount + 1;
    this.setMessage(this.copy.recaptchaInitRetrying(nextAttempt, RECAPTCHA_TOTAL_INIT_ATTEMPTS), "info");
    this.clearRecaptchaInitRetryTimer();
    this.recaptchaInitRetryTimer = window.setTimeout(() => {
      this.recaptchaInitRetryTimer = undefined;
      if (!this.isGoogleStage()) {
        return;
      }
      this.mountOrResetRecaptcha();
    }, RECAPTCHA_RETRY_DELAY_MS);
  }

  private clearRecaptchaWaitTimer(): void {
    if (this.recaptchaWaitTimer === undefined) {
      return;
    }

    window.clearInterval(this.recaptchaWaitTimer);
    this.recaptchaWaitTimer = undefined;
  }

  private startRecaptchaFallbackTimeout(attemptToken: number): void {
    this.clearRecaptchaFallbackTimeout();
    this.recaptchaFallbackTimeout = window.setTimeout(() => {
      this.recaptchaFallbackTimeout = undefined;
      this.handleRecaptchaLoadAttemptFailure(attemptToken, this.copy.recaptchaLoadTimeout);
    }, RECAPTCHA_MAX_WAIT_MS);
  }

  private clearRecaptchaFallbackTimeout(): void {
    if (this.recaptchaFallbackTimeout === undefined) {
      return;
    }

    window.clearTimeout(this.recaptchaFallbackTimeout);
    this.recaptchaFallbackTimeout = undefined;
  }

  private clearRecaptchaRetryTimer(): void {
    if (this.recaptchaRetryTimer === undefined) {
      return;
    }

    window.clearTimeout(this.recaptchaRetryTimer);
    this.recaptchaRetryTimer = undefined;
  }

  private clearRecaptchaInitRetryTimer(): void {
    if (this.recaptchaInitRetryTimer === undefined) {
      return;
    }

    window.clearTimeout(this.recaptchaInitRetryTimer);
    this.recaptchaInitRetryTimer = undefined;
  }

  private resetRecaptchaLoadingState(): void {
    this.clearRecaptchaWaitTimer();
    this.clearRecaptchaFallbackTimeout();
    this.clearRecaptchaRetryTimer();
    this.clearRecaptchaInitRetryTimer();
    this.recaptchaRetryCount = 0;
    this.recaptchaInitRetryCount = 0;
    this.recaptchaAttemptToken += 1;
  }

  private isGoogleStage(): boolean {
    return this.stage === "google-1" || this.stage === "google-2" || this.stage === "google-3";
  }

  private handleRecaptchaUnavailable(message: string): void {
    this.resetRecaptchaLoadingState();

    if (!this.isGoogleStage()) {
      return;
    }

    this.setMessage(message, "warn");
    window.setTimeout(() => {
      if (!this.isGoogleStage()) {
        return;
      }
      this.stage = "final-mockery";
      this.renderStage();
    }, 900);
  }

  private onTurnstileSuccess(_token: string): void {
    this.setMessage(this.copy.turnstileSuccessMessage, "ok");
    window.setTimeout(() => {
      this.setMessage(this.copy.turnstileEscalationMessage, "warn");
      window.setTimeout(() => {
        this.stage = this.stage === "cf-1" ? "cf-2" : "google-1";
        this.renderStage();
      }, 1450);
    }, 700);
  }

  private onRecaptchaSuccess(_token: string): void {
    this.setMessage(this.copy.recaptchaSuccessMessage, "ok");
    window.setTimeout(() => {
      this.setMessage(this.copy.recaptchaNeedMoreMessage, "warn");
      window.setTimeout(() => {
        if (this.stage === "google-1") {
          this.stage = "google-2";
        } else if (this.stage === "google-2") {
          this.stage = "google-3";
        } else if (this.stage === "google-3") {
          this.stage = "final-mockery";
        }
        this.renderStage();
      }, 1450);
    }, 700);
  }

  private setMessage(text: string, tone: MessageTone): void {
    this.messageEl.textContent = text;
    this.messageEl.classList.remove("tone-ok", "tone-warn", "tone-info");
    this.messageEl.classList.add(`tone-${tone}`);
  }

  private preloadVideo(): void {
    if (this.preloadedVideo) {
      return;
    }

    const video = document.createElement("video");
    video.preload = "metadata";
    video.src = FINAL_VIDEO_WEBM_URL;
    video.load();
    this.preloadedVideo = video;
  }

  private showFinalStage(): void {
    if (this.card.classList.contains("final-card") || this.card.classList.contains("is-final-transitioning")) {
      return;
    }

    this.body.classList.add("final-stage");
    this.finalThemeToggleButton = null;
    this.card.classList.remove("is-tilting", "is-updating");
    this.card.classList.add("is-final-transitioning");

    const transitionOutDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420;
    const isNightTheme = this.themeMode === "night";
    const nextThemeLabel = isNightTheme ? this.copy.themeToggleToLight : this.copy.themeToggleToNight;
    const [finalLine1, finalLine2, finalLine3, finalLine4] = this.copy.finalLines;

    window.setTimeout(() => {
      this.card.classList.remove("is-final-transitioning");
      this.card.classList.add("final-card");
      this.card.innerHTML = `
        <div class="spotlight" id="spotlight"></div>
        <div class="final-shell is-playing" id="final-shell">
          <div class="final-toolbar">
            <button
              id="final-theme-toggle"
              class="theme-toggle${isNightTheme ? " is-night" : ""}"
              type="button"
              aria-pressed="${isNightTheme ? "true" : "false"}"
              aria-label="${nextThemeLabel}"
              title="${nextThemeLabel}"
            >
              <span class="theme-icon icon-sun" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
                  <circle cx="12" cy="12" r="4.4"></circle>
                  <path
                    d="M12 2.2v2.2M12 19.6v2.2M21.8 12h-2.2M4.4 12H2.2M18.9 5.1l-1.6 1.6M6.7 17.3l-1.6 1.6M18.9 18.9l-1.6-1.6M6.7 6.7 5.1 5.1"
                  ></path>
                </svg>
              </span>
              <span class="theme-icon icon-moon" aria-hidden="true">
                <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
                  <path d="M15.4 3.5a8.9 8.9 0 1 0 5.1 15.8A9.2 9.2 0 0 1 15.4 3.5Z"></path>
                </svg>
              </span>
            </button>
          </div>
          <div class="final-mockery">
            <span class="stage-chip">${this.copy.finalChip}</span>
            <strong>${this.copy.finalTitle}</strong>
            <ul class="final-list">
              <li>${finalLine1}</li>
              <li>${finalLine2}</li>
              <li>${finalLine3}</li>
              <li>${finalLine4}</li>
            </ul>
          </div>
          <div class="final-video" id="final-video" aria-hidden="true">
            <video id="rick-video" controls loop playsinline preload="metadata" autoplay muted>
              <source src="${FINAL_VIDEO_WEBM_URL}" type="video/webm" />
              <source src="${FINAL_VIDEO_MP4_FALLBACK_URL}" type="video/mp4" />
            </video>
            <button
              id="audio-toggle-button"
              class="audio-toggle-button"
              type="button"
              aria-label="${this.copy.audioOn}"
              title="${this.copy.audioOn}"
            >
              <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
                <path d="M3 10v4h4l5 4V6L7 10H3Zm13.5 2a3.5 3.5 0 0 0-2.2-3.26v6.52A3.5 3.5 0 0 0 16.5 12Z"></path>
              </svg>
            </button>
          </div>
        </div>
      `;

      this.bindFinalVideoAutoPlay();
    }, transitionOutDuration);
  }

  private bindFinalVideoAutoPlay(): void {
    const finalShell = this.card.querySelector<HTMLElement>("#final-shell");
    const audioToggleButton = this.card.querySelector<HTMLButtonElement>("#audio-toggle-button");
    const finalThemeToggleButton = this.card.querySelector<HTMLButtonElement>("#final-theme-toggle");
    const finalVideoWrap = this.card.querySelector<HTMLElement>("#final-video");
    const finalVideo = this.card.querySelector<HTMLVideoElement>("#rick-video");

    if (!finalShell || !audioToggleButton || !finalVideoWrap || !finalVideo || !finalThemeToggleButton) {
      return;
    }

    this.finalThemeToggleButton = finalThemeToggleButton;
    this.finalThemeToggleButton.addEventListener("click", this.handleThemeToggle);

    finalShell.classList.add("is-playing");
    finalVideoWrap.setAttribute("aria-hidden", "false");
    finalVideo.defaultMuted = true;
    finalVideo.muted = true;
    finalVideo.currentTime = 0;
    this.applyAudioToggleButtonState(audioToggleButton, true);

    const startMutedPlayback = (): void => {
      const playPromise = finalVideo.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {});
      }
    };

    startMutedPlayback();
    finalVideo.addEventListener("loadeddata", startMutedPlayback, { once: true });

    audioToggleButton.addEventListener("click", () => {
      const shouldUnmute = finalVideo.muted;
      if (shouldUnmute) {
        finalVideo.muted = false;
        finalVideo.defaultMuted = false;
        const playPromise = finalVideo.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {
            finalVideo.muted = true;
            finalVideo.defaultMuted = true;
            this.applyAudioToggleButtonState(audioToggleButton, true);
          });
        }
        this.applyAudioToggleButtonState(audioToggleButton, false);
        return;
      }

      finalVideo.muted = true;
      finalVideo.defaultMuted = true;
      this.applyAudioToggleButtonState(audioToggleButton, true);
    });
  }

  private applyAudioToggleButtonState(button: HTMLButtonElement, muted: boolean): void {
    if (muted) {
      button.classList.remove("is-unmuted");
      button.setAttribute("aria-label", this.copy.audioOn);
      button.setAttribute("title", this.copy.audioOn);
      return;
    }

    button.classList.add("is-unmuted");
    button.setAttribute("aria-label", this.copy.audioOff);
    button.setAttribute("title", this.copy.audioOff);
  }
}

const start = (): void => {
  void new VerifyLandingPage();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", start);
} else {
  start();
}

export {};
