// Kennisbank voor Alexandra Vlad (Vlad Crew), een zzp'er met mensen. Volgt de proef in ../alexandra/.
window.KB = {
  rol: 'alexandra',
  intro: 'Alles over Kordis, uitgelegd voor jou als zzp\'er met mensen. Je werkt zelf mee, je levert mensen aan bedrijven, en je regelt alles tussen het bedrijf en je crew.',
  start: ['wat-is-kordis', 'namen-sturen', 'doorvragen', 'doorgeven', 'beschermtermijn'],
  cats: [
    { id: 'begin', titel: 'Beginnen', icon: 'start', kort: 'Wat Kordis voor jou doet, je Startpunt en de begrippen.' },
    { id: 'aanvragen', titel: 'Aanvragen en namen sturen', icon: 'ask', kort: 'Een bedrijf vraagt mensen: doorvragen, kiezen en namen sturen.' },
    { id: 'crew', titel: 'Je crew', icon: 'crew', kort: 'Je mensen, wie wanneer kan, en wat een bedrijf van hen ziet.' },
    { id: 'klussen', titel: 'Klussen en doorgeven', icon: 'jobs', kort: 'Werk dat vaststaat, wijzigingen doorgeven en afmelden.' },
    { id: 'afspraken', titel: 'Voorwaarden en afspraken', icon: 'terms', kort: 'Je sets, vaste afspraken met een prijs per persoon en de beschermtermijn.' },
    { id: 'dossiers', titel: 'Dossiers', icon: 'dossier', kort: 'Je dossiers met je zzp\'ers en die met je opdrachtgevers.' },
    { id: 'tekenen', titel: 'Tekenen', icon: 'sign', kort: 'Opdrachtbevestigingen en documenten, aan twee kanten.' },
    { id: 'paspoort', titel: 'Paspoort', icon: 'passport', kort: 'Je eigen paspoort en de paspoorten van je mensen.' },
    { id: 'agenda', titel: 'Agenda', icon: 'plan', kort: 'Je eigen agenda, die van je mensen, blokkeren en koppelen.' },
    { id: 'berichten', titel: 'Berichten en meldingen', icon: 'msg', kort: 'Gesprekken met bedrijven en je mensen, en wat je hoort.' },
    { id: 'instellingen', titel: 'Instellingen en privacy', icon: 'settings', kort: 'Account, onderneming, werken, abonnement en je gegevens.' }
  ],
  arts: [

    // ---------- Beginnen ----------
    { id: 'wat-is-kordis', cat: 'begin', titel: 'Kordis voor een zzp\'er met mensen', kort: 'Wat Kordis voor jou doet, en wat niet.',
      scherm: 'startpunt',
      woorden: 'begin start uitleg wat is kordis leverancier crew-leverancier zzp met mensen vlad crew schakel',
      blok: [
        ['p', 'Kordis is een dienst voor de evenementensector. Een bedrijf huurt een zzp\'er in en legt per project vast hoe de samenwerking is afgesproken. <b>Kordis legt vast en oordeelt niet.</b>'],
        ['h', 'Jij bent twee dingen tegelijk'],
        ['lijst', [
          'Een <b>zzp\'er die zelf werkt</b>. Een bedrijf kan jou vragen voor een shift, net als elke andere zzp\'er.',
          'De <b>schakel tussen een bedrijf en je mensen</b>. Een bedrijf vraagt je om een aantal mensen per shift. Jij kiest wie er komt.'
        ]],
        ['h', 'Alles loopt via jou'],
        ['p', 'Wat een bedrijf voor je mensen heeft, komt eerst bij jou: aanvragen, wijzigingen in de tijden en documenten. Jij geeft het door, met jouw naam erbij. Het bedrijf praat met jou, jij met je mensen.'],
        ['h', 'Wat alleen jij hebt'],
        ['lijst', [
          'Aanvragen van bedrijven om aantallen per shift, met doorvragen aan je crew en namen sturen.',
          'Je crew, met per dag wie je kunt vragen.',
          'Doorgeven: een wijziging van een bedrijf zet jij door naar je mensen.',
          'Dossiers met je mensen die zzp\'er zijn. Met wie op je loonlijst staat, heb je geen dossier, alleen documenten.'
        ]],
        ['let', 'Kordis zegt niet of iemand zzp\'er is en niet of iets mag. Kordis legt vast wat jullie afspraken, zodat je het later kunt laten zien.']
      ],
      zie: ['twee-rollen', 'begrippen', 'startpunt'] },

    { id: 'twee-rollen', cat: 'begin', titel: 'Zelf werken en mensen leveren', kort: 'Hoe je eigen werk en het werk van je crew naast elkaar lopen.',
      scherm: 'uitvragen',
      woorden: 'zelf werken jij vraagt jou vraagt mensen leveren aantallen eigen shift twee rollen',
      blok: [
        ['p', 'Een bedrijf kan je op twee manieren vragen. In Uitvragen zie je het aan het label bij de aanvraag.'],
        ['tabel', [
          ['Label', 'Wat het betekent'],
          ['Vraagt jou', 'Het bedrijf vraagt jou zelf voor een of meer shifts. Je antwoordt per shift voor jezelf, zoals elke zzp\'er.'],
          ['Vraagt 10 mensen (of een ander aantal)', 'Het bedrijf vraagt je om mensen. Je vraagt je crew door en stuurt de namen van wie ja zegt. Jij kunt jezelf ook sturen.']
        ]],
        ['h', 'Je staat zelf in je crew'],
        ['p', 'In Crew sta je bovenaan, met <i>jij</i> erbij. Zo kun je jezelf sturen bij een aanvraag om mensen, op dezelfde manier als ieder ander. Je eigen afspraken met bedrijven staan bij Opdrachtgevers.'],
        ['vb', 'Licht &amp; Co vraagt jou voor het Lichtfestival op za 30 jan: dat is <i>Vraagt jou</i>. Meers EventSupport vraagt 10 mensen voor Festival Zuid: dat is een aanvraag om mensen, en daar stuurde je onder meer jezelf voor vrijdag en zaterdag.']
      ],
      zie: ['uitvragen-lijst', 'namen-sturen', 'crew-overzicht'] },

    { id: 'begrippen', cat: 'begin', titel: 'Begrippen op een rij', kort: 'De woorden die je in Kordis tegenkomt, kort uitgelegd.',
      woorden: 'woordenlijst begrippen betekenis aanvraag doorvragen namen sturen namen delen crew loonlijst beschermtermijn paspoort dossier vaste afspraak',
      blok: [
        ['tabel', [
          ['Begrip', 'Wat het betekent'],
          ['Aanvraag', 'Een bedrijf vraagt je om een aantal mensen per shift. In het menu heet de lijst Uitvragen.'],
          ['Doorvragen', 'Je vraagt mensen uit je crew of ze kunnen op de shifts van een aanvraag.'],
          ['Namen sturen', 'Je stuurt het bedrijf de namen van wie ja zei. Een naam sturen is een ja voor die persoon.'],
          ['Namen delen', 'Per bedrijf en per persoon kies je of het bedrijf iemand bij naam en beschikbaarheid ziet. Uit: het bedrijf ziet alleen hoeveel je kunt leveren.'],
          ['Crew', 'Alle mensen die via jou werken, jijzelf erbij. Ieder heeft een eigen account.'],
          ['Loonlijst', 'Iemand die bij jou in dienst is. Geen dossier met jou, alleen een uurloon dat alleen jij ziet.'],
          ['Zzp\'er in je crew', 'Iemand met een eigen onderneming die jij inhuurt. Jij bent zijn opdrachtgever, met een afspraak en een dossier.'],
          ['Vasthouden', 'Hoe lang je namen of je eigen ja gelden. Kiest het bedrijf in die tijd niet, dan vervallen ze vanzelf.'],
          ['Doorgeven', 'Een wijziging van het bedrijf zet jij door naar je mensen, met jouw naam erbij.'],
          ['Voorwaarden', 'Je aanbod in sets, met een prijs per persoon. Nog geen afspraak.'],
          ['Vaste afspraak', 'Wat je met een bedrijf hebt getekend, met een prijs per persoon en eventueel een beschermtermijn.'],
          ['Beschermtermijn', 'Een periode in je vaste afspraak waarin het bedrijf iemand die jij plaatste alleen via jou kan kiezen.'],
          ['Klus', 'Werk waarvoor een bedrijf iemand van Vlad Crew op een plek zette.'],
          ['Dossier', 'Hoe een samenwerking per klus is afgesproken, langs negen gezichtspunten.'],
          ['Paspoort', 'Certificaten, verzekeringen, intake en voorwaarden van een persoon. Ieder houdt zijn eigen paspoort bij.'],
          ['Opdrachtbevestiging', 'Het document bij een dossier dat beide partijen tekenen.']
        ]]
      ],
      zie: ['wat-is-kordis', 'loonlijst-zzp', 'namen-delen'] },

    { id: 'startpunt', cat: 'begin', titel: 'Je Startpunt', kort: 'Wat er op je Startpunt staat en wat je er direct kunt doen.',
      scherm: 'startpunt',
      woorden: 'startpunt home dashboard overzicht taken wat op je wacht komende klussen recent cijfers',
      blok: [
        ['p', 'Je Startpunt laat zien wat je moet doorgeven, wat op je wacht, en wie van je crew wanneer kan.'],
        ['h', 'Van boven naar beneden'],
        ['lijst', [
          '<b>De balk bovenaan</b>: het belangrijkste van nu, met een knop. Bijvoorbeeld Namen sturen.',
          '<b>Vier cijfers</b>: Open aanvragen, Nieuwe ja\'s van je crew die je nog niet stuurde, Je crew (hoeveel mensen, hoeveel met hun agenda gekoppeld) en Dossiers nog niet rond.',
          '<b>Je crew volgende week</b>: per persoon per dag of iemand vast, ingepland, ja gezegd, bezet of vrij is.',
          '<b>Wat op je wacht</b>: je taken, met een filter.',
          '<b>Komende klussen</b>: met wie er van jou meegaat en hoeveel plekken een naam hebben.',
          '<b>Recent</b>: wat er laatst gebeurde. Alle meldingen opent de hele lijst.'
        ]],
        ['h', 'Het filter bij Wat op je wacht'],
        ['tabel', [
          ['Keuze', 'Wat je ziet'],
          ['Aanvragen', 'Namen die je kunt sturen.'],
          ['Doorgeven', 'Een nieuwe tijd of een document dat naar je mensen moet.'],
          ['Dossier', 'Een dossier met een van je zzp\'ers dat nog niet rond is.'],
          ['Tekenen', 'Een document dat op jouw handtekening wacht.'],
          ['Wacht op ander', 'Iets waarop je wacht, zoals iemand die nog niet antwoordde. Daar staat Herinner bij.']
        ]],
        ['vb', 'Op maandag 4 januari staat bovenaan: Meers EventSupport vraagt 10 mensen voor Festival Zuid. Je stuurde 4 namen, en sinds gisteren zeiden er nog 3 van je crew ja. Onder Wat op je wacht staat ook dat Joris Peters nog niet antwoordde.'],
        ['tip', 'Naar je crew rechtsboven brengt je naar het hele overzicht, ook voor andere weken.']
      ],
      zie: ['wie-kan-wanneer', 'menu', 'namen-sturen'] },

    { id: 'menu', cat: 'begin', titel: 'Waar staat wat', kort: 'Het menu links, per groep uitgelegd.',
      woorden: 'menu navigatie zijbalk waar vind ik uitvragen klussen crew dossiers opdrachtgevers help instellingen zoeken bel',
      blok: [
        ['tabel', [
          ['Menu', 'Wat je er doet'],
          ['Startpunt', 'Je overzicht van vandaag.'],
          ['Werk · Uitvragen', 'Aanvragen van bedrijven, aan jou of om mensen.'],
          ['Werk · Klussen', 'Werk waarop een bedrijf iemand van Vlad Crew zette.'],
          ['Werk · Agenda', 'Je maand, alleen jij of met je mensen.'],
          ['Werk · Opdrachtgevers', 'De bedrijven waarvoor je werkt, met je vaste afspraken.'],
          ['Mijn mensen · Crew', 'Je mensen, wie wanneer kan, en wat je met ieder afsprak.'],
          ['Mijn mensen · Dossiers', 'Je dossiers met je mensen die zzp\'er zijn.'],
          ['Voor jou · Paspoort', 'Je eigen paspoort, en wat bij je mensen aandacht vraagt.'],
          ['Voor jou · Voorwaarden', 'Je sets met een prijs per persoon.'],
          ['Voor jou · Berichten', 'Je gesprekken met bedrijven en je mensen.'],
          ['Voor jou · Te ondertekenen', 'Documenten die op een handtekening wachten.'],
          ['Help en Instellingen', 'Onderaan in het menu.']
        ]],
        ['p', 'Rechtsboven staat de bel voor je meldingen, en je account met Instellingen, Account en Uitloggen. Een getal in het menu zegt hoeveel er op je wacht.']
      ],
      zie: ['startpunt', 'meldingen'] },

    { id: 'wie-ziet-wat', cat: 'begin', titel: 'Wie ziet wat', kort: 'Wat het bedrijf van je mensen ziet, en wat je mensen van het bedrijf zien.',
      woorden: 'privacy zichtbaar wie ziet wat bedrijf ziet mensen zien prijs uurloon nee gezegd doorgevraagd verborgen',
      blok: [
        ['p', 'Jij staat tussen het bedrijf en je mensen. Daarom ziet ieder alleen wat hij nodig heeft.'],
        ['h', 'Wat het bedrijf ziet'],
        ['lijst', [
          'De namen die je stuurt, per shift, met hun rol en certificaten.',
          'Hoeveel plekken nog open zijn.',
          'Wie op de klus staat en of een document getekend is.',
          'Je mensen met naam en beschikbaarheid, alleen als je de naam deelt met dat bedrijf.',
          'De prijs per persoon uit je set of afspraak. Deel je de naam niet, dan staat er bijvoorbeeld <i>een podiumbouwer van Vlad Crew</i>.'
        ]],
        ['h', 'Wat het bedrijf niet ziet'],
        ['lijst', [
          'Wie nee zei, wie nog niets zei en wie je doorvroeg.',
          'Je dossiers met je mensen.',
          'Wat je je mensen betaalt.',
          'Waarom iemand niet kan.'
        ]],
        ['h', 'Wat je mensen zien'],
        ['lijst', [
          'De shifts met de tijden en de plek, van jou.',
          'Wijzigingen en documenten, als jij ze doorgeeft.',
          'Hun eigen dossier met jou, als ze zzp\'er zijn en het is vastgelegd.'
        ]],
        ['p', 'Je mensen zien niet wat het bedrijf jou betaalt.'],
        ['h', 'Wat jij van je mensen ziet'],
        ['p', 'Uit hun agenda zie je alleen of ze vrij of bezet zijn, niet waarmee. Bij werk via jou zie je ook voor welk bedrijf en welk project.']
      ],
      zie: ['namen-delen', 'wie-kan-wanneer', 'doorvragen'] },

    // ---------- Aanvragen ----------
    { id: 'uitvragen-lijst', cat: 'aanvragen', titel: 'De lijst Uitvragen', kort: 'Open, Beantwoord en Afgerond, en wat er per regel staat.',
      scherm: 'uitvragen',
      woorden: 'uitvragen lijst open beantwoord afgerond tabbladen aanvragen overzicht antwoord graag snel terugkoppeling',
      blok: [
        ['p', 'In Uitvragen staan alle aanvragen van bedrijven: aan jou zelf en om mensen. Bovenaan zie je hoeveel er op je wacht.'],
        ['h', 'De drie tabbladen'],
        ['tabel', [
          ['Tabblad', 'Wanneer een aanvraag hier staat'],
          ['Open', 'Er zijn plekken zonder naam, of ja\'s van je crew die je nog niet stuurde. Of het bedrijf wacht op jouw eigen antwoord.'],
          ['Beantwoord', 'Elke plek heeft een naam of een nee. Je wacht op het bedrijf.'],
          ['Afgerond', 'Er is niets meer open: het bedrijf koos, koos anderen, of je kon niet.']
        ]],
        ['h', 'Wat er per regel staat'],
        ['lijst', [
          'Het project, het label <i>Vraagt jou</i> of <i>Vraagt 10 mensen</i>, het bedrijf, de plaats en de dagen.',
          'Per shift een blokje, zoals <i>vr 15 · 2 van 4</i>: twee van de vier plekken hebben een naam van jou.',
          'De stand, zoals <i>3 nieuwe ja\'s van je crew</i> of <i>Wacht op Podium Oost</i>.',
          'Wanneer het bedrijf terugkoppelt, of tot wanneer je namen vastgehouden worden.',
          '<i>Antwoord graag snel</i> als de aanvraag haast heeft.'
        ]],
        ['h', 'Standen in Afgerond'],
        ['tabel', [
          ['Stand', 'Wat het betekent'],
          ['Akkoord op jou, Tom en Ruben', 'Het bedrijf koos je namen. De klus staat bij Klussen.'],
          ['Dit keer niet', 'Het bedrijf koos andere mensen.'],
          ['Je kon niet', 'Je zei nee op een vraag aan jou.']
        ]],
        ['vb', 'Gala Stadhuis van Podium Oost staat bij Beantwoord: je stuurde jezelf, Mila en Daan voor vr 19 feb. Hun ja geldt tot di 2 feb.'],
        ['tip', 'Een regel openen gaat naar de aanvraag. Na akkoord brengt de knop je naar de klus.']
      ],
      zie: ['aanvraag-lezen', 'namen-sturen', 'vasthouden'] },

    { id: 'vraag-aan-jou', cat: 'aanvragen', titel: 'Een vraag aan jou zelf beantwoorden', kort: 'Als een bedrijf jou vraagt, niet je mensen.',
      scherm: 'uitvragen',
      woorden: 'vraagt jou zelf antwoorden ja nee shift beantwoorden eigen antwoord lichtfestival',
      blok: [
        ['p', 'Bij <i>Vraagt jou</i> antwoord je per shift voor jezelf, net als elke zzp\'er. De knop heet Beantwoorden.'],
        ['lijst', [
          'Je ja geldt zo lang als je vasthoudt. Dat stel je in bij je Agenda, onder Dagen vasthouden.',
          'Een nee is gewoon, zonder reden. In Afgerond staat dan <i>Je kon niet</i>.'
        ]],
        ['vb', 'Licht &amp; Co vraagt jou voor het Lichtfestival in Venlo, za 30 jan van 16:00 tot 01:00. Licht &amp; Co koppelt terug voor vr 15 jan.']
      ],
      zie: ['twee-rollen', 'vasthouden', 'uitvragen-lijst'] },

    { id: 'aanvraag-lezen', cat: 'aanvragen', titel: 'Een aanvraag om mensen lezen', kort: 'Wat er bovenaan een aanvraag staat, en wat het betekent.',
      scherm: 'uitvraag',
      woorden: 'aanvraag openen lezen bericht terugkoppeling per shift plekken wat meers ziet daarna festival zuid',
      blok: [
        ['p', 'Een aanvraag opent vanuit Uitvragen. Bovenaan staat wie vraagt, hoeveel mensen, het project, de plek en de dagen.'],
        ['h', 'Bovenaan'],
        ['lijst', [
          '<b>Terugkoppeling voor</b>: de dag waarop je hoort wie het bedrijf kiest.',
          '<b>Het bericht</b> van het bedrijf, met de naam van wie het schreef.',
          '<b>Een naam sturen is een ja voor die persoon.</b> Het bedrijf kiest uit je namen. Wie het kiest, staat in jouw planning en in zijn eigen agenda.'
        ]],
        ['h', 'Per shift'],
        ['p', 'Per shift de dag, de tijden, het werk en de rol, met <i>2 van 4 met een naam</i> en een balkje. Daaronder je crew met per persoon de agenda, de stand en wat je nu kunt doen. Wie niet gevraagd is of nee zei, staat ingeklapt onder <i>Nog 3 van je crew, niet gevraagd of nee</i>.'],
        ['h', 'Rechts'],
        ['lijst', [
          '<b>Wat het bedrijf ziet</b>: hoeveel namen je stuurde en hoeveel plekken nog open zijn.',
          '<b>Je voorwaarden</b>: de set die bij deze aanvraag hoort.',
          '<b>Daarna</b>: wat er gebeurt als het bedrijf kiest.'
        ]],
        ['vb', 'Meers EventSupport vraagt 10 mensen voor Festival Zuid in Park Zuid in Eindhoven, vr 15 tot zo 17 jan. Pascal schrijft: op vrijdag graag Anna erbij, die kent de bouw van vorig jaar. Meers koppelt terug voor ma 11 jan.']
      ],
      zie: ['stand-per-persoon', 'doorvragen', 'namen-sturen'] },

    { id: 'doorvragen', cat: 'aanvragen', titel: 'Je crew doorvragen', kort: 'Vraag je mensen of ze kunnen op de shifts van een aanvraag.',
      scherm: 'uitvraag',
      woorden: 'doorvragen crew vragen uitnodigen mensen vragen of ze kunnen shifts kiezen bericht deadline',
      blok: [
        ['p', 'Voordat je namen stuurt, vraag je je mensen of ze kunnen. Dat heet doorvragen.'],
        ['stappen', [
          'Open de aanvraag en klik rechtsboven op <b>Crew doorvragen</b>.',
          'Vink aan <b>voor welke shifts</b> je vraagt.',
          'Vink aan <b>wie</b> je vraagt. Bij ieder staat of hij vrij is op een of meer shifts, of dat hij geen agenda heeft gekoppeld.',
          'Pas het <b>bericht</b> aan als je wilt, bijvoorbeeld met de dag waarop je het antwoord wilt.',
          'Klik op <b>Doorvragen</b>.'
        ]],
        ['p', 'Je ziet daarna hun antwoord per shift. Een enkele persoon voor een enkele shift vraag je ook met <b>Doorvragen</b> in zijn regel.'],
        ['h', 'Wat je mensen krijgen'],
        ['p', 'Ze krijgen de shifts met de tijden en de plek, van jou. Niet wat het bedrijf betaalt. Ze antwoorden in hun eigen account met ja, nee of andere tijden.'],
        ['h', 'Wie je niet kunt doorvragen'],
        ['lijst', [
          'Iemand die nog onder Uitgenodigd staat: zonder account ziet hij geen shifts.',
          'Iemand die je uit je crew haalde.'
        ]],
        ['tip', 'Iemand zonder gekoppelde agenda kun je toch doorvragen. Kordis zegt erbij dat niet te zien is of hij vrij is.'],
        ['vb', 'Voor Festival Zuid vraag je Tom, Daan, Ruben en Mila door, met het bericht: Kun je op Festival Zuid? Laat het me voor vr 8 jan weten.']
      ],
      zie: ['stand-per-persoon', 'namen-sturen', 'geen-agenda'] },

    { id: 'stand-per-persoon', cat: 'aanvragen', titel: 'De stand per persoon in een aanvraag', kort: 'Gestuurd, Ja, Gevraagd, Nee of Niet gevraagd, en wat je bij elk kunt doen.',
      scherm: 'uitvraag',
      woorden: 'stand status gestuurd ja gevraagd nee niet gevraagd herinneren agenda vrij bezet niet te zien',
      blok: [
        ['p', 'Onder elke shift staat je crew. Per persoon zie je drie dingen: de agenda, de stand en wat je kunt doen.'],
        ['h', 'De stand'],
        ['tabel', [
          ['Stand', 'Wat het betekent, en wat je kunt doen'],
          ['Gestuurd', 'Je stuurde deze naam naar het bedrijf. Je kunt hem <b>Terugtrekken</b>, zolang het bedrijf niet koos.'],
          ['Ja · nog niet gestuurd', 'Hij zei ja. Het bedrijf ziet het nog niet. Vink hem aan bij <b>Sturen</b>.'],
          ['Gevraagd', 'Je vroeg hem door, hij antwoordde nog niet. De dag van je vraag staat erbij. Je kunt <b>Herinneren</b>.'],
          ['Nee', 'Hij kan niet. Het bedrijf ziet het niet.'],
          ['Niet gevraagd', 'Je vroeg hem nog niet voor deze shift. Je kunt <b>Doorvragen</b>.']
        ]],
        ['h', 'De agenda'],
        ['tabel', [
          ['Agenda', 'Wat het betekent'],
          ['Vrij', 'Niets in zijn agenda op die tijd.'],
          ['Bezet', 'Iets in zijn eigen agenda. Je ziet niet wat.'],
          ['Niet te zien', 'Hij koppelde geen agenda.']
        ]],
        ['p', 'Herinneren stuurt hem een herinnering, van jou. Op je Startpunt staat iemand die niet antwoordt ook bij Wacht op ander, met Herinner.'],
        ['vb', 'Op vr 15 jan: jij en Anna Gestuurd, Sanne en Mila Ja, Joris Gevraagd op za 2 jan en Niet te zien, Ruben Nee met eigen agenda.']
      ],
      zie: ['namen-sturen', 'doorvragen', 'terugtrekken'] },

    { id: 'namen-sturen', cat: 'aanvragen', titel: 'Namen sturen aan een bedrijf', kort: 'Kies welke ja\'s het bedrijf te zien krijgt, en stuur ze.',
      scherm: 'uitvraag',
      woorden: 'namen sturen versturen kiezen ja aanvinken bedrijf laten zien leveren voorstellen',
      blok: [
        ['p', 'Een ja van je crew gaat niet vanzelf naar het bedrijf. Jij vinkt hem aan en stuurt hem. Zo kies jij wie het bedrijf ziet.'],
        ['stappen', [
          'Open de aanvraag. Elke ja staat al aangevinkt bij <b>Sturen</b>.',
          'Haal het vinkje weg bij wie je niet wilt sturen.',
          'Onderaan staat hoeveel namen klaar staan om te sturen.',
          'Klik op <b>Namen sturen</b>.'
        ]],
        ['p', 'Bovenaan zie je daarna bijvoorbeeld: Je stuurde 4 namen naar Meers EventSupport. Meers koppelt terug voor ma 11 jan. De stand van die mensen wordt Gestuurd.'],
        ['h', 'Wat het betekent'],
        ['lijst', [
          'Een naam sturen is een ja voor die persoon.',
          'Je namen gelden zo lang als je vasthoudt. Kiest het bedrijf in die tijd niet, dan vervallen ze vanzelf.',
          'Het bedrijf ziet je namen per shift, met hun rol en certificaten. Niet wie nee zei of wie je nog niet vroeg.',
          'Je kunt ook later meer sturen.'
        ]],
        ['p', 'Je eigen ja stuur je op dezelfde manier: je staat er zelf tussen met <i>jij</i>.'],
        ['let', 'Staat er geen naam klaar, dan kan de knop Namen sturen niet.']
      ],
      zie: ['vasthouden', 'reserve', 'na-akkoord'] },

    { id: 'voorkeur-bedrijf', cat: 'aanvragen', titel: 'Als een bedrijf iemand van jou vraagt', kort: 'Een voorkeur van het bedrijf is een wens. Jij kiest wie je stuurt.',
      scherm: 'uitvraag',
      woorden: 'voorkeur bedrijf vraagt naam wens favoriet meers vraagt anna graag erbij',
      blok: [
        ['p', 'Een bedrijf kan in een aanvraag zeggen wie het graag ziet. Bij die persoon staat dan een eigen teken, zoals <i>Meers vraagt Anna</i>.'],
        ['lijst', [
          'Het is een wens. Jij kiest nog steeds wie je stuurt.',
          'Stuur je die persoon niet, dan ziet het bedrijf alleen dat hij er niet bij is. Niet waarom.',
          'Een bedrijf kan alleen iemand bij naam noemen als je die naam met het bedrijf deelt.'
        ]],
        ['vb', 'Pascal Meers vraagt op vrijdag graag Anna Bakker. Je stuurde Anna voor vr 15 jan. Voor za 16 jan vroeg je haar ook, maar ze antwoordde nog niet.']
      ],
      zie: ['namen-delen', 'namen-sturen'] },

    { id: 'reserve', cat: 'aanvragen', titel: 'Een shift vol en een reserve', kort: 'Meer namen sturen dan er plekken zijn.',
      scherm: 'uitvraag',
      woorden: 'reserve vol extra naam meer namen dan plekken overboeken',
      blok: [
        ['p', 'Heeft elke plek van een shift een naam, dan staat er: Elke plek heeft een naam. Een extra ja stuur je als reserve.'],
        ['lijst', [
          'Je kunt meer namen sturen dan er plekken zijn.',
          'Het bedrijf ziet die extra naam als <b>Reserve</b>.',
          'Het bedrijf kiest zelf wie het neemt.'
        ]]
      ],
      zie: ['namen-sturen', 'terugtrekken'] },

    { id: 'terugtrekken', cat: 'aanvragen', titel: 'Een naam terugtrekken', kort: 'Iemand toch niet sturen, nadat je hem al stuurde.',
      scherm: 'uitvraag',
      woorden: 'terugtrekken intrekken naam weg toch niet ongedaan maken plek open',
      blok: [
        ['p', 'Bij een naam met de stand Gestuurd staat <b>Terugtrekken</b>.'],
        ['lijst', [
          'Dat kan zolang het bedrijf nog niet koos.',
          'Het bedrijf krijgt een melding dat er een plek weer open is.',
          'Koos het bedrijf al, dan is het een klus. Dan gebruik je Afmelden op de klus.'
        ]]
      ],
      zie: ['afmelden', 'namen-sturen'] },

    { id: 'vasthouden', cat: 'aanvragen', titel: 'Hoe lang je namen gelden', kort: 'Vasthouden: tot wanneer een ja of een gestuurde naam geldt.',
      scherm: 'agenda',
      woorden: 'vasthouden vastgehouden tot vervallen verlopen hoelang geldig dagen vasthouden termijn ja vervalt',
      blok: [
        ['p', 'Een gestuurde naam of je eigen ja geldt niet voor altijd. Hij geldt zo lang als je vasthoudt.'],
        ['lijst', [
          'Kiest het bedrijf in die tijd niemand, dan vervallen je namen vanzelf.',
          'Een dag ervoor krijg jij een melding, en je mensen ook.',
          'In Uitvragen staat bij de aanvraag tot wanneer, zoals <i>ja geldt tot di 2 feb</i>.'
        ]],
        ['h', 'Zelf instellen'],
        ['p', 'Het aantal dagen zet je in je Agenda, rechts onder Hoe je beschikbaar bent, bij <b>Dagen vasthouden</b>. Het telt vanaf de dag van je antwoord.'],
        ['let', 'Een nieuw aantal geldt voor je volgende antwoorden. Wat je al toezegde, houdt zijn datum.'],
        ['tip', 'Je mensen op je loonlijst hebben geen eigen vasthouden. Hun ja geldt tot jij laat weten of ze gaan.']
      ],
      zie: ['namen-sturen', 'blokkeren', 'uitvragen-lijst'] },

    { id: 'voorwaarden-bij-aanvraag', cat: 'aanvragen', titel: 'Je voorwaarden bij een aanvraag', kort: 'Welke prijzen gelden voor de namen die je stuurt.',
      scherm: 'uitvraag',
      woorden: 'voorwaarden set kiezen prijs aanvraag zonder vaste afspraak crew podium heftruck tarief',
      blok: [
        ['p', 'Rechts in een aanvraag staat het blok <b>Je voorwaarden</b>. Daar zie je welke prijzen gelden voor de namen die je stuurt.'],
        ['lijst', [
          'Heb je met het bedrijf een vaste afspraak voor deze rol, dan geldt die.',
          'Heb je die nog niet, dan kies je hier een set uit je Voorwaarden. Een eigen prijs voor een persoon staat in de set.',
          'Wat je kiest, staat later op de klus bij De afspraken, met <i>gekozen bij je namen</i>.'
        ]],
        ['vb', 'Bij Festival Zuid geldt voor vr en za je vaste afspraak Crew podium met Meers. Voor zo 17 jan, als heftruckchauffeur, heb je geen vaste afspraak: daar geef je Crew met heftruck mee.']
      ],
      zie: ['voorwaarden-sets', 'vaste-afspraak', 'afspraken-klus'] },

    { id: 'na-akkoord', cat: 'aanvragen', titel: 'Als het bedrijf je mensen kiest', kort: 'Van gestuurde namen naar een klus.',
      scherm: 'klus',
      woorden: 'akkoord gekozen ingepland klus na sturen wat gebeurt er daarna bevestigd',
      blok: [
        ['p', 'Kiest het bedrijf iemand van jou, dan krijg jij de klus. Je crew hoort het van jou.'],
        ['stappen', [
          'Je krijgt een melding, bijvoorbeeld: Meers EventSupport koos jou, Tom Smit en Ruben Jansen voor Andre Rieu.',
          'De klus staat bij Klussen. Wie gekozen is, staat in jouw planning en in zijn eigen agenda.',
          'Met je zzp\'ers op de klus rond je een eigen dossier af.',
          'Het bedrijf stuurt een opdrachtbevestiging voor jou en je mensen. Die teken jij als Vlad Crew.'
        ]],
        ['p', 'Een wijziging van het bedrijf komt daarna eerst bij jou. Zie Een wijziging doorgeven.'],
        ['tip', 'Namen waaruit het bedrijf nog niet koos, staan bij Uitvragen, niet bij Klussen.']
      ],
      zie: ['klus-scherm', 'doorgeven', 'dossier-afronden'] },

    // ---------- Crew ----------
    { id: 'crew-overzicht', cat: 'crew', titel: 'Het scherm Crew', kort: 'Je mensen op een rij, met zoeken en filters.',
      scherm: 'crew',
      woorden: 'crew mensen lijst overzicht medewerkers team zoeken filter rollen zzp loonlijst',
      blok: [
        ['p', 'In Crew staan al je mensen, jijzelf erbij. Bovenaan staat hoeveel mensen en hoeveel met hun agenda gekoppeld.'],
        ['h', 'Wat je ziet'],
        ['lijst', [
          '<b>Wie kan wanneer</b>: de week van je crew, met pijlen naar andere weken.',
          '<b>Zoeken en filters</b>: zoek op naam, kies Iedereen, Zzp\'ers of Loonlijst, en kies een rol.',
          '<b>De lijst</b>: per persoon zzp\'er of loonlijst, rollen, certificaten en komende shifts.',
          '<b>Uitgenodigd</b>: wie je uitnodigde en nog niet accepteerde.'
        ]],
        ['p', 'Een regel klapt open. Daar staan de afspraak met jou, het dossier, met welke bedrijven je de naam deelt, en de agenda. Zie Een persoon in je crew.'],
        ['tip', 'Een certificaat dat verlopen is of binnenkort verloopt, staat in de lijst opvallend gemarkeerd.']
      ],
      zie: ['crew-persoon', 'wie-kan-wanneer', 'iemand-toevoegen'] },

    { id: 'wie-kan-wanneer', cat: 'crew', titel: 'Wie kan wanneer', kort: 'De week van je crew, uit hun eigen agenda\'s.',
      scherm: 'crew',
      woorden: 'beschikbaarheid rooster week vrij bezet ingepland vast ja gezegd niet te zien wie kan wanneer',
      blok: [
        ['p', 'Per persoon per dag zie je een vakje. De kleur komt uit de agenda van die persoon en uit het werk via jou.'],
        ['tabel', [
          ['Vakje', 'Wat het betekent'],
          ['Vast', 'Op een klus die het bedrijf bevestigde.'],
          ['Ingepland', 'Op een plek gezet, nog niet bevestigd.'],
          ['Ja gezegd', 'Ja op een aanvraag, het bedrijf koos nog niet.'],
          ['Bezet', 'Iets in zijn eigen agenda. Je ziet niet wat.'],
          ['Vrij', 'Niets op die dag.'],
          ['Niet te zien (gestreept)', 'Geen agenda gekoppeld. Vraag het hem zelf.']
        ]],
        ['p', 'Een vakje openen toont wat er die dag staat. Bij Ja gezegd en Ingepland zie je ook voor welk bedrijf en welk project, want dat is werk via jou. Bij Bezet niet: dat is iemands eigen agenda.'],
        ['p', 'Op je Startpunt staat dezelfde week, voor volgende week. In Crew blader je met de pijlen.']
      ],
      zie: ['geen-agenda', 'agenda', 'andere-leverancier'] },

    { id: 'loonlijst-zzp', cat: 'crew', titel: 'Loonlijst of zzp\'er in je crew', kort: 'Het verschil, en wat het betekent voor afspraken, dossiers en tekenen.',
      scherm: 'crew',
      woorden: 'loonlijst in dienst werknemer zzp zelfstandige verschil dossier uurloon arbeidscontract factuur',
      blok: [
        ['p', 'Bij iedereen in je crew kies je hoe hij voor je werkt. Dat bepaalt wat er nodig is.'],
        ['h', 'Op je loonlijst'],
        ['tabel', [
          ['Onderwerp', 'Hoe het werkt'],
          ['Afspraak met jou', 'Een uurloon. Alleen jij ziet het.'],
          ['Dossier', 'Geen dossier. Hij heeft een arbeidscontract buiten Kordis.'],
          ['Opdrachtbevestiging', 'Tekent hij niet.'],
          ['Documenten van een project', 'Tekent hij wel, zoals een RI&amp;E.'],
          ['Berichten', 'Geen regel over werkinstructies: je bent zijn werkgever.']
        ]],
        ['h', 'Zzp\'er in je crew'],
        ['tabel', [
          ['Onderwerp', 'Hoe het werkt'],
          ['Afspraak met jou', 'Een afspraak, zoals een vaste afspraak met een prijs per uur. Hij factureert jou.'],
          ['Dossier', 'Een dossier per klus. Jij bent zijn opdrachtgever.'],
          ['Opdrachtbevestiging', 'Tekent hij met jou, na het vastleggen van het dossier.'],
          ['Documenten van een project', 'Tekent hij ook.'],
          ['Berichten', 'De regel over werkinstructies staat erbij.']
        ]],
        ['p', 'Het bedrijf heeft met je mensen geen eigen afspraak en geen dossier. Het papierwerk met hen is van jou.'],
        ['let', 'Kordis bepaalt niet of iemand zzp\'er is. Je kiest het zelf, en het dossier legt vast hoe jullie het afspraken.'],
        ['vb', 'Tom Smit, Ruben Jansen en Sanne Visser zijn zzp\'er. Anna Bakker, Mila de Groot, Daan Kok en Joris Peters staan op je loonlijst.']
      ],
      zie: ['twee-soorten-dossiers', 'crew-persoon', 'werkinstructies'] },

    { id: 'iemand-toevoegen', cat: 'crew', titel: 'Iemand aan je crew toevoegen', kort: 'Uitnodigen per mail, en wat er gebeurt tot hij accepteert.',
      scherm: 'crew',
      woorden: 'toevoegen uitnodigen nieuw persoon crew mail account uitgenodigd opnieuw sturen accepteren kim',
      blok: [
        ['stappen', [
          'Klik in Crew op <b>+ Iemand toevoegen</b>.',
          'Vul de naam en het e-mailadres in.',
          'Kies hoe hij voor je werkt: <b>Zzp\'er</b> (met een dossier tussen jullie) of <b>Op je loonlijst</b> (zonder dossier).',
          'Kies een rol, zoals Podiumbouwer, Heftruckchauffeur of Rigger.',
          'Klik op <b>Uitnodigen</b>.'
        ]],
        ['p', 'Hij krijgt een uitnodiging per mail en maakt een eigen account. Dan koppelt hij zelf zijn agenda en houdt hij zijn eigen paspoort bij.'],
        ['h', 'Uitgenodigd'],
        ['lijst', [
          'Tot hij accepteert, staat hij onder <b>Uitgenodigd</b>, met de datum.',
          'Je kunt hem nog niet doorvragen: zonder account ziet hij geen shifts.',
          'Een bericht aan hem kan ook pas als hij er is.',
          'Met <b>Opnieuw sturen</b> krijgt hij de uitnodiging nog een keer.'
        ]],
        ['p', 'Accepteert hij, dan krijg je een melding. Komt er iemand bij, dan staat hij in elke set van je Voorwaarden leeg tot jij een prijs invult.'],
        ['vb', 'Kim de Vries, zzp\'er, is uitgenodigd op zo 3 jan en heeft nog geen account. In je Paspoort staat bij haar: uitgenodigd, nog geen paspoort.']
      ],
      zie: ['loonlijst-zzp', 'crew-persoon', 'voorwaarden-sets'] },

    { id: 'crew-persoon', cat: 'crew', titel: 'Een persoon in je crew', kort: 'Wat er staat als je iemand openklapt, en de knoppen.',
      scherm: 'crew',
      woorden: 'persoon openklappen details afspraak dossier naam delen agenda rollen wijzigen bericht',
      blok: [
        ['p', 'Klik op iemand in de lijst. De regel klapt open met vier blokken.'],
        ['tabel', [
          ['Blok', 'Wat er staat'],
          ['Afspraak met jou', 'Bij een zzp\'er zijn afspraak, zoals vaste afspraak Podium met een prijs per uur. Bij de loonlijst het uurloon, dat alleen jij ziet.'],
          ['Dossier', 'Bij een zzp\'er de stand van zijn laatste dossier, met Afronden of Dossiers. Bij de loonlijst: niet nodig.'],
          ['Naam delen met', 'De bedrijven die hem bij naam zien. Wijzigen past het aan.'],
          ['Agenda', 'Welke agenda hij koppelde, of dat hij er geen heeft.']
        ]],
        ['h', 'De knoppen'],
        ['lijst', [
          '<b>Bericht</b>: opent een gesprek met hem.',
          '<b>Rollen wijzigen</b>: welke rollen hij voor jou doet.',
          '<b>Vraag agenda te koppelen</b>: alleen bij wie geen agenda heeft.',
          '<b>Uit je crew halen</b>: vraagt een bevestiging.'
        ]],
        ['p', 'Bij jezelf staat alleen dat je in je eigen crew staat, zodat je jezelf kunt sturen. Je afspraken staan bij Opdrachtgevers.']
      ],
      zie: ['namen-delen', 'uit-crew', 'loonlijst-zzp'] },

    { id: 'namen-delen', cat: 'crew', titel: 'Namen delen met een bedrijf', kort: 'Kies per bedrijf wie het bij naam en beschikbaarheid ziet.',
      scherm: 'opdrachtgevers',
      woorden: 'namen delen zichtbaar naam tonen beschikbaarheid aantallen anoniem voorkeur bedrijf ziet',
      blok: [
        ['p', 'Per bedrijf en per persoon zet je aan of dat bedrijf iemand bij naam ziet. Dat kan op twee plekken: in Crew per persoon, en bij Opdrachtgevers per bedrijf. Het is dezelfde keuze.'],
        ['tabel', [
          ['Stand', 'Wat het bedrijf ziet'],
          ['Aan', 'Bij een aanvraag ziet het bedrijf zijn naam en of hij kan. Zo kan het een voorkeur noemen.'],
          ['Uit', 'Hij telt alleen mee in hoeveel je kunt leveren. Geen naam.']
        ]],
        ['stappen', [
          'Ga naar Opdrachtgevers en klap het bedrijf open.',
          'Vink bij <b>Namen delen</b> aan wie het bedrijf mag zien.',
          'Of: open de persoon in Crew en klik bij Naam delen met op <b>Wijzigen</b>.'
        ]],
        ['p', 'Het bedrijf ziet nooit waarom iemand niet kan. Een naam die je stuurt bij een aanvraag, ziet het bedrijf altijd.'],
        ['vb', 'Meers ziet Anna, Tom, Ruben en Sanne bij naam. Mila en Daan tellen bij Meers alleen mee in het aantal.']
      ],
      zie: ['voorkeur-bedrijf', 'wie-ziet-wat', 'opdrachtgevers'] },

    { id: 'geen-agenda', cat: 'crew', titel: 'Iemand zonder gekoppelde agenda', kort: 'Wat je ziet en kunt als iemand zijn agenda niet koppelde.',
      scherm: 'crew',
      woorden: 'geen agenda niet gekoppeld niet te zien gestreept vragen koppelen joris',
      blok: [
        ['p', 'Wie geen agenda koppelde, staat gestreept in Wie kan wanneer, met <i>geen agenda</i>. In een aanvraag staat bij hem <b>Niet te zien</b>.'],
        ['lijst', [
          'Je kunt hem toch doorvragen. Kordis zegt erbij dat niet te zien is of hij vrij is.',
          'Wie geen agenda koppelt, geeft zelf door wanneer hij niet kan.',
          'Met <b>Vraag agenda te koppelen</b> in Crew, of <b>Vragen</b> in je Agenda, krijgt hij een mail met die vraag.'
        ]],
        ['p', 'Je mensen koppelen hun agenda in hun eigen account. Jij kunt dat niet voor ze doen.'],
        ['vb', 'Joris Peters heeft geen agenda gekoppeld. Je vroeg hem op za 2 jan door voor Festival Zuid, en hij antwoordde nog niet.']
      ],
      zie: ['wie-kan-wanneer', 'agenda-koppelen'] },

    { id: 'uit-crew', cat: 'crew', titel: 'Iemand uit je crew halen', kort: 'Wat blijft staan en wat verandert.',
      scherm: 'crew',
      woorden: 'uit crew halen verwijderen weg ontslaan stoppen persoon beschermtermijn vervalt',
      blok: [
        ['stappen', [
          'Open de persoon in Crew.',
          'Klik op <b>Uit je crew halen</b>.',
          'Bevestig.'
        ]],
        ['tabel', [
          ['Wat', 'Wat er gebeurt'],
          ['Lopende klussen', 'Blijven staan.'],
          ['Doorvragen', 'Kan niet meer.'],
          ['Vastgelegde dossiers', 'Blijven bewaard.'],
          ['De groep per klus in Berichten', 'Hij gaat eruit.'],
          ['De beschermtermijn', 'Vervalt voor hem.']
        ]],
        ['p', 'Zijn eigen account blijft van hem.']
      ],
      zie: ['beschermtermijn', 'crew-persoon'] },

    { id: 'andere-leverancier', cat: 'crew', titel: 'Als je mensen ook voor een ander werken', kort: 'Wat je ziet als iemand in je crew ook via een andere leverancier werkt.',
      scherm: 'crew',
      woorden: 'andere leverancier ook elders werken twee leveranciers bezet niet kan concurrent',
      blok: [
        ['p', 'Iemand in je crew kan ook in de crew van een andere leverancier staan, of zelf werk aannemen. Dat is zijn eigen zaak.'],
        ['lijst', [
          'Je ziet niet dat hij voor een ander werkt, en niet voor wie.',
          'Je ziet alleen dat hij op die dag bezet is, of dat hij nee zegt.',
          'Andersom ziet de andere leverancier ook niets van het werk via jou.'
        ]],
        ['vb', 'Anna Bakker werkt via jou en via Licht &amp; Klank. Vraagt Licht &amp; Klank haar voor een dag, dan zie jij in Wie kan wanneer alleen Bezet.']
      ],
      zie: ['wie-kan-wanneer', 'beschermtermijn'] },

    // ---------- Klussen ----------
    { id: 'klussen-lijst', cat: 'klussen', titel: 'De lijst Klussen', kort: 'Al het werk van Vlad Crew, met wie er van jou meegaat.',
      scherm: 'klussen',
      woorden: 'klussen lijst werk opdrachten wacht op mij komend geweest afgezegd filter wie bedrijf zoeken',
      blok: [
        ['p', 'Een klus staat hier zodra een bedrijf iemand van Vlad Crew op een plek zette: jou, je mensen, of allebei.'],
        ['h', 'De tabbladen'],
        ['tabel', [
          ['Tabblad', 'Wat erin staat'],
          ['Wacht op mij', 'Klussen waar je iets moet doen: doorgeven, doorsturen, tekenen, een dossier afronden.'],
          ['Komend', 'Alle klussen die nog komen.'],
          ['Geweest', 'Klussen die voorbij zijn.'],
          ['Afgezegd', 'Klussen die zijn geannuleerd of waarvoor is afgemeld.']
        ]],
        ['h', 'Per klus'],
        ['lijst', [
          'Het project met een label: Ingepland, Vast, Geweest of Geannuleerd.',
          'Het bedrijf, de plaats, de dagen en de rol.',
          'Wie er van jou gaan, jij eerst. Ga je zelf niet mee, dan staat er <i>jij niet</i>.',
          'Wat er nu van jou gevraagd wordt, zoals <i>Geef de nieuwe tijd door</i>.'
        ]],
        ['h', 'Filters'],
        ['p', 'Zoek een project, kies een bedrijf, of kies bij Wie: alleen jij, of een van je mensen. Zo zie je waar Tom op staat. In de lijst staan geen bedragen.'],
        ['tip', 'Namen waarvoor het bedrijf nog niet koos, staan bij Uitvragen. Bovenaan Klussen staat hoeveel aanvragen dat zijn.'],
        ['let', 'Een certificaat van een van je mensen dat verloopt voor de klus, staat er ook bij. Het houdt de klus niet tegen.']
      ],
      zie: ['klus-scherm', 'na-akkoord'] },

    { id: 'klus-standen', cat: 'klussen', titel: 'Ingepland, Vast en de andere standen', kort: 'Wat het label bij een klus betekent.',
      scherm: 'klus',
      woorden: 'ingepland vast optie bevestigd geweest geannuleerd afgemeld stand status label',
      blok: [
        ['tabel', [
          ['Label', 'Wat het betekent'],
          ['Ingepland', 'Het bedrijf zette jou of je mensen op een plek. De planning is nog niet bevestigd: het project staat nog op optie.'],
          ['Vast', 'Het bedrijf bevestigde de planning.'],
          ['Geweest', 'De klus is voorbij. Je kunt nog terugblikken of de uren zien.'],
          ['Geannuleerd', 'Het bedrijf annuleerde de klus. Je mensen kregen bericht.'],
          ['Afgemeld', 'Jij meldde jezelf of iemand af.']
        ]],
        ['vb', 'Andre Rieu staat op Ingepland: Meers zette jou, Tom en Ruben op een plek, maar het project staat nog op optie. Zodra Meers bevestigt, staat er Vast. Theater Tour, met Ruben, staat al op Vast.']
      ],
      zie: ['klussen-lijst', 'klus-scherm'] },

    { id: 'klus-scherm', cat: 'klussen', titel: 'Een klus openen', kort: 'Wat er op een klus staat en wat je er doet.',
      scherm: 'klus',
      woorden: 'klus scherm detail werkplek projectleider route certificaten documenten dossiers je mensen op deze klus',
      blok: [
        ['p', 'Een klus heeft dezelfde opbouw als bij elke zzp\'er, met wat alleen jij hebt.'],
        ['h', 'Links'],
        ['lijst', [
          '<b>Wat er nu van je gevraagd wordt</b>: met het aantal. Zoals een nieuwe tijd doorgeven, een document doorsturen, tekenen en een dossier afronden.',
          '<b>Je mensen op deze klus</b>: per persoon de shifts, of de nieuwe tijd is doorgegeven, en het dossier met jou.',
          '<b>De afspraken</b>: met het bedrijf, en met je mensen.',
          '<b>Projectchat</b>: de laatste berichten, met Naar de chat.',
          '<b>Afmelden</b>: onderaan.'
        ]],
        ['h', 'Rechts'],
        ['lijst', [
          '<b>Op de werkplek</b>: de projectleider met Bellen, en het adres met Route.',
          '<b>Dossiers</b>: je dossier met het bedrijf, en die met je zzp\'ers op de klus.',
          '<b>Documenten</b>: zoals de opdrachtbevestiging en een Veiligheidsinstructie, met hoeveel er getekend zijn.',
          '<b>Certificaten</b>: wat de klus vraagt en of het geldig is.'
        ]],
        ['p', 'Het bedrijf ziet wie er op de klus staat en of een document getekend is. Niet je dossiers met je mensen, en niet wat je hen betaalt.']
      ],
      zie: ['doorgeven', 'documenten-doorsturen', 'afspraken-klus'] },

    { id: 'doorgeven', cat: 'klussen', titel: 'Een wijziging doorgeven aan je mensen', kort: 'Een andere tijd van het bedrijf zet jij door, met jouw naam erbij.',
      scherm: 'klus',
      woorden: 'doorgeven wijziging nieuwe tijd verschoven tijden veranderd shift erbij eraf melden aan mensen',
      blok: [
        ['p', 'Een wijziging van het bedrijf, zoals een andere tijd of een shift erbij of eraf, komt eerst bij jou. Je mensen horen het van jou, met jouw naam erbij.'],
        ['stappen', [
          'Je krijgt een melding, zoals: Meers EventSupport veranderde de tijden van wo 13 jan. Geef het door aan je mensen.',
          'Open de klus. Bovenaan staat de wijziging met <b>Was</b>, <b>Wordt</b> en <b>Voor</b>.',
          'Klik op <b>Doorgeven aan</b> je mensen. Of eerst <b>Eerst Meers iets vragen</b>: dan opent een bericht aan het bedrijf.'
        ]],
        ['p', 'Na Doorgeven krijgen je mensen de nieuwe tijd van jou, en hun agenda is bijgewerkt. Bij Je mensen op deze klus staat dan <i>doorgegeven</i>.'],
        ['tabel', [
          ['Stand bij Nieuwe tijd', 'Wat het betekent'],
          ['niet doorgegeven', 'Hij weet het nog niet.'],
          ['doorgegeven', 'Hij kreeg de nieuwe tijd van jou.'],
          ['gezien', 'Bij jezelf: je zag het al.']
        ]],
        ['let', 'Je mensen horen een wijziging pas als jij op Doorgeven drukt. Zo kijk je eerst of het nog past.'],
        ['vb', 'Meers verschoof wo 13 jan van 08:00 tot 18:00 naar 07:00 tot 17:00. Jij ziet het al. Tom en Ruben horen het pas als jij doorgeeft. Op je Startpunt kan het ook met de knop Doorgeven.']
      ],
      zie: ['groep-per-klus', 'klus-scherm', 'meldingen'] },

    { id: 'documenten-doorsturen', cat: 'klussen', titel: 'Een document doorsturen aan je mensen', kort: 'Een RI&amp;E of Veiligheidsinstructie van het bedrijf naar je mensen.',
      scherm: 'klus',
      woorden: 'document doorsturen veiligheidsinstructie rie ri&e uitleenformulier tekenen laten tekenen mensen',
      blok: [
        ['p', 'Een document van het bedrijf voor iedereen op de klus, zoals een Veiligheidsinstructie of een RI&amp;E, stuur jij door.'],
        ['stappen', [
          'Open de klus. Bij Wat er nu van je gevraagd wordt staat het document, met per persoon de stand.',
          'Klik op <b>Doorsturen</b>.',
          'Je mensen krijgen het document om te tekenen in hun eigen account.'
        ]],
        ['tabel', [
          ['Stand per persoon', 'Wat het betekent'],
          ['nog niet gestuurd', 'Je stuurde het nog niet door.'],
          ['gestuurd', 'Hij heeft het, maar tekende nog niet.'],
          ['getekend', 'Hij tekende.']
        ]],
        ['p', 'Het bedrijf ziet per persoon of het getekend is. Ook wie op je loonlijst staat, tekent een document van een project.'],
        ['vb', 'Meers vraagt dat iedereen op Andre Rieu de Veiligheidsinstructie MECC leest en tekent. Jij tekende al, Tom en Ruben nog niet. Op Theater Tour moet hij nog naar Ruben.']
      ],
      zie: ['doorgeven', 'loonlijst-zzp', 'tekenen-lijst'] },

    { id: 'afspraken-klus', cat: 'klussen', titel: 'De afspraken op een klus', kort: 'Twee delen: wat het bedrijf jou betaalt, en wat jij je mensen betaalt.',
      scherm: 'klus',
      woorden: 'afspraken prijs tarief betaling factuur toeslag reiskosten klus wat verdien ik wat betaal ik',
      blok: [
        ['p', 'Op de klus staan de afspraken in twee delen. Alleen jij ziet beide.'],
        ['tabel', [
          ['Deel', 'Wat erin staat, en wie het ziet'],
          ['Met het bedrijf', 'De voorwaarden, de prijs per persoon, toeslagen, reiskosten en de betaling, zoals een factuur van Vlad Crew binnen 14 dagen. Dit zien jij en het bedrijf.'],
          ['Met je mensen', 'Per persoon wat jij hem betaalt en uit welke afspraak. Dit ziet alleen jij.']
        ]],
        ['p', 'Je factureert het bedrijf voor jou en je mensen samen. Je zzp\'ers factureren jou.']
      ],
      zie: ['vaste-afspraak', 'voorwaarden-bij-aanvraag', 'wie-ziet-wat'] },

    { id: 'afmelden', cat: 'klussen', titel: 'Afmelden en iemand voordragen', kort: 'Jezelf of een van je mensen afmelden, met de keuze een ander voor te dragen.',
      scherm: 'klus',
      woorden: 'afmelden afzeggen kan niet ziek vervanger voordragen ander iemand anders shift annuleren',
      blok: [
        ['p', 'Kan iemand toch niet, dan meld je hem af. Dat kan voor jezelf of voor een van je mensen, per shift. Je hoeft geen reden te geven.'],
        ['stappen', [
          'Klik onderaan de klus op <b>Afmelden</b>.',
          'Kies <b>wie</b>: jij of een van je mensen op de klus.',
          'Vink de <b>shifts</b> aan.',
          'Kies eventueel bij <b>Iemand uit je crew voordragen</b> een ander. Dat mag, het hoeft niet.',
          'Klik op <b>Afmelden</b>.'
        ]],
        ['lijst', [
          'Het bedrijf krijgt een melding van Kordis en de plekken komen open.',
          'Je mens hoort van jou dat hij is afgemeld.',
          'Draag je iemand voor, dan krijgt het bedrijf een voorstel en kiest het zelf of het die persoon neemt.',
          'Voordragen kan alleen uit je eigen crew. Bij ieder staat of hij vrij is.'
        ]],
        ['p', 'Ook zonder afmelden kun je met <b>Iemand voordragen</b> bij Je mensen op deze klus iemand uit je crew voorstellen.'],
        ['tip', 'Zegt een van je mensen in zijn eigen account dat hij toch niet kan, dan komt dat bij jou. Jij zoekt een ander en meldt het aan het bedrijf.'],
        ['vb', 'Tom kan op wo 13 jan niet. Je meldt hem af voor die shift en draagt Sanne Visser voor, die vrij is. Meers krijgt een melding en kiest of het Sanne neemt.']
      ],
      zie: ['terugtrekken', 'klus-scherm'] },

    { id: 'terugblik', cat: 'klussen', titel: 'Terugblikken na een klus', kort: 'Hoe het ging, en waar je terugblikken te zien zijn.',
      scherm: 'paspoort',
      woorden: 'terugblik review beoordelen hoe ging het feedback ervaring kerstmarkt',
      blok: [
        ['p', 'Na een klus kun je een tijd terugblikken. In Klussen staat bij de klus <i>Hoe ging het?</i> met de knop Beoordelen. In je Paspoort staat het ook onder Wat aandacht vraagt.'],
        ['lijst', [
          'Er staat tot wanneer het kan.',
          'Wat bedrijven over jou schreven, staat in je Paspoort onder Terugblikken.',
          'Er zijn geen sterren en geen gemiddelde.'
        ]],
        ['vb', 'Bij Kerstmarkt Noord van Meers kun je terugblikken tot zo 10 jan.']
      ],
      zie: ['paspoort-delen', 'klussen-lijst'] },

    // ---------- Voorwaarden en afspraken ----------
    { id: 'voorwaarden-sets', cat: 'afspraken', titel: 'Je voorwaarden: sets met een prijs per persoon', kort: 'Je aanbod aan bedrijven, per set, voor jou en elk van je mensen.',
      scherm: 'voorwaarden',
      woorden: 'voorwaarden set aanbod prijs per persoon tarief uurprijs dagprijs leeg laten nieuwe set',
      blok: [
        ['p', 'Voorwaarden is je aanbod, nog geen afspraak. Alleen wie je het aanbiedt, ziet het.'],
        ['h', 'Een set'],
        ['lijst', [
          'Elke set heeft een naam, zoals Crew podium of Crew met heftruck. Je wisselt bovenaan tussen je sets, of maakt er een met <b>+ Set toevoegen</b>.',
          'Per set een <b>prijs per persoon</b>, zonder btw: voor jezelf en voor elk van je mensen.',
          'Laat je een prijs leeg, dan bied je die persoon met deze set niet aan.',
          'Minstens een persoon met een prijs is verplicht.',
          'Toeslagen, reizen, verblijf en overig gelden voor iedereen in de set.'
        ]],
        ['h', 'Wat een opdrachtgever ziet'],
        ['p', 'Rechts staat <b>Zo ziet een opdrachtgever het</b>: vanaf de laagste prijs, de prijs per persoon, de toeslagen, reistijd, reiskosten en verblijf. Een opdrachtgever ziet de prijs per persoon, ook als hij die persoon niet bij naam mag zien. Dan staat er bijvoorbeeld <i>een podiumbouwer van Vlad Crew</i>.'],
        ['let', 'Wat je je mensen zelf betaalt, staat hier niet. Dat staat in Crew, en dat ziet niemand anders.'],
        ['tip', 'Kordis noemt nooit een prijs als suggestie. Komt je prijs omgerekend per uur onder het wettelijk minimum, dan staat er een neutrale regel bij. Opslaan kan wel.']
      ],
      zie: ['set-invullen', 'vaste-afspraak', 'voorwaarden-bij-aanvraag'] },

    { id: 'set-invullen', cat: 'afspraken', titel: 'Een set invullen en opslaan', kort: 'Elk veld van een set, en wat Opslaan en Aanbieden doen.',
      scherm: 'voorwaarden',
      woorden: 'set invullen toeslagen avond nacht weekend feestdag reistijd reiskosten km verblijf hotel maaltijden opslaan versie aanbieden archief verwijderen',
      blok: [
        ['tabel', [
          ['Veld', 'Wat je invult'],
          ['Naam van de set', 'Hoe de set heet.'],
          ['Prijs per persoon', 'Per uur of per dag. Bij een dagprijs vul je ook de uren in een dag in, anders kan opslaan niet.'],
          ['Toeslagen', 'Avond, Nacht, Weekend en Feestdag: een percentage van de prijs of een bedrag per uur erbij. Leeg laten kan.'],
          ['Reistijd voor eigen rekening', 'Eerste uur, eerste half uur of geen. Reistijd daarna reken je tegen je uurprijs.'],
          ['Reiskosten per km', 'Een bedrag per kilometer. Leeg: niet gerekend.'],
          ['Verblijf en maaltijden', 'Bij een klus van meer dagen: hotel, huisje of hotel, of niets nodig. En ontbijt, lunch of avondeten.'],
          ['Overig', 'Wat hier niet in past.']
        ]],
        ['h', 'Opslaan'],
        ['p', 'Onderaan staat of je wijzigingen hebt. <b>Opslaan</b> maakt een nieuwe versie. Waar je de set al aanbood of afsprak, blijft de oude versie gelden. Daarom staat rechts waar de set gebruikt wordt.'],
        ['h', 'Aanbieden'],
        ['p', '<b>Aanbieden</b> opent Opdrachtgevers, waar je kiest aan wie.'],
        ['h', 'Wat je met wie afsprak'],
        ['p', 'Onder de set staan je vaste afspraken, met Bekijken. Een vaste afspraak kan afwijken van je voorwaarden. Pas je een set aan, dan blijft een getekende afspraak zoals hij is.'],
        ['let', 'Een set verwijderen kan alleen als hij nergens is aangeboden. Anders gaat hij naar het archief.']
      ],
      zie: ['voorwaarden-sets', 'vaste-afspraak'] },

    { id: 'opdrachtgevers', cat: 'afspraken', titel: 'Je opdrachtgevers', kort: 'De bedrijven waarvoor je werkt, en wat je per bedrijf regelt.',
      scherm: 'opdrachtgevers',
      woorden: 'opdrachtgevers bedrijven klanten relatie overzicht per bedrijf paspoort delen klussen dossiers met jou',
      blok: [
        ['p', 'Bovenaan staat hoeveel bedrijven, en of er een voorstel op je wacht. Klik op een bedrijf om het open te klappen.'],
        ['h', 'Per bedrijf'],
        ['tabel', [
          ['Blok', 'Wat er staat'],
          ['Nieuw voorstel', 'Alleen als het bedrijf iets voorstelde. Met Akkoord, Tegenvoorstel en Afwijzen.'],
          ['Vaste afspraak', 'Je afspraak met prijs per persoon, beschermtermijn en handtekeningen. Of: Geen vaste afspraak, met Mijn voorwaarden aanbieden.'],
          ['Mijn paspoort delen', 'Aan of uit, voor jouw eigen paspoort.'],
          ['Namen delen', 'Wie van je mensen dit bedrijf bij naam ziet.'],
          ['Dossiers met jou', 'Dossiers waarin jij de zzp\'er bent en dit bedrijf de opdrachtgever.'],
          ['Klussen', 'Je klussen bij dit bedrijf, met een link naar Klussen.'],
          ['De relatie beëindigen', 'Onderaan.']
        ]],
        ['h', 'Het label bij een bedrijf'],
        ['tabel', [
          ['Label', 'Wat het betekent'],
          ['Getekend', 'Je hebt een getekende vaste afspraak.'],
          ['Voorstel wacht op jou', 'Het bedrijf stelde iets nieuws voor.'],
          ['Geen afspraak', 'Je geeft bij elke aanvraag je voorwaarden mee.']
        ]],
        ['h', 'De relatie beëindigen'],
        ['p', 'Na een bevestiging kan het bedrijf je niet meer uitvragen. Wat vastligt, blijft leesbaar. Het bedrijf staat daarna onder <b>Eerder</b>, met Bekijken.'],
        ['vb', 'Kerst &amp; Co staat onder Eerder: relatie beëindigd op 1 okt 2026, 2 klussen, alles blijft leesbaar.']
      ],
      zie: ['vaste-afspraak', 'opdrachtgever-uitnodigen', 'namen-delen'] },

    { id: 'vaste-afspraak', cat: 'afspraken', titel: 'Een vaste afspraak met een prijs per persoon', kort: 'Wat er in je afspraak met een bedrijf staat, en hoe je hem wijzigt.',
      scherm: 'opdrachtgevers',
      woorden: 'vaste afspraak contract raamafspraak prijs per persoon nieuwe afspraak voorstellen beëindigen geldt vanaf handtekeningen nieuw persoon',
      blok: [
        ['p', 'Een vaste afspraak is wat je met een bedrijf tekende. Hij heeft een prijs per persoon: voor jezelf en voor elk van je mensen die je aan dit bedrijf levert.'],
        ['tabel', [
          ['Onderdeel', 'Wat het is'],
          ['Voor', 'De rollen waarvoor de afspraak geldt.'],
          ['Prijs per uur', 'Per persoon, jij erbij.'],
          ['Verder', 'Toeslagen, reiskosten en betaling.'],
          ['Beschermtermijn', 'Hoe lang, of geen.'],
          ['Geldt vanaf', 'De datum van ingang.'],
          ['Handtekeningen', 'Wie tekende en wanneer.']
        ]],
        ['h', 'De knoppen'],
        ['lijst', [
          '<b>Nieuwe afspraak voorstellen</b>: een nieuwe afspraak met een datum van ingang.',
          '<b>Beëindigen</b>: de afspraak geldt niet meer voor nieuwe klussen. Lopende klussen houden deze afspraak.'
        ]],
        ['h', 'Een nieuw persoon in de afspraak'],
        ['p', 'Een nieuw persoon erbij is een kleine wijziging van de afspraak, die het bedrijf moet accepteren.'],
        ['p', 'Heb je met een bedrijf geen vaste afspraak, dan geef je bij elke aanvraag je voorwaarden mee. Met <b>Mijn voorwaarden aanbieden</b> kies je een set, of vul je zelf in wat jullie bespraken.'],
        ['vb', 'Met Podium Oost heb je Crew Podium Oost, getekend op 28 jun 2026, met een prijs voor jou, Ruben en Daan. Karin de Boer stelt nu voor Mila de Groot erbij te nemen.']
      ],
      zie: ['voorstel-beantwoorden', 'beschermtermijn', 'voorwaarden-sets'] },

    { id: 'voorstel-beantwoorden', cat: 'afspraken', titel: 'Een voorstel van een bedrijf beantwoorden', kort: 'Akkoord, Tegenvoorstel of Afwijzen.',
      scherm: 'opdrachtgevers',
      woorden: 'voorstel akkoord tegenvoorstel afwijzen wijziging afspraak onderhandelen nieuw voorstel wacht op jou',
      blok: [
        ['p', 'Stelt een bedrijf iets nieuws voor, dan staat het bovenaan bij dat bedrijf, met <i>Wacht op jou</i>. Je ziet wat er anders is: oud doorgestreept, nieuw vet.'],
        ['tabel', [
          ['Knop', 'Wat er gebeurt'],
          ['Akkoord', 'Daarna tekenen jullie allebei. Het voorstel komt dan in Te ondertekenen.'],
          ['Tegenvoorstel', 'Je past aan wat je anders wilt en stuurt het terug.'],
          ['Afwijzen', 'De huidige afspraak blijft gelden.']
        ]],
        ['let', 'Een voorstel staat pas in Te ondertekenen nadat je Akkoord zei.'],
        ['vb', 'Podium Oost stelt voor: Mila de Groot erbij (nieuw), en betaling binnen 21 dagen in plaats van 30.']
      ],
      zie: ['vaste-afspraak', 'tekenen-lijst'] },

    { id: 'beschermtermijn', cat: 'afspraken', titel: 'De beschermtermijn', kort: 'Wie jij bij een bedrijf plaatste, kiest dat bedrijf een tijd alleen via jou.',
      scherm: 'opdrachtgevers',
      woorden: 'beschermtermijn bescherming overname rechtstreeks inhuren klant pikt mensen in termijn exclusief andere leverancier',
      blok: [
        ['p', 'De beschermtermijn staat in je vaste afspraak met een bedrijf. Wie jij bij dat bedrijf plaatste, kan het bedrijf in die tijd alleen via jou kiezen. Niet via een andere leverancier en niet rechtstreeks.'],
        ['h', 'Hoe het werkt'],
        ['lijst', [
          '<b>Jij kiest de lengte</b> in je vaste afspraak, bijvoorbeeld 6 maanden na de laatste klus van iemand. Het bedrijf tekent hem mee.',
          'Hij geldt voor <b>al je mensen</b>: op je loonlijst en zzp\'er.',
          'Hij geldt <b>zolang iemand in je crew staat</b>, ook als die zelf zzp\'er wordt en bij jou blijft.',
          '<b>Gaat iemand uit je crew</b>, dan vervalt hij voor die persoon.',
          'Staat er geen beschermtermijn in je afspraak, dan staat er <i>geen</i>.'
        ]],
        ['h', 'Wie wat ziet'],
        ['tabel', [
          ['Wie', 'Wat hij ziet'],
          ['Het bedrijf', 'Bij het kiezen ziet het waarom iemand via een ander niet kan.'],
          ['Een andere leverancier', 'Alleen dat er iemand anders gekozen is.'],
          ['Jij', 'De termijn in je vaste afspraak bij Opdrachtgevers.']
        ]],
        ['let', 'Kordis legt vast wat in de afspraak staat. Wat er buiten Kordis gebeurt, bespreek je zelf met het bedrijf of met je mens.'],
        ['vb', 'In Crew podium met Meers staat: 6 maanden na de laatste klus van iemand. Ruben werkte via jou op Andre Rieu. Vraagt een andere leverancier Meers om Ruben, dan kan Meers hem in die tijd niet daar kiezen, alleen via jou. Gaat Ruben uit je crew, dan vervalt het voor hem.']
      ],
      zie: ['vaste-afspraak', 'uit-crew', 'andere-leverancier'] },

    { id: 'opdrachtgever-uitnodigen', cat: 'afspraken', titel: 'Een opdrachtgever uitnodigen', kort: 'Een bedrijf uitnodigen, en een uitnodiging van een bedrijf bekijken.',
      scherm: 'opdrachtgevers',
      woorden: 'uitnodigen nieuwe opdrachtgever bedrijf toevoegen klant uitnodiging ontvangen accepteren pilot',
      blok: [
        ['stappen', [
          'Klik in Opdrachtgevers op <b>Opdrachtgever uitnodigen</b>.',
          'Vul het e-mailadres van het bedrijf in.',
          'Kies welke voorwaarden je meestuurt: een van je sets, <i>Zelf invullen wat we bespraken</i>, of <i>Geen, eerst kennismaken</i>.',
          'Klik op <b>Versturen</b>.'
        ]],
        ['p', 'Het bedrijf krijgt een mail met een link. Accepteert het, dan krijg je een melding.'],
        ['let', 'Tijdens de pilot kun je alleen een bedrijf uitnodigen dat al met Kordis werkt.'],
        ['h', 'Een uitnodiging van een bedrijf'],
        ['p', 'Onder <b>Uitnodigingen</b> staan bedrijven die jou uitnodigen, met wat ze vragen. Met Bekijken zie je de uitnodiging, en kies je Accepteren of nee.'],
        ['vb', 'Eventbouw Noord nodigt Vlad Crew uit en vraagt crew voor Podiumbouwer en Rigger. In je Paspoort staat Eventbouw Noord al bij Met wie ik deel, nog uit.']
      ],
      zie: ['opdrachtgevers', 'voorwaarden-sets'] },

    // ---------- Dossiers ----------
    { id: 'twee-soorten-dossiers', cat: 'dossiers', titel: 'Twee soorten dossiers', kort: 'Je dossier met een bedrijf, en je dossiers met je zzp\'ers.',
      scherm: 'dossiers',
      woorden: 'dossier soorten opdrachtgever opdrachtnemer met meers met tom wie maakt het dossier',
      blok: [
        ['p', 'Jij hebt met dossiers aan twee kanten te maken.'],
        ['tabel', [
          ['Soort', 'Hoe het werkt'],
          ['Met een bedrijf', 'Het bedrijf is de opdrachtgever en maakt het dossier af. Jij leverde je gegevens aan, leest het en tekent de opdrachtbevestiging. Je vindt het bij Opdrachtgevers, onder Dossiers met jou. Jij en het bedrijf zien het.'],
          ['Met je zzp\'ers', 'Jij, Vlad Crew, bent de opdrachtgever en rondt het af. Je vindt het bij Mijn mensen, Dossiers. Jij ziet het, en je zzp\'er na het vastleggen. Het bedrijf ziet het niet.']
        ]],
        ['p', 'Met wie op je loonlijst staat, is er geen dossier. Die heeft alleen documenten.'],
        ['p', 'De twee staan los van elkaar. Je dossier met Meers over Andre Rieu en je dossier met Tom over Andre Rieu zijn twee aparte dossiers.']
      ],
      zie: ['dossiers-lijst', 'dossier-afronden', 'loonlijst-zzp'] },

    { id: 'dossiers-lijst', cat: 'dossiers', titel: 'De lijst Dossiers', kort: 'Je dossiers met je zzp\'ers, met filters en standen.',
      scherm: 'dossiers',
      woorden: 'dossiers lijst filter persoon stand uitkomst periode concept vastgelegd ingetrokken zoeken',
      blok: [
        ['p', 'Elke rij is een dossier over een klus: wie, welk project en welke dagen, de stand en de uitkomst. Bij het project staat voor welk bedrijf je werkte.'],
        ['h', 'Standen'],
        ['tabel', [
          ['Stand', 'Wat het betekent'],
          ['Concept', 'Nog niet vastgelegd. Jij rondt af.'],
          ['Vastgelegd', 'Definitief, met de datum. Getekend door beide staat erbij als dat zo is.'],
          ['Ingetrokken', 'Niet meer geldig, met een verwijzing naar het dossier dat ervoor in de plaats kwam.']
        ]],
        ['h', 'Filters'],
        ['p', 'Zoek, of kies een persoon, een stand, een uitkomst of een periode. Bovenaan staat hoeveel dossiers je ziet en hoeveel vastgelegd. Vind je niets, dan wis je de filters met een klik. Kom je vanuit Crew, dan staat het filter op die persoon.'],
        ['p', 'Dit is de enige lijst met de uitkomst. Op je klus en in Crew staat hij niet. Er is geen optelling per uitkomst en geen grafiek.'],
        ['tip', 'Dossiers waarin jij de zzp\'er bent, met Meers EventSupport of Podium Oost, staan bij Opdrachtgevers.']
      ],
      zie: ['dossier-afronden', 'uitkomst', 'exporteren'] },

    { id: 'dossier-afronden', cat: 'dossiers', titel: 'Een dossier met je zzp\'er afronden', kort: 'Nalezen en bevestigen, de uitkomst, vastleggen.',
      scherm: 'dossier',
      woorden: 'dossier afronden nalezen bevestigen vastleggen concept stappen wijzigen antwoord afgeweken van de rol',
      blok: [
        ['p', 'Met een zzp\'er in je crew ben jij de opdrachtgever. Het dossier is jouw werk. Je rondt het af in drie stappen.'],
        ['stappen', [
          '<b>Nalezen en bevestigen</b>. Alle antwoorden staan klaar. De meeste komen van de rol, zoals Podiumbouwer. Waar het om je zzp\'er gaat, komen ze van zijn afspraak (vraag 7 tot 9) en zijn intake (vraag 12 en 13). Bij elk antwoord staat de herkomst. Lees alles, vink aan dat je alles gelezen hebt, en klik op <b>Bevestigen</b>.',
          '<b>De uitkomst</b>. Pas na Bevestigen zie je de richting per gezichtspunt en de uitkomst.',
          '<b>Vastleggen</b>. Dat maakt het dossier definitief. Daarna staat de opdrachtbevestiging tussen Vlad Crew en je zzp\'er klaar om te tekenen, voor jou en voor hem.'
        ]],
        ['h', 'Een antwoord wijzigen'],
        ['p', 'Bij elk gezichtspunt staat <b>Wijzigen</b>. Kordis vraagt een toelichting en zet erbij: afgeweken van de rol.'],
        ['h', 'Wat er verder staat'],
        ['lijst', [
          'De afspraken: uit welke afspraak, prijs, toeslag, reiskosten en betaling.',
          'Certificaten en intake, zoals vandaag.',
          'Documenten: de opdrachtbevestiging (komt na vastleggen) en de vaste afspraak.',
          'Rechts: de stand, opdrachtgever, opdrachtnemer, het kenmerk, waarom nu en wie het ziet.'
        ]],
        ['h', 'Meer'],
        ['p', 'Onder <b>Meer</b>: Document toevoegen (het dossier zelf verandert niet) en Concept verwijderen (kan zolang het niet is vastgelegd).'],
        ['p', 'Na vastleggen krijgt je zzp\'er een melding. Hij ziet het dossier pas na vastleggen. Daarna kan het alleen worden ingetrokken, met een reden.'],
        ['let', 'Je zzp\'er werkt ook als het dossier nog niet rond is. Rond het wel af voor zijn eerste shift.'],
        ['vb', 'Het dossier met Tom Smit voor Andre Rieu is nog een concept. Zijn eerste shift is ma 11 jan, over 7 dagen. Het bedrijf, Meers, ziet dit dossier niet.']
      ],
      zie: ['uitkomst', 'twee-soorten-dossiers', 'opdrachtbevestiging'] },

    { id: 'uitkomst', cat: 'dossiers', titel: 'De uitkomst en de negen gezichtspunten', kort: 'Zelfstandig, Aandachtspunten of Twijfel, en wat dat zegt.',
      scherm: 'dossier',
      woorden: 'uitkomst zelfstandig aandachtspunten twijfel gezichtspunten richting dienstbetrekking neutraal resultaat',
      blok: [
        ['p', 'Een dossier kijkt naar negen gezichtspunten, zoals de aard en duur van het werk, wie de werktijden bepaalt en het commercieel risico. Per gezichtspunt staat de richting.'],
        ['tabel', [
          ['Richting', 'Wat het betekent'],
          ['Wijst naar zelfstandigheid', 'Het antwoord past bij werken als zelfstandige.'],
          ['Neutraal', 'Het wijst geen kant op.'],
          ['Wijst richting dienstbetrekking', 'Het antwoord past bij werken in dienst.']
        ]],
        ['h', 'De uitkomst'],
        ['tabel', [
          ['Uitkomst', 'Wanneer'],
          ['Zelfstandig', 'Geen van de negen gezichtspunten wijst richting dienstbetrekking.'],
          ['Aandachtspunten', 'Een of twee gezichtspunten wijzen richting dienstbetrekking.'],
          ['Twijfel', 'Drie of meer.']
        ]],
        ['let', 'Kordis legt vast hoe jullie het afspraken. Het is geen oordeel. Kordis weegt niet en geeft geen cijfer.'],
        ['p', 'Groen en oranje zie je alleen bij de uitkomst van een dossier.']
      ],
      zie: ['dossier-afronden', 'dossiers-lijst'] },

    { id: 'exporteren', cat: 'dossiers', titel: 'Dossiers exporteren', kort: 'Je vastgelegde dossiers als bundels in een bestand.',
      scherm: 'dossiers',
      woorden: 'exporteren downloaden bestand bundel pdf archief bewaren',
      blok: [
        ['p', 'Met <b>Exporteren</b> in Dossiers krijg je je vastgelegde dossiers als bundels in een bestand.'],
        ['lijst', [
          'Het neemt alleen de vastgelegde dossiers van wat je nu ziet. Zet dus eerst je filters.',
          'Het kan ook zonder abonnement.'
        ]]
      ],
      zie: ['dossiers-lijst'] },

    // ---------- Tekenen ----------
    { id: 'tekenen-lijst', cat: 'tekenen', titel: 'Te ondertekenen: twee kanten', kort: 'Als Vlad Crew met bedrijven, en als opdrachtgever met je zzp\'ers.',
      scherm: 'tekenen',
      woorden: 'tekenen ondertekenen handtekening wacht op mij wacht op een ander getekend herinneren',
      blok: [
        ['p', 'Je tekent aan twee kanten, in dezelfde lijst. De tweede regel zegt met wie.'],
        ['lijst', [
          '<b>Naar boven</b>: met je opdrachtgevers, als Vlad Crew.',
          '<b>Naar beneden</b>: met je zzp\'ers, als hun opdrachtgever.'
        ]],
        ['tabel', [
          ['Tabblad', 'Wat erin staat'],
          ['Wacht op mij', 'Documenten die op jouw handtekening wachten, met Lezen en tekenen.'],
          ['Wacht op een ander', 'Jij tekende, de ander nog niet. Bij een zzp\'er van jou staat Herinneren.'],
          ['Getekend', 'Alles wat beide tekenden, met Bekijken.']
        ]],
        ['p', 'Tekenen hoort bij het dossier. De klus gaat ook door zonder handtekening.'],
        ['p', 'Een nieuwe vaste afspraak komt hier pas nadat je bij Opdrachtgevers Akkoord zei.']
      ],
      zie: ['opdrachtbevestiging', 'voorstel-beantwoorden'] },

    { id: 'opdrachtbevestiging', cat: 'tekenen', titel: 'Een opdrachtbevestiging tekenen', kort: 'Lezen, tekenen, of zeggen dat je niet tekent.',
      scherm: 'tekenen',
      woorden: 'opdrachtbevestiging tekenen ondertekenen ik teken niet weigeren document bewaren pdf bewijsblad vingerafdruk',
      blok: [
        ['p', 'De opdrachtbevestiging van een bedrijf is tussen het bedrijf en Vlad Crew, voor jou en je mensen. Daarin staan je mensen met hun prijs.'],
        ['stappen', [
          'Klik in Te ondertekenen op <b>Lezen en tekenen</b>.',
          'Bovenaan zie je wie er tekent en wie al tekende.',
          'Lees het document. Met <b>Het document openen</b> zie je het als pdf.',
          'Vink aan dat je het gelezen hebt en tekent als Vlad Crew.',
          'Klik op <b>Ondertekenen</b>.'
        ]],
        ['p', 'Kordis legt vast: je naam, het moment van tekenen en een vingerafdruk van precies deze tekst. Daarna verandert het document niet meer. Rechtsboven staat dan <b>Document bewaren</b>: het document met de bewijsbladen als pdf.'],
        ['h', 'Ik teken niet'],
        ['p', 'Met <b>Ik teken niet</b> schrijf je waarom. Het bedrijf ziet dat je niet tekent, met je reden, en krijgt een melding. Je klus en die van je mensen blijven staan.'],
        ['h', 'Je mensen'],
        ['lijst', [
          'Je mensen tekenen de bevestiging met het bedrijf niet. Een zzp\'er van jou tekent zijn eigen bevestiging met jou, na het vastleggen van jullie dossier.',
          'Wie op je loonlijst staat, tekent geen opdrachtbevestiging. Wel een document van een project.',
          'Wissel je iemand, dan komt er een nieuwe bevestiging.'
        ]],
        ['vb', 'Meers tekende de opdrachtbevestiging van Andre Rieu op 4 jan. Daarin staan jij, Tom Smit en Ruben Jansen met hun prijs, en Vlad Crew stuurt een factuur voor alle drie.']
      ],
      zie: ['tekenen-lijst', 'dossier-afronden'] },

    // ---------- Paspoort ----------
    { id: 'paspoort', cat: 'paspoort', titel: 'Je eigen paspoort', kort: 'Je certificaten, verzekeringen, intake en voorwaarden op een plek.',
      scherm: 'paspoort',
      woorden: 'paspoort certificaten verzekering intake kvk ondernemer geldig verloopt aandacht',
      blok: [
        ['p', 'Je paspoort is je eigen paspoort als zzp\'er. Bovenaan staat of het compleet is, en of er bij je mensen iets verloopt of ontbreekt.'],
        ['h', 'Wat erin staat'],
        ['lijst', [
          '<b>Wat aandacht vraagt</b>: alleen als er iets is, elk met een knop.',
          '<b>Je certificaten</b>: per groep, zoals Veiligheid, Hoogte en Vervoer, met de stand en tot wanneer. Met ⋯ bekijk, vernieuw of verwijder je er een.',
          '<b>Terugblikken</b>: wat bedrijven over je schreven.',
          '<b>Ondernemer</b>: je onderneming, KvK, je intake en tot wanneer die geldt, en hoeveel mensen je hebt.',
          '<b>Verzekeringen</b>: met Verzekering toevoegen.',
          '<b>Mijn voorwaarden</b>: je sets, met een link naar Voorwaarden.',
          '<b>De paspoorten van je mensen</b> en <b>Met wie ik deel</b>.'
        ]],
        ['tabel', [
          ['Stand van een certificaat', 'Wat het betekent'],
          ['Geldig', 'Tot de datum die erbij staat.'],
          ['Verloopt', 'Binnenkort niet meer geldig.'],
          ['Verlopen', 'Niet meer geldig.'],
          ['Geen vervaldatum', 'Zoals een rijbewijs.']
        ]],
        ['let', 'Een certificaat dat in een vastgelegd dossier zit, kun je niet verwijderen. Het gaat naar het archief.']
      ],
      zie: ['certificaat-toevoegen', 'paspoorten-mensen', 'paspoort-delen'] },

    { id: 'certificaat-toevoegen', cat: 'paspoort', titel: 'Een certificaat toevoegen of vernieuwen', kort: 'Soort, uitgever, nummer, data en het bestand.',
      scherm: 'paspoort',
      woorden: 'certificaat toevoegen uploaden vernieuwen vca bhv valbeveiliging heftruck werken op hoogte',
      blok: [
        ['stappen', [
          'Klik op <b>Certificaat toevoegen</b>.',
          'Kies de soort, zoals VCA Basis, VCA VOL, BHV, Valbeveiliging, Werken op hoogte, Heftruck of Anders.',
          'Vul in wie het uitgaf en het nummer.',
          'Vul de datum van afgifte en de vervaldatum in.',
          'Voeg het bestand toe en klik op <b>Certificaat toevoegen</b>.'
        ]],
        ['p', 'Het telt meteen voor je klussen. Vernieuw je er een, dan gaat het oude naar het archief. Niets wordt overschreven.'],
        ['let', 'Je mensen houden hun eigen paspoort bij. Hun certificaten zetten ze zelf in hun account.']
      ],
      zie: ['paspoort', 'paspoorten-mensen'] },

    { id: 'paspoorten-mensen', cat: 'paspoort', titel: 'De paspoorten van je mensen', kort: 'Wat ontbreekt of verloopt, en vragen om te vernieuwen.',
      scherm: 'paspoort',
      woorden: 'paspoort mensen crew certificaat verlopen ontbreekt verloopt vraag te vernieuwen herinnering',
      blok: [
        ['p', 'Ieder houdt zijn eigen paspoort bij. Jij ziet in je Paspoort wat ontbreekt of verloopt, en wat een bedrijf vraagt bij een klus.'],
        ['tabel', [
          ['Stand', 'Wat het betekent'],
          ['Verlopen', 'Een certificaat is niet meer geldig.'],
          ['Verloopt', 'Een certificaat verloopt binnenkort.'],
          ['Ontbreekt', 'Een certificaat dat een klus vraagt, staat er niet in.'],
          ['Nog niet', 'Uitgenodigd, nog geen paspoort.']
        ]],
        ['p', 'Met <b>Vraag te vernieuwen</b> krijgt die persoon een melding. Een verlopen certificaat houdt geen klus tegen. Het bedrijf ziet het bij de plek.'],
        ['p', 'Een certificaat dat verloopt, ook van je mensen, krijg je altijd per mail.'],
        ['vb', 'De VCA van Joris Peters is op 20 dec verlopen, en je vroeg hem door voor Festival Zuid, waar Meers VCA vraagt. De VCA van Anna Bakker staat nog niet in haar paspoort.']
      ],
      zie: ['paspoort', 'crew-overzicht'] },

    { id: 'paspoort-delen', cat: 'paspoort', titel: 'Je paspoort delen en terugblikken tonen', kort: 'Wat een bedrijf van je eigen paspoort ziet.',
      scherm: 'paspoort',
      woorden: 'paspoort delen met wie ik deel aan uit zichtbaar terugblikken tonen op mijn paspoort',
      blok: [
        ['p', 'Bij <b>Met wie ik deel</b> zet je per bedrijf aan of uit wat het van je eigen paspoort ziet. Bij Opdrachtgevers staat dezelfde schakelaar als Mijn paspoort delen.'],
        ['tabel', [
          ['Stand', 'Wat het bedrijf ziet'],
          ['Aan', 'Je certificaten, rollen en ervaring, ook buiten een klus.'],
          ['Uit', 'Alleen wat een klus nodig heeft.']
        ]],
        ['h', 'Terugblikken tonen'],
        ['p', 'Terugblikken staan standaard niet op je paspoort. Zet je <b>Toon op mijn paspoort</b> aan, dan zien bedrijven waarmee je deelt ze, zonder naam van wie ze schreef, zonder project en datum.'],
        ['let', 'Dit gaat over jouw eigen paspoort. Of een bedrijf je mensen bij naam ziet, regel je bij Namen delen.']
      ],
      zie: ['namen-delen', 'paspoort'] },

    // ---------- Agenda ----------
    { id: 'agenda', cat: 'agenda', titel: 'Je agenda: alleen jij of met je mensen', kort: 'De maand, met je eigen werk of ook dat van je crew.',
      scherm: 'agenda',
      woorden: 'agenda kalender maand lijst alleen jij met je mensen klus ja gezegd bezet geblokkeerd',
      blok: [
        ['p', 'Bovenaan kies je wat je ziet.'],
        ['tabel', [
          ['Keuze', 'Wat je ziet'],
          ['Alleen jij', 'Je eigen klussen, ja\'s, eigen agenda en blokkades. Daarop kijkt een bedrijf of jij kunt.'],
          ['Met je mensen', 'Ook de klussen en ja\'s van je crew, met hun initialen, en bezet uit hun eigen agenda. Nooit de titel.']
        ]],
        ['p', 'Kies ook tussen <b>Maand</b> en <b>Lijst</b>. Met de pijlen ga je naar een andere maand, met Vandaag terug.'],
        ['h', 'De kleuren'],
        ['tabel', [
          ['Kleur', 'Wat het betekent'],
          ['Klus', 'Een bedrijf zette je op een plek.'],
          ['Ja gezegd, vastgehouden', 'Je stuurde een naam of zei ja. Het bedrijf kiest nog.'],
          ['Eigen agenda, of bezet bij je mensen', 'Uit een gekoppelde agenda.'],
          ['Geblokkeerd', 'Je blokkeerde de dag zelf.']
        ]],
        ['h', 'Rechts'],
        ['lijst', [
          '<b>Wat een bedrijf ziet</b>: alleen of je beschikbaar bent, nooit waarom. Je eigen afspraken, blokkades en notities ziet niemand.',
          '<b>Je mensen</b>: hoeveel hun agenda koppelden, wie niet (met Vragen), en een link naar Crew voor de week per persoon.',
          '<b>Vaste regels</b>, <b>Blokkades</b> en <b>Hoe je beschikbaar bent</b>.'
        ]]
      ],
      zie: ['blokkeren', 'wie-kan-wanneer', 'agenda-koppelen'] },

    { id: 'blokkeren', cat: 'agenda', titel: 'Blokkeren, vaste regels en beschikbaar zijn', kort: 'Dagen vrijhouden, en de instellingen Bezet vanaf en Dagen vasthouden.',
      scherm: 'agenda',
      woorden: 'blokkeren vrijgeven vakantie niet beschikbaar vaste regel bezet vanaf dagen vasthouden beschikbaarheid',
      blok: [
        ['h', 'Een dag blokkeren'],
        ['stappen', [
          'Klik op een dag in je agenda.',
          'Je ziet wat er die dag staat. Klik op <b>Blokkeren</b>.',
          'Een bedrijf ziet dan dat je niet beschikbaar bent.'
        ]],
        ['p', 'Staat er al een klus, dan blijft die staan. Een blokkade haal je weg met <b>Vrijgeven</b>, of met × bij Blokkades.'],
        ['let', 'Je blokkeert alleen voor jezelf. Je mensen blokkeren in hun eigen agenda.'],
        ['h', 'Vaste regels'],
        ['p', 'Met <b>Regel toevoegen</b> kies je dagen van de week of een periode, en tot wanneer. Bijvoorbeeld: elke maandagochtend niet, tot 12:00. Met × haal je een regel weg.'],
        ['h', 'Hoe je beschikbaar bent'],
        ['tabel', [
          ['Instelling', 'Wat het doet'],
          ['Bezet vanaf', 'Bij hoeveel uur werk op een dag je geen andere klus meer aanneemt. Op 0 maakt elke klus de dag bezet.'],
          ['Dagen vasthouden', 'Hoe lang een ja op een uitvraag geldt, vanaf de dag van je antwoord. Daarna vervalt hij. Geldt voor antwoorden die je hierna geeft.']
        ]]
      ],
      zie: ['agenda', 'vasthouden'] },

    { id: 'agenda-koppelen', cat: 'agenda', titel: 'Je agenda koppelen', kort: 'Je shifts in je eigen agenda, en je eigen agenda in Kordis.',
      scherm: 'instellingen',
      woorden: 'agenda koppelen google outlook icloud apple ics adres abonneren ontkoppelen synchroniseren',
      blok: [
        ['p', 'In Instellingen, Agenda koppelen, regel je twee dingen.'],
        ['h', 'Je shifts in je eigen agenda'],
        ['p', 'Kopieer het adres en plak het in Google, Apple of Outlook. Je shifts blijven daar vanzelf bij: het project, de plaats en de tijden. Geen prijs. Met <b>Nieuw adres maken</b> werkt het oude niet meer.'],
        ['h', 'Je eigen agenda in Kordis'],
        ['lijst', [
          '<b>Google of Outlook koppelen</b> werkt twee kanten op. Wat in je gekozen agenda\'s staat, maakt je bezet in Kordis. Een klus die je accepteert, zet Kordis in je agenda. Kordis leest alleen wanneer je bezet bent, geen titels.',
          'Per gekoppelde agenda kies je of hij je bezet maakt. Een agenda waarin je zelf je mensen inplant, zet je uit.',
          'Kies bij <b>Agenda voor je klussen</b> waar Kordis je klussen zet.',
          'Onder ⋯ staan Nu bijwerken en Ontkoppelen. Bij ontkoppelen haalt Kordis eruit wat het erin zette.',
          '<b>Agenda via een adres</b>: voor iCloud of een andere agenda. Die werkt een kant op: wat erin staat, maakt je bezet. Kordis haalt hem elk half uur op.'
        ]],
        ['h', 'De agenda\'s van je mensen'],
        ['p', 'Je mensen koppelen hun eigen agenda in hun eigen account. Jij ziet dan alleen of ze bezet zijn.']
      ],
      zie: ['geen-agenda', 'agenda'] },

    // ---------- Berichten en meldingen ----------
    { id: 'berichten', cat: 'berichten', titel: 'Berichten: met bedrijven en met je mensen', kort: 'De soorten gesprekken en hoe je er een begint.',
      scherm: 'berichten',
      woorden: 'berichten chat gesprekken inbox nieuw bericht projectchat bij een klus bedrijf je mensen stil zetten',
      blok: [
        ['p', 'Alle gesprekken staan op een plek, het laatste bericht bovenaan. Met het keuzemenu zie je alleen een soort.'],
        ['tabel', [
          ['Soort', 'Wat het is'],
          ['Chat van een project', 'De chat van het project van het bedrijf, voor praktische zaken.'],
          ['Bij een klus', 'Jij en het bedrijf over een klus.'],
          ['Bedrijf', 'Een gesprek met een bedrijf.'],
          ['Je mensen', 'De groep per klus met je mensen, en gesprekken met een van je mensen.']
        ]],
        ['h', 'Een nieuw bericht'],
        ['stappen', [
          'Klik op <b>+ Nieuw bericht</b>.',
          'Zoek een bedrijf of een van je mensen.',
          'Is er al een gesprek, dan opent dat. Anders opent een nieuw gesprek.'
        ]],
        ['lijst', [
          'De chat van een project, de berichten bij een klus en de groep per klus bestaan al.',
          'Iemand die je uitnodigde en nog geen account heeft, kun je nog geen bericht sturen.',
          'Een bericht kun je niet wijzigen of verwijderen.',
          '<b>Stil zetten</b> onder ⋯: geen meldingen, en het telt niet mee in het getal.'
        ]],
        ['let', 'Je mensen zitten niet in de chat van het project van het bedrijf. Wat daar staat, zoals waar je parkeert, geef je zelf door in je groep. Niets uit Berichten komt in een dossier.']
      ],
      zie: ['groep-per-klus', 'werkinstructies', 'meldingen'] },

    { id: 'groep-per-klus', cat: 'berichten', titel: 'De groep van je mensen per klus', kort: 'Een gesprek met iedereen van jou op een klus.',
      scherm: 'berichten',
      woorden: 'groep groepschat crew bij klus vlad crew bij andre rieu iedereen mensen doorsturen',
      blok: [
        ['p', 'Per klus is er een groep met je mensen op die klus. Die heet bijvoorbeeld <i>Vlad Crew bij Andre Rieu</i>, met jou, Tom Smit en Ruben Jansen.'],
        ['lijst', [
          'Komt er iemand bij of gaat er iemand af op de klus, dan gaat die mee in de groep.',
          'Hier geef je door wat het bedrijf in zijn projectchat zegt.',
          'Het bedrijf zit niet in deze groep.',
          'Niets hiervan komt in een dossier.'
        ]],
        ['vb', 'Je schrijft in de groep: Meers heeft wo 13 verschoven naar 07:00 tot 17:00. Ma en di blijven hetzelfde. En: parkeren bij de P3. Ruben antwoordt dat hij met Tom meerijdt.']
      ],
      zie: ['berichten', 'doorgeven'] },

    { id: 'werkinstructies', cat: 'berichten', titel: 'De regel over werkinstructies', kort: 'Waarom die regel bij je zzp\'ers staat en niet bij je loonlijst.',
      scherm: 'berichten',
      woorden: 'werkinstructies regel afstemming opdracht chat zzp loonlijst werkgever',
      blok: [
        ['p', 'Boven sommige gesprekken staat een regel.'],
        ['tabel', [
          ['Gesprek', 'De regel'],
          ['Met een bedrijf, of bij een klus', 'Berichten zijn voor afstemming. Werkinstructies horen in de opdracht, niet in een bericht.'],
          ['Met een zzp\'er van jou', 'Dezelfde regel, met zijn naam erbij.'],
          ['Chat van een project', 'Voor praktische zaken rond het werk, zoals waar je parkeert. Werkinstructies horen in de opdracht.'],
          ['De groep per klus', 'In deze groep zitten je mensen op deze klus.'],
          ['Met iemand op je loonlijst', 'Geen regel: daar ben je werkgever en zeg je gewoon wat er moet gebeuren.']
        ]],
        ['p', 'Bij elke regel staat ook: niets hiervan komt in een dossier.']
      ],
      zie: ['berichten', 'loonlijst-zzp'] },

    { id: 'meldingen', cat: 'berichten', titel: 'Meldingen', kort: 'Wat je hoort, van bedrijven en over je mensen.',
      scherm: 'meldingen',
      woorden: 'meldingen notificaties bel ongelezen alles gelezen meldingsvoorkeuren mail',
      blok: [
        ['p', 'De bel rechtsboven toont je nieuwste meldingen. Alle meldingen opent de hele lijst, per dag.'],
        ['h', 'Twee soorten'],
        ['lijst', [
          'Wat je opdrachtgevers doen: een aanvraag, een tijd die verandert, een handtekening, een voorstel.',
          'Wat er met je mensen gebeurt: een bericht, een handtekening, een certificaat dat verloopt. Die hebben het teken van Crew.'
        ]],
        ['p', 'Verandert een bedrijf iets aan een klus, dan staat erbij: geef het door aan je mensen. Je mensen horen het van jou, niet van het bedrijf.'],
        ['h', 'Werken met meldingen'],
        ['lijst', [
          'Klik op een melding om erheen te gaan. Hij is dan gelezen.',
          'Kies Alle meldingen of Ongelezen. Met Alles gelezen zet je alles op gelezen.',
          'Een melding noemt nooit een prijs of een uitkomst.'
        ]],
        ['h', 'Meldingsvoorkeuren'],
        ['p', 'In de app zie je alles. In Instellingen, Meldingen, kies je wat je ook per mail krijgt: Planning, Uitvraag, Klus, Dossier en documenten, Je mensen, Netwerk en afspraken, Berichten en Account. Een schakelaar slaat meteen op.'],
        ['let', 'Termijnen, zoals een certificaat of intake die verloopt, ook van je mensen, en verzoeken om te tekenen krijg je altijd per mail.']
      ],
      zie: ['doorgeven', 'berichten'] },

    // ---------- Instellingen ----------
    { id: 'account-onderneming', cat: 'instellingen', titel: 'Account en onderneming', kort: 'Je eigen gegevens, en hoe Vlad Crew bij anderen staat.',
      scherm: 'instellingen',
      woorden: 'account naam e-mail wachtwoord taal onderneming kvk btw vertrekadres telefoon wat anderen zien',
      blok: [
        ['h', 'Account'],
        ['p', 'Je naam, e-mailadres, wachtwoord en taal. Ze gelden in elke onderneming waarvoor je werkt. Een nieuw e-mailadres werkt pas als je het bevestigt. Bij Wachtwoord krijg je een mail om een nieuw te kiezen.'],
        ['h', 'Onderneming'],
        ['tabel', [
          ['Gegeven', 'Wat ermee gebeurt'],
          ['Naam', 'Zo sta je in documenten en bij je opdrachtgevers.'],
          ['KvK-nummer', 'Met de datum van controle. Controleren doet het opnieuw.'],
          ['Btw-nummer', 'Voor je documenten.'],
          ['Vertrekadres', 'Een bedrijf ziet alleen de plaats. Kordis rekent er de reisafstand mee uit.'],
          ['Telefoon', 'Alleen voor een bedrijf waar je een klus hebt.']
        ]],
        ['p', 'Onder <b>Wat anderen zien</b> zie je hoe je in het netwerk van een opdrachtgever staat: je naam, Vlad Crew, de plaats en zzp\'er met mensen.']
      ],
      zie: ['werken-schakelaars', 'privacy'] },

    { id: 'werken-schakelaars', cat: 'instellingen', titel: 'Werken: zelf mensen inhuren en crew leveren', kort: 'De twee schakelaars die Crew, je dossiers en Uitvragen voor je mensen aanzetten.',
      scherm: 'instellingen',
      woorden: 'werken zelf mensen inhuren crew leveren uitzetten aanzetten schakelaar leverancier worden stoppen',
      blok: [
        ['tabel', [
          ['Schakelaar', 'Wat het betekent'],
          ['Zelf mensen inhuren', 'Je neemt iemand mee op een klus en huurt hem zelf in. Je wordt zijn opdrachtgever, met een eigen dossier.'],
          ['Crew leveren', 'Een bedrijf vraagt je om mensen, jij kiest wie er komt. Je mensen zijn zzp\'ers of staan bij jou op de loonlijst.']
        ]],
        ['p', 'Omdat ze aan staan, heb je Crew, je eigen dossiers en Uitvragen voor je mensen.'],
        ['let', 'Uitzetten kan pas als er geen lopende klus met je mensen is. Wat vastligt, blijft daarna leesbaar.'],
        ['p', 'Zet je beide uit, dan ga je terug naar Kordis voor zzp\'ers.']
      ],
      zie: ['abonnement', 'account-onderneming'] },

    { id: 'abonnement', cat: 'instellingen', titel: 'Je abonnement', kort: 'Wat je hebt en waar je je facturen vindt.',
      scherm: 'instellingen',
      woorden: 'abonnement kosten betalen factuur facturen kordis met planning prijs maand',
      blok: [
        ['p', 'Omdat je mensen inhuurt en crew levert, heb je <b>Kordis met Planning</b>: alles van Kordis voor zzp\'ers, met Crew, je eigen dossiers en Uitvragen voor je mensen. Wat het per maand kost, staat bij Wat je hebt.'],
        ['lijst', [
          'Bij Betalen zie je de volgende factuur, waar je facturen heen gaan, en je facturen als pdf.',
          'Zet je bij Werken zelf mensen inhuren en crew leveren allebei uit, dan ga je terug naar Kordis voor zzp\'ers en betaal je niets.',
          'Je vastgelegde dossiers exporteren kan ook zonder abonnement.'
        ]]
      ],
      zie: ['werken-schakelaars', 'exporteren'] },

    { id: 'privacy', cat: 'instellingen', titel: 'Gegevens en privacy', kort: 'Wat Kordis van je heeft, ook van je mensen, en wat je ermee kunt.',
      scherm: 'instellingen',
      woorden: 'privacy gegevens avg kopie meekijken account verwijderen voorwaarden gegevens van mensen',
      blok: [
        ['h', 'Wat Kordis van je heeft'],
        ['tabel', [
          ['Wat', 'Wat erin zit'],
          ['Account', 'Naam, e-mailadres, taal.'],
          ['Paspoort', 'Je certificaten, verzekering en intake.'],
          ['Je werk', 'Je klussen, voorwaarden, afspraken met opdrachtgevers en de dossiers die over jou gaan.'],
          ['Je mensen', 'Naam, e-mailadres, wat ze kunnen, wat je ze betaalt, en de dossiers die je met je zzp\'ers vastlegde. Dit beheer jij. Hun paspoort en hun agenda blijven van henzelf.']
        ]],
        ['h', 'Wat je kunt'],
        ['lijst', [
          '<b>Vraag een kopie</b>: een bestand met alles wat bij jou hoort. Je krijgt een mail als het klaar is.',
          '<b>Voorwaarden</b>: welke versie van de voorwaarden van Kordis je accepteerde, en wanneer.',
          '<b>Meekijken door Kordis</b>: met Toestaan mag Kordis 7 dagen meekijken. Je kunt het altijd intrekken.'
        ]],
        ['h', 'Account verwijderen'],
        ['p', 'Je account, je paspoort en Vlad Crew gaan weg. Lopende klussen zeg je eerst af, ook die van je mensen. Kordis vraagt eerst een bevestiging.'],
        ['lijst', [
          'Je mensen houden hun eigen account.',
          'Vastgelegde dossiers blijven bewaard zolang de wet dat vraagt.'
        ]]
      ],
      zie: ['account-onderneming', 'wie-ziet-wat'] }
  ]
};
