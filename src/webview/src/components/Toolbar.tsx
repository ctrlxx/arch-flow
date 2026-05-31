/**
 * 架构视图左侧工具栏组件
 */
import { useCallback } from 'react'

interface ToolbarProps {
  onUndo: () => void
  onRedo: () => void
  onAutoLayout: () => void
  onExportPNG: () => void
  onSave: () => void
}

export default function Toolbar({ onUndo, onRedo, onAutoLayout, onExportPNG, onSave }: ToolbarProps) {
  /**
   * 菜单项点击处理
   */
  const handleMenuClick = useCallback((action: () => void) => {
    action()
  }, [])

  const menuGroups = [
    {
      label: '视图',
      items: [
        { icon: '👁️', label: '概览', action: () => console.log('概览') },
        { icon: '⚙️', label: '设置', action: () => console.log('设置') }
      ]
    },
    {
      label: '文件',
      items: [
        { icon: '💾', label: '保存', action: onSave },
        { icon: '📥', label: '另存为', action: () => console.log('另存为') },
        { icon: '📤', label: '导入', action: () => console.log('导入') },
        { icon: '📤', label: '导出', action: onExportPNG }
      ]
    },
    {
      label: '生成',
      items: [
        { icon: '📇', label: '生成卡片', action: () => console.log('生成卡片') },
        { icon: '📝', label: '生成笔记', action: () => console.log('生成笔记') },
        { icon: '📄', label: '生成摘要', action: () => console.log('生成摘要') },
        { icon: '🧠', label: '生成思维导图', action: () => console.log('生成思维导图') }
      ]
    },
    {
      label: '操作',
      items: [
        { icon: '↩️', label: '撤销', action: onUndo },
        { icon: '↪️', label: '重做', action: onRedo },
        { icon: '🔄', label: '自动布局', action: onAutoLayout }
      ]
    }
  ]

  return (
    <div className="toolbar">
      <div className="toolbar-header">
        <span className="toolbar-title">架构视图</span>
      </div>
      {menuGroups.map((group, groupIndex) => (
        <div key={groupIndex} className="menu-group">
          <div className="menu-group-label">{group.label}</div>
          {group.items.map((item, itemIndex) => (
            <div
              key={itemIndex}
              className="menu-item"
              onClick={() => handleMenuClick(item.action)}
            >
              <span className="menu-item-icon">{item.icon}</span>
              <span className="menu-item-label">{item.label}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
