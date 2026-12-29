import { GrammarSection } from '../types/learning';

export const GRAMMAR_SECTIONS: GrammarSection[] = [
  {
    id: 'gr-gender',
    titleFi: 'Suvut: Maskuliini, Feminiini & Neutri',
    badgeFi: 'Perusta',
    summaryFi:
      'Toisin kuin suomessa (pelkkä "hän"), venäjässä jokaisella substantiivilla on suku. Hyvä uutinen: sanan viimeinen kirjain kertoo sen lähes aina!',
    bridgeFi:
      'Suomi–Venäjä-silta: Ajattele sukua vain sanan "värikoodina", joka näkyy pikkusanoissa kuten "minun" (мой / моя́ / моё) ja "tämä" (э́тот / э́та / э́то).',
    keyPoints: [
      {
        heading: 'Maskuliini (sininen) — päättyy konsonanttiin tai -й',
        bodyFi: 'Esimerkiksi ravintola, hotelli, matkalaukku ja butiikki. Pikkusanat: мой (minun), э́тот (tämä).',
        examples: [
          { ru: 'рестора́н', phonetic: 'restarán', fi: 'ravintola', gender: 'm' },
          { ru: 'бути́к', phonetic: 'butík', fi: 'butiikki', gender: 'm' },
          { ru: 'оте́ль', phonetic: 'atél', fi: 'hotelli (-ь voi olla m tai f)', gender: 'm' },
        ],
      },
      {
        heading: 'Feminiini (roosa) — päättyy -а tai -я',
        bodyFi: 'Esimerkiksi laukku, perhe, ystävätär ja loma-kävely. Pikkusanat: моя́ (minun), э́та (tämä).',
        examples: [
          { ru: 'су́мка', phonetic: 'súmka', fi: 'laukku', gender: 'f' },
          { ru: 'семья́', phonetic: 'semjá', fi: 'perhe', gender: 'f' },
          { ru: 'подру́га', phonetic: 'padrúga', fi: 'ystävätär', gender: 'f' },
        ],
      },
      {
        heading: 'Neutri (kulta) — päättyy -о, -е tai -ё',
        bodyFi: 'Esimerkiksi viini, meri, mekko ja ikkuna. Pikkusanat: моё (minun), э́то (tämä).',
        examples: [
          { ru: 'вино́', phonetic: 'vinó', fi: 'viini', gender: 'n' },
          { ru: 'мо́ре', phonetic: 'móre', fi: 'meri', gender: 'n' },
          { ru: 'пла́тье', phonetic: 'plátje', fi: 'mekko', gender: 'n' },
        ],
      },
    ],
    table: {
      headers: ['Suku', 'Tyypillinen pääte', 'Minun', 'Tämä'],
      rows: [
        ['Maskuliini', 'konsonantti / -й', 'мой', 'э́тот'],
        ['Feminiini', '-а / -я', 'моя́', 'э́та'],
        ['Neutri', '-о / -е', 'моё', 'э́то'],
        ['Monikko', '-ы / -и / -а', 'мои́', 'э́ти'],
      ],
    },
  },
  {
    id: 'gr-akanje',
    titleFi: 'Akanje & painomerkki — ääntämisen salaisuus',
    badgeFi: 'Ääntäminen',
    summaryFi:
      'Suomalaiset lausuvat jokaisen kirjaimen kirjaimellisesti, mutta venäjässä painoton "о" pehmenee kevyeksi "а":ksi. Tämän yhden säännön oppiminen muuttaa ääntämisesi hetkessä aidommaksi!',
    bridgeFi:
      'Suomi–Venäjä-silta: Siksi tässä sovelluksessa on AINA painomerkki (esim. молоко́) ja päälle kytkettävä suomalainen ääntämisohje (malakó)!',
    keyPoints: [
      {
        heading: 'Sääntö yhdessä lauseessa',
        bodyFi: 'Kun sanassa on о-kirjain ILMAN painomerkkiä, lausu se rentona a-äänteenä. Vain painollinen о́ pysyy selkeänä o:na!',
        examples: [
          { ru: 'молоко́', phonetic: 'malakó', fi: 'maito (kaksi ekaa o:ta → a)' },
          { ru: 'хорошо́', phonetic: 'harašó', fi: 'hyvin (kaksi ekaa o:ta → a)' },
          { ru: 'спаси́бо', phonetic: 'spasíba', fi: 'kiitos (lopun o → a)' },
          { ru: 'оте́ль', phonetic: 'atél', fi: 'hotelli (alun o → a)' },
        ],
      },
      {
        heading: 'Pieni bonus: Ё on aina painollinen',
        bodyFi: 'Kun näet kaksi pistettä ё:n päällä (счёт, самолёт, всё), tiedät heti ilman arvaamista missä sanan paino on.',
        examples: [
          { ru: 'самолёт', phonetic: 'samaljót', fi: 'lentokone' },
          { ru: 'счёт', phonetic: 'štšot', fi: 'lasku' },
        ],
      },
    ],
  },
  {
    id: 'gr-ty-vy',
    titleFi: 'Sinuttelu vs. Teitittely (ты / Вы)',
    badgeFi: 'Kohteliaisuus',
    summaryFi:
      'Venäjässä ero lämpimän sinuttelun (ты) ja tyylikkään teitittelyn (Вы) välillä on arkipäivää — ja oikean muodon valinta tekee aina upean vaikutuksen.',
    bridgeFi:
      'Suomi–Venäjä-silta: Suomessa teitittely tuntuu jo vanhanaikaiselta, mutta venäjässä Вы on moderni ja lämmin kohteliaisuuden merkki ravintoloissa, hotelleissa ja uusiin aikuisiin tutustuessa.',
    keyPoints: [
      {
        heading: 'Milloin käytät ты (sinä)?',
        bodyFi: 'Perheen, poikaystävän, ystävien, ikätovereiden ja lasten kanssa. Tervehdys: Приве́т!',
        examples: [
          { ru: 'Приве́т! Как ты?', phonetic: 'Privét! Kak ty?', fi: 'Moi! Miten sulla menee?' },
          { ru: 'Дава́й пойдём на ко́фе!', phonetic: 'Daváj pajdjóm na kófe!', fi: 'Mennään kahville!' },
        ],
      },
      {
        heading: 'Milloin käytät Вы (Te)?',
        bodyFi: 'Ravintolassa, butiikissa, hotellissa, taksissa ja uusien aikuisten kanssa. Tervehdys: Здра́вствуйте! tai До́брый день!',
        examples: [
          { ru: 'Извини́те, мо́жно меню́?', phonetic: 'Izviníte, móžna minjú?', fi: 'Anteeksi, saisinko ruokalistan?' },
          { ru: 'У вас есть мой разме́р?', phonetic: 'U vas jest moj razmér?', fi: 'Onko teillä minun kokoani?' },
        ],
      },
    ],
  },
  {
    id: 'gr-present',
    titleFi: 'Preesens eli nykyhetki — helpot perusverbit',
    badgeFi: 'Verbit',
    summaryFi:
      'Aivan kuten suomessa ("minä rakastan, sinä rakastat"), venäjässä verbin pääte kertoo kuka tekee. Olla-verbiä ei tarvita preesensissä lainkaan!',
    bridgeFi:
      'Suomi–Venäjä-silta: "Я А́льма" = "Minä [olen] Alma". Yksi sana vähemmän opeteltavaa kuin englannissa!',
    keyPoints: [
      {
        heading: 'Neljä Alman suosikkiverbiä arjessa',
        bodyFi: 'Näillä neljällä verbillä kerrot lähes kaiken omista tykkäämisistä, suunnitelmista ja toiveista:',
        examples: [
          { ru: 'я люблю́ / ты лю́бишь', phonetic: 'ja ljubljú / ty ljúbiš', fi: 'minä rakastan/tykkään / sinä tykkäät' },
          { ru: 'я хочу́ / ты хо́чешь', phonetic: 'ja hatšú / ty hótšeš', fi: 'minä haluan / sinä haluat' },
          { ru: 'я обожа́ю', phonetic: 'ja abažáju', fi: 'minä jumaloin / rakastan' },
          { ru: 'я отдыха́ю', phonetic: 'ja addyháju', fi: 'minä rentoudun / lomailen' },
        ],
      },
    ],
    table: {
      headers: ['Tekijä', 'Tyypillinen pääte', 'отдыха́ть (rentoutua)', 'люби́ть (pitää/rakastaa)'],
      rows: [
        ['я (minä)', '-ю / -у', 'отдыха́ю', 'люблю́'],
        ['ты (sinä)', '-ешь / -ишь', 'отдыха́ешь', 'лю́бишь'],
        ['он / она́ (hän)', '-ет / -ит', 'отдыха́ет', 'лю́бит'],
        ['мы (me)', '-ем / -им', 'отдыха́ем', 'лю́бим'],
        ['вы (te)', '-ете / -ите', 'отдыха́ете', 'лю́бите'],
        ['они́ (he)', '-ют / -ят', 'отдыха́ют', 'лю́бят'],
      ],
    },
  },
  {
    id: 'gr-cases',
    titleFi: '6 sijamuotoa vs. suomen 15!',
    badgeFi: 'Suomi–Venäjä-silta',
    summaryFi:
      'Monet pelkäävät venäjän sijamuotoja, mutta suomalaiselle tämä on oikeastaan superhelppo juttu: käytät jo 15 sijaa joka päivä — venäjässä niitä on vain 6!',
    bridgeFi:
      'Hyvä uutinen: venäjässä on vain 6 sijamuotoa suomen 15 sijaan! Lisäksi prepositiot (в, на, с, для, у) auttavat sinua tunnistamaan merkityksen heti.',
    keyPoints: [
      {
        heading: 'Kuinka aloittaa rennosti',
        bodyFi: 'A1-tasolla riittää mainiosti, kun tunnistat prepositiot в (jossain: в оте́ле), с (jonkin kanssa: с ви́дом) ja у (jollakin on: у меня́)!',
        examples: [
          { ru: 'в рестора́не', phonetic: 'v restaráne', fi: 'ravintolassa (prepositionaali)' },
          { ru: 'без молока́', phonetic: 'bes malaká', fi: 'ilman maitoa (genetiivi)' },
          { ru: 'с подру́гой', phonetic: 's padrúgaj', fi: 'ystävän kanssa (instrumentaali)' },
        ],
      },
    ],
    table: {
      headers: ['Venäjän sija', 'Kysymys', 'Vastaa suomessa', 'Esimerkki'],
      rows: [
        ['1. Nominatiivi', 'kuka? mikä?', 'perusmuoto', 'рестора́н (ravintola)'],
        ['2. Genetiivi', 'kenen? ilman mitä?', '-n / ilman / omistaminen', 'без молока́ (ilman maitoa)'],
        ['3. Datiivi', 'kenelle?', '-lle', 'ма́ме (äidille)'],
        ['4. Akkusatiivi', 'mitä? ketä? (kohde)', 'objekti (-n / -a)', 'я люблю́ мо́ре (rakastan merta)'],
        ['5. Instrumentaali', 'kenen/minkä kanssa?', 'kanssa / -lla', 'с ви́дом (näköalalla)'],
        ['6. Prepositionaali', 'missä? mistä?', '-ssa / -ssä / -lla', 'в оте́ле (hotellissa)'],
      ],
    },
  },
  {
    id: 'gr-loanwords',
    titleFi: 'Hauskat Suomi–Venäjä-lainasanat',
    badgeFi: 'Bonus',
    summaryFi:
      'Suomessa on yllättävän paljon arkisia sanoja, jotka ovat tulleet vuosisatoja sitten venäjästä. Nämä jäävät mieleen sekunnissa!',
    bridgeFi:
      'Kun huomaat nämä yhteydet, huomaat osaavasi venäjää jo enemmän kuin arvasitkaan!',
    keyPoints: [
      {
        heading: 'Sanat jotka yhdistävät suomen ja venäjän',
        bodyFi: 'Kuuntele ääntäminen ja vertaa suomen sanaan:',
        examples: [
          { ru: 'окно́', phonetic: 'aknó', fi: 'ikkuna', gender: 'n' },
          { ru: 'ло́жка', phonetic: 'lóška', fi: 'lusikka', gender: 'f' },
          { ru: 'пиро́г', phonetic: 'pirók', fi: 'piirakka', gender: 'm' },
          { ru: 'мая́к', phonetic: 'maják', fi: 'majakka', gender: 'm' },
          { ru: 'сапоги́', phonetic: 'sapagí', fi: 'saappaat' },
          { ru: 'пальто́', phonetic: 'paltó', fi: 'palttoo / päällystakki', gender: 'n' },
        ],
      },
    ],
  },
];
