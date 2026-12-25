// Vạn Cổ Thiên Tông 0.2.2 — Đợt 1 + tranh ấn được + chống cache trình duyệt.
// Game quản lý tông môn nhẹ: thu nhận đệ tử, giao nhiệm vụ theo ngày,
// đột phá cảnh giới, nâng công trình, xử lý sự kiện và khôi phục truyền thừa.

const PHIEN_BAN = "0.2.2";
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
const TAB_TONG_MON = "tong-mon";
const TAB_DE_TU = "de-tu";
const TAB_NHAT_KY = "nhat-ky";

let state = null;
let tabHienTai = TAB_TONG_MON;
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
  return kep(Math.round(55 + tuChat * 5 - canhGioi * 7 + tangKinh * 3), 15, 92);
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
        nhan: "Mua một viên (-40 linh thạch, +30 tu vi cho 1 đệ tử ngẫu nhiên)",
        ap: (s) => {
          const d = chonNgau(s.deTu);
          if (!d) return thatBai("Tông môn chưa có đệ tử để dùng đan dược.");
          if (s.linhThach < 40) return thatBai("Không đủ 40 linh thạch.");
          s.linhThach -= 40;
          d.tuVi += 30;
          return thanhCong(`${d.ten} dùng đan dược, tăng 30 tu vi.`);
        },
      },
      {
        nhan: "Đổi dược liệu (-20 lương thực, +15 tu vi cho 1 đệ tử ngẫu nhiên)",
        ap: (s) => {
          const d = chonNgau(s.deTu);
          if (!d) return thatBai("Tông môn chưa có đệ tử để dùng dược liệu.");
          if (s.luongThuc < 20) return thatBai("Không đủ 20 lương thực.");
          s.luongThuc -= 20;
          d.tuVi += 15;
          return thanhCong(`Tông môn đổi được dược liệu, ${d.ten} tăng 15 tu vi.`);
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
        nhan: "Bán linh dược (-30 lương thực, +55 linh thạch)",
        ap: (s) => {
          if (s.luongThuc < 30) {
            return thatBai("Không đủ 30 lương thực để bán linh dược.");
          }
          s.luongThuc -= 30;
          s.linhThach += 55;
          return thanhCong("Tông môn bán linh dược, tốn 30 lương thực, nhận 55 linh thạch.");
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
        nhan: "Cho ngộ đạo (+25 tu vi cho 1 đệ tử ngẫu nhiên)",
        ap: (s) => {
          const d = chonNgau(s.deTu);
          if (!d) return thatBai("Tông môn chưa có đệ tử.");
          d.tuVi += 25;
          return thanhCong(`${d.ten} ngộ đạo, tăng 25 tu vi.`);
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
];

// Danh vọng >= 100: sự kiện tốt (thương đoàn, ngộ đạo) xuất hiện nhiều hơn.
function chonSuKienNgauNhien(s) {
  const tot = s && s.danhVong >= 100;
  const trongSo = SU_KIEN.map((su) =>
    tot && (su.id === "thuong-doan" || su.id === "ngo-dao") ? 3 : 1
  );
  let conLai = ngauNhien(trongSo.reduce((a, b) => a + b, 0));
  for (let i = 0; i < SU_KIEN.length; i++) {
    if (conLai < trongSo[i]) return i;
    conLai -= trongSo[i];
  }
  return 0;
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
  };
}

function tenChuaDung(s) {
  const daDung = new Set((s && s.deTu ? s.deTu : []).map((d) => d.ten));
  const conLai = TEN_DE.filter((ten) => !daDung.has(ten));
  if (conLai.length) return chonNgau(conLai);
  let i = daDung.size + 1;
  while (daDung.has(`Đệ Tử ${i}`)) i++;
  return `Đệ Tử ${i}`;
}

// Tạo đệ tử mới (chưa đưa vào tông). Danh vọng cao thì ứng viên tư chất tốt hơn:
// >=25 tư chất tối thiểu 2, >=60 tư chất từ 3. Trung thành ban đầu 70-90.
function taoDeTu(s) {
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
    ten: tenChuaDung(trangThai),
    tuChat: tuChatMin + ngauNhien(6 - tuChatMin),
    canhGioi: 0,
    tuVi: 0,
    nhiemVu: "tuLuyen",
    thuongTich: 0,
    trungThanh: 70 + ngauNhien(21),
    sungSuc: false,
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

  return {
    phienBan: PHIEN_BAN,
    ten,
    ngay: soNguyen(raw.ngay, 1, 1, 1000000),
    linhThach: soNguyen(raw.linhThach, 200, 0, 1000000000),
    luongThuc: soNguyen(raw.luongThuc, 100, 0, 1000000000),
    danhVong: soNguyen(raw.danhVong, 0, 0, 1000000),
    tangKinh: soNguyen(raw.tangKinh, 0, 0, MAX_CONG_TRINH),
    duocVien: soNguyen(raw.duocVien, 0, 0, MAX_CONG_TRINH),
    deTu,
    nextId,
    nhatKy,
    suKienIdx,
    daThang: raw.daThang === true,
    ketThuc: raw.ketThuc === "thua" || raw.ketThuc === true ? "thua" : null,
    mucTieuDaNhan,
    baoCaoCuoi,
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
    ghiNhat(`Thu nhận đệ tử ${d.ten}, tư chất ${d.tuChat}/5, trung thành ${d.trungThanh}/100.`);
  }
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
        `(tốn ${gia} linh thạch, tỉ lệ ${tiLe}%, danh vọng +5).`
      );
    } else {
      const matTuVi = Math.round(can * 0.35);
      d.tuVi = Math.max(0, d.tuVi - matTuVi);
      d.thuongTich = 2;
      ghiNhat(
        `${d.ten} đột phá thất bại, mất ${matTuVi} tu vi, bị thương 2 ngày ` +
        `(tốn ${gia} linh thạch, tỉ lệ ${tiLe}%).`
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
  if (!state || state.ketThuc || state.suKienIdx === null) return;
  const su = SU_KIEN[state.suKienIdx];
  if (!su) {
    state.suKienIdx = null;
    capNhat();
    return;
  }
  const lua = su.lua[idx];
  if (!lua) return;

  const [thanh, msg] = lua.ap(state);
  if (!thanh) {
    hienThongBao(msg);
    return;
  }
  ghiNhat(`${su.tieu}: ${msg}`);
  state.suKienIdx = null;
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
      if (d.sungSuc) tang *= 1.5;
      if (doi) tang *= 0.5;
      d.tuVi += Math.max(1, Math.round(tang));
      d.sungSuc = false;
    } else if (d.nhiemVu === "saYeuThu") {
      let ruiRo = kep(22 - d.canhGioi * 3 - d.tuChat, 8, 30);
      if (d.sungSuc) ruiRo = Math.ceil(ruiRo / 2);
      if (doi) ruiRo += 5;
      const sungSuc = d.sungSuc;
      d.sungSuc = false;
      if (ngauNhien(100) < ruiRo) {
        d.thuongTich = d.canhGioi >= 2 ? 2 : 3;
        ghiNhat(`${d.ten} gặp yêu thú mạnh và bị thương ${d.thuongTich} ngày.`);
        dong.push(`🩹 ${d.ten} săn yêu thú bị thương ${d.thuongTich} ngày.`);
      } else {
        let thuong = 12 + d.canhGioi * 14 + ngauNhien(11);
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

  // Trung thành: ngày đủ ăn +2, ngày đói -10; nghỉ ngơi +5 thêm.
  for (const d of state.deTu) {
    let thayDoi = doi ? -10 : 2;
    if (d.nhiemVu === "nghi") thayDoi += 5;
    d.trungThanh = kep(d.trungThanh + thayDoi, 0, 100);
  }

  // Đói mà trung thành về 0 thì đệ tử rời tông.
  if (doi) {
    const roi = state.deTu.filter((d) => d.trungThanh <= 0);
    if (roi.length) {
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

  // Sự kiện mới (35% mỗi ngày, nếu chưa có sự kiện nào đang chờ).
  if (state.suKienIdx === null && ngauNhien(100) < 35) {
    state.suKienIdx = chonSuKienNgauNhien(state);
    ghiNhat(`Có một sự kiện mới ở tông môn: ${SU_KIEN[state.suKienIdx].tieu}.`);
    dong.push(`❗ Sự kiện mới: ${SU_KIEN[state.suKienIdx].tieu}.`);
  }

  // Mục tiêu hoàn thành trong ngày (thưởng một lần).
  dong.push(...kiemTraMucTieu(state));

  // Dòng đầu báo cáo: thu/chi linh thạch, lương thực và số đệ tử còn lại.
  dong.unshift(
    `Thu/chi: linh thạch ${dinhDangDelta(state.linhThach - linhThachDauNgay)}, ` +
    `lương thực ${dinhDangDelta(state.luongThuc - luongThucDauNgay)}, ` +
    `đệ tử còn ${state.deTu.length} người.`
  );
  state.baoCaoCuoi = { ngay: ngayVuaQua, dong };

  state.ngay++;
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
  tabHienTai = TAB_TONG_MON;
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
  if (tabHienTai === TAB_TONG_MON) man.innerHTML = htmlTongMon();
  else if (tabHienTai === TAB_DE_TU) man.innerHTML = htmlDeTu();
  else man.innerHTML = htmlNhatKy();

  if (document.querySelectorAll) {
    document.querySelectorAll(".tab").forEach((t) => {
      t.classList.toggle("dang-chon", t.dataset.tab === tabHienTai);
    });
  }
  const dau = $("dau-su-kien");
  if (dau) dau.classList.toggle("an", state.suKienIdx === null);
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
    [100, "sự kiện tốt (thương đoàn, ngộ đạo) xuất hiện nhiều hơn"],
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

function htmlTongMon() {
  const anh = anhGame("sonMon");
  const soDe = `${state.deTu.length}/${maxDeTu(state)}`;
  return `
    <section class="canh">
      ${anh ? `
      <div class="tranh-son-mon">
        <img class="anh-son-mon" src="${thoat(anh)}" alt="Sơn môn ${thoat(state.ten)}">
        <button type="button" class="vung-an vung-tang-kinh" data-action="nang-cap" data-loai="tangKinh" aria-label="Tàng Kinh Các, cấp ${state.tangKinh}/${MAX_CONG_TRINH}, chạm để nâng cấp">
          <span class="chip-tranh">📚 Tàng Kinh Các · Cấp ${state.tangKinh}/${MAX_CONG_TRINH}</span>
        </button>
        <button type="button" class="vung-an vung-dai-dien" data-action="thu-nhan" aria-label="Đại Điện, ${soDe} đệ tử, chạm để thu nhận đệ tử">
          <span class="chip-tranh">🏯 Đại Điện · ${soDe} đệ tử</span>
        </button>
        <button type="button" class="vung-an vung-duoc-vien" data-action="nang-cap" data-loai="duocVien" aria-label="Dược Viên, cấp ${state.duocVien}/${MAX_CONG_TRINH}, chạm để nâng cấp">
          <span class="chip-tranh">🌿 Dược Viên · Cấp ${state.duocVien}/${MAX_CONG_TRINH}</span>
        </button>
        <button type="button" class="vung-an vung-de-tu" data-action="mo-tab" data-tab="${TAB_DE_TU}" aria-label="Đình đệ tử, ${soDe} đệ tử, chạm để mở tab Đệ Tử">
          <span class="chip-tranh">👥 Đệ Tử · ${soDe}</span>
        </button>
      </div>
      <p class="goi-y-tranh">👆 Chạm vào công trình trong tranh để thao tác</p>` : ""}
      <div class="canh-chu">
        <div class="canh-ten">${thoat(state.ten)}</div>
        <div class="canh-phu">Ngày ${thoat(state.ngay)} · ${state.deTu.length}/${maxDeTu(state)} đệ tử · Danh vọng ${thoat(state.danhVong)} · Khôi phục truyền thừa Vạn Cổ</div>
      </div>
      <div class="luoi-toa-nha">
        <button class="toa-nha" data-action="thu-nhan">
          <span class="icon">🏯</span>
          <span class="ten">Đại Điện</span>
          <span class="phu">Thu nhận · ${GIA_THU_NHAN} linh thạch · ${state.deTu.length}/${maxDeTu(state)}</span>
        </button>
        <button class="toa-nha" data-action="nang-cap" data-loai="tangKinh">
          <span class="icon">📚</span>
          <span class="ten">Tàng Kinh Các</span>
          <span class="phu">${capPhu("tangKinh")}</span>
        </button>
        <button class="toa-nha" data-action="nang-cap" data-loai="duocVien">
          <span class="icon">🌿</span>
          <span class="ten">Dược Viên</span>
          <span class="phu">${capPhu("duocVien")}</span>
        </button>
      </div>
    </section>
    ${htmlBaoCao()}
    ${htmlMucTieu()}
    ${htmlSuKien()}`;
}

function htmlSuKien() {
  if (state.suKienIdx === null || !SU_KIEN[state.suKienIdx]) {
    return `<p class="mo">Chưa có sự kiện. Bấm Qua ngày để xem điều gì sẽ xảy ra.</p>`;
  }
  const su = SU_KIEN[state.suKienIdx];
  const anh = su.id === "dan-duoc" ? anhGame("suKienDanDuoc") : "";
  return `
    <div class="su-kien">
      ${anh ? `<img class="anh-su-kien" src="${thoat(anh)}" alt="Lão nhân bán đan dược trước sơn môn">` : ""}
      <h3>${thoat(su.tieu)}</h3>
      <p class="loi">${thoat(su.moTa)}</p>
      ${su.lua.map((l, i) => `
        <button class="lua-chon" data-action="chon-su-kien" data-idx="${i}">${thoat(l.nhan)}</button>`).join("")}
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
    return `
      <div class="the">
        <div class="dong-tren">
          <strong>${thoat(d.ten)}</strong>
          <span class="canh-gioi">${REALMS[d.canhGioi]}</span>
        </div>
        <div class="mo">Tư chất ${thoat(d.tuChat)}/5 · ${tinhTrang} · Trung thành ${thoat(d.trungThanh)}/100${sungSuc}</div>
        <div class="thanh"><div style="width:${phanTram}%"></div></div>
        <div class="mo">${dongTuVi}</div>
        <div class="hang">
          <select class="chon" data-id="${d.id}">${tuyChon}</select>
          <button class="nut" data-action="dot-pha" data-id="${d.id}">${nhanNut}</button>
        </div>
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
    if (hanhDong === "thu-nhan") thuNhan();
    else if (hanhDong === "nang-cap") nangCapCongTrinh(nut.dataset.loai);
    else if (hanhDong === "mo-tab") {
      tabHienTai = nut.dataset.tab === TAB_DE_TU ? TAB_DE_TU : TAB_TONG_MON;
      renderManHinh();
    }
    else if (hanhDong === "dot-pha") dotPha(Number(nut.dataset.id));
    else if (hanhDong === "chon-su-kien") chonSuKien(Number(nut.dataset.idx));
  });

  man.addEventListener("change", (e) => {
    if (e.target.matches && e.target.matches("select.chon")) {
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
  });
} catch (e) {
  // Môi trường không cho gắn global thì game trong trình duyệt vẫn chạy bình thường.
}
