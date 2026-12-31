# Liejamos dangos ir vaikų žaidimų aikštelių įranga

Statinė, greita ir mobiliems įrenginiams pritaikyta svetainė (`dev` šaka).

## Failų struktūra

- `index.html` – pagrindinis puslapis (paslaugos, žaidimų įranga, paprasta skaičiuoklė, ugdymo įstaigoms, paketai, DUK, užklausos forma)
- `epdm-danga.html` – atskiras puslapis liejamoms EPDM / SBR dangoms ir HIC storių lentelei
- `zaidimu-iranga.html` – atskiras puslapis vaikų žaidimų aikštelių įrangai
- `ugdymo-istaigoms.html` – atskiras puslapis darželiams, mokykloms ir seniūnijoms
- `css/styles.css` – spalvų sistema ir stiliai pagal logotipą
- `js/main.js` – mobilus meniu, preliminari skaičiuoklė ir užklausos formos logika
- `assets/` – logotipas (`logo.png`, `logo.jpg`) ir svetainės nuotraukos

## Spalvų paletė (pagal logotipą)

- Miško žalia: `#176639`
- Bordo: `#5b1120`
- Grafitinė: `#393e42`
- Tamsus fonas / tekstas: `#23272a` / `#1c2124`

## Lokali peržiūra

```bash
python3 -m http.server 8080
```

Atidarykite naršyklėje `http://localhost:8080`.

## Kitas etapas

- Sukelti tikrus partnerių įkainius į `js/main.js` skaičiuoklę
- Prijungti domeno vardą ir el. pašto užklausų siuntimą (pvz., Formspree / Resend / serverio API)
- Perkelti patvirtintą versiją iš `dev` į `main` šaką
