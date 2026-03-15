/**
 * miniprogram-ci 自动上传脚本
 * 使用前请配置好 privateKeyPath 和 appid
 *
 * 使用方法: node scripts/upload.js
 */
const ci = require('miniprogram-ci')
const path = require('path')

const project = new ci.Project({
  appid: process.env.WX_APPID || 'your-appid-here',
  type: 'miniProgram',
  projectPath: path.resolve(__dirname, '../dist/build/mp-weixin'),
  privateKeyPath: path.resolve(__dirname, '../private.key'),
  ignores: ['node_modules/**/*']
})

async function upload() {
  const version = require('../package.json').version
  const desc = `考研Show v${version} - ${new Date().toLocaleString('zh-CN')}`

  console.log(`📦 正在上传 ${desc}`)

  try {
    const uploadResult = await ci.upload({
      project,
      version,
      desc,
      setting: {
        es6: true,
        es7: true,
        minify: true,
        codeProtect: false,
        autoPrefixWXSS: true
      },
      onProgressUpdate: console.log
    })

    console.log('✅ 上传成功！', uploadResult)
  } catch (error) {
    console.error('❌ 上传失败：', error.message)
    process.exit(1)
  }
}

upload()
