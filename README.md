# Zhenya's CookBook

Henkilökohtainen reseptikirja Android-puhelimeen. Asennettava PWA, joka toimii
kokonaan ilman verkkoa.

Ei backendiä, ei kirjautumista, ei tilejä. Kaikki reseptit ja kuvat ovat vain
siinä puhelimessa, jolla ne on kirjoitettu — selaimen IndexedDB:ssä. Siksi
**varmuuskopio kannattaa ottaa silloin tällöin**: asetussivulla on _Vie
varmuuskopio_, joka tallentaa kaiken yhteen JSON-tiedostoon kuvineen.

Kielet: suomi, englanti, venäjä. Valinta säilyy käynnistysten yli.

## Paikallinen kehitys

```bash
npm install
```

```bash
npm run dev
```

Sovellus aukeaa osoitteessa <http://localhost:5173/zhenyas-cookbook/>. Alipolku
kuuluu asiaan — se on sama `base`, jolla sivusto julkaistaan GitHub Pagesiin.

Kameran testaaminen puhelimella samassa lähiverkossa vaatii `--host`-lipun.
Huomaa, että `capture="environment"` ja `crypto.randomUUID()` vaativat suojatun
yhteyden, eli lähiverkossa http-osoite riittää vain osittain — varsinainen
testaus kannattaa tehdä julkaistulla https-sivustolla.

Kuvakkeet piirretään pikseligrafiikkana ja rasteroidaan skriptillä. PNG:t ovat
mukana repossa, joten tätä ei tarvitse ajaa kuin jos kuvake muuttuu:

```bash
npm run icons
```

## Julkaisu GitHub Pagesiin

Kertaluontoiset valmistelut, jos repoa ei vielä ole:

```bash
git init && git add -A && git commit -m "Zhenya's CookBook" && git branch -M main
```

Liitä repo GitHubiin ja työnnä `main` sinne. Repon nimen pitää olla
`zhenyas-cookbook`, koska `vite.config.js`:n `base` on `/zhenyas-cookbook/`. Jos
otat toisen nimen, muuta `base` samaksi.

Sitten joka julkaisukerralla:

```bash
npm run deploy
```

Komento rakentaa `dist`-kansion ja työntää sen `gh-pages`-haaraan. Ota
GitHubissa **Settings → Pages** ja valitse lähteeksi haara `gh-pages`. Sivusto
on osoitteessa `https://<käyttäjätunnus>.github.io/zhenyas-cookbook/`.

### Jos `gh-pages`-haara pitää joskus luoda uudelleen

Luo se **tyhjänä** ennen ensimmäistä julkaisua:

```bash
git push origin $(git commit-tree $(git hash-object -t tree /dev/null) -m "gh-pages")":refs/heads/gh-pages"
```

Syy: jos haaraa ei ole, `gh-pages` haarauttaa sen `main`ista ja siivoaa vanhat
tiedostot pois globilla, joka **ei osu pistetiedostoihin**. Silloin haaralle jää
`.gitignore`, `.claude/` ja `public/.nojekyll`. Tyhjästä haarasta aloitettaessa
julkaistuun puuhun tulee tasan `dist`in sisältö.

Reititys käyttää `HashRouter`ia, joten osoitteissa on `#`
(`.../#/r/<id>`). Se on tarkoituksellista: GitHub Pages ei osaa ohjata
alipolkuja `index.html`:ään, joten tavallisella reitittimellä sivun päivitys
antaisi 404:n.

## Asentaminen puhelimen kotinäyttöön

1. Avaa julkaistu osoite **Chromella** Android-puhelimessa.
2. Chrome tarjoaa alareunassa **Asenna sovellus** -palkkia. Jos se ei näy, avaa
   oikean yläkulman **⋮**-valikko ja valitse **Asenna sovellus** (joissakin
   versioissa **Lisää aloitusnäyttöön**).
3. Vahvista. Kuvake ilmestyy kotinäyttöön ja sovellus avautuu omassa
   ikkunassaan ilman selaimen osoiteriviä.

Ensimmäisen avauksen jälkeen service worker on tallentanut koko sovelluksen
laitteelle, ja reseptit aukeavat myös lentokonetilassa. Uusi versio latautuu
taustalla ja otetaan käyttöön itsestään seuraavalla avauksella.

## Rakenne

```
src/
  db.js                 IndexedDB: getAll, getById, save, remove, exportAll, importAll
  lib/image.js          kuvan skaalaus ja JPEG-pakkaus selaimessa
  lib/blob.js           Blob <-> base64, vain varmuuskopioita varten
  lib/useObjectUrl.js   object-URL:n luonti ja vapautus
  i18n/                 kolme sanakirjaa ja useLanguage-hook
  components/           lomakkeen palaset, dialogi, kuvakkeet
  pages/                etusivu, lista, resepti, lomake, asetukset
public/
  fonts/                Nunito ja Pixelify Sans paikallisina (SIL OFL 1.1)
  icons/                sovelluskuvakkeet
scripts/
  generate-icons.js     piirtää kuvakkeen ja rasteroi PNG:ksi
  fetch-fonts.mjs       hakee fonttitiedostot Google Fontsista uudelleen
```

Fontit on tallennettu repoon, jotta sovellus ei tarvitse kolmannen osapuolen
pyyntöä eikä menetä typografiaansa offline-tilassa.
