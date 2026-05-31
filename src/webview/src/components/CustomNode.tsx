import { NodeProps, useNodeId } from '@xyflow/react'

/**
 * 自定义架构节点组件
 */
export default function CustomNode({ data, selected }: NodeProps) {
  const nodeId = useNodeId()

  // 根据节点类型设置不同的边框颜色
  const getNodeColor = (type: string) => {
    switch (type) {
      case 'service':
        return '#3794ff'
      case 'database':
        return '#cca700'
      case 'storage':
        return '#85d185'
      case 'network':
        return '#ff8800'
      case 'middleware':
        return '#c586c0'
      case 'cache':
        return '#4ec9b0'
      case 'cdn':
        return '#dcdcaa'
      case 'kubernetes':
        return '#326ce5'
      case 'function':
        return '#ff7800'
      case 'external':
        return '#d16969'
      default:
        return 'var(--vscode-icon-foreground)'
    }
  }

  return (
    <div
      className={`custom-node ${selected ? 'selected' : ''}`}
      style={{
        borderColor: getNodeColor(data.type || 'custom'),
        minWidth: 150,
        maxWidth: 250
      }}
    >
      <div className="node-label">{data.label}</div>
      <div className="node-type">{data.type || 'custom'}</div>
      {data.description && (
        <div style={{ marginTop: 4, fontSize: '11px', opacity: 0.8 }}>
          {data.description}
        </div>
      )}
    </div>
  )
}
