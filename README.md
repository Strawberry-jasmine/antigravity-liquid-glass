# Antigravity Liquid Glass (`v1.0.1`)

零 npm 依赖、**原生优先**、不修改宿主 `app.asar` / 二进制 / `state.vscdb` / `conversations/*.db` 的 Antigravity Desktop 真·液态玻璃视觉增强、多账号额度遥测 HUD 与安全文件右键菜单伴生套件。

- **零上下文污染**：纯 Electron 渲染层视觉注入 + 本地 `127.0.0.1` CDP 伴生进程，仅调用宿主只读状态接口，**不向 LLM Prompt / 工具列表 / 对话历史注入任何 token**。
- **零侵入可逆**：随时 `node cli.mjs disable` 一键干净退出（持久化防守护复活），卸载不留宿主文件修改痕迹。
- **安全边界提示**：开启本地 loopback CDP（`127.0.0.1`）后，同一台电脑上的本地进程可访问该调试端口；本套件仅推荐用于**个人单用户工作站**，不建议在多人共享终端或公共主机启用。

## 核心特性

- **物理光学引擎（可独立启停，`feature: optics`）**：
  - SVG 物理边缘色散折射（$C^2$ 平滑超椭圆内部法线场 + Bayer 抖动 + 内部无损直通）与单例离屏 WebGL2 光壳（速度耦合高光拖尾 + 主题焦散联动）。
  - 支持 75Hz / 144Hz 弹簧手势、144Hz 智能光壳节流、跨屏 DPR / 刷新率自动重估，以及**严格 0-rAF 静置休眠**（静置零绘制、零帧循环）。
- **分层材质与划词增强（`feature: surfaces`）**：
  - 覆盖标题栏、面包屑、侧栏图标与滚顶/滚底胶囊（内置 Windows `app-region: drag` 防卡 hover 守卫与 `:disabled` 排除）；对话区纯 CSS 零开销 Scroll Edge 上下渐进羽化；侧栏选中态采用 `::before` 合成线程 `linear()` 弹簧 FLIP 滑动胶囊（零 React DOM 插入、0-rAF）。
  - 暗/浅双态高对比度 `::selection` 划词高亮，适配三套主题色与原生蓝，并保留 `.xterm-accessibility-tree` 终端可访问性规则。
- **无损个性化主题色层（`feature: accent`，暗/浅双态 WCAG AA）**：
  - 内置 `amber-obsidian`（暖炭琥珀，默认）、`jade-amber`（青玉流金）、`terracotta-warm`（赤陶暖釉）与 `off`（瞬时还原原版蓝），不篡改宿主 `html.style` 行内声明与语义 Diff / 状态色。
- **内嵌遥测与多账号额度预测 HUD（`feature: hud`，不依赖 WebGL2）**：
  - 无缝嵌入 `.agy-composer-footer` 右侧，实时显示事件驱动 Live/Last TPS、TTFT、上下文占用与 5h / Weekly 双窗口额度（原生 `cloudCodeService.retrieveUserQuotaSummary` + Redux 被动同步）。
  - 内置 `v2` 多账号隔离增量额度预测引擎：按账号哈希分仓存储于 `localStorage`，切号自动清理隔离并支持卡片内一键重置基线校准。
- **液态玻璃文件 / 链接右键菜单与安全宿主桥（`feature: ctxMenu`）**：
  - 对聊天区 `[data-uri]` / `a[href^="file:"]` 文件链接、用户消息气泡内文件引用与 `http(s)://` 链接提供液态玻璃右键菜单，支持复制选区/绝对路径/相对路径/链接、在文件夹中显示、用系统默认应用打开、在外部编辑器打开（自动探测 VS Code → Cursor → Notepad++ → Sublime → Notepad，支持 `#L` 行号跳转）与键盘方向键导航；输入框默认放行原生菜单，`Shift + RightClick` 始终直通系统菜单。
  - **词法闭包零全局安全桥**：`daemon.mjs` 先校验 `DevToolsActivePort` GUID 与 Electron 宿主预加载特征（`window.electronNative`），再通过词法闭包原子注入并返回私有桥接句柄（**零 `window` 全局属性、不开启 `Runtime.enable`、不监听额外本地端口、断连自动自愈**）；文件打开采用**保守安全文档/媒体白名单** + 双阶段 `realpath.native` / `stat` 校验，拒绝 UNC / ADS / 控制字符 / Bidi RTLO / Windows 保留设备名，并将脚本、可执行文件、安装包、带宏文档等一律引导至「在文件夹中显示」或「在外部编辑器打开」。
- **悬浮控制面板（`Ctrl + Alt + G`，`feature: panel`）**：
  - 集成光学模式切换、主题色预设、4 枚紧凑功能开关 pills（`右键` / `HUD` / `主题` / `玻璃`，与 CLI `feature` 双向同步）以及面积守恒 PULL 拖拽与 Travel-Lens 体验滑块。
- **安全护栏**：
  - 28 px `[data-has-browser-hole="true"]` 避让护栏（覆盖 composer、菜单、HUD 卡片、Toast、氛围底衬与预热探针）；中文 IME 组合期间自动冻结动画；`disable` 持久化防守护自动复活。

## 环境要求

- **操作系统**：Windows 10 / 11（宿主文件桥与开机自启脚本面向 Windows）
- **运行时**：Node.js `>= 22`（原生 `WebSocket` 与 ESM，零 npm 依赖）
- **宿主**：原版 Antigravity Desktop（需带本地 loopback CDP 参数启动）

## 目录结构

```text
antigravity-liquid-glass/
├── lib/
│   └── cdp.mjs                  # 共享 CDP 传输层（会话池、GUID 校验、目标过滤与 .runtime/ 路径）
├── src/
│   ├── core/                    # 版本常量、双语字典 (zh/en)、DOM/护栏工具、Feature 生命周期与启动入口
│   ├── compat/prism.js          # 极简共存退让守卫
│   ├── optics/                  # WebGL2 光壳、SVG 色散折射、表面光学与 0-rAF 渲染循环
│   ├── styles/inject-style.js   # 暗/浅双态主题、液态玻璃表面、菜单、HUD 与划词高亮样式表
│   ├── host/
│   │   ├── native-services.js   # 原生 Quota RPC / Redux / agentStateProvider 只读桥接
│   │   └── quota-estimator.js   # 多账号隔离 5h / 7d 增量额度预测引擎
│   └── features/                # surfaces / panel / hud / ctx-menu 独立功能模块
├── scripts/
│   └── build.mjs                # 纯 Node 静态拼接 + vm.Script 语法预检 + 原子写入 payload.js
├── payload.js                   # 构建产物（供 daemon 单文件零成本热重载，可由 build.mjs 确定性复现）
├── daemon.mjs                   # 常驻守护（持久化 WS、防抖热重载、SHA-256 校验、词法闭包文件桥、自愈熔断）
├── cli.mjs                      # CLI 控制、doctor 诊断、selftest 全量自检与性能基准
├── launch-antigravity-cdp.cmd   # 无损附带 --remote-debugging-address=127.0.0.1 --remote-debugging-port=0 启动原版宿主
├── start-daemon-hidden.vbs      # Windows 无黑窗静默启动守护
├── setup-startup.ps1            # 注册/卸载 Windows 开机自启与桌面快捷方式
├── .gitattributes               # 锁定源码 LF 与 Windows 脚本 CRLF 换行符
├── .gitignore                   # 隔离 .runtime/ 运行态与临时文件
└── LICENSE                      # MIT License
```

## 快速上手

1. **完全退出已运行的 Antigravity**（重要：因 Electron 单实例锁，若原窗口或托盘仍在后台运行，追加的 CDP 参数会被静默忽略）。
2. **以本地 CDP 参数启动原版 Antigravity**：双击 `launch-antigravity-cdp.cmd`（支持通过环境变量 `AG_EXE` 指定自定义安装路径，默认自动探测 `%LOCALAPPDATA%\Programs\antigravity\` 与 `%ProgramFiles%\Antigravity\`）。
3. **启动后台常驻守护**：
   ```powershell
   node cli.mjs daemon start
   ```
   如需注册开机自启（推荐携带 `-ExecutionPolicy Bypass` 避免 Windows 默认策略拦截；可选 `-CreateDesktopLauncher` 创建桌面快捷方式）：
   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File .\setup-startup.ps1 -Action install -CreateDesktopLauncher
   ```
4. **验收安装状态**：
   ```powershell
   node cli.mjs doctor
   node cli.mjs selftest
   ```
5. **页内快捷键**：
   - `Ctrl + Alt + G`：展开/收起悬浮控制面板。
   - `Ctrl + Alt + Shift + G`：循环切换「色散折射 / 纯折射 / 普通磨砂」三种光学模式。
   - `Shift + RightClick`：在任意区域直通原生系统右键菜单。

## 常用 CLI 命令

```powershell
# 查看运行态、能力矩阵 (caps)、宿主文件桥与 Feature 开关
node cli.mjs status

# 修改 src/ 后重新构建 payload.js 并热重载到当前窗口
node scripts/build.mjs
node cli.mjs reload

# 环境诊断（含源码与 payload.js SHA-256 一致性校验）与全量安全/功能自检
node cli.mjs doctor
node cli.mjs selftest

# 性能基准测试（静置被动 / 2000ms 扫掠压测）
node cli.mjs bench 2500 passive
node cli.mjs bench 2000 sweep

# 独立启停单个 Feature（HUD 与右键菜单不依赖 WebGL2）
node cli.mjs feature optics off|on
node cli.mjs feature surfaces off|on
node cli.mjs feature panel off|on
node cli.mjs feature ctxMenu off|on
node cli.mjs feature hud off|on
node cli.mjs feature accent off|on

# 主题色预设切换（默认 amber-obsidian 暖炭琥珀）
node cli.mjs accent amber-obsidian|jade-amber|terracotta-warm|off
node cli.mjs accent amber|jade|terracotta|off

# HUD 与额度控制
node cli.mjs hud status|on|off|open|close
node cli.mjs refresh-quota

# 光学模式 / 氛围底衬 / 双语切换
node cli.mjs mode dispersion|refract|blur
node cli.mjs ambient auto|on|off
node cli.mjs lang zh|en

# 干净停用（持久化写入 .runtime/control.json，不会被 daemon 自动复活）与恢复
node cli.mjs disable
node cli.mjs enable

# 守护进程管理与开机自启卸载
node cli.mjs daemon start|stop|restart|status
powershell -NoProfile -ExecutionPolicy Bypass -File .\setup-startup.ps1 -Action uninstall
```

## 页内命名空间

- 主命名空间：`window.__AG_LG`（保留 `window.__AG_LG_PROTO` 兼容别名，指向同一 API 实例）。

## 许可证

本项目基于 [MIT License](LICENSE) 开源。
