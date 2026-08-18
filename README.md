# dsh-openviking-studio

在 DeepSeek Harness (DSH) 网页端内嵌 **OpenViking Web Studio** 的可视化面板插件。

在 DSH 会话视图切换器里新增一个 **`OpenViking Studio`** 页签，通过 iframe 内嵌本地 OpenViking Web Studio（`http://127.0.0.1:1933/studio/`），并在面板顶部显示 OpenViking 服务的连接状态（代理 `/health`），无需离开 DSH 即可浏览、搜索、管理 OpenViking 记忆。

## 功能

- **DSH 内嵌面板**：`conversation.view` 槽位注册 `OpenViking Studio` 页签（React 组件）
- **连接状态栏**：顶部显示 `● 已连接 · v0.4.15`（绿）/ `○ 未连接`（红），读 host 侧状态 API
- **新窗口打开**：面板右上角可跳转独立标签页
- **健康检查 API**：`GET /@dsh-external/dsh-openviking-studio/api/status`（代理 OpenViking `/health`）
- **Agent 工具**：`_dsh_external_dsh_openviking_studio_status`（模型可调用，检查 OpenViking 可达性）

## 安装

```bash
# 在 DSH profile 里以 link 依赖安装
dsh plugin --profile web add /path/to/dsh-openviking-studio
# 确认 profile 包含 bundle
dsh --profile web --dump-config | grep -A3 openviking-studio
```

或者用超级模组注入器（dsh-super-injector）热装配：

```bash
# 构建
DSH_CHECKOUT=/path/to/dsh-harness bash scripts/build.sh
/root/dsh-harness/node_modules/.bin/tsdown   # client bundle
# 安装
dev_install_package /path/to/dsh-openviking-studio
```

## 配置

插件的 `openviking-studio` entry 支持两个配置项（见 `cordis.patch.yml`）：

| 键 | 默认值 | 说明 |
|---|---|---|
| `endpoint` | `http://127.0.0.1:1933` | OpenViking 服务地址（用于健康检查） |
| `label` | `OpenViking Studio` | 页签标题 |

前端 iframe 地址硬编码为 `http://127.0.0.1:1933/studio/`；如需指向远程服务，修改 `src/client/index.ts` 的 `STUDIO_URL` 后重新构建。

## 使用

1. 打开 DSH 网页（`http://127.0.0.1:3082`）
2. 进入任意会话，顶部视图页签栏点击 **`OpenViking Studio`**
3. 面板加载后即可浏览记忆树 / 搜索 / 查看热力图

> 前提：本地 OpenViking 服务已在 `127.0.0.1:1933` 运行（如 systemd 服务 `openviking.service`）。

## 开发

```bash
npm run build        # host 侧 tsc（scripts/build.sh）
npm run build:client # 客户端 tsdown → lib/client.js
```

## 说明

- 客户端为纯 React（`createElement`，无额外运行时依赖），由 DSH 的 `client-modules` 加载
- host 侧仅注册一个状态 API 与一个健康检查工具，无数据外发
