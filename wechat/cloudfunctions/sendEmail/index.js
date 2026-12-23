/**
 * 云函数：通过 QQ 邮箱 SMTP 发信（腾讯云机房，国内稳定）
 *
 * 配置 cloudfunctions/sendEmail/config.json：
 *   SMTP_USER = QQ邮箱
 *   SMTP_PASS = QQ邮箱授权码（不是登录密码）
 *
 * 获取授权码：QQ邮箱网页版 → 设置 → 账户 → POP3/SMTP服务 → 开启并生成授权码
 * 然后在微信开发者工具中：右键 sendEmail → 上传并部署：云端安装依赖
 */
const nodemailer = require('nodemailer');

function loadConfig() {
  try {
    // eslint-disable-next-line import/no-dynamic-require, global-require
    return require('./config.json') || {};
  } catch (e) {
    return {};
  }
}

exports.main = async (event) => {
  const to = String((event && event.to) || '').trim();
  const subject = (event && event.subject) || '【Hello Miss Han】';
  const body = (event && event.body) || '';

  const fileCfg = loadConfig();
  const user = String(
    process.env.SMTP_USER || fileCfg.SMTP_USER || ''
  ).trim();
  const pass = String(
    process.env.SMTP_PASS || fileCfg.SMTP_PASS || ''
  ).trim();

  if (!user || !pass) {
    return {
      ok: false,
      message:
        '未配置发信授权码。请在 cloudfunctions/sendEmail/config.json 填写 SMTP_PASS（QQ邮箱授权码），再右键云函数「上传并部署」'
    };
  }
  if (!to) {
    return { ok: false, message: '缺少收件人' };
  }

  const transporter = nodemailer.createTransport({
    host: 'smtp.qq.com',
    port: 465,
    secure: true,
    auth: { user, pass }
  });

  await transporter.sendMail({
    from: `"Hello Miss Han" <${user}>`,
    to,
    subject,
    text: body
  });

  return { ok: true };
};
