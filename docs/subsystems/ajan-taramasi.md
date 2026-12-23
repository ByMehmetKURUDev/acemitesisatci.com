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
verified_at: c060cee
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

## Tuzaklar

> ⚠️ Katalog silinirse denetim "uygulanamaz" olmaz, kalır. Site eksik dosyada ana sayfayı 200 ile döndürür ve Lighthouse bunu bozuk JSON sayar.

> ⚠️ İki katalog dosyası birebir aynı kalmalı. Farklı içerik uyarı üretir ve tek bir uyarı bile denetimi geçirmez.

> ⚠️ Katalogdaki `type` alanına `text/html`, `text/plain` ya da düz `text/markdown` yazma, uyarı verir.

> ⚠️ Telefon, hizmet ya da ilçe sayfası değişirse `SKILL.md` ve `llms.txt` birlikte güncellenir. Sitede yazmayan bilgi (fiyat, saat, garanti) eklenmez.

Yayın adımları: [[yayin]].
