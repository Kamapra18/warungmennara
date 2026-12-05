<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, always on: `antislop`: `.opencode/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.opencode/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.opencode/skills/antislop-copywriting/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.opencode/skills/antislop-layoutmobile/SKILL.md`
Before starting, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->


## Prioritas aturan
- Identitas visual (bingkai ganda, garis titik, stempel, palet, font) mengikuti design.md. Jika filter antislop bertentangan dengan design.md, design.md yang menang. Antislop dipakai sebagai filter kualitas untuk hal yang tidak diatur design.md.
- Urutan kerja dan cakupan mengikuti panduan.md. Satu langkah dalam satu waktu, lalu berhenti dan lapor.
- Pakai skill antislop yang sesuai area kerja saja (misalnya core dan ui untuk komponen, layoutmobile untuk responsif). Lewati copywriting kecuali sedang menulis teks.

## Aturan Git
Berlaku untuk semua langkah dan menggantikan format commit di prompt atau panduan.md.
- Format commit: subject satu baris "<type>(<feature>): <description>", lalu body "Files: <daftar file>".
- type: feat, fix, style, refactor, chore, docs. feature: satu kata huruf kecil sesuai area (testimonials, faq, menu, hero, navbar, footer, contact, admin, supabase, design-tokens, ui).
- description: bahasa Inggris, huruf kecil, kata kerja bentuk dasar, tanpa titik di akhir, maksimal sekitar 72 karakter.
- Files: nama file yang dibuat, diubah, atau dihapus, dipisah koma, boleh diberi tanda (baru) atau (dihapus). Ambil dari git diff --cached --name-only, jangan menebak.
- Cara commit: git add file satu per satu (DILARANG git add . atau git add -A). Lalu: git commit -m "<subject>" -m "Files: <daftar>".
- Perubahan yang tidak terkait dengan langkah berjalan (misalnya AGENTS.md, .gitignore, next.config.ts) jangan ikut dikomit. Laporkan saja.
- Satu langkah, satu commit. Perbaikan terpisah, commit terpisah.
- DILARANG git push, git push --force, mengubah remote, membuat tag, git commit --amend, rebase, atau reset pada commit yang sudah ada. Commit hanya di lokal.