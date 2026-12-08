# Javni uvid

Javna arhiva zahteva za pristup informacijama od javnog značaja, odgovora institucija u Srbiji i dokumenata koje su dostavile. Građa se može pretraživati i preuzimati bez registracije.

[Otvori javniuvid.rs](https://javniuvid.rs/) · [Izdanje na GitHub Pages](https://roditeljiimajupravo-hash.github.io/javni-uvid/)

U početnoj zbirci je 47 dokumenata u 25 predmeta iz 23 institucije. Imenik obuhvata 11.104 zapisa. Uz svaki predmet naveden je izvor. Urednički izvodi posebno su označeni.

- [Dokumenti po predmetima](public/dokumenti/)
- [ZIP paketi pojedinačnih predmeta](public/paketi/)
- [Podaci o predmetima, dokumentima i izvorima](data/predmeti.json)

## Pokretanje

Za razvoj je potreban Node.js 22.13 ili noviji. Za pripremu paketa potreban je Python 3.9 ili noviji.

```sh
npm run install:ci
python3 scripts/pripremi-pakete.py
npm run dev
```

Za statičko izdanje pokrenite `npm run build:pages`. Sajt se generiše u direktorijumu `out/`. Osnovna putanja je `/javni-uvid`. Promenljiva `NEXT_PUBLIC_BASE_PATH` omogućava objavu pod drugim nazivom ili u korenu domena.

Paket sa svim dokumentima sadrži i CSV spisak sa izvorima i kontrolnim zbirovima. Skripta pre pakovanja proverava SHA-256 svakog dokumenta.

## Izdanje za SuperHosting

`npm run build:superhosting` priprema direktorijum `out/` za objavu u korenu domena i uključuje CSV preuzimanje iz pregledača ili direktnim HTTP zahtevom. Grana `superhosting` sadrži pripremljeni sajt u `site/` i pravila za objavu iz `hosting/cpanel.yml` u datoteci `.cpanel.yml`. cPanel preuzima tu granu iz javnog repozitorijuma. Za naredne verzije osvežite granu i u cPanelu izaberite ažuriranje iz udaljenog repozitorijuma, pa objavu poslednjeg commita.
