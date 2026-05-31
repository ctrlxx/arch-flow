import * as vscode from 'vscode'
import * as path from 'path'
import * as yaml from 'yaml'
import { parseYaml, stringifyYaml } from '../core/yamlParser'
import { ArchitectureConfig, Message, UpdateConfigMessage } from '../../shared/types'

export class ArchitectureEditorProvider implements vscode.CustomTextEditorProvider {
  private activeWebview: vscode.Webview | undefined
  private activeDocument: vscode.TextDocument | undefined
  private readonly diagnosticCollection = vscode.languages.createDiagnosticCollection('arch-flow')
  private isUpdatingDocument = false // 防止循环更新的标志位

  constructor(private readonly context: vscode.ExtensionContext) {}

  public static register(context: vscode.ExtensionContext, provider: ArchitectureEditorProvider): vscode.Disposable {
    return vscode.window.registerCustomEditorProvider(
      'arch-flow.architectureEditor',
      provider,
      {
        webviewOptions: {
          retainContextWhenHidden: true,
          enableFindWidget: true
        },
        supportsMultipleEditorsPerDocument: false
      }
    )
  }

  /**
   * 保存活跃的文档
   */
  public async saveActiveDocument(): Promise<void> {
    if (this.activeDocument) {
      await this.activeDocument.save()
    }
  }

  /**
   * 发送消息到活跃的 Webview
   */
  public postMessageToActiveWebview(message: any): Thenable<boolean> {
    if (this.activeWebview) {
      return this.postMessage(this.activeWebview, message)
    }
    return Promise.resolve(false)
  }

  public async resolveCustomTextEditor(
    document: vscode.TextDocument,
    webviewPanel: vscode.WebviewPanel,
    _token: vscode.CancellationToken
  ): Promise<void> {
    this.activeWebview = webviewPanel.webview
    this.activeDocument = document
    vscode.commands.executeCommand('setContext', 'archFlowEditorFocused', true)

    // 配置 Webview
    webviewPanel.webview.options = {
      enableScripts: true,
      localResourceRoots: [
        vscode.Uri.file(path.join(this.context.extensionPath, 'out', 'webview'))
      ]
    }

    webviewPanel.webview.html = this.getHtmlForWebview(webviewPanel.webview)

    // 文档变更监听
    const changeDocumentSubscription = vscode.workspace.onDidChangeTextDocument(e => {
      if (e.document.uri.toString() === document.uri.toString() && !this.isUpdatingDocument) {
        this.updateWebview(webviewPanel.webview, document)
      }
    })

    // 主题变更监听
    const changeThemeSubscription = vscode.workspace.onDidChangeConfiguration(e => {
      if (e.affectsConfiguration('workbench.colorTheme')) {
        this.postMessage(webviewPanel.webview, {
          type: 'themeChange',
          theme: this.getCurrentTheme(),
          timestamp: Date.now()
        })
      }
    })

    // Webview 消息监听
    const messageSubscription = webviewPanel.webview.onDidReceiveMessage(
      async (message: Message) => {
        switch (message.type) {
          case 'updateConfig':
            await this.updateConfig(document, message as UpdateConfigMessage)
            break
          case 'saveConfig':
            await document.save()
            this.postMessage(webviewPanel.webview, {
              type: 'saveConfig',
              success: true,
              timestamp: Date.now()
            })
            break
          case 'exportPNG':
            // TODO: 实现PNG导出
            break
          case 'exportSVG':
            // TODO: 实现SVG导出
            break
        }
      }
    )

    // 视图状态变更
    const viewStateSubscription = webviewPanel.onDidChangeViewState(e => {
      vscode.commands.executeCommand('setContext', 'archFlowEditorFocused', e.webviewPanel.visible)
    })

    // 面板关闭清理
    webviewPanel.onDidDispose(() => {
      changeDocumentSubscription.dispose()
      changeThemeSubscription.dispose()
      messageSubscription.dispose()
      viewStateSubscription.dispose()
      
      if (this.activeWebview === webviewPanel.webview) {
        this.activeWebview = undefined
        this.activeDocument = undefined
        vscode.commands.executeCommand('setContext', 'archFlowEditorFocused', false)
      }
    })

    // 初始加载数据
    this.updateWebview(webviewPanel.webview, document)
  }

  /**
   * 生成 Webview HTML 内容
   */
  private getHtmlForWebview(webview: vscode.Webview): string {
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.file(path.join(this.context.extensionPath, 'out', 'webview', 'assets', 'main.js'))
    )
    const cssUri = webview.asWebviewUri(
      vscode.Uri.file(path.join(this.context.extensionPath, 'out', 'webview', 'assets', 'main.css'))
    )

    const nonce = getNonce()

    return /* html */ `
      <!DOCTYPE html>
      <html lang="zh-CN">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}'; img-src ${webview.cspSource} data: blob:; worker-src 'none';">
          <link href="${cssUri}" rel="stylesheet">
          <title>架构图编辑器</title>
        </head>
        <body>
          <div id="root">加载中...</div>
          <script nonce="${nonce}" src="${scriptUri}"></script>
        </body>
      </html>
    `
  }

  /**
   * 更新 Webview 内容
   */
  private updateWebview(webview: vscode.Webview, document: vscode.TextDocument): void {
    const content = document.getText()
    const { config, errors, yamlDoc } = parseYaml(content)

    // 上报诊断信息
    this.updateDiagnostics(document.uri, errors)

    if (config) {
      this.postMessage(webview, {
        type: 'init',
        config,
        isEditMode: true,
        theme: this.getCurrentTheme(),
        timestamp: Date.now()
      } as any)
    } else {
      this.postMessage(webview, {
        type: 'validationError',
        errors,
        timestamp: Date.now()
      })
    }
  }

  /**
   * 更新 YAML 配置并写入文档
   */
  private async updateConfig(document: vscode.TextDocument, message: UpdateConfigMessage): Promise<void> {
    if (!message.syncToFile) return

    this.isUpdatingDocument = true // 设置标志位，防止循环更新

    try {
      const content = document.getText()
      const { config: existingConfig, yamlDoc } = parseYaml(content)

      if (!existingConfig) return

      const updatedConfig = { ...existingConfig, ...message.config }

      // 序列化YAML，保留原格式与注释
      const newContent = stringifyYaml(updatedConfig, yamlDoc)

      // 写入文档
      const edit = new vscode.WorkspaceEdit()
      const fullRange = new vscode.Range(
        document.positionAt(0),
        document.positionAt(content.length)
      )
      edit.replace(document.uri, fullRange, newContent)
      await vscode.workspace.applyEdit(edit)
      
      // 自动保存文档
      await document.save()
    } finally {
      // 延迟重置标志位，确保文档变更事件已处理
      setTimeout(() => {
        this.isUpdatingDocument = false
      }, 100)
    }
  }

  /**
   * 更新诊断信息到问题面板
   */
  private updateDiagnostics(uri: vscode.Uri, errors: any[]): void {
    const diagnostics: vscode.Diagnostic[] = errors.map(err => {
      const range = new vscode.Range(
        err.line,
        err.column,
        err.endLine || err.line,
        err.endColumn || err.column
      )
      const severity = err.severity === 'error'
        ? vscode.DiagnosticSeverity.Error
        : err.severity === 'warning'
        ? vscode.DiagnosticSeverity.Warning
        : vscode.DiagnosticSeverity.Information

      const diagnostic = new vscode.Diagnostic(range, err.message, severity)
      diagnostic.code = err.code
      diagnostic.source = 'Arch Flow'
      return diagnostic
    })

    this.diagnosticCollection.set(uri, diagnostics)
  }

  /**
   * 获取当前 VS Code 主题
   */
  private getCurrentTheme(): 'light' | 'dark' | 'highContrast' {
    const theme = vscode.workspace.getConfiguration('workbench').get<string>('colorTheme', '')
    if (theme.includes('Light')) return 'light'
    if (theme.includes('High Contrast')) return 'highContrast'
    return 'dark'
  }

  /**
   * 发送消息到 Webview
   */
  private postMessage(webview: vscode.Webview, message: any): Thenable<boolean> {
    return webview.postMessage({
      ...message,
      requestId: Math.random().toString(36).substr(2, 9)
    })
  }
}

/**
 * 生成随机 Nonce
 */
function getNonce(): string {
  let text = ''
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length))
  }
  return text
}
