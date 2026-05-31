/**
 * VS Code Extension esbuild 打包配置
 * 将extension代码和所有依赖打包为单个JS文件，不需要node_modules
 */
const esbuild = require('esbuild');

/**
 * 执行打包
 * @returns {Promise<void>}
 */
async function build() {
  try {
    await esbuild.build({
      entryPoints: ['src/extension/extension.ts'],
      bundle: true,
      outfile: 'out/extension/extension.js',
      platform: 'node',
      target: 'node16', // VS Code 1.80+ 使用Node.js 16版本
      external: ['vscode'], // vscode由宿主环境提供，不需要打包
      sourcemap: false,
      minify: true, // 压缩代码减小体积
    });
    console.log('✅ Extension build completed successfully');
  } catch (error) {
    console.error('❌ Extension build failed:', error.message);
    process.exit(1);
  }
}

build();
