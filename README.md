# Arch Flow - VS Code 架构图可视化编辑器

基于YAML配置的架构图可视化与实时编辑VS Code扩展，采用React Flow 12构建，支持双向实时同步、自定义节点、主题适配等能力。

## 功能特性

✅ **YAML 原生支持**
- 自动识别 `*.architecture.yaml` / `arch.yaml` 格式的架构描述文件
- 完善的语法校验与错误诊断，支持问题面板一键跳转
- 编辑操作实时同步回YAML文件，保留原有注释与格式

✅ **双模式交互**
- **预览模式**：只读视图，支持缩放、平移、节点详情查看
- **编辑模式**：全功能可视化编辑，支持节点拖拽、连线调整、属性修改

✅ **丰富的编辑能力**
- 内置6类主流架构节点（服务、数据库、存储、网络、中间件、自定义）
- 侧边属性面板，支持可视化修改节点/连线所有属性
- 拖拽添加节点，智能连线，自动布局适配
- 自定义连线样式（实线/虚线、颜色、粗细、流动动画）

✅ **原生体验**
- 完全适配VS Code所有官方主题（浅色、深色、高对比度）
- 符合VS Code原生交互习惯的快捷键支持
- 毫秒级低延迟双向同步机制

## 快速开始

### 安装扩展
1. 下载发布包 `arch-flow-0.1.0.vsix`
2. 在VS Code中执行 `Extensions: Install from VSIX...` 命令选择安装包

### 创建第一个架构图
1. 新建文件 `demo.architecture.yaml`
2. 粘贴以下基础配置：
```yaml
version: 1.0.0
metadata:
  name: 示例架构图
  description: 微服务架构示例
nodes:
  - id: user
    type: service
    label: 用户服务
    description: 提供用户认证与信息管理
    position:
      x: 100
      y: 100
  - id: order
    type: service
    label: 订单服务
    description: 处理订单生命周期
    position:
      x: 400
      y: 100
  - id: db
    type: database
    label: MySQL 数据库
    position:
      x: 250
      y: 250
edges:
  - id: user-order
    source: user
    target: order
    label: 调用
    animated: true
  - id: order-db
    source: order
    target: db
    label: 读写
```
3. 右键文件选择 "Open With" → "架构图编辑器" 即可打开可视化视图

## YAML 配置规范

### 根字段
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| version | string | 是 | 版本号，格式：x.y.z |
| metadata | object | 否 | 元信息，包含名称、描述、作者等 |
| nodes | array | 是 | 节点列表 |
| edges | array | 否 | 连线列表 |
| styles | object | 否 | 全局样式配置 |
| settings | object | 否 | 编辑器设置 |

### 节点字段
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 节点唯一ID |
| type | string | 是 | 节点类型：service/database/storage/network/middleware/custom |
| label | string | 是 | 显示名称 |
| description | string | 否 | 详细描述 |
| position | object | 是 | 坐标：{x: number, y: number} |
| size | object | 否 | 大小：{width: number, height: number} |
| style | object | 否 | 自定义样式 |
| metadata | object | 否 | 扩展元数据 |

### 连线字段
| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 连线唯一ID |
| source | string | 是 | 源节点ID |
| target | string | 是 | 目标节点ID |
| label | string | 否 | 显示标签 |
| type | string | 否 | 连线类型：default/smooth/step/straight |
| style | object | 否 | 自定义样式 |
| animated | boolean | 否 | 是否启用流动动画 |
| metadata | object | 否 | 扩展元数据 |

## 快捷键

| 快捷键 | 功能 |
|--------|------|
| `Cmd/Ctrl + 0` | 画布自适应窗口 |
| `Cmd/Ctrl + Shift + E` | 导出为PNG图片 |
| `Cmd/Ctrl + Shift + M` | 切换编辑/预览模式 |
| `Cmd/Ctrl + Z` | 撤销操作 |
| `Cmd/Ctrl + Shift + Z` | 重做操作 |

## 构建与开发

### 环境要求
- Node.js >= 16.x
- VS Code >= 1.80.0

### 本地开发
```bash
# 安装依赖
npm install

# 启动监听构建
npm run dev

# 按F5启动扩展开发宿主窗口进行调试
```

### 打包发布
```bash
# 构建生产版本
npm run build

# 生成vsix安装包
npm run package
```

## 技术栈
- **VS Code Extension API**：扩展能力实现
- **React 18**：Webview 前端框架
- **React Flow 12 (@xyflow/react)**：架构图渲染引擎
- **YAML**：YAML 解析与序列化
- **AJV**：Schema 校验
- **Vite**：前端构建工具
- **TypeScript**：类型安全开发

## License
MIT
