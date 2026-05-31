/**
 * 节点库组件，提供预设架构节点拖拽添加
 */
export default function NodeLibrary() {
  const nodeTypes = [
    { type: 'service', label: '微服务', color: '#3b82f6' },
    { type: 'database', label: '数据库', color: '#f59e0b' },
    { type: 'storage', label: '对象存储', color: '#10b981' },
    { type: 'network', label: '网关/负载均衡', color: '#f97316' },
    { type: 'middleware', label: '消息队列', color: '#8b5cf6' },
    { type: 'cache', label: '缓存服务', color: '#06b6d4' },
    { type: 'cdn', label: 'CDN/静态资源', color: '#84cc16' },
    { type: 'kubernetes', label: 'K8S集群', color: '#2563eb' },
    { type: 'function', label: 'Serverless函数', color: '#ea580c' },
    { type: 'external', label: '外部依赖', color: '#dc2626' },
    { type: 'custom', label: '自定义节点', color: '#64748b' }
  ]

  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType)
    event.dataTransfer.effectAllowed = 'move'
  }

  return (
    <div className="node-library">
      <div className="node-library-header">
        <h3>节点库</h3>
      </div>
      <div className="node-grid">
        {nodeTypes.map(nodeType => (
          <div
            key={nodeType.type}
            className="node-item"
            draggable
            onDragStart={e => onDragStart(e, nodeType.type)}
            style={{
              borderColor: nodeType.color,
              backgroundColor: `${nodeType.color}25`,
            }}
          >
            <span className="node-item-color" style={{ backgroundColor: nodeType.color }}></span>
            <span className="node-item-label">{nodeType.label}</span>
          </div>
        ))}
      </div>
      <div className="node-library-actions">
        <button className="action-button primary"><span>添加新节点</span></button>
        <button className="action-button"><span>自定义节点</span></button>
      </div>
    </div>
  )
}
