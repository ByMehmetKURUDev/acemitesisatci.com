# acemitesisatci.com -- documentation

Tesisatçı Nusret sitesinin teknik notları: statik HTML, Cloudflare Pages, kaydırmalı villa filmi.

This directory is a wiki maintained by an LLM: linked markdown pages, nothing outside the
repository. The rules are in [`CLAUDE.md`](CLAUDE.md).

## Start here

1. [[yayin]]: yayınlamadan önce mutlaka oku
2. [[film]]: ana sayfa filmine dokunmadan önce oku

---

## concepts

Henüz sayfa yok.

## architecture

Henüz sayfa yok.

## subsystems

- [[film]]: kaydırmalı villa filmi, kareler ve canlı röntgen
- [[logo]]: menü logosu, sekme ve telefon simgeleri
- [[ajan-taramasi]]: PageSpeed 100, ajan kataloğu ve 4/4 denetimi

## decisions

Henüz sayfa yok.

## reference

Henüz sayfa yok.

## operations

- [[yayin]]: yayın, geri dönüş, önbellek tuzakları

## history

Henüz sayfa yok.

---

## Using this wiki

```
/docs-sync     right after a deploy or release -- reads only what changed since verified_at
/docs-lint     integrity check (orphans, broken links, broken sources, stale, unverified)
/docs-query    ask the docs. If it is not there, the answer says so
/docs-status   commits not yet reflected, stale pages, recent work
```

Every page carries `verified_at`, the commit it was checked against. Change code, run
`/docs-sync`.
