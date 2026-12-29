// Proef van Kordis: de kennisbank voor iemand die via een leverancier werkt (Anna Bakker).
// Wordt geladen door anna/help.html, voor help.js. Volgt de schermen in anna/.
window.KB = {
  rol: 'anna',
  intro: 'Alles over Kordis, uitgelegd voor jou als je via een leverancier werkt. Je leest hier wat elk scherm doet, wat elke knop doet, en wie wat van je ziet.',
  start: ['wat-is-kordis', 'vraag-beantwoorden', 'wie-ziet-wat', 'twee-leveranciers', 'document-tekenen'],
  cats: [
    { id: 'begin', titel: 'Zo werkt Kordis voor jou', icon: 'start', kort: 'Wat Kordis doet, wat je ziet en wat niet.' },
    { id: 'vragen', titel: 'Vragen van je leverancier', icon: 'ask', kort: 'Een vraag lezen, beantwoorden en wat er daarna gebeurt.' },
    { id: 'klussen', titel: 'Je klussen', icon: 'jobs', kort: 'Waar je bent ingepland, en afmelden als het niet lukt.' },
    { id: 'agenda', titel: 'Je agenda', icon: 'plan', kort: 'Je dagen, je blokkades en je eigen agenda koppelen.' },
    { id: 'tekenen', titel: 'Documenten tekenen', icon: 'sign', kort: 'Een RI&amp;E of veiligheidsinstructie lezen en tekenen.' },
    { id: 'paspoort', titel: 'Je paspoort', icon: 'passport', kort: 'Je certificaten, zoals een VCA, en wie ze ziet.' },
    { id: 'berichten', titel: 'Berichten', icon: 'msg', kort: 'Praten met je leveranciers en de groep van een klus.' },
    { id: 'meldingen', titel: 'Meldingen', icon: 'bell', kort: 'De bel, Meldingen en wat je per mail krijgt.' },
    { id: 'leveranciers', titel: 'Werken voor twee leveranciers', icon: 'crew', kort: 'Een account voor Vlad Crew en Licht &amp; Klank samen.' },
    { id: 'zzp', titel: 'Ook als zzp\'er werken', icon: 'terms', kort: 'Een onderneming erbij, met hetzelfde account.' },
    { id: 'account', titel: 'Account en privacy', icon: 'settings', kort: 'Je gegevens, je privacy en je account verwijderen.' }
  ],
  arts: [

    // ---------- Zo werkt Kordis voor jou ----------
    { id: 'wat-is-kordis', cat: 'begin', titel: 'Wat Kordis voor jou doet', kort: 'Waarom je een eigen account hebt, terwijl je via een leverancier werkt.',
      scherm: 'startpunt',
      woorden: 'beginnen uitleg wat is kordis account leverancier loonlijst crew waarom eerste keer',
      blok: [
        ['p', 'Kordis is een dienst voor de evenementensector. Bedrijven vragen mensen voor een project, en leggen vast hoe ze samenwerken. Kordis legt vast en oordeelt niet.'],
        ['p', 'Jij werkt via een <b>leverancier</b>: een bedrijf dat mensen levert aan andere bedrijven. Je staat bij die leverancier op de loonlijst. Je eigen account in Kordis heb je zodat je vragen kunt beantwoorden, je klussen en je agenda ziet, documenten kunt tekenen en je certificaten zelf bijhoudt.'],
        ['h', 'Wie is wie'],
        ['tabel', [
          ['Je leverancier', 'Het bedrijf waar je op de loonlijst staat. Hij vraagt je voor klussen en zet je erop. Je contact daar is je vaste aanspreekpunt.'],
          ['Het bedrijf', 'Het bedrijf van het project, bijvoorbeeld Meers EventSupport of Podium Oost. Het vraagt mensen aan je leverancier en kiest uit de namen die hij stuurt.'],
          ['Jij', 'Je zegt per shift of je kunt, je komt op klussen, en je tekent wat het project van iedereen vraagt.']
        ]],
        ['h', 'Alles loopt via je leverancier'],
        ['p', 'Een vraag, een klus, een wijziging van een tijd en een document om te tekenen: je krijgt het van je leverancier. Het bedrijf stuurt je niets rechtstreeks. Je contact, ook op de dag zelf, is je leverancier.'],
        ['vb', 'Anna staat bij Vlad Crew op de loonlijst, met Alexandra Vlad als contact. Meers EventSupport vraagt Vlad Crew om mensen voor Festival Zuid. Alexandra vraagt Anna of ze kan. Anna zegt ja, Alexandra stuurt haar naam naar Meers, en Meers kiest.'],
        ['tip', 'Je betaalt niets voor Kordis. Wat je verdient, spreek je af met je leverancier, buiten Kordis.']
      ],
      zie: ['startpunt', 'wat-je-niet-ziet', 'wie-ziet-wat'] },

    { id: 'startpunt', cat: 'begin', titel: 'Je Startpunt', kort: 'Het eerste scherm: wat op je wacht en je komende week.',
      scherm: 'startpunt',
      woorden: 'startpunt home begin overzicht dashboard week wat op je wacht contacten',
      blok: [
        ['p', 'Het Startpunt is het eerste scherm na het inloggen. Het laat zien wat je nu moet doen en wat er de komende week staat. Er staan geen prijzen en geen cijfers van bedrijven.'],
        ['h', 'Wat erop staat'],
        ['tabel', [
          ['De balk bovenaan', 'De vraag die het eerst een antwoord nodig heeft, met <b>Antwoorden</b>.'],
          ['Wat op je wacht', 'Direct onder de balk: alles wat je moet doen. Elke regel heeft een knop die het meteen opent: <b>Antwoorden</b>, <b>Tekenen</b> of <b>Toevoegen</b>. Is het gedaan, dan verdwijnt de regel.'],
          ['Open vragen', 'Hoeveel vragen van je leveranciers nog op je antwoord wachten.'],
          ['Ja gezegd', 'Hoeveel shifts je ja op zei waarvoor het bedrijf nog kiest.'],
          ['Komende klussen', 'Hoeveel klussen er komen waarop je staat.'],
          ['Je volgende week', 'Je dagen, met Vast, Ja gezegd en Bezet. Daaronder welke eigen agenda meetelt en wanneer die is bijgewerkt.'],
          ['Waar je ja op zei', 'De projecten waar je ja op zei, en via welke leverancier.'],
          ['Je contacten', 'Je contact bij elke leverancier, met telefoonnummer en <b>Bericht sturen</b>, dat meteen het gesprek opent.']
        ]],
        ['p', '<b>Naar je agenda</b> rechtsboven opent je hele agenda.'],
        ['vb', 'Op maandag 4 januari ziet Anna bovenaan: Alexandra vraagt of je kunt op Lowlands Opbouw, antwoord graag voor wo 6 jan. Bij Wat op je wacht staan ook de vraag van Joost voor Winterconcert, de RI&amp;E van Festival Zuid en haar VCA.']
      ],
      zie: ['vraag-beantwoorden', 'agenda-lezen', 'menu'] },

    { id: 'menu', cat: 'begin', titel: 'Het menu en waar je wat vindt', kort: 'Welke schermen je hebt, en wat elk scherm doet.',
      woorden: 'menu navigatie zijbalk schermen vinden zoeken help instellingen uitloggen bel account',
      blok: [
        ['p', 'Links staat het menu. Je hebt minder schermen dan een bedrijf of een leverancier, omdat jij alleen je eigen werk regelt.'],
        ['tabel', [
          ['Startpunt', 'Wat op je wacht en je komende week.'],
          ['Uitvragen', 'De vragen van je leveranciers of je kunt. Het getal is hoeveel er op je antwoord wachten.'],
          ['Klussen', 'De klussen waar je leverancier je op zette.'],
          ['Agenda', 'Al je dagen op een plek, en je blokkades.'],
          ['Paspoort', 'Je certificaten.'],
          ['Berichten', 'Gesprekken met je leveranciers en de groepen van je klussen.'],
          ['Te ondertekenen', 'Documenten van een project die je moet lezen en tekenen.'],
          ['Help', 'Deze uitleg.'],
          ['Instellingen', 'Je account, meldingen, agenda koppelen en privacy.']
        ]],
        ['h', 'Bovenaan'],
        ['lijst', [
          'De <b>bel</b> opent je nieuwste meldingen. Het getal is hoeveel je nog niet las.',
          'Het <b>rondje met je letters</b> opent Instellingen, Account en Uitloggen.'
        ]],
        ['tip', 'Opdrachtgevers, Voorwaarden en Dossiers heb je niet. Die horen bij iemand die zelf onderneemt. Ga je ook als zzp\'er werken, dan komen Opdrachtgevers en Voorwaarden erbij.']
      ],
      zie: ['startpunt', 'meldingen-bel', 'ook-zzp'] },

    { id: 'wat-je-niet-ziet', cat: 'begin', titel: 'Wat je niet ziet en niet kunt, en waarom', kort: 'Geen prijs, geen dossier, geen opdrachtbevestiging en geen projectchat.',
      woorden: 'prijs geld loon tarief dossier opdrachtbevestiging chat project niet zien waarom ontbreekt',
      blok: [
        ['p', 'Omdat je op de loonlijst staat, regelt je leverancier de afspraken met het bedrijf. Daarom zie je een paar dingen niet die een zzp\'er wel ziet.'],
        ['tabel', [
          ['Geen prijs', 'Je ziet niet wat het bedrijf aan je leverancier betaalt. Je loon spreek je met je leverancier af, buiten Kordis.'],
          ['Geen voorwaarden', 'Je hebt geen eigen voorwaarden en je houdt geen dagen vast. Je ja geldt tot je leverancier laat weten of je gaat.'],
          ['Geen dossier', 'Een dossier legt vast hoe een bedrijf en een zzp\'er samenwerken. Jij hebt een arbeidscontract met je leverancier, dus er is geen dossier.'],
          ['Geen opdrachtbevestiging', 'Die tekent je leverancier met het bedrijf. Jij tekent alleen documenten van een project, zoals een RI&amp;E.'],
          ['Geen projectchat', 'Je zit niet in de chat van het project van het bedrijf. Wat daar staat, hoor je van je leverancier, in de groep van je klus.'],
          ['Geen andere mensen', 'Je ziet niet hoeveel mensen er nodig zijn, wie er nog meer gevraagd is of wie er verder op het project staat.']
        ]],
        ['vb', 'Bij Festival Zuid ziet Anna het project, de plaats, haar eigen shifts en wat ze moet tekenen. Wat Meers aan Vlad Crew betaalt en wie er van Meers op staat, ziet ze niet.']
      ],
      zie: ['wie-ziet-wat', 'wat-is-kordis', 'groep-klus'] },

    { id: 'wie-ziet-wat', cat: 'begin', titel: 'Wie ziet wat van jou', kort: 'Wat je leverancier, het bedrijf en je andere leverancier van je zien.',
      scherm: 'paspoort',
      woorden: 'privacy wie ziet zichtbaar delen agenda telefoon paspoort leverancier bedrijf anoniem',
      blok: [
        ['p', 'Kordis laat elke partij alleen zien wat die nodig heeft. Dit is het overzicht.'],
        ['h', 'Je leverancier ziet'],
        ['lijst', [
          'Je antwoord per shift, ook als je andere tijden voorstelt.',
          'Of je op een dag kunt. Niet waarom: niet wat er in je eigen agenda staat, niet je blokkades en niet je notities.',
          'Je paspoort, altijd. Kijken kan, erin schrijven niet.',
          'Of je een document van een project hebt getekend.',
          'Je telefoonnummer.',
          'Alleen zijn eigen klussen met jou. Niet dat je ook voor een andere leverancier werkt.'
        ]],
        ['h', 'Het bedrijf van het project ziet'],
        ['lijst', [
          'Je naam, als je leverancier die stuurt of met dat bedrijf deelt.',
          'Je paspoort, als je leverancier je naam met dat bedrijf deelt. Je kunt dat per bedrijf zelf uitzetten.',
          'Of je een document van het project hebt getekend, en je reden als je niet tekent.'
        ]],
        ['h', 'Niemand ziet'],
        ['lijst', [
          'De titels in je eigen agenda.',
          'Je blokkades en waarom je niet kunt.',
          'Of je een tweede leverancier hebt.'
        ]],
        ['vb', 'Joost zet Anna op Gala Noord, op ma 25 jan. Alexandra ziet in haar planning alleen dat Anna die dag niet kan. Ze ziet niet dat het om een klus van Licht &amp; Klank gaat.']
      ],
      zie: ['paspoort-delen', 'twee-leveranciers', 'agenda-lezen'] },

    { id: 'woorden', cat: 'begin', titel: 'Woorden en standen in Kordis', kort: 'Wat Ja gezegd, Ingepland, Vast en de andere standen betekenen.',
      woorden: 'woorden begrippen standen status betekenis uitleg ingepland vast doorgestuurd dit keer niet',
      blok: [
        ['p', 'In Kordis kom je steeds dezelfde woorden tegen. Zo lees je ze.'],
        ['tabel', [
          ['Vraag of uitvraag', 'Je leverancier vraagt of je kunt op een of meer shifts.'],
          ['Shift', 'Een blok werk op een dag, met een begin en een eind.'],
          ['Wacht op jouw antwoord', 'Je hebt de vraag nog niet beantwoord.'],
          ['Ja gezegd', 'Je zei ja. Het bedrijf kiest nog. Je ja geldt tot je leverancier laat weten of je gaat.'],
          ['Je naam is doorgestuurd', 'Je leverancier stuurde je naam naar het bedrijf. Het bedrijf kiest nog.'],
          ['Dit keer niet', 'Het bedrijf of je leverancier koos iemand anders. Je hoeft niets te doen.'],
          ['Ingepland', 'Je leverancier zette je op de klus. Het bedrijf bevestigt de planning nog.'],
          ['Vast', 'De planning is bevestigd. De klus gaat door zoals hij staat.'],
          ['Geweest', 'De klus is voorbij.'],
          ['Afgezegd', 'Je meldde je af, of de klus is geannuleerd.'],
          ['Bezet', 'Iets in je eigen agenda of een klus maakt je die dag of die tijd niet beschikbaar.'],
          ['Geblokkeerd', 'Je hebt zelf een dag dichtgezet.']
        ]]
      ],
      zie: ['uitvragen-lijst', 'klussen-lijst', 'agenda-lezen'] },

    // ---------- Vragen van je leverancier ----------
    { id: 'uitvragen-lijst', cat: 'vragen', titel: 'De lijst Uitvragen', kort: 'Open, Beantwoord en Afgerond, en wat er per vraag staat.',
      scherm: 'uitvragen',
      woorden: 'uitvragen vragen lijst open beantwoord afgerond tabs overzicht verzoek beschikbaarheid',
      blok: [
        ['p', 'Bij <b>Uitvragen</b> staan alle vragen van je leveranciers of je kunt. Elke vraag komt van je leverancier, ook als het project van een ander bedrijf is.'],
        ['h', 'De drie tabs'],
        ['tabel', [
          ['Open', 'Je leverancier wacht op je antwoord. Het getal is hoeveel er openstaan.'],
          ['Beantwoord', 'Je leverancier heeft je antwoord, en stuurde misschien je naam door. Het bedrijf kiest nog.'],
          ['Afgerond', 'Er is niets meer open. Bijvoorbeeld: het bedrijf koos iemand anders.']
        ]],
        ['h', 'Wat er per vraag staat'],
        ['lijst', [
          'Het project, voor welk bedrijf, via welke leverancier, de plaats en het aantal shifts.',
          'Per shift een blokje met de dag en de tijd. Na je antwoord staat er ja of nee in.',
          'Rechts de stand, en wanneer je leverancier het wil weten.',
          '<b>Antwoord graag snel</b> boven een vraag die bijna sluit.',
          '<b>Beantwoorden</b> of <b>Bekijken</b> opent de vraag.'
        ]],
        ['vb', 'Bij Open staan Winterconcert van Licht &amp; Klank (Joost wil het weten voor vr 8 jan) en Lowlands Opbouw van Vlad Crew (Alexandra wil het weten voor wo 6 jan). Bij Beantwoord staat Festival Zuid: Alexandra stuurde je naam voor vr 15 en za 16, Meers kiest nog.'],
        ['tip', 'Je ziet geen prijs en niet wie er nog meer gevraagd is.']
      ],
      zie: ['vraag-beantwoorden', 'na-je-antwoord', 'woorden'] },

    { id: 'vraag-beantwoorden', cat: 'vragen', titel: 'Een vraag beantwoorden', kort: 'Stap voor stap per shift ja, nee of andere tijden zeggen.',
      scherm: 'uitvraag',
      woorden: 'antwoorden beantwoorden ja nee kunnen beschikbaar reageren versturen vraag shift',
      blok: [
        ['p', 'Je leverancier vraagt of je kunt. Je antwoordt per shift. Je antwoord gaat naar je leverancier, niet naar het bedrijf.'],
        ['h', 'Zo doe je het'],
        ['stappen', [
          'Open de vraag via <b>Antwoorden</b> op je Startpunt, of via Uitvragen.',
          'Lees bovenaan wie het vraagt, voor welk project en tot wanneer je kunt antwoorden. Daaronder staat het bericht van je leverancier.',
          'Kies per shift <b>Ja</b>, <b>Nee</b> of <b>Andere tijden</b>. Klik je nog een keer op dezelfde knop, dan is je keuze weer weg.',
          'Wil je overal hetzelfde zeggen, gebruik dan <b>Alles ja</b> of <b>Alles nee</b>.',
          'Onderaan zie je hoeveel shifts je beantwoordde. Klik op <b>Antwoord versturen</b>.'
        ]],
        ['p', 'Je hoeft niet alles in een keer te doen. Heb je een shift beantwoord, dan kun je al versturen. De rest beantwoord je later met <b>Nu antwoorden</b>.'],
        ['h', 'Rechts: wat er al staat'],
        ['p', 'Naast de shifts zie je je agenda van die dagen: de shifts van deze vraag en wat er al in je eigen agenda staat.'],
        ['vb', 'Lowlands Opbouw heeft drie shifts, di 2 tot do 4 feb. Anna is op di en wo vrij, en zegt ja. Op do 4 feb moet ze om 13:00 weg. Ze kiest Andere tijden en vult 07:00 tot 12:30 in.'],
        ['let', 'Nee zeggen is gewoon. Je hoeft geen reden te geven.']
      ],
      zie: ['ja-nee-andere-tijden', 'agenda-hints', 'na-je-antwoord'] },

    { id: 'ja-nee-andere-tijden', cat: 'vragen', titel: 'Ja, nee of andere tijden', kort: 'Wat elke keuze betekent, en wat je leverancier ervan ziet.',
      scherm: 'uitvraag',
      woorden: 'ja nee andere tijden begin eind later beginnen eerder weg deels gedeeltelijk',
      blok: [
        ['p', 'Per shift heb je drie knoppen. Ja en Nee zijn even groot: er is geen goed of fout antwoord.'],
        ['tabel', [
          ['Ja', 'Je kunt de hele shift. Je leverancier kan je naam doorsturen.'],
          ['Nee', 'Je kunt niet. Je geeft geen reden. Na versturen staat er Je kon niet.'],
          ['Andere tijden', 'Je kunt een deel van de shift. Er openen twee velden, <b>Begin</b> en <b>Eind</b>. Eronder staat wat er gevraagd is.']
        ]],
        ['p', 'Een ja met andere tijden telt als ja. Na versturen staat er bijvoorbeeld: Ja, van 07:00 tot 12:30. Je leverancier ziet die tijden in je antwoord.'],
        ['vb', 'Op do 4 feb is gevraagd 07:00 tot 15:00. Anna vult in: Begin 07:00, Eind 12:30. Alexandra schreef haar al: zet dat er maar bij in je antwoord.']
      ],
      zie: ['vraag-beantwoorden', 'agenda-hints', 'antwoord-aanpassen'] },

    { id: 'agenda-hints', cat: 'vragen', titel: 'Je bent vrij of Botst met je agenda', kort: 'De aanwijzing onder elke shift, en wie die ziet.',
      scherm: 'uitvraag',
      woorden: 'vrij botst bezet conflict dubbel agenda aanwijzing icloud overlap',
      blok: [
        ['p', 'Onder elke shift staat een aanwijzing uit je agenda. Zo zie je meteen of het past.'],
        ['tabel', [
          ['Je bent vrij', 'Er staat op die tijd niets in je agenda.'],
          ['Botst met je eigen agenda', 'Er staat al iets. Je ziet de naam van de agenda en de tijd, bijvoorbeeld: iCloud, bezet van 13:00 tot 15:00.']
        ]],
        ['h', 'Wie het ziet'],
        ['p', 'Alleen jij ziet of je vrij bent of waarmee het botst. Je leverancier ziet je antwoord, en of je die dag bezet bent, maar niet wat er in je agenda staat.'],
        ['tip', 'Een aanwijzing is alleen een hulp. Jij beslist wat je antwoordt. Een botsing houdt je niet tegen om ja te zeggen.'],
        ['p', 'De aanwijzing werkt alleen als je je eigen agenda hebt gekoppeld.']
      ],
      zie: ['eigen-agenda-koppelen', 'ja-nee-andere-tijden', 'wie-ziet-wat'] },

    { id: 'na-je-antwoord', cat: 'vragen', titel: 'Wat er gebeurt na je antwoord', kort: 'Van je ja tot een klus, of tot Dit keer niet.',
      scherm: 'uitvraag',
      woorden: 'daarna na versturen wat nu doorgestuurd gekozen wachten bedrijf kiest dit keer niet',
      blok: [
        ['p', 'Na <b>Antwoord versturen</b> staat bovenaan: je leverancier heeft je antwoord. Per shift staat wat je zei.'],
        ['h', 'Zo gaat het verder'],
        ['stappen', [
          'Je leverancier krijgt je antwoord. Zei je ja, dan staat er per shift: je leverancier laat weten of je gaat.',
          'Je leverancier kiest of hij je naam doorstuurt naar het bedrijf. Doet hij dat, dan krijg je een melding en staat de vraag bij <b>Beantwoord</b> met Je naam is doorgestuurd. In je agenda staat de dag gestippeld.',
          'Het bedrijf kiest uit de namen.',
          'Kiest het bedrijf jou, dan zet je leverancier je op de klus. Je krijgt een melding, de klus staat bij Klussen en in je agenda.',
          'Kiest het bedrijf een ander, of stuurt je leverancier iemand anders, dan staat de vraag bij <b>Afgerond</b> met Dit keer niet.'
        ]],
        ['p', 'Zei je overal nee, dan staat er: je leverancier weet dat je niet kunt.'],
        ['vb', 'Bij Andre Rieu zei Anna ja op di 12 en wo 13 jan. Alexandra stuurde iemand anders. Bij Afgerond staat: Dit keer niet, Alexandra stuurde iemand anders.'],
        ['let', 'Je ja houdt je niet vast aan een datum. Hij geldt tot je leverancier laat weten of je gaat.']
      ],
      zie: ['antwoord-aanpassen', 'uitvragen-lijst', 'klussen-lijst'] },

    { id: 'antwoord-aanpassen', cat: 'vragen', titel: 'Je antwoord aanpassen', kort: 'Iets veranderd? Zo pas je je antwoord aan.',
      scherm: 'uitvraag',
      woorden: 'aanpassen wijzigen veranderen terugdraaien toch wel toch niet antwoord corrigeren',
      blok: [
        ['p', 'Na versturen staat bij elke shift <b>Antwoord aanpassen</b>. Bij een shift die je nog niet beantwoordde staat <b>Nu antwoorden</b>.'],
        ['stappen', [
          'Klik bij de shift op Antwoord aanpassen.',
          'Kies opnieuw Ja, Nee of Andere tijden.',
          'Klik op Antwoord versturen.'
        ]],
        ['h', 'Tot wanneer'],
        ['p', 'Aanpassen kan tot je leverancier je naam doorstuurt naar het bedrijf. Daarna stuur je je leverancier een bericht. Hij regelt het met het bedrijf.'],
        ['p', 'Sta je al op de klus, gebruik dan <b>Afmelden</b> of <b>Ik kan toch niet</b> bij de klus.']
      ],
      zie: ['bericht-sturen', 'afmelden', 'toch-niet'] },

    // ---------- Je klussen ----------
    { id: 'klussen-lijst', cat: 'klussen', titel: 'De lijst Klussen', kort: 'Komend, Geweest en Afgezegd, en filteren per leverancier.',
      scherm: 'klussen',
      woorden: 'klussen werk opdrachten lijst komend geweest afgezegd filter leverancier zoeken',
      blok: [
        ['p', 'Een klus is werk waar je leverancier je op zette, nadat het bedrijf koos. Een ja op een vraag is nog geen klus: die staat bij Uitvragen.'],
        ['h', 'De tabs'],
        ['tabel', [
          ['Komend', 'Klussen die nog komen. Het getal is hoeveel.'],
          ['Geweest', 'Klussen die voorbij zijn.'],
          ['Afgezegd', 'Klussen waarvoor je je afmeldde, of die zijn geannuleerd.']
        ]],
        ['h', 'Per klus'],
        ['p', 'Het project, voor welk bedrijf via welke leverancier, de plaats, je shifts en je rol. Rechts de stand. Geen prijs, geen loon, en niet wie er nog meer op staat.'],
        ['h', 'Zoeken en filteren'],
        ['lijst', [
          '<b>Zoek een project</b>: typ een deel van de naam.',
          '<b>Alle leveranciers</b>: kies Via Vlad Crew of Via Licht &amp; Klank om alleen die klussen te zien.'
        ]],
        ['p', 'Boven de lijst staat een balk als je nog ja zei op shifts waarvoor het bedrijf kiest, met <b>Naar Uitvragen</b>.'],
        ['vb', 'Bij Komend staat Gala Noord, via Licht &amp; Klank voor Expo Events, ma 25 jan, Vast. Bij Geweest staat Winterfair via Vlad Crew, met Klaar: Alexandra heeft je uren.']
      ],
      zie: ['klus-bekijken', 'woorden', 'na-je-antwoord'] },

    { id: 'klus-bekijken', cat: 'klussen', titel: 'Een klus bekijken', kort: 'Alles op het scherm van een klus, van je shifts tot de route.',
      scherm: 'klus',
      woorden: 'klus detail shifts tijden contact bellen route adres werkplek documenten certificaten',
      blok: [
        ['p', 'Klik op een klus om hem te openen. Bovenaan staan het project, de leverancier, het bedrijf, de plaats, de dagen en je rol, met de stand.'],
        ['h', 'Wat erop staat'],
        ['tabel', [
          ['Wat er nu van je gevraagd wordt', 'Wat je nog moet doen, zoals een document tekenen of een certificaat toevoegen, met een knop erbij.'],
          ['Je shifts', 'Per dag de tijden, wat je doet en waar. Per shift of hij al bevestigd is.'],
          ['Vlad Crew bij Festival Zuid', 'De groep van je leverancier op deze klus, met <b>Naar de groep</b>.'],
          ['Je contact', 'Je contact bij de leverancier, met <b>Bellen</b>.'],
          ['Op de werkplek', 'Het adres en de ingang, met <b>Route</b>. De route opent in je kaarten-app.'],
          ['Documenten', 'Documenten van het project, met <b>Tekenen</b> als er een op je wacht.'],
          ['Certificaten', 'Wat het bedrijf voor deze klus vraagt, en of het in je paspoort staat.']
        ]],
        ['p', 'Onderaan staan <b>Afmelden</b> en <b>Ik kan toch niet</b>.'],
        ['vb', 'Festival Zuid: vr 15 jan 07:30 tot 19:00 opbouw in Hal 2, za 16 jan 09:00 tot 23:00 show en afbouw. Contact Alexandra Vlad. Werkplek Klokgebouw 50, Eindhoven, ingang hal 2.']
      ],
      zie: ['klus-standen', 'certificaat-klus', 'afmelden'] },

    { id: 'klus-standen', cat: 'klussen', titel: 'Ingepland, Vast en Nog niet bevestigd', kort: 'Wat de stand van een klus en een shift zegt.',
      scherm: 'klus',
      woorden: 'ingepland vast bevestigd nog niet bevestigd stand status optie zeker',
      blok: [
        ['p', 'Een klus heeft een stand bovenaan, en elke shift heeft er een.'],
        ['tabel', [
          ['Ingepland', 'Je leverancier zette je op deze klus. Het bedrijf bevestigt de planning nog.'],
          ['Nog niet bevestigd', 'Bij een shift: de tijd kan nog veranderen.'],
          ['Vast', 'Het bedrijf bevestigde de planning. De klus gaat door zoals hij staat.'],
          ['Geweest', 'De klus is voorbij.'],
          ['Klaar', 'Bij een klus die geweest is: je leverancier heeft je uren.'],
          ['Afgemeld', 'Je meldde je af voor deze klus.'],
          ['Geannuleerd', 'De klus gaat niet door.']
        ]],
        ['p', 'Verandert er iets, dan krijg je een melding van je leverancier.']
      ],
      zie: ['wijziging-klus', 'klus-bekijken', 'woorden'] },

    { id: 'wijziging-klus', cat: 'klussen', titel: 'Een tijd verandert, of je wilt andere tijden', kort: 'Hoe een wijziging je bereikt, en hoe je zelf iets vraagt.',
      scherm: 'klus',
      woorden: 'wijziging verschuiven andere tijd later eerder veranderd nieuwe tijd aanpassen shift',
      blok: [
        ['h', 'Als het bedrijf een tijd verandert'],
        ['p', 'Het bedrijf stuurt de wijziging naar je leverancier. Je leverancier geeft hem aan je door, in de groep van de klus of als melding. In de melding staat de naam van je leverancier erbij.'],
        ['vb', 'Meers verschuift de opbouw op vr 15 jan van 08:00 naar 07:30. Anna krijgt van Alexandra: de opbouw begint om 07:30.'],
        ['h', 'Als jij andere tijden nodig hebt'],
        ['stappen', [
          'Open de klus.',
          'Klik onder Je shifts op <b>Vraag het Alexandra</b>. Je komt bij Berichten.',
          'Schrijf welke tijd je nodig hebt. Je leverancier regelt het met het bedrijf.'
        ]],
        ['tip', 'Je kunt een tijd van een klus niet zelf veranderen. Het bedrijf maakt de planning, je leverancier is je contact.']
      ],
      zie: ['bericht-sturen', 'klus-standen', 'afmelden'] },

    { id: 'afmelden', cat: 'klussen', titel: 'Afmelden voor een shift', kort: 'Een of meer shifts afzeggen, zonder reden.',
      scherm: 'klus',
      woorden: 'afmelden afzeggen niet kunnen ziek annuleren shift collega voordragen vervanger',
      blok: [
        ['p', 'Kun je een shift niet, dan meld je je af. Je hoeft geen reden te geven.'],
        ['stappen', [
          'Open de klus en klik onderaan op <b>Afmelden</b>.',
          'Vink in het venster de shifts aan waarvoor je je afmeldt. De knop werkt pas als je er een kiest.',
          'Wil je, kies dan bij <b>Een collega voordragen</b> iemand die het misschien kan. Dat mag, het hoeft niet.',
          'Klik op <b>Afmelden</b>.'
        ]],
        ['h', 'Wat er dan gebeurt'],
        ['lijst', [
          'Je leverancier krijgt een melding en zoekt iemand anders.',
          'Je leverancier meldt het aan het bedrijf. Je hoeft het bedrijf niets te laten weten.',
          'Je leverancier kiest zelf wie hij vraagt, ook als je een collega voordroeg.',
          'De klus staat daarna bij Afgezegd, als je je voor alle shifts afmeldde.'
        ]],
        ['vb', 'Anna meldt zich af voor za 16 jan bij Festival Zuid en draagt Mila de Groot voor. Alexandra krijgt een melding en kiest zelf wie ze vraagt.']
      ],
      zie: ['toch-niet', 'klussen-lijst', 'bericht-sturen'] },

    { id: 'toch-niet', cat: 'klussen', titel: 'Ik kan toch niet', kort: 'De hele klus teruggeven aan je leverancier.',
      scherm: 'klus',
      woorden: 'ik kan toch niet teruggeven alles afzeggen hele klus noodgeval onverwacht',
      blok: [
        ['p', 'Onder de klus staat naast Afmelden ook <b>Ik kan toch niet</b>. Daarmee geef je de hele klus terug.'],
        ['tabel', [
          ['Afmelden', 'Je kiest zelf voor welke shifts. Je kunt een collega voordragen.'],
          ['Ik kan toch niet', 'Je geeft de hele klus terug, met een bericht als je wilt. Al je shifts op deze klus komen bij je leverancier open.']
        ]],
        ['stappen', [
          'Open de klus en klik onderaan op <b>Ik kan toch niet</b>.',
          'Schrijf eventueel een bericht aan je leverancier. Dat mag, het hoeft niet.',
          'Klik op <b>Klus teruggeven</b>.'
        ]],
        ['p', 'In beide gevallen zoekt je leverancier iemand anders en meldt hij het aan het bedrijf.']
      ],
      zie: ['afmelden', 'bericht-sturen', 'klus-bekijken'] },

    { id: 'certificaat-klus', cat: 'klussen', titel: 'Certificaten bij een klus', kort: 'Wat het bedrijf vraagt, en wat er gebeurt als iets ontbreekt.',
      scherm: 'klus',
      woorden: 'certificaat vca ontbreekt nodig vereist klus werken op hoogte eis',
      blok: [
        ['p', 'Bij een klus staat welke certificaten het bedrijf vraagt. Een vinkje betekent dat het in je paspoort staat, met de datum tot wanneer het geldt. Een rondje met een uitroepteken betekent dat het nog niet in je paspoort staat.'],
        ['p', 'Een certificaat dat ontbreekt, houdt de klus niet tegen. Je leverancier ziet het ook, en vraagt je misschien om het toe te voegen.'],
        ['stappen', [
          'Klik bij Wat er nu van je gevraagd wordt op <b>Toevoegen</b>.',
          'Je komt in je paspoort. Voeg het certificaat toe.',
          'Het telt meteen voor je klussen. Je leverancier ziet het zodra het erin staat.'
        ]],
        ['vb', 'Meers vraagt een VCA voor Festival Zuid. Anna heeft Werken op hoogte, geldig tot 18 jun 2028. Haar VCA Basis staat er nog niet in.']
      ],
      zie: ['certificaat-toevoegen', 'paspoort-wat', 'klus-bekijken'] },

    // ---------- Je agenda ----------
    { id: 'agenda-lezen', cat: 'agenda', titel: 'Je agenda lezen', kort: 'De kleuren, de maand en de lijst.',
      scherm: 'agenda',
      woorden: 'agenda kalender maand lijst kleuren legenda paars gestippeld blauw dagen overzicht',
      blok: [
        ['p', 'Je agenda laat alles op een plek zien: je klussen, waar je ja op zei, je eigen agenda en je blokkades. Van al je leveranciers samen.'],
        ['h', 'De kleuren'],
        ['tabel', [
          ['Klus (paars, vol)', 'Je leverancier zette je op een klus.'],
          ['Ja gezegd (paars gestippeld)', 'Je naam is doorgestuurd, het bedrijf kiest nog. Zet je leverancier je op de klus, dan wordt hij paars.'],
          ['Vraag (grijs gestippeld)', 'Een vraag die je nog niet beantwoordde.'],
          ['Je eigen agenda (grijs vlak)', 'Uit je gekoppelde agenda, zoals iCloud. Alleen jij ziet de titel.'],
          ['Geblokkeerd of vaste regel (gestreept)', 'Een dag die je zelf hebt dichtgezet, of die onder een vaste regel valt.']
        ]],
        ['h', 'Knoppen bovenaan'],
        ['lijst', [
          'De pijlen gaan naar de vorige of volgende maand, van december tot februari. <b>Vandaag</b> brengt je terug.',
          '<b>Maand</b> toont de maand als raster. <b>Lijst</b> toont alleen de dagen waarop iets staat, vanaf vandaag.'
        ]],
        ['p', 'Klik op een dag om te zien wat er staat. Bij een klus staat <b>Naar de klus</b>, bij een ja <b>Naar je antwoord</b>, bij een open vraag <b>Antwoorden</b>.'],
        ['h', 'Rechts'],
        ['lijst', [
          '<b>Wat je leveranciers zien</b>: alleen of je kunt, nooit waarom. Met welke agenda gekoppeld is en <b>Beheren</b>.',
          '<b>Vaste regels</b>, <b>Blokkades</b> en <b>Hoe je beschikbaar bent</b>.'
        ]],
        ['vb', 'In januari ziet Anna: Rijles op 8 en 22 jan uit iCloud, Verjaardag oma op 11 jan, Festival Zuid gestippeld op 15 en 16 jan, en Gala Noord paars op 25 jan.']
      ],
      zie: ['dag-blokkeren', 'vaste-regels', 'eigen-agenda-koppelen'] },

    { id: 'dag-blokkeren', cat: 'agenda', titel: 'Een dag blokkeren en vrijgeven', kort: 'Een dag dichtzetten zodat je leveranciers zien dat je niet kunt.',
      scherm: 'agenda',
      woorden: 'blokkeren blokkade vrij vrijgeven vakantie niet beschikbaar dag dicht',
      blok: [
        ['p', 'Wil je op een dag niet werken, dan blokkeer je hem. Je leveranciers zien dan dat je niet beschikbaar bent, niet waarom.'],
        ['stappen', [
          'Klik in de maand op de dag.',
          'Klik op <b>Blokkeren</b>.',
          'De dag staat nu bij Blokkades, met alleen voor jou.'
        ]],
        ['h', 'Vrijgeven'],
        ['p', 'Klik op de geblokkeerde dag en kies <b>Vrijgeven</b>. Of klik bij Blokkades op het kruisje.'],
        ['let', 'Staat er op die dag al een klus, dan staat er Blokkeren (je klus blijft staan). Een blokkade haalt je niet van een klus af. Wil je niet meer gaan, meld je dan af bij de klus.']
      ],
      zie: ['vaste-regels', 'afmelden', 'agenda-lezen'] },

    { id: 'vaste-regels', cat: 'agenda', titel: 'Vaste regels', kort: 'Elke week op een vaste dag niet werken.',
      scherm: 'agenda',
      woorden: 'vaste regel herhalen elke week zondag nooit periode terugkerend',
      blok: [
        ['p', 'Een vaste regel blokkeert dagen die steeds terugkomen. Zo hoef je niet elke week opnieuw te blokkeren.'],
        ['stappen', [
          'Klik bij Vaste regels op <b>Regel toevoegen</b>.',
          'Kies in het venster de dagen van de week.',
          'Kies tot wanneer: zonder einddatum of tot een datum.',
          'Klik op <b>Toevoegen</b>. De dagen staan gestreept in je agenda.'
        ]],
        ['p', 'Weghalen doe je met het kruisje naast de regel.'],
        ['p', 'Je leverancier ziet op die dagen alleen dat je niet kunt, al bij het vragen.'],
        ['vb', 'Anna heeft de regel Op zondag niet. Daarom zei ze nee op zo 17 jan bij Festival Zuid. Alexandra zag al dat ze die dag niet kon toen ze vroeg.']
      ],
      zie: ['dag-blokkeren', 'bezet-vanaf', 'agenda-lezen'] },

    { id: 'bezet-vanaf', cat: 'agenda', titel: 'Bezet vanaf', kort: 'Vanaf hoeveel uur werk op een dag je geen andere klus meer aanneemt.',
      scherm: 'agenda',
      woorden: 'bezet vanaf uren dag vol twee klussen op een dag beschikbaarheid instelling',
      blok: [
        ['p', 'Bij <b>Hoe je beschikbaar bent</b> staat <b>Bezet vanaf</b>. Je vult in bij hoeveel uur werk op een dag je geen andere klus meer aanneemt.'],
        ['tabel', [
          ['0', 'Elke klus maakt de hele dag bezet. Zo staat het nu.'],
          ['Een getal, bijvoorbeeld 4', 'Een klus van minder dan 4 uur laat de rest van de dag open. Vanaf 4 uur is de dag bezet.']
        ]],
        ['h', 'Bij twee leveranciers'],
        ['p', 'Bezet vanaf telt voor je hele dag, bij je leveranciers samen. Een klus via Licht &amp; Klank telt dus mee voor Vlad Crew, en andersom.']
      ],
      zie: ['agenda-twee', 'vaste-regels', 'twee-leveranciers'] },

    { id: 'shifts-in-agenda', cat: 'agenda', titel: 'Je shifts in je eigen agenda', kort: 'Je klussen uit Kordis in Google, Apple of Outlook.',
      scherm: 'instellingen',
      woorden: 'agenda adres ics feed abonneren google apple outlook telefoon shifts zien kopieren',
      blok: [
        ['p', 'Je kunt je shifts uit Kordis laten verschijnen in de agenda die je al gebruikt. Ze blijven vanzelf bij. Per shift zie je het project, de plaats en de tijden. Geen prijs.'],
        ['stappen', [
          'Ga naar Instellingen, Agenda koppelen.',
          'Klik bij Je shifts in je eigen agenda op <b>Kopieer</b>.',
          'Plak het adres in je agenda. Google: Instellingen, Agenda toevoegen, Via URL. Apple: Bestand, Nieuw agenda-abonnement. Outlook: Agenda toevoegen, Abonneren vanaf internet.'
        ]],
        ['h', 'Nieuw adres maken'],
        ['p', 'Heb je het adres met iemand gedeeld die het niet mag hebben, klik dan op <b>Nieuw adres maken</b>. Het oude werkt dan niet meer, en je plakt het nieuwe opnieuw in je agenda.']
      ],
      zie: ['eigen-agenda-koppelen', 'agenda-lezen'] },

    { id: 'eigen-agenda-koppelen', cat: 'agenda', titel: 'Je eigen agenda koppelen', kort: 'Google, Outlook of iCloud laten meetellen, zodat je niet dubbel wordt gevraagd.',
      scherm: 'instellingen',
      woorden: 'koppelen google outlook icloud agenda bezet synchroniseren privé webcal adres toevoegen',
      blok: [
        ['p', 'Koppel je je eigen agenda, dan weet Kordis wanneer je bezet bent. Je leveranciers zien dan dat je niet kunt, nooit waarom.'],
        ['h', 'Twee manieren'],
        ['tabel', [
          ['Google of Outlook koppelen', 'Twee kanten op. Wat in je gekozen agenda\'s staat, maakt je bezet. Een klus die je accepteert, zet Kordis zelf in je agenda. Je logt in bij Google of Microsoft en geeft Kordis toegang. Kordis leest alleen wanneer je bezet bent, geen titels.'],
          ['Agenda via een adres', 'Voor iCloud of een agenda die niet te koppelen is. Een kant op: wat erin staat, maakt je bezet. Kordis haalt hem elk half uur op. Je klussen zet je er zelf in met het adres van je shifts.']
        ]],
        ['h', 'Een agenda via een adres toevoegen'],
        ['stappen', [
          'Ga naar Instellingen, Agenda koppelen, en klik op <b>+ Adres toevoegen</b>.',
          'Geef de agenda een naam, bijvoorbeeld Privé.',
          'Plak het adres. Bij iCloud: deel de agenda openbaar en kopieer de link. Bij Google: het geheime adres. Bij Outlook: agenda publiceren.',
          'Klik op <b>Toevoegen</b>.'
        ]],
        ['p', 'Klik je op <b>Google koppelen</b> of <b>Outlook koppelen</b>, dan zegt een venster eerst wat Kordis leest en schrijft. Met <b>Naar Google</b> of <b>Naar Microsoft</b> log je daar in.'],
        ['p', 'Met het schuifje naast een agenda zet je hem aan of uit. Uit telt hij niet mee.'],
        ['vb', 'Anna heeft haar iCloud-agenda Privé toegevoegd via een adres. Op haar Startpunt staat: 1 agenda telt mee, bijgewerkt 5 minuten geleden.']
      ],
      zie: ['agenda-hints', 'shifts-in-agenda', 'wie-ziet-wat'] },

    // ---------- Documenten tekenen ----------
    { id: 'tekenen-lijst', cat: 'tekenen', titel: 'Te ondertekenen', kort: 'Welke documenten je tekent, en welke niet.',
      scherm: 'tekenen',
      woorden: 'tekenen ondertekenen handtekening documenten lijst wacht op mij getekend',
      blok: [
        ['p', 'Bij <b>Te ondertekenen</b> staan documenten van een project die iedereen op het terrein leest en tekent, zoals een RI&amp;E of een veiligheidsinstructie.'],
        ['tabel', [
          ['Wacht op mij', 'Documenten die je nog moet lezen en tekenen, met <b>Lezen en tekenen</b>.'],
          ['Getekend', 'Wat je al tekende, met <b>Bekijken</b>.']
        ]],
        ['p', 'Het bedrijf zet het document klaar voor iedereen op het project. Je leverancier stuurt het door aan jou. Bij elk document staat van wie het komt en voor wanneer je het leest.'],
        ['h', 'Wat je niet tekent'],
        ['p', 'Een opdrachtbevestiging of een vaste afspraak tekent je niet. Je werkt op de loonlijst, en je arbeidscontract met je leverancier staat buiten Kordis.'],
        ['vb', 'Bij Wacht op mij staat de RI&amp;E van Festival Zuid, doorgestuurd op 4 jan, lees voor vr 15 jan. Bij Getekend staat de Veiligheidsinstructie Winterfair, getekend op 16 dec.']
      ],
      zie: ['document-tekenen', 'niet-tekenen', 'wat-je-niet-ziet'] },

    { id: 'document-tekenen', cat: 'tekenen', titel: 'Een document lezen en tekenen', kort: 'Stap voor stap een RI&amp;E tekenen, en wat Kordis vastlegt.',
      scherm: 'tekenen',
      woorden: 'rie ri&e veiligheidsinstructie lezen tekenen ondertekenen handtekening pdf vastleggen',
      blok: [
        ['stappen', [
          'Klik bij het document op <b>Lezen en tekenen</b>. Of klik op <b>Tekenen</b> bij de klus.',
          'Bij <b>Wie het stuurde</b> zie je wie het plaatste, wie het doorstuurde en of jij al tekende.',
          'Lees het document. Met <b>Het document openen</b> opent het als pdf.',
          'Vink aan: Ik heb de RI&amp;E gelezen. Dan wordt de knop actief.',
          'Klik op <b>Ondertekenen</b>.'
        ]],
        ['h', 'Wat Kordis vastlegt'],
        ['p', 'Je naam, het moment van tekenen en een vingerafdruk van precies deze tekst. Daarna verandert het document niet meer.'],
        ['h', 'Wie het ziet'],
        ['lijst', [
          'Na tekenen staat bovenaan: getekend. Je leverancier en het bedrijf zien dat je hem hebt gelezen.',
          'Het bedrijf ziet per persoon wie tekende, ook de mensen van je leverancier.',
          'Je leverancier ziet het voor zijn eigen mensen.'
        ]],
        ['p', 'Wat je tekent, gaat niet in een dossier. Het is geen afspraak over het werk, alleen dat je het las.'],
        ['vb', 'Pascal Meers plaatste de RI&amp;E van Festival Zuid op 2 jan voor iedereen op het project. Alexandra stuurde hem op 4 jan door aan Anna. Er staat onder meer in dat je veiligheidsschoenen S3 draagt en een helm in de hal.']
      ],
      zie: ['niet-tekenen', 'tekenen-lijst', 'klus-bekijken'] },

    { id: 'niet-tekenen', cat: 'tekenen', titel: 'Ik teken niet', kort: 'Wat je doet als je een document niet wilt tekenen.',
      scherm: 'tekenen',
      woorden: 'niet tekenen weigeren bezwaar reden niet eens',
      blok: [
        ['p', 'Ben je het niet eens met een document, of klopt er iets niet, dan kies je <b>Ik teken niet</b> onder de knop Ondertekenen.'],
        ['stappen', [
          'Klik op <b>Ik teken niet</b>.',
          'Schrijf waarom je niet tekent.',
          'Klik op <b>Ik teken niet</b> om het te versturen.'
        ]],
        ['p', 'Je leverancier en het bedrijf zien dat je niet tekent, met je reden. Je leverancier krijgt een melding en neemt contact met je op.']
      ],
      zie: ['document-tekenen', 'bericht-sturen'] },

    // ---------- Je paspoort ----------
    { id: 'paspoort-wat', cat: 'paspoort', titel: 'Je paspoort', kort: 'Wat erin staat, en waarom het van jou is.',
      scherm: 'paspoort',
      woorden: 'paspoort werkpaspoort certificaten diploma rijbewijs profiel overzicht',
      blok: [
        ['p', 'Je paspoort is de plek voor je certificaten. Het is van jou, ook als je later ergens anders gaat werken. Je leverancier kan erin kijken, maar niet erin schrijven. Je voegt alles zelf toe.'],
        ['h', 'Wat erop staat'],
        ['tabel', [
          ['Wat aandacht vraagt', 'Wat er ontbreekt of bijna verloopt, met <b>Toevoegen</b>.'],
          ['Certificaten', 'Per groep, zoals Hoogte en Vervoer. Per certificaat wie het uitgaf, het nummer en tot wanneer het geldt.'],
          ['Waar je werkt', 'Je leveranciers, je rol bij elk en je contact.'],
          ['Wie je paspoort ziet', 'Per leverancier en per bedrijf of ze je paspoort zien.']
        ]],
        ['h', 'Standen'],
        ['tabel', [
          ['Geldig', 'Het certificaat geldt, tot de datum eronder.'],
          ['Geen vervaldatum', 'Het verloopt niet, zoals een rijbewijs B van de RDW.']
        ]],
        ['p', 'Een ondernemer heeft in zijn paspoort ook KvK, een intake, een verzekering en voorwaarden. Jij niet: die horen bij je leverancier.']
      ],
      zie: ['certificaat-toevoegen', 'paspoort-delen', 'certificaat-beheren'] },

    { id: 'certificaat-toevoegen', cat: 'paspoort', titel: 'Een certificaat toevoegen, zoals je VCA', kort: 'Stap voor stap een certificaat in je paspoort zetten.',
      scherm: 'paspoort',
      woorden: 'vca toevoegen certificaat uploaden bhv heftruck werken op hoogte diploma bestand scan',
      blok: [
        ['stappen', [
          'Ga naar Paspoort en klik op <b>Certificaat toevoegen</b>. Of klik op <b>Toevoegen</b> bij Wat aandacht vraagt.',
          'Kies de <b>Soort</b>: VCA Basis, VCA VOL, BHV, Werken op hoogte, Heftruck of Anders.',
          'Vul in door wie het is uitgegeven en het nummer.',
          'Vul de datum van afgifte en de vervaldatum in.',
          'Kies bij <b>Bestand</b> een foto of scan van het certificaat.',
          'Klik op <b>Certificaat toevoegen</b>.'
        ]],
        ['p', 'Het telt meteen voor je klussen. Je leverancier ziet het zodra het erin staat, en het bedrijf als je leverancier je naam met dat bedrijf deelt.'],
        ['vb', 'Meers vraagt een VCA voor Festival Zuid. Alexandra vroeg Anna hem toe te voegen. Anna kiest VCA Basis, uitgegeven door SSVV, en voegt de scan toe.'],
        ['tip', 'Je leverancier kan geen certificaat voor je toevoegen. Hij kan je er wel aan herinneren.']
      ],
      zie: ['certificaat-beheren', 'certificaat-klus', 'paspoort-delen'] },

    { id: 'certificaat-beheren', cat: 'paspoort', titel: 'Een certificaat bekijken, vernieuwen of verwijderen', kort: 'Wat je doet als een certificaat verloopt.',
      scherm: 'paspoort',
      woorden: 'vernieuwen verlopen verloopt verwijderen archief bekijken nieuw certificaat herinnering',
      blok: [
        ['p', 'Klik op de drie puntjes naast een certificaat. Je kiest <b>Bekijken</b>, <b>Vernieuwen</b> of <b>Verwijderen</b>.'],
        ['h', 'Vernieuwen'],
        ['p', 'Heb je een nieuw certificaat, vernieuw dan het oude. Het oude gaat naar het archief. Niets wordt overschreven.'],
        ['h', 'Als een certificaat verloopt'],
        ['p', 'Je krijgt een melding van Kordis zelf, en altijd ook een mail. Dat zet je niet uit, want het kan niet wachten tot je inlogt.']
      ],
      zie: ['certificaat-toevoegen', 'meldingsvoorkeuren'] },

    { id: 'paspoort-delen', cat: 'paspoort', titel: 'Wie je paspoort ziet', kort: 'Je leveranciers altijd, een bedrijf alleen als je naam is gedeeld.',
      scherm: 'paspoort',
      woorden: 'delen zichtbaar paspoort uitzetten bedrijf leverancier privacy wie ziet schuifje',
      blok: [
        ['p', 'Rechts in je paspoort staat <b>Wie je paspoort ziet</b>, met een schuifje per leverancier en per bedrijf.'],
        ['tabel', [
          ['Je leveranciers', 'Altijd, omdat je via hen werkt. Dit schuifje kun je niet uitzetten.'],
          ['Een bedrijf', 'Alleen als een leverancier je naam met dat bedrijf deelt. Je kunt het per bedrijf zelf uitzetten.']
        ]],
        ['p', 'Onder elk bedrijf staat welke leverancier je naam deelt.'],
        ['vb', 'Alexandra deelt de naam van Anna met Meers EventSupport en Podium Oost. Joost deelt hem met Expo Events. Die drie bedrijven zien haar paspoort, tot Anna het schuifje uitzet.']
      ],
      zie: ['wie-ziet-wat', 'paspoort-wat'] },

    // ---------- Berichten ----------
    { id: 'berichten-gesprekken', cat: 'berichten', titel: 'Berichten: je gesprekken', kort: 'Met wie je praat in Kordis, en met wie niet.',
      scherm: 'berichten',
      woorden: 'berichten chat gesprekken inbox praten leverancier zoeken ongelezen',
      blok: [
        ['p', 'Bij <b>Berichten</b> staan twee soorten gesprekken.'],
        ['tabel', [
          ['Met je contact', 'Een gesprek met je contact bij elke leverancier, zoals Alexandra Vlad of Joost van Dam.'],
          ['De groep van een klus', 'Je leverancier maakt per klus een groep met zijn mensen op die klus. Kom je op een klus, dan zet hij je erin.']
        ]],
        ['p', 'Links de lijst. Kies <b>Alles</b> of <b>Ongelezen</b>, of zoek op naam of klus. Rechts het gesprek. Bovenaan het gesprek staat een knop naar het scherm dat erbij hoort, zoals <b>Naar Klussen</b>.'],
        ['h', 'Met wie je niet praat'],
        ['p', 'Je zit niet in de chat van het project van het bedrijf, en je hebt geen gesprek met een bedrijf. Alles loopt via je leverancier.'],
        ['let', 'Een bericht kun je niet wijzigen of verwijderen. Niets uit Berichten komt in een dossier.']
      ],
      zie: ['bericht-sturen', 'groep-klus', 'wat-je-niet-ziet'] },

    { id: 'bericht-sturen', cat: 'berichten', titel: 'Een bericht sturen en een gesprek stil zetten', kort: 'Een nieuw bericht aan je leverancier, en minder meldingen.',
      scherm: 'berichten',
      woorden: 'bericht sturen nieuw schrijven versturen emoji stil zetten dempen meldingen uit',
      blok: [
        ['h', 'Een nieuw bericht'],
        ['stappen', [
          'Klik op <b>+ Nieuw bericht</b>.',
          'Kies je contact: Alexandra Vlad van Vlad Crew of Joost van Dam van Licht &amp; Klank.',
          'Schrijf je bericht onderaan. Met het gezichtje voeg je een emoji toe.',
          'Klik op <b>Versturen</b>.'
        ]],
        ['p', 'Je kunt ook op je Startpunt bij Je contacten op <b>Bericht sturen</b> klikken.'],
        ['h', 'Stil zetten'],
        ['p', 'Klik in een gesprek op de drie puntjes en kies <b>Stil zetten</b>. Je krijgt dan geen meldingen van dat gesprek, en het telt niet mee in het getal. Met <b>Weer meldingen krijgen</b> zet je het terug.'],
        ['tip', 'Een groep van een klus maak je niet zelf. Die maakt je leverancier.']
      ],
      zie: ['berichten-gesprekken', 'groep-klus', 'meldingsvoorkeuren'] },

    { id: 'groep-klus', cat: 'berichten', titel: 'De groep van een klus', kort: 'Afspraken met je collega\'s van je leverancier op een klus.',
      scherm: 'klus',
      woorden: 'groep groepschat collega\'s klus samen rijden verzamelen voorbij gesloten',
      blok: [
        ['p', 'Op een klus zit je in een groep met de mensen van je leverancier op die klus. Je ziet de laatste berichten ook op het scherm van de klus, met <b>Naar de groep</b>.'],
        ['lijst', [
          'In de groep zitten alleen de mensen van je leverancier op deze klus. Niet het bedrijf.',
          'Je leverancier mag hier zeggen wat er moet gebeuren. Hij is je werkgever.',
          'Niets uit de groep komt in een dossier.'
        ]],
        ['h', 'Als de klus voorbij is'],
        ['p', 'De groep blijft leesbaar. Schrijven kan niet meer.'],
        ['vb', 'In de groep van Festival Zuid schrijft Alexandra: vrijdag verzamelen om 07:15 bij de ingang van hal 2. Ruben Jansen biedt aan iemand mee te nemen vanuit Tilburg. De groep van Winterfair is voorbij: Anna kan hem lezen, niet meer schrijven.']
      ],
      zie: ['berichten-gesprekken', 'klus-bekijken'] },

    // ---------- Meldingen ----------
    { id: 'meldingen-bel', cat: 'meldingen', titel: 'De bel en Meldingen', kort: 'Waar je ziet wat er veranderde, en hoe je het als gelezen zet.',
      scherm: 'meldingen',
      woorden: 'meldingen bel notificaties ongelezen gelezen alles gelezen nieuw',
      blok: [
        ['p', 'De <b>bel</b> bovenaan opent je nieuwste meldingen. Het getal is hoeveel je nog niet las. Onderaan staan <b>Alles gelezen</b> en <b>Alle meldingen</b>.'],
        ['p', 'Op het scherm <b>Meldingen</b> staan ze per dag. Kies <b>Alle meldingen</b> of <b>Ongelezen</b>.'],
        ['lijst', [
          'Een melding zegt wat er veranderde en waar het staat. Klik erop om erheen te gaan. Hij is dan gelezen.',
          '<b>Alles gelezen</b> zet ze allemaal op gelezen.',
          '<b>Meldingsvoorkeuren</b> brengt je naar wat je ook per mail krijgt.'
        ]],
        ['h', 'Van wie je meldingen krijgt'],
        ['p', 'Bijna alles komt van je leveranciers: een vraag, een klus, een document om te tekenen, een bericht. Een bedrijf stuurt je geen melding. Verandert het bedrijf een tijd, dan hoor je het van je leverancier. Een certificaat dat verloopt, meldt Kordis zelf.'],
        ['p', 'Een melding noemt nooit een prijs of een uitkomst.'],
        ['vb', 'Vandaag kreeg Anna: Joost van Dam vraagt of je kunt op Winterconcert, en Alexandra Vlad vraagt of je kunt op Lowlands Opbouw. Op za 2 jan: Joost van Dam zette je op Gala Noord.']
      ],
      zie: ['meldingsvoorkeuren', 'menu'] },

    { id: 'meldingsvoorkeuren', cat: 'meldingen', titel: 'Kiezen wat je per mail krijgt', kort: 'Per soort melding een mail aan of uit.',
      scherm: 'instellingen',
      woorden: 'mail e-mail meldingsvoorkeuren uitzetten aanzetten instellingen notificaties',
      blok: [
        ['p', 'In de app zie je alle meldingen. Bij Instellingen, Meldingen kies je wat je ook per mail krijgt. Elk schuifje slaat meteen op.'],
        ['tabel', [
          ['Planning', 'Je leverancier zette je op een klus, een shift is gewijzigd of bevestigd.'],
          ['Uitvraag', 'Een nieuwe vraag van je leverancier, of een vraag die op je wacht.'],
          ['Klus', 'Een nieuwe klus, een geannuleerde klus, of iets wat je moet meenemen.'],
          ['Documenten', 'Een document van een project om te lezen en te tekenen.'],
          ['Berichten', 'Een bericht van je leverancier. Van de groep van een klus hooguit een keer per uur. Staat standaard uit.'],
          ['Account', 'Nieuwe voorwaarden van Kordis.']
        ]],
        ['h', 'Altijd per mail'],
        ['p', 'Twee soorten krijg je altijd per mail. Die kun je niet uitzetten.'],
        ['lijst', [
          '<b>Termijnen</b>: een certificaat dat verloopt, een vraag die bijna sluit.',
          '<b>Verzoeken om te tekenen</b>: iemand wacht op je handtekening.'
        ]]
      ],
      zie: ['meldingen-bel', 'bericht-sturen'] },

    // ---------- Werken voor twee leveranciers ----------
    { id: 'twee-leveranciers', cat: 'leveranciers', titel: 'Werken voor twee leveranciers met een account', kort: 'Wat elke leverancier ziet, en wat niet.',
      scherm: 'instellingen',
      woorden: 'twee leveranciers meerdere werkgevers een account vlad crew licht en klank tweede leverancier',
      blok: [
        ['p', 'Werk je voor meer dan een leverancier, dan doe je dat met hetzelfde account. Bij Instellingen, Account, Waar je werkt staan ze allebei, met je rol, sinds wanneer en je contact.'],
        ['h', 'Wat een leverancier ziet'],
        ['lijst', [
          'Alleen zijn eigen klussen met jou.',
          'Dat je soms niet kunt. Niet waarom, en niet dat je ook voor een ander werkt.',
          'Je paspoort, net als je andere leverancier.'
        ]],
        ['h', 'Wat jij ziet'],
        ['p', 'Jij ziet alles samen: vragen, klussen en je agenda van beide leveranciers. Bij elke vraag en klus staat via welke leverancier. Bij Klussen kun je filteren per leverancier.'],
        ['vb', 'Anna werkt als podiumbouwer bij Vlad Crew, sinds 1 okt 2026, met Alexandra als contact. Bij Licht &amp; Klank doet ze licht en geluid, sinds 2 dec 2026, met Joost als contact. Joost weet niet dat ze voor Vlad Crew werkt, en Alexandra niet dat ze voor Licht &amp; Klank werkt.']
      ],
      zie: ['agenda-twee', 'stoppen-leverancier', 'wie-ziet-wat'] },

    { id: 'agenda-twee', cat: 'leveranciers', titel: 'Je agenda bij twee leveranciers', kort: 'Een klus bij de een maakt je bezet bij de ander.',
      scherm: 'agenda',
      woorden: 'agenda twee leveranciers bezet dubbel geboekt overlap andere leverancier ziet',
      blok: [
        ['p', 'Je hebt een agenda voor alles. Zet een leverancier je op een klus, dan ziet je andere leverancier op die dag alleen dat je niet kunt.'],
        ['p', '<b>Bezet vanaf</b> telt voor je hele dag, bij je leveranciers samen. Zo kun je niet op dezelfde dag dubbel worden ingepland.'],
        ['vb', 'Gala Noord via Licht &amp; Klank staat op ma 25 jan. Voor Vlad Crew is Anna die dag bezet. Alexandra ziet niet waarom.']
      ],
      zie: ['bezet-vanaf', 'twee-leveranciers', 'agenda-lezen'] },

    { id: 'stoppen-leverancier', cat: 'leveranciers', titel: 'Stoppen bij een leverancier', kort: 'Wat er gebeurt met je account als je ergens weggaat.',
      scherm: 'instellingen',
      woorden: 'stoppen weggaan ontslag uit dienst crew verlaten leverancier wisselen andere baan',
      blok: [
        ['p', 'Stop je bij een leverancier, dan haalt die je uit zijn crew. Je regelt dat met hem, niet in Kordis.'],
        ['lijst', [
          'Je account en je paspoort blijven van jou.',
          'Je werkt gewoon verder met je andere leverancier.',
          'Ga je ergens anders werken, dan neem je je paspoort mee.'
        ]]
      ],
      zie: ['twee-leveranciers', 'beschermtermijn', 'account-verwijderen'] },

    // ---------- Ook als zzp'er werken ----------
    { id: 'ook-zzp', cat: 'zzp', titel: 'Ook als zzp\'er werken', kort: 'Een eigen onderneming erbij, met hetzelfde account.',
      scherm: 'instellingen',
      woorden: 'zzp zzp\'er zelfstandig onderneming kvk eigen bedrijf freelancer starten ondernemer',
      blok: [
        ['p', 'Wil je ook zelf als zzp\'er werken, dan hoef je geen nieuw account te maken. Je maakt er een eigen onderneming bij, op jouw naam.'],
        ['stappen', [
          'Ga naar Instellingen, Account. Klik onder Waar je werkt op <b>Ook als zzp\'er werken</b>.',
          'Vul je KvK-nummer in, 8 cijfers.',
          'Vul de naam van je onderneming in.',
          'Klik op <b>Onderneming aanmaken</b>. Kordis controleert je KvK-nummer.'
        ]],
        ['h', 'Wat blijft'],
        ['lijst', [
          'Je paspoort, je agenda en wat je tekende.',
          'Je plek bij Vlad Crew en Licht &amp; Klank, op de loonlijst. Wil je bij een van hen als zzp\'er werken, dan spreek je dat met hem af.',
          'De beschermtermijn van je leveranciers, zolang je in hun crew staat.'
        ]],
        ['h', 'Wat erbij komt'],
        ['lijst', [
          'Opdrachtgevers en Voorwaarden in je menu. Een bedrijf kan je dan zelf uitvragen.',
          'De intake met je ondernemersgegevens. Die vul je later in.',
          'Zolang je alleen voor jezelf werkt, betaal je niets.'
        ]]
      ],
      zie: ['beschermtermijn', 'menu', 'twee-leveranciers'] },

    { id: 'beschermtermijn', cat: 'zzp', titel: 'De beschermtermijn van je leverancier', kort: 'Waarom een bedrijf je soms alleen via je leverancier kan vragen.',
      woorden: 'beschermtermijn bescherming rechtstreeks bedrijf direct inhuren concurrentie relatiebeding',
      blok: [
        ['p', 'Een leverancier kan met een bedrijf een beschermtermijn afspreken. In die tijd kan dat bedrijf de mensen die de leverancier plaatste alleen via die leverancier kiezen. Niet via een andere leverancier en niet rechtstreeks.'],
        ['lijst', [
          'De beschermtermijn geldt zolang je in de crew van je leverancier staat.',
          'Word je zelf zzp\'er en blijf je in zijn crew, dan blijft hij gelden.',
          'Ga je uit de crew, dan vervalt hij voor jou.'
        ]],
        ['p', 'Kordis legt alleen vast wat in de afspraak tussen je leverancier en het bedrijf staat. Wat het voor jou betekent, bespreek je met je leverancier.'],
        ['vb', 'Vlad Crew plaatste Anna bij Meers. Wordt Anna zzp\'er en blijft ze in de crew van Vlad Crew, dan kan Meers haar in de beschermtermijn alleen via Vlad Crew kiezen.']
      ],
      zie: ['ook-zzp', 'stoppen-leverancier'] },

    // ---------- Account en privacy ----------
    { id: 'account-gegevens', cat: 'account', titel: 'Je accountgegevens', kort: 'Je naam, e-mailadres, wachtwoord en telefoon wijzigen.',
      scherm: 'instellingen',
      woorden: 'account naam email e-mailadres wachtwoord telefoon nummer wijzigen taal uitloggen',
      blok: [
        ['p', 'Bij Instellingen, Account staan je eigen gegevens. Ze blijven van jou, ook als je ergens anders gaat werken.'],
        ['tabel', [
          ['Naam', 'Je naam zoals je leveranciers en bedrijven hem zien. <b>Wijzigen</b> past hem aan.'],
          ['E-mailadres', 'Een nieuw adres werkt pas als je het bevestigt. Er gaat een bevestiging naar het nieuwe adres.'],
          ['Wachtwoord', 'Je krijgt een mail om een nieuw wachtwoord te kiezen.'],
          ['Telefoon', 'Alleen je leveranciers zien hem.'],
          ['Taal', 'Nederlands.']
        ]],
        ['p', 'Uitloggen doe je met het rondje met je letters rechtsboven.']
      ],
      zie: ['privacy', 'twee-leveranciers'] },

    { id: 'privacy', cat: 'account', titel: 'Je gegevens, een kopie en meekijken', kort: 'Wat Kordis van je heeft, en wat je ermee kunt.',
      scherm: 'instellingen',
      woorden: 'privacy gegevens avg kopie downloaden meekijken support hulp privacyverklaring voorwaarden',
      blok: [
        ['p', 'Bij Instellingen, Gegevens en privacy zie je wat Kordis van je heeft.'],
        ['tabel', [
          ['Account', 'Je naam, e-mailadres en taal.'],
          ['Paspoort', 'Je certificaten, met <b>Naar je paspoort</b>.'],
          ['Je werk', 'Je klussen, je antwoorden aan je leveranciers, je berichten en wat je tekende.']
        ]],
        ['h', 'Wat je kunt doen'],
        ['tabel', [
          ['Vraag een kopie', 'Je krijgt een bestand met alles wat bij jou hoort. Je krijgt een mail zodra het klaar is.'],
          ['Voorwaarden', 'Welke versie van de voorwaarden van Kordis je accepteerde, en wanneer.'],
          ['Meekijken door Kordis', 'Met <b>Toestaan</b> mag Kordis 7 dagen meekijken in je account, bijvoorbeeld als je hulp vraagt. Je kunt het altijd intrekken.']
        ]],
        ['p', 'Meer staat in de privacyverklaring.']
      ],
      zie: ['account-verwijderen', 'wie-ziet-wat'] },

    { id: 'account-verwijderen', cat: 'account', titel: 'Je account verwijderen', kort: 'Wat er weggaat, en wat bewaard blijft.',
      scherm: 'instellingen',
      woorden: 'verwijderen opzeggen account weg stoppen met kordis wissen',
      blok: [
        ['p', 'Onderaan Gegevens en privacy staat <b>Account verwijderen</b>. Kordis vraagt eerst een bevestiging.'],
        ['lijst', [
          'Je account en je paspoort gaan weg.',
          'Je leveranciers zien je niet meer in hun crew.',
          'Een ja die nog openstaat, vervalt.',
          'Wat je voor een project tekende, blijft bij dat project bewaard zolang de wet dat vraagt.'
        ]],
        ['let', 'Vraag eerst een kopie van je gegevens als je iets wilt bewaren.'],
        ['vb', 'Verwijdert Anna haar account, dan vervalt haar ja op Festival Zuid.']
      ],
      zie: ['privacy', 'stoppen-leverancier'] }
  ]
};
