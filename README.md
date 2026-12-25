# Vạn Cổ Thiên Tông

Game quản lý tông môn tu tiên chạy trên trình duyệt. Bạn là Tông chủ, thu nhận đệ tử, giao nhiệm vụ, đưa họ đột phá cảnh giới và khôi phục truyền thừa Vạn Cổ.

**Phiên bản hiện tại: 0.5.0 (Đợt C — kỳ ngộ thẻ tranh, sản nghiệp đầu tư)**

## Cách chơi

Mỗi lượt là một ngày. Bạn đặt nhiệm vụ cho từng đệ tử rồi bấm **Qua ngày**. Sau mỗi ngày, tab Sơn Môn hiện báo cáo tóm tắt và mục tiêu tông môn kèm thưởng.

Màn **Sơn Môn** là tranh bản đồ tông môn kiểu thị trấn: **9 công trình có nhãn nổi trên tranh, chạm vào mở bảng trượt lên** — Đại Điện thu nhận đệ tử chọn 1 trong 3 ứng viên, Tàng Kinh Các/Dược Viên nâng cấp, Luyện Đan Phòng luyện đan, Luyện Khí Các rèn pháp khí, Diễn Võ Trường giao nhiệm vụ, Thiên Bi Đài xem mục tiêu; Sơn Hạ Phường Thị xem sản nghiệp đầu tư; Linh Thú Viên hiện thông tin và đợt sẽ mở hệ chơi. Thanh tài nguyên cố định trên cùng, **7 tab dưới cùng**: Sơn Môn, Đệ Tử, Kỳ Ngộ (thẻ tranh mỗi ngày), Sản Nghiệp (đầu tư lãi theo ngày), Linh Mạch (mở Đợt D), Tông Môn (mục tiêu + nhật ký), Lịch Luyện (mở Đợt D).

- **Tu luyện:** đệ tử tăng tu vi. Tu vi cần để đột phá tăng theo cảnh giới: 100 → 150 → 220 → 320. Tu vi dư khi đột phá được giữ lại một nửa.
- **Săn yêu thú:** kiếm linh thạch và danh vọng, phần thưởng/rủi ro theo cảnh giới, có thể bị thương.
- **Nghỉ ngơi:** hồi thương nhanh gấp đôi, tăng trung thành và nhận trạng thái **Sung sức** giúp ngày hôm sau tu luyện/săn hiệu quả hơn.
- **Đột phá:** nút đột phá hiện rõ chi phí linh thạch và tỉ lệ thành công. Thất bại sẽ bị thương và mất một phần tu vi.
- **Công trình:** Tàng Kinh Các giúp tu luyện nhanh hơn và tăng tỉ lệ đột phá, Dược Viên sinh lương thực mỗi ngày.
- **Lương thực:** mỗi đệ tử ăn 2 lương thực/ngày. Hết lương thực thì đệ tử giảm hiệu quả, mất trung thành; đói nhiều ngày, đệ tử hết trung thành sẽ rời tông.
- **Danh vọng:** mốc 25 mở tối đa 8 đệ tử và ứng viên không còn tư chất 1; mốc 60 mở tối đa 10 đệ tử và ứng viên thường có tư chất từ 3; mốc 100 sự kiện tốt xuất hiện nhiều hơn. Mặc định tối đa 6 đệ tử.
- **Kỳ ngộ (0.5.0):** mỗi ngày 1 lượt kỳ ngộ thẻ tranh ở tab Kỳ Ngộ, kho 16 sự kiện nguyên bản (lão nhân bán đan, thương đoàn, đệ tử nhặt bí tịch, yêu thú lạc sơn môn, khách giang hồ, mưa linh khí, mỏ linh thạch lộ thiên, tông bạn cầu viện, chợ phiên, cổ mộ mở, linh thú bị thương, thầy phong thủy, đan phương thất lạc, dân sơn hạ cầu cứu, ma đạo lén vào núi, đệ tử ngộ đạo), mỗi thẻ 2-3 phương án ghi rõ chi phí/thưởng/rủi ro, kết quả áp thật vào tài nguyên/đệ tử/kho đan và hiện trên thẻ. Không đủ tài nguyên sẽ bị chặn và lượt vẫn còn; qua ngày có lượt mới, không lặp sự kiện hôm qua. Sự kiện đang chờ từ save cũ thành kỳ ngộ hôm nay.
- **Đệ tử có hồn (0.4.0):** mỗi đệ tử có **linh căn** Kim/Mộc/Thủy/Hỏa/Thổ, hiếm gặp biến dị Lôi/Băng/Phong (6%), phẩm chất Hạ/Trung/Thượng/Cực phẩm nhân tốc độ tu luyện 0,97/1/1,05/1,1; **tính cách** Chăm chỉ/Gan dạ/Cẩn thận/Hòa đồng/Kiên trì/Điềm tĩnh; **thiên phú chính + phụ** khác nhau (Linh Thể, Kiếm Tâm, Phúc Duyên, Nhân Hòa, Kim Cương Thân, Đan Đạo Sơ Ngộ, Ngộ Tính Cao, Săn Thú Lão Luyện) — mọi hiệu ứng ghi rõ trên thẻ và áp dụng thật khi qua ngày. **Chức vị** tự thăng theo cảnh giới + trung thành: Ngoại Môn → Nội Môn (Trúc Cơ) → Tinh Anh (Kim Đan, trung thành ≥60) → Trưởng Lão (Nguyên Anh, trung thành ≥75) → Thủ Tịch (Hóa Thần), kèm bonus tu luyện nhỏ.
- **Thu nhận chọn 1 trong 3 (0.4.0):** chạm Đại Điện xem 3 ứng viên hôm nay (tên, sao tư chất, linh căn, tính cách, thiên phú), chọn 1 người tốn 50 linh thạch; hai người còn lại ở lại trong ngày và có ứng viên mới bổ sung. Đổi cả lượt tốn 10 linh thạch. Ứng viên giữ nguyên khi đóng/mở bảng và tải lại trong ngày, qua ngày mới đổi. Đầy suất hoặc thiếu linh thạch sẽ bị chặn kèm thông báo.
- **Đan dược (0.4.0):** luyện ở Luyện Đan Phòng, cất kho đan của tông, dùng từ thẻ đệ tử. Tụ Linh Đan 25 linh thạch + 10 lương thực (+25 tu vi), Hồi Thương Đan 30 + 10 (giảm 2 ngày bị thương), Phá Cảnh Đan 60 + 20 (+12% tỉ lệ đột phá lần tới, hiện trên nút đột phá, dùng xong một lần là hết). Dược Viên mỗi cấp giảm 2 lương thực khi luyện đan. Tông môn nhận quà mở đầu 1 Tụ Linh Đan + 1 Hồi Thương Đan.
- **Pháp khí (0.4.0):** rèn ở Luyện Khí Các, cất kho pháp khí, trang bị/tháo/đổi từ thẻ đệ tử (mỗi đệ tử một món, đệ tử rời tông thì pháp khí trả về kho). Thanh Phong Kiếm 80 linh thạch (săn +15%), Huyền Vũ Giáp 80 (rủi ro săn -6%), Tụ Linh Ngọc 90 (tu luyện +10%), An Tâm Phù 70 (trung thành +1/ngày, đột phá +3%). Phẩm chất ngẫu nhiên: Phàm phẩm 55%, Linh phẩm 32% (hiệu ứng ×1,4), Bảo phẩm 13% (×1,8).

- **Sản nghiệp đầu tư (0.5.0):** tab Sản Nghiệp và popup Sơn Hạ Phường Thị có 5 sản nghiệp — Trà Lâu Sơn Hạ (vốn tối thiểu 50, lãi 1,0%/ngày, rủi ro 5%), Ruộng Linh Cốc (60, 0,9%, 4%), Dược Phố (80, 1,4%, 8%), Tiêu Cục Vạn Cổ (120, 1,8%, 12%), Mỏ Linh Thạch Nhỏ (200, 2,3%, 18%). Góp vốn bằng nút 50/100/200, trần vốn theo cấp 250-1.250; lãi cộng vào linh thạch khi qua ngày và hiện trong báo cáo; ngày xui lỗ 1-2,5% trừ vào vốn góp, không âm linh thạch. Rút vốn bất cứ lúc nào, phí rút 2%. Nâng cấp cấp 1-5 tốn 100-400 linh thạch, mỗi cấp +0,25% lãi và tăng trần vốn. **Tin tức thị trường** mỗi ngày cộng +0,6% lãi cho một ngành, hiện trong tab Sản Nghiệp, popup Phường Thị và báo cáo qua ngày.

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

- **0.5.0 (Đợt C):** kỳ ngộ thẻ tranh mỗi ngày 1 lượt, kho 16 sự kiện nguyên bản 2-3 lựa chọn ghi rõ chi phí/thưởng/rủi ro, kết quả hiện trên thẻ và ghi nhật ký, không lặp sự kiện hôm qua, sự kiện cũ tích hợp vào hệ kỳ ngộ; sản nghiệp đầu tư 5 ngành (trà lâu, ruộng linh cốc, dược phố, tiêu cục, mỏ linh thạch) góp/rút vốn, lãi theo ngày vào báo cáo, nâng cấp cấp 1-5, tin tức thị trường mỗi ngày cộng lãi một ngành, rủi ro lỗ trừ vào vốn; giữ nguyên tiến trình/save v3, chống cache `?v=0.5.0`.

- **0.4.0 (Đợt B):** đệ tử có hồn — linh căn (kể cả biến dị Lôi/Băng/Phong) + phẩm chất, tính cách, thiên phú chính/phụ, chức vị tự thăng theo cảnh giới + trung thành; Đại Điện thu nhận chọn 1 trong 3 ứng viên (đổi lượt 10 linh thạch, ứng viên giữ nguyên trong ngày); Luyện Đan Phòng luyện Tụ Linh/Hồi Thương/Phá Cảnh Đan vào kho đan, dùng từ thẻ đệ tử; Luyện Khí Các rèn 4 loại pháp khí phẩm chất ngẫu nhiên, trang bị/tháo/đổi từ thẻ đệ tử; đệ tử cũ tự sinh thuộc tính ổn định theo tên, giữ nguyên tiến trình và save v3, chống cache `?v=0.4.0`.

- **0.3.0 (Đợt A):** giao diện thị trấn ấn được — tranh bản đồ sơn môn mới 9 công trình có nhãn chạm mở popup sheet (Đại Điện thu nhận, Tàng Kinh Các/Dược Viên nâng cấp, Diễn Võ Trường giao nhiệm vụ, Thiên Bi Đài mục tiêu, 4 công trình còn lại ghi rõ đợt mở), thanh tài nguyên cố định trên cùng, 7 tab Sơn Môn/Đệ Tử/Kỳ Ngộ/Sản Nghiệp/Linh Mạch/Tông Môn/Lịch Luyện, thẻ đệ tử kiểu thẻ nhân vật; giữ nguyên logic cân bằng và save v3 cũ, chống cache `?v=0.3.0`.

- **0.2.2:** chống cache trình duyệt — `index.html` nạp `style.css`/`assets.js`/`game.js` kèm `?v=0.2.2` và meta no-cache để máy đã chơi bản cũ tự lên bản mới, không kẹt phiên bản cũ. Mỗi bản phát hành sau phải tăng `?v=` trong `index.html` theo đúng số phiên bản.
- **0.2.1:** tranh sơn môn ấn được với 4 vùng chạm (Đại Điện thu nhận, Tàng Kinh Các/Dược Viên nâng cấp, đình đệ tử mở tab Đệ Tử), chip nhãn nổi hiện số đệ tử/cấp công trình theo trạng thái thật, hiệu ứng chạm sáng viền; giữ nguyên 3 nút công trình dưới tranh và save v3 cũ.
- **0.2.0 (Đợt 1):** đổi tên Vạn Cổ Thiên Tông, ảnh sơn môn/sự kiện phong cách chibi màu nước, save v3 migrate an toàn, tên đệ tử không trùng (kho 60 tên), tu vi theo cảnh giới, đột phá hiện chi phí/tỉ lệ, đói kém mất trung thành và đệ tử rời tông, nghỉ ngơi có tác dụng, săn yêu thú cân lại, mốc danh vọng, sự kiện hết cho không, báo cáo qua ngày và mục tiêu tông môn kèm thưởng.
