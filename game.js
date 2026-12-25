const REALMS = ["Luyện Khí", "Trúc Cơ", "Kim Đan", "Nguyên Anh", "Hóa Thần"];
const TEN_DE = [
  "Lâm Tịnh", "Trần Phong", "Thẩm Vân", "Tô Nhan", "Hàn Lập", "Lý Thanh",
  "Đoàn Dạ", "Quân Mặc", "Mộ Dung", "Bạch Hạo", "Tạ Linh", "Doãn Trần",
];
const NHIEM_VU = {
  tuLuyen: "Tu luyện",
  saYeuThu: "Săn yêu thú",
  nghi: "Nghỉ ngơi",
};
const SAVE_KEY = "tong-mon-tu-tien-v2";
const MAX_DE_TU = 10;
const MAX_CONG_TRINH = 5;
const TAB_TONG_MON = "tong-mon";
const TAB_DE_TU = "de-tu";
const TAB_NHAT_KY = "nhat-ky";

let state = null;
let tabHienTai = TAB_TONG_MON;

const $ = (id) => document.getElementById(id);
const ngauNhien = (n) => Math.floor(Math.random() * n);
const chonNgau = (list) => (list.length ? list[ngauNhien(list.length)] : null);
const kep = (x, min, max) => Math.min(max, Math.max(min, x));
const thanhCong = (msg) => [true, msg];
const thatBai = (msg) => [false, msg];

function thoat(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

// ---------- Sự kiện: mỗi sự kiện có nhiều lựa chọn ----------
// Mỗi lựa chọn trả về [thành công?, nội dung]. Nếu thất bại, sự kiện vẫn chờ người chơi chọn lại.

const SU_KIEN = [
  {
    tieu: "Lão nhân bán đan dược",
    moTa: "Đan dược này luyện từ linh thảo trăm năm, chỉ người có duyên mới mua được.",
    lua: [
      {
        nhan: "Mua một viên (40 linh thạch)",
        ap: (s) => {
          if (s.linhThach < 40) return thatBai("Không đủ 40 linh thạch.");
          const d = chonNgau(s.deTu);
          if (!d) return thatBai("Tông môn chưa có đệ tử để dùng đan dược.");
          s.linhThach -= 40;
          d.tuVi += 30;
          return thanhCong(`${d.ten} dùng đan dược, tăng 30 tu vi.`);
        },
      },
      {
        nhan: "Đổi 20 lương thực lấy dược liệu",
        ap: (s) => {
          if (s.luongThuc < 20) return thatBai("Không đủ 20 lương thực.");
          s.luongThuc -= 20;
          const d = chonNgau(s.deTu);
          if (d) {
            d.tuVi += 15;
            return thanhCong(`Tông môn đổi được dược liệu, ${d.ten} tăng 15 tu vi.`);
          }
          return thanhCong("Tông môn đổi được dược liệu, nhưng chưa có đệ tử để dùng.");
        },
      },
      {
        nhan: "Từ chối",
        ap: () => thanhCong("Lão nhân lắc đầu rồi bỏ đi."),
      },
    ],
  },
  {
    tieu: "Ma đạo lén vào núi",
    moTa: "Có tiếng động lạ trên sơn đạo, hình như có kẻ đang dò xét tông môn.",
    lua: [
      {
        nhan: "Phái đệ tử trấn giữ",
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
        nhan: "Đóng núi gia cố (20 linh thạch)",
        ap: (s) => {
          if (s.linhThach < 20) return thatBai("Không đủ 20 linh thạch để gia cố.");
          s.linhThach -= 20;
          return thanhCong("Tông môn gia cố sơn môn, ma đạo không dám đến gần.");
        },
      },
      {
        nhan: "Bỏ mặc",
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
    tieu: "Thương đoàn ghé núi",
    moTa: "Một thương đoàn nghỉ chân trước cổng, muốn mua linh dược của tông môn.",
    lua: [
      {
        nhan: "Bán linh dược (+50 linh thạch)",
        ap: (s) => {
          s.linhThach += 50;
          return thanhCong("Tông môn bán linh dược, nhận 50 linh thạch.");
        },
      },
      {
        nhan: "Đổi 40 linh thạch lấy 30 lương thực",
        ap: (s) => {
          if (s.linhThach < 40) return thatBai("Không đủ 40 linh thạch để đổi.");
          s.linhThach -= 40;
          s.luongThuc += 30;
          return thanhCong("Tông môn đổi được 30 lương thực.");
        },
      },
      {
        nhan: "Từ chối",
        ap: () => thanhCong("Thương đoàn đi tiếp, không để lại gì."),
      },
    ],
  },
  {
    tieu: "Đệ tử ngộ đạo giữa đêm",
    moTa: "Trong đêm yên tĩnh, một đệ tử bỗng có cảm ngộ, cả tông môn đều thức giấc.",
    lua: [
      {
        nhan: "Cho ngộ đạo (+25 tu vi)",
        ap: (s) => {
          const d = chonNgau(s.deTu);
          if (!d) return thatBai("Tông môn chưa có đệ tử.");
          d.tuVi += 25;
          return thanhCong(`${d.ten} ngộ đạo, tăng 25 tu vi.`);
        },
      },
      {
        nhan: "Gọi về nghỉ ngơi",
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

// ---------- Trạng thái ----------

function taoTrangThaiMoi(ten) {
  return {
    ten,
    ngay: 1,
    linhThach: 200,
    luongThuc: 100,
    danhVong: 0,
    tangKinh: 0,
    duocVien: 0,
    deTu: [],
    nextId: 1,
    nhatKy: ["Tông môn được thành lập."],
    suKienIdx: null,
    daThang: false,
    ketThuc: null,
  };
}

function taoDeTu() {
  return {
    id: state.nextId++,
    ten: chonNgau(TEN_DE),
    tuChat: 1 + ngauNhien(5),
    canhGioi: 0,
    tuVi: 0,
    nhiemVu: "tuLuyen",
    thuongTich: 0,
  };
}

function timDeTu(id) {
  return state.deTu.find((d) => d.id === id);
}

function ghiNhat(msg) {
  state.nhatKy.unshift(`Ngày ${state.ngay}: ${msg}`);
  state.nhatKy = state.nhatKy.slice(0, 60);
}

function hienThongBao(msg) {
  $("thong-bao").querySelector("p").textContent = msg;
  $("thong-bao").classList.remove("an");
}

function luuGame() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) {
    // Trình duyệt không cho lưu thì bỏ qua, game vẫn chạy
  }
}

function taiGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function kiemTraKetThuc() {
  if (!state.daThang && state.deTu.some((d) => d.canhGioi === REALMS.length - 1)) {
    state.daThang = true;
    hienThongBao("Chúc mừng! Một đệ tử đã đắc Hóa Thần. Bạn có thể chơi tiếp hoặc bắt đầu tông môn mới.");
  }
  if (!state.ketThuc && state.deTu.length === 0 && state.linhThach < 50) {
    state.ketThuc = "thua";
    hienThongBao("Tông môn đã tan rã vì không còn đệ tử và linh thạch. Hãy bắt đầu lại.");
  }
}

// ---------- Hành động ----------

function thuNhan() {
  if (state.ketThuc) return;
  if (state.deTu.length >= MAX_DE_TU) {
    ghiNhat(`Tông môn đã đủ ${MAX_DE_TU} đệ tử.`);
  } else if (state.linhThach < 50) {
    ghiNhat("Không đủ 50 linh thạch để thu nhận đệ tử.");
  } else {
    state.linhThach -= 50;
    const d = taoDeTu();
    state.deTu.push(d);
    ghiNhat(`Thu nhận đệ tử ${d.ten}, tư chất ${d.tuChat}/5.`);
  }
  capNhat();
}

function nangCapCongTrinh(loai) {
  if (state.ketThuc) return;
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
  if (state.ketThuc) return;
  const d = timDeTu(id);
  if (!d) return;

  const gia = 30 * (d.canhGioi + 1);
  if (d.canhGioi >= REALMS.length - 1) {
    ghiNhat(`${d.ten} đã đạt cảnh giới cao nhất.`);
  } else if (d.thuongTich > 0) {
    ghiNhat(`${d.ten} đang bị thương, chưa thể đột phá.`);
  } else if (d.tuVi < 100) {
    ghiNhat(`${d.ten} cần đủ 100 tu vi để đột phá.`);
  } else if (state.linhThach < gia) {
    ghiNhat(`Không đủ ${gia} linh thạch để đột phá.`);
  } else {
    state.linhThach -= gia;
    const tiLe = kep(50 + d.tuChat * 6 - d.canhGioi * 8 + state.tangKinh * 3, 10, 90);
    if (ngauNhien(100) < tiLe) {
      d.canhGioi++;
      d.tuVi = 0;
      state.danhVong += 5;
      ghiNhat(`${d.ten} đột phá thành công lên ${REALMS[d.canhGioi]} (tỉ lệ ${tiLe}%).`);
    } else {
      d.tuVi = Math.max(0, d.tuVi - 40);
      d.thuongTich = 2;
      ghiNhat(`${d.ten} đột phá thất bại, bị thương 2 ngày (tỉ lệ ${tiLe}%).`);
    }
  }
  capNhat();
}

function doiNhiemVu(id, value) {
  if (state.ketThuc) return;
  const d = timDeTu(id);
  if (!d || !NHIEM_VU[value]) return;
  d.nhiemVu = value;
  capNhat();
}

function chonSuKien(idx) {
  if (state.ketThuc || state.suKienIdx === null) return;
  const su = SU_KIEN[state.suKienIdx];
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
  if (state.ketThuc) return;

  // Lương thực: sản xuất rồi tiêu thụ
  state.luongThuc += state.duocVien * 10;
  state.luongThuc -= state.deTu.length * 3;
  if (state.luongThuc < 0) {
    state.luongThuc = 0;
    state.danhVong = Math.max(0, state.danhVong - 3);
    ghiNhat("Lương thực cạn, đệ tử đói kém. Danh vọng giảm 3.");
  }

  // Hoạt động của từng đệ tử
  for (const d of state.deTu) {
    if (d.thuongTich > 0) {
      d.thuongTich--;
      if (d.thuongTich === 0) ghiNhat(`${d.ten} đã hồi phục.`);
    } else if (d.nhiemVu === "tuLuyen") {
      d.tuVi += 8 + d.tuChat * 2 + state.tangKinh * 3;
    } else if (d.nhiemVu === "saYeuThu") {
      if (ngauNhien(100) < 20) {
        d.thuongTich = 3;
        ghiNhat(`${d.ten} gặp yêu thú mạnh và bị thương 3 ngày.`);
      } else {
        const thuong = 25 + d.canhGioi * 20 + ngauNhien(16);
        state.linhThach += thuong;
        state.danhVong += 1;
        ghiNhat(`${d.ten} săn yêu thú thành công, nhận ${thuong} linh thạch.`);
      }
    }
  }

  // Sự kiện mới (35% mỗi ngày, nếu chưa có sự kiện nào đang chờ)
  if (state.suKienIdx === null && ngauNhien(100) < 35) {
    state.suKienIdx = ngauNhien(SU_KIEN.length);
    ghiNhat("Có một sự kiện mới ở tông môn.");
  }

  state.ngay++;
  capNhat();
}

function batDauMoi() {
  if (!window.confirm("Bắt đầu lại sẽ xóa tiến trình hiện tại. Tiếp tục?")) return;
  const ten = (window.prompt("Đặt tên cho tông môn:", "Thanh Vân Môn") || "").trim();
  if (!ten) return;
  state = taoTrangThaiMoi(ten.slice(0, 30));
  state.deTu.push(taoDeTu(), taoDeTu());
  capNhat();
}

// ---------- Hiển thị ----------

function capNhat() {
  kiemTraKetThuc();
  luuGame();
  renderAll();
}

function renderAll() {
  $("ten-tong-mon").textContent = state.ten;
  $("buoc-ngay").textContent = `Ngày ${state.ngay}`;
  $("quy-mo-fill").style.width = `${(state.deTu.length / MAX_DE_TU) * 100}%`;
  $("quy-mo-text").textContent = `${state.deTu.length}/${MAX_DE_TU}`;
  renderChiSo();
  renderManHinh();
}

function renderChiSo() {
  $("chi-so").innerHTML = [
    ["👥", `${state.deTu.length}/${MAX_DE_TU}`, "Đệ tử"],
    ["💎", state.linhThach, "Linh thạch"],
    ["🌾", state.luongThuc, "Lương thực"],
    ["⭐", state.danhVong, "Danh vọng"],
  ].map(([icon, so, nhan]) => `
    <div class="o-chi-so">
      <div class="so">${icon} ${so}</div>
      <div class="nhan">${nhan}</div>
    </div>`).join("");
}

function renderManHinh() {
  const man = $("man-hinh");
  if (tabHienTai === TAB_TONG_MON) man.innerHTML = htmlTongMon();
  else if (tabHienTai === TAB_DE_TU) man.innerHTML = htmlDeTu();
  else man.innerHTML = htmlNhatKy();

  document.querySelectorAll(".tab").forEach((t) => {
    t.classList.toggle("dang-chon", t.dataset.tab === tabHienTai);
  });
  $("dau-su-kien").classList.toggle("an", state.suKienIdx === null);
}

function capPhu(loai) {
  const cap = state[loai];
  return cap >= MAX_CONG_TRINH
    ? "Đã tối đa"
    : `Cấp ${cap}/${MAX_CONG_TRINH} · ${100 * (cap + 1)} linh thạch`;
}

function htmlTongMon() {
  return `
    <section class="canh">
      <div class="luoi-toa-nha">
        <button class="toa-nha" data-action="thu-nhan">
          <span class="icon">🏯</span>
          <span class="ten">Đại Điện</span>
          <span class="phu">Thu nhận · 50 linh thạch</span>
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
    ${htmlSuKien()}`;
}

function htmlSuKien() {
  if (state.suKienIdx === null) {
    return `<p class="mo">Chưa có sự kiện. Bấm Qua ngày để xem điều gì sẽ xảy ra.</p>`;
  }
  const su = SU_KIEN[state.suKienIdx];
  return `
    <div class="su-kien">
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
    const tuyChon = Object.entries(NHIEM_VU)
      .map(([k, v]) => `<option value="${k}"${k === d.nhiemVu ? " selected" : ""}>${v}</option>`)
      .join("");
    return `
      <div class="the">
        <div class="dong-tren">
          <strong>${thoat(d.ten)}</strong>
          <span class="canh-gioi">${REALMS[d.canhGioi]}</span>
        </div>
        <div class="mo">Tư chất ${d.tuChat}/5 · ${tinhTrang}</div>
        <div class="thanh"><div style="width:${Math.min(100, d.tuVi)}%"></div></div>
        <div class="mo">Tu vi ${d.tuVi}/100</div>
        <div class="hang">
          <select class="chon" data-id="${d.id}">${tuyChon}</select>
          <button class="nut" data-action="dot-pha" data-id="${d.id}">Đột phá</button>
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

$("btn-qua-ngay").addEventListener("click", quaNgay);
$("btn-moi").addEventListener("click", batDauMoi);
$("dong-thong-bao").addEventListener("click", () => $("thong-bao").classList.add("an"));

document.querySelector(".tab-bar").addEventListener("click", (e) => {
  const tab = e.target.closest(".tab");
  if (!tab) return;
  tabHienTai = tab.dataset.tab;
  renderManHinh();
});

$("man-hinh").addEventListener("click", (e) => {
  const nut = e.target.closest("[data-action]");
  if (!nut) return;
  const hanhDong = nut.dataset.action;
  if (hanhDong === "thu-nhan") thuNhan();
  else if (hanhDong === "nang-cap") nangCapCongTrinh(nut.dataset.loai);
  else if (hanhDong === "dot-pha") dotPha(Number(nut.dataset.id));
  else if (hanhDong === "chon-su-kien") chonSuKien(Number(nut.dataset.idx));
});

$("man-hinh").addEventListener("change", (e) => {
  if (e.target.matches("select.chon")) {
    doiNhiemVu(Number(e.target.dataset.id), e.target.value);
  }
});

// ---------- Khởi tạo ----------

function khoiTao() {
  const luu = taiGame();
  if (luu) {
    state = luu;
  } else {
    state = taoTrangThaiMoi("Thanh Vân Môn");
    state.deTu.push(taoDeTu(), taoDeTu());
  }
  capNhat();
}

khoiTao();
