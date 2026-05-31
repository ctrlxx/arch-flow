/**
 * 架构图节点类型定义
 */
export interface ArchitectureNode {
  id: string
  type: string
  label: string
  description?: string
  position: { x: number; y: number }
  size?: { width: number; height: number }
  style?: Record<string, any>
  metadata?: Record<string, any>
}

/**
 * 架构图边类型定义
 */
export interface ArchitectureEdge {
  id: string
  source: string
  target: string
  label?: string
  type?: string
  style?: Record<string, any>
  animated?: boolean
  metadata?: Record<string, any>
}

/**
 * YAML 架构图配置结构
 */
export interface ArchitectureConfig {
  version: string
  metadata?: {
    name?: string
    description?: string
    author?: string
    createdAt?: string
    updatedAt?: string
  }
  nodes: ArchitectureNode[]
  edges: ArchitectureEdge[]
  styles?: Record<string, any>
  settings?: {
    defaultNodeType?: string
    defaultEdgeType?: string
    theme?: 'light' | 'dark' | 'auto'
  }
}

/**
 * 诊断错误类型
 */
export interface ValidationError {
  code: string
  message: string
  line: number
  column: number
  endLine?: number
  endColumn?: number
  severity: 'error' | 'warning' | 'info'
}

/**
 * 主线程与 Webview 通信消息类型
 */
export type MessageType =
  | 'init'
  | 'updateConfig'
  | 'updateNodes'
  | 'updateEdges'
  | 'saveConfig'
  | 'validationError'
  | 'toggleEditMode'
  | 'exportPNG'
  | 'exportSVG'
  | 'zoomToFit'
  | 'undo'
  | 'redo'

/**
 * 通信消息基类
 */
export interface BaseMessage {
  type: MessageType
  requestId?: string
  timestamp: number
}

/**
 * 初始化消息
 */
export interface InitMessage extends BaseMessage {
  type: 'init'
  config: ArchitectureConfig
  isEditMode: boolean
  theme: 'light' | 'dark' | 'highContrast'
}

/**
 * 更新配置消息
 */
export interface UpdateConfigMessage extends BaseMessage {
  type: 'updateConfig'
  config: Partial<ArchitectureConfig>
  syncToFile?: boolean
}

/**
 * 保存配置响应消息
 */
export interface SaveConfigMessage extends BaseMessage {
  type: 'saveConfig'
  success: boolean
  error?: string
}

/**
 * 校验错误消息
 */
export interface ValidationErrorMessage extends BaseMessage {
  type: 'validationError'
  errors: ValidationError[]
}

/**
 * 消息联合类型
 */
export type Message =
  | InitMessage
  | UpdateConfigMessage
  | SaveConfigMessage
  | ValidationErrorMessage
  | Omit<BaseMessage, 'type'> & { type: Exclude<MessageType, keyof BaseMessage> }
