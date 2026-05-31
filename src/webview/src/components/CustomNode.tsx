import { NodeProps, useNodeId, Handle, Position } from '@xyflow/react'

/**
 * 自定义架构节点组件
 */
export default function CustomNode({ data, selected }: NodeProps) {
  const nodeId = useNodeId()

  // 根据节点类型设置不同的边框颜色
  const getNodeColor = (type: string) => {
    switch (type) {
      case 'service':
        return '#3b82f6'
      case 'database':
        return '#f59e0b'
      case 'storage':
        return '#10b981'
      case 'network':
        return '#f97316'
      case 'middleware':
        return '#8b5cf6'
      case 'cache':
        return '#06b6d4'
      case 'cdn':
        return '#84cc16'
      case 'kubernetes':
        return '#2563eb'
      case 'function':
        return '#ea580c'
      case 'external':
        return '#dc2626'
      default:
        return '#64748b'
    }
  }

  const nodeColor = getNodeColor(data.type || 'custom')

  return (
    <>
      {/* 输入连接点 */}
      <Handle
        type="target"
        position={Position.Left}
        style={{
          width: 10,
          height: 10,
          background: '#64748b',
          border: '2px solid #1e293b'
        }}
      />
      
      <div
        className={`custom-node ${selected ? 'selected' : ''}`}
        style={{
          borderColor: nodeColor,
          background: `linear-gradient(135deg, #1e293b 0%, ${nodeColor}20 100%)`,
        }}
      >
        <div className="node-label">{data.label}</div>
        <div className="node-type">{data.type || 'custom'}</div>
        {data.description && (
          <div className="node-description">
            {data.description}
          </div>
        )}
      </div>
      
      {/* 输出连接点 */}
      <Handle
        type="source"
        position={Position.Right}
        style={{
          width: 10,
          height: 10,
          background: '#64748b',
          border: '2px solid #1e293b'
        }}
      />
    </>
  )
}
