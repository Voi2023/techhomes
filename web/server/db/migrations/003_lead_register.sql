-- Đăng ký nhà thầu/đại lý là một loại lead riêng (trước đây gửi chung loại 'quote').
ALTER TABLE leads DROP CONSTRAINT leads_kind_check;
ALTER TABLE leads ADD CONSTRAINT leads_kind_check CHECK (kind IN ('quote', 'callback', 'register'));
UPDATE leads SET kind = 'register' WHERE kind = 'quote' AND who LIKE 'Đăng ký %';
-- Trạng thái xử lý: mới → đã liên hệ → xong / bỏ.
ALTER TABLE leads ADD CONSTRAINT leads_status_check CHECK (status IN ('new', 'contacted', 'done', 'dropped'));
CREATE INDEX leads_status ON leads (status, created_at DESC);
