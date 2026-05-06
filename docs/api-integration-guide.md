# API 集成指引

## 概述

本文档指导如何将后端真实 API 集成到前端项目中。**由于前后端并行开发,前端基于臆想的数据结构和字段名进行开发,因此在集成真实 API 时需要特别注意字段映射和数据结构适配**。

### 关键提醒

- ⚠️ **字段映射**：前后端字段命名可能存在差异,需要进行字段映射处理
- ⚠️ **遗留问题**：后端定义的企业唯一标识是 `eiCode`,但前端部分代码中错误地使用了 `enterpriseId` 作为字段名,需要统一调整为 `eiCode`
- ⚠️ **Double Check**：当字段过多时,务必仔细核对每个字段,确保映射准确
- ⚠️ **寻求帮助**：对模块或接口存在疑惑时,通过执行 `echo ''` 申请用户介入

---

## API 文档获取

### 使用 API 文档 MCP 服务器

**项目集成了 API 文档 MCP 服务器,可快速读取标准化的 OpenAPI 规范文档**。

#### MCP 服务器工具说明

MCP 服务器提供以下工具(工具名称中的 `xxxxxx` 是 MCP 实例标识符占位符,具体值因环境而异):

**1. 读取 OpenAPI Spec 主文件** - `mcp_api-docs_read_project_oas_xxxxxx()`

获取完整的 API 文档概览,包含所有接口路径列表。返回的 JSON 数据包含:

- `openapi`: OpenAPI 版本
- `info`: API 基本信息(标题、描述、版本等)
- `servers`: API 服务器地址
- `paths`: 所有接口路径,每个路径使用 `$ref` 引用详细定义

**2. 读取具体接口详情** - `mcp_api-docs_read_project_oas_ref_resources_xxxxxx({ path: [...] })`

读取 `$ref` 引用的文件内容,获取接口的详细定义。参数:

- `path`: 字符串数组,从主文件的 `$ref` 字段中获取

**3. 刷新 API 文档** - `mcp_api-docs_refresh_project_oas_xxxxxx()`

从服务器重新下载最新的 API 文档。建议在开始集成前执行一次,确保使用最新的接口定义。

#### 使用示例

**步骤 1: 获取 API 文档概览**

调用主文件读取工具,查看所有可用的 API 接口:

```json
// 返回示例 (简化)
{
  "openapi": "3.1.0",
  "info": {
    "title": "asset-management",
    "description": "资产管理系统",
    "version": "v1.20260110"
  },
  "servers": [
    {
      "url": "http://asset-management.t.haikevr.com/api"
    }
  ],
  "paths": {
    "/enterpriseProfile/edit": {
      "$ref": "/paths/_enterpriseProfile_edit.json",
      "put": { "summary": "企业档案库 - 编辑" }
    },
    "/collectionManagement/addCollection": {
      "$ref": "/paths/_collectionManagement_addCollection.json",
      "put": { "summary": "添加收藏" }
    }
    // ... 更多接口
  }
}
```

**步骤 2: 读取接口详细定义**

从概览中找到目标接口的 `$ref` 路径,读取详细定义:

```typescript
// 读取企业档案编辑接口的详细定义
mcp_api -
  docs_read_project_oas_ref_resources_xxxxxx({
    path: ['/paths/_enterpriseProfile_edit.json'],
  });
```

返回示例:

```json
{
  "put": {
    "tags": ["old-enterprise-profile-controller"],
    "summary": "企业档案库 - 编辑",
    "operationId": "editEnterpriseProfile",
    "requestBody": {
      "content": {
        "application/json": {
          "schema": {
            "$ref": "#/components/schemas/EnterpriseProfileEditDTO"
          }
        }
      },
      "required": true
    },
    "responses": {
      "200": {
        "description": "OK",
        "content": {
          "*/*": {
            "schema": {
              "$ref": "#/components/schemas/EnterpriseProfileEditDTO"
            }
          }
        }
      }
      // ... 其他响应码
    }
  }
}
```

**步骤 3: 解析接口信息**

从详细定义中提取关键信息:

- **请求方法**: `put`
- **接口路径**: `/api/enterpriseProfile/edit`
- **请求体**: 引用了 `EnterpriseProfileEditDTO` schema
- **响应**: 成功时返回 `EnterpriseProfileEditDTO`

如果需要查看 schema 定义(如 `EnterpriseProfileEditDTO`),可以在主文件的 `components.schemas` 中查找。

#### MCP 响应数据结构

MCP 返回的 OpenAPI 规范通常包含:

- **接口地址**: `paths` 对象中的键名
- **请求方式**: `get`/`post`/`put`/`delete`
- **请求参数**:
  - Query 参数: `parameters` 数组中 `in: "query"` 的项
  - Path 参数: `parameters` 数组中 `in: "path"` 的项
  - 请求体: `requestBody.content.application/json.schema`
- **响应数据**: `responses['200'].content['*/*'].schema`
- **Schema 定义**: `components.schemas` (可能需要进一步解析 `$ref`)

#### 注意事项

1. **解析 `$ref` 引用**: schema 定义通常使用 `$ref` 引用,需要在 `components.schemas` 中查找完整定义
2. **批量读取**: 可以一次性传入多个 `$ref` 路径,提高效率
3. **刷新文档**: 开始集成前建议先刷新一次,确保使用最新的 API 定义

---

## 测试 API 接口

部分 API 文档中未提供完整的响应示例,或者文档中的示例与实际接口返回的数据结构存在差异。因此,在阅读 API 文档后,建议先使用 cURL 或 Invoke-WebRequest 对接口进行测试,获取实际的响应数据,帮助理解字段结构和数据类型。

API URL 参考 `.env.production` 中的 `VITE_GLOB_API_URL` 配置,通常为 `https://asset-management.t.haikevr.com`。

可以使用下面的 Authorization 信息来发送请求:

```
Bearer __TOKEN__
```

如果 Bearer Token 过期,通过执行 `echo ''` 申请用户介入,获取新的 Token。

---

## API 集成流程

### 步骤 1: 获取 API 文档

使用 MCP 服务器获取目标接口的完整信息:

- 接口路径
- 请求方式
- 请求参数及类型
- 响应数据结构

### 步骤 2: 创建或更新 API 文件

**目录结构**: `src/api/[模块名]/`

#### 快速模板

```typescript
import { defHttp } from '@/utils/http/axios';
import { BasicFetchResult, BasicPageParams } from '@/api/model/baseModel';

// 1. 定义接口路径枚举
enum Api {
  GetList = '/api/asset/enterprise-profile/getListTreePage',
}

// 2. 定义类型
export interface ListParams extends BasicPageParams {
  keyword?: string;
  // ... 其他参数
}

export interface ListItem {
  id: number;
  name: string;
  // ... 其他字段
}

// 3. 定义 API 函数
export function getListApi(params: ListParams) {
  return defHttp.get<BasicFetchResult<ListItem>>({
    url: Api.GetList,
    params,
  });
}
```

### 步骤 3: 字段映射处理

#### 场景 1: 前后端字段名完全一致

直接使用后端返回的数据,无需额外处理。

#### 场景 2: 字段名不一致 (常见)

**方案 A: 在 API 层进行映射 (推荐)**

```typescript
// 后端返回的数据结构
interface BackendListItem {
  eiName: string;
  eiCode: string;
  eiCapital: number;
}

// 前端使用的数据结构
export interface ListItem {
  name: string;
  code: string;
  capital: number;
}

// API 函数中进行字段映射
export async function getListApi(params: ListParams) {
  const result = await defHttp.get<BasicFetchResult<BackendListItem>>({
    url: Api.GetList,
    params,
  });

  return {
    ...result,
    records: result.records.map((item) => ({
      name: item.eiName,
      code: item.eiCode,
      capital: item.eiCapital,
    })),
  };
}
```

**方案 B: 直接修改前端类型和使用处 (适用于改动较少的情况)**

直接修改 TypeScript 类型定义和所有使用该类型的代码。

#### 场景 3: 数据结构差异较大

当数据结构存在嵌套、格式转换等复杂情况时:

```typescript
export async function getDetailApi(id: string) {
  const data = await defHttp.get<BackendDetail>({
    url: `${Api.Detail}/${id}`,
  });

  // 复杂的数据转换
  return {
    id: data.id,
    name: data.eiName,
    info: {
      capital: data.eiCapital,
      legalPerson: data.eiLegalPerson,
      createTime: new Date(data.eiCreateTime).getTime(), // 格式转换
    },
    executives:
      data.executives?.map((e) => ({
        role: e.executiveRole,
        name: e.executiveName,
        isLegal: e.isLegalPerson === '1', // 值转换
      })) || [],
  };
}
```

### 步骤 4: 参数映射 (请求参数)

如果后端期望的请求参数与前端不一致:

```typescript
// 前端使用的参数
export interface SearchParams {
  keyword: string;
  pageSize: number;
  pageNum: number;
}

// 后端期望的参数
interface BackendSearchParams {
  keyword: string;
  size: number;
  current: number;
}

export function searchApi(params: SearchParams) {
  // 参数映射
  const backendParams: BackendSearchParams = {
    keyword: params.keyword,
    size: params.pageSize,
    current: params.pageNum,
  };

  return defHttp.get({ url: Api.Search, params: backendParams });
}
```
