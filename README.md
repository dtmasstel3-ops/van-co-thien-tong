# Vạn Cổ Thiên Tông

Game quản lý tông môn tu tiên chạy trên trình duyệt. Bạn là Tông chủ, thu nhận đệ tử, giao nhiệm vụ, đưa họ đột phá cảnh giới và khôi phục truyền thừa Vạn Cổ.

**Phiên bản hiện tại: 0.3.0 (Đợt A — giao diện thị trấn ấn được)**

## Cách chơi

Mỗi lượt là một ngày. Bạn đặt nhiệm vụ cho từng đệ tử rồi bấm **Qua ngày**. Sau mỗi ngày, tab Sơn Môn hiện báo cáo tóm tắt và mục tiêu tông môn kèm thưởng.

Màn **Sơn Môn** là tranh bản đồ tông môn kiểu thị trấn: **9 công trình có nhãn nổi trên tranh, chạm vào mở bảng trượt lên** — Đại Điện thu nhận đệ tử, Tàng Kinh Các/Dược Viên nâng cấp, Diễn Võ Trường giao nhiệm vụ, Thiên Bi Đài xem mục tiêu; Luyện Đan Phòng, Luyện Khí Các, Linh Thú Viên và Sơn Hạ Phường Thị hiện thông tin và đợt sẽ mở hệ chơi. Thanh tài nguyên cố định trên cùng, **7 tab dưới cùng**: Sơn Môn, Đệ Tử, Kỳ Ngộ (sự kiện), Sản Nghiệp (mở Đợt C), Linh Mạch (mở Đợt D), Tông Môn (mục tiêu + nhật ký), Lịch Luyện (mở Đợt D).

- **Tu luyện:** đệ tử tăng tu vi. Tu vi cần để đột phá tăng theo cảnh giới: 100 → 150 → 220 → 320. Tu vi dư khi đột phá được giữ lại một nửa.
- **Săn yêu thú:** kiếm linh thạch và danh vọng, phần thưởng/rủi ro theo cảnh giới, có thể bị thương.
- **Nghỉ ngơi:** hồi thương nhanh gấp đôi, tăng trung thành và nhận trạng thái **Sung sức** giúp ngày hôm sau tu luyện/săn hiệu quả hơn.
- **Đột phá:** nút đột phá hiện rõ chi phí linh thạch và tỉ lệ thành công. Thất bại sẽ bị thương và mất một phần tu vi.
- **Công trình:** Tàng Kinh Các giúp tu luyện nhanh hơn và tăng tỉ lệ đột phá, Dược Viên sinh lương thực mỗi ngày.
- **Lương thực:** mỗi đệ tử ăn 2 lương thực/ngày. Hết lương thực thì đệ tử giảm hiệu quả, mất trung thành; đói nhiều ngày, đệ tử hết trung thành sẽ rời tông.
- **Danh vọng:** mốc 25 mở tối đa 8 đệ tử và ứng viên không còn tư chất 1; mốc 60 mở tối đa 10 đệ tử và ứng viên thường có tư chất từ 3; mốc 100 sự kiện tốt xuất hiện nhiều hơn. Mặc định tối đa 6 đệ tử.
- **Sự kiện:** mọi lựa chọn đều ghi rõ chi phí/phần thưởng, không còn phần thưởng cho không.

**Mục tiêu:** đưa một đệ tử đến cảnh giới Hóa Thần (thường mất khoảng 90–120 ngày nếu chơi hợp lý).
**Thua:** tông môn không còn đệ tử và không đủ 50 linh thạch để thu nhận người mới.

## Chạy game

- Mở file `index.html` bằng trình duyệt là chơi được, kể cả offline.
- Hoặc chơi qua GitHub Pages: vào repo **Settings → Pages → Build and deployment → Deploy from a branch**, chọn branch `main`, thư mục `/ (root)`, rồi bấm **Save**. Sau ít phút game sẽ có ở địa chỉ dạng `https://dtmasstel3-ops.github.io/van-co-thien-tong/`.

Tiến trình được lưu tự động trong trình duyệt (save v3, tự chuyển đổi từ save cũ `tong-mon-tu-tien-v2`; save hỏng sẽ được tạo mới thay vì trắng màn hình). Nút **⚙️ Bắt đầu mới** sẽ xóa tiến trình hiện tại. Xóa dữ liệu trình duyệt sẽ mất tiến trình.

## Cấu trúc

- `index.html`: giao diện
- `style.css`: kiểu dáng (kem sáng, viền nâu vàng, tử đằng/trúc)
- `game.js`: logic game
- `assets.js`: ảnh sơn môn và ảnh sự kiện đã tối ưu, nhúng dạng base64 để mở file offline vẫn có ảnh và push qua GitHub connector dạng text được

## Lịch sử phiên bản

- **0.3.0 (Đợt A):** giao diện thị trấn ấn được — tranh bản đồ sơn môn mới 9 công trình có nhãn chạm mở popup sheet (Đại Điện thu nhận, Tàng Kinh Các/Dược Viên nâng cấp, Diễn Võ Trường giao nhiệm vụ, Thiên Bi Đài mục tiêu, 4 công trình còn lại ghi rõ đợt mở), thanh tài nguyên cố định trên cùng, 7 tab Sơn Môn/Đệ Tử/Kỳ Ngộ/Sản Nghiệp/Linh Mạch/Tông Môn/Lịch Luyện, thẻ đệ tử kiểu thẻ nhân vật; giữ nguyên logic cân bằng và save v3 cũ, chống cache `?v=0.3.0`.

- **0.2.2:** chống cache trình duyệt — `index.html` nạp `style.css`/`assets.js`/`game.js` kèm `?v=0.2.2` và meta no-cache để máy đã chơi bản cũ tự lên bản mới, không kẹt phiên bản cũ. Mỗi bản phát hành sau phải tăng `?v=` trong `index.html` theo đúng số phiên bản.
- **0.2.1:** tranh sơn môn ấn được với 4 vùng chạm (Đại Điện thu nhận, Tàng Kinh Các/Dược Viên nâng cấp, đình đệ tử mở tab Đệ Tử), chip nhãn nổi hiện số đệ tử/cấp công trình theo trạng thái thật, hiệu ứng chạm sáng viền; giữ nguyên 3 nút công trình dưới tranh và save v3 cũ.
- **0.2.0 (Đợt 1):** đổi tên Vạn Cổ Thiên Tông, ảnh sơn môn/sự kiện phong cách chibi màu nước, save v3 migrate an toàn, tên đệ tử không trùng (kho 60 tên), tu vi theo cảnh giới, đột phá hiện chi phí/tỉ lệ, đói kém mất trung thành và đệ tử rời tông, nghỉ ngơi có tác dụng, săn yêu thú cân lại, mốc danh vọng, sự kiện hết cho không, báo cáo qua ngày và mục tiêu tông môn kèm thưởng.
