import * as vscode from 'vscode'
import { ArchitectureEditorProvider } from './editor/ArchitectureEditorProvider'

export function activate(context: vscode.ExtensionContext) {
  // 注册自定义编辑器
  context.subscriptions.push(ArchitectureEditorProvider.register(context))

  // 注册打开编辑器命令
  context.subscriptions.push(
    vscode.commands.registerCommand('arch-flow.openEditor', () => {
      const activeEditor = vscode.window.activeTextEditor
      if (activeEditor && /\.architecture\.ya?ml$|arch\.ya?ml$/.test(activeEditor.document.fileName)) {
        const uri = activeEditor.document.uri
        vscode.commands.executeCommand('vscode.openWith', uri, 'arch-flow.architectureEditor')
      } else {
        vscode.window.showErrorMessage('请先打开一个架构图YAML文件（*.architecture.yaml/arch.yaml）')
      }
    })
  )

  // 保存当前活跃的编辑器webview引用
  let activeWebview: vscode.Webview | undefined

  // 注册自定义编辑器时保存webview引用
  context.subscriptions.push(
    vscode.window.registerCustomEditorProvider(
      'arch-flow.architectureEditor',
      {
        resolveCustomTextEditor: async (document, webviewPanel, token) => {
          activeWebview = webviewPanel.webview
          const provider = new ArchitectureEditorProvider(context)
          await provider.resolveCustomTextEditor(document, webviewPanel, token)
          webviewPanel.onDidDispose(() => {
            if (activeWebview === webviewPanel.webview) {
              activeWebview = undefined
            }
          })
        }
      },
      {
        webviewOptions: { retainContextWhenHidden: true },
        supportsMultipleEditorsPerDocument: false
      }
    )
  )

  // 快捷键命令：自适应窗口
  context.subscriptions.push(
    vscode.commands.registerCommand('arch-flow.zoomToFit', () => {
      activeWebview?.postMessage({
        type: 'zoomToFit',
        timestamp: Date.now()
      })
    })
  )

  // 快捷键命令：导出PNG
  context.subscriptions.push(
    vscode.commands.registerCommand('arch-flow.exportPNG', () => {
      activeWebview?.postMessage({
        type: 'exportPNG',
        timestamp: Date.now()
      })
    })
  )

  // 快捷键命令：切换编辑模式
  context.subscriptions.push(
    vscode.commands.registerCommand('arch-flow.toggleEditMode', () => {
      activeWebview?.postMessage({
        type: 'toggleEditMode',
        timestamp: Date.now()
      })
    })
  )

  // 快捷键命令：撤销
  context.subscriptions.push(
    vscode.commands.registerCommand('arch-flow.undo', () => {
      activeWebview?.postMessage({
        type: 'undo',
        timestamp: Date.now()
      })
    })
  )

  // 快捷键命令：重做
  context.subscriptions.push(
    vscode.commands.registerCommand('arch-flow.redo', () => {
      activeWebview?.postMessage({
        type: 'redo',
        timestamp: Date.now()
      })
    })
  )

  // 快捷键命令：自动布局
  context.subscriptions.push(
    vscode.commands.registerCommand('arch-flow.autoLayout', () => {
      activeWebview?.postMessage({
        type: 'autoLayout',
        timestamp: Date.now()
      })
    })
  )

  console.log('Arch Flow 扩展已激活')
}

export function deactivate() {
  console.log('Arch Flow 扩展已卸载')
}
