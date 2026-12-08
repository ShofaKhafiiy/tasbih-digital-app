# Direktori Sub-Skill Proyek (`sub-skills/`)

Direktori ini menyimpan seluruh sub-skill khusus proyek (baik buatan internal maupun eksternal) yang aktivasinya diatur melalui [`../skill-caller.md`](../skill-caller.md).

---

## Tata Letak Direktori Standar per Sub-Skill

Setiap sub-skill wajib ditempatkan di dalam **direktorinya masing-masing dengan format huruf kecil dan tanda hubung (`kebab-case`)**:

```text
docs/sub-skills/
└── <nama-skill>/
    ├── SKILL.md          # Wajib: instruksi utama sub-skill
    ├── scripts/          # Opsional: skrip bantu eksekusi
    ├── resources/        # Opsional: aset atau template pendukung
    └── references/       # Opsional: dokumen referensi tambahan
```

> **Catatan Aktivasi:** Menempatkan direktori di sini tidak otomatis mengaktifkan sub-skill hingga didaftarkan dan diberi tanda `[x]` pada [`../skill-caller.md`](../skill-caller.md).
