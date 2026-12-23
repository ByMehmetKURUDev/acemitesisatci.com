---
title: Yayın, geri dönüş ve önbellek
type: operation
created: 2026-12-22
updated: 2026-12-22
sources:
  - code: _headers
  - code: _redirects
  - code: index.html
verified_at: c060cee
---

# Yayın, geri dönüş ve önbellek

`main` dalına giden her push Cloudflare Pages'te otomatik yayınlanır. Derleme adımı yok,
deponun kökü olduğu gibi sunulur.

| İş | Nasıl |
|---|---|
| Yayın | onaylanan commit'i `main`'e push et, GitHub'daki "Cloudflare Pages" kontrolünün bitmesini bekle |
| Kontrol | canlı siteyi tarayıcıda beş durağa kadar kaydır, ana sayfa ve iki ilçe sayfasını aç |
| Geri dönüş | `4e41a3e` (önceki 3D villa) içeriğini yeni commit olarak `main`'e al |

## Tuzaklar

> ⚠️ `main`'e push canlı yayındır. Site sahibinin açık onayı olmadan yapılmaz.

> ⚠️ `_headers`, `/assets/*` için bir yıllık değişmez önbellek verir. Dosya içeriği değişince HTML'deki `?v=` etiketi de değişmeli.

> ⚠️ Yayın yayılırken bir Cloudflare noktası eski dosyayı yeni `?v=` adresiyle önbelleğe alabilir. 2026-12-22'de oldu: eski `film.js` geldi ve film sessizce başlamadı. Çözüm: dosyalar yayındayken üreticideki `ETIKET` değerini artır, yalnız HTML'i yeniden yayınla.

> ⚠️ Yayın bitmeden yeni varlık adreslerini açma. Eksik dosyada site 404 yerine ana sayfayı 200 ile döndürür ve bu yanıt önbelleğe girebilir.

> ⚠️ Dal push'u da önizleme derlemesi başlatır. 2026-12-22'de takılan bir önizleme, `main` yayınını yaklaşık 20 dakika bekletti.

> ⚠️ Depo herkese açık ve kökü yayınlanıyor. `_redirects`, not dosyalarını sitede ana sayfaya yönlendirir; notlar yine de GitHub'da görünür. Şifre, anahtar ya da özel bilgi yazma.

Filmin yapısı: [[film]].
