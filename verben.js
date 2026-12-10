// Konjugationstabellen für die spanischen Verben des Grundwortschatzes.
// GENERIERT von tools/konjugation/erzeugen.js: nicht von Hand ändern, sondern die Regeln dort anpassen und neu erzeugen.
// Schlüssel ist die feste ID aus vocabulary.js. irr: Indizes der Formen, die vom regelmäßigen Muster abweichen.
const verbData = {
  "version": 1,
  "es": {
    "persons": ["yo", "tú", "él/ella/usted", "nosotros", "vosotros", "ellos/ellas/ustedes"],
    "tenses": ["pres", "indef", "imperf", "fut", "cond", "subj", "imp"],
    "tenseNames": {
      "pres": "Presente",
      "indef": "Pretérito indefinido",
      "imperf": "Imperfecto",
      "fut": "Futuro",
      "cond": "Condicional",
      "subj": "Presente de subjuntivo",
      "imp": "Imperativo afirmativo"
    },
    "verbs": {
      "g12": {
        "inf": "ser",
        "ger": "siendo",
        "part": "sido",
        "t": { "pres": ["soy", "eres", "es", "somos", "sois", "son"], "indef": ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"], "imperf": ["era", "eras", "era", "éramos", "erais", "eran"], "fut": ["seré", "serás", "será", "seremos", "seréis", "serán"], "cond": ["sería", "serías", "sería", "seríamos", "seríais", "serían"], "subj": ["sea", "seas", "sea", "seamos", "seáis", "sean"], "imp": [null, "sé", "sea", "seamos", "sed", "sean"] },
        "irr": { "pres": [0, 1, 2, 3, 4, 5], "indef": [0, 1, 2, 3, 4, 5], "imperf": [0, 1, 2, 3, 4, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5] }
      },
      "g13": {
        "inf": "tener",
        "ger": "teniendo",
        "part": "tenido",
        "t": { "pres": ["tengo", "tienes", "tiene", "tenemos", "tenéis", "tienen"], "indef": ["tuve", "tuviste", "tuvo", "tuvimos", "tuvisteis", "tuvieron"], "imperf": ["tenía", "tenías", "tenía", "teníamos", "teníais", "tenían"], "fut": ["tendré", "tendrás", "tendrá", "tendremos", "tendréis", "tendrán"], "cond": ["tendría", "tendrías", "tendría", "tendríamos", "tendríais", "tendrían"], "subj": ["tenga", "tengas", "tenga", "tengamos", "tengáis", "tengan"], "imp": [null, "ten", "tenga", "tengamos", "tened", "tengan"] },
        "irr": { "pres": [0, 1, 2, 5], "indef": [0, 1, 2, 3, 4, 5], "fut": [0, 1, 2, 3, 4, 5], "cond": [0, 1, 2, 3, 4, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5] }
      },
      "g14": {
        "inf": "hacer",
        "ger": "haciendo",
        "part": "hecho",
        "t": { "pres": ["hago", "haces", "hace", "hacemos", "hacéis", "hacen"], "indef": ["hice", "hiciste", "hizo", "hicimos", "hicisteis", "hicieron"], "imperf": ["hacía", "hacías", "hacía", "hacíamos", "hacíais", "hacían"], "fut": ["haré", "harás", "hará", "haremos", "haréis", "harán"], "cond": ["haría", "harías", "haría", "haríamos", "haríais", "harían"], "subj": ["haga", "hagas", "haga", "hagamos", "hagáis", "hagan"], "imp": [null, "haz", "haga", "hagamos", "haced", "hagan"] },
        "irr": { "pres": [0], "indef": [0, 1, 2, 3, 4, 5], "fut": [0, 1, 2, 3, 4, 5], "cond": [0, 1, 2, 3, 4, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5], "part": true }
      },
      "g15": {
        "inf": "decir",
        "ger": "diciendo",
        "part": "dicho",
        "t": { "pres": ["digo", "dices", "dice", "decimos", "decís", "dicen"], "indef": ["dije", "dijiste", "dijo", "dijimos", "dijisteis", "dijeron"], "imperf": ["decía", "decías", "decía", "decíamos", "decíais", "decían"], "fut": ["diré", "dirás", "dirá", "diremos", "diréis", "dirán"], "cond": ["diría", "dirías", "diría", "diríamos", "diríais", "dirían"], "subj": ["diga", "digas", "diga", "digamos", "digáis", "digan"], "imp": [null, "di", "diga", "digamos", "decid", "digan"] },
        "irr": { "pres": [0, 1, 2, 5], "indef": [0, 1, 2, 3, 4, 5], "fut": [0, 1, 2, 3, 4, 5], "cond": [0, 1, 2, 3, 4, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5], "ger": true, "part": true }
      },
      "g16": {
        "inf": "ir",
        "ger": "yendo",
        "part": "ido",
        "t": { "pres": ["voy", "vas", "va", "vamos", "vais", "van"], "indef": ["fui", "fuiste", "fue", "fuimos", "fuisteis", "fueron"], "imperf": ["iba", "ibas", "iba", "íbamos", "ibais", "iban"], "fut": ["iré", "irás", "irá", "iremos", "iréis", "irán"], "cond": ["iría", "irías", "iría", "iríamos", "iríais", "irían"], "subj": ["vaya", "vayas", "vaya", "vayamos", "vayáis", "vayan"], "imp": [null, "ve", "vaya", "vamos", "id", "vayan"] },
        "irr": { "pres": [0, 1, 2, 3, 4, 5], "indef": [0, 1, 2, 3, 4, 5], "imperf": [0, 1, 2, 3, 4, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5], "ger": true }
      },
      "g17": {
        "inf": "venir",
        "ger": "viniendo",
        "part": "venido",
        "t": { "pres": ["vengo", "vienes", "viene", "venimos", "venís", "vienen"], "indef": ["vine", "viniste", "vino", "vinimos", "vinisteis", "vinieron"], "imperf": ["venía", "venías", "venía", "veníamos", "veníais", "venían"], "fut": ["vendré", "vendrás", "vendrá", "vendremos", "vendréis", "vendrán"], "cond": ["vendría", "vendrías", "vendría", "vendríamos", "vendríais", "vendrían"], "subj": ["venga", "vengas", "venga", "vengamos", "vengáis", "vengan"], "imp": [null, "ven", "venga", "vengamos", "venid", "vengan"] },
        "irr": { "pres": [0, 1, 2, 5], "indef": [0, 1, 2, 3, 4, 5], "fut": [0, 1, 2, 3, 4, 5], "cond": [0, 1, 2, 3, 4, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5], "ger": true }
      },
      "g18": {
        "inf": "ver",
        "ger": "viendo",
        "part": "visto",
        "t": { "pres": ["veo", "ves", "ve", "vemos", "veis", "ven"], "indef": ["vi", "viste", "vio", "vimos", "visteis", "vieron"], "imperf": ["veía", "veías", "veía", "veíamos", "veíais", "veían"], "fut": ["veré", "verás", "verá", "veremos", "veréis", "verán"], "cond": ["vería", "verías", "vería", "veríamos", "veríais", "verían"], "subj": ["vea", "veas", "vea", "veamos", "veáis", "vean"], "imp": [null, "ve", "vea", "veamos", "ved", "vean"] },
        "irr": { "pres": [0, 4], "indef": [0, 2], "imperf": [0, 1, 2, 3, 4, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [2, 3, 5], "part": true }
      },
      "g19": {
        "inf": "saber",
        "ger": "sabiendo",
        "part": "sabido",
        "t": { "pres": ["sé", "sabes", "sabe", "sabemos", "sabéis", "saben"], "indef": ["supe", "supiste", "supo", "supimos", "supisteis", "supieron"], "imperf": ["sabía", "sabías", "sabía", "sabíamos", "sabíais", "sabían"], "fut": ["sabré", "sabrás", "sabrá", "sabremos", "sabréis", "sabrán"], "cond": ["sabría", "sabrías", "sabría", "sabríamos", "sabríais", "sabrían"], "subj": ["sepa", "sepas", "sepa", "sepamos", "sepáis", "sepan"], "imp": [null, "sabe", "sepa", "sepamos", "sabed", "sepan"] },
        "irr": { "pres": [0], "indef": [0, 1, 2, 3, 4, 5], "fut": [0, 1, 2, 3, 4, 5], "cond": [0, 1, 2, 3, 4, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [2, 3, 5] }
      },
      "g20": {
        "inf": "poder",
        "ger": "pudiendo",
        "part": "podido",
        "t": { "pres": ["puedo", "puedes", "puede", "podemos", "podéis", "pueden"], "indef": ["pude", "pudiste", "pudo", "pudimos", "pudisteis", "pudieron"], "imperf": ["podía", "podías", "podía", "podíamos", "podíais", "podían"], "fut": ["podré", "podrás", "podrá", "podremos", "podréis", "podrán"], "cond": ["podría", "podrías", "podría", "podríamos", "podríais", "podrían"], "subj": ["pueda", "puedas", "pueda", "podamos", "podáis", "puedan"], "imp": [null, "puede", "pueda", "podamos", "poded", "puedan"] },
        "irr": { "pres": [0, 1, 2, 5], "indef": [0, 1, 2, 3, 4, 5], "fut": [0, 1, 2, 3, 4, 5], "cond": [0, 1, 2, 3, 4, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5], "ger": true }
      },
      "g21": {
        "inf": "querer",
        "ger": "queriendo",
        "part": "querido",
        "t": { "pres": ["quiero", "quieres", "quiere", "queremos", "queréis", "quieren"], "indef": ["quise", "quisiste", "quiso", "quisimos", "quisisteis", "quisieron"], "imperf": ["quería", "querías", "quería", "queríamos", "queríais", "querían"], "fut": ["querré", "querrás", "querrá", "querremos", "querréis", "querrán"], "cond": ["querría", "querrías", "querría", "querríamos", "querríais", "querrían"], "subj": ["quiera", "quieras", "quiera", "queramos", "queráis", "quieran"], "imp": [null, "quiere", "quiera", "queramos", "quered", "quieran"] },
        "irr": { "pres": [0, 1, 2, 5], "indef": [0, 1, 2, 3, 4, 5], "fut": [0, 1, 2, 3, 4, 5], "cond": [0, 1, 2, 3, 4, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5] }
      },
      "g22": {
        "inf": "deber",
        "ger": "debiendo",
        "part": "debido",
        "t": { "pres": ["debo", "debes", "debe", "debemos", "debéis", "deben"], "indef": ["debí", "debiste", "debió", "debimos", "debisteis", "debieron"], "imperf": ["debía", "debías", "debía", "debíamos", "debíais", "debían"], "fut": ["deberé", "deberás", "deberá", "deberemos", "deberéis", "deberán"], "cond": ["debería", "deberías", "debería", "deberíamos", "deberíais", "deberían"], "subj": ["deba", "debas", "deba", "debamos", "debáis", "deban"], "imp": [null, "debe", "deba", "debamos", "debed", "deban"] },
        "irr": {}
      },
      "g23": {
        "inf": "dar",
        "ger": "dando",
        "part": "dado",
        "t": { "pres": ["doy", "das", "da", "damos", "dais", "dan"], "indef": ["di", "diste", "dio", "dimos", "disteis", "dieron"], "imperf": ["daba", "dabas", "daba", "dábamos", "dabais", "daban"], "fut": ["daré", "darás", "dará", "daremos", "daréis", "darán"], "cond": ["daría", "darías", "daría", "daríamos", "daríais", "darían"], "subj": ["dé", "des", "dé", "demos", "deis", "den"], "imp": [null, "da", "dé", "demos", "dad", "den"] },
        "irr": { "pres": [0, 4], "indef": [0, 1, 2, 3, 4, 5], "subj": [0, 2, 4], "imp": [2] }
      },
      "g24": {
        "inf": "tomar",
        "ger": "tomando",
        "part": "tomado",
        "t": { "pres": ["tomo", "tomas", "toma", "tomamos", "tomáis", "toman"], "indef": ["tomé", "tomaste", "tomó", "tomamos", "tomasteis", "tomaron"], "imperf": ["tomaba", "tomabas", "tomaba", "tomábamos", "tomabais", "tomaban"], "fut": ["tomaré", "tomarás", "tomará", "tomaremos", "tomaréis", "tomarán"], "cond": ["tomaría", "tomarías", "tomaría", "tomaríamos", "tomaríais", "tomarían"], "subj": ["tome", "tomes", "tome", "tomemos", "toméis", "tomen"], "imp": [null, "toma", "tome", "tomemos", "tomad", "tomen"] },
        "irr": {}
      },
      "g25": {
        "inf": "encontrar",
        "ger": "encontrando",
        "part": "encontrado",
        "t": { "pres": ["encuentro", "encuentras", "encuentra", "encontramos", "encontráis", "encuentran"], "indef": ["encontré", "encontraste", "encontró", "encontramos", "encontrasteis", "encontraron"], "imperf": ["encontraba", "encontrabas", "encontraba", "encontrábamos", "encontrabais", "encontraban"], "fut": ["encontraré", "encontrarás", "encontrará", "encontraremos", "encontraréis", "encontrarán"], "cond": ["encontraría", "encontrarías", "encontraría", "encontraríamos", "encontraríais", "encontrarían"], "subj": ["encuentre", "encuentres", "encuentre", "encontremos", "encontréis", "encuentren"], "imp": [null, "encuentra", "encuentre", "encontremos", "encontrad", "encuentren"] },
        "irr": { "pres": [0, 1, 2, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5] }
      },
      "g26": {
        "inf": "pensar",
        "ger": "pensando",
        "part": "pensado",
        "t": { "pres": ["pienso", "piensas", "piensa", "pensamos", "pensáis", "piensan"], "indef": ["pensé", "pensaste", "pensó", "pensamos", "pensasteis", "pensaron"], "imperf": ["pensaba", "pensabas", "pensaba", "pensábamos", "pensabais", "pensaban"], "fut": ["pensaré", "pensarás", "pensará", "pensaremos", "pensaréis", "pensarán"], "cond": ["pensaría", "pensarías", "pensaría", "pensaríamos", "pensaríais", "pensarían"], "subj": ["piense", "pienses", "piense", "pensemos", "penséis", "piensen"], "imp": [null, "piensa", "piense", "pensemos", "pensad", "piensen"] },
        "irr": { "pres": [0, 1, 2, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5] }
      },
      "g27": {
        "inf": "hablar",
        "ger": "hablando",
        "part": "hablado",
        "t": { "pres": ["hablo", "hablas", "habla", "hablamos", "habláis", "hablan"], "indef": ["hablé", "hablaste", "habló", "hablamos", "hablasteis", "hablaron"], "imperf": ["hablaba", "hablabas", "hablaba", "hablábamos", "hablabais", "hablaban"], "fut": ["hablaré", "hablarás", "hablará", "hablaremos", "hablaréis", "hablarán"], "cond": ["hablaría", "hablarías", "hablaría", "hablaríamos", "hablaríais", "hablarían"], "subj": ["hable", "hables", "hable", "hablemos", "habléis", "hablen"], "imp": [null, "habla", "hable", "hablemos", "hablad", "hablen"] },
        "irr": {}
      },
      "g28": {
        "inf": "leer",
        "ger": "leyendo",
        "part": "leído",
        "t": { "pres": ["leo", "lees", "lee", "leemos", "leéis", "leen"], "indef": ["leí", "leíste", "leyó", "leímos", "leísteis", "leyeron"], "imperf": ["leía", "leías", "leía", "leíamos", "leíais", "leían"], "fut": ["leeré", "leerás", "leerá", "leeremos", "leeréis", "leerán"], "cond": ["leería", "leerías", "leería", "leeríamos", "leeríais", "leerían"], "subj": ["lea", "leas", "lea", "leamos", "leáis", "lean"], "imp": [null, "lee", "lea", "leamos", "leed", "lean"] },
        "irr": { "indef": [1, 2, 3, 4, 5], "ger": true, "part": true }
      },
      "g29": {
        "inf": "escribir",
        "ger": "escribiendo",
        "part": "escrito",
        "t": { "pres": ["escribo", "escribes", "escribe", "escribimos", "escribís", "escriben"], "indef": ["escribí", "escribiste", "escribió", "escribimos", "escribisteis", "escribieron"], "imperf": ["escribía", "escribías", "escribía", "escribíamos", "escribíais", "escribían"], "fut": ["escribiré", "escribirás", "escribirá", "escribiremos", "escribiréis", "escribirán"], "cond": ["escribiría", "escribirías", "escribiría", "escribiríamos", "escribiríais", "escribirían"], "subj": ["escriba", "escribas", "escriba", "escribamos", "escribáis", "escriban"], "imp": [null, "escribe", "escriba", "escribamos", "escribid", "escriban"] },
        "irr": { "part": true }
      },
      "g30": {
        "inf": "vivir",
        "ger": "viviendo",
        "part": "vivido",
        "t": { "pres": ["vivo", "vives", "vive", "vivimos", "vivís", "viven"], "indef": ["viví", "viviste", "vivió", "vivimos", "vivisteis", "vivieron"], "imperf": ["vivía", "vivías", "vivía", "vivíamos", "vivíais", "vivían"], "fut": ["viviré", "vivirás", "vivirá", "viviremos", "viviréis", "vivirán"], "cond": ["viviría", "vivirías", "viviría", "viviríamos", "viviríais", "vivirían"], "subj": ["viva", "vivas", "viva", "vivamos", "viváis", "vivan"], "imp": [null, "vive", "viva", "vivamos", "vivid", "vivan"] },
        "irr": {}
      },
      "g31": {
        "inf": "comer",
        "ger": "comiendo",
        "part": "comido",
        "t": { "pres": ["como", "comes", "come", "comemos", "coméis", "comen"], "indef": ["comí", "comiste", "comió", "comimos", "comisteis", "comieron"], "imperf": ["comía", "comías", "comía", "comíamos", "comíais", "comían"], "fut": ["comeré", "comerás", "comerá", "comeremos", "comeréis", "comerán"], "cond": ["comería", "comerías", "comería", "comeríamos", "comeríais", "comerían"], "subj": ["coma", "comas", "coma", "comamos", "comáis", "coman"], "imp": [null, "come", "coma", "comamos", "comed", "coman"] },
        "irr": {}
      },
      "g32": {
        "inf": "beber",
        "ger": "bebiendo",
        "part": "bebido",
        "t": { "pres": ["bebo", "bebes", "bebe", "bebemos", "bebéis", "beben"], "indef": ["bebí", "bebiste", "bebió", "bebimos", "bebisteis", "bebieron"], "imperf": ["bebía", "bebías", "bebía", "bebíamos", "bebíais", "bebían"], "fut": ["beberé", "beberás", "beberá", "beberemos", "beberéis", "beberán"], "cond": ["bebería", "beberías", "bebería", "beberíamos", "beberíais", "beberían"], "subj": ["beba", "bebas", "beba", "bebamos", "bebáis", "beban"], "imp": [null, "bebe", "beba", "bebamos", "bebed", "beban"] },
        "irr": {}
      },
      "g33": {
        "inf": "dormir",
        "ger": "durmiendo",
        "part": "dormido",
        "t": { "pres": ["duermo", "duermes", "duerme", "dormimos", "dormís", "duermen"], "indef": ["dormí", "dormiste", "durmió", "dormimos", "dormisteis", "durmieron"], "imperf": ["dormía", "dormías", "dormía", "dormíamos", "dormíais", "dormían"], "fut": ["dormiré", "dormirás", "dormirá", "dormiremos", "dormiréis", "dormirán"], "cond": ["dormiría", "dormirías", "dormiría", "dormiríamos", "dormiríais", "dormirían"], "subj": ["duerma", "duermas", "duerma", "durmamos", "durmáis", "duerman"], "imp": [null, "duerme", "duerma", "durmamos", "dormid", "duerman"] },
        "irr": { "pres": [0, 1, 2, 5], "indef": [2, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5], "ger": true }
      },
      "g34": {
        "inf": "trabajar",
        "ger": "trabajando",
        "part": "trabajado",
        "t": { "pres": ["trabajo", "trabajas", "trabaja", "trabajamos", "trabajáis", "trabajan"], "indef": ["trabajé", "trabajaste", "trabajó", "trabajamos", "trabajasteis", "trabajaron"], "imperf": ["trabajaba", "trabajabas", "trabajaba", "trabajábamos", "trabajabais", "trabajaban"], "fut": ["trabajaré", "trabajarás", "trabajará", "trabajaremos", "trabajaréis", "trabajarán"], "cond": ["trabajaría", "trabajarías", "trabajaría", "trabajaríamos", "trabajaríais", "trabajarían"], "subj": ["trabaje", "trabajes", "trabaje", "trabajemos", "trabajéis", "trabajen"], "imp": [null, "trabaja", "trabaje", "trabajemos", "trabajad", "trabajen"] },
        "irr": {}
      },
      "g35": {
        "inf": "jugar",
        "ger": "jugando",
        "part": "jugado",
        "t": { "pres": ["juego", "juegas", "juega", "jugamos", "jugáis", "juegan"], "indef": ["jugué", "jugaste", "jugó", "jugamos", "jugasteis", "jugaron"], "imperf": ["jugaba", "jugabas", "jugaba", "jugábamos", "jugabais", "jugaban"], "fut": ["jugaré", "jugarás", "jugará", "jugaremos", "jugaréis", "jugarán"], "cond": ["jugaría", "jugarías", "jugaría", "jugaríamos", "jugaríais", "jugarían"], "subj": ["juegue", "juegues", "juegue", "juguemos", "juguéis", "jueguen"], "imp": [null, "juega", "juegue", "juguemos", "jugad", "jueguen"] },
        "irr": { "pres": [0, 1, 2, 5], "indef": [0], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5] }
      },
      "g36": {
        "inf": "aprender",
        "ger": "aprendiendo",
        "part": "aprendido",
        "t": { "pres": ["aprendo", "aprendes", "aprende", "aprendemos", "aprendéis", "aprenden"], "indef": ["aprendí", "aprendiste", "aprendió", "aprendimos", "aprendisteis", "aprendieron"], "imperf": ["aprendía", "aprendías", "aprendía", "aprendíamos", "aprendíais", "aprendían"], "fut": ["aprenderé", "aprenderás", "aprenderá", "aprenderemos", "aprenderéis", "aprenderán"], "cond": ["aprendería", "aprenderías", "aprendería", "aprenderíamos", "aprenderíais", "aprenderían"], "subj": ["aprenda", "aprendas", "aprenda", "aprendamos", "aprendáis", "aprendan"], "imp": [null, "aprende", "aprenda", "aprendamos", "aprended", "aprendan"] },
        "irr": {}
      },
      "g37": {
        "inf": "entender",
        "ger": "entendiendo",
        "part": "entendido",
        "t": { "pres": ["entiendo", "entiendes", "entiende", "entendemos", "entendéis", "entienden"], "indef": ["entendí", "entendiste", "entendió", "entendimos", "entendisteis", "entendieron"], "imperf": ["entendía", "entendías", "entendía", "entendíamos", "entendíais", "entendían"], "fut": ["entenderé", "entenderás", "entenderá", "entenderemos", "entenderéis", "entenderán"], "cond": ["entendería", "entenderías", "entendería", "entenderíamos", "entenderíais", "entenderían"], "subj": ["entienda", "entiendas", "entienda", "entendamos", "entendáis", "entiendan"], "imp": [null, "entiende", "entienda", "entendamos", "entended", "entiendan"] },
        "irr": { "pres": [0, 1, 2, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5] }
      },
      "g38": {
        "inf": "creer",
        "ger": "creyendo",
        "part": "creído",
        "t": { "pres": ["creo", "crees", "cree", "creemos", "creéis", "creen"], "indef": ["creí", "creíste", "creyó", "creímos", "creísteis", "creyeron"], "imperf": ["creía", "creías", "creía", "creíamos", "creíais", "creían"], "fut": ["creeré", "creerás", "creerá", "creeremos", "creeréis", "creerán"], "cond": ["creería", "creerías", "creería", "creeríamos", "creeríais", "creerían"], "subj": ["crea", "creas", "crea", "creamos", "creáis", "crean"], "imp": [null, "cree", "crea", "creamos", "creed", "crean"] },
        "irr": { "indef": [1, 2, 3, 4, 5], "ger": true, "part": true }
      },
      "g39": {
        "inf": "conocer",
        "ger": "conociendo",
        "part": "conocido",
        "t": { "pres": ["conozco", "conoces", "conoce", "conocemos", "conocéis", "conocen"], "indef": ["conocí", "conociste", "conoció", "conocimos", "conocisteis", "conocieron"], "imperf": ["conocía", "conocías", "conocía", "conocíamos", "conocíais", "conocían"], "fut": ["conoceré", "conocerás", "conocerá", "conoceremos", "conoceréis", "conocerán"], "cond": ["conocería", "conocerías", "conocería", "conoceríamos", "conoceríais", "conocerían"], "subj": ["conozca", "conozcas", "conozca", "conozcamos", "conozcáis", "conozcan"], "imp": [null, "conoce", "conozca", "conozcamos", "conoced", "conozcan"] },
        "irr": { "pres": [0], "subj": [0, 1, 2, 3, 4, 5], "imp": [2, 3, 5] }
      },
      "g40": {
        "inf": "seguir",
        "ger": "siguiendo",
        "part": "seguido",
        "t": { "pres": ["sigo", "sigues", "sigue", "seguimos", "seguís", "siguen"], "indef": ["seguí", "seguiste", "siguió", "seguimos", "seguisteis", "siguieron"], "imperf": ["seguía", "seguías", "seguía", "seguíamos", "seguíais", "seguían"], "fut": ["seguiré", "seguirás", "seguirá", "seguiremos", "seguiréis", "seguirán"], "cond": ["seguiría", "seguirías", "seguiría", "seguiríamos", "seguiríais", "seguirían"], "subj": ["siga", "sigas", "siga", "sigamos", "sigáis", "sigan"], "imp": [null, "sigue", "siga", "sigamos", "seguid", "sigan"] },
        "irr": { "pres": [0, 1, 2, 5], "indef": [2, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5], "ger": true }
      },
      "g41": {
        "inf": "llamar",
        "ger": "llamando",
        "part": "llamado",
        "t": { "pres": ["llamo", "llamas", "llama", "llamamos", "llamáis", "llaman"], "indef": ["llamé", "llamaste", "llamó", "llamamos", "llamasteis", "llamaron"], "imperf": ["llamaba", "llamabas", "llamaba", "llamábamos", "llamabais", "llamaban"], "fut": ["llamaré", "llamarás", "llamará", "llamaremos", "llamaréis", "llamarán"], "cond": ["llamaría", "llamarías", "llamaría", "llamaríamos", "llamaríais", "llamarían"], "subj": ["llame", "llames", "llame", "llamemos", "llaméis", "llamen"], "imp": [null, "llama", "llame", "llamemos", "llamad", "llamen"] },
        "irr": {}
      },
      "g42": {
        "inf": "responder",
        "ger": "respondiendo",
        "part": "respondido",
        "t": { "pres": ["respondo", "respondes", "responde", "respondemos", "respondéis", "responden"], "indef": ["respondí", "respondiste", "respondió", "respondimos", "respondisteis", "respondieron"], "imperf": ["respondía", "respondías", "respondía", "respondíamos", "respondíais", "respondían"], "fut": ["responderé", "responderás", "responderá", "responderemos", "responderéis", "responderán"], "cond": ["respondería", "responderías", "respondería", "responderíamos", "responderíais", "responderían"], "subj": ["responda", "respondas", "responda", "respondamos", "respondáis", "respondan"], "imp": [null, "responde", "responda", "respondamos", "responded", "respondan"] },
        "irr": {}
      },
      "g43": {
        "inf": "preguntar",
        "ger": "preguntando",
        "part": "preguntado",
        "t": { "pres": ["pregunto", "preguntas", "pregunta", "preguntamos", "preguntáis", "preguntan"], "indef": ["pregunté", "preguntaste", "preguntó", "preguntamos", "preguntasteis", "preguntaron"], "imperf": ["preguntaba", "preguntabas", "preguntaba", "preguntábamos", "preguntabais", "preguntaban"], "fut": ["preguntaré", "preguntarás", "preguntará", "preguntaremos", "preguntaréis", "preguntarán"], "cond": ["preguntaría", "preguntarías", "preguntaría", "preguntaríamos", "preguntaríais", "preguntarían"], "subj": ["pregunte", "preguntes", "pregunte", "preguntemos", "preguntéis", "pregunten"], "imp": [null, "pregunta", "pregunte", "preguntemos", "preguntad", "pregunten"] },
        "irr": {}
      },
      "g44": {
        "inf": "necesitar",
        "ger": "necesitando",
        "part": "necesitado",
        "t": { "pres": ["necesito", "necesitas", "necesita", "necesitamos", "necesitáis", "necesitan"], "indef": ["necesité", "necesitaste", "necesitó", "necesitamos", "necesitasteis", "necesitaron"], "imperf": ["necesitaba", "necesitabas", "necesitaba", "necesitábamos", "necesitabais", "necesitaban"], "fut": ["necesitaré", "necesitarás", "necesitará", "necesitaremos", "necesitaréis", "necesitarán"], "cond": ["necesitaría", "necesitarías", "necesitaría", "necesitaríamos", "necesitaríais", "necesitarían"], "subj": ["necesite", "necesites", "necesite", "necesitemos", "necesitéis", "necesiten"], "imp": [null, "necesita", "necesite", "necesitemos", "necesitad", "necesiten"] },
        "irr": {}
      },
      "g45": {
        "inf": "esperar",
        "ger": "esperando",
        "part": "esperado",
        "t": { "pres": ["espero", "esperas", "espera", "esperamos", "esperáis", "esperan"], "indef": ["esperé", "esperaste", "esperó", "esperamos", "esperasteis", "esperaron"], "imperf": ["esperaba", "esperabas", "esperaba", "esperábamos", "esperabais", "esperaban"], "fut": ["esperaré", "esperarás", "esperará", "esperaremos", "esperaréis", "esperarán"], "cond": ["esperaría", "esperarías", "esperaría", "esperaríamos", "esperaríais", "esperarían"], "subj": ["espere", "esperes", "espere", "esperemos", "esperéis", "esperen"], "imp": [null, "espera", "espere", "esperemos", "esperad", "esperen"] },
        "irr": {}
      },
      "g46": {
        "inf": "esperar",
        "ger": "esperando",
        "part": "esperado",
        "t": { "pres": ["espero", "esperas", "espera", "esperamos", "esperáis", "esperan"], "indef": ["esperé", "esperaste", "esperó", "esperamos", "esperasteis", "esperaron"], "imperf": ["esperaba", "esperabas", "esperaba", "esperábamos", "esperabais", "esperaban"], "fut": ["esperaré", "esperarás", "esperará", "esperaremos", "esperaréis", "esperarán"], "cond": ["esperaría", "esperarías", "esperaría", "esperaríamos", "esperaríais", "esperarían"], "subj": ["espere", "esperes", "espere", "esperemos", "esperéis", "esperen"], "imp": [null, "espera", "espere", "esperemos", "esperad", "esperen"] },
        "irr": {}
      },
      "g47": {
        "inf": "comprar",
        "ger": "comprando",
        "part": "comprado",
        "t": { "pres": ["compro", "compras", "compra", "compramos", "compráis", "compran"], "indef": ["compré", "compraste", "compró", "compramos", "comprasteis", "compraron"], "imperf": ["compraba", "comprabas", "compraba", "comprábamos", "comprabais", "compraban"], "fut": ["compraré", "comprarás", "comprará", "compraremos", "compraréis", "comprarán"], "cond": ["compraría", "comprarías", "compraría", "compraríamos", "compraríais", "comprarían"], "subj": ["compre", "compres", "compre", "compremos", "compréis", "compren"], "imp": [null, "compra", "compre", "compremos", "comprad", "compren"] },
        "irr": {}
      },
      "g48": {
        "inf": "vender",
        "ger": "vendiendo",
        "part": "vendido",
        "t": { "pres": ["vendo", "vendes", "vende", "vendemos", "vendéis", "venden"], "indef": ["vendí", "vendiste", "vendió", "vendimos", "vendisteis", "vendieron"], "imperf": ["vendía", "vendías", "vendía", "vendíamos", "vendíais", "vendían"], "fut": ["venderé", "venderás", "venderá", "venderemos", "venderéis", "venderán"], "cond": ["vendería", "venderías", "vendería", "venderíamos", "venderíais", "venderían"], "subj": ["venda", "vendas", "venda", "vendamos", "vendáis", "vendan"], "imp": [null, "vende", "venda", "vendamos", "vended", "vendan"] },
        "irr": {}
      },
      "g49": {
        "inf": "abrir",
        "ger": "abriendo",
        "part": "abierto",
        "t": { "pres": ["abro", "abres", "abre", "abrimos", "abrís", "abren"], "indef": ["abrí", "abriste", "abrió", "abrimos", "abristeis", "abrieron"], "imperf": ["abría", "abrías", "abría", "abríamos", "abríais", "abrían"], "fut": ["abriré", "abrirás", "abrirá", "abriremos", "abriréis", "abrirán"], "cond": ["abriría", "abrirías", "abriría", "abriríamos", "abriríais", "abrirían"], "subj": ["abra", "abras", "abra", "abramos", "abráis", "abran"], "imp": [null, "abre", "abra", "abramos", "abrid", "abran"] },
        "irr": { "part": true }
      },
      "g50": {
        "inf": "cerrar",
        "ger": "cerrando",
        "part": "cerrado",
        "t": { "pres": ["cierro", "cierras", "cierra", "cerramos", "cerráis", "cierran"], "indef": ["cerré", "cerraste", "cerró", "cerramos", "cerrasteis", "cerraron"], "imperf": ["cerraba", "cerrabas", "cerraba", "cerrábamos", "cerrabais", "cerraban"], "fut": ["cerraré", "cerrarás", "cerrará", "cerraremos", "cerraréis", "cerrarán"], "cond": ["cerraría", "cerrarías", "cerraría", "cerraríamos", "cerraríais", "cerrarían"], "subj": ["cierre", "cierres", "cierre", "cerremos", "cerréis", "cierren"], "imp": [null, "cierra", "cierre", "cerremos", "cerrad", "cierren"] },
        "irr": { "pres": [0, 1, 2, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5] }
      },
      "g51": {
        "inf": "amar",
        "ger": "amando",
        "part": "amado",
        "t": { "pres": ["amo", "amas", "ama", "amamos", "amáis", "aman"], "indef": ["amé", "amaste", "amó", "amamos", "amasteis", "amaron"], "imperf": ["amaba", "amabas", "amaba", "amábamos", "amabais", "amaban"], "fut": ["amaré", "amarás", "amará", "amaremos", "amaréis", "amarán"], "cond": ["amaría", "amarías", "amaría", "amaríamos", "amaríais", "amarían"], "subj": ["ame", "ames", "ame", "amemos", "améis", "amen"], "imp": [null, "ama", "ame", "amemos", "amad", "amen"] },
        "irr": {}
      },
      "g52": {
        "inf": "odiar",
        "ger": "odiando",
        "part": "odiado",
        "t": { "pres": ["odio", "odias", "odia", "odiamos", "odiáis", "odian"], "indef": ["odié", "odiaste", "odió", "odiamos", "odiasteis", "odiaron"], "imperf": ["odiaba", "odiabas", "odiaba", "odiábamos", "odiabais", "odiaban"], "fut": ["odiaré", "odiarás", "odiará", "odiaremos", "odiaréis", "odiarán"], "cond": ["odiaría", "odiarías", "odiaría", "odiaríamos", "odiaríais", "odiarían"], "subj": ["odie", "odies", "odie", "odiemos", "odiéis", "odien"], "imp": [null, "odia", "odie", "odiemos", "odiad", "odien"] },
        "irr": {}
      },
      "g53": {
        "inf": "correr",
        "ger": "corriendo",
        "part": "corrido",
        "t": { "pres": ["corro", "corres", "corre", "corremos", "corréis", "corren"], "indef": ["corrí", "corriste", "corrió", "corrimos", "corristeis", "corrieron"], "imperf": ["corría", "corrías", "corría", "corríamos", "corríais", "corrían"], "fut": ["correré", "correrás", "correrá", "correremos", "correréis", "correrán"], "cond": ["correría", "correrías", "correría", "correríamos", "correríais", "correrían"], "subj": ["corra", "corras", "corra", "corramos", "corráis", "corran"], "imp": [null, "corre", "corra", "corramos", "corred", "corran"] },
        "irr": {}
      },
      "g54": {
        "inf": "conducir",
        "ger": "conduciendo",
        "part": "conducido",
        "t": { "pres": ["conduzco", "conduces", "conduce", "conducimos", "conducís", "conducen"], "indef": ["conduje", "condujiste", "condujo", "condujimos", "condujisteis", "condujeron"], "imperf": ["conducía", "conducías", "conducía", "conducíamos", "conducíais", "conducían"], "fut": ["conduciré", "conducirás", "conducirá", "conduciremos", "conduciréis", "conducirán"], "cond": ["conduciría", "conducirías", "conduciría", "conduciríamos", "conduciríais", "conducirían"], "subj": ["conduzca", "conduzcas", "conduzca", "conduzcamos", "conduzcáis", "conduzcan"], "imp": [null, "conduce", "conduzca", "conduzcamos", "conducid", "conduzcan"] },
        "irr": { "pres": [0], "indef": [0, 1, 2, 3, 4, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [2, 3, 5] }
      },
      "g55": {
        "inf": "volar",
        "ger": "volando",
        "part": "volado",
        "t": { "pres": ["vuelo", "vuelas", "vuela", "volamos", "voláis", "vuelan"], "indef": ["volé", "volaste", "voló", "volamos", "volasteis", "volaron"], "imperf": ["volaba", "volabas", "volaba", "volábamos", "volabais", "volaban"], "fut": ["volaré", "volarás", "volará", "volaremos", "volaréis", "volarán"], "cond": ["volaría", "volarías", "volaría", "volaríamos", "volaríais", "volarían"], "subj": ["vuele", "vueles", "vuele", "volemos", "voléis", "vuelen"], "imp": [null, "vuela", "vuele", "volemos", "volad", "vuelen"] },
        "irr": { "pres": [0, 1, 2, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5] }
      },
      "g56": {
        "inf": "nadar",
        "ger": "nadando",
        "part": "nadado",
        "t": { "pres": ["nado", "nadas", "nada", "nadamos", "nadáis", "nadan"], "indef": ["nadé", "nadaste", "nadó", "nadamos", "nadasteis", "nadaron"], "imperf": ["nadaba", "nadabas", "nadaba", "nadábamos", "nadabais", "nadaban"], "fut": ["nadaré", "nadarás", "nadará", "nadaremos", "nadaréis", "nadarán"], "cond": ["nadaría", "nadarías", "nadaría", "nadaríamos", "nadaríais", "nadarían"], "subj": ["nade", "nades", "nade", "nademos", "nadéis", "naden"], "imp": [null, "nada", "nade", "nademos", "nadad", "naden"] },
        "irr": {}
      },
      "g57": {
        "inf": "cantar",
        "ger": "cantando",
        "part": "cantado",
        "t": { "pres": ["canto", "cantas", "canta", "cantamos", "cantáis", "cantan"], "indef": ["canté", "cantaste", "cantó", "cantamos", "cantasteis", "cantaron"], "imperf": ["cantaba", "cantabas", "cantaba", "cantábamos", "cantabais", "cantaban"], "fut": ["cantaré", "cantarás", "cantará", "cantaremos", "cantaréis", "cantarán"], "cond": ["cantaría", "cantarías", "cantaría", "cantaríamos", "cantaríais", "cantarían"], "subj": ["cante", "cantes", "cante", "cantemos", "cantéis", "canten"], "imp": [null, "canta", "cante", "cantemos", "cantad", "canten"] },
        "irr": {}
      },
      "g58": {
        "inf": "bailar",
        "ger": "bailando",
        "part": "bailado",
        "t": { "pres": ["bailo", "bailas", "baila", "bailamos", "bailáis", "bailan"], "indef": ["bailé", "bailaste", "bailó", "bailamos", "bailasteis", "bailaron"], "imperf": ["bailaba", "bailabas", "bailaba", "bailábamos", "bailabais", "bailaban"], "fut": ["bailaré", "bailarás", "bailará", "bailaremos", "bailaréis", "bailarán"], "cond": ["bailaría", "bailarías", "bailaría", "bailaríamos", "bailaríais", "bailarían"], "subj": ["baile", "bailes", "baile", "bailemos", "bailéis", "bailen"], "imp": [null, "baila", "baile", "bailemos", "bailad", "bailen"] },
        "irr": {}
      },
      "g59": {
        "inf": "cocinar",
        "ger": "cocinando",
        "part": "cocinado",
        "t": { "pres": ["cocino", "cocinas", "cocina", "cocinamos", "cocináis", "cocinan"], "indef": ["cociné", "cocinaste", "cocinó", "cocinamos", "cocinasteis", "cocinaron"], "imperf": ["cocinaba", "cocinabas", "cocinaba", "cocinábamos", "cocinabais", "cocinaban"], "fut": ["cocinaré", "cocinarás", "cocinará", "cocinaremos", "cocinaréis", "cocinarán"], "cond": ["cocinaría", "cocinarías", "cocinaría", "cocinaríamos", "cocinaríais", "cocinarían"], "subj": ["cocine", "cocines", "cocine", "cocinemos", "cocinéis", "cocinen"], "imp": [null, "cocina", "cocine", "cocinemos", "cocinad", "cocinen"] },
        "irr": {}
      },
      "g60": {
        "inf": "ayudar",
        "ger": "ayudando",
        "part": "ayudado",
        "t": { "pres": ["ayudo", "ayudas", "ayuda", "ayudamos", "ayudáis", "ayudan"], "indef": ["ayudé", "ayudaste", "ayudó", "ayudamos", "ayudasteis", "ayudaron"], "imperf": ["ayudaba", "ayudabas", "ayudaba", "ayudábamos", "ayudabais", "ayudaban"], "fut": ["ayudaré", "ayudarás", "ayudará", "ayudaremos", "ayudaréis", "ayudarán"], "cond": ["ayudaría", "ayudarías", "ayudaría", "ayudaríamos", "ayudaríais", "ayudarían"], "subj": ["ayude", "ayudes", "ayude", "ayudemos", "ayudéis", "ayuden"], "imp": [null, "ayuda", "ayude", "ayudemos", "ayudad", "ayuden"] },
        "irr": {}
      },
      "g61": {
        "inf": "empezar",
        "ger": "empezando",
        "part": "empezado",
        "t": { "pres": ["empiezo", "empiezas", "empieza", "empezamos", "empezáis", "empiezan"], "indef": ["empecé", "empezaste", "empezó", "empezamos", "empezasteis", "empezaron"], "imperf": ["empezaba", "empezabas", "empezaba", "empezábamos", "empezabais", "empezaban"], "fut": ["empezaré", "empezarás", "empezará", "empezaremos", "empezaréis", "empezarán"], "cond": ["empezaría", "empezarías", "empezaría", "empezaríamos", "empezaríais", "empezarían"], "subj": ["empiece", "empieces", "empiece", "empecemos", "empecéis", "empiecen"], "imp": [null, "empieza", "empiece", "empecemos", "empezad", "empiecen"] },
        "irr": { "pres": [0, 1, 2, 5], "indef": [0], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5] }
      },
      "g62": {
        "inf": "terminar",
        "ger": "terminando",
        "part": "terminado",
        "t": { "pres": ["termino", "terminas", "termina", "terminamos", "termináis", "terminan"], "indef": ["terminé", "terminaste", "terminó", "terminamos", "terminasteis", "terminaron"], "imperf": ["terminaba", "terminabas", "terminaba", "terminábamos", "terminabais", "terminaban"], "fut": ["terminaré", "terminarás", "terminará", "terminaremos", "terminaréis", "terminarán"], "cond": ["terminaría", "terminarías", "terminaría", "terminaríamos", "terminaríais", "terminarían"], "subj": ["termine", "termines", "termine", "terminemos", "terminéis", "terminen"], "imp": [null, "termina", "termine", "terminemos", "terminad", "terminen"] },
        "irr": {}
      },
      "g63": {
        "inf": "olvidar",
        "ger": "olvidando",
        "part": "olvidado",
        "t": { "pres": ["olvido", "olvidas", "olvida", "olvidamos", "olvidáis", "olvidan"], "indef": ["olvidé", "olvidaste", "olvidó", "olvidamos", "olvidasteis", "olvidaron"], "imperf": ["olvidaba", "olvidabas", "olvidaba", "olvidábamos", "olvidabais", "olvidaban"], "fut": ["olvidaré", "olvidarás", "olvidará", "olvidaremos", "olvidaréis", "olvidarán"], "cond": ["olvidaría", "olvidarías", "olvidaría", "olvidaríamos", "olvidaríais", "olvidarían"], "subj": ["olvide", "olvides", "olvide", "olvidemos", "olvidéis", "olviden"], "imp": [null, "olvida", "olvide", "olvidemos", "olvidad", "olviden"] },
        "irr": {}
      },
      "g64": {
        "inf": "recordar",
        "ger": "recordando",
        "part": "recordado",
        "t": { "pres": ["recuerdo", "recuerdas", "recuerda", "recordamos", "recordáis", "recuerdan"], "indef": ["recordé", "recordaste", "recordó", "recordamos", "recordasteis", "recordaron"], "imperf": ["recordaba", "recordabas", "recordaba", "recordábamos", "recordabais", "recordaban"], "fut": ["recordaré", "recordarás", "recordará", "recordaremos", "recordaréis", "recordarán"], "cond": ["recordaría", "recordarías", "recordaría", "recordaríamos", "recordaríais", "recordarían"], "subj": ["recuerde", "recuerdes", "recuerde", "recordemos", "recordéis", "recuerden"], "imp": [null, "recuerda", "recuerde", "recordemos", "recordad", "recuerden"] },
        "irr": { "pres": [0, 1, 2, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5] }
      },
      "g65": {
        "inf": "elegir",
        "ger": "eligiendo",
        "part": "elegido",
        "t": { "pres": ["elijo", "eliges", "elige", "elegimos", "elegís", "eligen"], "indef": ["elegí", "elegiste", "eligió", "elegimos", "elegisteis", "eligieron"], "imperf": ["elegía", "elegías", "elegía", "elegíamos", "elegíais", "elegían"], "fut": ["elegiré", "elegirás", "elegirá", "elegiremos", "elegiréis", "elegirán"], "cond": ["elegiría", "elegirías", "elegiría", "elegiríamos", "elegiríais", "elegirían"], "subj": ["elija", "elijas", "elija", "elijamos", "elijáis", "elijan"], "imp": [null, "elige", "elija", "elijamos", "elegid", "elijan"] },
        "irr": { "pres": [0, 1, 2, 5], "indef": [2, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5], "ger": true }
      },
      "g66": {
        "inf": "llevar",
        "ger": "llevando",
        "part": "llevado",
        "t": { "pres": ["llevo", "llevas", "lleva", "llevamos", "lleváis", "llevan"], "indef": ["llevé", "llevaste", "llevó", "llevamos", "llevasteis", "llevaron"], "imperf": ["llevaba", "llevabas", "llevaba", "llevábamos", "llevabais", "llevaban"], "fut": ["llevaré", "llevarás", "llevará", "llevaremos", "llevaréis", "llevarán"], "cond": ["llevaría", "llevarías", "llevaría", "llevaríamos", "llevaríais", "llevarían"], "subj": ["lleve", "lleves", "lleve", "llevemos", "llevéis", "lleven"], "imp": [null, "lleva", "lleve", "llevemos", "llevad", "lleven"] },
        "irr": {}
      },
      "g67": {
        "inf": "sentarse",
        "ger": "sentándose",
        "part": "sentado",
        "t": { "pres": ["me siento", "te sientas", "se sienta", "nos sentamos", "os sentáis", "se sientan"], "indef": ["me senté", "te sentaste", "se sentó", "nos sentamos", "os sentasteis", "se sentaron"], "imperf": ["me sentaba", "te sentabas", "se sentaba", "nos sentábamos", "os sentabais", "se sentaban"], "fut": ["me sentaré", "te sentarás", "se sentará", "nos sentaremos", "os sentaréis", "se sentarán"], "cond": ["me sentaría", "te sentarías", "se sentaría", "nos sentaríamos", "os sentaríais", "se sentarían"], "subj": ["me siente", "te sientes", "se siente", "nos sentemos", "os sentéis", "se sienten"], "imp": [null, "siéntate", "siéntese", "sentémonos", "sentaos", "siéntense"] },
        "irr": { "pres": [0, 1, 2, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5] },
        "refl": true
      },
      "g69": {
        "inf": "caer",
        "ger": "cayendo",
        "part": "caído",
        "t": { "pres": ["caigo", "caes", "cae", "caemos", "caéis", "caen"], "indef": ["caí", "caíste", "cayó", "caímos", "caísteis", "cayeron"], "imperf": ["caía", "caías", "caía", "caíamos", "caíais", "caían"], "fut": ["caeré", "caerás", "caerá", "caeremos", "caeréis", "caerán"], "cond": ["caería", "caerías", "caería", "caeríamos", "caeríais", "caerían"], "subj": ["caiga", "caigas", "caiga", "caigamos", "caigáis", "caigan"], "imp": [null, "cae", "caiga", "caigamos", "caed", "caigan"] },
        "irr": { "pres": [0], "indef": [1, 2, 3, 4, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [2, 3, 5], "ger": true, "part": true }
      },
      "g70": {
        "inf": "morir",
        "ger": "muriendo",
        "part": "muerto",
        "t": { "pres": ["muero", "mueres", "muere", "morimos", "morís", "mueren"], "indef": ["morí", "moriste", "murió", "morimos", "moristeis", "murieron"], "imperf": ["moría", "morías", "moría", "moríamos", "moríais", "morían"], "fut": ["moriré", "morirás", "morirá", "moriremos", "moriréis", "morirán"], "cond": ["moriría", "morirías", "moriría", "moriríamos", "moriríais", "morirían"], "subj": ["muera", "mueras", "muera", "muramos", "muráis", "mueran"], "imp": [null, "muere", "muera", "muramos", "morid", "mueran"] },
        "irr": { "pres": [0, 1, 2, 5], "indef": [2, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5], "ger": true, "part": true }
      },
      "g71": {
        "inf": "nacer",
        "ger": "naciendo",
        "part": "nacido",
        "t": { "pres": ["nazco", "naces", "nace", "nacemos", "nacéis", "nacen"], "indef": ["nací", "naciste", "nació", "nacimos", "nacisteis", "nacieron"], "imperf": ["nacía", "nacías", "nacía", "nacíamos", "nacíais", "nacían"], "fut": ["naceré", "nacerás", "nacerá", "naceremos", "naceréis", "nacerán"], "cond": ["nacería", "nacerías", "nacería", "naceríamos", "naceríais", "nacerían"], "subj": ["nazca", "nazcas", "nazca", "nazcamos", "nazcáis", "nazcan"], "imp": [null, "nace", "nazca", "nazcamos", "naced", "nazcan"] },
        "irr": { "pres": [0], "subj": [0, 1, 2, 3, 4, 5], "imp": [2, 3, 5] }
      },
      "g72": {
        "inf": "crecer",
        "ger": "creciendo",
        "part": "crecido",
        "t": { "pres": ["crezco", "creces", "crece", "crecemos", "crecéis", "crecen"], "indef": ["crecí", "creciste", "creció", "crecimos", "crecisteis", "crecieron"], "imperf": ["crecía", "crecías", "crecía", "crecíamos", "crecíais", "crecían"], "fut": ["creceré", "crecerás", "crecerá", "creceremos", "creceréis", "crecerán"], "cond": ["crecería", "crecerías", "crecería", "creceríamos", "creceríais", "crecerían"], "subj": ["crezca", "crezcas", "crezca", "crezcamos", "crezcáis", "crezcan"], "imp": [null, "crece", "crezca", "crezcamos", "creced", "crezcan"] },
        "irr": { "pres": [0], "subj": [0, 1, 2, 3, 4, 5], "imp": [2, 3, 5] }
      },
      "g73": {
        "inf": "reír",
        "ger": "riendo",
        "part": "reído",
        "t": { "pres": ["río", "ríes", "ríe", "reímos", "reís", "ríen"], "indef": ["reí", "reíste", "rio", "reímos", "reísteis", "rieron"], "imperf": ["reía", "reías", "reía", "reíamos", "reíais", "reían"], "fut": ["reiré", "reirás", "reirá", "reiremos", "reiréis", "reirán"], "cond": ["reiría", "reirías", "reiría", "reiríamos", "reiríais", "reirían"], "subj": ["ría", "rías", "ría", "riamos", "riais", "rían"], "imp": [null, "ríe", "ría", "riamos", "reíd", "rían"] },
        "irr": { "pres": [0, 1, 2, 3, 5], "indef": [1, 2, 3, 4, 5], "fut": [0, 1, 2, 3, 4, 5], "cond": [0, 1, 2, 3, 4, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5], "ger": true, "part": true }
      },
      "g74": {
        "inf": "llorar",
        "ger": "llorando",
        "part": "llorado",
        "t": { "pres": ["lloro", "lloras", "llora", "lloramos", "lloráis", "lloran"], "indef": ["lloré", "lloraste", "lloró", "lloramos", "llorasteis", "lloraron"], "imperf": ["lloraba", "llorabas", "lloraba", "llorábamos", "llorabais", "lloraban"], "fut": ["lloraré", "llorarás", "llorará", "lloraremos", "lloraréis", "llorarán"], "cond": ["lloraría", "llorarías", "lloraría", "lloraríamos", "lloraríais", "llorarían"], "subj": ["llore", "llores", "llore", "lloremos", "lloréis", "lloren"], "imp": [null, "llora", "llore", "lloremos", "llorad", "lloren"] },
        "irr": {}
      },
      "g75": {
        "inf": "intentar",
        "ger": "intentando",
        "part": "intentado",
        "t": { "pres": ["intento", "intentas", "intenta", "intentamos", "intentáis", "intentan"], "indef": ["intenté", "intentaste", "intentó", "intentamos", "intentasteis", "intentaron"], "imperf": ["intentaba", "intentabas", "intentaba", "intentábamos", "intentabais", "intentaban"], "fut": ["intentaré", "intentarás", "intentará", "intentaremos", "intentaréis", "intentarán"], "cond": ["intentaría", "intentarías", "intentaría", "intentaríamos", "intentaríais", "intentarían"], "subj": ["intente", "intentes", "intente", "intentemos", "intentéis", "intenten"], "imp": [null, "intenta", "intente", "intentemos", "intentad", "intenten"] },
        "irr": {}
      },
      "g76": {
        "inf": "mostrar",
        "ger": "mostrando",
        "part": "mostrado",
        "t": { "pres": ["muestro", "muestras", "muestra", "mostramos", "mostráis", "muestran"], "indef": ["mostré", "mostraste", "mostró", "mostramos", "mostrasteis", "mostraron"], "imperf": ["mostraba", "mostrabas", "mostraba", "mostrábamos", "mostrabais", "mostraban"], "fut": ["mostraré", "mostrarás", "mostrará", "mostraremos", "mostraréis", "mostrarán"], "cond": ["mostraría", "mostrarías", "mostraría", "mostraríamos", "mostraríais", "mostrarían"], "subj": ["muestre", "muestres", "muestre", "mostremos", "mostréis", "muestren"], "imp": [null, "muestra", "muestre", "mostremos", "mostrad", "muestren"] },
        "irr": { "pres": [0, 1, 2, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5] }
      },
      "g77": {
        "inf": "explicar",
        "ger": "explicando",
        "part": "explicado",
        "t": { "pres": ["explico", "explicas", "explica", "explicamos", "explicáis", "explican"], "indef": ["expliqué", "explicaste", "explicó", "explicamos", "explicasteis", "explicaron"], "imperf": ["explicaba", "explicabas", "explicaba", "explicábamos", "explicabais", "explicaban"], "fut": ["explicaré", "explicarás", "explicará", "explicaremos", "explicaréis", "explicarán"], "cond": ["explicaría", "explicarías", "explicaría", "explicaríamos", "explicaríais", "explicarían"], "subj": ["explique", "expliques", "explique", "expliquemos", "expliquéis", "expliquen"], "imp": [null, "explica", "explique", "expliquemos", "explicad", "expliquen"] },
        "irr": { "indef": [0], "subj": [0, 1, 2, 3, 4, 5], "imp": [2, 3, 5] }
      },
      "g78": {
        "inf": "usar",
        "ger": "usando",
        "part": "usado",
        "t": { "pres": ["uso", "usas", "usa", "usamos", "usáis", "usan"], "indef": ["usé", "usaste", "usó", "usamos", "usasteis", "usaron"], "imperf": ["usaba", "usabas", "usaba", "usábamos", "usabais", "usaban"], "fut": ["usaré", "usarás", "usará", "usaremos", "usaréis", "usarán"], "cond": ["usaría", "usarías", "usaría", "usaríamos", "usaríais", "usarían"], "subj": ["use", "uses", "use", "usemos", "uséis", "usen"], "imp": [null, "usa", "use", "usemos", "usad", "usen"] },
        "irr": {}
      },
      "g79": {
        "inf": "mirar",
        "ger": "mirando",
        "part": "mirado",
        "t": { "pres": ["miro", "miras", "mira", "miramos", "miráis", "miran"], "indef": ["miré", "miraste", "miró", "miramos", "mirasteis", "miraron"], "imperf": ["miraba", "mirabas", "miraba", "mirábamos", "mirabais", "miraban"], "fut": ["miraré", "mirarás", "mirará", "miraremos", "miraréis", "mirarán"], "cond": ["miraría", "mirarías", "miraría", "miraríamos", "miraríais", "mirarían"], "subj": ["mire", "mires", "mire", "miremos", "miréis", "miren"], "imp": [null, "mira", "mire", "miremos", "mirad", "miren"] },
        "irr": {}
      },
      "g80": {
        "inf": "escuchar",
        "ger": "escuchando",
        "part": "escuchado",
        "t": { "pres": ["escucho", "escuchas", "escucha", "escuchamos", "escucháis", "escuchan"], "indef": ["escuché", "escuchaste", "escuchó", "escuchamos", "escuchasteis", "escucharon"], "imperf": ["escuchaba", "escuchabas", "escuchaba", "escuchábamos", "escuchabais", "escuchaban"], "fut": ["escucharé", "escucharás", "escuchará", "escucharemos", "escucharéis", "escucharán"], "cond": ["escucharía", "escucharías", "escucharía", "escucharíamos", "escucharíais", "escucharían"], "subj": ["escuche", "escuches", "escuche", "escuchemos", "escuchéis", "escuchen"], "imp": [null, "escucha", "escuche", "escuchemos", "escuchad", "escuchen"] },
        "irr": {}
      },
      "g81": {
        "inf": "sentir",
        "ger": "sintiendo",
        "part": "sentido",
        "t": { "pres": ["siento", "sientes", "siente", "sentimos", "sentís", "sienten"], "indef": ["sentí", "sentiste", "sintió", "sentimos", "sentisteis", "sintieron"], "imperf": ["sentía", "sentías", "sentía", "sentíamos", "sentíais", "sentían"], "fut": ["sentiré", "sentirás", "sentirá", "sentiremos", "sentiréis", "sentirán"], "cond": ["sentiría", "sentirías", "sentiría", "sentiríamos", "sentiríais", "sentirían"], "subj": ["sienta", "sientas", "sienta", "sintamos", "sintáis", "sientan"], "imp": [null, "siente", "sienta", "sintamos", "sentid", "sientan"] },
        "irr": { "pres": [0, 1, 2, 5], "indef": [2, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5], "ger": true }
      },
      "g82": {
        "inf": "oler",
        "ger": "oliendo",
        "part": "olido",
        "t": { "pres": ["huelo", "hueles", "huele", "olemos", "oléis", "huelen"], "indef": ["olí", "oliste", "olió", "olimos", "olisteis", "olieron"], "imperf": ["olía", "olías", "olía", "olíamos", "olíais", "olían"], "fut": ["oleré", "olerás", "olerá", "oleremos", "oleréis", "olerán"], "cond": ["olería", "olerías", "olería", "oleríamos", "oleríais", "olerían"], "subj": ["huela", "huelas", "huela", "olamos", "oláis", "huelan"], "imp": [null, "huele", "huela", "olamos", "oled", "huelan"] },
        "irr": { "pres": [0, 1, 2, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5] }
      },
      "g83": {
        "inf": "tocar",
        "ger": "tocando",
        "part": "tocado",
        "t": { "pres": ["toco", "tocas", "toca", "tocamos", "tocáis", "tocan"], "indef": ["toqué", "tocaste", "tocó", "tocamos", "tocasteis", "tocaron"], "imperf": ["tocaba", "tocabas", "tocaba", "tocábamos", "tocabais", "tocaban"], "fut": ["tocaré", "tocarás", "tocará", "tocaremos", "tocaréis", "tocarán"], "cond": ["tocaría", "tocarías", "tocaría", "tocaríamos", "tocaríais", "tocarían"], "subj": ["toque", "toques", "toque", "toquemos", "toquéis", "toquen"], "imp": [null, "toca", "toque", "toquemos", "tocad", "toquen"] },
        "irr": { "indef": [0], "subj": [0, 1, 2, 3, 4, 5], "imp": [2, 3, 5] }
      },
      "g84": {
        "inf": "pagar",
        "ger": "pagando",
        "part": "pagado",
        "t": { "pres": ["pago", "pagas", "paga", "pagamos", "pagáis", "pagan"], "indef": ["pagué", "pagaste", "pagó", "pagamos", "pagasteis", "pagaron"], "imperf": ["pagaba", "pagabas", "pagaba", "pagábamos", "pagabais", "pagaban"], "fut": ["pagaré", "pagarás", "pagará", "pagaremos", "pagaréis", "pagarán"], "cond": ["pagaría", "pagarías", "pagaría", "pagaríamos", "pagaríais", "pagarían"], "subj": ["pague", "pagues", "pague", "paguemos", "paguéis", "paguen"], "imp": [null, "paga", "pague", "paguemos", "pagad", "paguen"] },
        "irr": { "indef": [0], "subj": [0, 1, 2, 3, 4, 5], "imp": [2, 3, 5] }
      },
      "g85": {
        "inf": "contar",
        "ger": "contando",
        "part": "contado",
        "t": { "pres": ["cuento", "cuentas", "cuenta", "contamos", "contáis", "cuentan"], "indef": ["conté", "contaste", "contó", "contamos", "contasteis", "contaron"], "imperf": ["contaba", "contabas", "contaba", "contábamos", "contabais", "contaban"], "fut": ["contaré", "contarás", "contará", "contaremos", "contaréis", "contarán"], "cond": ["contaría", "contarías", "contaría", "contaríamos", "contaríais", "contarían"], "subj": ["cuente", "cuentes", "cuente", "contemos", "contéis", "cuenten"], "imp": [null, "cuenta", "cuente", "contemos", "contad", "cuenten"] },
        "irr": { "pres": [0, 1, 2, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5] }
      },
      "g86": {
        "inf": "cambiar",
        "ger": "cambiando",
        "part": "cambiado",
        "t": { "pres": ["cambio", "cambias", "cambia", "cambiamos", "cambiáis", "cambian"], "indef": ["cambié", "cambiaste", "cambió", "cambiamos", "cambiasteis", "cambiaron"], "imperf": ["cambiaba", "cambiabas", "cambiaba", "cambiábamos", "cambiabais", "cambiaban"], "fut": ["cambiaré", "cambiarás", "cambiará", "cambiaremos", "cambiaréis", "cambiarán"], "cond": ["cambiaría", "cambiarías", "cambiaría", "cambiaríamos", "cambiaríais", "cambiarían"], "subj": ["cambie", "cambies", "cambie", "cambiemos", "cambiéis", "cambien"], "imp": [null, "cambia", "cambie", "cambiemos", "cambiad", "cambien"] },
        "irr": {}
      },
      "g87": {
        "inf": "mover",
        "ger": "moviendo",
        "part": "movido",
        "t": { "pres": ["muevo", "mueves", "mueve", "movemos", "movéis", "mueven"], "indef": ["moví", "moviste", "movió", "movimos", "movisteis", "movieron"], "imperf": ["movía", "movías", "movía", "movíamos", "movíais", "movían"], "fut": ["moveré", "moverás", "moverá", "moveremos", "moveréis", "moverán"], "cond": ["movería", "moverías", "movería", "moveríamos", "moveríais", "moverían"], "subj": ["mueva", "muevas", "mueva", "movamos", "mováis", "muevan"], "imp": [null, "mueve", "mueva", "movamos", "moved", "muevan"] },
        "irr": { "pres": [0, 1, 2, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5] }
      },
      "g88": {
        "inf": "parar",
        "ger": "parando",
        "part": "parado",
        "t": { "pres": ["paro", "paras", "para", "paramos", "paráis", "paran"], "indef": ["paré", "paraste", "paró", "paramos", "parasteis", "pararon"], "imperf": ["paraba", "parabas", "paraba", "parábamos", "parabais", "paraban"], "fut": ["pararé", "pararás", "parará", "pararemos", "pararéis", "pararán"], "cond": ["pararía", "pararías", "pararía", "pararíamos", "pararíais", "pararían"], "subj": ["pare", "pares", "pare", "paremos", "paréis", "paren"], "imp": [null, "para", "pare", "paremos", "parad", "paren"] },
        "irr": {}
      },
      "g89": {
        "inf": "continuar",
        "ger": "continuando",
        "part": "continuado",
        "t": { "pres": ["continúo", "continúas", "continúa", "continuamos", "continuáis", "continúan"], "indef": ["continué", "continuaste", "continuó", "continuamos", "continuasteis", "continuaron"], "imperf": ["continuaba", "continuabas", "continuaba", "continuábamos", "continuabais", "continuaban"], "fut": ["continuaré", "continuarás", "continuará", "continuaremos", "continuaréis", "continuarán"], "cond": ["continuaría", "continuarías", "continuaría", "continuaríamos", "continuaríais", "continuarían"], "subj": ["continúe", "continúes", "continúe", "continuemos", "continuéis", "continúen"], "imp": [null, "continúa", "continúe", "continuemos", "continuad", "continúen"] },
        "irr": { "pres": [0, 1, 2, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5] }
      },
      "g90": {
        "inf": "enviar",
        "ger": "enviando",
        "part": "enviado",
        "t": { "pres": ["envío", "envías", "envía", "enviamos", "enviáis", "envían"], "indef": ["envié", "enviaste", "envió", "enviamos", "enviasteis", "enviaron"], "imperf": ["enviaba", "enviabas", "enviaba", "enviábamos", "enviabais", "enviaban"], "fut": ["enviaré", "enviarás", "enviará", "enviaremos", "enviaréis", "enviarán"], "cond": ["enviaría", "enviarías", "enviaría", "enviaríamos", "enviaríais", "enviarían"], "subj": ["envíe", "envíes", "envíe", "enviemos", "enviéis", "envíen"], "imp": [null, "envía", "envíe", "enviemos", "enviad", "envíen"] },
        "irr": { "pres": [0, 1, 2, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5] }
      },
      "g91": {
        "inf": "recibir",
        "ger": "recibiendo",
        "part": "recibido",
        "t": { "pres": ["recibo", "recibes", "recibe", "recibimos", "recibís", "reciben"], "indef": ["recibí", "recibiste", "recibió", "recibimos", "recibisteis", "recibieron"], "imperf": ["recibía", "recibías", "recibía", "recibíamos", "recibíais", "recibían"], "fut": ["recibiré", "recibirás", "recibirá", "recibiremos", "recibiréis", "recibirán"], "cond": ["recibiría", "recibirías", "recibiría", "recibiríamos", "recibiríais", "recibirían"], "subj": ["reciba", "recibas", "reciba", "recibamos", "recibáis", "reciban"], "imp": [null, "recibe", "reciba", "recibamos", "recibid", "reciban"] },
        "irr": {}
      },
      "g92": {
        "inf": "compartir",
        "ger": "compartiendo",
        "part": "compartido",
        "t": { "pres": ["comparto", "compartes", "comparte", "compartimos", "compartís", "comparten"], "indef": ["compartí", "compartiste", "compartió", "compartimos", "compartisteis", "compartieron"], "imperf": ["compartía", "compartías", "compartía", "compartíamos", "compartíais", "compartían"], "fut": ["compartiré", "compartirás", "compartirá", "compartiremos", "compartiréis", "compartirán"], "cond": ["compartiría", "compartirías", "compartiría", "compartiríamos", "compartiríais", "compartirían"], "subj": ["comparta", "compartas", "comparta", "compartamos", "compartáis", "compartan"], "imp": [null, "comparte", "comparta", "compartamos", "compartid", "compartan"] },
        "irr": {}
      },
      "g93": {
        "inf": "perder",
        "ger": "perdiendo",
        "part": "perdido",
        "t": { "pres": ["pierdo", "pierdes", "pierde", "perdemos", "perdéis", "pierden"], "indef": ["perdí", "perdiste", "perdió", "perdimos", "perdisteis", "perdieron"], "imperf": ["perdía", "perdías", "perdía", "perdíamos", "perdíais", "perdían"], "fut": ["perderé", "perderás", "perderá", "perderemos", "perderéis", "perderán"], "cond": ["perdería", "perderías", "perdería", "perderíamos", "perderíais", "perderían"], "subj": ["pierda", "pierdas", "pierda", "perdamos", "perdáis", "pierdan"], "imp": [null, "pierde", "pierda", "perdamos", "perded", "pierdan"] },
        "irr": { "pres": [0, 1, 2, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5] }
      },
      "g94": {
        "inf": "ganar",
        "ger": "ganando",
        "part": "ganado",
        "t": { "pres": ["gano", "ganas", "gana", "ganamos", "ganáis", "ganan"], "indef": ["gané", "ganaste", "ganó", "ganamos", "ganasteis", "ganaron"], "imperf": ["ganaba", "ganabas", "ganaba", "ganábamos", "ganabais", "ganaban"], "fut": ["ganaré", "ganarás", "ganará", "ganaremos", "ganaréis", "ganarán"], "cond": ["ganaría", "ganarías", "ganaría", "ganaríamos", "ganaríais", "ganarían"], "subj": ["gane", "ganes", "gane", "ganemos", "ganéis", "ganen"], "imp": [null, "gana", "gane", "ganemos", "ganad", "ganen"] },
        "irr": {}
      },
      "g95": {
        "inf": "construir",
        "ger": "construyendo",
        "part": "construido",
        "t": { "pres": ["construyo", "construyes", "construye", "construimos", "construís", "construyen"], "indef": ["construí", "construiste", "construyó", "construimos", "construisteis", "construyeron"], "imperf": ["construía", "construías", "construía", "construíamos", "construíais", "construían"], "fut": ["construiré", "construirás", "construirá", "construiremos", "construiréis", "construirán"], "cond": ["construiría", "construirías", "construiría", "construiríamos", "construiríais", "construirían"], "subj": ["construya", "construyas", "construya", "construyamos", "construyáis", "construyan"], "imp": [null, "construye", "construya", "construyamos", "construid", "construyan"] },
        "irr": { "pres": [0, 1, 2, 5], "indef": [2, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5], "ger": true }
      },
      "g96": {
        "inf": "destruir",
        "ger": "destruyendo",
        "part": "destruido",
        "t": { "pres": ["destruyo", "destruyes", "destruye", "destruimos", "destruís", "destruyen"], "indef": ["destruí", "destruiste", "destruyó", "destruimos", "destruisteis", "destruyeron"], "imperf": ["destruía", "destruías", "destruía", "destruíamos", "destruíais", "destruían"], "fut": ["destruiré", "destruirás", "destruirá", "destruiremos", "destruiréis", "destruirán"], "cond": ["destruiría", "destruirías", "destruiría", "destruiríamos", "destruiríais", "destruirían"], "subj": ["destruya", "destruyas", "destruya", "destruyamos", "destruyáis", "destruyan"], "imp": [null, "destruye", "destruya", "destruyamos", "destruid", "destruyan"] },
        "irr": { "pres": [0, 1, 2, 5], "indef": [2, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5], "ger": true }
      },
      "g97": {
        "inf": "reparar",
        "ger": "reparando",
        "part": "reparado",
        "t": { "pres": ["reparo", "reparas", "repara", "reparamos", "reparáis", "reparan"], "indef": ["reparé", "reparaste", "reparó", "reparamos", "reparasteis", "repararon"], "imperf": ["reparaba", "reparabas", "reparaba", "reparábamos", "reparabais", "reparaban"], "fut": ["repararé", "repararás", "reparará", "repararemos", "repararéis", "repararán"], "cond": ["repararía", "repararías", "repararía", "repararíamos", "repararíais", "repararían"], "subj": ["repare", "repares", "repare", "reparemos", "reparéis", "reparen"], "imp": [null, "repara", "repare", "reparemos", "reparad", "reparen"] },
        "irr": {}
      },
      "g98": {
        "inf": "lavar",
        "ger": "lavando",
        "part": "lavado",
        "t": { "pres": ["lavo", "lavas", "lava", "lavamos", "laváis", "lavan"], "indef": ["lavé", "lavaste", "lavó", "lavamos", "lavasteis", "lavaron"], "imperf": ["lavaba", "lavabas", "lavaba", "lavábamos", "lavabais", "lavaban"], "fut": ["lavaré", "lavarás", "lavará", "lavaremos", "lavaréis", "lavarán"], "cond": ["lavaría", "lavarías", "lavaría", "lavaríamos", "lavaríais", "lavarían"], "subj": ["lave", "laves", "lave", "lavemos", "lavéis", "laven"], "imp": [null, "lava", "lave", "lavemos", "lavad", "laven"] },
        "irr": {}
      },
      "g99": {
        "inf": "secar",
        "ger": "secando",
        "part": "secado",
        "t": { "pres": ["seco", "secas", "seca", "secamos", "secáis", "secan"], "indef": ["sequé", "secaste", "secó", "secamos", "secasteis", "secaron"], "imperf": ["secaba", "secabas", "secaba", "secábamos", "secabais", "secaban"], "fut": ["secaré", "secarás", "secará", "secaremos", "secaréis", "secarán"], "cond": ["secaría", "secarías", "secaría", "secaríamos", "secaríais", "secarían"], "subj": ["seque", "seques", "seque", "sequemos", "sequéis", "sequen"], "imp": [null, "seca", "seque", "sequemos", "secad", "sequen"] },
        "irr": { "indef": [0], "subj": [0, 1, 2, 3, 4, 5], "imp": [2, 3, 5] }
      },
      "g100": {
        "inf": "dibujar",
        "ger": "dibujando",
        "part": "dibujado",
        "t": { "pres": ["dibujo", "dibujas", "dibuja", "dibujamos", "dibujáis", "dibujan"], "indef": ["dibujé", "dibujaste", "dibujó", "dibujamos", "dibujasteis", "dibujaron"], "imperf": ["dibujaba", "dibujabas", "dibujaba", "dibujábamos", "dibujabais", "dibujaban"], "fut": ["dibujaré", "dibujarás", "dibujará", "dibujaremos", "dibujaréis", "dibujarán"], "cond": ["dibujaría", "dibujarías", "dibujaría", "dibujaríamos", "dibujaríais", "dibujarían"], "subj": ["dibuje", "dibujes", "dibuje", "dibujemos", "dibujéis", "dibujen"], "imp": [null, "dibuja", "dibuje", "dibujemos", "dibujad", "dibujen"] },
        "irr": {}
      },
      "g101": {
        "inf": "pintar",
        "ger": "pintando",
        "part": "pintado",
        "t": { "pres": ["pinto", "pintas", "pinta", "pintamos", "pintáis", "pintan"], "indef": ["pinté", "pintaste", "pintó", "pintamos", "pintasteis", "pintaron"], "imperf": ["pintaba", "pintabas", "pintaba", "pintábamos", "pintabais", "pintaban"], "fut": ["pintaré", "pintarás", "pintará", "pintaremos", "pintaréis", "pintarán"], "cond": ["pintaría", "pintarías", "pintaría", "pintaríamos", "pintaríais", "pintarían"], "subj": ["pinte", "pintes", "pinte", "pintemos", "pintéis", "pinten"], "imp": [null, "pinta", "pinte", "pintemos", "pintad", "pinten"] },
        "irr": {}
      },
      "g102": {
        "inf": "viajar",
        "ger": "viajando",
        "part": "viajado",
        "t": { "pres": ["viajo", "viajas", "viaja", "viajamos", "viajáis", "viajan"], "indef": ["viajé", "viajaste", "viajó", "viajamos", "viajasteis", "viajaron"], "imperf": ["viajaba", "viajabas", "viajaba", "viajábamos", "viajabais", "viajaban"], "fut": ["viajaré", "viajarás", "viajará", "viajaremos", "viajaréis", "viajarán"], "cond": ["viajaría", "viajarías", "viajaría", "viajaríamos", "viajaríais", "viajarían"], "subj": ["viaje", "viajes", "viaje", "viajemos", "viajéis", "viajen"], "imp": [null, "viaja", "viaje", "viajemos", "viajad", "viajen"] },
        "irr": {}
      },
      "g103": {
        "inf": "llegar",
        "ger": "llegando",
        "part": "llegado",
        "t": { "pres": ["llego", "llegas", "llega", "llegamos", "llegáis", "llegan"], "indef": ["llegué", "llegaste", "llegó", "llegamos", "llegasteis", "llegaron"], "imperf": ["llegaba", "llegabas", "llegaba", "llegábamos", "llegabais", "llegaban"], "fut": ["llegaré", "llegarás", "llegará", "llegaremos", "llegaréis", "llegarán"], "cond": ["llegaría", "llegarías", "llegaría", "llegaríamos", "llegaríais", "llegarían"], "subj": ["llegue", "llegues", "llegue", "lleguemos", "lleguéis", "lleguen"], "imp": [null, "llega", "llegue", "lleguemos", "llegad", "lleguen"] },
        "irr": { "indef": [0], "subj": [0, 1, 2, 3, 4, 5], "imp": [2, 3, 5] }
      },
      "g104": {
        "inf": "salir",
        "ger": "saliendo",
        "part": "salido",
        "t": { "pres": ["salgo", "sales", "sale", "salimos", "salís", "salen"], "indef": ["salí", "saliste", "salió", "salimos", "salisteis", "salieron"], "imperf": ["salía", "salías", "salía", "salíamos", "salíais", "salían"], "fut": ["saldré", "saldrás", "saldrá", "saldremos", "saldréis", "saldrán"], "cond": ["saldría", "saldrías", "saldría", "saldríamos", "saldríais", "saldrían"], "subj": ["salga", "salgas", "salga", "salgamos", "salgáis", "salgan"], "imp": [null, "sal", "salga", "salgamos", "salid", "salgan"] },
        "irr": { "pres": [0], "fut": [0, 1, 2, 3, 4, 5], "cond": [0, 1, 2, 3, 4, 5], "subj": [0, 1, 2, 3, 4, 5], "imp": [1, 2, 3, 5] }
      },
      "g105": {
        "inf": "quedarse",
        "ger": "quedándose",
        "part": "quedado",
        "t": { "pres": ["me quedo", "te quedas", "se queda", "nos quedamos", "os quedáis", "se quedan"], "indef": ["me quedé", "te quedaste", "se quedó", "nos quedamos", "os quedasteis", "se quedaron"], "imperf": ["me quedaba", "te quedabas", "se quedaba", "nos quedábamos", "os quedabais", "se quedaban"], "fut": ["me quedaré", "te quedarás", "se quedará", "nos quedaremos", "os quedaréis", "se quedarán"], "cond": ["me quedaría", "te quedarías", "se quedaría", "nos quedaríamos", "os quedaríais", "se quedarían"], "subj": ["me quede", "te quedes", "se quede", "nos quedemos", "os quedéis", "se queden"], "imp": [null, "quédate", "quédese", "quedémonos", "quedaos", "quédense"] },
        "irr": {},
        "refl": true
      },
      "g106": {
        "inf": "volver",
        "ger": "volviendo",
        "part": "vuelto",
        "t": { "pres": ["vuelvo", "vuelves", "vuelve", "volvemos", "volvéis", "vuelven"], "indef": ["volví", "volviste", "volvió", "volvimos", "volvisteis", "volvieron"], "imperf": ["volvía", "volvías", "volvía", "volvíamos", "volvíais", "volvían"], "fut": ["volveré", "volverás", "volverá", "volveremos", "volveréis", "volverán"], "cond": ["volvería", "volverías", "volvería", "volveríamos", "volveríais", "volverían"], "subj": ["vuelva", "vuelvas", "vuelva", "volvamos", "volváis", "vuelvan"], "imp": [null, "vuelve", "vuelva", "volvamos", "volved", "vuelvan"] },
        "irr": { "pres": [0, 1, 2, 5], "subj": [0, 1, 2, 5], "imp": [1, 2, 5], "part": true }
      }
    },
    "aux": {
      "haber": {
        "inf": "haber",
        "ger": "habiendo",
        "part": "habido",
        "t": { "pres": ["he", "has", "ha", "hemos", "habéis", "han"], "indef": ["hube", "hubiste", "hubo", "hubimos", "hubisteis", "hubieron"], "imperf": ["había", "habías", "había", "habíamos", "habíais", "habían"], "fut": ["habré", "habrás", "habrá", "habremos", "habréis", "habrán"], "cond": ["habría", "habrías", "habría", "habríamos", "habríais", "habrían"], "subj": ["haya", "hayas", "haya", "hayamos", "hayáis", "hayan"] },
        "irr": { "pres": [0, 1, 2, 3, 5], "indef": [0, 1, 2, 3, 4, 5], "fut": [0, 1, 2, 3, 4, 5], "cond": [0, 1, 2, 3, 4, 5], "subj": [0, 1, 2, 3, 4, 5] }
      }
    }
  }
};
