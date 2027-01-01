# dsh-random-schedule

**DeepSeek Harness（`dsh`）随机定时任务插件** — 让 Agent Prompt 或本地 Shell 命令在随机时间自动执行，自带 DSH 侧边栏/设置可视化界面以及 6 个 AI 对话管理工具。

纯 TypeScript/JS 实现、**零运行时第三方依赖**、**零原生 C++ 编译依赖**，完美兼容 Windows、macOS、Linux 以及 **OpenWrt ARM64 musl 软路由（如 NanoPi R4S + `luci-app-deepseek-harness`）**。

## 核心功能

### 1. 三种随机调度模式（支持时区与跨午夜）
- **时段窗口随机（`window`）**：在指定星期与时间段（如工作日 `09:00 ~ 11:30`，也支持 `22:00 ~ 02:00` 跨午夜）内使用密码学均匀随机抽取触发时间；支持单窗口执行 `1~20` 次且按窗口键严格去重，不会重复触发。
- **随机间隔循环（`interval`）**：每隔 `min ~ max`（秒/分钟/小时）随机间隔循环触发；支持设置**活跃时段**与**活跃星期**，自动跳过夜间免打扰时间并在下一个活跃窗口内加入随机偏移防集中触发。
- **基准时间 + 随机抖动（`jitter`）**：围绕固定基准时间（如 `09:00`）叠加随机偏移（支持负值提前或正值推迟，例如 `-10 分钟 ~ +30 分钟`），同一天严格只执行一次。

### 2. 双执行目标
- **触发 DSH Agent（`agent`）**：向 DeepSeek Harness Agent 自动发送 Prompt 指令。
  - 支持每次新建独立会话，或**复用固定会话**（可填入已有 Session ID，例如 `dsh-imbot` 绑定的微信/飞书/Telegram 会话，执行结果会自动推送到对应 IM）。
  - 支持指定工作区、Agent Preset、Provider/Model 覆盖、超时中止。
  - 支持模板变量：`{{now}}`、`{{date}}`、`{{time}}`、`{{task.name}}`、`{{task.id}}`、`{{runCount}}`、`{{timezone}}`。
- **执行本地命令（`command`）**：直接运行本地 Shell / 脚本命令，捕获退出码与输出预览，支持超时保护与手动中止。

### 3. 可视化管理界面 + Agent 对话工具
- **DSH 界面集成**：自动挂载到 DSH 左侧边栏「随机定时任务」与「设置 → 随机定时任务」，支持任务增删改、启停、**立即运行**、**🎲 重抽下次随机时间**、**未来 5 次随机抽样预览**、实时倒计时、执行历史与实时日志。
- **Agent 对话工具**：自动向 DSH Agent 注册 6 个工具，可在对话中直接说 *"帮我建一个每天上午 9 点到 11 点半之间随机执行的巡检任务"*：
  - `random_schedule_list`
  - `random_schedule_create`
  - `random_schedule_update`
  - `random_schedule_delete`
  - `random_schedule_run_now`
  - `random_schedule_history`

---

## 安装与部署

### OpenWrt / NanoPi R4S（`luci-app-deepseek-harness`）一键安装

仓库已包含预构建 `lib/` 产物且零运行时依赖，SSH 登录 R4S 软路由后执行：

```sh
npm_config_registry=https://registry.npmmirror.com dsh plugin --profile web add github:nuo12138/dsh-random-schedule
chown -R dsh:dsh /opt/deepseek-harness/data
/etc/init.d/deepseek-harness restart
```

> 也可以直接在 DeepSeek Harness Web UI → **设置 → 插件（Plugins）** → **添加插件** → 输入 `github:nuo12138/dsh-random-schedule` 安装，安装后重启服务即可生效。

#### 后续升级 / 卸载（R4S）

```sh
# 升级到最新版本
npm_config_registry=https://registry.npmmirror.com dsh plugin --profile web remove dsh-random-schedule
npm_config_registry=https://registry.npmmirror.com dsh plugin --profile web add github:nuo12138/dsh-random-schedule
chown -R dsh:dsh /opt/deepseek-harness/data
/etc/init.d/deepseek-harness restart

# 卸载
dsh plugin --profile web remove dsh-random-schedule
/etc/init.d/deepseek-harness restart
```

### 桌面端 / 通用环境安装

```bash
# Web profile
dsh plugin --profile web add github:nuo12138/dsh-random-schedule

# Desktop profile
dsh plugin --profile desktop add github:nuo12138/dsh-random-schedule
```

### 数据存储路径

任务与运行历史原子持久化在 `$DSH_HOME/storages/random-schedule/state.json`（OpenWrt 下默认为 `/opt/deepseek-harness/data/.dsh/storages/random-schedule/state.json`，Windows 下为 `%USERPROFILE%\.dsh\storages\random-schedule\state.json`）。

---

## 开发与测试

```bash
npm install
npm run typecheck   # TypeScript 严格类型检查
npm run build       # 构建 lib/index.js (Host ESM) 与 lib/client.js (DSH Browser Module)
npm test            # 运行全部单元测试与集成测试
```

## License

MIT
