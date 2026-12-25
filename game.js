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
const SAVE_KEY = "tong-mon-tu-tien-v1";
const MAX_DE_TU = 10;
const MAX_CONG_TRINH = 5;

// Sự kiện ngẫu nhiên: nhận state, sửa state, trả về nội dung nhật ký (hoặc null)
const SU_KIEN = [
  (s) => {
    const d = chonNgau(s.deTu);
    if (!d) return null;
    d.tuVi += 20;
    return `${d.ten} ngộ được một đoạn đạo ý, tăng 20 tu vi.`;
  },
  (s) => {
    s.linhThach = Math.max(0, s.linhThach - 30);
    const d = chonNgau(s.deTu);
    if (d) {
      d.thuongTich = Math.max(d.thuongTich, 2);
      return `Ma đạo tập kích, tông môn mất 30 linh thạch. ${d.ten} bị thương 2 ngày.`;
    }
    return "Ma đạo tập kích, tông môn mất 30 linh thạch để sửa chữa.";
  },
  (s) => {
    s.linhThach += 40;
    return "Thương nhân ghé thăm, tông môn bán vật liệu và nhận 40 linh thạch.";
  },
  (s) => {
    s.luongThuc = Math.max(0, s.luongThuc - 15);
    return "Chuột yêu phá kho lương, mất 15 lương thực.";
  },
];

let state = null;

const $ = (id) => document.getElementById(id);
const ngauNhien = (n) => Math.floor(Math.random() * n);
const chonNgau = (list) => (list.length ? list[ngauNhien(list.length)] : null);
const kep = (x, min, max) => Math.min(max, Math.max(min, x));

function thoat(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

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

  // Sự kiện ngẫu nhiên (30% mỗi ngày)
  if (ngauNhien(100) < 30) {
    const msg = chonNgau(SU_KIEN)(state);
    if (msg) ghiNhat(msg);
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
  $("thong-tin").innerHTML = [
    `Ngày ${state.ngay}`,
    `Linh thạch: ${state.linhThach}`,
    `Lương thực: ${state.luongThuc}`,
    `Danh vọng: ${state.danhVong}`,
    `Đệ tử: ${state.deTu.length}/${MAX_DE_TU}`,
  ].map((t) => `<span>${t}</span>`).join("");

  renderDeTu();
  renderCongTrinh();
  renderNhatKy();
}

function renderDeTu() {
  const box = $("danh-sach-de-tu");
  if (state.deTu.length === 0) {
    box.innerHTML = `<p class="mo">Chưa có đệ tử nào.</p>`;
    return;
  }

  box.innerHTML = state.deTu.map((d) => {
    const trangThai = d.thuongTich > 0 ? `Bị thương (còn ${d.thuongTich} ngày)` : "Khỏe mạnh";
    const tuyChon = Object.entries(NHIEM_VU)
      .map(([k, v]) => `<option value="${k}"${k === d.nhiemVu ? " selected" : ""}>${v}</option>`)
      .join("");
    return `
      <div class="de-tu">
        <div class="de-tu-dau">
          <strong>${thoat(d.ten)}</strong>
          <span>${REALMS[d.canhGioi]}</span>
        </div>
        <div>Tư chất: ${d.tuChat}/5 · ${trangThai}</div>
        <div class="thanh"><div style="width:${Math.min(100, d.tuVi)}%"></div></div>
        <div class="mo">Tu vi: ${d.tuVi}/100</div>
        <div class="hang">
          <select class="chon-nhiem-vu" data-id="${d.id}">${tuyChon}</select>
          <button data-action="dot-pha" data-id="${d.id}">Đột phá</button>
        </div>
      </div>`;
  }).join("");
}

function renderCongTrinh() {
  const danhSach = [
    { loai: "tangKinh", ten: "Tàng Kinh Các", moTa: "Mỗi cấp tăng 3 tu vi mỗi ngày và tỉ lệ đột phá." },
    { loai: "duocVien", ten: "Dược Viên", moTa: "Mỗi cấp sinh thêm 10 lương thực mỗi ngày." },
  ];

  $("cong-trinh").innerHTML = danhSach.map(({ loai, ten, moTa }) => {
    const cap = state[loai];
    const nut = cap >= MAX_CONG_TRINH
      ? `<em class="mo">Đã đạt cấp tối đa</em>`
      : `<button data-action="nang-cap" data-loai="${loai}">Nâng cấp (${100 * (cap + 1)} linh thạch)</button>`;
    return `
      <div class="cong-trinh">
        <strong>${ten}</strong> · Cấp ${cap}/${MAX_CONG_TRINH}
        <div class="mo">${moTa}</div>
        ${nut}
      </div>`;
  }).join("");
}

function renderNhatKy() {
  $("nhat-ky").innerHTML = state.nhatKy
    .slice(0, 30)
    .map((m) => `<p>${thoat(m)}</p>`)
    .join("");
}

// ---------- Sự kiện giao diện ----------

$("btn-thu-nhan").addEventListener("click", thuNhan);
$("btn-qua-ngay").addEventListener("click", quaNgay);
$("btn-moi").addEventListener("click", batDauMoi);
$("dong-thong-bao").addEventListener("click", () => $("thong-bao").classList.add("an"));

$("danh-sach-de-tu").addEventListener("click", (e) => {
  const nut = e.target.closest("button[data-action='dot-pha']");
  if (nut) dotPha(Number(nut.dataset.id));
});

$("danh-sach-de-tu").addEventListener("change", (e) => {
  if (e.target.matches("select.chon-nhiem-vu")) {
    doiNhiemVu(Number(e.target.dataset.id), e.target.value);
  }
});

$("cong-trinh").addEventListener("click", (e) => {
  const nut = e.target.closest("button[data-action='nang-cap']");
  if (nut) nangCapCongTrinh(nut.dataset.loai);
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
