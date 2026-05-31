import { useState, useEffect } from 'react'
import { Node, Edge } from '@xyflow/react'

interface PropertyPanelProps {
  element: Node | Edge
  onPropertyChange: (id: string, properties: Record<string, any>) => void
  onClose: () => void
}

/**
 * 属性编辑面板组件
 */
export default function PropertyPanel({ element, onPropertyChange, onClose }: PropertyPanelProps) {
  const [label, setLabel] = useState('')
  const [description, setDescription] = useState('')
  const [type, setType] = useState('')
  const [animated, setAnimated] = useState(false)
  const [lineStyle, setLineStyle] = useState('solid')
  const [lineColor, setLineColor] = useState('')
  const [lineWidth, setLineWidth] = useState(2)

  useEffect(() => {
    if ('data' in element) {
      // 节点属性
      setLabel(element.data.label || '')
      setDescription(element.data.description || '')
      setType(element.type || 'custom')
    } else {
      // 边属性
      setLabel((element.label as string) || '')
      setType(element.type || 'default')
      setAnimated(element.animated || false)
      const style = element.style || {}
      setLineStyle(style.strokeDasharray ? 'dashed' : 'solid')
      setLineColor(style.stroke || 'var(--vscode-icon-foreground)')
      setLineWidth(style.strokeWidth || 2)
    }
  }, [element])

  const handleApply = () => {
    if ('data' in element) {
      // 节点更新
      onPropertyChange(element.id, {
        label,
        description,
        type
      })
    } else {
      // 边更新
      const style: Record<string, any> = {
        stroke: lineColor,
        strokeWidth: lineWidth
      }
      if (lineStyle === 'dashed') {
        style.strokeDasharray = '5,5'
      }
      onPropertyChange(element.id, {
        label,
        type,
        animated,
        style
      })
    }
  }

  const isNode = 'data' in element

  return (
    <div className="property-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3>{isNode ? '节点属性' : '连线属性'}</h3>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--vscode-foreground)',
            cursor: 'pointer',
            fontSize: 16
          }}
        >
          ×
        </button>
      </div>

      <div className="form-group">
        <label>ID</label>
        <input type="text" value={element.id} disabled />
      </div>

      <div className="form-group">
        <label>显示名称</label>
        <input
          type="text"
          value={label}
          onChange={e => setLabel(e.target.value)}
          onBlur={handleApply}
        />
      </div>

      {isNode && (
        <div className="form-group">
          <label>描述</label>
          <textarea
            rows={3}
            value={description}
            onChange={e => setDescription(e.target.value)}
            onBlur={handleApply}
          />
        </div>
      )}

      <div className="form-group">
        <label>类型</label>
        {isNode ? (
          <select value={type} onChange={e => { setType(e.target.value); handleApply() }}>
            <option value="custom">自定义</option>
            <option value="service">微服务</option>
            <option value="database">数据库</option>
            <option value="storage">对象存储</option>
            <option value="network">网关/负载均衡</option>
            <option value="middleware">消息队列</option>
            <option value="cache">缓存服务</option>
            <option value="cdn">CDN/静态资源</option>
            <option value="kubernetes">K8S集群</option>
            <option value="function">Serverless函数</option>
            <option value="external">外部依赖</option>
          </select>
        ) : (
          <select value={type} onChange={e => { setType(e.target.value); handleApply() }}>
            <option value="default">默认</option>
            <option value="smooth">平滑曲线</option>
            <option value="step">阶梯线</option>
            <option value="straight">直线</option>
          </select>
        )}
      </div>

      {!isNode && (
        <>
          <div className="form-group">
            <label>连线样式</label>
            <select value={lineStyle} onChange={e => { setLineStyle(e.target.value); handleApply() }}>
              <option value="solid">实线</option>
              <option value="dashed">虚线</option>
            </select>
          </div>

          <div className="form-group">
            <label>连线颜色</label>
            <input
              type="color"
              value={lineColor.startsWith('#') ? lineColor : '#cccccc'}
              onChange={e => { setLineColor(e.target.value); handleApply() }}
              style={{ height: 32, padding: 2 }}
            />
          </div>

          <div className="form-group">
            <label>连线粗细: {lineWidth}px</label>
            <input
              type="range"
              min="1"
              max="10"
              value={lineWidth}
              onChange={e => { setLineWidth(Number(e.target.value)); handleApply() }}
            />
          </div>

          <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              id="animated"
              checked={animated}
              onChange={e => { setAnimated(e.target.checked); handleApply() }}
            />
            <label htmlFor="animated" style={{ margin: 0 }}>流动动画</label>
          </div>
        </>
      )}
    </div>
  )
}
