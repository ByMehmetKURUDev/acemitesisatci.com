---
title: Kaydırmalı villa filmi
type: subsystem
created: 2026-12-22
updated: 2026-12-23
sources:
  - code: assets/film.js
  - code: assets/site3.js
  - code: assets/film
  - code: index.html
verified_at: 26c2574
---

# Kaydırmalı villa filmi

Ana sayfanın girişi beş duraklı bir film: dış cephe, banyodaki kaçak, bahçedeki gider,
kombi ve petek, mahallenin üstü. Görüntü Blender Cycles'ta önceden işlenmiş karelerdir.
Üstüne aynı kamerayla iki canlı three.js katmanı oturur: termal tarama, damla, robot ve
yağmur (`canvas.base`) ile röntgen merceği (`canvas.xray`). Mercek yalnız fareli
cihazlarda vardır.

## Akış

1. `assets/site3.js:55` ilk etkileşimde `film.js`'i yükler. O ana kadar poster görünür, açılış bu yüzden hızlıdır.
2. `assets/film.js:25` kareleri seyrekten sıka indirir. Ekran dikse `assets/film/m` (durak başına 16 kare), değilse `assets/film/d` (24 kare). `s0`-`s4` durakların yüksek çözünürlüklü hâlidir.
3. `assets/film.js:44` kaydırma konumuna en yakın inmiş kareyi seçer. 3D katmanlar da o karenin konumunu kullanır, böylece üst üste otururlar.
4. three.js kareler başladıktan sonra yüklenir. WebGL yoksa film yalnız karelerle çalışır.

## Tuzaklar

> ⚠️ Kamera yolu (`keys`, `CTRL`, `camAt`; `assets/film.js:74`) Blender betiği `scene2.py` içindekiyle birebir aynı olmalı. Biri değişirse bütün kareler yeniden işlenir (4 çekirdekte yaklaşık 1,5 saat), yoksa röntgen fotoğraftan kayar.

> ⚠️ `aim` (`assets/film.js:308`) görüş açısını karenin ekrana kırpılmasına göre daraltır. Fotoğrafın çizim ölçüsünü ya da yakınlaştırmasını değiştiren, burayı da değiştirmeli.

> ⚠️ `assets/film.js`, `site3.js` ve HTML dosyaları üretilmiş çıktıdır. Kaynak ve üretici (`build3.py`) bu depoda değil, proje dosyalarındaki `site-taslak/build3-gercek` klasöründedir. Burada elle yapılan değişiklik sonraki üretimde kaybolur.

> ⚠️ Mobilde bölüm yazıları alta sabittir ve yukarı doğru uzar; ses düğmesi ise üstte sabittir (`index.html:224`). Metin uzarsa ya da ekran kısalırsa yazı düğmeye çarpar. Düğme bu yüzden 820 px ve altında yalnız simgedir, kısa ekranlarda da ilk bölüm sıkışır (`index.html:262`). Giriş metnini ya da yazı boyutunu değiştiren, 320–430 px genişlikte ve 568–667 px yükseklikte de bakmalı.

> ⚠️ Üreticinin bütün çıktısı depoya kopyalanmaz: oradaki logo, simge, poster ve film kareleri yayındakilerle aynı değildir. Yalnız değişen satırlar taşınır ve aynı satırlar üreticinin kaynağına da yazılır.

Yayın adımları: [[yayin]].
