# 本项目的 Cursor Skills（`.cursor/skills`）

本目录技能供 Cursor Agent 按固定流程处理**前后端契约与适配**；与根目录 `AGENTS.md` 里通过 OpenSkills 加载的技能是两套机制，此处**只记录 `.cursor/skills` 内条目**。物理路径：`c:\project\asset-management-system\.cursor\skills\`。日后若继续增加 skill，可在下文**按名称追加一小段**（定位 + 何时用），不必重写全文。

## 前后端联调

以下技能主要面向前后端联调：指导如何做接口对照、产出「前后端接口区别」类文档、或生成映射检查报告。

**api-frontend-backend-diff**  
通过 **API 文档** / **API 临时文档** MCP 读取 OpenAPI，与仓库内 TS 类型对照，产出中文「前后端接口区别」类文档（默认 `docs/api/<主题>-前后端接口区别.md`），含语义映射与「仅后端有 / 仅前端有」缺口；示例结构见 skill 内 `references/`。**用户未指定 MCP 时，以各 skill 的 `SKILL.md` 为准**（当前约定：默认 **API 临时文档**）。

**semantic-api-backend-adaptation**  
同样依赖上述 MCP 与 TS 类型，但**默认在对话中**输出语义映射与适配建议，**不**默认写入 `docs/api/`；适合形状差异大、需快速对齐或暂不落正式文档的场景。

**adapter-mapping-audit**  
针对调用 `adapt*` 等将**聚合参数**转为**扁平后端请求体**的实现，结合示例 JSON 做**逐字段**标注（✅/⬜/🔒），生成中文检查报告（默认 `docs/check/`）。与上一项互补：`diff` 偏契约与类型总览，本技能偏**实现层**是否覆盖每个契约字段；证据以**适配器源码**为主。

**triple-validation**  
以浏览器 **Network 实际请求体** 为中心，与前端 TS 形状、OpenAPI 契约做**三者交叉校验**，产出中文报告（默认 `docs/check/`，文件名风格如 `{主题}-检查映射结果-{YYYY年M月d日}.md`）。强调「后端不能多 / 前端不能少」等原则；**不要求**提供适配器源码（路径映射多为启发式推断，报告中需声明非源码级溯源）。OpenAPI 来源以该 skill 的 `SKILL.md` 为准（当前约定：仅 **API 文档** MCP）。

### 选型速览

| 场景 | 优先 skill |
|------|------------|
| 要落库 `docs/api/` 的契约与 TS 对照文档 | `api-frontend-backend-diff` |
| 快速对齐、对话输出即可 | `semantic-api-backend-adaptation` |
| 核对 `adapt*` 是否把每个契约字段都赋上值 | `adapter-mapping-audit` |
| 有抓包 JSON，要对照 TS + OpenAPI 做运行时校验报告 | `triple-validation` |

细节以各 skill 目录下的 `SKILL.md` 为准。
