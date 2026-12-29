# Privet! — Alman venäjä 🇫🇮 → 🇷🇺

Lämmin, moderni ja mobiiliystävällinen (PWA) venäjän opiskelusovellus suomeksi Almalle (A0 → A1, suunniteltu jatkamaan 1000 päivän Duolingo-pohjasta oikeisiin ravintoloihin, matkoille, butiikkeihin, perheeseen ja vapaa-aikaan).

## Ominaisuudet
- **Koti:** Henkilökohtainen tervehdys, päivän sana ääntämisellä, päivän tavoite (5 min), putki (streak), hallussa olevat sanat ja suosikkipakka.
- **Oppitunnit (6 teemaa, 36 harjoitusta):** Seurustelu, ravintolat & kahvilat, shoppailu & butiikit, matkustaminen & hotellielämä, perhe & vapaa-aika sekä Suomi–Venäjä-lainasanat.
- **Sanakortit (72 korttia + SRS):** 3D-käännettävät kortit, sukujen värikoodit (maskuliini / feminiini / neutri), *akanje*-huomiot, ääntäminen (1.0x & 0.7x), suosikit sekä **Lisää oma sana** -lomake.
- **Keskustelut (4 mini-chattia):** Ravintola, butiikki, boutique-hotelli ja viestittely ystävän kanssa suomenkielisillä vinkeillä.
- **Kyrilliset aakkoset:** Kaikki 33 kirjainta neljässä ryhmässä, 8 kysymyksen lukutesti ja sisäänrakennettu venäläinen ЙЦУКЕН-näppäimistö.
- **Kielioppinurkka:** Suvut, *akanje*, *ты vs. Вы*, preesens, 6 vs. 15 sijamuotoa ja Suomi–Venäjä-lainasanat.
- **PWA & Tumma tila:** Lisättävissä suoraan iOS/Android-kotivalikkoon (`manifest.json`, `sw.js`, PNG-ikonit) + vaalea/tumma tila.
- **Firebase Auth (Google) + Cloud Firestore + Vierastila:** Toimii heti paikallisella tallennuksella (`localStorage`) ja synkronoi automaattisesti pilveen, kun `.env`-muuttujat lisätään.

## Paikallinen käynnistys
```bash
npm install
npm run dev
```

## Julkaisu Google Cloud Runiin (Suomi / `europe-north1`)
1. Varmista, että GCP-projektissa on aktiivinen laskutustili (Cloud Runin ilmainen kiintiö kattaa pienen henkilökohtaisen käytön).
2. Aja:
```bash
./deploy-cloudrun.sh <OMA_GCP_PROJECT_ID> europe-north1
```

## Valinnainen Google-kirjautuminen & Firestore-synkronointi
1. Luo Firebase-sovellus samassa GCP-projektissa ja ota käyttöön **Authentication → Google** sekä **Cloud Firestore**.
2. Julkaise tietoturvasäännöt tiedostosta `firestore.rules`.
3. Kopioi `.env.example` → `.env` ja täytä `VITE_FIREBASE_*`-arvot ennen `npm run build` / Cloud Run -julkaisua.
