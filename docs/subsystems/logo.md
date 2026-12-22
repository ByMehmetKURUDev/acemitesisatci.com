---
title: Logo ve simgeler
type: subsystem
created: 2026-12-22
updated: 2026-12-22
sources:
  - code: index.html
  - code: assets/logo.svg
  - code: assets/site3.css
  - code: favicon.svg
verified_at: 253c912
---

# Logo ve simgeler

Menüde reklam filminin sonundaki "Acemi Tesisatçı" logosu durur (`index.html:267`). Site
sahibi bunu önceki borudan N harfi logosuna tercih etti. Metinlerde ustanın adı
"Tesisatçı Nusret" olarak kalır.

| Parça | Dosya |
|---|---|
| Menü logosu, 102×52 | `assets/logo.svg`, ölçüsü `assets/site3.css:24` |
| Sekme simgesi | `favicon.svg`, `favicon.ico` (16, 32, 48) |
| Telefon simgeleri | `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` |

Logo ve simgelerin zemini düğmelerle aynı renktir: `#b9561b` (`assets/site3.css:29`), yazı
beyazdır. Bunu site sahibi istedi. Düğme rengi değişirse logo ve simgeler de değişmelidir.

Simgelerde yalnız beyaz A vardır, çünkü logonun tamamı 16 pikselde okunmaz.

> ⚠️ Logo ya da simge değişince adresindeki `?v=` de değişmelidir, yoksa ziyaretçi eskisini görür. Bkz. [[yayin]].

> ⚠️ `icon-192.png` ve `icon-512.png` maskelenebilir simgelerdir: A ortada, zemin köşelere kadar dolu kalmalı.

Ana sayfa filmi ayrı bir konudur: [[film]].
