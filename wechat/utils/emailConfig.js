/**
 * 邮件 + 云存储配置
 *
 * 照片走微信云开发云存储（国内腾讯云 COS，真机可传，无需配 uploadFile 域名）
 * 开通：开发者工具顶部「云开发」→ 开通环境 → 把环境 ID 填到 cloudEnv
 */
module.exports = {
  toEmail: '1369538692@qq.com',
  fromName: 'Hello Miss Han',

  // 云开发环境 ID
  cloudEnv: 'convenient-hedgehog-d1bd89b84840',

  // 云存储桶名称（云开发控制台 → 存储 → 存储桶管理）
  storageBucket: 'user-photo',

  // 与 index.html 中 WEB3FORMS_KEYS 保持一致
  web3formsKeys: [
    '40780a5a-cfa2-47e1-b536-5c10e5c54546',
    'd7ca9191-5279-4760-b092-c539c8160d66'
  ]
};
