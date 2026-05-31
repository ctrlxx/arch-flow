import * as yaml from 'yaml'
import Ajv from 'ajv'
import { ArchitectureConfig, ValidationError } from '../../shared/types'
import { convertToReactFlowData } from '../../shared/utils'

const ajv = new Ajv({ allErrors: true })

/**
 * YAML 架构图配置校验 Schema
 */
const architectureSchema = {
  type: 'object',
  required: ['version', 'nodes'],
  properties: {
    version: { type: 'string', pattern: '^\\d+\\.\\d+\\.\\d+$' },
    metadata: {
      type: 'object',
      properties: {
        name: { type: 'string' },
        description: { type: 'string' },
        author: { type: 'string' },
        createdAt: { type: 'string' },
        updatedAt: { type: 'string' }
      },
      additionalProperties: true
    },
    nodes: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'type', 'label', 'position'],
        properties: {
          id: { type: 'string' },
          type: { type: 'string' },
          label: { type: 'string' },
          description: { type: 'string' },
          position: {
            type: 'object',
            required: ['x', 'y'],
            properties: {
              x: { type: 'number' },
              y: { type: 'number' }
            }
          },
          size: {
            type: 'object',
            properties: {
              width: { type: 'number' },
              height: { type: 'number' }
            }
          },
          style: { type: 'object' },
          metadata: { type: 'object' }
        },
        additionalProperties: true
      }
    },
    edges: {
      type: 'array',
      items: {
        type: 'object',
        required: ['id', 'source', 'target'],
        properties: {
          id: { type: 'string' },
          source: { type: 'string' },
          target: { type: 'string' },
          label: { type: 'string' },
          type: { type: 'string' },
          style: { type: 'object' },
          animated: { type: 'boolean' },
          metadata: { type: 'object' }
        },
        additionalProperties: true
      }
    },
    styles: { type: 'object' },
    settings: {
      type: 'object',
      properties: {
        defaultNodeType: { type: 'string' },
        defaultEdgeType: { type: 'string' },
        theme: { type: 'string', enum: ['light', 'dark', 'auto'] }
      }
    }
  },
  additionalProperties: true
}

const validateConfig = ajv.compile(architectureSchema)

/**
 * 解析 YAML 内容为架构图配置
 * @param content YAML 字符串内容
 * @returns 解析结果，包含配置、错误信息
 */
export function parseYaml(content: string): {
  config?: ArchitectureConfig
  errors: ValidationError[]
  yamlDoc?: yaml.Document
} {
  const errors: ValidationError[] = []
  let yamlDoc: yaml.Document | undefined

  try {
    yamlDoc = yaml.parseDocument(content, {
      keepSourceTokens: true,
      prettyErrors: true
    })

    if (yamlDoc.errors.length > 0) {
      yamlDoc.errors.forEach(err => {
        const linePos = err.linePos || []
        const startPos = linePos[0] || { line: 1, col: 1 }
        const endPos = linePos[1] || startPos
        errors.push({
          code: 'YAML_SYNTAX_ERROR',
          message: err.message,
          line: startPos.line - 1,
          column: startPos.col - 1,
          endLine: endPos.line - 1,
          endColumn: endPos.col - 1,
          severity: 'error'
        })
      })
      return { errors, yamlDoc }
    }

    const config = yamlDoc.toJSON() as ArchitectureConfig

    // 结构校验
    const valid = validateConfig(config)
    if (!valid && validateConfig.errors) {
      validateConfig.errors.forEach(err => {
        // 简化错误路径转换为位置信息，实际场景可通过yaml AST 映射更精准位置
        errors.push({
          code: `SCHEMA_VALIDATION_ERROR_${err.keyword.toUpperCase()}`,
          message: `配置${err.instancePath} ${err.message}`,
          line: 0,
          column: 0,
          severity: 'error'
        })
      })
      return { config, errors, yamlDoc }
    }

    // 校验节点ID唯一性
    const nodeIds = new Set<string>()
    config.nodes.forEach((node, index) => {
      if (nodeIds.has(node.id)) {
        errors.push({
          code: 'DUPLICATE_NODE_ID',
          message: `节点ID "${node.id}" 重复`,
          line: 0,
          column: 0,
          severity: 'error'
        })
      }
      nodeIds.add(node.id)
    })

    // 校验边的源和目标节点存在
    if (config.edges) {
      config.edges.forEach((edge, index) => {
        if (!nodeIds.has(edge.source)) {
          errors.push({
            code: 'EDGE_SOURCE_NOT_FOUND',
            message: `边 "${edge.id}" 的源节点 "${edge.source}" 不存在`,
            line: 0,
            column: 0,
            severity: 'error'
          })
        }
        if (!nodeIds.has(edge.target)) {
          errors.push({
            code: 'EDGE_TARGET_NOT_FOUND',
            message: `边 "${edge.id}" 的目标节点 "${edge.target}" 不存在`,
            line: 0,
            column: 0,
            severity: 'error'
          })
        }
      })
    }

    return { config, errors, yamlDoc }
  } catch (err: any) {
    errors.push({
      code: 'PARSE_ERROR',
      message: err.message || '未知解析错误',
      line: 0,
      column: 0,
      severity: 'error'
    })
    return { errors, yamlDoc }
  }
}

/**
 * 将架构图配置序列化为 YAML 字符串，保留原格式与注释
 * @param config 架构图配置
 * @param originalYamlDoc 原始YAML文档对象，用于保留原有格式与注释
 * @returns YAML 字符串
 */
export function stringifyYaml(
  config: ArchitectureConfig,
  originalYamlDoc?: yaml.Document
): string {
  if (originalYamlDoc) {
    // 更新原始文档内容，保留注释和格式
    originalYamlDoc.set('version', config.version)
    originalYamlDoc.set('metadata', config.metadata)
    originalYamlDoc.set('nodes', config.nodes)
    originalYamlDoc.set('edges', config.edges)
    originalYamlDoc.set('styles', config.styles)
    originalYamlDoc.set('settings', config.settings)
    return originalYamlDoc.toString({
      indent: 2,
      lineWidth: 120
    })
  }

  // 没有原始文档时生成全新YAML
  return yaml.stringify(config, null, {
    indent: 2,
    lineWidth: 120
  })
}


