-- =============================================
-- 在「云开发控制台」执行，不是小程序代码
-- 路径：云开发 → 数据库 → SQL 工作台（或 PostgreSQL / 数据模型 里的 SQL）
-- 作用：让桶 user-photo 允许上传和读取
-- =============================================

DROP POLICY IF EXISTS user_photo_select ON storage.objects;
DROP POLICY IF EXISTS user_photo_insert ON storage.objects;

CREATE POLICY user_photo_select ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'user-photo');

CREATE POLICY user_photo_insert ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'user-photo');
