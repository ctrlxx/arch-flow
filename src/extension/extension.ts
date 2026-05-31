import * as vscode from 'vscode'
import { ArchitectureEditorProvider } from './editor/ArchitectureEditorProvider'

export function activate(context: vscode.ExtensionContext) {
  // 注册自定义编辑器
  const provider = new ArchitectureEditorProvider(context)
  context.subscriptions.push(ArchitectureEditorProvider.register(context, provider))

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

  // 快捷键命令：保存
  context.subscriptions.push(
    vscode.commands.registerCommand('arch-flow.save', async () => {
      await provider.saveActiveDocument()
    })
  )

  // 快捷键命令：自适应窗口
  context.subscriptions.push(
    vscode.commands.registerCommand('arch-flow.zoomToFit', () => {
      provider.postMessageToActiveWebview({
        type: 'zoomToFit',
        timestamp: Date.now()
      })
    })
  )

  // 快捷键命令：导出PNG
  context.subscriptions.push(
    vscode.commands.registerCommand('arch-flow.exportPNG', () => {
      provider.postMessageToActiveWebview({
        type: 'exportPNG',
        timestamp: Date.now()
      })
    })
  )

  // 快捷键命令：切换编辑模式
  context.subscriptions.push(
    vscode.commands.registerCommand('arch-flow.toggleEditMode', () => {
      provider.postMessageToActiveWebview({
        type: 'toggleEditMode',
        timestamp: Date.now()
      })
    })
  )

  // 快捷键命令：撤销
  context.subscriptions.push(
    vscode.commands.registerCommand('arch-flow.undo', () => {
      provider.postMessageToActiveWebview({
        type: 'undo',
        timestamp: Date.now()
      })
    })
  )

  // 快捷键命令：重做
  context.subscriptions.push(
    vscode.commands.registerCommand('arch-flow.redo', () => {
      provider.postMessageToActiveWebview({
        type: 'redo',
        timestamp: Date.now()
      })
    })
  )

  // 快捷键命令：自动布局
  context.subscriptions.push(
    vscode.commands.registerCommand('arch-flow.autoLayout', () => {
      provider.postMessageToActiveWebview({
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
