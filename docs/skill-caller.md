# Registri Pemanggilan Sub-Skill (`skill-caller.md`) — Tasbih Digital App

Dokumen ini berfungsi sebagai registri kendali terpusat untuk seluruh sub-skill proyek yang tersimpan di [`./sub-skills/`](./sub-skills/README.md). AI agent wajib memeriksa registri ini pada awal setiap sesi sebelum menjalankan pekerjaan.

---

## Daftar Sub-Skill Terdaftar

| Status | Nama Skill | Mode | Lokasi File Skill | Kondisi Pemicu |
| :---: | :--- | :---: | :--- | :--- |
| [x] | mental-model-mentor | offer | [SKILL.md](./sub-skills/mental-model-mentor/SKILL.md) | Saat memulai atau mengeksekusi sprint/implementasi fitur baru secara terbimbing |

---

## Spesifikasi Kolom

| Kolom | Nilai yang Diizinkan | Deskripsi |
| :--- | :--- | :--- |
| **Status** | `[x]` atau `[ ]` | `[x]` = Aktif (wajib diproses oleh agen); `[ ]` = Nonaktif (diabaikan oleh agen). |
| **Nama Skill** | `kebab-case` | Harus sama persis dengan nama direktori di dalam `docs/sub-skills/`. |
| **Mode** | `auto` atau `offer` | `auto` = dimuat otomatis oleh agen saat kondisi pemicu terpenuhi; `offer` = agen wajib meminta konfirmasi pengguna sebelum mengaktifkan skill. |
| **Lokasi File Skill** | `./sub-skills/<nama-skill>/SKILL.md` | Tautan relatif menuju file instruksi utama sub-skill. |
| **Kondisi Pemicu** | Teks objektif ringkas | Menjelaskan kapan sub-skill berlaku (misalnya, *Selalu aktif pada setiap sesi pengodean*, *Saat memulai sprint baru*, atau *Sebelum commit*). |

---

## Prosedur Penambahan Sub-Skill Baru

1. Tempatkan direktori sub-skill (buatan sendiri maupun eksternal) di dalam [`./sub-skills/`](./sub-skills/README.md) yang berisi `SKILL.md` (`docs/sub-skills/<nama-skill>/SKILL.md`).
2. Tambahkan satu baris pada tabel **Daftar Sub-Skill Terdaftar** di atas, misalnya:
   `| [x] | nama-skill | offer | [SKILL.md](./sub-skills/nama-skill/SKILL.md) | Saat memulai implementasi fitur baru |`
3. Untuk menonaktifkan sub-skill sementara tanpa menghapus direktorinya, ubah kolom Status dari `[x]` menjadi `[ ]`.
