---
title: Ajan tabanlı tarama ve PageSpeed
type: subsystem
created: 2026-12-23
updated: 2026-12-23
sources:
  - code: .well-known/ai-catalog.json
  - code: .well-known/ard.json
  - code: .well-known/agent-skills/anadolu-yakasi-su-tesisatcisi/SKILL.md
  - code: _headers
  - code: llms.txt
  - code: index.html
  - code: assets/site3.js
verified_at: a2c5408
---

# Ajan tabanlı tarama ve PageSpeed

Lighthouse'un "Agentic Browsing" bölümü yalnız siteye uygulanabilen denetimleri sayar. Bu sitede
dört tane var: erişilebilirlik ağacı, düzen kayması, `llms.txt` ve ajan kataloğu (ARD). Üç WebMCP
denetimi bu sitede sayıma girmez.

| Dosya | Görevi |
|---|---|
| `.well-known/ai-catalog.json`, `.well-known/ard.json` | aynı katalog, iki standart adreste |
| `.well-known/agent-skills/.../SKILL.md` | kataloğun gösterdiği içerik: hizmetler, ilçeler, iletişim |
| `_headers` | bu dosyaların içerik türü |

Lighthouse 13.9.1 ile yerelde ana sayfa ve altı ilçe sayfası, mobil ve masaüstünde: bütün
kategoriler 100, ajan taraması 4/4 (2026-12-23).

## Kritik istek zinciri

Sayfa HTML dışında hiçbir dosyayı zincirleme beklemez, bu yüzden "maksimum kritik yol gecikmesi"
yalnız HTML'in süresidir. Bunu iki şey sağlar: ilk ekranın altı yazı tipi `<head>` içinde önceden
yüklenir, manifest de ayrı dosya yerine sayfaya gömülüdür (`data:` adresi).

`*-tr-*.woff2` dosyaları yalnız ğ, Ğ, İ, ş, Ş, ₺ taşır (toplam 9 KB) ve büyük `latin-ext` dosyalarından
`pyftsubset --layout-features='*'` ile kesilmiştir. Büyük dosyalar yalnız başka bir harf geçerse iner.

Ziyaretçi sayacını (Cloudflare Web Analytics) `assets/site3.js` ilk etkileşimde ya da 10 saniye sonra
yükler. Cloudflare panelinde kip "Enable with JS Snippet installation" olmalıdır. "Enable" kipinde
Cloudflare aynı betiği HTML'e kendi ekler ve zincir uzar; kod bunu görürse ikinci kez yüklemez.

## Tuzaklar

> ⚠️ Yerelde temiz çıkan zincir canlıda uzunsa önce canlı HTML'e bak: Cloudflare depoda olmayan betik ekleyebilir. `no-transform` ile engelleme, Cloudflare o zaman sıkıştırmayı da bırakır.

> ⚠️ Yeni bir yazı tipi ya da ağırlık dosyası eklenirse `<head>` içine `preload` satırı da eklenir. Eklenmezse dosya geç keşfedilir ve zincir geri gelir.

> ⚠️ `site.webmanifest` değişirse 7 sayfadaki gömülü kopya da yenilenir. Gömülü kopyada bütün adresler tam yazılır, göreli yol `data:` içinde çalışmaz.

> ⚠️ Katalog silinirse denetim "uygulanamaz" olmaz, kalır. Site eksik dosyada ana sayfayı 200 ile döndürür ve Lighthouse bunu bozuk JSON sayar.

> ⚠️ İki katalog dosyası birebir aynı kalmalı. Farklı içerik uyarı üretir ve tek bir uyarı bile denetimi geçirmez.

> ⚠️ Katalogdaki `type` alanına `text/html`, `text/plain` ya da düz `text/markdown` yazma, uyarı verir.

> ⚠️ Telefon, hizmet ya da ilçe sayfası değişirse `SKILL.md` ve `llms.txt` birlikte güncellenir. Sitede yazmayan bilgi (fiyat, saat, garanti) eklenmez.

Yayın adımları: [[yayin]].
