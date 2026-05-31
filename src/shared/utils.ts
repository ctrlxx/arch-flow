import { ArchitectureConfig } from './types'

/**
 * 将架构图配置转换为 React Flow 兼容的节点和边格式
 * @param config 架构图配置
 * @returns React Flow 格式的节点和边
 */
export function convertToReactFlowData(config: ArchitectureConfig): {
  nodes: any[]
  edges: any[]
} {
  const nodes = config.nodes.map(node => ({
    id: node.id,
    type: node.type,
    position: node.position,
    data: {
      description: node.description,
      metadata: node.metadata,
      ...node
    },
    style: node.style,
    width: node.size?.width,
    height: node.size?.height
  }))

  const edges = (config.edges || []).map(edge => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    type: edge.type || 'default',
    label: edge.label,
    animated: edge.animated,
    style: edge.style,
    data: {
      metadata: edge.metadata,
      ...edge
    }
  }))

  return { nodes, edges }
}
