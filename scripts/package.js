
// VS Code Extension 打包脚本
const vsce = require('@vscode/vsce');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise(resolve => {
    rl.question(prompt, resolve);
  });
}

async function packageExtension() {
  try {
    console.log('🚀 开始打包 VS Code 扩展...\n');

    const packagePath = path.join(__dirname, '..', 'arch-flow-0.1.0.vsix');

    await vsce.createVSIX({
      packagePath: packagePath,
      dependencies: false,
      useYarn: false
    });

    console.log('\n✅ 打包成功！');
    console.log(`📦 VSIX 文件: ${packagePath}`);
    
    rl.close();
  } catch (error) {
    console.error('\n❌ 打包失败:', error.message);
    rl.close();
    process.exit(1);
  }
}

packageExtension();
