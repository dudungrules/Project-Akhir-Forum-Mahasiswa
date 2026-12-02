/**
 * forthreads - Logika Interaksi Client-Side (Vanilla JavaScript)
 * Mengelola data dummy hardcoded, sinkronisasi tampilan antar halaman (localStorage),
 * pencarian real-time, filter kategori, sortir, validasi form, komentar bersarang,
 * serta simulasi aksi admin (Pin/Lepas Pin, Kunci/Buka, Edit, Hapus).
 */

(function () {
  "use strict";

  const STORAGE_KEY = "forthreads_state_v1";

  // Data Dummy Awal (Hardcoded)
  const DEFAULT_STATE = {
    currentUser: null, // null = Guest (untuk index.html awal), { username: "budi", prodi: "Teknik Informatika" }
    threads: [
      {
        id: 1,
        title: "Panduan Penyusunan Proposal Skripsi & Tugas Akhir Semester Genap",
        category: "Akademik",
        author: "budi",
        prodi: "Teknik Informatika",
        dateShort: "02 Dec 2026",
        dateTime: "02 Dec 2026 03:48",
        timestamp: 1796183280000,
        status: "pin", // 'aktif' | 'pin' | 'dikunci'
        content:
          "Halo teman-teman mahasiswa tingkat akhir!\n\nBerikut rangkuman alur pengajuan proposal skripsi untuk semester genap agar tidak tertinggal tenggat waktu jurusan: siapkan minimal 2 topik alternatif, konsultasikan dengan dosen pembimbing akademik, dan pastikan format sitasi sudah menggunakan gaya IEEE atau APA sesuai pedoman fakultas.\n\nKalau ada kendala terkait pengajuan surat izin penelitian atau template LaTeX/Word, silakan diskusikan di thread ini ya.",
        comments: [
          {
            id: 101,
            author: "sari",
            time: "02 Dec 2026 04:15",
            text: "Terima kasih panduannya, Bud! Untuk template Word terbaru apakah sudah ada di portal akademik atau masih pakai versi tahun lalu?",
            replies: [
              {
                id: 102,
                author: "budi",
                time: "02 Dec 2026 05:02",
                text: "Sudah diperbarui di portal akademik bagian Unduhan Mahasiswa, Sar. Pastikan pakai revisi November 2026 ya."
              }
            ]
          }
        ]
      },
      {
        id: 2,
        title: "Rekomendasi Laptop Mahasiswa IT Budget 8 Jutaan di 2026",
        category: "Teknologi",
        author: "sari",
        prodi: "Sistem Informasi",
        dateShort: "02 Dec 2026",
        dateTime: "02 Dec 2026 08:15",
        timestamp: 1796199300000,
        status: "aktif",
        content:
          "Permisi teman-teman, saya sedang mencari referensi laptop baru untuk kebutuhan ngoding web, Docker ringan, dan desain UI di Figma. Budget maksimal di kisaran Rp8.000.000.\n\nLebih baik pilih prosesor seri U dengan RAM 16GB bawaan atau cari yang masih bisa di-upgrade RAM-nya?",
        comments: [
          {
            id: 201,
            author: "andi",
            time: "02 Dec 2026 09:10",
            text: "Saran saya utamakan RAM minimal 16GB dan layar IPS yang nyaman dilihat lama. Untuk Docker dan IDE modern, RAM sangat terasa bedanya.",
            replies: [
              {
                id: 202,
                author: "sari",
                time: "02 Dec 2026 09:42",
                text: "Setuju, berarti saya cari yang minimal 16GB dual channel ya. Terima kasih sarannya!"
              }
            ]
          }
        ]
      },
      {
        id: 3,
        title: "Pendaftaran Panitia PKKMB Fakultas Teknik Gelombang 1",
        category: "Organisasi",
        author: "andi",
        prodi: "Teknik Elektro",
        dateShort: "01 Dec 2026",
        dateTime: "01 Dec 2026 14:20",
        timestamp: 1796134800000,
        status: "dikunci",
        content:
          "Pengumuman untuk seluruh mahasiswa aktif angkatan 2024 dan 2025: pendaftaran panitia PKKMB Fakultas Teknik Gelombang 1 resmi ditutup karena kuota pendaftar sudah terpenuhi.\n\nDaftar peserta yang lolos seleksi berkas akan diumumkan melalui papan pengumuman BEM dan grup angkatan masing-masing.",
        comments: [
          {
            id: 301,
            author: "rina",
            time: "01 Dec 2026 15:05",
            text: "Siap, ditunggu pengumuman tahap wawancaranya min!",
            replies: []
          }
        ]
      },
      {
        id: 4,
        title: "Tips Persiapan Wawancara Magang Kampus Merdeka di Startup",
        category: "Karier",
        author: "rina",
        prodi: "Manajemen",
        dateShort: "01 Dec 2026",
        dateTime: "01 Dec 2026 10:05",
        timestamp: 1796119500000,
        status: "aktif",
        content:
          "Minggu depan saya ada jadwal wawancara user untuk posisi Product & Business Operations Intern. Bagi teman-teman yang sudah pernah magang lewat program Kampus Merdeka atau mandiri, biasanya pertanyaan studi kasus apa saja yang sering muncul?",
        comments: []
      },
      {
        id: 5,
        title: "Rekomendasi Spot Kerja Kelompok & WiFi Stabil di Sekitar Kampus",
        category: "Umum",
        author: "budi",
        prodi: "Teknik Informatika",
        dateShort: "30 Nov 2026",
        dateTime: "30 Nov 2026 16:40",
        timestamp: 1796056800000,
        status: "aktif",
        content:
          "Selain perpustakaan pusat yang sering penuh menjelang UAS, ada rekomendasi kafe atau co-working space murah yang colokannya banyak dan WiFi-nya stabil untuk kerja kelompok sore sampai malam?",
        comments: []
      }
    ],
    reports: [
      {
        id: 1,
        reporter: "andi",
        target: "Komentar promosi link eksternal tidak relevan di thread Umum",
        status: "Baru"
      }
    ]
  };

  // =========================================================================
  // Utilitas Penyimpanan & Format
  // =========================================================================
  function cloneDefaultState() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const fresh = cloneDefaultState();
        localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
        return fresh;
      }
      return JSON.parse(raw);
    } catch (err) {
      return cloneDefaultState();
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Abaikan jika storage dibatasi
    }
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function countThreadComments(thread) {
    if (!thread.comments) return 0;
    let total = 0;
    thread.comments.forEach(function (c) {
      total += 1;
      if (Array.isArray(c.replies)) {
        total += c.replies.length;
      }
    });
    return total;
  }

  function countAllComments(threads) {
    return threads.reduce(function (sum, t) {
      return sum + countThreadComments(t);
    }, 0);
  }

  function formatCurrentDate() {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const now = new Date();
    const day = String(now.getDate()).padStart(2, "0");
    const month = months[now.getMonth()];
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, "0");
    const mins = String(now.getMinutes()).padStart(2, "0");
    return {
      dateShort: day + " " + month + " " + year,
      dateTime: day + " " + month + " " + year + " " + hours + ":" + mins,
      timestamp: now.getTime()
    };
  }

  function showAlert(containerId, message, type) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const alertType = type || "success";
    container.innerHTML =
      '<div class="alert alert-' + alertType + ' alert-dismissible fade show py-2 px-3 small" role="alert">' +
      escapeHTML(message) +
      '<button type="button" class="btn-close btn-sm" data-bs-dismiss="alert" aria-label="Tutup"></button>' +
      "</div>";
  }

  function renderStatusBadge(status) {
    if (status === "pin") {
      return '<span class="badge badge-pin">Pin</span>';
    }
    if (status === "dikunci") {
      return '<span class="badge badge-locked">Dikunci</span>';
    }
    return '<span class="badge badge-active-status">Aktif</span>';
  }

  function renderUserNavbarAuth(state, defaultLoggedInOnDetail) {
    const container = document.getElementById("nav-auth-area");
    if (!container) return;

    const activeUser = state.currentUser || (defaultLoggedInOnDetail ? { username: "budi", prodi: "Teknik Informatika" } : null);

    if (activeUser) {
      const initial = activeUser.username.charAt(0).toUpperCase();
      container.innerHTML =
        '<div class="dropdown">' +
        '  <button class="btn btn-outline-secondary btn-sm dropdown-toggle d-flex align-items-center gap-2" type="button" id="userMenuButton" data-bs-toggle="dropdown" aria-expanded="false">' +
        '    <span class="avatar-circle avatar-circle-sm" style="width: 24px; height: 24px; font-size: 0.72rem;">' + escapeHTML(initial) + "</span>" +
        "    <span>" + escapeHTML(activeUser.username) + "</span>" +
        "  </button>" +
        '  <ul class="dropdown-menu dropdown-menu-end" aria-labelledby="userMenuButton">' +
        '    <li><a class="dropdown-item" href="index.html">Beranda Forum</a></li>' +
        '    <li><a class="dropdown-item" href="admin.html">Panel Admin</a></li>' +
        '    <li><hr class="dropdown-divider"></li>' +
        '    <li><button type="button" class="dropdown-item text-danger" id="btn-logout-user">Keluar</button></li>' +
        "  </ul>" +
        "</div>";

      const logoutBtn = document.getElementById("btn-logout-user");
      if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
          state.currentUser = null;
          saveState(state);
          if (document.body.getAttribute("data-page") === "detail") {
            window.location.href = "index.html";
          } else {
            renderUserNavbarAuth(state, false);
            showAlert("home-alert-container", "Anda telah keluar dari akun.", "info");
          }
        });
      }
    } else {
      container.innerHTML =
        '<button type="button" class="btn btn-outline-secondary btn-sm px-3" data-bs-toggle="modal" data-bs-target="#registerModal">Daftar</button>' +
        '<button type="button" class="btn btn-golden btn-sm px-3" data-bs-toggle="modal" data-bs-target="#loginModal">Masuk</button>';
    }
  }

  // =========================================================================
  // HALAMAN 1: BERANDA (index.html)
  // =========================================================================
  function initHomePage() {
    const state = loadState();
    let selectedCategory = "Semua";
    let searchQuery = "";
    let sortBy = "terbaru";

    // Ambil query pencarian dari URL jika berasal dari navbar detail.html
    const urlParams = new URLSearchParams(window.location.search);
    const initialSearch = urlParams.get("q");
    const searchInput = document.getElementById("search-input");
    if (initialSearch && searchInput) {
      searchQuery = initialSearch.trim();
      searchInput.value = searchQuery;
    }

    renderUserNavbarAuth(state, false);

    const threadListEl = document.getElementById("thread-list");
    const categoryItems = document.querySelectorAll("#category-filter-list .list-group-item");
    const sortSelect = document.getElementById("sort-select");
    const navbarSearchForm = document.getElementById("navbar-search-form");

    function getExcerpt(text) {
      const clean = text.replace(/\s+/g, " ").trim();
      return clean.length > 165 ? clean.slice(0, 165) + "..." : clean;
    }

    function renderThreadList() {
      const currentState = loadState();
      let filtered = currentState.threads.filter(function (thread) {
        const matchCategory = selectedCategory === "Semua" || thread.category === selectedCategory;
        const q = searchQuery.toLowerCase();
        const matchSearch =
          !q ||
          thread.title.toLowerCase().includes(q) ||
          thread.content.toLowerCase().includes(q) ||
          thread.author.toLowerCase().includes(q);
        return matchCategory && matchSearch;
      });

      // Sortir: Thread yang di-pin selalu di atas, sisanya sesuai dropdown sortir
      filtered.sort(function (a, b) {
        const aPin = a.status === "pin" ? 1 : 0;
        const bPin = b.status === "pin" ? 1 : 0;
        if (aPin !== bPin) return bPin - aPin;

        if (sortBy === "terlama") {
          return a.timestamp - b.timestamp;
        }
        if (sortBy === "komentar") {
          const diff = countThreadComments(b) - countThreadComments(a);
          return diff !== 0 ? diff : b.timestamp - a.timestamp;
        }
        return b.timestamp - a.timestamp;
      });

      if (filtered.length === 0) {
        threadListEl.innerHTML =
          '<div class="detail-card p-4 text-center text-muted">' +
          '  <p class="mb-1 fw-semibold">Tidak ada thread yang ditemukan.</p>' +
          '  <p class="small mb-0">Coba ubah kata kunci pencarian atau pilih kategori lain.</p>' +
          "</div>";
        return;
      }

      threadListEl.innerHTML = filtered
        .map(function (thread) {
          const isPinned = thread.status === "pin";
          const isLocked = thread.status === "dikunci";
          const commentCount = countThreadComments(thread);

          let statusBadgeHTML = "";
          if (isPinned) {
            statusBadgeHTML = '<span class="badge badge-pin">Pin</span>';
          } else if (isLocked) {
            statusBadgeHTML = '<span class="badge badge-locked">Dikunci</span>';
          }

          return (
            '<article class="thread-card p-3 p-md-4 ' + (isPinned ? "thread-pinned" : "") + '">' +
            '  <div class="d-flex justify-content-between align-items-start gap-2 mb-2">' +
            '    <a href="detail.html?id=' + thread.id + '" class="thread-card-title">' +
                   escapeHTML(thread.title) +
            "    </a>" +
                 (statusBadgeHTML ? '<div class="flex-shrink-0">' + statusBadgeHTML + "</div>" : "") +
            "  </div>" +
            '  <p class="thread-excerpt mb-3">' + escapeHTML(getExcerpt(thread.content)) + "</p>" +
            '  <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 thread-meta">' +
            '    <div class="d-flex flex-wrap align-items-center gap-2">' +
            '      <span class="badge badge-category">' + escapeHTML(thread.category) + "</span>" +
            "      <span>Oleh <strong>" + escapeHTML(thread.author) + "</strong></span>" +
            "    </div>" +
            '    <div class="d-flex align-items-center gap-3">' +
            "      <span>" + commentCount + " komentar</span>" +
            "      <span>" + escapeHTML(thread.dateShort) + "</span>" +
            "    </div>" +
            "  </div>" +
            "</article>"
          );
        })
        .join("");
    }

    // Event: Filter Kategori
    categoryItems.forEach(function (item) {
      function selectCategoryHandler() {
        categoryItems.forEach(function (el) {
          el.classList.remove("active");
        });
        item.classList.add("active");
        selectedCategory = item.getAttribute("data-category") || "Semua";
        renderThreadList();
      }

      item.addEventListener("click", selectCategoryHandler);
      item.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectCategoryHandler();
        }
      });
    });

    // Event: Pencarian Real-time
    if (searchInput) {
      searchInput.addEventListener("keyup", function () {
        searchQuery = searchInput.value.trim();
        renderThreadList();
      });
      searchInput.addEventListener("search", function () {
        searchQuery = searchInput.value.trim();
        renderThreadList();
      });
    }

    if (navbarSearchForm) {
      navbarSearchForm.addEventListener("submit", function (e) {
        e.preventDefault();
        searchQuery = searchInput ? searchInput.value.trim() : "";
        renderThreadList();
      });
    }

    // Event: Sortir
    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        sortBy = sortSelect.value;
        renderThreadList();
      });
    }

    // Event: Form Buat Thread Baru (Modal)
    const createThreadForm = document.getElementById("create-thread-form");
    const createModalEl = document.getElementById("createThreadModal");
    if (createThreadForm && createModalEl) {
      createThreadForm.addEventListener("submit", function (e) {
        e.preventDefault();

        const titleInput = document.getElementById("thread-title-input");
        const categorySelect = document.getElementById("thread-category-select");
        const contentInput = document.getElementById("thread-content-input");

        const titleVal = titleInput.value.trim();
        const categoryVal = categorySelect.value;
        const contentVal = contentInput.value.trim();

        let isValid = true;

        if (titleVal.length < 5) {
          titleInput.classList.add("is-invalid");
          isValid = false;
        } else {
          titleInput.classList.remove("is-invalid");
          titleInput.classList.add("is-valid");
        }

        if (!categoryVal) {
          categorySelect.classList.add("is-invalid");
          isValid = false;
        } else {
          categorySelect.classList.remove("is-invalid");
          categorySelect.classList.add("is-valid");
        }

        if (contentVal.length < 10) {
          contentInput.classList.add("is-invalid");
          isValid = false;
        } else {
          contentInput.classList.remove("is-invalid");
          contentInput.classList.add("is-valid");
        }

        if (!isValid) return;

        const latestState = loadState();
        const authorObj = latestState.currentUser || { username: "budi", prodi: "Teknik Informatika" };
        const nowInfo = formatCurrentDate();
        const nextId =
          latestState.threads.reduce(function (maxId, t) {
            return Math.max(maxId, t.id);
          }, 0) + 1;

        latestState.threads.unshift({
          id: nextId,
          title: titleVal,
          category: categoryVal,
          author: authorObj.username,
          prodi: authorObj.prodi,
          dateShort: nowInfo.dateShort,
          dateTime: nowInfo.dateTime,
          timestamp: nowInfo.timestamp,
          status: "aktif",
          content: contentVal,
          comments: []
        });

        saveState(latestState);

        // Reset form dan tutup modal Bootstrap 5
        createThreadForm.reset();
        [titleInput, categorySelect, contentInput].forEach(function (el) {
          el.classList.remove("is-valid", "is-invalid");
        });

        const modalInstance = bootstrap.Modal.getInstance(createModalEl) || new bootstrap.Modal(createModalEl);
        modalInstance.hide();

        renderThreadList();
        showAlert("home-alert-container", "Thread baru berhasil dipublikasikan!", "success");
      });
    }

    // Event: Simulasi Login Modal
    const loginForm = document.getElementById("login-form");
    const loginModalEl = document.getElementById("loginModal");
    if (loginForm && loginModalEl) {
      loginForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const usernameInput = document.getElementById("login-username");
        const passwordInput = document.getElementById("login-password");

        if (usernameInput.value.trim().length < 2) {
          usernameInput.classList.add("is-invalid");
          return;
        }
        usernameInput.classList.remove("is-invalid");

        if (passwordInput.value.trim().length < 4) {
          passwordInput.classList.add("is-invalid");
          return;
        }
        passwordInput.classList.remove("is-invalid");

        const latestState = loadState();
        latestState.currentUser = {
          username: usernameInput.value.trim().toLowerCase(),
          prodi: "Teknik Informatika"
        };
        saveState(latestState);

        const modalInstance = bootstrap.Modal.getInstance(loginModalEl) || new bootstrap.Modal(loginModalEl);
        modalInstance.hide();

        renderUserNavbarAuth(latestState, false);
        showAlert("home-alert-container", "Selamat datang kembali, " + latestState.currentUser.username + "!", "success");
      });
    }

    // Event: Simulasi Daftar Modal
    const registerForm = document.getElementById("register-form");
    const registerModalEl = document.getElementById("registerModal");
    if (registerForm && registerModalEl) {
      registerForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const regUser = document.getElementById("reg-username");
        const regProdi = document.getElementById("reg-prodi");
        const regPass = document.getElementById("reg-password");

        let valid = true;
        if (regUser.value.trim().length < 3) {
          regUser.classList.add("is-invalid");
          valid = false;
        } else {
          regUser.classList.remove("is-invalid");
        }

        if (regProdi.value.trim().length < 2) {
          regProdi.classList.add("is-invalid");
          valid = false;
        } else {
          regProdi.classList.remove("is-invalid");
        }

        if (regPass.value.trim().length < 6) {
          regPass.classList.add("is-invalid");
          valid = false;
        } else {
          regPass.classList.remove("is-invalid");
        }

        if (!valid) return;

        const latestState = loadState();
        latestState.currentUser = {
          username: regUser.value.trim().toLowerCase(),
          prodi: regProdi.value.trim()
        };
        saveState(latestState);

        registerForm.reset();
        const modalInstance = bootstrap.Modal.getInstance(registerModalEl) || new bootstrap.Modal(registerModalEl);
        modalInstance.hide();

        renderUserNavbarAuth(latestState, false);
        showAlert("home-alert-container", "Pendaftaran berhasil! Anda masuk sebagai " + latestState.currentUser.username + ".", "success");
      });
    }

    renderThreadList();
  }

  // =========================================================================
  // HALAMAN 2: DETAIL THREAD & KOMENTAR (detail.html)
  // =========================================================================
  function initDetailPage() {
    const state = loadState();
    renderUserNavbarAuth(state, true);

    // Search di navbar detail mengarah ke index.html?q=...
    const detailSearchForm = document.getElementById("detail-search-form");
    const detailSearchInput = document.getElementById("detail-search-input");
    if (detailSearchForm && detailSearchInput) {
      detailSearchForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const q = detailSearchInput.value.trim();
        window.location.href = q ? "index.html?q=" + encodeURIComponent(q) : "index.html";
      });
    }

    const urlParams = new URLSearchParams(window.location.search);
    const paramId = Number(urlParams.get("id"));

    const detailCardEl = document.getElementById("thread-detail-card");
    const commentCountHeading = document.getElementById("comment-count-heading");
    const commentListEl = document.getElementById("comment-list");
    const lockedNoticeEl = document.getElementById("locked-thread-notice");
    const mainCommentFormCard = document.getElementById("main-comment-form-card");
    const commentForm = document.getElementById("comment-form");
    const commentTextarea = document.getElementById("comment-textarea");

    function getActiveThread(currentState) {
      if (paramId) {
        const found = currentState.threads.find(function (t) {
          return t.id === paramId;
        });
        if (found) return found;
      }
      return currentState.threads[0] || null;
    }

    function renderDetail() {
      const currentState = loadState();
      const thread = getActiveThread(currentState);

      if (!thread) {
        detailCardEl.innerHTML =
          '<div class="text-center py-4">' +
          '  <h1 class="h4">Thread tidak ditemukan</h1>' +
          '  <p class="text-muted">Thread mungkin sudah dihapus.</p>' +
          '  <a href="index.html" class="btn btn-forest btn-sm">Kembali ke Beranda</a>' +
          "</div>";
        document.getElementById("comments-section").classList.add("d-none");
        return;
      }

      document.title = thread.title + " — forthreads";

      const initial = thread.author.charAt(0).toUpperCase();
      let statusBadge = "";
      if (thread.status === "pin") {
        statusBadge = '<span class="badge badge-pin">Pin</span>';
      } else if (thread.status === "dikunci") {
        statusBadge = '<span class="badge badge-locked">Dikunci</span>';
      }

      const paragraphs = thread.content
        .split(/\n+/)
        .map(function (p) {
          return "<p class=\"mb-3\">" + escapeHTML(p) + "</p>";
        })
        .join("");

      detailCardEl.innerHTML =
        '<div class="d-flex flex-wrap align-items-center gap-2 mb-3">' +
        '  <span class="badge badge-category">' + escapeHTML(thread.category) + "</span>" +
           statusBadge +
        "</div>" +
        '<h1 class="h2 mb-3">' + escapeHTML(thread.title) + "</h1>" +
        '<div class="d-flex flex-wrap justify-content-between align-items-center gap-3 pb-3 mb-3 border-bottom">' +
        '  <div class="d-flex align-items-center gap-2">' +
        '    <span class="avatar-circle">' + escapeHTML(initial) + "</span>" +
        "    <div>" +
        '      <div class="fw-semibold small">' +
                 escapeHTML(thread.author) + " &middot; " + escapeHTML(thread.prodi || "Mahasiswa") +
        "      </div>" +
        '      <div class="text-muted" style="font-size: 0.8rem;">' + escapeHTML(thread.dateTime) + "</div>" +
        "    </div>" +
        "  </div>" +
        '  <div class="d-flex align-items-center gap-2">' +
        '    <button type="button" class="btn btn-outline-secondary btn-sm" id="btn-edit-detail-thread">Edit</button>' +
        '    <button type="button" class="btn btn-coral btn-sm" id="btn-delete-detail-thread">Hapus</button>' +
        "  </div>" +
        "</div>" +
        '<div class="thread-body-content" style="line-height: 1.7;">' +
          paragraphs +
        "</div>";

      // Event tombol Edit & Hapus di Detail Thread
      document.getElementById("btn-edit-detail-thread").addEventListener("click", function () {
        document.getElementById("edit-thread-title").value = thread.title;
        document.getElementById("edit-thread-category").value = thread.category;
        document.getElementById("edit-thread-content").value = thread.content;
        const editModal = new bootstrap.Modal(document.getElementById("editThreadModal"));
        editModal.show();
      });

      document.getElementById("btn-delete-detail-thread").addEventListener("click", function () {
        if (!confirm("Yakin ingin menghapus thread ini?")) return;
        const latestState = loadState();
        latestState.threads = latestState.threads.filter(function (t) {
          return t.id !== thread.id;
        });
        saveState(latestState);
        window.location.href = "index.html";
      });

      // Render Bagian Komentar
      const totalComments = countThreadComments(thread);
      commentCountHeading.textContent = totalComments + " Komentar";

      const isLocked = thread.status === "dikunci";
      if (isLocked) {
        lockedNoticeEl.classList.remove("d-none");
        mainCommentFormCard.classList.add("d-none");
      } else {
        lockedNoticeEl.classList.add("d-none");
        mainCommentFormCard.classList.remove("d-none");
      }

      if (!thread.comments || thread.comments.length === 0) {
        commentListEl.innerHTML =
          '<p class="text-muted small mb-0">Belum ada komentar. Jadilah yang pertama berdiskusi!</p>';
        return;
      }

      commentListEl.innerHTML = thread.comments
        .map(function (comment) {
          const cInitial = comment.author.charAt(0).toUpperCase();
          const repliesHTML = (comment.replies || [])
            .map(function (reply) {
              const rInitial = reply.author.charAt(0).toUpperCase();
              return (
                '<div class="comment-card p-3 mt-2">' +
                '  <div class="d-flex align-items-start gap-2">' +
                '    <span class="avatar-circle avatar-circle-sm">' + escapeHTML(rInitial) + "</span>" +
                '    <div class="flex-grow-1">' +
                '      <div class="d-flex flex-wrap align-items-center gap-2 mb-1">' +
                '        <strong class="small">' + escapeHTML(reply.author) + "</strong>" +
                '        <span class="text-muted" style="font-size: 0.78rem;">' + escapeHTML(reply.time) + "</span>" +
                "      </div>" +
                '      <p class="mb-1 small" style="line-height: 1.55;">' + escapeHTML(reply.text) + "</p>" +
                '      <button type="button" class="comment-action-btn report-btn" data-report-text="' + escapeHTML(reply.text) + '">Lapor</button>' +
                "    </div>" +
                "  </div>" +
                "</div>"
              );
            })
            .join("");

          return (
            '<div class="comment-wrapper" data-comment-id="' + comment.id + '">' +
            '  <div class="comment-card p-3">' +
            '    <div class="d-flex align-items-start gap-2">' +
            '      <span class="avatar-circle avatar-circle-sm">' + escapeHTML(cInitial) + "</span>" +
            '      <div class="flex-grow-1">' +
            '        <div class="d-flex flex-wrap align-items-center gap-2 mb-1">' +
            '          <strong class="small">' + escapeHTML(comment.author) + "</strong>" +
            '          <span class="text-muted" style="font-size: 0.78rem;">' + escapeHTML(comment.time) + "</span>" +
            "        </div>" +
            '        <p class="mb-2" style="font-size: 0.94rem; line-height: 1.55;">' + escapeHTML(comment.text) + "</p>" +
            '        <div class="d-flex align-items-center gap-3">' +
                       (!isLocked
                         ? '<button type="button" class="comment-action-btn reply-toggle-btn" data-comment-id="' + comment.id + '">Balas</button>'
                         : "") +
            '          <button type="button" class="comment-action-btn report-btn" data-report-text="' + escapeHTML(comment.text) + '">Lapor</button>' +
            "        </div>" +
            '        <form class="reply-inline-form mt-3 d-none" data-parent-id="' + comment.id + '" novalidate>' +
            '          <div class="mb-2">' +
            '            <textarea class="form-control form-control-sm" rows="2" placeholder="Tulis balasan untuk ' + escapeHTML(comment.author) + '..." required minlength="2"></textarea>' +
            '            <div class="invalid-feedback">Balasan minimal 2 karakter.</div>' +
            "          </div>" +
            '          <div class="d-flex justify-content-end gap-2">' +
            '            <button type="button" class="btn btn-outline-secondary btn-sm cancel-reply-btn">Batal</button>' +
            '            <button type="submit" class="btn btn-primary btn-sm">Kirim balasan</button>' +
            "          </div>" +
            "        </form>" +
            "      </div>" +
            "    </div>" +
            "  </div>" +
               (repliesHTML ? '<div class="comment-replies mt-2">' + repliesHTML + "</div>" : "") +
            "</div>"
          );
        })
        .join("");

      // Event: Toggle form balas komentar
      commentListEl.querySelectorAll(".reply-toggle-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const cid = btn.getAttribute("data-comment-id");
          const form = commentListEl.querySelector('.reply-inline-form[data-parent-id="' + cid + '"]');
          if (form) {
            form.classList.toggle("d-none");
            if (!form.classList.contains("d-none")) {
              form.querySelector("textarea").focus();
            }
          }
        });
      });

      commentListEl.querySelectorAll(".cancel-reply-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const form = btn.closest(".reply-inline-form");
          if (form) {
            form.classList.add("d-none");
            form.reset();
            form.querySelector("textarea").classList.remove("is-invalid");
          }
        });
      });

      // Event: Submit balasan komentar berjenjang
      commentListEl.querySelectorAll(".reply-inline-form").forEach(function (form) {
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          const textarea = form.querySelector("textarea");
          const val = textarea.value.trim();
          if (val.length < 2) {
            textarea.classList.add("is-invalid");
            return;
          }
          textarea.classList.remove("is-invalid");

          const parentId = Number(form.getAttribute("data-parent-id"));
          const latestState = loadState();
          const targetThread = getActiveThread(latestState);
          const targetComment = targetThread.comments.find(function (c) {
            return c.id === parentId;
          });

          if (targetComment) {
            const activeUser = latestState.currentUser || { username: "budi" };
            const nowInfo = formatCurrentDate();
            if (!Array.isArray(targetComment.replies)) {
              targetComment.replies = [];
            }
            targetComment.replies.push({
              id: Date.now(),
              author: activeUser.username,
              time: nowInfo.dateTime,
              text: val
            });
            saveState(latestState);
            renderDetail();
            showAlert("detail-alert-container", "Balasan komentar berhasil dikirim.", "success");
          }
        });
      });

      // Event: Lapor Komentar
      commentListEl.querySelectorAll(".report-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const snippet = btn.getAttribute("data-report-text") || "komentar";
          const latestState = loadState();
          const activeUser = latestState.currentUser || { username: "budi" };
          latestState.reports.unshift({
            id: Date.now(),
            reporter: activeUser.username,
            target: "Komentar: \"" + snippet.slice(0, 60) + (snippet.length > 60 ? "..." : "") + "\"",
            status: "Baru"
          });
          saveState(latestState);
          showAlert("detail-alert-container", "Komentar berhasil dilaporkan ke admin.", "warning");
        });
      });
    }

    // Event: Submit Komentar Utama
    if (commentForm && commentTextarea) {
      commentForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const textVal = commentTextarea.value.trim();
        if (textVal.length < 3) {
          commentTextarea.classList.add("is-invalid");
          return;
        }
        commentTextarea.classList.remove("is-invalid");

        const latestState = loadState();
        const targetThread = getActiveThread(latestState);
        if (!targetThread || targetThread.status === "dikunci") return;

        const activeUser = latestState.currentUser || { username: "budi" };
        const nowInfo = formatCurrentDate();
        targetThread.comments.push({
          id: Date.now(),
          author: activeUser.username,
          time: nowInfo.dateTime,
          text: textVal,
          replies: []
        });

        saveState(latestState);
        commentForm.reset();
        renderDetail();
        showAlert("detail-alert-container", "Komentar Anda telah ditambahkan.", "success");
      });
    }

    // Event: Edit Thread Modal Submit
    const editForm = document.getElementById("edit-thread-form");
    const editModalEl = document.getElementById("editThreadModal");
    if (editForm && editModalEl) {
      editForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const titleInput = document.getElementById("edit-thread-title");
        const categoryInput = document.getElementById("edit-thread-category");
        const contentInput = document.getElementById("edit-thread-content");

        let valid = true;
        if (titleInput.value.trim().length < 5) {
          titleInput.classList.add("is-invalid");
          valid = false;
        } else {
          titleInput.classList.remove("is-invalid");
        }

        if (contentInput.value.trim().length < 10) {
          contentInput.classList.add("is-invalid");
          valid = false;
        } else {
          contentInput.classList.remove("is-invalid");
        }

        if (!valid) return;

        const latestState = loadState();
        const targetThread = getActiveThread(latestState);
        if (targetThread) {
          targetThread.title = titleInput.value.trim();
          targetThread.category = categoryInput.value;
          targetThread.content = contentInput.value.trim();
          saveState(latestState);
        }

        const modalInstance = bootstrap.Modal.getInstance(editModalEl) || new bootstrap.Modal(editModalEl);
        modalInstance.hide();
        renderDetail();
        showAlert("detail-alert-container", "Perubahan thread berhasil disimpan.", "success");
      });
    }

    renderDetail();
  }

  // =========================================================================
  // HALAMAN 3: ADMIN PANEL (admin.html)
  // =========================================================================
  function initAdminPage() {
    const navButtons = document.querySelectorAll("#admin-sidebar-nav [data-admin-view]");
    const viewSections = document.querySelectorAll(".admin-view-section");

    function switchAdminView(viewName) {
      navButtons.forEach(function (btn) {
        btn.classList.toggle("active", btn.getAttribute("data-admin-view") === viewName);
      });
      viewSections.forEach(function (sec) {
        sec.classList.toggle("d-none", sec.id !== "view-" + viewName);
      });
    }

    navButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchAdminView(btn.getAttribute("data-admin-view"));
      });
    });

    const btnViewAll = document.getElementById("btn-view-all-threads");
    if (btnViewAll) {
      btnViewAll.addEventListener("click", function () {
        switchAdminView("threads");
      });
    }

    const btnResetDemo = document.getElementById("btn-reset-demo");
    if (btnResetDemo) {
      btnResetDemo.addEventListener("click", function () {
        if (!confirm("Kembalikan semua data thread dan komentar ke data demo awal?")) return;
        const fresh = cloneDefaultState();
        saveState(fresh);
        renderAdminAll();
        showAlert("admin-alert-container", "Data demo berhasil direset.", "info");
      });
    }

    const logoutLink = document.getElementById("admin-logout-link");
    if (logoutLink) {
      logoutLink.addEventListener("click", function () {
        const currentState = loadState();
        currentState.currentUser = null;
        saveState(currentState);
      });
    }

    function updateThreadStatus(threadId, newStatus) {
      const currentState = loadState();
      const target = currentState.threads.find(function (t) {
        return t.id === threadId;
      });
      if (!target) return;

      // Aturan: Status thread hanya satu ('aktif', 'pin', atau 'dikunci').
      // Mem-pin thread yang dikunci mengganti statusnya menjadi 'pin'.
      target.status = newStatus;
      saveState(currentState);
      renderAdminAll();

      const labelMap = {
        pin: "di-pin",
        aktif: "diaktifkan",
        dikunci: "dikunci"
      };
      showAlert("admin-alert-container", 'Thread "' + target.title + '" berhasil ' + labelMap[newStatus] + ".", "success");
    }

    function deleteThread(threadId) {
      const currentState = loadState();
      const target = currentState.threads.find(function (t) {
        return t.id === threadId;
      });
      if (!target) return;
      if (!confirm('Hapus thread "' + target.title + '"?')) return;

      currentState.threads = currentState.threads.filter(function (t) {
        return t.id !== threadId;
      });
      saveState(currentState);
      renderAdminAll();
      showAlert("admin-alert-container", "Thread berhasil dihapus.", "danger");
    }

    function openAdminEditModal(threadId) {
      const currentState = loadState();
      const target = currentState.threads.find(function (t) {
        return t.id === threadId;
      });
      if (!target) return;

      document.getElementById("admin-edit-thread-id").value = target.id;
      document.getElementById("admin-edit-title").value = target.title;
      document.getElementById("admin-edit-category").value = target.category;
      document.getElementById("admin-edit-content").value = target.content;

      const modal = new bootstrap.Modal(document.getElementById("adminEditThreadModal"));
      modal.show();
    }

    const adminEditForm = document.getElementById("admin-edit-thread-form");
    const adminEditModalEl = document.getElementById("adminEditThreadModal");
    if (adminEditForm && adminEditModalEl) {
      adminEditForm.addEventListener("submit", function (e) {
        e.preventDefault();
        const idVal = Number(document.getElementById("admin-edit-thread-id").value);
        const titleInput = document.getElementById("admin-edit-title");
        const catInput = document.getElementById("admin-edit-category");
        const contentInput = document.getElementById("admin-edit-content");

        let valid = true;
        if (titleInput.value.trim().length < 5) {
          titleInput.classList.add("is-invalid");
          valid = false;
        } else {
          titleInput.classList.remove("is-invalid");
        }

        if (contentInput.value.trim().length < 10) {
          contentInput.classList.add("is-invalid");
          valid = false;
        } else {
          contentInput.classList.remove("is-invalid");
        }

        if (!valid) return;

        const currentState = loadState();
        const target = currentState.threads.find(function (t) {
          return t.id === idVal;
        });
        if (target) {
          target.title = titleInput.value.trim();
          target.category = catInput.value;
          target.content = contentInput.value.trim();
          saveState(currentState);
        }

        const modalInstance = bootstrap.Modal.getInstance(adminEditModalEl) || new bootstrap.Modal(adminEditModalEl);
        modalInstance.hide();
        renderAdminAll();
        showAlert("admin-alert-container", "Data thread berhasil diperbarui.", "success");
      });
    }

    function renderAdminAll() {
      const currentState = loadState();
      const threads = currentState.threads;
      const reports = currentState.reports || [];
      const newReportsCount = reports.filter(function (r) {
        return r.status === "Baru";
      }).length;

      // 1. Update Kartu Statistik Dashboard
      document.getElementById("stat-total-threads").textContent = threads.length;
      document.getElementById("stat-total-comments").textContent = countAllComments(threads);
      document.getElementById("stat-total-users").textContent = 18;
      document.getElementById("stat-total-reports").textContent = newReportsCount;
      document.getElementById("sidebar-report-badge").textContent = newReportsCount;

      // 2. Tabel Ringkasan Dashboard
      const dashTbody = document.getElementById("dashboard-thread-tbody");
      if (threads.length === 0) {
        dashTbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-3">Belum ada thread.</td></tr>';
      } else {
        dashTbody.innerHTML = threads
          .slice(0, 5)
          .map(function (t) {
            return (
              "<tr>" +
              '  <td><a href="detail.html?id=' + t.id + '" class="admin-thread-link">' + escapeHTML(t.title) + "</a></td>" +
              '  <td><span class="badge badge-category">' + escapeHTML(t.category) + "</span></td>" +
              "  <td>" + renderStatusBadge(t.status) + "</td>" +
              '  <td class="text-end">' +
              '    <button type="button" class="btn btn-outline-dark btn-sm btn-dash-manage">Kelola</button>' +
              "  </td>" +
              "</tr>"
            );
          })
          .join("");

        dashTbody.querySelectorAll(".btn-dash-manage").forEach(function (btn) {
          btn.addEventListener("click", function () {
            switchAdminView("threads");
          });
        });
      }

      // 3. Tabel Kelola Thread Lengkap
      const manageTbody = document.getElementById("manage-thread-tbody");
      if (threads.length === 0) {
        manageTbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">Tidak ada thread tersedia.</td></tr>';
      } else {
        manageTbody.innerHTML = threads
          .map(function (t) {
            const pinBtn =
              t.status === "pin"
                ? '<button type="button" class="btn btn-outline-warning btn-sm text-dark" data-action="unpin" data-id="' + t.id + '">Lepas Pin</button>'
                : '<button type="button" class="btn btn-golden btn-sm" data-action="pin" data-id="' + t.id + '">Pin</button>';

            const lockBtn =
              t.status === "dikunci"
                ? '<button type="button" class="btn btn-outline-success btn-sm" data-action="unlock" data-id="' + t.id + '">Buka</button>'
                : '<button type="button" class="btn btn-outline-secondary btn-sm" data-action="lock" data-id="' + t.id + '">Kunci</button>';

            return (
              "<tr>" +
              '  <td><a href="detail.html?id=' + t.id + '" class="admin-thread-link">' + escapeHTML(t.title) + "</a></td>" +
              "  <td>" + escapeHTML(t.category) + "</td>" +
              "  <td>" + escapeHTML(t.author) + "</td>" +
              "  <td>" + renderStatusBadge(t.status) + "</td>" +
              '  <td class="text-end">' +
              '    <div class="d-inline-flex flex-wrap justify-content-end gap-1">' +
                     pinBtn +
                     lockBtn +
              '      <button type="button" class="btn btn-outline-primary btn-sm" data-action="edit" data-id="' + t.id + '">Edit</button>' +
              '      <button type="button" class="btn btn-coral btn-sm" data-action="delete" data-id="' + t.id + '">Hapus</button>' +
              "    </div>" +
              "  </td>" +
              "</tr>"
            );
          })
          .join("");

        manageTbody.querySelectorAll("button[data-action]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            const action = btn.getAttribute("data-action");
            const id = Number(btn.getAttribute("data-id"));

            if (action === "pin") updateThreadStatus(id, "pin");
            else if (action === "unpin") updateThreadStatus(id, "aktif");
            else if (action === "lock") updateThreadStatus(id, "dikunci");
            else if (action === "unlock") updateThreadStatus(id, "aktif");
            else if (action === "edit") openAdminEditModal(id);
            else if (action === "delete") deleteThread(id);
          });
        });
      }

      // 4. Tabel Komentar Admin
      const commentsTbody = document.getElementById("admin-comments-tbody");
      const flatComments = [];
      threads.forEach(function (t) {
        (t.comments || []).forEach(function (c) {
          flatComments.push({ threadId: t.id, threadTitle: t.title, author: c.author, text: c.text, time: c.time, commentId: c.id });
          (c.replies || []).forEach(function (r) {
            flatComments.push({ threadId: t.id, threadTitle: t.title, author: r.author, text: r.text, time: r.time, commentId: r.id });
          });
        });
      });

      if (flatComments.length === 0) {
        commentsTbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-3">Belum ada komentar.</td></tr>';
      } else {
        commentsTbody.innerHTML = flatComments
          .map(function (item) {
            return (
              "<tr>" +
              "  <td><strong>" + escapeHTML(item.author) + "</strong></td>" +
              "  <td>" + escapeHTML(item.text) + "</td>" +
              '  <td><a href="detail.html?id=' + item.threadId + '" class="admin-thread-link">' + escapeHTML(item.threadTitle) + "</a></td>" +
              '  <td class="text-muted small">' + escapeHTML(item.time) + "</td>" +
              '  <td class="text-end">' +
              '    <button type="button" class="btn btn-coral btn-sm btn-del-comment" data-thread-id="' + item.threadId + '" data-comment-id="' + item.commentId + '">Hapus</button>' +
              "  </td>" +
              "</tr>"
            );
          })
          .join("");

        commentsTbody.querySelectorAll(".btn-del-comment").forEach(function (btn) {
          btn.addEventListener("click", function () {
            const tid = Number(btn.getAttribute("data-thread-id"));
            const cid = Number(btn.getAttribute("data-comment-id"));
            const latest = loadState();
            const th = latest.threads.find(function (t) { return t.id === tid; });
            if (th) {
              th.comments = th.comments.filter(function (c) { return c.id !== cid; });
              th.comments.forEach(function (c) {
                if (Array.isArray(c.replies)) {
                  c.replies = c.replies.filter(function (r) { return r.id !== cid; });
                }
              });
              saveState(latest);
              renderAdminAll();
              showAlert("admin-alert-container", "Komentar berhasil dihapus.", "danger");
            }
          });
        });
      }

      // 5. Tabel Kategori Admin
      const categories = ["Akademik", "Karier", "Organisasi", "Teknologi", "Umum"];
      const catTbody = document.getElementById("admin-categories-tbody");
      catTbody.innerHTML = categories
        .map(function (cat) {
          const count = threads.filter(function (t) { return t.category === cat; }).length;
          return (
            "<tr>" +
            '  <td><span class="badge badge-category">' + escapeHTML(cat) + "</span></td>" +
            "  <td>" + count + " thread</td>" +
            "</tr>"
          );
        })
        .join("");

      // 6. Tabel Laporan Admin
      const repTbody = document.getElementById("admin-reports-tbody");
      if (reports.length === 0) {
        repTbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-3">Tidak ada laporan masuk.</td></tr>';
      } else {
        repTbody.innerHTML = reports
          .map(function (rep) {
            const isDone = rep.status === "Selesai";
            return (
              "<tr>" +
              "  <td>" + escapeHTML(rep.reporter) + "</td>" +
              "  <td>" + escapeHTML(rep.target) + "</td>" +
              '  <td><span class="badge ' + (isDone ? "badge-active-status" : "bg-danger") + '">' + escapeHTML(rep.status) + "</span></td>" +
              '  <td class="text-end">' +
              (!isDone
                ? '<button type="button" class="btn btn-outline-success btn-sm btn-resolve-report" data-report-id="' + rep.id + '">Tandai Selesai</button>'
                : '<span class="text-muted small">Ditinjau</span>') +
              "  </td>" +
              "</tr>"
            );
          })
          .join("");

        repTbody.querySelectorAll(".btn-resolve-report").forEach(function (btn) {
          btn.addEventListener("click", function () {
            const rid = Number(btn.getAttribute("data-report-id"));
            const latest = loadState();
            const targetRep = latest.reports.find(function (r) { return r.id === rid; });
            if (targetRep) {
              targetRep.status = "Selesai";
              saveState(latest);
              renderAdminAll();
              showAlert("admin-alert-container", "Laporan telah ditandai selesai.", "success");
            }
          });
        });
      }
    }

    // Cek parameter ?tab=threads
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("tab") === "threads") {
      switchAdminView("threads");
    }

    renderAdminAll();
  }

  // =========================================================================
  // Inisialisasi Sesuai Halaman Aktif
  // =========================================================================
  document.addEventListener("DOMContentLoaded", function () {
    const page = document.body.getAttribute("data-page");
    if (page === "home") {
      initHomePage();
    } else if (page === "detail") {
      initDetailPage();
    } else if (page === "admin") {
      initAdminPage();
    }
  });
})();
