/**
 * 节点库组件，提供预设架构节点拖拽添加
 */
export default function NodeLibrary() {
  const nodeTypes = [
    { type: 'service', label: '微服务', color: '#3794ff' },
    { type: 'database', label: '数据库', color: '#cca700' },
    { type: 'storage', label: '对象存储', color: '#85d185' },
    { type: 'network', label: '网关/负载均衡', color: '#ff8800' },
    { type: 'middleware', label: '消息队列', color: '#c586c0' },
    { type: 'cache', label: '缓存服务', color: '#4ec9b0' },
    { type: 'cdn', label: 'CDN/静态资源', color: '#dcdcaa' },
    { type: 'kubernetes', label: 'K8S集群', color: '#326ce5' },
    { type: 'function', label: 'Serverless函数', color: '#ff7800' },
    { type: 'external', label: '外部依赖', color: '#d16969' },
    { type: 'custom', label: '自定义节点', color: 'var(--vscode-icon-foreground)' }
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
              backgroundColor: `${nodeType.color}20`
            }}
          >
            <span className="node-item-color" style={{ backgroundColor: nodeType.color }}></span>
            <span className="node-item-label">{nodeType.label}</span>
          </div>
        ))}
      </div>
      <div className="node-library-actions">
        <button className="action-button primary">添加新节点</button>
        <button className="action-button">自定义节点</button>
      </div>
    </div>
  )
}
