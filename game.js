// Vạn Cổ Thiên Tông 0.5.0 — Đợt C: kỳ ngộ thẻ tranh mỗi ngày, sản nghiệp đầu tư.
// Game quản lý tông môn nhẹ: thu nhận đệ tử, giao nhiệm vụ theo ngày,
// đột phá cảnh giới, nâng công trình, xử lý sự kiện và khôi phục truyền thừa.

const PHIEN_BAN = "0.5.0";
const REALMS = ["Luyện Khí", "Trúc Cơ", "Kim Đan", "Nguyên Anh", "Hóa Thần"];
// Tu vi cần để đột phá khỏi cảnh giới hiện tại (Luyện Khí -> ... -> Nguyên Anh).
const TU_VI_CAN = [100, 150, 220, 320];
// Linh thạch cần cho mỗi lần đột phá, theo cảnh giới hiện tại.
const GIA_DOT_PHA = [40, 80, 140, 220];

// Kho 60 tên đệ tử; thu nhận/migrate không để trùng tên trong tông.
const TEN_DE = [
  "Lâm Tịnh", "Trần Phong", "Thẩm Vân", "Tô Nhan", "Hàn Lập", "Lý Thanh",
  "Đoàn Dạ", "Quân Mặc", "Mộ Dung", "Bạch Hạo", "Tạ Linh", "Doãn Trần",
  "Cố Trường An", "Diệp Vô Song", "Giang Nguyệt", "Hứa Thanh Sơn", "Khương Tử Nha",
  "Lạc Thiên", "Mạc Vấn", "Nam Cung Tuyết", "Ngọc Diện", "Ôn Như Ngọc",
  "Phong Lăng", "Quý Vô Ưu", "Sở Lưu Hương", "Tần Mục", "Thượng Quan Uyển",
  "Tiêu Dao", "Tô Mộ Bạch", "Trình Anh", "Từ Phúc", "Vân Trung Quân",
  "Vệ Thanh", "Yến Thanh", "Âu Dương Phong", "Bùi Vô Ngân", "Chu Chỉ Nhược",
  "Dương Quá", "Độc Cô Cầu Bại", "Hạ Tử Vi", "Hoắc Kiến Hoa", "Kỷ Hiểu Lam",
  "Liễu Như Yên", "Lục Tiểu Phụng", "Mạnh Hạo Nhiên", "Ngụy Vô Tiện", "Nhậm Doanh Doanh",
  "Phương Thế Ngọc", "Quách Tĩnh", "Tạ Tốn", "Thạch Phá Thiên",
  "Tiêu Phong", "Trương Vô Kỵ", "Vương Ngữ Yên", "Viên Thừa Chí",
  "Yến Nam Thiên", "Ân Tố Tố", "Bạch Triển Đường", "Cao Tiệm Ly", "Đoàn Dự",
];

const NHIEM_VU = {
  tuLuyen: "Tu luyện",
  saYeuThu: "Săn yêu thú",
  nghi: "Nghỉ ngơi",
};

const SAVE_KEY = "van-co-thien-tong-v3";
const SAVE_KEY_CU = "tong-mon-tu-tien-v2";
const TEN_MAC_DINH = "Vạn Cổ Thiên Tông";
const TEN_MAC_DINH_CU = ["Thanh Vân Môn", "Tông môn"];
const MAX_CONG_TRINH = 5;
const GIA_THU_NHAN = 50;
const GIA_DOI_UNG_VIEN = 10;

// Linh căn: ngũ hành thường gặp, biến dị Lôi/Băng/Phong hiếm (6%).
// Phẩm chất linh căn nhân hệ số tốc độ tu luyện.
const LINH_CAN = [
  { id: "kim", ten: "Kim", icon: "🟡" },
  { id: "moc", ten: "Mộc", icon: "🌿" },
  { id: "thuy", ten: "Thủy", icon: "💧" },
  { id: "hoa", ten: "Hỏa", icon: "🔥" },
  { id: "tho", ten: "Thổ", icon: "🪨" },
  { id: "loi", ten: "Lôi", icon: "⚡", bienDi: true },
  { id: "bang", ten: "Băng", icon: "❄️", bienDi: true },
  { id: "phong", ten: "Phong", icon: "🌪️", bienDi: true },
];
const PHAM_CHAT_LINH_CAN = [
  { id: "ha", ten: "Hạ phẩm", heSo: 0.97, trongSo: 40 },
  { id: "trung", ten: "Trung phẩm", heSo: 1.0, trongSo: 35 },
  { id: "thuong", ten: "Thượng phẩm", heSo: 1.05, trongSo: 18 },
  { id: "cuc", ten: "Cực phẩm", heSo: 1.1, trongSo: 7 },
];

// Tính cách: hiệu ứng nhẹ nhưng thật.
// tuLuyen/san/dan tính %, ruiRo/dotPha tính điểm %, trungThanh tính điểm/ngày,
// doiTrungThanh là mức mất trung thành khi đói, thuongNgay cộng/trừ ngày bị thương khi săn.
const TINH_CACH = [
  { id: "cham-chi", ten: "Chăm chỉ", icon: "📖", hieuUng: { tuLuyen: 10 } },
  { id: "gan-da", ten: "Gan dạ", icon: "🦁", hieuUng: { san: 20, ruiRo: 4 } },
  { id: "can-than", ten: "Cẩn thận", icon: "🛡️", hieuUng: { ruiRo: -6, thuongNgay: -1 } },
  { id: "hoa-dong", ten: "Hòa đồng", icon: "🤝", hieuUng: { trungThanh: 2 } },
  { id: "kien-tri", ten: "Kiên trì", icon: "🧱", hieuUng: { dotPha: 4 } },
  { id: "diem-tinh", ten: "Điềm tĩnh", icon: "🍵", hieuUng: { dotPha: 2, doiTrungThanh: -5 } },
];

// Thiên phú chính mạnh hơn phụ; hai thiên phú của một đệ tử luôn khác nhau.
const THIEN_PHU = [
  { id: "linh-the", ten: "Linh Thể", icon: "✨", chinh: { tuLuyen: 15 }, phu: { tuLuyen: 7 } },
  { id: "kiem-tam", ten: "Kiếm Tâm", icon: "🗡️", chinh: { san: 25 }, phu: { san: 12 } },
  { id: "phuc-duyen", ten: "Phúc Duyên", icon: "🍀", chinh: { dotPha: 6 }, phu: { dotPha: 3 } },
  { id: "nhan-hoa", ten: "Nhân Hòa", icon: "🌸", chinh: { trungThanh: 2 }, phu: { trungThanh: 1 } },
  { id: "kim-cuong-than", ten: "Kim Cương Thân", icon: "💪", chinh: { ruiRo: -6 }, phu: { ruiRo: -3 } },
  { id: "dan-dao", ten: "Đan Đạo Sơ Ngộ", icon: "⚗️", chinh: { dan: 40 }, phu: { dan: 20 } },
  { id: "ngo-tinh", ten: "Ngộ Tính Cao", icon: "🧠", chinh: { tuLuyen: 10, dotPha: 3 }, phu: { tuLuyen: 5, dotPha: 2 } },
  { id: "san-thu", ten: "Săn Thú Lão Luyện", icon: "🏹", chinh: { san: 15, ruiRo: -3 }, phu: { san: 8, ruiRo: -2 } },
];

// Đan dược: giá luyện ở Luyện Đan Phòng, Dược Viên mỗi cấp giảm 2 lương thực.
const DAN_DUOC = {
  tuLinh: { ten: "Tụ Linh Đan", icon: "💊", linhThach: 25, luongThuc: 10,
    moTa: "+25 tu vi cho 1 đệ tử (Đan Đạo Sơ Ngộ tăng thêm)" },
  hoiThuong: { ten: "Hồi Thương Đan", icon: "🩹", linhThach: 30, luongThuc: 10,
    moTa: "Giảm 2 ngày bị thương cho 1 đệ tử" },
  phaCanh: { ten: "Phá Cảnh Đan", icon: "🔮", linhThach: 60, luongThuc: 20,
    moTa: "+12% tỉ lệ đột phá lần tới cho 1 đệ tử" },
};
const PHA_CANH_BONUS = 12;

// Pháp khí: rèn ở Luyện Khí Các, phẩm chất ngẫu nhiên nhân hiệu ứng.
const PHAP_KHI = {
  kiem: { ten: "Thanh Phong Kiếm", icon: "⚔️", gia: 80, hieuUng: { san: 15 },
    moTa: "Săn yêu thú nhận thêm linh thạch" },
  giap: { ten: "Huyền Vũ Giáp", icon: "🛡️", gia: 80, hieuUng: { ruiRo: -6 },
    moTa: "Giảm rủi ro bị thương khi săn yêu thú" },
  ngoc: { ten: "Tụ Linh Ngọc", icon: "💠", gia: 90, hieuUng: { tuLuyen: 10 },
    moTa: "Tu luyện nhanh hơn" },
  phu: { ten: "An Tâm Phù", icon: "📿", gia: 70, hieuUng: { trungThanh: 1, dotPha: 3 },
    moTa: "Trung thành tăng đều, đột phá vững hơn" },
};
const PHAM_CHAT_PHAP_KHI = [
  { id: "pham", ten: "Phàm phẩm", heSo: 1, trongSo: 55 },
  { id: "linh", ten: "Linh phẩm", heSo: 1.4, trongSo: 32 },
  { id: "bao", ten: "Bảo phẩm", heSo: 1.8, trongSo: 13 },
];
const TAB_SON_MON = "son-mon";
const TAB_DE_TU = "de-tu";
const TAB_KY_NGO = "ky-ngo";
const TAB_SAN_NGHIEP = "san-nghiep";
const TAB_LINH_MACH = "linh-mach";
const TAB_TONG_MON = "tong-mon";
const TAB_LICH_LUYEN = "lich-luyen";
const CAC_TAB = [TAB_SON_MON, TAB_DE_TU, TAB_KY_NGO, TAB_SAN_NGHIEP, TAB_LINH_MACH, TAB_TONG_MON, TAB_LICH_LUYEN];

let state = null;
let tabHienTai = TAB_SON_MON;
let popupCongTrinh = null;
let dangKhoiTao = false;

// ---------- Tiện ích ----------

const $ = (id) =>
  typeof document === "undefined" || !document.getElementById
    ? null
    : document.getElementById(id);
const ngauNhien = (n) => Math.floor(Math.random() * n);
const chonNgau = (list) => (list && list.length ? list[ngauNhien(list.length)] : null);
const kep = (x, min, max) => Math.min(max, Math.max(min, x));
const thanhCong = (msg) => [true, msg];
const thatBai = (msg) => [false, msg];
const laObject = (x) => x !== null && typeof x === "object" && !Array.isArray(x);

function thoat(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function soNguyen(value, macDinh, min, max) {
  let n = NaN;
  if (typeof value === "number") n = value;
  else if (typeof value === "string" && value.trim() !== "") n = Number(value);
  if (!Number.isFinite(n)) return macDinh;
  return kep(Math.floor(n), min, max);
}

function chuoiSach(value, toiDa) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, toiDa || 200);
}

function dinhDangDelta(n) {
  return n > 0 ? `+${n}` : `${n}`;
}

function anhGame(khoa) {
  if (typeof ANH_GAME === "undefined" || !ANH_GAME) return "";
  const src = ANH_GAME[khoa];
  return typeof src === "string" ? src : "";
}

// ---------- Quy tắc cân bằng dùng chung ----------

// Tối đa đệ tử theo danh vọng: mặc định 6, >=25 là 8, >=60 là 10.
// Nhận số danh vọng, object trạng thái, hoặc không truyền (dùng state hiện tại).
function maxDeTu(s) {
  let danhVong = 0;
  if (typeof s === "number") danhVong = s;
  else if (laObject(s)) danhVong = soNguyen(s.danhVong, 0, 0, 1000000);
  else if (state) danhVong = state.danhVong;
  if (danhVong >= 60) return 10;
  if (danhVong >= 25) return 8;
  return 6;
}

// Tu vi cần để đột phá khỏi cảnh giới của đệ tử (hoặc số cảnh giới truyền vào).
// Hóa Thần là cảnh giới cao nhất nên trả null.
function tuViCan(d) {
  const canhGioi = laObject(d) ? d.canhGioi : d;
  const idx = soNguyen(canhGioi, 0, 0, REALMS.length - 1);
  return idx < TU_VI_CAN.length ? TU_VI_CAN[idx] : null;
}

function giaDotPha(d) {
  const canhGioi = laObject(d) ? d.canhGioi : d;
  const idx = soNguyen(canhGioi, 0, 0, REALMS.length - 1);
  return idx < GIA_DOT_PHA.length ? GIA_DOT_PHA[idx] : null;
}

// Tỉ lệ đột phá (%): 55 + tư chất*5 - cảnh giới*7 + Tàng Kinh Các*3, kẹp 15-92.
function tiLeDotPha(d, s) {
  let canhGioi = 0;
  let tuChat = 3;
  let tangKinh = state ? state.tangKinh : 0;
  if (laObject(d)) {
    canhGioi = soNguyen(d.canhGioi, 0, 0, REALMS.length - 1);
    tuChat = soNguyen(d.tuChat, 3, 1, 5);
  } else if (typeof d === "number") {
    canhGioi = soNguyen(d, 0, 0, REALMS.length - 1);
    if (typeof s === "number") tuChat = soNguyen(s, 3, 1, 5);
  }
  if (laObject(s)) tangKinh = soNguyen(s.tangKinh, 0, 0, MAX_CONG_TRINH);
  else if (typeof arguments[2] === "number") {
    tangKinh = soNguyen(arguments[2], 0, 0, MAX_CONG_TRINH);
  }
  let bonus = 0;
  if (laObject(d)) {
    bonus += hieuUngDeTu(d, laObject(s) ? s : state).dotPha || 0;
    bonus += soNguyen(d.phaCanh, 0, 0, 50);
  }
  return kep(Math.round(55 + tuChat * 5 - canhGioi * 7 + tangKinh * 3 + bonus), 15, 95);
}

// ---------- Sự kiện: mỗi sự kiện có nhiều lựa chọn ----------
// Mọi nhãn lựa chọn đều ghi rõ chi phí/phần thưởng, không có thưởng cho không.
// Mỗi lựa chọn trả về [thành công?, nội dung]. Nếu thất bại, sự kiện vẫn chờ chọn lại.

const SU_KIEN = [
  {
    id: "dan-duoc",
    tieu: "Lão nhân bán đan dược",
    moTa: "Đan dược này luyện từ linh thảo trăm năm, chỉ người có duyên mới mua được.",
    lua: [
      {
        nhan: "Mua một viên (-40 linh thạch, +18 tu vi cho 1 đệ tử ngẫu nhiên)",
        ap: (s) => {
          const d = chonNgau(s.deTu);
          if (!d) return thatBai("Tông môn chưa có đệ tử để dùng đan dược.");
          if (s.linhThach < 40) return thatBai("Không đủ 40 linh thạch.");
          s.linhThach -= 40;
          d.tuVi += 18;
          return thanhCong(`${d.ten} dùng đan dược, tăng 18 tu vi.`);
        },
      },
      {
        nhan: "Đổi dược liệu (-20 lương thực, +10 tu vi cho 1 đệ tử ngẫu nhiên)",
        ap: (s) => {
          const d = chonNgau(s.deTu);
          if (!d) return thatBai("Tông môn chưa có đệ tử để dùng dược liệu.");
          if (s.luongThuc < 20) return thatBai("Không đủ 20 lương thực.");
          s.luongThuc -= 20;
          d.tuVi += 10;
          return thanhCong(`Tông môn đổi được dược liệu, ${d.ten} tăng 10 tu vi.`);
        },
      },
      {
        nhan: "Từ chối (không tốn gì)",
        ap: () => thanhCong("Lão nhân lắc đầu rồi bỏ đi."),
      },
    ],
  },
  {
    id: "ma-dao",
    tieu: "Ma đạo lén vào núi",
    moTa: "Có tiếng động lạ trên sơn đạo, hình như có kẻ đang dò xét tông môn.",
    lua: [
      {
        nhan: "Phái đệ tử trấn giữ (+5 danh vọng, 1 đệ tử khỏe bị thương 2 ngày; không có ai khỏe thì mất 30 linh thạch)",
        ap: (s) => {
          const d = chonNgau(s.deTu.filter((x) => x.thuongTich === 0));
          if (!d) {
            s.linhThach = Math.max(0, s.linhThach - 30);
            return thanhCong("Không có đệ tử khỏe mạnh, ma đạo cướp mất 30 linh thạch.");
          }
          d.thuongTich = 2;
          s.danhVong += 5;
          return thanhCong(`Ma đạo bị đẩy lui, danh vọng tăng 5. ${d.ten} bị thương 2 ngày.`);
        },
      },
      {
        nhan: "Đóng núi gia cố (-20 linh thạch, tránh thiệt hại)",
        ap: (s) => {
          if (s.linhThach < 20) return thatBai("Không đủ 20 linh thạch để gia cố.");
          s.linhThach -= 20;
          return thanhCong("Tông môn gia cố sơn môn, ma đạo không dám đến gần.");
        },
      },
      {
        nhan: "Bỏ mặc (50% mất 40 linh thạch, 50% không sao)",
        ap: (s) => {
          if (ngauNhien(2) === 0) {
            s.linhThach = Math.max(0, s.linhThach - 40);
            return thanhCong("Ma đạo cướp mất 40 linh thạch rồi biến mất.");
          }
          return thanhCong("Ma đạo tự rút lui, tông môn không bị thiệt hại.");
        },
      },
    ],
  },
  {
    id: "thuong-doan",
    tieu: "Thương đoàn ghé núi",
    moTa: "Một thương đoàn nghỉ chân trước cổng, muốn mua linh dược của tông môn.",
    lua: [
      {
        nhan: "Bán linh dược (-30 lương thực, +45 linh thạch)",
        ap: (s) => {
          if (s.luongThuc < 30) {
            return thatBai("Không đủ 30 lương thực để bán linh dược.");
          }
          s.luongThuc -= 30;
          s.linhThach += 45;
          return thanhCong("Tông môn bán linh dược, tốn 30 lương thực, nhận 45 linh thạch.");
        },
      },
      {
        nhan: "Mua lương thực (-40 linh thạch, +35 lương thực)",
        ap: (s) => {
          if (s.linhThach < 40) return thatBai("Không đủ 40 linh thạch để mua lương thực.");
          s.linhThach -= 40;
          s.luongThuc += 35;
          return thanhCong("Tông môn mua được 35 lương thực.");
        },
      },
      {
        nhan: "Từ chối (không tốn, không nhận gì)",
        ap: () => thanhCong("Thương đoàn đi tiếp, không để lại gì."),
      },
    ],
  },
  {
    id: "ngo-dao",
    tieu: "Đệ tử ngộ đạo giữa đêm",
    moTa: "Trong đêm yên tĩnh, một đệ tử bỗng có cảm ngộ, cả tông môn đều thức giấc.",
    lua: [
      {
        nhan: "Cho ngộ đạo (+15 tu vi cho 1 đệ tử ngẫu nhiên)",
        ap: (s) => {
          const d = chonNgau(s.deTu);
          if (!d) return thatBai("Tông môn chưa có đệ tử.");
          d.tuVi += 15;
          return thanhCong(`${d.ten} ngộ đạo, tăng 15 tu vi.`);
        },
      },
      {
        nhan: "Gọi về nghỉ ngơi (đệ tử bị thương hồi phục nhanh hơn 1 ngày)",
        ap: (s) => {
          let soNguoi = 0;
          s.deTu.forEach((d) => {
            if (d.thuongTich > 0) {
              d.thuongTich = Math.max(0, d.thuongTich - 1);
              soNguoi++;
            }
          });
          return thanhCong(
            soNguoi
              ? "Đệ tử bị thương được nghỉ ngơi, hồi phục nhanh hơn 1 ngày."
              : "Không ai bị thương, mọi người đều ngủ ngon."
          );
        },
      },
    ],
  },
  {
    id: "bi-tich",
    tieu: "Đệ tử nhặt được bí tịch",
    moTa: "Một đệ tử quét dọn Tàng Kinh Các, phát hiện cuốn bí tịch cũ kẹp sau giá sách.",
    lua: [
      {
        nhan: "Cho đệ tử nghiên cứu (-15 linh thạch mua giấy mực, +10 tu vi cho 1 đệ tử ngẫu nhiên)",
        ap: (s) => {
          const d = chonNgau(s.deTu);
          if (!d) return thatBai("Tông môn chưa có đệ tử.");
          if (s.linhThach < 15) return thatBai("Không đủ 15 linh thạch.");
          s.linhThach -= 15;
          d.tuVi += 10;
          return thanhCong(`${d.ten} nghiên cứu bí tịch, tăng 10 tu vi.`);
        },
      },
      {
        nhan: "Cất vào Tàng Kinh Các (+3 danh vọng)",
        ap: (s) => {
          s.danhVong += 3;
          return thanhCong("Bí tịch được cất giữ cẩn thận, danh vọng tăng 3.");
        },
      },
      {
        nhan: "Bán cho tiệm sách sơn hạ (+18 linh thạch, -2 danh vọng)",
        ap: (s) => {
          s.linhThach += 18;
          s.danhVong = Math.max(0, s.danhVong - 2);
          return thanhCong("Bán bí tịch được 18 linh thạch, nhưng danh vọng giảm 2.");
        },
      },
    ],
  },
  {
    id: "yeu-thu-lac",
    tieu: "Yêu thú lạc vào sơn môn",
    moTa: "Một con yêu thú nhỏ bị thương chạy lạc vào sân, mắt nhìn đệ tử đầy cảnh giác.",
    lua: [
      {
        nhan: "Chữa trị rồi thả đi (-15 lương thực, +4 danh vọng)",
        ap: (s) => {
          if (s.luongThuc < 15) return thatBai("Không đủ 15 lương thực.");
          s.luongThuc -= 15;
          s.danhVong += 4;
          return thanhCong("Yêu thú được chữa trị rồi thả về rừng, danh vọng tăng 4.");
        },
      },
      {
        nhan: "Đuổi đi (70% không sao, 30% đệ tử bị thương 1 ngày)",
        ap: (s) => {
          const d = chonNgau(s.deTu.filter((x) => x.thuongTich === 0));
          if (d && ngauNhien(100) < 30) {
            d.thuongTich = 1;
            return thanhCong(`Yêu thú hoảng loạn cào ${d.ten} bị thương 1 ngày rồi chạy mất.`);
          }
          return thanhCong("Yêu thú tự chạy khỏi sơn môn, không ai bị thương.");
        },
      },
      {
        nhan: "Thu phục lấy nội đan (60% +25 linh thạch, 40% đệ tử bị thương 2 ngày)",
        ap: (s) => {
          const d = chonNgau(s.deTu.filter((x) => x.thuongTich === 0));
          if (!d) return thatBai("Không có đệ tử khỏe mạnh để ra tay.");
          if (ngauNhien(100) < 60) {
            s.linhThach += 25;
            return thanhCong(`${d.ten} thu phục yêu thú, bán nội đan được 25 linh thạch.`);
          }
          d.thuongTich = 2;
          return thanhCong(`Yêu thú vùng vẫy làm ${d.ten} bị thương 2 ngày rồi trốn thoát.`);
        },
      },
    ],
  },
  {
    id: "khach-giang-ho",
    tieu: "Khách giang hồ xin tá túc",
    moTa: "Một kiếm khách phong trần ghé sơn môn, xin nghỉ một đêm và hứa sẽ hậu tạ.",
    lua: [
      {
        nhan: "Tiếp đãi chu đáo (-20 lương thực, +5 danh vọng, đệ tử trung thành +3)",
        ap: (s) => {
          if (s.luongThuc < 20) return thatBai("Không đủ 20 lương thực.");
          s.luongThuc -= 20;
          s.danhVong += 5;
          s.deTu.forEach((d) => { d.trungThanh = kep(d.trungThanh + 3, 0, 100); });
          return thanhCong("Kiếm khách cảm kích, danh vọng tăng 5, đệ tử thêm gắn bó (trung thành +3).");
        },
      },
      {
        nhan: "Cho nghỉ ở nhà khách (-10 linh thạch, 50% được tặng 20 linh thạch, 50% chỉ được lời cảm ơn)",
        ap: (s) => {
          if (s.linhThach < 10) return thatBai("Không đủ 10 linh thạch.");
          s.linhThach -= 10;
          if (ngauNhien(2) === 0) {
            s.linhThach += 20;
            return thanhCong("Kiếm khách hậu tạ 20 linh thạch trước khi rời đi.");
          }
          return thanhCong("Kiếm khách cảm ơn rồi lặng lẽ rời đi lúc bình minh.");
        },
      },
      {
        nhan: "Từ chối khéo (không tốn gì)",
        ap: () => thanhCong("Kiếm khách gật đầu, xuống núi tìm quán trọ."),
      },
    ],
  },
  {
    id: "mua-linh-khi",
    tieu: "Mưa linh khí",
    moTa: "Mây ngũ sắc tụ trên đỉnh núi, linh khí dày đặc như sương sớm, hiếm gặp trong năm.",
    lua: [
      {
        nhan: "Cho toàn tông bế quan hứng linh khí (mọi đệ tử +3 tu vi)",
        ap: (s) => {
          if (!s.deTu.length) return thatBai("Tông môn chưa có đệ tử.");
          s.deTu.forEach((d) => { d.tuVi += 3; });
          return thanhCong("Toàn tông hứng mưa linh khí, mỗi đệ tử tăng 3 tu vi.");
        },
      },
      {
        nhan: "Hứng linh khí tưới Dược Viên (+20 lương thực)",
        ap: (s) => {
          s.luongThuc += 20;
          return thanhCong("Dược Viên được tưới linh khí, thu thêm 20 lương thực.");
        },
      },
      {
        nhan: "Kết tụ linh thạch (-10 lương thực bày trận, +20 linh thạch)",
        ap: (s) => {
          if (s.luongThuc < 10) return thatBai("Không đủ 10 lương thực để bày trận.");
          s.luongThuc -= 10;
          s.linhThach += 20;
          return thanhCong("Trận pháp kết tụ được 20 linh thạch từ mưa linh khí.");
        },
      },
    ],
  },
  {
    id: "mo-lo-thien",
    tieu: "Mỏ linh thạch lộ thiên",
    moTa: "Đệ tử tuần núi phát hiện vệt quặng linh thạch lộ ra sau cơn mưa lớn.",
    lua: [
      {
        nhan: "Khai thác ngay (-20 lương thực nuôi thợ, +25 linh thạch)",
        ap: (s) => {
          if (s.luongThuc < 20) return thatBai("Không đủ 20 lương thực.");
          s.luongThuc -= 20;
          s.linhThach += 25;
          return thanhCong("Khai thác được 25 linh thạch từ mỏ lộ thiên.");
        },
      },
      {
        nhan: "Phái đệ tử đào sâu (65% +32 linh thạch, 35% đệ tử bị thương 2 ngày)",
        ap: (s) => {
          const d = chonNgau(s.deTu.filter((x) => x.thuongTich === 0));
          if (!d) return thatBai("Không có đệ tử khỏe mạnh để đào mỏ.");
          if (ngauNhien(100) < 65) {
            s.linhThach += 32;
            return thanhCong(`${d.ten} đào sâu trúng mạch quặng, thu 32 linh thạch.`);
          }
          d.thuongTich = 2;
          return thanhCong(`Đất đá sạt xuống làm ${d.ten} bị thương 2 ngày, mỏ phải tạm đóng.`);
        },
      },
      {
        nhan: "Báo quan phủ sơn hạ (+4 danh vọng)",
        ap: (s) => {
          s.danhVong += 4;
          return thanhCong("Quan phủ khen tông môn ngay thẳng, danh vọng tăng 4.");
        },
      },
    ],
  },
  {
    id: "tong-ban-cau-vien",
    tieu: "Tông bạn cầu viện",
    moTa: "Tông môn lân cận bị yêu thú quấy phá, sai đệ tử mang thư đến cầu viện.",
    lua: [
      {
        nhan: "Phái đệ tử trợ giúp (+8 danh vọng, 1 đệ tử khỏe bị thương 1 ngày; không có ai khỏe thì -3 danh vọng)",
        ap: (s) => {
          const d = chonNgau(s.deTu.filter((x) => x.thuongTich === 0));
          if (!d) {
            s.danhVong = Math.max(0, s.danhVong - 3);
            return thanhCong("Không có đệ tử khỏe mạnh để trợ giúp, danh vọng giảm 3.");
          }
          d.thuongTich = 1;
          s.danhVong += 8;
          return thanhCong(`${d.ten} trợ giúp tông bạn đẩy lui yêu thú, danh vọng tăng 8, bị thương nhẹ 1 ngày.`);
        },
      },
      {
        nhan: "Tặng đan dược ứng cứu (-1 Tụ Linh Đan trong kho, +6 danh vọng)",
        ap: (s) => {
          if (!s.khoDan || !s.khoDan.tuLinh) return thatBai("Kho đan chưa có Tụ Linh Đan.");
          s.khoDan.tuLinh--;
          s.danhVong += 6;
          return thanhCong("Tặng 1 Tụ Linh Đan cho tông bạn, danh vọng tăng 6.");
        },
      },
      {
        nhan: "Khéo léo từ chối (-2 danh vọng)",
        ap: (s) => {
          s.danhVong = Math.max(0, s.danhVong - 2);
          return thanhCong("Tông bạn thất vọng ra về, danh vọng giảm 2.");
        },
      },
    ],
  },
  {
    id: "cho-phien",
    tieu: "Chợ phiên sơn hạ",
    moTa: "Sơn Hạ Phường Thị mở chợ phiên, hàng hóa phong phú, giá cả hôm nay rất hời.",
    lua: [
      {
        nhan: "Mua lương thực dự trữ (-30 linh thạch, +32 lương thực)",
        ap: (s) => {
          if (s.linhThach < 30) return thatBai("Không đủ 30 linh thạch.");
          s.linhThach -= 30;
          s.luongThuc += 32;
          return thanhCong("Mua được 32 lương thực giá hời ở chợ phiên.");
        },
      },
      {
        nhan: "Bán dược liệu (-25 lương thực, +32 linh thạch)",
        ap: (s) => {
          if (s.luongThuc < 25) return thatBai("Không đủ 25 lương thực.");
          s.luongThuc -= 25;
          s.linhThach += 32;
          return thanhCong("Bán dược liệu ở chợ phiên, nhận 32 linh thạch.");
        },
      },
      {
        nhan: "Cho đệ tử dạo chợ (đệ tử trung thành +4)",
        ap: (s) => {
          if (!s.deTu.length) return thatBai("Tông môn chưa có đệ tử.");
          s.deTu.forEach((d) => { d.trungThanh = kep(d.trungThanh + 4, 0, 100); });
          return thanhCong("Đệ tử dạo chợ phiên vui vẻ, trung thành tăng 4.");
        },
      },
    ],
  },
  {
    id: "co-mo",
    tieu: "Cổ mộ mở cửa",
    moTa: "Sau trận động đất nhỏ, cửa một cổ mộ cổ xưa lộ ra ở sườn núi phía sau.",
    lua: [
      {
        nhan: "Phái đệ tử thám hiểm (55% +28 linh thạch, 45% đệ tử bị thương 3 ngày)",
        ap: (s) => {
          const d = chonNgau(s.deTu.filter((x) => x.thuongTich === 0));
          if (!d) return thatBai("Không có đệ tử khỏe mạnh để thám hiểm.");
          if (ngauNhien(100) < 55) {
            s.linhThach += 28;
            return thanhCong(`${d.ten} thám hiểm cổ mộ, mang về bảo vật trị giá 28 linh thạch.`);
          }
          d.thuongTich = 3;
          return thanhCong(`Cơ quan cổ mộ làm ${d.ten} bị thương 3 ngày, phải rút lui tay trắng.`);
        },
      },
      {
        nhan: "Thuê thợ sơn hạ đào (-30 linh thạch, +38 linh thạch tiền cổ vật)",
        ap: (s) => {
          if (s.linhThach < 30) return thatBai("Không đủ 30 linh thạch thuê thợ.");
          s.linhThach += 8;
          return thanhCong("Thợ đào được cổ vật bán 38 linh thạch, trừ tiền thuê còn lãi 8.");
        },
      },
      {
        nhan: "Niêm phong cổ mộ (+3 danh vọng)",
        ap: (s) => {
          s.danhVong += 3;
          return thanhCong("Tông môn niêm phong cổ mộ, dân sơn hạ khen ngợi, danh vọng tăng 3.");
        },
      },
    ],
  },
  {
    id: "linh-thu-bi-thuong",
    tieu: "Linh thú bị thương trước cổng",
    moTa: "Một con linh thú nhỏ nằm thoi thóp trước cổng sơn môn, trên cổ còn đeo vòng ngọc.",
    lua: [
      {
        nhan: "Dùng Hồi Thương Đan cứu chữa (-1 Hồi Thương Đan, +6 danh vọng, đệ tử trung thành +3)",
        ap: (s) => {
          if (!s.khoDan || !s.khoDan.hoiThuong) return thatBai("Kho đan chưa có Hồi Thương Đan.");
          s.khoDan.hoiThuong--;
          s.danhVong += 6;
          s.deTu.forEach((d) => { d.trungThanh = kep(d.trungThanh + 3, 0, 100); });
          return thanhCong("Linh thú hồi phục, quấn quýt đệ tử, danh vọng tăng 6, trung thành tăng 3.");
        },
      },
      {
        nhan: "Chăm sóc bằng lương thực (-15 lương thực, +3 danh vọng)",
        ap: (s) => {
          if (s.luongThuc < 15) return thatBai("Không đủ 15 lương thực.");
          s.luongThuc -= 15;
          s.danhVong += 3;
          return thanhCong("Linh thú dần khỏe lại rồi về rừng, danh vọng tăng 3.");
        },
      },
      {
        nhan: "Đuổi đi (không tốn gì, -2 danh vọng)",
        ap: (s) => {
          s.danhVong = Math.max(0, s.danhVong - 2);
          return thanhCong("Dân sơn hạ xì xào tông môn lạnh lùng, danh vọng giảm 2.");
        },
      },
    ],
  },
  {
    id: "thay-phong-thuy",
    tieu: "Thầy phong thủy ghé núi",
    moTa: "Một thầy phong thủy đi qua, nói sơn môn có long mạch, chỉ cần bày trận là linh khí tụ lại.",
    lua: [
      {
        nhan: "Thuê bày trận tụ linh (-35 linh thạch, mọi đệ tử +4 tu vi)",
        ap: (s) => {
          if (!s.deTu.length) return thatBai("Tông môn chưa có đệ tử.");
          if (s.linhThach < 35) return thatBai("Không đủ 35 linh thạch.");
          s.linhThach -= 35;
          s.deTu.forEach((d) => { d.tuVi += 4; });
          return thanhCong("Trận tụ linh thành công, mỗi đệ tử tăng 4 tu vi.");
        },
      },
      {
        nhan: "Nghe thầy chỉ điểm miễn phí (50% +10 tu vi cho 1 đệ tử, 50% chỉ là lời nói suông)",
        ap: (s) => {
          const d = chonNgau(s.deTu);
          if (!d) return thatBai("Tông môn chưa có đệ tử.");
          if (ngauNhien(2) === 0) {
            d.tuVi += 10;
            return thanhCong(`${d.ten} nghe chỉ điểm mà ngộ ra, tăng 10 tu vi.`);
          }
          return thanhCong("Thầy phong thủy nói một hồi rồi đi, không ai ngộ được gì.");
        },
      },
      {
        nhan: "Tiễn khách (không tốn gì)",
        ap: () => thanhCong("Thầy phong thủy lắc đầu xuống núi."),
      },
    ],
  },
  {
    id: "dan-phuong-that-lac",
    tieu: "Đan phương thất lạc",
    moTa: "Trong đống sách cũ có một đan phương viết tay, nét chữ đã mờ nhưng vẫn đọc được.",
    lua: [
      {
        nhan: "Thử luyện theo đan phương (-20 linh thạch, -10 lương thực, +1 Tụ Linh Đan vào kho)",
        ap: (s) => {
          if (s.linhThach < 20 || s.luongThuc < 10) {
            return thatBai("Cần 20 linh thạch và 10 lương thực để thử luyện.");
          }
          s.linhThach -= 20;
          s.luongThuc -= 10;
          s.khoDan.tuLinh++;
          return thanhCong("Luyện thành 1 Tụ Linh Đan theo đan phương, đã cất vào kho đan.");
        },
      },
      {
        nhan: "Bán đan phương cho dược phố (+20 linh thạch)",
        ap: (s) => {
          s.linhThach += 20;
          return thanhCong("Dược phố mua đan phương với giá 20 linh thạch.");
        },
      },
      {
        nhan: "Cất kỹ trong Tàng Kinh Các (+2 danh vọng)",
        ap: (s) => {
          s.danhVong += 2;
          return thanhCong("Đan phương được cất giữ, danh vọng tăng 2.");
        },
      },
    ],
  },
  {
    id: "pham-nhan-cau-cuu",
    tieu: "Dân sơn hạ cầu cứu",
    moTa: "Dân làng dưới núi lên cầu cứu: ruộng linh cốc bị sâu bệnh, mùa màng sắp mất trắng.",
    lua: [
      {
        nhan: "Phái đệ tử xuống giúp (+6 danh vọng, +12 lương thực dân làng biếu)",
        ap: (s) => {
          if (!s.deTu.length) return thatBai("Tông môn chưa có đệ tử.");
          s.danhVong += 6;
          s.luongThuc += 12;
          return thanhCong("Đệ tử giúp dân diệt sâu bệnh, danh vọng tăng 6, được biếu 12 lương thực.");
        },
      },
      {
        nhan: "Tặng lương thực cứu trợ (-25 lương thực, +5 danh vọng)",
        ap: (s) => {
          if (s.luongThuc < 25) return thatBai("Không đủ 25 lương thực.");
          s.luongThuc -= 25;
          s.danhVong += 5;
          return thanhCong("Dân làng nhận cứu trợ, danh vọng tăng 5.");
        },
      },
      {
        nhan: "Từ chối vì tông môn cũng khó (-3 danh vọng)",
        ap: (s) => {
          s.danhVong = Math.max(0, s.danhVong - 3);
          return thanhCong("Dân làng buồn bã ra về, danh vọng giảm 3.");
        },
      },
    ],
  },
];

// Danh vọng >= 100: sự kiện tốt xuất hiện nhiều hơn.
// loaiTruId: sự kiện hôm qua, không lặp hai ngày liên tiếp nếu tránh được.
const SU_KIEN_TOT = ["thuong-doan", "ngo-dao", "mua-linh-khi", "cho-phien", "bi-tich"];
function chonSuKienNgauNhien(s, loaiTruId) {
  const tot = s && s.danhVong >= 100;
  const ungCu = SU_KIEN.map((su, i) => i).filter((i) => SU_KIEN[i].id !== loaiTruId);
  const pool = ungCu.length ? ungCu : SU_KIEN.map((su, i) => i);
  const trongSo = pool.map((i) => (tot && SU_KIEN_TOT.includes(SU_KIEN[i].id) ? 3 : 1));
  let conLai = ngauNhien(trongSo.reduce((a, b) => a + b, 0));
  for (let k = 0; k < pool.length; k++) {
    if (conLai < trongSo[k]) return pool[k];
    conLai -= trongSo[k];
  }
  return pool[0];
}

// ---------- Sản nghiệp đầu tư (Đợt C) ----------
// Lãi tính % vốn góp mỗi ngày, cộng vào linh thạch khi qua ngày.
// Rủi ro: mỗi ngày có tỉ lệ lỗ, lỗ trừ vào vốn góp (không âm linh thạch).
// Cấp 1-5: mỗi cấp tăng lãi và trần vốn. Tin tức thị trường mỗi ngày
// cộng thêm lãi cho một ngành.
const SAN_NGHIEP = [
  { id: "tra-lau", ten: "Trà Lâu Sơn Hạ", icon: "🍵", vonToiThieu: 50,
    lai: 1.0, ruiRo: 5, lo: 1, moTa: "Quán trà dưới chân núi, khách giang hồ qua lại đều ghé." },
  { id: "ruong-linh-coc", ten: "Ruộng Linh Cốc", icon: "🌾", vonToiThieu: 60,
    lai: 0.9, ruiRo: 4, lo: 1, moTa: "Ruộng trồng linh cốc bán cho phường thị, đều đặn mà chắc." },
  { id: "duoc-pho", ten: "Dược Phố", icon: "🌿", vonToiThieu: 80,
    lai: 1.4, ruiRo: 8, lo: 1.5, moTa: "Tiệm thuốc sơn hạ, mua dược liệu của tông môn bán lại." },
  { id: "tieu-cuc", ten: "Tiêu Cục Vạn Cổ", icon: "🐎", vonToiThieu: 120,
    lai: 1.8, ruiRo: 12, lo: 2, moTa: "Đội tiêu cục hộ tống hàng hóa giữa các trấn, lãi cao mà rủi ro." },
  { id: "mo-linh-thach", ten: "Mỏ Linh Thạch Nhỏ", icon: "⛏️", vonToiThieu: 200,
    lai: 2.3, ruiRo: 18, lo: 2.5, moTa: "Mỏ linh thạch nhỏ sau núi, trúng mạch thì lãi lớn, sạt lở thì lỗ vốn." },
];
const CAP_SAN_NGHIEP_TOI_DA = 5;
const LAI_TANG_MOI_CAP = 0.25; // điểm % lãi cộng thêm mỗi cấp trên 1
const PHI_RUT_VON = 2; // % phí khi rút vốn
const LAI_TIN_TUC = 0.6; // điểm % lãi cộng thêm cho ngành có tin tốt hôm nay

function sanNghiepTheoId(id) {
  return SAN_NGHIEP.find((sn) => sn.id === id) || null;
}

function tranVonSanNghiep(cap) {
  return 250 + (kep(cap, 1, CAP_SAN_NGHIEP_TOI_DA) - 1) * 250;
}

function giaNangCapSanNghiep(cap) {
  return 100 * kep(cap, 1, CAP_SAN_NGHIEP_TOI_DA);
}

// Lãi suất hiệu dụng hôm nay (%/ngày): gốc + cấp + tin tức thị trường.
function laiSuatSanNghiep(id, s) {
  const trangThai = s || state;
  const mau = sanNghiepTheoId(id);
  if (!mau || !trangThai) return 0;
  const so = trangThai.sanNghiep && trangThai.sanNghiep[id];
  const cap = so ? so.cap : 1;
  let lai = mau.lai + (cap - 1) * LAI_TANG_MOI_CAP;
  if (trangThai.tinTuc && trangThai.tinTuc.ngay === trangThai.ngay &&
      trangThai.tinTuc.sanNghiepId === id) {
    lai += LAI_TIN_TUC;
  }
  return Math.round(lai * 100) / 100;
}

function tongVonSanNghiep(s) {
  const trangThai = s || state;
  if (!trangThai || !trangThai.sanNghiep) return 0;
  return SAN_NGHIEP.reduce((tong, sn) =>
    tong + (trangThai.sanNghiep[sn.id] ? trangThai.sanNghiep[sn.id].von : 0), 0);
}

// Tin tức thị trường của ngày: một ngành được cộng lãi. Giữ nguyên trong ngày,
// qua ngày mới đổi. Trả về tin tức (sinh mới nếu chưa có của hôm nay).
function damBaoTinTuc(s) {
  const trangThai = s || state;
  if (!trangThai) return null;
  if (trangThai.tinTuc && trangThai.tinTuc.ngay === trangThai.ngay &&
      sanNghiepTheoId(trangThai.tinTuc.sanNghiepId)) {
    return trangThai.tinTuc;
  }
  const sn = chonNgau(SAN_NGHIEP);
  const mauTin = [
    `${sn.ten} đông khách bất thường, lãi hôm nay tăng thêm ${LAI_TIN_TUC}% vốn.`,
    `Tin từ phường thị: ${sn.ten} làm ăn phát đạt, lãi hôm nay tăng thêm ${LAI_TIN_TUC}% vốn.`,
    `Khách sơn hạ đổ về ${sn.ten}, lãi hôm nay tăng thêm ${LAI_TIN_TUC}% vốn.`,
  ];
  trangThai.tinTuc = {
    ngay: trangThai.ngay,
    sanNghiepId: sn.id,
    moTa: chonNgau(mauTin),
  };
  return trangThai.tinTuc;
}

// Kỳ ngộ của ngày: mỗi ngày 1 lượt, thẻ tranh 2-3 lựa chọn. Giữ nguyên trong
// ngày (kể cả sau khi đã dùng, để hiện kết quả), qua ngày mới đổi lượt và
// không lặp sự kiện hôm qua. Sự kiện đang chờ từ save cũ được giữ làm kỳ ngộ hôm nay.
function damBaoKyNgo(s) {
  const trangThai = s || state;
  if (!trangThai) return null;
  const kn = trangThai.kyNgo;
  if (kn && kn.ngay === trangThai.ngay && SU_KIEN[kn.suKienIdx]) return kn;
  const homQuaId = kn && SU_KIEN[kn.suKienIdx] ? SU_KIEN[kn.suKienIdx].id : null;
  let idx;
  if (trangThai.suKienIdx !== null && SU_KIEN[trangThai.suKienIdx] &&
      (!kn || kn.ngay !== trangThai.ngay)) {
    idx = trangThai.suKienIdx; // sự kiện đang chờ từ bản cũ thành kỳ ngộ hôm nay
  } else {
    idx = chonSuKienNgauNhien(trangThai, homQuaId);
  }
  trangThai.kyNgo = {
    ngay: trangThai.ngay,
    suKienIdx: idx,
    daDung: false,
    ketQua: null,
  };
  trangThai.suKienIdx = idx;
  return trangThai.kyNgo;
}

// ---------- Mục tiêu tông môn (thưởng một lần) ----------

const MUC_TIEU = [
  {
    id: "ba-de-tu",
    moTa: "Thu nhận đủ 3 đệ tử",
    thuong: "+30 linh thạch",
    tienDo: (s) => `${Math.min(s.deTu.length, 3)}/3 đệ tử`,
    dat: (s) => s.deTu.length >= 3,
    ap: (s) => { s.linhThach += 30; },
  },
  {
    id: "tang-kinh-1",
    moTa: "Nâng Tàng Kinh Các lên cấp 1",
    thuong: "+40 linh thạch",
    tienDo: (s) => `cấp ${Math.min(s.tangKinh, 1)}/1`,
    dat: (s) => s.tangKinh >= 1,
    ap: (s) => { s.linhThach += 40; },
  },
  {
    id: "duoc-vien-1",
    moTa: "Nâng Dược Viên lên cấp 1",
    thuong: "+40 lương thực",
    tienDo: (s) => `cấp ${Math.min(s.duocVien, 1)}/1`,
    dat: (s) => s.duocVien >= 1,
    ap: (s) => { s.luongThuc += 40; },
  },
  {
    id: "nam-de-tu",
    moTa: "Thu nhận đủ 5 đệ tử",
    thuong: "+50 lương thực",
    tienDo: (s) => `${Math.min(s.deTu.length, 5)}/5 đệ tử`,
    dat: (s) => s.deTu.length >= 5,
    ap: (s) => { s.luongThuc += 50; },
  },
  {
    id: "truc-co",
    moTa: "Có đệ tử đạt Trúc Cơ",
    thuong: "+80 linh thạch, +5 danh vọng",
    tienDo: (s) => (s.deTu.some((d) => d.canhGioi >= 1) ? "đã đạt" : "chưa đạt"),
    dat: (s) => s.deTu.some((d) => d.canhGioi >= 1),
    ap: (s) => { s.linhThach += 80; s.danhVong += 5; },
  },
  {
    id: "kim-dan",
    moTa: "Có đệ tử đạt Kim Đan",
    thuong: "+150 linh thạch, +10 danh vọng",
    tienDo: (s) => (s.deTu.some((d) => d.canhGioi >= 2) ? "đã đạt" : "chưa đạt"),
    dat: (s) => s.deTu.some((d) => d.canhGioi >= 2),
    ap: (s) => { s.linhThach += 150; s.danhVong += 10; },
  },
  {
    id: "hoa-than",
    moTa: "Có đệ tử đạt Hóa Thần",
    thuong: "+300 linh thạch, +20 danh vọng",
    tienDo: (s) => (s.deTu.some((d) => d.canhGioi >= 4) ? "đã đạt" : "chưa đạt"),
    dat: (s) => s.deTu.some((d) => d.canhGioi >= 4),
    ap: (s) => { s.linhThach += 300; s.danhVong += 20; },
  },
];

// Kiểm tra mục tiêu, trao thưởng đúng một lần. Trả về các dòng báo cáo mới.
function kiemTraMucTieu(s) {
  const trangThai = s || state;
  if (!trangThai) return [];
  if (!Array.isArray(trangThai.mucTieuDaNhan)) trangThai.mucTieuDaNhan = [];
  const dong = [];
  for (const mt of MUC_TIEU) {
    if (trangThai.mucTieuDaNhan.includes(mt.id)) continue;
    if (!mt.dat(trangThai)) continue;
    trangThai.mucTieuDaNhan.push(mt.id);
    mt.ap(trangThai);
    const msg = `Mục tiêu hoàn thành: ${mt.moTa} (thưởng ${mt.thuong}).`;
    dong.push(`🎯 ${msg}`);
    ghiNhatVao(trangThai, msg);
  }
  return dong;
}

// ---------- Thuộc tính đệ tử (Đợt B) ----------

function timTheoId(list, id) {
  return list.find((x) => x.id === id) || null;
}

// Chọn theo trọng số bằng hàm rand() trả [0,1).
function chonTheoTrongSo(list, rand) {
  const tong = list.reduce((a, x) => a + x.trongSo, 0);
  let con = rand() * tong;
  for (const x of list) {
    if (con < x.trongSo) return x;
    con -= x.trongSo;
  }
  return list[list.length - 1];
}

// Sinh linh căn/tính cách/thiên phú bằng rand() cho trước.
// rand = Math.random cho đệ tử mới; rand từ hạt giống tên+id cho migrate ổn định.
function sinhThuocTinh(rand) {
  const bienDi = rand() < 0.06;
  const pool = LINH_CAN.filter((lc) => Boolean(lc.bienDi) === bienDi);
  const linhCan = pool[Math.floor(rand() * pool.length)];
  const phamChatLC = chonTheoTrongSo(PHAM_CHAT_LINH_CAN, rand);
  const tinhCach = TINH_CACH[Math.floor(rand() * TINH_CACH.length)];
  const iChinh = Math.floor(rand() * THIEN_PHU.length);
  let iPhu = Math.floor(rand() * (THIEN_PHU.length - 1));
  if (iPhu >= iChinh) iPhu++;
  return {
    linhCan: linhCan.id,
    phamChatLC: phamChatLC.id,
    tinhCach: tinhCach.id,
    thienPhuChinh: THIEN_PHU[iChinh].id,
    thienPhuPhu: THIEN_PHU[iPhu].id,
  };
}

// Hạt giống ổn định từ tên + id: đệ tử cũ migrate ra thuộc tính không đổi mỗi lần mở.
function randOnDinh(hatGiong) {
  let h = 2166136261;
  const chuoi = String(hatGiong);
  for (let i = 0; i < chuoi.length; i++) {
    h ^= chuoi.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function thuocTinhHopLe(raw) {
  if (!laObject(raw)) return null;
  if (!timTheoId(LINH_CAN, raw.linhCan)) return null;
  if (!timTheoId(PHAM_CHAT_LINH_CAN, raw.phamChatLC)) return null;
  if (!timTheoId(TINH_CACH, raw.tinhCach)) return null;
  if (!timTheoId(THIEN_PHU, raw.thienPhuChinh)) return null;
  if (!timTheoId(THIEN_PHU, raw.thienPhuPhu)) return null;
  if (raw.thienPhuChinh === raw.thienPhuPhu) return null;
  return {
    linhCan: raw.linhCan,
    phamChatLC: raw.phamChatLC,
    tinhCach: raw.tinhCach,
    thienPhuChinh: raw.thienPhuChinh,
    thienPhuPhu: raw.thienPhuPhu,
  };
}

// Chức vị tự thăng theo cảnh giới + trung thành, kèm bonus tu luyện nhỏ.
function chucVi(d) {
  const canh = soNguyen(d && d.canhGioi, 0, 0, REALMS.length - 1);
  const tt = soNguyen(d && d.trungThanh, 80, 0, 100);
  if (canh >= 4) return { ten: "Thủ Tịch", icon: "👑", bonusTu: 8 };
  if (canh >= 3 && tt >= 75) return { ten: "Trưởng Lão", icon: "🧙", bonusTu: 6 };
  if (canh >= 2 && tt >= 60) return { ten: "Tinh Anh", icon: "🌟", bonusTu: 4 };
  if (canh >= 1) return { ten: "Nội Môn", icon: "🏮", bonusTu: 2 };
  return { ten: "Ngoại Môn", icon: "🌱", bonusTu: 0 };
}

function phapKhiCua(d, s) {
  const trangThai = s || state;
  if (!d || !trangThai || !Array.isArray(trangThai.phapKhi)) return null;
  return trangThai.phapKhi.find((pk) => pk.nguoiDung === d.id) || null;
}

function hieuUngPhapKhi(pk) {
  if (!pk || !PHAP_KHI[pk.loai]) return {};
  const pham = timTheoId(PHAM_CHAT_PHAP_KHI, pk.phamChat) || PHAM_CHAT_PHAP_KHI[0];
  const ra = {};
  for (const [k, v] of Object.entries(PHAP_KHI[pk.loai].hieuUng)) {
    ra[k] = Math.round(v * pham.heSo);
  }
  return ra;
}

function tenPhapKhi(pk) {
  if (!pk || !PHAP_KHI[pk.loai]) return "Pháp khí";
  const pham = timTheoId(PHAM_CHAT_PHAP_KHI, pk.phamChat) || PHAM_CHAT_PHAP_KHI[0];
  return `${PHAP_KHI[pk.loai].icon} ${pham.ten} ${PHAP_KHI[pk.loai].ten}`;
}

// Tổng hiệu ứng của đệ tử: tính cách + thiên phú chính/phụ + pháp khí + chức vị.
function hieuUngDeTu(d, s) {
  const tong = { tuLuyen: 0, san: 0, ruiRo: 0, dotPha: 0, trungThanh: 0, dan: 0, thuongNgay: 0, doiTrungThanh: null };
  if (!laObject(d)) return tong;
  const cong = (hieuUng) => {
    if (!hieuUng) return;
    for (const [k, v] of Object.entries(hieuUng)) {
      if (k === "doiTrungThanh") tong.doiTrungThanh = v;
      else tong[k] = (tong[k] || 0) + v;
    }
  };
  const tc = timTheoId(TINH_CACH, d.tinhCach);
  if (tc) cong(tc.hieuUng);
  const chinh = timTheoId(THIEN_PHU, d.thienPhuChinh);
  if (chinh) cong(chinh.chinh);
  const phu = timTheoId(THIEN_PHU, d.thienPhuPhu);
  if (phu) cong(phu.phu);
  cong(hieuUngPhapKhi(phapKhiCua(d, s)));
  tong.tuLuyen += chucVi(d).bonusTu;
  return tong;
}

function heSoLinhCan(d) {
  const pham = d ? timTheoId(PHAM_CHAT_LINH_CAN, d.phamChatLC) : null;
  return pham ? pham.heSo : 1;
}

function moTaHieuUng(hieuUng) {
  if (!hieuUng) return "";
  const phan = [];
  if (hieuUng.tuLuyen) phan.push(`tu luyện ${dinhDangDelta(hieuUng.tuLuyen)}%`);
  if (hieuUng.san) phan.push(`săn yêu thú ${dinhDangDelta(hieuUng.san)}% linh thạch`);
  if (hieuUng.ruiRo) phan.push(`rủi ro săn ${dinhDangDelta(hieuUng.ruiRo)}%`);
  if (hieuUng.dotPha) phan.push(`đột phá ${dinhDangDelta(hieuUng.dotPha)}%`);
  if (hieuUng.trungThanh) phan.push(`trung thành ${dinhDangDelta(hieuUng.trungThanh)}/ngày`);
  if (hieuUng.dan) phan.push(`đan dược ${dinhDangDelta(hieuUng.dan)}% hiệu quả`);
  if (hieuUng.thuongNgay) phan.push(`bị thương khi săn ${dinhDangDelta(hieuUng.thuongNgay)} ngày`);
  if (hieuUng.doiTrungThanh !== null && hieuUng.doiTrungThanh !== undefined) {
    phan.push(`đói chỉ mất ${Math.abs(hieuUng.doiTrungThanh)} trung thành/ngày`);
  }
  return phan.join(", ");
}

function moTaThuocTinh(d) {
  const lc = timTheoId(LINH_CAN, d.linhCan);
  const pham = timTheoId(PHAM_CHAT_LINH_CAN, d.phamChatLC);
  const tc = timTheoId(TINH_CACH, d.tinhCach);
  const chinh = timTheoId(THIEN_PHU, d.thienPhuChinh);
  const phu = timTheoId(THIEN_PHU, d.thienPhuPhu);
  return {
    linhCan: lc ? `${lc.icon} ${lc.ten}${lc.bienDi ? " (biến dị)" : ""} · ${pham ? pham.ten : ""}` : "",
    tinhCach: tc ? `${tc.icon} ${tc.ten} (${moTaHieuUng(tc.hieuUng)})` : "",
    thienPhuChinh: chinh ? `${chinh.icon} ${chinh.ten} (${moTaHieuUng(chinh.chinh)})` : "",
    thienPhuPhu: phu ? `${phu.icon} ${phu.ten} (${moTaHieuUng(phu.phu)})` : "",
  };
}

// ---------- Trạng thái ----------

function taoTrangThaiMoi(ten) {
  const tenSach = chuoiSach(ten, 30) || TEN_MAC_DINH;
  return {
    phienBan: PHIEN_BAN,
    ten: tenSach,
    ngay: 1,
    linhThach: 200,
    luongThuc: 100,
    danhVong: 0,
    tangKinh: 0,
    duocVien: 0,
    deTu: [],
    nextId: 1,
    nhatKy: [`${tenSach} được thành lập.`],
    suKienIdx: null,
    daThang: false,
    ketThuc: null,
    mucTieuDaNhan: [],
    baoCaoCuoi: null,
    // Quà mở đầu Đợt B: 1 Tụ Linh Đan + 1 Hồi Thương Đan.
    khoDan: { tuLinh: 1, hoiThuong: 1, phaCanh: 0 },
    phapKhi: [],
    nextPhapKhiId: 1,
    ungVien: null,
    // Đợt C: kỳ ngộ mỗi ngày, sản nghiệp đầu tư, tin tức thị trường.
    kyNgo: null,
    sanNghiep: Object.fromEntries(SAN_NGHIEP.map((sn) => [sn.id, { cap: 1, von: 0 }])),
    tinTuc: null,
  };
}

function tenChuaDung(s, loaiTru) {
  const daDung = new Set((s && s.deTu ? s.deTu : []).map((d) => d.ten));
  if (loaiTru) for (const ten of loaiTru) daDung.add(ten);
  const conLai = TEN_DE.filter((ten) => !daDung.has(ten));
  if (conLai.length) return chonNgau(conLai);
  let i = daDung.size + 1;
  while (daDung.has(`Đệ Tử ${i}`)) i++;
  return `Đệ Tử ${i}`;
}

// Tạo đệ tử mới (chưa đưa vào tông). Danh vọng cao thì ứng viên tư chất tốt hơn:
// >=25 tư chất tối thiểu 2, >=60 tư chất từ 3. Trung thành ban đầu 70-90.
function taoDeTu(s, loaiTruTen) {
  const trangThai = laObject(s) ? s : state;
  if (!trangThai) throw new Error("Chưa có trạng thái tông môn để tạo đệ tử.");
  if (!Array.isArray(trangThai.deTu)) trangThai.deTu = [];
  if (!Number.isFinite(trangThai.nextId) || trangThai.nextId < 1) {
    trangThai.nextId = trangThai.deTu.reduce((m, d) => Math.max(m, d.id || 0), 0) + 1;
  }
  const danhVong = soNguyen(trangThai.danhVong, 0, 0, 1000000);
  const tuChatMin = danhVong >= 60 ? 3 : danhVong >= 25 ? 2 : 1;
  return {
    id: trangThai.nextId++,
    ten: tenChuaDung(trangThai, loaiTruTen),
    tuChat: tuChatMin + ngauNhien(6 - tuChatMin),
    canhGioi: 0,
    tuVi: 0,
    nhiemVu: "tuLuyen",
    thuongTich: 0,
    trungThanh: 70 + ngauNhien(21),
    sungSuc: false,
    phaCanh: 0,
    ...sinhThuocTinh(Math.random),
  };
}

// Tông mới hoàn chỉnh: trạng thái trống + 2 đệ tử khởi đầu không trùng tên.
function taoGameMoi(ten) {
  const s = taoTrangThaiMoi(ten);
  s.deTu.push(taoDeTu(s));
  s.deTu.push(taoDeTu(s));
  return s;
}

function timDeTu(id) {
  return state ? state.deTu.find((d) => d.id === id) : undefined;
}

function ghiNhatVao(s, msg) {
  if (!Array.isArray(s.nhatKy)) s.nhatKy = [];
  s.nhatKy.unshift(`Ngày ${s.ngay}: ${msg}`);
  s.nhatKy = s.nhatKy.slice(0, 60);
}

function ghiNhat(msg) {
  if (state) ghiNhatVao(state, msg);
}

// ---------- Chuẩn hóa / migrate save ----------

function chuanHoaDeTu(raw, tenDaDung, idDaDung) {
  if (!laObject(raw)) return null;

  let id = soNguyen(raw.id, 0, 0, 1000000000);
  if (id < 1 || idDaDung.has(id)) {
    id = 1;
    while (idDaDung.has(id)) id++;
  }
  idDaDung.add(id);

  let ten = chuoiSach(raw.ten, 40);
  if (!ten || tenDaDung.has(ten)) {
    const conLai = TEN_DE.filter((t) => !tenDaDung.has(t));
    if (conLai.length) {
      ten = conLai[0];
    } else {
      let i = tenDaDung.size + 1;
      while (tenDaDung.has(`Đệ Tử ${i}`)) i++;
      ten = `Đệ Tử ${i}`;
    }
  }
  tenDaDung.add(ten);

  // Save cũ chưa có linh căn/tính cách/thiên phú: sinh ổn định theo tên + id,
  // giữ nguyên tên/cảnh giới/tu vi/trung thành/nhiệm vụ, mở lại không đổi.
  const thuocTinh = thuocTinhHopLe(raw) || sinhThuocTinh(randOnDinh(`${ten}#${id}`));
  return {
    id,
    ten,
    tuChat: soNguyen(raw.tuChat, 3, 1, 5),
    canhGioi: soNguyen(raw.canhGioi, 0, 0, REALMS.length - 1),
    tuVi: soNguyen(raw.tuVi, 0, 0, 100000),
    nhiemVu: NHIEM_VU[raw.nhiemVu] ? raw.nhiemVu : "tuLuyen",
    thuongTich: soNguyen(raw.thuongTich, 0, 0, 99),
    // Save cũ chưa có trung thành: mặc định 80. Sung sức chỉ đúng khi là true.
    trungThanh: soNguyen(raw.trungThanh, 80, 0, 100),
    sungSuc: raw.sungSuc === true,
    phaCanh: soNguyen(raw.phaCanh, 0, 0, 50),
    ...thuocTinh,
  };
}

// Chuẩn hóa mọi trường của save (v3 hoặc save cũ v2). Trả null nếu không phải object.
function chuanHoaTrangThai(raw) {
  if (!laObject(raw)) return null;

  let ten = chuoiSach(raw.ten, 30);
  if (!ten || TEN_MAC_DINH_CU.includes(ten)) ten = TEN_MAC_DINH;

  const tenDaDung = new Set();
  const idDaDung = new Set();
  const deTu = [];
  if (Array.isArray(raw.deTu)) {
    for (const rawDeTu of raw.deTu.slice(0, 100)) {
      const d = chuanHoaDeTu(rawDeTu, tenDaDung, idDaDung);
      if (d) deTu.push(d);
    }
  }
  const maxId = deTu.reduce((m, d) => Math.max(m, d.id), 0);
  const nextId = Math.max(soNguyen(raw.nextId, maxId + 1, 1, 1000000000), maxId + 1);

  let suKienIdx = null;
  if (Number.isInteger(raw.suKienIdx) && raw.suKienIdx >= 0 && raw.suKienIdx < SU_KIEN.length) {
    suKienIdx = raw.suKienIdx;
  } else if (typeof raw.suKienIdx === "string") {
    const idx = SU_KIEN.findIndex((su) => su.id === raw.suKienIdx);
    suKienIdx = idx >= 0 ? idx : null;
  }

  const nhatKy = Array.isArray(raw.nhatKy)
    ? raw.nhatKy.filter((m) => typeof m === "string").slice(0, 60)
    : [`${ten} được thành lập.`];

  let mucTieuDaNhan = [];
  const idMucTieu = new Set(MUC_TIEU.map((mt) => mt.id));
  if (Array.isArray(raw.mucTieuDaNhan)) {
    mucTieuDaNhan = [...new Set(raw.mucTieuDaNhan.filter((id) => idMucTieu.has(id)))];
  } else if (laObject(raw.mucTieuDaNhan)) {
    mucTieuDaNhan = Object.keys(raw.mucTieuDaNhan)
      .filter((id) => idMucTieu.has(id) && raw.mucTieuDaNhan[id]);
  }

  let baoCaoCuoi = null;
  if (laObject(raw.baoCaoCuoi) && Array.isArray(raw.baoCaoCuoi.dong)) {
    baoCaoCuoi = {
      ngay: soNguyen(raw.baoCaoCuoi.ngay, 1, 1, 1000000),
      dong: raw.baoCaoCuoi.dong.filter((m) => typeof m === "string").slice(0, 30),
    };
  }

  // Kho đan: save cũ chưa có thì nhận quà Đợt B 1 Tụ Linh + 1 Hồi Thương.
  const khoDan = { tuLinh: 1, hoiThuong: 1, phaCanh: 0 };
  if (laObject(raw.khoDan)) {
    for (const loai of Object.keys(DAN_DUOC)) {
      khoDan[loai] = soNguyen(raw.khoDan[loai], 0, 0, 9999);
    }
  }

  // Kho pháp khí: giữ món hợp lệ, người dùng phải là đệ tử còn trong tông,
  // mỗi đệ tử tối đa một món (món thừa tự tháo về kho).
  const idDeTu = new Set(deTu.map((d) => d.id));
  const phapKhi = [];
  const idPhapKhiDaDung = new Set();
  const nguoiDaTrangBi = new Set();
  if (Array.isArray(raw.phapKhi)) {
    for (const rawPk of raw.phapKhi.slice(0, 200)) {
      if (!laObject(rawPk) || !PHAP_KHI[rawPk.loai]) continue;
      let idPk = soNguyen(rawPk.id, 0, 0, 1000000000);
      if (idPk < 1 || idPhapKhiDaDung.has(idPk)) {
        idPk = 1;
        while (idPhapKhiDaDung.has(idPk)) idPk++;
      }
      idPhapKhiDaDung.add(idPk);
      let nguoiDung = soNguyen(rawPk.nguoiDung, 0, 0, 1000000000) || null;
      if (nguoiDung !== null && (!idDeTu.has(nguoiDung) || nguoiDaTrangBi.has(nguoiDung))) {
        nguoiDung = null;
      }
      if (nguoiDung !== null) nguoiDaTrangBi.add(nguoiDung);
      phapKhi.push({
        id: idPk,
        loai: rawPk.loai,
        phamChat: timTheoId(PHAM_CHAT_PHAP_KHI, rawPk.phamChat) ? rawPk.phamChat : "pham",
        nguoiDung,
      });
    }
  }
  const maxPhapKhiId = phapKhi.reduce((m, pk) => Math.max(m, pk.id), 0);
  const nextPhapKhiId = Math.max(
    soNguyen(raw.nextPhapKhiId, maxPhapKhiId + 1, 1, 1000000000), maxPhapKhiId + 1);

  // Ứng viên Đại Điện của ngày hiện tại: giữ nguyên khi đóng/mở popup và tải lại.
  // Danh sách hỏng/thiếu thì để null, game tự sinh lượt mới.
  let ungVien = null;
  const ngayHienTai = soNguyen(raw.ngay, 1, 1, 1000000);
  if (laObject(raw.ungVien) && raw.ungVien.ngay === ngayHienTai &&
      Array.isArray(raw.ungVien.danhSach)) {
    const danhSach = [];
    for (const rawUv of raw.ungVien.danhSach.slice(0, 3)) {
      const uv = chuanHoaDeTu(rawUv, tenDaDung, idDaDung);
      if (uv) danhSach.push(uv);
    }
    if (danhSach.length === 3) ungVien = { ngay: ngayHienTai, danhSach };
  }
  const maxIdSauUngVien = Math.max(maxId,
    ungVien ? ungVien.danhSach.reduce((m, d) => Math.max(m, d.id), 0) : 0);
  const nextIdCuoi = Math.max(nextId, maxIdSauUngVien + 1);

  // Sản nghiệp: save cũ chưa có thì mọi ngành cấp 1, vốn 0.
  const sanNghiep = {};
  for (const sn of SAN_NGHIEP) {
    const rawSn = laObject(raw.sanNghiep) ? raw.sanNghiep[sn.id] : null;
    const cap = laObject(rawSn) ? soNguyen(rawSn.cap, 1, 1, CAP_SAN_NGHIEP_TOI_DA) : 1;
    const von = laObject(rawSn)
      ? soNguyen(rawSn.von, 0, 0, tranVonSanNghiep(cap)) : 0;
    sanNghiep[sn.id] = { cap, von };
  }

  // Tin tức thị trường hôm nay: giữ nếu đúng ngày và ngành hợp lệ.
  let tinTuc = null;
  if (laObject(raw.tinTuc) && raw.tinTuc.ngay === ngayHienTai &&
      sanNghiepTheoId(raw.tinTuc.sanNghiepId)) {
    tinTuc = {
      ngay: ngayHienTai,
      sanNghiepId: raw.tinTuc.sanNghiepId,
      moTa: chuoiSach(raw.tinTuc.moTa, 300) ||
        `${sanNghiepTheoId(raw.tinTuc.sanNghiepId).ten} làm ăn phát đạt hôm nay.`,
    };
  }

  // Kỳ ngộ hôm nay: giữ nếu đúng ngày; sự kiện đang chờ từ save cũ
  // (suKienIdx) thành kỳ ngộ hôm nay chưa dùng. Còn lại để null, game tự sinh.
  let kyNgo = null;
  if (laObject(raw.kyNgo) && raw.kyNgo.ngay === ngayHienTai &&
      Number.isInteger(raw.kyNgo.suKienIdx) &&
      raw.kyNgo.suKienIdx >= 0 && raw.kyNgo.suKienIdx < SU_KIEN.length) {
    kyNgo = {
      ngay: ngayHienTai,
      suKienIdx: raw.kyNgo.suKienIdx,
      daDung: raw.kyNgo.daDung === true,
      ketQua: chuoiSach(raw.kyNgo.ketQua, 500) || null,
    };
  } else if (suKienIdx !== null) {
    kyNgo = { ngay: ngayHienTai, suKienIdx, daDung: false, ketQua: null };
  }

  return {
    phienBan: PHIEN_BAN,
    ten,
    ngay: ngayHienTai,
    linhThach: soNguyen(raw.linhThach, 200, 0, 1000000000),
    luongThuc: soNguyen(raw.luongThuc, 100, 0, 1000000000),
    danhVong: soNguyen(raw.danhVong, 0, 0, 1000000),
    tangKinh: soNguyen(raw.tangKinh, 0, 0, MAX_CONG_TRINH),
    duocVien: soNguyen(raw.duocVien, 0, 0, MAX_CONG_TRINH),
    deTu,
    nextId: nextIdCuoi,
    nhatKy,
    suKienIdx,
    daThang: raw.daThang === true,
    ketThuc: raw.ketThuc === "thua" || raw.ketThuc === true ? "thua" : null,
    mucTieuDaNhan,
    baoCaoCuoi,
    khoDan,
    phapKhi,
    nextPhapKhiId,
    ungVien,
    kyNgo,
    sanNghiep,
    tinTuc,
  };
}

// ---------- Lưu / tải ----------

function khoLuuTru() {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch (e) {
    return null;
  }
}

function luuGame(s) {
  const trangThai = s || state;
  const kho = khoLuuTru();
  if (!trangThai || !kho) return;
  try {
    kho.setItem(SAVE_KEY, JSON.stringify(trangThai));
  } catch (e) {
    // Trình duyệt không cho lưu thì bỏ qua, game vẫn chạy.
  }
}

// Tải save v3; chưa có thì migrate save cũ v2; hỏng hẳn thì tạo tông mới + thông báo.
// Chưa từng có save nào thì trả null để nơi gọi tạo game mới lần đầu.
function taiGame() {
  const kho = khoLuuTru();
  if (!kho) return null;

  let coSaveHong = false;
  for (const khoa of [SAVE_KEY, SAVE_KEY_CU]) {
    let raw = null;
    try {
      raw = kho.getItem(khoa);
    } catch (e) {
      raw = null;
    }
    if (raw === null || raw === undefined) continue;
    try {
      const trangThai = chuanHoaTrangThai(JSON.parse(raw));
      if (trangThai) {
        luuGame(trangThai); // ghi lại theo định dạng v3
        return trangThai;
      }
      coSaveHong = true;
    } catch (e) {
      coSaveHong = true;
    }
  }

  if (coSaveHong) {
    const moi = taoGameMoi(TEN_MAC_DINH);
    luuGame(moi);
    hienThongBao(
      "Dữ liệu lưu cũ bị hỏng nên không đọc được. Tông môn mới " +
      `${TEN_MAC_DINH} đã được tạo để chơi tiếp.`
    );
    return moi;
  }
  return null;
}

function kiemTraKetThuc() {
  if (!state) return;
  if (!state.daThang && state.deTu.some((d) => d.canhGioi === REALMS.length - 1)) {
    state.daThang = true;
    hienThongBao("Chúc mừng! Một đệ tử đã đắc Hóa Thần. Bạn có thể chơi tiếp hoặc bắt đầu tông môn mới.");
  }
  if (!state.ketThuc && state.deTu.length === 0 && state.linhThach < GIA_THU_NHAN) {
    state.ketThuc = "thua";
    hienThongBao("Tông môn đã tan rã vì không còn đệ tử và không đủ linh thạch thu nhận người mới. Hãy bắt đầu lại.");
  }
}

// ---------- Hành động ----------

function thuNhan() {
  if (!state || state.ketThuc) return;
  const toiDa = maxDeTu(state);
  if (state.deTu.length >= toiDa) {
    ghiNhat(`Tông môn đã đủ ${toiDa} đệ tử (tăng danh vọng để mở thêm suất).`);
  } else if (state.linhThach < GIA_THU_NHAN) {
    ghiNhat(`Không đủ ${GIA_THU_NHAN} linh thạch để thu nhận đệ tử.`);
  } else {
    state.linhThach -= GIA_THU_NHAN;
    const d = taoDeTu(state);
    state.deTu.push(d);
    ghiNhat(`Thu nhận đệ tử ${d.ten}, tư chất ${d.tuChat}/5, linh căn ${moTaThuocTinh(d).linhCan}, trung thành ${d.trungThanh}/100.`);
  }
  capNhat();
}

// ---------- Thu nhận chọn 1 trong 3 (Đợt B) ----------

// Sinh lượt 3 ứng viên cho ngày hiện tại nếu chưa có. Ứng viên giữ nguyên khi
// đóng/mở popup và tải lại trong ngày; qua ngày mới đổi lượt.
function damBaoUngVien() {
  if (!state) return null;
  if (state.ungVien && state.ungVien.ngay === state.ngay &&
      Array.isArray(state.ungVien.danhSach) && state.ungVien.danhSach.length === 3) {
    return state.ungVien;
  }
  const danhSach = [];
  const tenLoaiTru = new Set();
  for (let i = 0; i < 3; i++) {
    const uv = taoDeTu(state, tenLoaiTru);
    tenLoaiTru.add(uv.ten);
    danhSach.push(uv);
  }
  state.ungVien = { ngay: state.ngay, danhSach };
  return state.ungVien;
}

function chonUngVien(idx) {
  if (!state || state.ketThuc) return;
  damBaoUngVien();
  const uv = state.ungVien.danhSach[idx];
  if (!uv) return;
  const toiDa = maxDeTu(state);
  if (state.deTu.length >= toiDa) {
    const msg = `Tông môn đã đủ ${toiDa} đệ tử, tăng danh vọng để mở thêm suất rồi mới thu nhận ${uv.ten}.`;
    ghiNhat(msg);
    hienThongBao(msg);
  } else if (state.linhThach < GIA_THU_NHAN) {
    const msg = `Không đủ ${GIA_THU_NHAN} linh thạch để thu nhận ${uv.ten} (hiện có ${state.linhThach}).`;
    ghiNhat(msg);
    hienThongBao(msg);
  } else {
    state.linhThach -= GIA_THU_NHAN;
    state.deTu.push(uv);
    // Hai ứng viên còn lại ở lại chờ trong ngày, bổ sung một người mới đủ 3.
    const conLai = state.ungVien.danhSach.filter((x) => x !== uv);
    const tenLoaiTru = new Set(conLai.map((x) => x.ten));
    conLai.push(taoDeTu(state, tenLoaiTru));
    state.ungVien = { ngay: state.ngay, danhSach: conLai };
    const mt = moTaThuocTinh(uv);
    ghiNhat(
      `Thu nhận đệ tử ${uv.ten} (tốn ${GIA_THU_NHAN} linh thạch), tư chất ${uv.tuChat}/5, ` +
      `linh căn ${mt.linhCan}, tính cách ${mt.tinhCach}, trung thành ${uv.trungThanh}/100.`
    );
  }
  capNhat();
}

function doiUngVien() {
  if (!state || state.ketThuc) return;
  damBaoUngVien();
  if (state.linhThach < GIA_DOI_UNG_VIEN) {
    const msg = `Không đủ ${GIA_DOI_UNG_VIEN} linh thạch để đổi lượt ứng viên (hiện có ${state.linhThach}).`;
    ghiNhat(msg);
    hienThongBao(msg);
  } else {
    state.linhThach -= GIA_DOI_UNG_VIEN;
    const tenCu = new Set(state.ungVien.danhSach.map((x) => x.ten));
    state.ungVien = null;
    const danhSach = [];
    const tenLoaiTru = new Set(tenCu);
    for (let i = 0; i < 3; i++) {
      const uv = taoDeTu(state, tenLoaiTru);
      tenLoaiTru.add(uv.ten);
      danhSach.push(uv);
    }
    state.ungVien = { ngay: state.ngay, danhSach };
    ghiNhat(`Đổi lượt ứng viên ở Đại Điện (tốn ${GIA_DOI_UNG_VIEN} linh thạch): ${danhSach.map((x) => x.ten).join(", ")}.`);
  }
  capNhat();
}

// ---------- Đan dược (Đợt B) ----------

function giaDan(loai, s) {
  const trangThai = s || state;
  const dan = DAN_DUOC[loai];
  if (!dan) return null;
  const duocVien = trangThai ? soNguyen(trangThai.duocVien, 0, 0, MAX_CONG_TRINH) : 0;
  return {
    linhThach: dan.linhThach,
    luongThuc: Math.max(0, dan.luongThuc - duocVien * 2),
  };
}

function luyenDan(loai) {
  if (!state || state.ketThuc || !DAN_DUOC[loai]) return;
  const dan = DAN_DUOC[loai];
  const gia = giaDan(loai, state);
  if (state.linhThach < gia.linhThach || state.luongThuc < gia.luongThuc) {
    const msg = `Không đủ tài nguyên luyện ${dan.ten}: cần ${gia.linhThach} linh thạch và ${gia.luongThuc} lương thực ` +
      `(hiện có ${state.linhThach} linh thạch, ${state.luongThuc} lương thực).`;
    ghiNhat(msg);
    hienThongBao(msg);
  } else {
    state.linhThach -= gia.linhThach;
    state.luongThuc -= gia.luongThuc;
    state.khoDan[loai]++;
    ghiNhat(`Luyện thành 1 ${dan.ten} (tốn ${gia.linhThach} linh thạch, ${gia.luongThuc} lương thực), kho đan có ${state.khoDan[loai]} viên.`);
  }
  capNhat();
}

function dungDan(id, loai) {
  if (!state || state.ketThuc || !DAN_DUOC[loai]) return;
  const d = timDeTu(id);
  if (!d) return;
  const dan = DAN_DUOC[loai];
  if (!state.khoDan[loai]) {
    const msg = `Kho đan chưa có ${dan.ten}, hãy qua Luyện Đan Phòng luyện trước.`;
    ghiNhat(msg);
    hienThongBao(msg);
  } else if (loai === "hoiThuong" && d.thuongTich <= 0) {
    const msg = `${d.ten} đang khỏe mạnh, không cần dùng Hồi Thương Đan.`;
    ghiNhat(msg);
    hienThongBao(msg);
  } else if (loai === "phaCanh" && d.phaCanh > 0) {
    const msg = `${d.ten} đã có Phá Cảnh Đan chờ đột phá (+${d.phaCanh}%), không dùng chồng được.`;
    ghiNhat(msg);
    hienThongBao(msg);
  } else {
    state.khoDan[loai]--;
    if (loai === "tuLinh") {
      const bonusDan = hieuUngDeTu(d, state).dan || 0;
      const tang = Math.round(25 * (1 + bonusDan / 100));
      d.tuVi += tang;
      ghiNhat(`${d.ten} dùng Tụ Linh Đan, tăng ${tang} tu vi (kho còn ${state.khoDan[loai]} viên).`);
    } else if (loai === "hoiThuong") {
      const truoc = d.thuongTich;
      d.thuongTich = Math.max(0, d.thuongTich - 2);
      ghiNhat(`${d.ten} dùng Hồi Thương Đan, thương tích giảm từ ${truoc} còn ${d.thuongTich} ngày (kho còn ${state.khoDan[loai]} viên).`);
    } else {
      d.phaCanh = PHA_CANH_BONUS;
      ghiNhat(`${d.ten} dùng Phá Cảnh Đan, tỉ lệ đột phá lần tới +${PHA_CANH_BONUS}% (kho còn ${state.khoDan[loai]} viên).`);
    }
  }
  capNhat();
}

// ---------- Pháp khí (Đợt B) ----------

function renPhapKhi(loai) {
  if (!state || state.ketThuc || !PHAP_KHI[loai]) return;
  const mau = PHAP_KHI[loai];
  if (state.linhThach < mau.gia) {
    const msg = `Không đủ ${mau.gia} linh thạch để rèn ${mau.ten} (hiện có ${state.linhThach}).`;
    ghiNhat(msg);
    hienThongBao(msg);
  } else {
    state.linhThach -= mau.gia;
    const pham = chonTheoTrongSo(PHAM_CHAT_PHAP_KHI, Math.random);
    const pk = { id: state.nextPhapKhiId++, loai, phamChat: pham.id, nguoiDung: null };
    state.phapKhi.push(pk);
    ghiNhat(`Rèn thành ${tenPhapKhi(pk)} (tốn ${mau.gia} linh thạch, ${moTaHieuUng(hieuUngPhapKhi(pk))}), đã cất vào kho pháp khí.`);
  }
  capNhat();
}

function trangBiPhapKhi(idDeTu, idPhapKhi) {
  if (!state || state.ketThuc) return;
  const d = timDeTu(idDeTu);
  if (!d) return;
  if (!idPhapKhi) {
    const cu = phapKhiCua(d, state);
    if (cu) {
      cu.nguoiDung = null;
      ghiNhat(`${d.ten} tháo ${tenPhapKhi(cu)}, cất về kho pháp khí.`);
    }
    capNhat();
    return;
  }
  const pk = state.phapKhi.find((x) => x.id === idPhapKhi);
  if (!pk) return;
  if (pk.nguoiDung !== null && pk.nguoiDung !== d.id) {
    const nguoiCu = timDeTu(pk.nguoiDung);
    const msg = `${tenPhapKhi(pk)} đang do ${nguoiCu ? nguoiCu.ten : "đệ tử khác"} trang bị, hãy tháo ra trước.`;
    ghiNhat(msg);
    hienThongBao(msg);
    capNhat();
    return;
  }
  const cu = phapKhiCua(d, state);
  if (cu && cu !== pk) cu.nguoiDung = null;
  pk.nguoiDung = d.id;
  ghiNhat(`${d.ten} trang bị ${tenPhapKhi(pk)} (${moTaHieuUng(hieuUngPhapKhi(pk))}).`);
  capNhat();
}

function nangCapCongTrinh(loai) {
  if (!state || state.ketThuc) return;
  if (loai !== "tangKinh" && loai !== "duocVien") return;
  const ten = loai === "tangKinh" ? "Tàng Kinh Các" : "Dược Viên";
  const cap = state[loai];
  const gia = 100 * (cap + 1);
  if (cap >= MAX_CONG_TRINH) {
    ghiNhat(`${ten} đã đạt cấp tối đa.`);
  } else if (state.linhThach < gia) {
    ghiNhat(`Không đủ ${gia} linh thạch để nâng cấp ${ten}.`);
  } else {
    state.linhThach -= gia;
    state[loai]++;
    ghiNhat(`${ten} lên cấp ${state[loai]}.`);
  }
  capNhat();
}

function dotPha(id) {
  if (!state || state.ketThuc) return;
  const d = timDeTu(id);
  if (!d) return;

  const can = tuViCan(d);
  const gia = giaDotPha(d);
  if (can === null) {
    ghiNhat(`${d.ten} đã đạt cảnh giới cao nhất.`);
  } else if (d.thuongTich > 0) {
    ghiNhat(`${d.ten} đang bị thương, chưa thể đột phá.`);
  } else if (d.tuVi < can) {
    ghiNhat(`${d.ten} cần đủ ${can} tu vi để đột phá lên ${REALMS[d.canhGioi + 1]}.`);
  } else if (state.linhThach < gia) {
    ghiNhat(`Không đủ ${gia} linh thạch để đột phá.`);
  } else {
    state.linhThach -= gia;
    const tiLe = tiLeDotPha(d, state);
    const dungPhaCanh = d.phaCanh > 0;
    d.phaCanh = 0;
    if (ngauNhien(100) < tiLe) {
      const tuViDu = d.tuVi - can;
      d.canhGioi++;
      // Giữ một nửa tu vi dư, nhưng không chạm nhu cầu của cảnh giới mới.
      const canMoi = tuViCan(d);
      d.tuVi = Math.floor(tuViDu / 2);
      if (canMoi !== null) d.tuVi = Math.min(d.tuVi, canMoi - 1);
      state.danhVong += 5;
      ghiNhat(
        `${d.ten} đột phá thành công lên ${REALMS[d.canhGioi]} ` +
        `(tốn ${gia} linh thạch, tỉ lệ ${tiLe}%${dungPhaCanh ? " gồm Phá Cảnh Đan" : ""}, danh vọng +5).`
      );
    } else {
      const matTuVi = Math.round(can * 0.35);
      d.tuVi = Math.max(0, d.tuVi - matTuVi);
      d.thuongTich = 2;
      ghiNhat(
        `${d.ten} đột phá thất bại, mất ${matTuVi} tu vi, bị thương 2 ngày ` +
        `(tốn ${gia} linh thạch, tỉ lệ ${tiLe}%${dungPhaCanh ? " gồm Phá Cảnh Đan" : ""}).`
      );
    }
  }
  capNhat();
}

function doiNhiemVu(id, value) {
  if (!state || state.ketThuc) return;
  const d = timDeTu(id);
  if (!d || !NHIEM_VU[value]) return;
  d.nhiemVu = value;
  capNhat();
}

function chonSuKien(idx) {
  if (!state || state.ketThuc) return;
  const kn = damBaoKyNgo(state);
  if (!kn) return;
  if (kn.daDung) {
    hienThongBao("Hôm nay đã dùng lượt kỳ ngộ rồi. Qua ngày sẽ có kỳ ngộ mới.");
    return;
  }
  const su = SU_KIEN[kn.suKienIdx];
  if (!su) return;
  const lua = su.lua[idx];
  if (!lua) return;

  const [thanh, msg] = lua.ap(state);
  if (!thanh) {
    // Không đủ tài nguyên: chặn rõ, không trừ âm, lượt kỳ ngộ vẫn còn.
    hienThongBao(msg);
    return;
  }
  kn.daDung = true;
  kn.ketQua = msg;
  state.suKienIdx = null;
  ghiNhat(`Kỳ ngộ — ${su.tieu}: ${msg}`);
  capNhat();
}

// ---------- Sản nghiệp đầu tư (Đợt C) ----------

function gopVonSanNghiep(id, so) {
  if (!state || state.ketThuc) return;
  const mau = sanNghiepTheoId(id);
  if (!mau) return;
  const soGop = soNguyen(so, 0, 0, 1000000000);
  if (soGop <= 0) return;
  const sn = state.sanNghiep[id];
  const tran = tranVonSanNghiep(sn.cap);
  let msg = null;
  if (sn.von === 0 && soGop < mau.vonToiThieu) {
    msg = `${mau.ten} cần góp vốn lần đầu tối thiểu ${mau.vonToiThieu} linh thạch (bạn chọn ${soGop}).`;
  } else if (sn.von + soGop > tran) {
    msg = `${mau.ten} cấp ${sn.cap} nhận tối đa ${tran} linh thạch vốn (đang góp ${sn.von}), hãy nâng cấp để góp thêm.`;
  } else if (state.linhThach < soGop) {
    msg = `Không đủ ${soGop} linh thạch để góp vào ${mau.ten} (hiện có ${state.linhThach}).`;
  }
  if (msg) {
    ghiNhat(msg);
    hienThongBao(msg);
  } else {
    state.linhThach -= soGop;
    sn.von += soGop;
    ghiNhat(`Góp thêm ${soGop} linh thạch vào ${mau.ten}, tổng vốn ${sn.von}, lãi hôm nay ${laiSuatSanNghiep(id, state)}%/ngày.`);
  }
  capNhat();
}

// so = null nghĩa là rút hết. Phí rút vốn PHI_RUT_VON% trừ vào số nhận về.
function rutVonSanNghiep(id, so) {
  if (!state || state.ketThuc) return;
  const mau = sanNghiepTheoId(id);
  if (!mau) return;
  const sn = state.sanNghiep[id];
  const soRut = so === null || so === undefined
    ? sn.von
    : Math.min(soNguyen(so, 0, 0, 1000000000), sn.von);
  if (sn.von <= 0 || soRut <= 0) {
    const msg = `${mau.ten} chưa có vốn góp để rút.`;
    ghiNhat(msg);
    hienThongBao(msg);
  } else {
    const nhanVe = Math.floor(soRut * (1 - PHI_RUT_VON / 100));
    sn.von -= soRut;
    state.linhThach += nhanVe;
    ghiNhat(`Rút ${soRut} linh thạch vốn khỏi ${mau.ten}, phí rút ${PHI_RUT_VON}% nên nhận về ${nhanVe}, vốn còn ${sn.von}.`);
  }
  capNhat();
}

function nangCapSanNghiep(id) {
  if (!state || state.ketThuc) return;
  const mau = sanNghiepTheoId(id);
  if (!mau) return;
  const sn = state.sanNghiep[id];
  const gia = giaNangCapSanNghiep(sn.cap);
  if (sn.cap >= CAP_SAN_NGHIEP_TOI_DA) {
    const msg = `${mau.ten} đã đạt cấp tối đa ${CAP_SAN_NGHIEP_TOI_DA}.`;
    ghiNhat(msg);
    hienThongBao(msg);
  } else if (state.linhThach < gia) {
    const msg = `Không đủ ${gia} linh thạch để nâng ${mau.ten} lên cấp ${sn.cap + 1} (hiện có ${state.linhThach}).`;
    ghiNhat(msg);
    hienThongBao(msg);
  } else {
    state.linhThach -= gia;
    sn.cap++;
    ghiNhat(`${mau.ten} lên cấp ${sn.cap} (tốn ${gia} linh thạch), lãi gốc ${mau.lai + (sn.cap - 1) * LAI_TANG_MOI_CAP}%/ngày, trần vốn ${tranVonSanNghiep(sn.cap)}.`);
  }
  capNhat();
}

function quaNgay() {
  if (!state || state.ketThuc) return;

  const ngayVuaQua = state.ngay;
  const linhThachDauNgay = state.linhThach;
  const luongThucDauNgay = state.luongThuc;
  const dong = [];

  // Lương thực: Dược Viên sinh +8/cấp, mỗi đệ tử ăn 2/ngày.
  // Âm thì kẹp về 0 và tính là đói trong ngày này.
  state.luongThuc += state.duocVien * 8;
  state.luongThuc -= state.deTu.length * 2;
  const doi = state.luongThuc < 0;
  if (doi) {
    state.luongThuc = 0;
    state.danhVong = Math.max(0, state.danhVong - 3);
    ghiNhat("Lương thực cạn, đệ tử đói kém: hiệu quả giảm nửa, trung thành -10, danh vọng -3.");
    dong.push("🌾 Đói: hết lương thực, hiệu quả tu luyện/săn giảm nửa, rủi ro săn +5, trung thành -10, danh vọng -3.");
  }

  // Hoạt động của từng đệ tử.
  for (const d of state.deTu) {
    if (d.thuongTich > 0) {
      // Bị thương: nghỉ ngơi hồi 2 ngày/ngày, nhiệm vụ khác hồi 1 ngày/ngày.
      const hoi = d.nhiemVu === "nghi" ? 2 : 1;
      d.thuongTich = Math.max(0, d.thuongTich - hoi);
      if (d.nhiemVu === "nghi") d.sungSuc = true;
      if (d.thuongTich === 0) {
        ghiNhat(`${d.ten} đã hồi phục.`);
        dong.push(`💚 ${d.ten} đã hồi phục.`);
      }
    } else if (d.nhiemVu === "tuLuyen") {
      let tang = 3 + d.tuChat * 0.7 + state.tangKinh * 1.2;
      tang *= heSoLinhCan(d) * (1 + (hieuUngDeTu(d, state).tuLuyen || 0) / 100);
      if (d.sungSuc) tang *= 1.5;
      if (doi) tang *= 0.5;
      d.tuVi += Math.max(1, Math.round(tang));
      d.sungSuc = false;
    } else if (d.nhiemVu === "saYeuThu") {
      const hieuUng = hieuUngDeTu(d, state);
      let ruiRo = kep(22 - d.canhGioi * 3 - d.tuChat + (hieuUng.ruiRo || 0), 3, 40);
      if (d.sungSuc) ruiRo = Math.ceil(ruiRo / 2);
      if (doi) ruiRo += 5;
      const sungSuc = d.sungSuc;
      d.sungSuc = false;
      if (ngauNhien(100) < ruiRo) {
        d.thuongTich = Math.max(1, (d.canhGioi >= 2 ? 2 : 3) + (hieuUng.thuongNgay || 0));
        ghiNhat(`${d.ten} gặp yêu thú mạnh và bị thương ${d.thuongTich} ngày.`);
        dong.push(`🩹 ${d.ten} săn yêu thú bị thương ${d.thuongTich} ngày.`);
      } else {
        let thuong = 12 + d.canhGioi * 14 + ngauNhien(11);
        thuong *= 1 + (hieuUng.san || 0) / 100;
        if (sungSuc) thuong *= 1.3;
        if (doi) thuong *= 0.5;
        thuong = Math.max(1, Math.round(thuong));
        state.linhThach += thuong;
        if (ngauNhien(100) < 40) state.danhVong += 1;
        ghiNhat(`${d.ten} săn yêu thú thành công, nhận ${thuong} linh thạch, danh vọng +1.`);
      }
    } else if (d.nhiemVu === "nghi") {
      // Khỏe mà nghỉ: nhận Sung sức cho ngày sau.
      d.sungSuc = true;
    }
  }

  // Trung thành: ngày đủ ăn +2, ngày đói -10 (điềm tĩnh chỉ -5); nghỉ ngơi +5 thêm;
  // hòa đồng/thiên phú Nhân Hòa/An Tâm Phù cộng thêm mỗi ngày.
  for (const d of state.deTu) {
    const hieuUng = hieuUngDeTu(d, state);
    let thayDoi = doi
      ? (hieuUng.doiTrungThanh !== null ? hieuUng.doiTrungThanh : -10)
      : 2;
    thayDoi += hieuUng.trungThanh || 0;
    if (d.nhiemVu === "nghi") thayDoi += 5;
    d.trungThanh = kep(d.trungThanh + thayDoi, 0, 100);
  }

  // Đói mà trung thành về 0 thì đệ tử rời tông.
  if (doi) {
    const roi = state.deTu.filter((d) => d.trungThanh <= 0);
    if (roi.length) {
      for (const d of roi) {
        const pk = phapKhiCua(d, state);
        if (pk) pk.nguoiDung = null;
      }
      state.deTu = state.deTu.filter((d) => d.trungThanh > 0);
      for (const d of roi) {
        ghiNhat(`${d.ten} hết trung thành vì đói kém, đã rời tông.`);
        dong.push(`🚪 ${d.ten} hết trung thành vì đói kém, đã rời tông.`);
      }
    }
  }

  // Ai đã đủ tu vi đột phá.
  for (const d of state.deTu) {
    const can = tuViCan(d);
    if (can !== null && d.tuVi >= can) {
      dong.push(
        d.thuongTich > 0
          ? `⬆️ ${d.ten} đã đủ tu vi đột phá lên ${REALMS[d.canhGioi + 1]}, chờ hồi phục.`
          : `⬆️ ${d.ten} đã đủ tu vi đột phá lên ${REALMS[d.canhGioi + 1]}.`
      );
    }
  }

  // Sản nghiệp đầu tư: lãi cộng vào linh thạch, ngày xui thì lỗ trừ vào vốn góp.
  damBaoTinTuc(state);
  let tongLai = 0;
  let tongLo = 0;
  const dongSanNghiep = [];
  for (const mau of SAN_NGHIEP) {
    const sn = state.sanNghiep[mau.id];
    if (!sn || sn.von <= 0) continue;
    if (ngauNhien(100) < mau.ruiRo) {
      const lo = Math.min(sn.von, Math.max(1, Math.round(sn.von * mau.lo / 100)));
      sn.von -= lo;
      tongLo += lo;
      dongSanNghiep.push(`📉 ${mau.ten} lỗ ${lo} linh thạch vốn (còn ${sn.von}).`);
      ghiNhat(`${mau.ten} làm ăn thua lỗ, vốn góp giảm ${lo} còn ${sn.von} linh thạch.`);
    } else {
      const lai = Math.max(1, Math.round(sn.von * laiSuatSanNghiep(mau.id, state) / 100));
      state.linhThach += lai;
      tongLai += lai;
      dongSanNghiep.push(`💰 ${mau.ten} lãi ${lai} linh thạch (vốn ${sn.von}, lãi suất ${laiSuatSanNghiep(mau.id, state)}%/ngày).`);
    }
  }
  if (tongLai || tongLo) {
    dong.push(`🏮 Sản nghiệp: lãi +${tongLai} linh thạch${tongLo ? `, lỗ vốn -${tongLo}` : ""}.`);
    dong.push(...dongSanNghiep);
    if (tongLai) ghiNhat(`Sản nghiệp mang về ${tongLai} linh thạch tiền lãi.`);
  }

  // Mục tiêu hoàn thành trong ngày (thưởng một lần).
  dong.push(...kiemTraMucTieu(state));

  state.ngay++;
  state.ungVien = null; // ngày mới, lượt ứng viên mới ở Đại Điện
  // Kỳ ngộ mới cho ngày mới (không lặp sự kiện hôm qua), tin tức thị trường mới.
  const knCu = state.kyNgo;
  state.suKienIdx = null; // giữ kyNgo cũ để damBaoKyNgo tránh lặp sự kiện hôm qua
  const knMoi = damBaoKyNgo(state);
  if (knCu && !knCu.daDung && knCu.ngay === ngayVuaQua) {
    dong.push("✨ Lượt kỳ ngộ hôm qua chưa dùng đã qua.");
  }
  dong.push(`✨ Kỳ ngộ hôm nay: ${SU_KIEN[knMoi.suKienIdx].tieu} (tab Kỳ Ngộ, 1 lượt/ngày).`);
  ghiNhat(`Kỳ ngộ hôm nay: ${SU_KIEN[knMoi.suKienIdx].tieu}.`);
  state.tinTuc = null;
  const tinMoi = damBaoTinTuc(state);
  dong.push(`📰 Tin tức thị trường: ${tinMoi.moTa}`);

  // Dòng đầu báo cáo: thu/chi linh thạch, lương thực và số đệ tử còn lại.
  dong.unshift(
    `Thu/chi: linh thạch ${dinhDangDelta(state.linhThach - linhThachDauNgay)}, ` +
    `lương thực ${dinhDangDelta(state.luongThuc - luongThucDauNgay)}, ` +
    `đệ tử còn ${state.deTu.length} người.`
  );
  state.baoCaoCuoi = { ngay: ngayVuaQua, dong };

  capNhat();
}

function batDauMoi() {
  const moiTruong = typeof window !== "undefined" ? window : globalThis;
  if (typeof moiTruong.confirm === "function" &&
      !moiTruong.confirm("Bắt đầu lại sẽ xóa tiến trình hiện tại. Tiếp tục?")) {
    return;
  }
  let ten = TEN_MAC_DINH;
  if (typeof moiTruong.prompt === "function") {
    const nhap = moiTruong.prompt("Đặt tên cho tông môn:", TEN_MAC_DINH);
    if (nhap === null || nhap === undefined) return;
    ten = chuoiSach(nhap, 30);
    if (!ten) return;
  }
  state = taoGameMoi(ten);
  tabHienTai = TAB_SON_MON;
  popupCongTrinh = null;
  capNhat();
}

// ---------- Hiển thị ----------

function hienThongBao(msg) {
  const hop = $("thong-bao");
  if (!hop) return;
  const doan = hop.querySelector ? hop.querySelector("p") : null;
  if (doan) doan.textContent = msg;
  if (hop.classList) hop.classList.remove("an");
}

function capNhat() {
  if (!state) return;
  damBaoUngVien();
  damBaoKyNgo(state);
  damBaoTinTuc(state);
  // Thưởng mục tiêu sau mọi hành động/qua ngày; lúc vừa tải save thì chưa trao,
  // tránh cộng thưởng bất ngờ ngay khi mở game.
  if (!dangKhoiTao) kiemTraMucTieu(state);
  kiemTraKetThuc();
  luuGame();
  renderAll();
}

function renderAll() {
  if (!state || typeof document === "undefined") return;
  const tenTong = $("ten-tong-mon");
  if (!tenTong) return;
  tenTong.textContent = state.ten;
  $("buoc-ngay").textContent = `Ngày ${state.ngay} · v${PHIEN_BAN}`;
  const toiDa = maxDeTu(state);
  $("quy-mo-fill").style.width = `${Math.min(100, (state.deTu.length / toiDa) * 100)}%`;
  $("quy-mo-text").textContent = `${state.deTu.length}/${toiDa}`;
  renderChiSo();
  renderManHinh();
}

function renderChiSo() {
  const hop = $("chi-so");
  if (!hop) return;
  hop.innerHTML = [
    ["👥", `${state.deTu.length}/${maxDeTu(state)}`, "Đệ tử"],
    ["💎", state.linhThach, "Linh thạch"],
    ["🌾", state.luongThuc, "Lương thực"],
    ["⭐", state.danhVong, "Danh vọng"],
  ].map(([icon, so, nhan]) => `
    <div class="o-chi-so">
      <div class="so">${icon} ${thoat(so)}</div>
      <div class="nhan">${nhan}</div>
    </div>`).join("");
}

function renderManHinh() {
  const man = $("man-hinh");
  if (!man) return;
  if (tabHienTai === TAB_DE_TU) man.innerHTML = htmlDeTu();
  else if (tabHienTai === TAB_KY_NGO) man.innerHTML = htmlKyNgo();
  else if (tabHienTai === TAB_SAN_NGHIEP) man.innerHTML = htmlSanNghiep();
  else if (tabHienTai === TAB_LINH_MACH) man.innerHTML = htmlLinhMach();
  else if (tabHienTai === TAB_TONG_MON) man.innerHTML = htmlTongMonTab();
  else if (tabHienTai === TAB_LICH_LUYEN) man.innerHTML = htmlLichLuyen();
  else man.innerHTML = htmlSonMon();

  if (document.querySelectorAll) {
    document.querySelectorAll(".tab").forEach((t) => {
      t.classList.toggle("dang-chon", t.dataset.tab === tabHienTai);
    });
  }
  const dau = $("dau-su-kien");
  if (dau) dau.classList.toggle("an", !state.kyNgo || state.kyNgo.daDung);
}

function capPhu(loai) {
  const cap = state[loai];
  return cap >= MAX_CONG_TRINH
    ? `Cấp ${cap}/${MAX_CONG_TRINH} · Đã tối đa`
    : `Cấp ${cap}/${MAX_CONG_TRINH} · Nâng ${100 * (cap + 1)} linh thạch`;
}

function htmlBaoCao() {
  const bc = state.baoCaoCuoi;
  if (!bc || !Array.isArray(bc.dong) || bc.dong.length === 0) return "";
  return `
    <section class="the bao-cao">
      <h3>📋 Báo cáo ngày ${thoat(bc.ngay)}</h3>
      ${bc.dong.map((dong) => `<p>${thoat(dong)}</p>`).join("")}
    </section>`;
}

function htmlMucTieu() {
  const chuaXong = MUC_TIEU.filter((mt) => !state.mucTieuDaNhan.includes(mt.id));
  const hienThi = chuaXong.slice(0, 3);
  const dongMucTieu = hienThi.length
    ? hienThi.map((mt) =>
        `<p>🎯 ${thoat(mt.moTa)} (${thoat(mt.tienDo(state))}) — thưởng ${thoat(mt.thuong)}</p>`
      ).join("")
    : `<p>🎯 Đã hoàn thành mọi mục tiêu tông môn.</p>`;
  const moc = [
    [25, "tối đa 8 đệ tử, ứng viên tư chất tối thiểu 2"],
    [60, "tối đa 10 đệ tử, ứng viên tư chất từ 3"],
    [100, "kỳ ngộ tốt (thương đoàn, ngộ đạo, mưa linh khí...) xuất hiện nhiều hơn"],
  ].map(([diem, moTa]) =>
    `<p>${state.danhVong >= diem ? "✅" : "⭐"} Danh vọng ${diem}: ${moTa}</p>`
  ).join("");
  return `
    <section class="the muc-tieu">
      <h3>🎯 Mục tiêu tông môn</h3>
      ${dongMucTieu}
      <p class="mo">Mốc danh vọng (hiện tại ${thoat(state.danhVong)}, tối đa ${maxDeTu(state)} đệ tử):</p>
      ${moc}
    </section>`;
}

// 9 công trình trên bản đồ sơn môn, lưới 3x3 khớp tranh.
const CONG_TRINH = [
  { id: "tang-kinh", icon: "📚", ten: "Tàng Kinh Các", cot: 0, hang: 0,
    moTa: "Nơi cất công pháp của tông môn. Cấp càng cao, đệ tử tu luyện càng nhanh và tỉ lệ đột phá càng tốt." },
  { id: "dai-dien", icon: "🏯", ten: "Đại Điện", cot: 1, hang: 0,
    moTa: "Chính điện của Vạn Cổ Thiên Tông, nơi thu nhận đệ tử mới vào tông." },
  { id: "luyen-khi", icon: "⚒️", ten: "Luyện Khí Các", cot: 2, hang: 0,
    moTa: "Lò rèn pháp khí cho đệ tử: kiếm tăng săn yêu thú, giáp giảm rủi ro, ngọc tăng tu luyện, phù giữ trung thành. Rèn xong qua tab Đệ Tử trang bị." },
  { id: "duoc-vien", icon: "🌿", ten: "Dược Viên", cot: 0, hang: 1,
    moTa: "Vườn linh dược của tông môn. Mỗi cấp sinh thêm lương thực mỗi ngày." },
  { id: "thien-bi", icon: "🗿", ten: "Thiên Bi Đài", cot: 1, hang: 1,
    moTa: "Đài đá giữa sơn môn, nơi khôi phục 9 mảnh Thiên Bi của truyền thừa Vạn Cổ. Hệ Thiên Bi mở ở Đợt E (0.7.0)." },
  { id: "luyen-dan", icon: "⚗️", ten: "Luyện Đan Phòng", cot: 2, hang: 1,
    moTa: "Phòng luyện đan dược: Tụ Linh Đan tăng tu vi, Hồi Thương Đan chữa thương, Phá Cảnh Đan tăng tỉ lệ đột phá. Luyện xong qua tab Đệ Tử cho dùng." },
  { id: "linh-thu", icon: "🐼", ten: "Linh Thú Viên", cot: 0, hang: 2,
    moTa: "Khu nuôi linh thú, có gấu trúc hộ tông. Hệ linh thú mở ở đợt sau." },
  { id: "dien-vo", icon: "⚔️", ten: "Diễn Võ Trường", cot: 1, hang: 2,
    moTa: "Sân luyện võ của đệ tử. Giao nhiệm vụ tu luyện, săn yêu thú và nghỉ ngơi tại tab Đệ Tử." },
  { id: "phuong-thi", icon: "🏮", ten: "Sơn Hạ Phường Thị", cot: 2, hang: 2,
    moTa: "Chợ dưới chân núi, nơi đầu tư sản nghiệp: trà lâu, dược phố, mỏ linh thạch, tiêu cục, ruộng linh cốc. Lãi cộng mỗi ngày, có tin tức thị trường và rủi ro lỗ vốn." },
];

function chipCongTrinh(ct) {
  const soDe = `${state.deTu.length}/${maxDeTu(state)}`;
  if (ct.id === "tang-kinh") return `${ct.icon} ${ct.ten} · Cấp ${state.tangKinh}/${MAX_CONG_TRINH}`;
  if (ct.id === "duoc-vien") return `${ct.icon} ${ct.ten} · Cấp ${state.duocVien}/${MAX_CONG_TRINH}`;
  if (ct.id === "dai-dien") return `${ct.icon} ${ct.ten} · ${soDe}`;
  if (ct.id === "dien-vo") return `${ct.icon} ${ct.ten} · ${soDe}`;
  if (ct.id === "luyen-dan") {
    const tongDan = Object.values(state.khoDan).reduce((a, b) => a + b, 0);
    return `${ct.icon} ${ct.ten} · ${tongDan} đan`;
  }
  if (ct.id === "luyen-khi") return `${ct.icon} ${ct.ten} · ${state.phapKhi.length} món`;
  if (ct.id === "phuong-thi") return `${ct.icon} ${ct.ten} · Vốn ${tongVonSanNghiep(state)}`;
  return `${ct.icon} ${ct.ten}`;
}

function htmlSonMon() {
  const anh = anhGame("sonMon");
  const vung = CONG_TRINH.map((ct) => {
    const left = (0.5 + ct.cot * 33.3).toFixed(1);
    const top = (0.5 + ct.hang * 33.3).toFixed(1);
    return `
        <button type="button" class="vung-an" style="left:${left}%;top:${top}%;width:32.5%;height:32.5%"
          data-action="mo-cong-trinh" data-id="${ct.id}"
          aria-label="${ct.ten}, chạm để mở">
          <span class="chip-tranh">${chipCongTrinh(ct)}</span>
        </button>`;
  }).join("");
  return `
    <section class="canh">
      ${anh ? `
      <div class="tranh-son-mon ban-do">
        <img class="anh-son-mon anh-ban-do" src="${thoat(anh)}" alt="Bản đồ sơn môn ${thoat(state.ten)}">
        ${vung}
      </div>
      <p class="goi-y-tranh">👆 Chạm vào công trình trong tranh để thao tác</p>` : ""}
      <div class="canh-chu">
        <div class="canh-ten">${thoat(state.ten)}</div>
        <div class="canh-phu">Ngày ${thoat(state.ngay)} · ${state.deTu.length}/${maxDeTu(state)} đệ tử · Danh vọng ${thoat(state.danhVong)} · Khôi phục truyền thừa Vạn Cổ</div>
      </div>
    </section>
    ${htmlBaoCao()}
    ${htmlMucTieu()}
    ${htmlPopupCongTrinh()}`;
}

function htmlPopupCongTrinh() {
  const ct = CONG_TRINH.find((c) => c.id === popupCongTrinh);
  if (!ct) return "";
  const soDe = `${state.deTu.length}/${maxDeTu(state)}`;
  let trangThai = "";
  let hanhDong = "";
  if (ct.id === "dai-dien") {
    damBaoUngVien();
    const daySuat = state.deTu.length >= maxDeTu(state);
    const thieuTien = state.linhThach < GIA_THU_NHAN;
    const canhBao = daySuat
      ? `<p class="canh-bao">⚠️ Tông môn đã đủ ${maxDeTu(state)} đệ tử, tăng danh vọng để mở thêm suất.</p>`
      : thieuTien
        ? `<p class="canh-bao">⚠️ Chưa đủ ${GIA_THU_NHAN} linh thạch để thu nhận (hiện có ${thoat(state.linhThach)}).</p>`
        : "";
    const theUngVien = state.ungVien.danhSach.map((uv, i) => {
      const mt = moTaThuocTinh(uv);
      const sao = "★".repeat(uv.tuChat) + "☆".repeat(5 - uv.tuChat);
      return `
        <div class="the-ung-vien">
          <div class="ung-vien-dau"><strong>${thoat(uv.ten)}</strong>
            <span class="sao">${sao}</span> <span class="mo">${uv.tuChat}/5</span></div>
          <p class="mo">Linh căn ${mt.linhCan} · Trung thành ${uv.trungThanh}/100</p>
          <p class="mo">Tính cách: ${mt.tinhCach}</p>
          <p class="mo">Thiên phú chính: ${mt.thienPhuChinh}</p>
          <p class="mo">Thiên phú phụ: ${mt.thienPhuPhu}</p>
          <button class="nut nut-popup" data-action="chon-ung-vien" data-idx="${i}">Chọn ${thoat(uv.ten)} · ${GIA_THU_NHAN} linh thạch</button>
        </div>`;
    }).join("");
    trangThai = `<p>👥 Đệ tử hiện tại: <strong>${soDe}</strong> · Linh thạch: <strong>${thoat(state.linhThach)}</strong></p>
      <p class="mo">Ba ứng viên hôm nay, chọn 1 người nhập tông. Ứng viên giữ nguyên trong ngày, qua ngày mới đổi lượt.</p>
      ${canhBao}
      <div class="luoi-ung-vien">${theUngVien}</div>`;
    hanhDong = `<button class="nut nut-popup nut-phu" data-action="doi-ung-vien">🔄 Đổi lượt ứng viên · ${GIA_DOI_UNG_VIEN} linh thạch</button>`;
  } else if (ct.id === "luyen-dan") {
    const dongDan = Object.entries(DAN_DUOC).map(([loai, dan]) => {
      const gia = giaDan(loai, state);
      return `
        <div class="the-kho">
          <div><strong>${dan.icon} ${dan.ten}</strong> · Kho: <strong>${state.khoDan[loai]} viên</strong>
            <p class="mo">${dan.moTa}</p></div>
          <button class="nut" data-action="luyen-dan" data-loai="${loai}">Luyện · ${gia.linhThach} linh thạch + ${gia.luongThuc} lương thực</button>
        </div>`;
    }).join("");
    trangThai = `<p>💎 Linh thạch: <strong>${thoat(state.linhThach)}</strong> · 🌾 Lương thực: <strong>${thoat(state.luongThuc)}</strong> · 🌿 Dược Viên cấp ${state.duocVien} giảm ${state.duocVien * 2} lương thực mỗi viên</p>
      ${dongDan}
      <p class="mo">Luyện xong qua tab Đệ Tử, bấm nút đan trên thẻ từng đệ tử để cho dùng.</p>`;
    hanhDong = `<button class="nut nut-popup" data-action="mo-tab" data-tab="${TAB_DE_TU}">Qua tab Đệ Tử dùng đan</button>`;
  } else if (ct.id === "luyen-khi") {
    const dongRen = Object.entries(PHAP_KHI).map(([loai, mau]) => `
        <div class="the-kho">
          <div><strong>${mau.icon} ${mau.ten}</strong>
            <p class="mo">${mau.moTa} (${moTaHieuUng(mau.hieuUng)} ở Phàm phẩm)</p></div>
          <button class="nut" data-action="ren-phap-khi" data-loai="${loai}">Rèn · ${mau.gia} linh thạch</button>
        </div>`).join("");
    const kho = state.phapKhi.length
      ? state.phapKhi.map((pk) => {
          const nguoi = pk.nguoiDung !== null ? timDeTu(pk.nguoiDung) : null;
          return `<p>• ${tenPhapKhi(pk)} (${moTaHieuUng(hieuUngPhapKhi(pk))}) — ${nguoi ? `đang trang bị cho ${thoat(nguoi.ten)}` : "trong kho"}</p>`;
        }).join("")
      : `<p class="mo">Kho pháp khí đang trống.</p>`;
    trangThai = `<p>💎 Linh thạch: <strong>${thoat(state.linhThach)}</strong></p>
      <p class="mo">Phẩm chất khi rèn: Phàm phẩm 55%, Linh phẩm 32% (hiệu ứng ×1,4), Bảo phẩm 13% (×1,8).</p>
      ${dongRen}
      <h4 class="kho-tieu-de">🧰 Kho pháp khí (${state.phapKhi.length} món)</h4>
      ${kho}
      <p class="mo">Rèn xong qua tab Đệ Tử, chọn pháp khí trên thẻ từng đệ tử để trang bị/tháo/đổi.</p>`;
    hanhDong = `<button class="nut nut-popup" data-action="mo-tab" data-tab="${TAB_DE_TU}">Qua tab Đệ Tử trang bị</button>`;
  } else if (ct.id === "tang-kinh" || ct.id === "duoc-vien") {
    const loai = ct.id === "tang-kinh" ? "tangKinh" : "duocVien";
    const cap = state[loai];
    trangThai = `<p>${ct.icon} ${capPhu(loai)} · Linh thạch: <strong>${thoat(state.linhThach)}</strong></p>`;
    hanhDong = cap >= MAX_CONG_TRINH
      ? `<button class="nut nut-popup" disabled>Đã đạt cấp tối đa</button>`
      : `<button class="nut nut-popup" data-action="nang-cap" data-loai="${loai}">Nâng cấp · ${100 * (cap + 1)} linh thạch</button>`;
  } else if (ct.id === "dien-vo") {
    const san = state.deTu.filter((d) => d.nhiemVu === "saYeuThu").length;
    const tu = state.deTu.filter((d) => d.nhiemVu === "tuLuyen").length;
    trangThai = `<p>👥 Đệ tử: <strong>${soDe}</strong> · Tu luyện: <strong>${tu}</strong> · Săn yêu thú: <strong>${san}</strong></p>`;
    hanhDong = `<button class="nut nut-popup" data-action="mo-tab" data-tab="${TAB_DE_TU}">Giao nhiệm vụ cho đệ tử</button>`;
  } else if (ct.id === "thien-bi") {
    trangThai = htmlMucTieu();
    hanhDong = `<button class="nut nut-popup" data-action="mo-tab" data-tab="${TAB_TONG_MON}">Xem mục tiêu và nhật ký tông môn</button>`;
  } else if (ct.id === "phuong-thi") {
    const tin = damBaoTinTuc(state);
    const dongSn = SAN_NGHIEP.map((mau) => {
      const sn = state.sanNghiep[mau.id];
      return `<p>${mau.icon} <strong>${mau.ten}</strong> cấp ${sn.cap} · vốn ${sn.von}/${tranVonSanNghiep(sn.cap)} · lãi hôm nay ${laiSuatSanNghiep(mau.id, state)}%/ngày</p>`;
    }).join("");
    trangThai = `<p>💎 Linh thạch: <strong>${thoat(state.linhThach)}</strong> · Tổng vốn đã góp: <strong>${tongVonSanNghiep(state)}</strong></p>
      <p>📰 Tin tức hôm nay: ${thoat(tin.moTa)}</p>
      ${dongSn}
      <p class="mo">Góp/rút vốn và nâng cấp sản nghiệp ở tab Sản Nghiệp. Rút vốn phí ${PHI_RUT_VON}%.</p>`;
    hanhDong = `<button class="nut nut-popup" data-action="mo-tab" data-tab="${TAB_SAN_NGHIEP}">Qua tab Sản Nghiệp đầu tư</button>`;
  } else {
    trangThai = `<p class="mo">Công trình này chưa mở hệ chơi trong bản 0.5.0.</p>`;
  }
  return `
    <div class="popup-nen" data-action="dong-popup">
      <div class="popup-sheet" role="dialog" aria-label="${ct.ten}">
        <div class="popup-tay"></div>
        <button type="button" class="popup-dong" data-action="dong-popup" aria-label="Đóng">✕</button>
        <h3>${ct.icon} ${ct.ten}</h3>
        <p>${ct.moTa}</p>
        ${trangThai}
        ${hanhDong}
      </div>
    </div>`;
}

function htmlKyNgo() {
  const kn = damBaoKyNgo(state);
  const trangThai = kn && kn.daDung
    ? `<p>✅ Hôm nay đã dùng lượt kỳ ngộ. Qua ngày sẽ có kỳ ngộ mới.</p>`
    : `<p>✨ Hôm nay còn <strong>1 lượt kỳ ngộ</strong>, chọn một phương án trên thẻ tranh.</p>`;
  return `<section class="the"><h3>✨ Kỳ Ngộ</h3>
    ${trangThai}
    <p class="mo">Mỗi ngày 1 lượt kỳ ngộ, 2-3 phương án ghi rõ chi phí/thưởng/rủi ro. Không đủ tài nguyên sẽ bị chặn, lượt vẫn còn.</p></section>
    ${htmlSuKien()}`;
}

function htmlTheSanNghiep(mau) {
  const sn = state.sanNghiep[mau.id];
  const lai = laiSuatSanNghiep(mau.id, state);
  const laiDuKien = sn.von > 0 ? Math.max(1, Math.round(sn.von * lai / 100)) : 0;
  const coTin = state.tinTuc && state.tinTuc.sanNghiepId === mau.id;
  const nutGop = [50, 100, 200].map((so) =>
    `<button class="nut nut-nho" data-action="gop-von" data-id="${mau.id}" data-so="${so}">Góp ${so}</button>`
  ).join("");
  const nutRut = sn.von > 0
    ? `<button class="nut nut-nho nut-phu" data-action="rut-von" data-id="${mau.id}" data-so="50">Rút 50</button>
       <button class="nut nut-nho nut-phu" data-action="rut-von" data-id="${mau.id}" data-so="het">Rút hết ${sn.von}</button>`
    : "";
  const nutNang = sn.cap >= CAP_SAN_NGHIEP_TOI_DA
    ? `<button class="nut nut-nho" disabled>Cấp tối đa</button>`
    : `<button class="nut nut-nho" data-action="nang-cap-san-nghiep" data-id="${mau.id}">Nâng cấp ${sn.cap + 1} · ${giaNangCapSanNghiep(sn.cap)} linh thạch</button>`;
  return `
    <div class="the the-san-nghiep">
      <div class="de-tu-dau">
        <div class="de-tu-avatar" aria-hidden="true">${mau.icon}</div>
        <div class="de-tu-ten">
          <strong>${mau.ten}</strong>
          <div class="mo">Cấp ${sn.cap}/${CAP_SAN_NGHIEP_TOI_DA} · Vốn đã góp <strong>${sn.von}</strong>/${tranVonSanNghiep(sn.cap)} linh thạch</div>
        </div>
        <span class="canh-gioi">${lai}%/ngày</span>
      </div>
      <p class="mo">${mau.moTa}</p>
      <p class="mo">Vốn tối thiểu lần đầu ${mau.vonToiThieu} · Lãi gốc ${mau.lai}%/ngày (+${LAI_TANG_MOI_CAP}% mỗi cấp)${coTin ? ` · 📰 Tin tốt hôm nay +${LAI_TIN_TUC}%` : ""} · Rủi ro ${mau.ruiRo}%/ngày lỗ ${mau.lo}% vốn${sn.von > 0 ? ` · Lãi dự kiến hôm nay +${laiDuKien} linh thạch` : ""}</p>
      <div class="hang hang-san-nghiep">${nutGop}${nutRut}</div>
      <div class="hang hang-san-nghiep">${nutNang}</div>
    </div>`;
}

function htmlSanNghiep() {
  const tin = damBaoTinTuc(state);
  const tongVon = tongVonSanNghiep(state);
  const laiDuKien = SAN_NGHIEP.reduce((tong, mau) => {
    const von = state.sanNghiep[mau.id].von;
    return tong + (von > 0 ? Math.max(1, Math.round(von * laiSuatSanNghiep(mau.id, state) / 100)) : 0);
  }, 0);
  return `<section class="the"><h3>🏮 Sản Nghiệp</h3>
    <p>📰 <strong>Tin tức thị trường hôm nay:</strong> ${thoat(tin.moTa)}</p>
    <p>💎 Linh thạch: <strong>${thoat(state.linhThach)}</strong> · Tổng vốn đã góp: <strong>${tongVon}</strong> · Lãi dự kiến hôm nay: <strong>+${laiDuKien} linh thạch</strong></p>
    <p class="mo">Góp vốn bằng nút 50/100/200, lãi cộng vào linh thạch khi qua ngày và hiện trong báo cáo. Rút vốn bất cứ lúc nào, phí rút ${PHI_RUT_VON}%. Ngày xui sản nghiệp lỗ trừ vào vốn góp, không âm linh thạch.</p></section>
    ${SAN_NGHIEP.map(htmlTheSanNghiep).join("")}`;
}

function htmlLinhMach() {
  return `<section class="the"><h3>💠 Linh Mạch</h3>
    <p>Mua bán phần linh mạch, giá dao động theo linh khí thiên địa, có biểu đồ và chỉ số tổng.</p>
    <p>📚 Tàng Kinh Các: <strong>Cấp ${state.tangKinh}/${MAX_CONG_TRINH}</strong> · 🌿 Dược Viên: <strong>Cấp ${state.duocVien}/${MAX_CONG_TRINH}</strong> · 💎 Linh thạch: <strong>${thoat(state.linhThach)}</strong></p>
    <p class="mo">Hệ Linh Mạch mở ở Đợt D (0.6.0). Bản 0.5.0 chưa mua bán được.</p></section>`;
}

function htmlTongMonTab() {
  return `${htmlMucTieu()}
    <section class="the"><h3>📜 Nhật Ký Tông Môn</h3>${htmlNhatKy()}</section>`;
}

function htmlLichLuyen() {
  const san = state.deTu.filter((d) => d.nhiemVu === "saYeuThu").length;
  return `<section class="the"><h3>🗺️ Lịch Luyện</h3>
    <p>Cử đội đệ tử xuống núi lịch luyện và mang hàng buôn giữa các vùng, nơi nào đang khát hàng thì giá cao.</p>
    <p>👥 Đệ tử: <strong>${state.deTu.length}/${maxDeTu(state)}</strong> · Đang săn yêu thú: <strong>${san}</strong></p>
    <p class="mo">Bản đồ Lịch Luyện mở ở Đợt D (0.6.0). Hiện tại đệ tử săn yêu thú quanh sơn môn qua nhiệm vụ ở tab Đệ Tử.</p>
    <button class="nut nut-popup" data-action="mo-tab" data-tab="${TAB_DE_TU}">Giao nhiệm vụ săn yêu thú</button></section>`;
}

function htmlSuKien() {
  const kn = damBaoKyNgo(state);
  if (!kn || !SU_KIEN[kn.suKienIdx]) {
    return `<p class="mo">Chưa có kỳ ngộ. Bấm Qua ngày để xem điều gì sẽ xảy ra.</p>`;
  }
  const su = SU_KIEN[kn.suKienIdx];
  const anh = anhGame("suKienDanDuoc");
  const phanDuoi = kn.daDung
    ? `<p class="ket-qua-ky-ngo">✅ Kết quả: ${thoat(kn.ketQua || "Đã xử lý kỳ ngộ hôm nay.")}</p>
       <p class="mo">Lượt kỳ ngộ hôm nay đã dùng. Qua ngày sẽ có thẻ kỳ ngộ mới.</p>`
    : su.lua.map((l, i) => `
        <button class="lua-chon" data-action="chon-su-kien" data-idx="${i}">${thoat(l.nhan)}</button>`).join("");
  return `
    <div class="su-kien the-ky-ngo">
      ${anh ? `<img class="anh-su-kien" src="${thoat(anh)}" alt="Tranh kỳ ngộ trước sơn môn">` : ""}
      <h3>✨ ${thoat(su.tieu)}</h3>
      <p class="loi">${thoat(su.moTa)}</p>
      ${phanDuoi}
    </div>`;
}

function htmlDeTu() {
  if (state.deTu.length === 0) {
    return `<p class="mo">Chưa có đệ tử nào. Hãy qua Đại Điện để thu nhận.</p>`;
  }
  return state.deTu.map((d) => {
    const tinhTrang = d.thuongTich > 0 ? `Bị thương, còn ${d.thuongTich} ngày` : "Khỏe mạnh";
    const sungSuc = d.sungSuc ? " · ⚡ Sung sức" : "";
    const can = tuViCan(d);
    let dongTuVi;
    let phanTram;
    let nhanNut;
    if (can === null) {
      dongTuVi = `Tu vi ${thoat(d.tuVi)} · Đã đạt cảnh giới cao nhất`;
      phanTram = 100;
      nhanNut = "Đã Hóa Thần";
    } else {
      const du = d.tuVi - can;
      dongTuVi = `Tu vi ${Math.min(d.tuVi, can)}/${can}` + (du > 0 ? ` (dư ${du})` : "");
      phanTram = Math.min(100, (d.tuVi / can) * 100);
      nhanNut = `Đột phá · ${giaDotPha(d)} linh thạch · ${tiLeDotPha(d, state)}%`;
    }
    const tuyChon = Object.entries(NHIEM_VU)
      .map(([k, v]) => `<option value="${k}"${k === d.nhiemVu ? " selected" : ""}>${v}</option>`)
      .join("");
    const sao = "★".repeat(Math.max(0, Math.min(5, d.tuChat))) + "☆".repeat(Math.max(0, 5 - Math.min(5, d.tuChat)));
    const mat = ["🧑", "👩", "🧒", "👧", "🧙"][Math.abs(d.id) % 5];
    const mt = moTaThuocTinh(d);
    const cv = chucVi(d);
    const pk = phapKhiCua(d, state);
    const tuyChonPhapKhi = [`<option value="">🧰 Chưa trang bị pháp khí</option>`]
      .concat(state.phapKhi
        .filter((x) => x.nguoiDung === null || x.nguoiDung === d.id)
        .map((x) => `<option value="${x.id}"${pk && x.id === pk.id ? " selected" : ""}>${tenPhapKhi(x)} (${moTaHieuUng(hieuUngPhapKhi(x))})</option>`))
      .join("");
    const nutDan = Object.entries(DAN_DUOC).map(([loai, dan]) =>
      `<button class="nut nut-nho${state.khoDan[loai] ? "" : " nut-mo"}" data-action="dung-dan" data-id="${d.id}" data-loai="${loai}" title="${dan.moTa}">${dan.icon} ${dan.ten} ×${state.khoDan[loai]}</button>`
    ).join("");
    if (can !== null && d.phaCanh > 0) {
      nhanNut += ` (gồm +${d.phaCanh}% Phá Cảnh Đan)`;
    }
    return `
      <div class="the the-de-tu">
        <div class="de-tu-dau">
          <div class="de-tu-avatar" aria-hidden="true">${mat}</div>
          <div class="de-tu-ten">
            <strong>${thoat(d.ten)}</strong>
            <div class="mo">Tư chất <span class="sao">${sao}</span> ${thoat(d.tuChat)}/5</div>
          </div>
          <span class="canh-gioi">${REALMS[d.canhGioi]}</span>
        </div>
        <div class="mo">${cv.icon} Chức vị <strong>${cv.ten}</strong> · Linh căn ${mt.linhCan}</div>
        <div class="mo">Tính cách: ${mt.tinhCach}</div>
        <div class="mo">Thiên phú chính: ${mt.thienPhuChinh}</div>
        <div class="mo">Thiên phú phụ: ${mt.thienPhuPhu}</div>
        <div class="mo">${tinhTrang} · Trung thành ${thoat(d.trungThanh)}/100${sungSuc}${d.phaCanh > 0 ? ` · 🔮 Phá Cảnh Đan +${d.phaCanh}%` : ""}</div>
        <div class="thanh"><div style="width:${phanTram}%"></div></div>
        <div class="mo">${dongTuVi}</div>
        <div class="hang">
          <select class="chon" data-id="${d.id}">${tuyChon}</select>
          <button class="nut" data-action="dot-pha" data-id="${d.id}">${nhanNut}</button>
        </div>
        <div class="hang">
          <select class="chon chon-phap-khi" data-id="${d.id}" aria-label="Pháp khí của ${thoat(d.ten)}">${tuyChonPhapKhi}</select>
        </div>
        <div class="hang hang-dan">${nutDan}</div>
      </div>`;
  }).join("");
}

function htmlNhatKy() {
  if (state.nhatKy.length === 0) return `<p class="mo">Chưa có gì để ghi lại.</p>`;
  return `<div class="nhat-ky">${state.nhatKy
    .slice(0, 40)
    .map((m) => `<p>${thoat(m)}</p>`)
    .join("")}</div>`;
}

// ---------- Sự kiện giao diện ----------

function ganSuKienGiaoDien() {
  if (typeof document === "undefined") return;
  const nutNgay = $("btn-qua-ngay");
  if (nutNgay) nutNgay.addEventListener("click", quaNgay);
  const nutMoi = $("btn-moi");
  if (nutMoi) nutMoi.addEventListener("click", batDauMoi);
  const nutDong = $("dong-thong-bao");
  if (nutDong) {
    nutDong.addEventListener("click", () => {
      const hop = $("thong-bao");
      if (hop) hop.classList.add("an");
    });
  }

  const thanhTab = document.querySelector ? document.querySelector(".tab-bar") : null;
  if (thanhTab) {
    thanhTab.addEventListener("click", (e) => {
      const tab = e.target.closest ? e.target.closest(".tab") : null;
      if (!tab) return;
      tabHienTai = tab.dataset.tab;
      renderManHinh();
    });
  }

  const man = $("man-hinh");
  if (!man) return;
  man.addEventListener("click", (e) => {
    const nut = e.target.closest ? e.target.closest("[data-action]") : null;
    if (!nut) return;
    const hanhDong = nut.dataset.action;
    if (hanhDong === "mo-cong-trinh") {
      popupCongTrinh = nut.dataset.id;
      renderManHinh();
    } else if (hanhDong === "dong-popup") {
      if (nut.classList && nut.classList.contains("popup-nen") && e.target !== nut) return;
      popupCongTrinh = null;
      renderManHinh();
    } else if (hanhDong === "thu-nhan") thuNhan();
    else if (hanhDong === "chon-ung-vien") chonUngVien(Number(nut.dataset.idx));
    else if (hanhDong === "doi-ung-vien") doiUngVien();
    else if (hanhDong === "luyen-dan") luyenDan(nut.dataset.loai);
    else if (hanhDong === "dung-dan") dungDan(Number(nut.dataset.id), nut.dataset.loai);
    else if (hanhDong === "ren-phap-khi") renPhapKhi(nut.dataset.loai);
    else if (hanhDong === "nang-cap") nangCapCongTrinh(nut.dataset.loai);
    else if (hanhDong === "mo-tab") {
      tabHienTai = CAC_TAB.includes(nut.dataset.tab) ? nut.dataset.tab : TAB_SON_MON;
      popupCongTrinh = null;
      renderManHinh();
    }
    else if (hanhDong === "dot-pha") dotPha(Number(nut.dataset.id));
    else if (hanhDong === "chon-su-kien") chonSuKien(Number(nut.dataset.idx));
    else if (hanhDong === "gop-von") gopVonSanNghiep(nut.dataset.id, Number(nut.dataset.so));
    else if (hanhDong === "rut-von") {
      rutVonSanNghiep(nut.dataset.id, nut.dataset.so === "het" ? null : Number(nut.dataset.so));
    }
    else if (hanhDong === "nang-cap-san-nghiep") nangCapSanNghiep(nut.dataset.id);
  });

  man.addEventListener("change", (e) => {
    if (e.target.matches && e.target.matches("select.chon-phap-khi")) {
      trangBiPhapKhi(Number(e.target.dataset.id), Number(e.target.value) || null);
    } else if (e.target.matches && e.target.matches("select.chon")) {
      doiNhiemVu(Number(e.target.dataset.id), e.target.value);
    }
  });
}

// ---------- Khởi tạo ----------

function khoiTao() {
  const luu = taiGame();
  state = luu || taoGameMoi(TEN_MAC_DINH);
  dangKhoiTao = true;
  try {
    capNhat();
  } finally {
    dangKhoiTao = false;
  }
}

ganSuKienGiaoDien();
khoiTao();

// Đưa hằng số/hàm chính ra global để kiểm tra tự động truy cập được như bản cũ.
try {
  Object.defineProperty(globalThis, "state", {
    configurable: true,
    enumerable: true,
    get: () => state,
    set: (value) => { state = value; },
  });
  Object.assign(globalThis, {
    PHIEN_BAN, REALMS, TU_VI_CAN, GIA_DOT_PHA, TEN_DE, NHIEM_VU,
    SAVE_KEY, SAVE_KEY_CU, SU_KIEN, MUC_TIEU,
    quaNgay, thuNhan, nangCapCongTrinh, dotPha, doiNhiemVu, chonSuKien,
    batDauMoi, capNhat, taiGame, luuGame, taoTrangThaiMoi, taoDeTu,
    maxDeTu, tuViCan, tiLeDotPha, chuanHoaTrangThai, kiemTraMucTieu,
    CAC_TAB, CONG_TRINH, htmlSonMon, htmlPopupCongTrinh,
    LINH_CAN, PHAM_CHAT_LINH_CAN, TINH_CACH, THIEN_PHU, DAN_DUOC, PHAP_KHI,
    PHAM_CHAT_PHAP_KHI, GIA_THU_NHAN, GIA_DOI_UNG_VIEN,
    damBaoUngVien, chonUngVien, doiUngVien, giaDan, luyenDan, dungDan,
    renPhapKhi, trangBiPhapKhi, phapKhiCua, hieuUngDeTu, hieuUngPhapKhi,
    tenPhapKhi, chucVi, moTaThuocTinh, htmlDeTu,
    SAN_NGHIEP, CAP_SAN_NGHIEP_TOI_DA, PHI_RUT_VON, LAI_TIN_TUC,
    damBaoKyNgo, damBaoTinTuc, laiSuatSanNghiep, tongVonSanNghiep,
    tranVonSanNghiep, giaNangCapSanNghiep,
    gopVonSanNghiep, rutVonSanNghiep, nangCapSanNghiep,
    htmlKyNgo, htmlSanNghiep, htmlSuKien,
  });
} catch (e) {
  // Môi trường không cho gắn global thì game trong trình duyệt vẫn chạy bình thường.
}
