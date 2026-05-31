import { useState, useEffect, useCallback, useRef } from 'react'
import {
  ReactFlow,
  useNodesState,
  useEdgesState,
  Controls,
  MiniMap,
  Background,
  Node,
  Edge,
  OnNodesChange,
  OnEdgesChange,
  OnConnect,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  ReactFlowProvider,
  useReactFlow,
  getRectOfNodes,
  getTransformForBounds
} from '@xyflow/react'
import dagre from '@dagrejs/dagre'
import { ArchitectureConfig, Message, UpdateConfigMessage } from '@shared/types'
import { convertToReactFlowData } from '@shared/utils'
import CustomNode from './components/CustomNode'
import PropertyPanel from './components/PropertyPanel'
import NodeLibrary from './components/NodeLibrary'
import Toolbar from './components/Toolbar'

const nodeTypes = {
  custom: CustomNode,
  service: CustomNode,
  database: CustomNode,
  storage: CustomNode,
  network: CustomNode,
  middleware: CustomNode,
  cache: CustomNode,
  cdn: CustomNode,
  kubernetes: CustomNode,
  function: CustomNode,
  external: CustomNode
}

// 默认边类型配置
const defaultEdgeOptions = {
  type: 'smoothstep',
  animated: false,
  style: {
    stroke: '#64748b',
    strokeWidth: 2
  }
}

function App() {
  const reactFlowWrapper = useRef<HTMLDivElement>(null)
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null)
  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])
  const [selectedElement, setSelectedElement] = useState<Node | Edge | null>(null)
  const [isEditMode, setIsEditMode] = useState(true)
  const [config, setConfig] = useState<ArchitectureConfig | null>(null)
  const [theme, setTheme] = useState<'light' | 'dark' | 'highContrast'>('dark')
  // 历史记录
  const [history, setHistory] = useState<{ nodes: Node[]; edges: Edge[] }[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const reactFlow = useReactFlow()

  /**
   * 发送消息到主线程
   */
  const postMessage = useCallback((message: Message) => {
    ;(window as any).vscodeApi?.postMessage(message)
  }, [])

  /**
   * 保存配置
   */
  const handleSave = useCallback(() => {
    postMessage({
      type: 'saveConfig',
      timestamp: Date.now()
    })
  }, [postMessage])

  /**
   * 保存历史记录
   */
  const saveHistory = useCallback((newNodes: Node[], newEdges: Edge[]) => {
    const newHistoryEntry = { nodes: [...newNodes], edges: [...newEdges] }
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1)
      return [...newHistory, newHistoryEntry]
    })
    setHistoryIndex(prev => prev + 1)
  }, [historyIndex])

  /**
   * 撤销操作
   */
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1
      const entry = history[newIndex]
      setNodes(entry.nodes)
      setEdges(entry.edges)
      setHistoryIndex(newIndex)
    }
  }, [history, historyIndex, setNodes, setEdges])

  /**
   * 重做操作
   */
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1
      const entry = history[newIndex]
      setNodes(entry.nodes)
      setEdges(entry.edges)
      setHistoryIndex(newIndex)
    }
  }, [history, historyIndex, setNodes, setEdges])

  /**
   * 自动布局
   */
  const handleAutoLayout = useCallback(() => {
    const dagreGraph = new dagre.graphlib.Graph()
    dagreGraph.setDefaultEdgeLabel(() => ({}))
    dagreGraph.setGraph({ rankdir: 'LR', nodesep: 100, ranksep: 150 })

    nodes.forEach(node => {
      dagreGraph.setNode(node.id, { width: node.width || 180, height: node.height || 60 })
    })

    edges.forEach(edge => {
      dagreGraph.setEdge(edge.source, edge.target)
    })

    dagre.layout(dagreGraph)

    const layoutedNodes = nodes.map(node => {
      const nodeWithPosition = dagreGraph.node(node.id)
      return {
        ...node,
        position: {
          x: nodeWithPosition.x - (node.width || 180) / 2,
          y: nodeWithPosition.y - (node.height || 60) / 2
        }
      }
    })

    setNodes(layoutedNodes)
    setTimeout(() => reactFlow.fitView(), 50)
  }, [nodes, edges, setNodes, reactFlow])

  /**
   * 导出PNG
   */
  const handleExportPNG = useCallback(async () => {
    try {
      const dataUrl = await reactFlow.toPng({
        background: 'var(--vscode-editor-background)',
        padding: 20
      })
      postMessage({
        type: 'exportPNG',
        data: dataUrl,
        timestamp: Date.now()
      } as any)
    } catch (e) {
      console.error('导出PNG失败', e)
    }
  }, [reactFlow, postMessage])

  /**
   * 接收主线程消息和监听键盘事件
   */
  useEffect(() => {
    let vscodeApi: any
    try {
      vscodeApi = (window as any).acquireVsCodeApi?.()
      ;(window as any).vscodeApi = vscodeApi
      console.log('VS Code API 获取成功')
    } catch (e) {
      console.error('VS Code API 获取失败', e)
    }

    const handleMessage = (event: MessageEvent) => {
      console.log('收到主线程消息', event.data)
      const message: Message = event.data
      switch (message.type) {
        case 'init':
          const initMsg = message as any
          setConfig(initMsg.config)
          setIsEditMode(initMsg.isEditMode)
          setTheme(initMsg.theme)
          const { nodes: rfNodes, edges: rfEdges } = convertToReactFlowData(initMsg.config)
          setNodes(rfNodes)
          setEdges(rfEdges)
          // 初始化历史记录
          setHistory([{ nodes: rfNodes, edges: rfEdges }])
          setHistoryIndex(0)
          break
        case 'updateConfig':
          const updateMsg = message as UpdateConfigMessage
          if (updateMsg.config) {
            setConfig(prev => prev ? { ...prev, ...updateMsg.config } : null)
            const { nodes: newNodes, edges: newEdges } = convertToReactFlowData(updateMsg.config as ArchitectureConfig)
            setNodes(newNodes)
            setEdges(newEdges)
          }
          break
        case 'themeChange':
          setTheme(message.theme as any)
          break
        case 'zoomToFit':
          reactFlow.fitView()
          break
        case 'toggleEditMode':
          setIsEditMode(prev => !prev)
          break
        case 'undo':
          handleUndo()
          break
        case 'redo':
          handleRedo()
          break
        case 'autoLayout':
          handleAutoLayout()
          break
        case 'exportPNG':
          handleExportPNG()
          break
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 's') {
        event.preventDefault()
        event.stopPropagation()
        // 发送保存命令给扩展
        postMessage({
          type: 'saveConfig',
          timestamp: Date.now()
        })
      }
    }

    window.addEventListener('message', handleMessage)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('message', handleMessage)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [setNodes, setEdges, postMessage])

  /**
   * 节点变更同步到主线程
   */
  const handleNodesChange: OnNodesChange = useCallback(
    changes => {
      if (!isEditMode) return
      const updatedNodes = applyNodeChanges(changes, nodes)
      setNodes(updatedNodes)

      // 同步回YAML
      if (config) {
        const updatedConfig: ArchitectureConfig = {
          ...config,
          nodes: updatedNodes.map(node => ({
            id: node.id,
            type: node.type || 'custom',
            label: node.data.label,
            description: node.data.description,
            position: node.position,
            size: node.width && node.height ? { width: node.width, height: node.height } : undefined,
            style: node.style,
            metadata: node.data.metadata
          }))
        }
        postMessage({
          type: 'updateConfig',
          config: updatedConfig,
          syncToFile: true,
          timestamp: Date.now()
        })
      }
    },
    [nodes, isEditMode, config, postMessage, setNodes]
  )

  /**
   * 边变更同步到主线程
   */
  const handleEdgesChange: OnEdgesChange = useCallback(
    changes => {
      if (!isEditMode) return
      const updatedEdges = applyEdgeChanges(changes, edges)
      setEdges(updatedEdges)

      if (config) {
        const updatedConfig: ArchitectureConfig = {
          ...config,
          edges: updatedEdges.map(edge => ({
            id: edge.id,
            source: edge.source,
            target: edge.target,
            label: edge.label as string,
            type: edge.type,
            style: edge.style,
            animated: edge.animated,
            metadata: edge.data?.metadata
          }))
        }
        postMessage({
          type: 'updateConfig',
          config: updatedConfig,
          syncToFile: true,
          timestamp: Date.now()
        })
      }
    },
    [edges, isEditMode, config, postMessage, setEdges]
  )

  /**
   * 连接节点创建新边
   */
  const handleConnect: OnConnect = useCallback(
    connection => {
      if (!isEditMode) return
      const newEdge = {
        ...connection,
        id: `edge-${Date.now()}`,
        type: 'default'
      }
      const updatedEdges = addEdge(newEdge, edges)
      setEdges(updatedEdges)

      if (config) {
        const updatedConfig: ArchitectureConfig = {
          ...config,
          edges: updatedEdges.map(edge => ({
            id: edge.id,
            source: edge.source,
            target: edge.target,
            label: edge.label as string,
            type: edge.type,
            style: edge.style,
            animated: edge.animated,
            metadata: edge.data?.metadata
          }))
        }
        postMessage({
          type: 'updateConfig',
          config: updatedConfig,
          syncToFile: true,
          timestamp: Date.now()
        })
      }
    },
    [edges, isEditMode, config, postMessage, setEdges]
  )

  /**
   * 节点点击选中
   */
  const handleNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedElement(node)
  }, [])

  /**
   * 边点击选中
   */
  const handleEdgeClick = useCallback((_: React.MouseEvent, edge: Edge) => {
    setSelectedElement(edge)
  }, [])

  /**
   * 画布点击取消选中
   */
  const handlePaneClick = useCallback(() => {
    setSelectedElement(null)
  }, [])

  /**
   * 拖拽添加节点
   */
  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }, [])

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault()
      if (!isEditMode || !reactFlowInstance) return

      const type = event.dataTransfer.getData('application/reactflow')
      if (!type) return

      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY
      })

      const newNode: Node = {
        id: `node-${Date.now()}`,
        type,
        position,
        data: {
          label: '新节点',
          description: ''
        }
      }

      const updatedNodes = [...nodes, newNode]
      setNodes(updatedNodes)

      if (config) {
        const updatedConfig: ArchitectureConfig = {
          ...config,
          nodes: updatedNodes.map(node => ({
            id: node.id,
            type: node.type || 'custom',
            label: node.data.label,
            description: node.data.description,
            position: node.position,
            size: node.width && node.height ? { width: node.width, height: node.height } : undefined,
            style: node.style,
            metadata: node.data.metadata
          }))
        }
        postMessage({
          type: 'updateConfig',
          config: updatedConfig,
          syncToFile: true,
          timestamp: Date.now()
        })
      }
    },
    [reactFlowInstance, nodes, isEditMode, config, postMessage, setNodes]
  )

  /**
   * 属性面板更新属性
   */
  const handlePropertyChange = useCallback(
    (id: string, properties: Record<string, any>) => {
      if (!isEditMode) return

      // 更新节点
      const nodeIndex = nodes.findIndex(n => n.id === id)
      if (nodeIndex > -1) {
        const updatedNodes = [...nodes]
        updatedNodes[nodeIndex] = {
          ...updatedNodes[nodeIndex],
          data: {
            ...updatedNodes[nodeIndex].data,
            label: properties.label || updatedNodes[nodeIndex].data.label,
            description: properties.description || updatedNodes[nodeIndex].data.description
          },
          type: properties.type || updatedNodes[nodeIndex].type,
          style: properties.style || updatedNodes[nodeIndex].style
        }
        setNodes(updatedNodes)

        if (config) {
          const updatedConfig: ArchitectureConfig = {
            ...config,
            nodes: updatedNodes.map(node => ({
              id: node.id,
              type: node.type || 'custom',
              label: node.data.label,
              description: node.data.description,
              position: node.position,
              size: node.width && node.height ? { width: node.width, height: node.height } : undefined,
              style: node.style,
              metadata: node.data.metadata
            }))
          }
          postMessage({
            type: 'updateConfig',
            config: updatedConfig,
            syncToFile: true,
            timestamp: Date.now()
          })
        }
        return
      }

      // 更新边
      const edgeIndex = edges.findIndex(e => e.id === id)
      if (edgeIndex > -1) {
        const updatedEdges = [...edges]
        updatedEdges[edgeIndex] = {
          ...updatedEdges[edgeIndex],
          label: properties.label || updatedEdges[edgeIndex].label,
          type: properties.type || updatedEdges[edgeIndex].type,
          style: properties.style || updatedEdges[edgeIndex].style,
          animated: properties.animated ?? updatedEdges[edgeIndex].animated
        }
        setEdges(updatedEdges)

        if (config) {
          const updatedConfig: ArchitectureConfig = {
            ...config,
            edges: updatedEdges.map(edge => ({
              id: edge.id,
              source: edge.source,
              target: edge.target,
              label: edge.label as string,
              type: edge.type,
              style: edge.style,
              animated: edge.animated,
              metadata: edge.data?.metadata
            }))
          }
          postMessage({
            type: 'updateConfig',
            config: updatedConfig,
            syncToFile: true,
            timestamp: Date.now()
          })
        }
      }
    },
    [nodes, edges, isEditMode, config, postMessage, setNodes, setEdges]
  )

  if (!config) {
    return <div className="app-container" style={{ padding: '20px' }}>加载中...</div>
  }

  return (
    <div className="app-container" ref={reactFlowWrapper}>
      {isEditMode && (
        <Toolbar
          onUndo={handleUndo}
          onRedo={handleRedo}
          onAutoLayout={handleAutoLayout}
          onExportPNG={handleExportPNG}
          onSave={handleSave}
        />
      )}
      {isEditMode && <NodeLibrary />}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={handleConnect}
        onInit={setReactFlowInstance}
        onNodeClick={handleNodeClick}
        onEdgeClick={handleEdgeClick}
        onPaneClick={handlePaneClick}
        onDragOver={onDragOver}
        onDrop={onDrop}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        nodesDraggable={isEditMode}
        nodesConnectable={isEditMode}
        elementsSelectable={isEditMode}
        fitView
        className={theme}
      >
        <Background />
        <Controls />
        <MiniMap pannable zoomable ariaLabel="缩略图" />
      </ReactFlow>
      {isEditMode && selectedElement && (
        <PropertyPanel
          element={selectedElement}
          onPropertyChange={handlePropertyChange}
          onClose={() => setSelectedElement(null)}
        />
      )}
    </div>
  )
}

export default function WrappedApp() {
  return (
    <ReactFlowProvider>
      <App />
    </ReactFlowProvider>
  )
}
