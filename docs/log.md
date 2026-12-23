# Work log

Append-only. Newest entries at the bottom.

---

## [2026-12-22] setup | docs/ wiki scaffolded

- Categories: concepts - architecture - subsystems - decisions - reference - operations - history
- Baseline commit: `273981e`
- Created: `docs/{CLAUDE,index,log}.md`, `raw/`, 4 `.claude/commands/docs-*`,
  and `.claude/scripts/docs-lint.py`

- Büyüyen kipte başladı. İlk sayfalar: [[film]], [[yayin]]. Notların sitede açılmaması için `_redirects` eklendi.

## [2026-12-22] update | Reklam filmindeki logo

- Yeni sayfa: [[logo]]. Menü logosu ve simgeler değişti (`1c21592`).

## [2026-12-22] update | Logo düğme renginde

- [[logo]]: zemin `#b9561b`, yazı beyaz; simgeler aynı (`253c912`).

## [2026-12-22] update | Logo iki renk ve başlıkla hizalı

- [[logo]]: "ACEMİ" `#b9561b`, "TESİSATÇI" beyaz, zemin yok; sol kenar başlıkla aynı hizada.

## [2026-12-23] update | Mobilde ses düğmesi çakışması

- [[film]]: düğme mobilde yalnız simge, kısa ekranlarda giriş yazısı sıkışır (`26c2574`); iki yeni tuzak.

## [2026-12-23] update | Ajan taraması 4/4

- Yeni sayfa: [[ajan-taramasi]]. Ajan kataloğu ve beceri dosyası eklendi; HTML ve film değişmedi.

## [2026-12-23] update | Kritik istek zinciri

- [[ajan-taramasi]]: Türkçe harfler küçük yazı tipi dosyalarına ayrıldı, manifest sayfaya gömüldü; zincirde yalnız HTML kaldı.

## [2026-12-23] update | Sayaç geç yükleniyor, ilçe ekleri

- [[ajan-taramasi]]: Cloudflare sayacı kritik zincirden çıkarıldı (panel ayarı gerekir). Kartal, Pendik ve Kadıköy sayfalarında Türkçe ekler düzeltildi.
