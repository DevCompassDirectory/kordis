// Kennisbank voor een zzp'er die alleen voor zichzelf werkt (Sven de Vries, De Vries Podiumtechniek).
// Volgt de schermen in ../sven/. Wat daar staat, staat hier.
window.KB = {
  rol: 'sven',
  intro: 'Alles over Kordis, uitgelegd voor jou als zzp\'er: hoe je een uitvraag beantwoordt, wat er met je klussen gebeurt, en wat een bedrijf wel en niet van je ziet.',
  start: ['kordis-voor-jou', 'uitvraag-beantwoorden', 'standen', 'vasthouden', 'klus-openen'],
  cats: [
    { id:'start', titel:'Beginnen', icon:'start', kort:'Hoe Kordis voor jou werkt en wat je op je Startpunt ziet.' },
    { id:'woorden', titel:'Woorden in Kordis', icon:'words', kort:'Uitvraag, klus, shift, vasthouden, dossier en de andere begrippen.' },
    { id:'uitvragen', titel:'Uitvragen beantwoorden', icon:'ask', kort:'Ja, nee, andere tijden, Ik kom erop terug en kiezen tussen twee.' },
    { id:'klussen', titel:'Klussen', icon:'jobs', kort:'Je klussen, wisselen, afmelden en Ik kan toch niet.' },
    { id:'agenda', titel:'Agenda en beschikbaarheid', icon:'plan', kort:'Blokkeren, vaste regels, Bezet vanaf en Dagen vasthouden.' },
    { id:'opdrachtgevers', titel:'Opdrachtgevers', icon:'people', kort:'De bedrijven waarvoor je werkt, je vaste afspraken en uitnodigingen.' },
    { id:'paspoort', titel:'Paspoort', icon:'passport', kort:'Je certificaten, ondernemersgegevens, verzekeringen en met wie je deelt.' },
    { id:'voorwaarden', titel:'Voorwaarden', icon:'terms', kort:'Je prijs en wat erbij hoort, in sets die je zelf aanbiedt.' },
    { id:'berichten', titel:'Berichten', icon:'msg', kort:'Projectchats, berichten bij een klus en gesprekken met een bedrijf.' },
    { id:'tekenen', titel:'Te ondertekenen', icon:'sign', kort:'Een opdrachtbevestiging of vaste afspraak lezen en tekenen.' },
    { id:'meldingen', titel:'Meldingen en de bel', icon:'bell', kort:'Wat je hoort, waar je het ziet en wat er per mail komt.' },
    { id:'instellingen', titel:'Instellingen', icon:'settings', kort:'Account, onderneming, agenda koppelen, Werken en abonnement.' },
    { id:'privacy', titel:'Gegevens en privacy', icon:'privacy', kort:'Wie wat van je ziet, je gegevens opvragen en je account verwijderen.' }
  ],
  arts: [

    // ---------- Beginnen ----------
    { id:'kordis-voor-jou', cat:'start', titel:'Kordis voor jou als zzp\'er', kort:'Wat Kordis voor je doet en waar je alles vindt.',
      scherm:'startpunt',
      woorden:'begin start uitleg overzicht menu wat is kordis zzp zelfstandige freelancer navigatie zijbalk zoeken help',
      blok:[
        ['p','Kordis is de plek waar bedrijven uit de evenementensector je vragen voor werk, en waar vastligt hoe jullie samenwerken. Kordis legt vast en oordeelt niet. Wat je vraagt en hoe je werkt, kies je zelf.'],
        ['h','Hoe het meestal gaat'],
        ['stappen',[
          'Een bedrijf stuurt je een <b>uitvraag</b>: kun je op deze dagen?',
          'Je zegt per shift ja, nee of stelt andere tijden voor. Een ja houd je een paar dagen <b>vast</b> in je agenda.',
          'Kiest het bedrijf je, dan zet het je op een plek. Dan heb je een <b>klus</b>, eerst <b>Ingepland</b> en na bevestiging <b>Vast</b>.',
          'Het bedrijf maakt een <b>dossier</b> over jullie samenwerking. Jij tekent de opdrachtbevestiging en vult aan wat het vraagt.'
        ]],
        ['h','Het menu'],
        ['tabel',[
          ['Startpunt','Wat op je wacht, je komende twee weken en je komende klussen.'],
          ['Werk: Uitvragen','Alle vragen van bedrijven of je kunt, met je antwoorden.'],
          ['Werk: Klussen','Waar een bedrijf je op een plek zette.'],
          ['Werk: Agenda','Je klussen, je ja\'s, je eigen agenda\'s en je blokkades op een plek.'],
          ['Werk: Opdrachtgevers','De bedrijven waarvoor je werkt en je afspraken met elk.'],
          ['Voor jou: Paspoort','Je certificaten, ondernemersgegevens en verzekeringen.'],
          ['Voor jou: Voorwaarden','Je prijs en wat erbij hoort, als sets die je aanbiedt.'],
          ['Voor jou: Berichten','Je gesprekken en de chats van je projecten.'],
          ['Voor jou: Te ondertekenen','Wat op je handtekening wacht.'],
          ['Onderaan: Help en Instellingen','Deze kennisbank en je instellingen.']
        ]],
        ['p','Een getal naast een menu-item zegt hoeveel daar op jou wacht. Bovenaan staat de bel met je meldingen, en rechts je naam met Instellingen, Account en Uitloggen.'],
        ['tip','In Help zoek je met het veld bovenaan. Druk op <b>/</b> om er meteen in te typen. Elk woord dat je typt moet in het artikel staan; de titel telt het zwaarst.']
      ],
      zie:['startpunt','uitvraag-klus-shift','standen'] },

    { id:'startpunt', cat:'start', titel:'Je Startpunt', kort:'Wat de blokken op je Startpunt betekenen en waar ze heen gaan.',
      scherm:'startpunt',
      woorden:'startpunt home begin overzicht dashboard tellers ingepland ja gezegd open uitvragen te ondertekenen recent komende klussen goedemorgen',
      blok:[
        ['p','Je Startpunt laat in een blik zien wat er van je gevraagd wordt en wat er in je agenda staat, van al je opdrachtgevers samen. Elke regel gaat naar de plek waar je het doet.'],
        ['h','Bovenaan'],
        ['p','De vraag die het meest haast heeft, met een knop. Bijvoorbeeld de uitvraag van Podium Oost met <b>Antwoorden</b>. Met <b>Naar je agenda</b> open je je Agenda.'],
        ['h','De vier tellers'],
        ['tabel',[
          ['Ingepland','Shifts in de komende 30 dagen waarop een bedrijf je zette, nog niet bevestigd. Gaat naar Klussen.'],
          ['Ja gezegd','Shifts waarop je ja zei en die je vasthoudt. De planner kiest nog. Kiest hij je niet, dan komen ze vrij en krijg je bericht. Gaat naar Uitvragen.'],
          ['Open uitvragen','Uitvragen die op je antwoord wachten, met de eerste dag waarvoor een antwoord gevraagd wordt. Gaat naar Uitvragen.'],
          ['Te ondertekenen','Documenten die op je handtekening wachten. Gaat naar Te ondertekenen.']
        ]],
        ['h','Verder op de pagina'],
        ['lijst',[
          '<b>Wat op je wacht</b>, direct onder de band: je taken, elk met een knop die het meteen opent. Zie het artikel daarover.',
          '<b>Je komende twee weken</b>: per dag wat er staat. Zie het artikel over de twee weken.',
          '<b>Komende klussen</b>: je eerstvolgende klussen met hun stand en het aantal shifts. <b>Alle klussen</b> onderaan opent Klussen.',
          '<b>Recent</b>: de laatste meldingen. <b>Alle meldingen</b> opent Meldingen.'
        ]],
        ['vb','Sven ziet op ma 4 januari bovenaan dat Podium Oost vraagt of hij kan op do 14 en vr 15 jan voor Bouwbeurs Utrecht, met een antwoord graag voor wo 6 jan.']
      ],
      zie:['startpunt-twee-weken','wat-op-je-wacht','standen'] },

    { id:'startpunt-twee-weken', cat:'start', titel:'Je komende twee weken', kort:'Wat de kleuren en woorden in de twee weken op je Startpunt betekenen.',
      scherm:'startpunt',
      woorden:'twee weken week kalender legenda kleuren vast ingepland ja gezegd gevraagd bezet vraagteken agenda beheren google icloud dubbel boeken',
      blok:[
        ['p','Op je Startpunt staan de komende veertien dagen, met alles van al je opdrachtgevers samen en met je eigen agenda\'s. Van je eigen agenda ziet Kordis alleen dat je bezet bent, niet wat je doet.'],
        ['h','Wat elke soort betekent'],
        ['tabel',[
          ['Vast','De planner heeft de planning bevestigd.'],
          ['Ingepland','De planner heeft je op een plek gezet, nog niet bevestigd.'],
          ['Ja gezegd','Je houdt de shift vast, de planner kiest nog.'],
          ['Gevraagd','Een uitvraag waarop je nog niet antwoordde, of waarop je terugkomt. Gestippeld, met soms een vraagteken achter de naam, zoals <i>Bouwbeurs?</i>.'],
          ['Bezet','Iets uit je eigen agenda, in grijs. Alleen dat je bezet bent, zonder titel.']
        ]],
        ['p','Klik op een dag om naar je Agenda te gaan. Een dag met een klus opent de klus, een dag met een uitvraag die uitvraag. Op een telefoon staat er een dag per regel.'],
        ['h','Onder de weken'],
        ['p','Een regel zegt welke agenda\'s gekoppeld zijn en wanneer ze voor het laatst zijn bijgewerkt. Met <b>Agenda\'s beheren</b> kies je welke agenda\'s meetellen.'],
        ['let','Zeg je ja op iets dat botst met wat er al staat, dan zegt Kordis dat bij het antwoorden. Dubbel boeken kan, maar nooit zonder dat je het ziet.'],
        ['vb','Op zo 17 jan staan bij Sven twee dingen: Beurs Noord om 08:00 en Festival Zuid om 18:00. Op Beurs Noord zei hij ja; op Festival Zuid komt hij terug. Geen van beide staat al vast.']
      ],
      zie:['startpunt','agenda-overzicht','uitvraag-botsing'] },

    { id:'wat-op-je-wacht', cat:'start', titel:'Wat op je wacht', kort:'De takenlijst op je Startpunt, de knop bij elke regel en wat elke keuze toont.',
      scherm:'startpunt',
      woorden:'taken wat op je wacht todo filter alles uitvragen wisselen tekenen loopt af wacht op ander dossier alles bekijken',
      blok:[
        ['p','Wat op je wacht is je lijst met taken, direct onder de band. Elke regel zegt wat er gevraagd wordt, bij welk bedrijf en project, en heeft een knop die het meteen opent: Antwoorden, Tekenen, Aanvullen, Vernieuwen of Bekijken. Is het gedaan, dan verdwijnt de regel vanzelf.'],
        ['h','De keuze rechtsboven'],
        ['tabel',[
          ['Alles','Alle taken.'],
          ['Uitvraag','Een uitvraag die op je antwoord wacht.'],
          ['Wisselen','Een planner vraagt of je naar een ander project van hetzelfde bedrijf wilt. Tot je ja zegt, blijf je waar je stond. Of je een hotel nodig hebt, staat erbij.'],
          ['Tekenen','Een document dat op je handtekening wacht.'],
          ['Paspoort','Iets wat een bedrijf voor je dossier vraagt, zoals je ondernemersgegevens. Het dossier is werk van het bedrijf; hier staat alleen wat jij aanlevert. Het houdt geen klus tegen.'],
          ['Loopt af','Iets met een termijn, zoals een certificaat dat verloopt.'],
          ['Wacht op ander','Je koos Ik kom erop terug. Zodra het andere bedrijf antwoordt, verdwijnt de regel en krijg je een melding.']
        ]],
        ['p','Een vraag om te wisselen beantwoord je in de klus zelf: <b>Antwoorden</b> opent de klus. Onderaan staat hoeveel taken de keuze toont.'],
        ['vb','Bij Sven staat: Wil je op wo 13 jan wisselen naar Theater Tour? Meers EventSupport vraagt het, zelfde tijd, Rotterdam, hotel niet nodig.']
      ],
      zie:['klus-wisselen','ik-kom-erop-terug','certificaat-toevoegen'] },

    // ---------- Woorden in Kordis ----------
    { id:'uitvraag-klus-shift', cat:'woorden', titel:'Uitvraag, klus en shift', kort:'Het verschil tussen een uitvraag, een klus, een shift en een project.',
      woorden:'begrip uitvraag klus shift project verschil betekenis rol planner opdracht wat is',
      blok:[
        ['tabel',[
          ['Project','Het evenement van een bedrijf, zoals Andre Rieu in het MECC of Festival Zuid in Park Zuid, Eindhoven.'],
          ['Shift','Een stuk werk op een dag, met een begin, een eind, een plek en een rol. Bijvoorbeeld do 14 jan, 07:00 tot 17:00, Opbouw, Hal 3, Podiumbouwer.'],
          ['Uitvraag','De vraag van een bedrijf of je kunt op een of meer shifts. Je antwoordt per shift.'],
          ['Klus','Wat je hebt zodra een bedrijf je op een plek zette. Eerst Ingepland, na bevestiging Vast.'],
          ['Rol','Wat je doet op een shift, zoals Podiumbouwer of Heftruckchauffeur.'],
          ['Planner','De persoon bij het bedrijf die kiest wie op welke plek komt.']
        ]],
        ['let','Een ja op een uitvraag is nog geen klus. Die staat bij Uitvragen tot het bedrijf je op een plek zet. Pas dan staat hij bij Klussen.']
      ],
      zie:['standen','vasthouden','uitvragen-lijst'] },

    { id:'standen', cat:'woorden', titel:'Alle standen op een rij', kort:'Wat Gevraagd, Ja gezegd, Ingepland, Vast en de andere standen betekenen.',
      woorden:'stand status betekenis gevraagd ja gezegd komt erop terug ingepland vast geweest geannuleerd afgemeld dit keer niet vervallen je kon niet akkoord deels beantwoord wacht op optie bevestigd compleet',
      blok:[
        ['h','Bij een uitvraag'],
        ['tabel',[
          ['Wacht op jouw antwoord','Je hebt nog niets geantwoord.'],
          ['Deels beantwoord','Je beantwoordde een deel van de shifts, of je komt op een shift terug.'],
          ['Ja gezegd','Je zei ja en houdt de shift vast. Het bedrijf kiest nog.'],
          ['Je komt erop terug','Je staat al op iets anders dat nog niet vast is. Kordis vraagt dat andere bedrijf of het doorgaat. Telt niet als ja.'],
          ['Wacht op (bedrijf)','Alles is beantwoord. Op je ja wacht je op het bedrijf.'],
          ['Akkoord','Het bedrijf koos je. De klus staat bij je klussen.'],
          ['Dit keer niet','Je zei ja, maar het bedrijf koos iemand anders. Een gewone uitkomst.'],
          ['Vervallen','Je ja verliep zonder akkoord. Je bent weer vrij.'],
          ['Je kon niet','Je zei nee.']
        ]],
        ['h','Bij een klus'],
        ['tabel',[
          ['Ingepland','Het bedrijf zette je op een plek. De planning is nog niet bevestigd, of het project staat nog op optie. Per shift staat er dan Nog niet bevestigd.'],
          ['Vast','Het bedrijf bevestigde de planning.'],
          ['Geweest','De klus is voorbij.'],
          ['Geannuleerd','Het bedrijf annuleerde de klus, bijvoorbeeld omdat het project niet doorging.'],
          ['Afgemeld','Jij meldde je af.'],
          ['Compleet','Er wordt niets meer van je gevraagd; de documenten zijn door allebei getekend.']
        ]],
        ['p','Een project op <b>optie</b> betekent: de opdrachtgever van het bedrijf heeft het evenement nog niet bevestigd. Het bedrijf kan je dan al inplannen, maar nog niet bevestigen.']
      ],
      zie:['uitvraag-klus-shift','vasthouden','uitvraag-na-antwoord'] },

    { id:'vasthouden', cat:'woorden', titel:'Vasthouden: hoe lang je ja geldt', kort:'Wat het betekent dat je een ja vasthoudt, en wanneer hij vervalt.',
      scherm:'agenda',
      woorden:'vasthouden vastgehouden vast tot vervallen vervalt ja geldt dagen termijn verlopen hold optie reservering',
      blok:[
        ['p','Een ja op een uitvraag is je akkoord. Zolang het bedrijf nog niet kiest, houd je die shift voor dat bedrijf vrij in je agenda. Dat heet <b>vasthouden</b>.'],
        ['h','Hoe lang'],
        ['p','Je kiest zelf hoeveel dagen je een ja vasthoudt, bij <b>Dagen vasthouden</b> in je Agenda. Het telt vanaf de dag van je antwoord. Bij elke ja staat tot en met welke dag hij geldt.'],
        ['h','Wat er daarna kan gebeuren'],
        ['tabel',[
          ['Het bedrijf zet je op een plek','Je hebt een klus. Hij staat Ingepland bij je klussen.'],
          ['Het bedrijf kiest iemand anders','De uitvraag krijgt Dit keer niet. De shift komt vrij en je krijgt bericht.'],
          ['De tijd is om zonder akkoord','Je ja vervalt vanzelf en de shift is weer vrij. Een dag ervoor krijg je een melding.']
        ]],
        ['p','In je Agenda en op je Startpunt staat een vastgehouden ja gestippeld, tot het bedrijf kiest of de ja vervalt.'],
        ['vb','Sven antwoordt op ma 4 jan aan Podium Oost en houdt 5 dagen vast. Zijn ja op Bouwbeurs Utrecht geldt dan tot en met za 9 jan.'],
        ['tip','Pas je Dagen vasthouden aan, dan geldt dat voor antwoorden die je daarna geeft. Wat je al vasthoudt, verandert niet.']
      ],
      zie:['dagen-vasthouden','uitvraag-beantwoorden','standen'] },

    { id:'dossier', cat:'woorden', titel:'Het dossier en de opdrachtbevestiging', kort:'Wat een dossier is, wat jij eraan doet, en waarom het je klus niet tegenhoudt.',
      woorden:'dossier opdrachtbevestiging vastleggen samenwerking bedrijf ondernemersgegevens dossiernummer KD document bewijs',
      blok:[
        ['p','Een <b>dossier</b> legt vast hoe een bedrijf en jij samenwerken op een klus. Het is werk van het bedrijf. Kordis legt vast en oordeelt niet.'],
        ['h','Wat jij doet'],
        ['lijst',[
          '<b>De opdrachtbevestiging tekenen</b>. Daarin staan de opdracht, de prijs en betaling, hoe je het werk uitvoert, en het nummer van het dossier.',
          '<b>Je ondernemersgegevens aanvullen</b> als het bedrijf erom vraagt, in je paspoort.'
        ]],
        ['p','Meer hoef je niet te doen. Op een klus staat bij Je dossier wat het bedrijf van jou vraagt.'],
        ['let','Tekenen en gegevens zijn voor het dossier. Je klus gaat ook door zonder. Het dossier houdt je klus niet tegen.'],
        ['vb','De opdrachtbevestiging van Andre Rieu hoort bij dossier KD-2027-0024-AR-PODIUM-SVENDEVRIES. Pascal Meers tekende al; Sven nog niet.']
      ],
      zie:['document-tekenen','ondernemersgegevens','klus-openen'] },

    { id:'voorwaarden-afspraak', cat:'woorden', titel:'Voorwaarden en vaste afspraak', kort:'Het verschil tussen je voorwaarden, een vaste afspraak en wat geldt bij een uitvraag.',
      woorden:'voorwaarden vaste afspraak set tarief prijs aanbod afspraak getekend verschil uurtarief',
      blok:[
        ['tabel',[
          ['Voorwaarden','Je aanbod: je prijs en wat erbij hoort. Je maakt er sets van, elk met een naam, zoals Podiumbouw of Weekend en festivals. Nog geen afspraak; alleen wie je het aanbiedt, ziet het.'],
          ['Vaste afspraak','Een afspraak met een bedrijf, door jullie allebei getekend. Geldt voor de rollen die erin staan, vanaf een datum.'],
          ['Geen vaste afspraak','Dan kies je bij elke uitvraag een set uit je voorwaarden, die meegaat met je ja.']
        ]],
        ['p','Een vaste afspraak kan afwijken van je voorwaarden. Pas je je voorwaarden aan, dan blijft een getekende afspraak zoals hij is.'],
        ['vb','Met Meers EventSupport heeft Sven de vaste afspraak Podium en heftruck, voor Podiumbouwer en Heftruckchauffeur. Bij de uitvraag van Festival Zuid staat die er al bij met Geldt.'],
        ['p','Wat je vraagt, kies je zelf. Kordis noemt nooit een prijs als suggestie.']
      ],
      zie:['voorwaarden-set','uitvraag-voorwaarden-kiezen','opdrachtgevers-lijst'] },

    { id:'paspoort-intake', cat:'woorden', titel:'Paspoort en intake', kort:'Wat je werk-paspoort is en wat de intake met je ondernemersgegevens is.',
      scherm:'paspoort',
      woorden:'paspoort werk-paspoort intake ondernemersgegevens kvk certificaten verzekering begrip',
      blok:[
        ['p','Je <b>paspoort</b> is wat je meeneemt naar elk bedrijf: je certificaten, je ondernemersgegevens, je verzekeringen, je voorwaarden en je terugblikken.'],
        ['p','De <b>intake</b> is het deel met je ondernemersgegevens, zoals je klanten dit jaar en of je een eigen verzekering hebt. Een bedrijf vraagt ze voor je dossier. Een ingevulde intake geldt een jaar.'],
        ['p','Wat een bedrijf van je paspoort ziet, kies je per bedrijf bij Met wie ik deel.']
      ],
      zie:['paspoort-overzicht','ondernemersgegevens','paspoort-delen'] },

    // ---------- Uitvragen ----------
    { id:'uitvragen-lijst', cat:'uitvragen', titel:'De lijst Uitvragen', kort:'De tabs Open, Beantwoord en Afgerond, en wat op elke regel staat.',
      scherm:'uitvragen',
      woorden:'uitvragen lijst tabs open beantwoord afgerond chips antwoord graag snel terugkoppeling regel overzicht',
      blok:[
        ['p','Bij Uitvragen staan alle vragen van bedrijven of je kunt. Bovenaan staat hoeveel er op je antwoord wachten.'],
        ['h','De tabs'],
        ['tabel',[
          ['Open','Nog niet of deels beantwoord, of een shift is veranderd na je antwoord.'],
          ['Beantwoord','Alles beantwoord. Op een ja wacht je op het bedrijf.'],
          ['Afgerond','Er is niets meer open: akkoord, Dit keer niet, Vervallen of Je kon niet.']
        ]],
        ['p','Een tab toont zijn aantal alleen als er iets is.'],
        ['h','Op elke regel'],
        ['lijst',[
          'Het project, het bedrijf, de plaats, de dagen en het aantal shifts.',
          'Per shift een <b>chip</b> met je antwoord, zodat je zonder te openen ziet wat je zei. Een gestippelde chip betekent Ik kom erop terug.',
          'Rechts de stand, en wanneer het bedrijf terugkoppelt of tot wanneer je je ja vasthoudt.',
          'Een knop: <b>Beantwoorden</b>, <b>Verder</b>, <b>Bekijken</b> of <b>Naar de klus</b>.'
        ]],
        ['p','Een uitvraag zonder antwoord waarvan de terugkoppeldag bijna om is, staat bovenaan met <b>Antwoord graag snel</b>.'],
        ['tip','Dit keer niet is een gewone uitkomst. Kordis kleurt het niet rood; een akkoord kleurt het niet groen.']
      ],
      zie:['uitvraag-beantwoorden','uitvraag-na-antwoord','standen'] },

    { id:'uitvraag-beantwoorden', cat:'uitvragen', titel:'Een uitvraag beantwoorden', kort:'Per shift ja of nee zeggen en je antwoord versturen.',
      scherm:'uitvraag',
      woorden:'uitvraag beantwoorden antwoorden ja nee alles ja alles nee versturen reageren kan je terugkoppeling akkoord',
      blok:[
        ['p','Een uitvraag opent met wie vraagt, het project met de plaats en de rol, wanneer het bedrijf terugkoppelt, en het bericht van de planner. Daaronder staat wat een ja betekent: een ja is je akkoord, en je houdt hem een aantal dagen vast.'],
        ['h','Zo antwoord je'],
        ['stappen',[
          'Kijk per dag naar de shifts: de tijden, de plek, de rol, en of je vrij bent of waarmee het botst.',
          'Kies per shift <b>Ja</b>, <b>Nee</b> of <b>Andere tijden</b>. Klik nog eens op dezelfde knop om je keuze weg te halen.',
          'Bij je eerste ja verschijnt <b>Met welke voorwaarden zeg je ja?</b>. Kies een set, of zie dat je vaste afspraak geldt.',
          'Onderaan staat hoeveel shifts je beantwoordde. Klik op <b>Antwoord versturen</b>.'
        ]],
        ['p','Met <b>Alles ja</b> of <b>Alles nee</b> kies je voor alle shifts tegelijk.'],
        ['h','Na versturen'],
        ['p','Per shift staat je antwoord en tot wanneer je hem vasthoudt. Geeft het bedrijf akkoord, dan krijg je een melding en staat de klus in je agenda. Je hoeft dan niets meer te doen.'],
        ['let','Ja en Nee zijn even groot. Nee is gewoon; je hoeft geen reden te geven.'],
        ['vb','Sven zegt ja op do 14 jan bij Bouwbeurs Utrecht en verstuurt op ma 4 jan. Zijn ja geldt tot en met za 9 jan. Podium Oost koppelt terug voor wo 6 jan.']
      ],
      zie:['uitvraag-andere-tijden','uitvraag-botsing','uitvraag-aanpassen'] },

    { id:'uitvraag-andere-tijden', cat:'uitvragen', titel:'Andere tijden voorstellen', kort:'Ja zeggen met een ander begin of eind.',
      scherm:'uitvraag',
      woorden:'andere tijden ander begin eind later beginnen eerder stoppen deel van de shift voorstel tijd aanpassen',
      blok:[
        ['p','Kun je wel, maar niet de hele shift? Kies dan <b>Andere tijden</b>. Er openen twee velden, Begin en Eind. Eronder staat ter vergelijking wat er gevraagd is.'],
        ['stappen',[
          'Klik bij de shift op <b>Andere tijden</b>.',
          'Vul je begin en eind in.',
          'Verstuur je antwoord.'
        ]],
        ['p','Andere tijden telt als een ja met jouw tijden. Je antwoord wordt dan bijvoorbeeld: Ja, van 20:00 tot 23:00, wacht op Podium Oost. Je houdt het vast zoals elke ja, en je voorwaarden gaan mee.'],
        ['vb','Op vr 15 jan vraagt Podium Oost 18:00 tot 23:00, maar Sven staat tot 19:00 op Festival Zuid. Hij stelt 20:00 tot 23:00 voor.']
      ],
      zie:['uitvraag-beantwoorden','uitvraag-botsing','klus-andere-tijden'] },

    { id:'uitvraag-botsing', cat:'uitvragen', titel:'Vrij of botst: de aanwijzing uit je agenda', kort:'Wat Je bent vrij en Botst met betekenen, en het blok Wat er al staat.',
      scherm:'uitvraag',
      woorden:'botst botsing overlap vrij dubbel boeken conflict wat er al staat agenda aanwijzing uur overlap tegelijk',
      blok:[
        ['p','Bij elke shift kijkt Kordis in je agenda. Je ziet <b>Je bent vrij</b>, of <b>Botst met</b> met het andere werk en hoeveel het overlapt.'],
        ['h','Wat je ziet bij een botsing'],
        ['tabel',[
          ['Met iets uit Kordis','De naam van het project en het bedrijf, de tijden, de plek en de stand (bijvoorbeeld ja gezegd, je ja geldt tot ma 18 jan). Met een link om het te bekijken.'],
          ['Met je eigen agenda','Alleen de tijd en de naam van de agenda. Kordis bewaart geen titel of plaats.']
        ]],
        ['h','Wat er al staat'],
        ['p','Naast de shifts staat per dag wat je al hebt, met de shifts van deze uitvraag ertussen. Zo zie je de hele dag in een keer.'],
        ['let','Een botsing houdt niets tegen. Je kunt altijd ja zeggen. Geven beide bedrijven akkoord, dan kies je zelf.'],
        ['p','Alleen jij ziet of je vrij bent of waarmee het botst. Het bedrijf ziet je antwoord, niet je agenda.'],
        ['vb','Vr 15 jan bij Bouwbeurs: Botst met Festival Zuid, 1 uur overlap. Festival Zuid is opbouw van 07:30 tot 19:00 in Park Zuid, Eindhoven; Sven zei daar ja.']
      ],
      zie:['ik-kom-erop-terug','kiezen-tussen-twee','uitvraag-andere-tijden'] },

    { id:'uitvraag-voorwaarden-kiezen', cat:'uitvragen', titel:'Met welke voorwaarden zeg je ja', kort:'Een set kiezen of aanpassen bij je antwoord, en wanneer een vaste afspraak geldt.',
      scherm:'uitvraag',
      woorden:'voorwaarden kiezen set aanpassen tarief prijs bij ja vaste afspraak geldt uitvraag meegeven',
      blok:[
        ['p','Bij je eerste ja op een uitvraag verschijnen de voorwaarden. Ze gaan mee met je antwoord en gelden voor al je ja\'s in die uitvraag.'],
        ['h','Zonder vaste afspraak'],
        ['stappen',[
          'Kies een van je sets, zoals Podiumbouw of Weekend en festivals. Per set zie je de prijs, de toeslagen, de reiskosten en de betaling.',
          'Wil je iets anders voor deze uitvraag? Klik op <b>Aanpassen</b>. Het formulier opent met de set ingevuld.',
          'Wat je hier wijzigt, geldt alleen voor deze uitvraag. Je set in Voorwaarden blijft zoals hij is.'
        ]],
        ['h','Met een vaste afspraak'],
        ['p','Heb je een vaste afspraak met het bedrijf voor deze rol, dan staat die erbij met <b>Geldt</b>. Je hoeft niets te kiezen.'],
        ['vb','Bij Festival Zuid staat de vaste afspraak Podium en heftruck met Meers EventSupport: € 40,00 per uur, avond, nacht en weekend + 25%, reiskosten € 0,23 per km, factuur binnen 14 dagen.'],
        ['tip','Aanpassen kan tot het bedrijf op een shift akkoord geeft.']
      ],
      zie:['voorwaarden-afspraak','voorwaarden-set','uitvraag-beantwoorden'] },

    { id:'uitvraag-aanpassen', cat:'uitvragen', titel:'Een deel sturen of je antwoord aanpassen', kort:'Niet alles tegelijk beantwoorden, en een antwoord veranderen.',
      scherm:'uitvraag-festival',
      woorden:'deel sturen gedeeltelijk later antwoorden antwoord aanpassen wijzigen veranderen nu antwoorden terugnemen intrekken',
      blok:[
        ['h','Een deel sturen'],
        ['p','Je hoeft niet alle shifts in een keer te beantwoorden. Onderaan staat bijvoorbeeld 1 van 2 beantwoord, je kunt ook een deel sturen. Verstuur je, dan staat bij de rest <b>Nog niet beantwoord</b> met <b>Nu antwoorden</b>. De uitvraag blijft Open.'],
        ['h','Je antwoord aanpassen'],
        ['stappen',[
          'Open de uitvraag. Bij elke beantwoorde shift staat <b>Antwoord aanpassen</b>.',
          'De keuzes gaan weer open. Kies opnieuw.',
          'Klik op <b>Antwoord versturen</b>.'
        ]],
        ['let','Aanpassen kan tot het bedrijf akkoord geeft. Daarna is het een klus; dan meld je je af of stel je daar andere tijden voor.'],
        ['p','Verandert een bedrijf een shift na je antwoord, dan staat de uitvraag weer bij Open.']
      ],
      zie:['uitvraag-beantwoorden','klus-afmelden','uitvragen-lijst'] },

    { id:'ik-kom-erop-terug', cat:'uitvragen', titel:'Ik kom erop terug', kort:'Wat de keuze doet, wanneer je hem ziet, en wie wat te horen krijgt.',
      scherm:'uitvraag-festival',
      woorden:'ik kom erop terug komt erop terug navragen wachten ander bedrijf doorgaat twijfel botsing niet vast',
      blok:[
        ['p','Soms botst een shift met iets anders dat nog niet vast is. Dan kun je kiezen voor <b>Ik kom erop terug</b>. Kordis vraagt het andere bedrijf of dat werk doorgaat. Zodra het antwoordt, krijg je een melding en kies je.'],
        ['h','Wanneer je de keuze ziet'],
        ['p','Alleen bij een botsing met iets dat nog niet vast is: een ja die je vasthoudt, of een plek waarop je Ingepland staat. Bij een klus die al Vast is, kies je gewoon ja of nee.'],
        ['h','Wie wat ziet'],
        ['tabel',[
          ['Het bedrijf van deze uitvraag','Ziet bij die shift Komt erop terug. Niet waarom, en niet bij wie.'],
          ['Het andere bedrijf','Krijgt de vraag of het je nog nodig heeft. Ziet niet van wie de andere vraag is.'],
          ['Jij','Ziet bij de shift Je komt erop terug, en wanneer Kordis het vroeg.']
        ]],
        ['let','Zolang je erop terugkomt, telt die shift niet als ja.'],
        ['vb','Zo 17 jan bij Festival Zuid botst met Beurs Noord, waar Sven ja zei. Kordis vroeg Expo Events op zo 3 jan of Beurs Noord doorgaat. Meers ziet bij zo 17: komt erop terug.'],
        ['p','Hoe het verder gaat, lees je in Kiezen tussen twee uitvragen.']
      ],
      zie:['kiezen-tussen-twee','uitvraag-botsing','standen'] },

    { id:'kiezen-tussen-twee', cat:'uitvragen', titel:'Kiezen tussen twee uitvragen', kort:'Wat er gebeurt als het andere bedrijf antwoordt of zwijgt, en wat je dan kiest.',
      scherm:'uitvraag-festival',
      woorden:'kiezen tussen twee kies festival zuid toch nee toch ja op beide andere bedrijf antwoordt zwijgt laat los zet erop herinnering vrij',
      blok:[
        ['p','Je koos Ik kom erop terug. Het andere bedrijf krijgt de vraag: heb je hem nog nodig? Het kan drie dingen antwoorden.'],
        ['h','Wat het andere bedrijf kan antwoorden'],
        ['tabel',[
          ['Ja, zet hem erop','Je staat op dat werk, Ingepland. Je krijgt een melding. Bij je shift kies je <b>Nee</b>, of <b>Toch ja</b>. Zeg je toch ja, dan ziet het bedrijf van deze uitvraag dat je overlapt, en hoeveel.'],
          ['Ik weet het nog niet','Je blijft daar vastgehouden. Je krijgt geen melding.'],
          ['Nee, laat hem los','Je ja daar is weg en je bent vrij. Je krijgt een melding en kiest <b>Ja</b> of <b>Nee</b>.']
        ]],
        ['h','Terwijl je wacht'],
        ['p','Je hoeft niet te wachten. Je kunt altijd zelf kiezen:'],
        ['tabel',[
          ['Kies (dit project)','Je zegt ja op deze shift. Je ja op het andere werk vervalt meteen, en dat bedrijf krijgt daar een melding van. Dat kan, omdat het nog geen akkoord gaf.'],
          ['Toch nee','Je zegt nee op deze shift.'],
          ['Toch ja op beide','Je zegt ja en blijft ook op het andere staan.']
        ]],
        ['h','Als het andere bedrijf zwijgt'],
        ['lijst',[
          'Na twee dagen krijgt het andere bedrijf een herinnering, een keer.',
          'De dag voor het bedrijf van deze uitvraag terugkoppelt, krijg je een melding: kies zelf.',
          'Doe je niets, dan vervalt je ja op het andere werk vanzelf aan het eind van je vasthouden. Je krijgt een melding dat je vrij bent, en kiest Ja of Nee.'
        ]],
        ['let','Kordis kiest nooit voor je en zet je nooit vanzelf op ja.'],
        ['vb','Expo Events zwijgt over Beurs Noord. Op zo 10 jan krijgt Sven een melding: kies zelf. Doet hij niets, dan vervalt zijn ja op Beurs Noord op di 12 jan en is hij vrij op zo 17.']
      ],
      zie:['ik-kom-erop-terug','vasthouden','uitvraag-botsing'] },

    { id:'uitvraag-na-antwoord', cat:'uitvragen', titel:'Na je antwoord: wat het bedrijf doet', kort:'Hoe een ja een klus wordt, of eindigt als Dit keer niet of Vervallen.',
      scherm:'uitvragen',
      woorden:'na antwoord akkoord gekozen niet gekozen dit keer niet vervallen je kon niet klus ingepland melding terugkoppeling bedrijf kiest',
      blok:[
        ['p','Na je antwoord kiest het bedrijf. Het koppelt terug voor de dag die bij de uitvraag staat.'],
        ['tabel',[
          ['Het bedrijf zet je op een plek','Je krijgt een melding. De uitvraag gaat naar Afgerond met Akkoord, en de klus staat bij je Klussen met Naar de klus.'],
          ['Het bedrijf kiest iemand anders','Afgerond met Dit keer niet. De shift komt vrij in je agenda en je krijgt bericht.'],
          ['Er komt geen akkoord op tijd','Je ja vervalt vanzelf. Afgerond met Vervallen, en bijvoorbeeld: je ja verviel op 5 dec zonder akkoord.'],
          ['Je zei nee','Afgerond met Je kon niet.']
        ]],
        ['p','Je ziet nergens wie dezelfde uitvraag nog meer kreeg, of hoeveel mensen er per shift nodig zijn.'],
        ['vb','Sven zei ja op ma 11 tot wo 13 jan bij Andre Rieu. Meers EventSupport zette hem erop: Akkoord op 3 shifts, de klus staat bij zijn klussen.']
      ],
      zie:['standen','klussen-lijst','vasthouden'] },

    // ---------- Klussen ----------
    { id:'klussen-lijst', cat:'klussen', titel:'De lijst Klussen', kort:'De tabs, de stand op elke regel, en zoeken.',
      scherm:'klussen',
      woorden:'klussen lijst tabs wacht op mij komend geweest afgezegd zoeken filter bedrijf stand en nog dingen',
      blok:[
        ['p','Een klus is er pas als een bedrijf je op een plek zette: Ingepland of Vast. Een ja op een uitvraag is nog geen klus. Bovenaan staat een regel die zegt hoeveel shifts waarop je ja zei nog bij Uitvragen staan, met <b>Naar Uitvragen</b>.'],
        ['h','De tabs'],
        ['tabel',[
          ['Wacht op mij','Klussen waar nu iets van je gevraagd wordt. Een deel van Komend.'],
          ['Komend','Alle klussen die nog komen.'],
          ['Geweest','Klussen die voorbij zijn.'],
          ['Afgezegd','Klussen die het bedrijf annuleerde, of waarvoor jij je afmeldde. Ze blijven staan; niets verdwijnt.']
        ]],
        ['h','Op elke regel'],
        ['lijst',[
          'Het project met zijn stand (Ingepland, Vast, Geweest, Geannuleerd, Afgemeld), het bedrijf, de plaats, de dagen en je rol.',
          'Rechts het dringendste wat van je gevraagd wordt, met de ene knop die aan de beurt is. Staat er meer, dan zie je bijvoorbeeld: en nog 2 dingen.',
          'Geen bedragen. Die staan in de klus zelf.'
        ]],
        ['p','Wat het dringendste is: een vraag om te wisselen, een certificaat dat verloopt voor de klus, gegevens die het bedrijf vraagt, tekenen.'],
        ['tip','Met het zoekveld zoek je een project. Met de keuze ernaast toon je de klussen van een bedrijf.'],
        ['vb','Lichtfestival bij Licht &amp; Co staat Vast, met: Je VCA verloopt voor de klus, op 28 jan. De knop is Vernieuwen en gaat naar je paspoort.']
      ],
      zie:['klus-openen','standen','uitvraag-klus-shift'] },

    { id:'klus-openen', cat:'klussen', titel:'Een klus: wat er op staat', kort:'De kop, je taken, je shifts, de afspraken, de werkplek en je documenten.',
      scherm:'klus',
      woorden:'klus detail openen shifts afspraken prijs werkplek contact projectleider bellen route documenten certificaten veiligheidsinstructie dossier projectchat',
      blok:[
        ['p','Een klus laat alles zien wat bij dit werk hoort.'],
        ['tabel',[
          ['Kop','Project, bedrijf, plek, dagen, rol en de stand: Ingepland of Vast.'],
          ['Wat er nu van je gevraagd wordt','Per taak een regel met een knop: wisselen, tekenen, gegevens aanvullen.'],
          ['Je shifts','Per dag de tijden, de plek, de rol en de stand per shift, zoals Nog niet bevestigd.'],
          ['De afspraken','Volledig, met prijs: welke afspraak geldt, de prijs, toeslagen, reiskosten, betaling, en wanneer jij ze bevestigde.'],
          ['Projectchat','De laatste berichten, met Naar de chat.'],
          ['Op de werkplek','De projectleider met zijn telefoon en Bellen, en de plek met Route naar je kaarten-app.'],
          ['Je dossier','Wat het bedrijf voor je dossier van jou vraagt.'],
          ['Documenten','Zoals de opdrachtbevestiging met Tekenen, of een veiligheidsinstructie met Openen.'],
          ['Certificaten','Wat deze klus vraagt, en of het geldig is tijdens de klus.']
        ]],
        ['p','Onderaan staan <b>Afmelden</b> en <b>Ik kan toch niet</b>.'],
        ['vb','Andre Rieu: Meers EventSupport, MECC Maastricht, ma 11 tot wo 13 jan, Podiumbouwer, Ingepland. Op de werkplek Jeroen Kok, projectleider. VCA Basis geldig tot 28 jan, na de klus.']
      ],
      zie:['klus-wisselen','klus-afmelden','projectchat'] },

    { id:'klus-wisselen', cat:'klussen', titel:'Een vraag om te wisselen', kort:'Wat Ja, dat kan en Nee, ik blijf liever doen.',
      scherm:'klus',
      woorden:'wisselen ruilen ander project verplaatsen ja dat kan nee ik blijf liever toch niet hotel wisselvraag',
      blok:[
        ['p','Een planner kan je vragen om op een dag naar een ander project van hetzelfde bedrijf te gaan. De vraag staat in de klus bij Wat er nu van je gevraagd wordt, met de tijd, de plek en of je een hotel nodig hebt.'],
        ['tabel',[
          ['Ja, dat kan','Het bedrijf krijgt je ja. Het bedrijf kiest; tot dan blijf je waar je staat. Bij de shift staat: je zei ja op wisselen. Met <b>Toch niet</b> neem je je ja terug.'],
          ['Nee, ik blijf liever','De vraag verdwijnt. Het bedrijf weet dat je liever blijft. Je blijft gewoon op je klus.']
        ]],
        ['let','Ja, dat kan betekent niet dat je wisselt. Tot het bedrijf kiest, blijf je waar je stond.'],
        ['p','In de melding van een wisselvraag staan alleen het project en de dag.'],
        ['vb','Meers vraagt of Sven op wo 13 jan naar Theater Tour wil, in Theater Zuidplein, Rotterdam, 08:00 tot 18:00, zelfde als nu, hotel niet nodig. Antwoord graag voor do 7 jan.']
      ],
      zie:['klus-openen','wat-op-je-wacht','meldingen-bel'] },

    { id:'klus-afmelden', cat:'klussen', titel:'Afmelden en iemand voordragen', kort:'Je afmelden voor een of meer shifts, zonder reden.',
      scherm:'klus',
      woorden:'afmelden afzeggen niet kunnen shift vervanger voordragen iemand anders reden ziek',
      blok:[
        ['p','Kun je een of meer shifts van een klus niet meer doen? Meld je dan af. Je hoeft geen reden te geven.'],
        ['stappen',[
          'Klik onderaan de klus op <b>Afmelden</b>.',
          'Vink de shifts aan waarvoor je je afmeldt.',
          'Wil je iemand voordragen? Kies een naam bij <b>Iemand voordragen</b>. Dat mag, het hoeft niet.',
          'Klik op <b>Afmelden</b>. Met Annuleren verandert er niets.'
        ]],
        ['p','Het bedrijf krijgt een melding en de plekken komen open. Draag je iemand voor, dan kiest het bedrijf zelf of het die persoon vraagt. Je ziet niet of het bedrijf die persoon al kent.'],
        ['p','De klus blijft bij je klussen staan, onder Afgezegd met Afgemeld als je je voor alles afmeldde.'],
        ['vb','Sven meldt zich af voor wo 13 jan bij Andre Rieu. Meers EventSupport krijgt een melding.']
      ],
      zie:['klus-kan-toch-niet','klussen-lijst','klus-openen'] },

    { id:'klus-kan-toch-niet', cat:'klussen', titel:'Ik kan toch niet', kort:'Een hele klus teruggeven, met een bericht aan het bedrijf.',
      scherm:'klus',
      woorden:'ik kan toch niet teruggeven hele klus annuleren afzeggen bericht alle shifts',
      blok:[
        ['p','<b>Ik kan toch niet</b> staat onderaan een klus, naast Afmelden. Je geeft er de hele klus mee terug.'],
        ['tabel',[
          ['Ik kan toch niet','Kordis vraagt je een bericht aan het bedrijf. Al je shifts van de klus komen open.'],
          ['Afmelden','Per shift, zonder reden, met de keuze iemand voor te dragen.']
        ]],
        ['tip','Kun je maar een paar dagen niet? Gebruik dan Afmelden en kies die shifts.']
      ],
      zie:['klus-afmelden','klus-openen'] },

    { id:'klus-andere-tijden', cat:'klussen', titel:'Andere tijden voorstellen op een klus', kort:'Andere dagen of tijden vragen voor een klus die je al hebt.',
      scherm:'klus',
      woorden:'andere tijden voorstellen klus wijzigen dag tijd verschuiven later eerder',
      blok:[
        ['p','Onder Je shifts staat <b>Andere tijden voorstellen</b>. Je kiest per shift andere dagen of tijden.'],
        ['p','Tot het bedrijf akkoord geeft, gelden de shifts zoals ze zijn.'],
        ['p','Verandert het bedrijf zelf een shift, dan krijg je een melding.']
      ],
      zie:['klus-openen','uitvraag-andere-tijden'] },

    { id:'klus-terugblik', cat:'klussen', titel:'Terugblikken na een klus', kort:'Na een klus terugkijken, en kiezen of terugblikken op je paspoort staan.',
      scherm:'paspoort',
      woorden:'terugblik beoordelen hoe ging het review feedback na de klus blik terug toon op mijn paspoort',
      blok:[
        ['p','Na een klus kun je een tijd terugblikken. Bij de klus onder Geweest staat dan <b>Hoe ging het?</b> met <b>Beoordelen</b>, en in je paspoort bij Wat aandacht vraagt <b>Blik terug op</b> met <b>Invullen</b>. Er staat tot wanneer het kan.'],
        ['h','Terugblikken op je paspoort'],
        ['p','In je paspoort staan de terugblikken die over jou gaan, met wat er geschreven is en de punten, zoals Op tijd, Netjes, Samenwerking.'],
        ['tabel',[
          ['Toon op mijn paspoort uit','Geen bedrijf ziet ze daar. Dit is de standaard.'],
          ['Toon op mijn paspoort aan','Bedrijven waarmee je je paspoort deelt, zien ze. Zonder naam van wie ze schreef, zonder project en datum.']
        ]],
        ['vb','Winterfair bij Meers EventSupport is geweest. Sven kan tot zo 10 jan terugblikken.']
      ],
      zie:['paspoort-overzicht','paspoort-delen','klussen-lijst'] },

    // ---------- Agenda ----------
    { id:'agenda-overzicht', cat:'agenda', titel:'Je Agenda', kort:'Maand en lijst, en wat elke kleur betekent.',
      scherm:'agenda',
      woorden:'agenda kalender maand lijst kleuren klus ja gezegd eigen agenda geblokkeerd vandaag vorige volgende dag openen beschikbaarheid',
      blok:[
        ['p','Je Agenda is een plek voor alles: je klussen uit Kordis, je ja\'s die je vasthoudt, je eigen agenda\'s en je blokkades. Hier houd je ook je beschikbaarheid bij.'],
        ['h','De kleuren'],
        ['tabel',[
          ['Klus (paars)','Een bedrijf zette je op een plek.'],
          ['Ja gezegd, vastgehouden (gestippeld)','Je houdt het vast tot het bedrijf kiest. Vervalt je ja, dan verdwijnt hij.'],
          ['Je eigen agenda (grijs)','Uit Google, Outlook of iCloud.'],
          ['Geblokkeerd (gearceerd)','Door jou geblokkeerd, met een notitie voor jezelf.']
        ]],
        ['h','Bladeren'],
        ['lijst',[
          'Met de pijlen ga je naar de vorige of volgende maand. <b>Vandaag</b> brengt je terug.',
          '<b>Maand</b> toont de weken, <b>Lijst</b> toont per dag wat er staat. Op een telefoon opent de lijst.',
          'Klik op een dag: je ziet wat er staat, en je kunt blokkeren, vrijgeven of naar de klus gaan.'
        ]],
        ['h','Rechts'],
        ['p','Wat een bedrijf ziet, je gekoppelde agenda\'s met <b>Beheren</b>, je vaste regels, je blokkades, en Hoe je beschikbaar bent met Bezet vanaf en Dagen vasthouden.']
      ],
      zie:['agenda-blokkeren','agenda-vaste-regels','agenda-koppelen'] },

    { id:'agenda-blokkeren', cat:'agenda', titel:'Een dag blokkeren of vrijgeven', kort:'Laten zien dat je niet beschikbaar bent, en dat weer weghalen.',
      scherm:'agenda',
      woorden:'blokkeren blokkade vrijgeven niet beschikbaar vrij vakantie verhuizen dag weghalen notitie',
      blok:[
        ['stappen',[
          'Klik in je Agenda op een dag.',
          'Klik op <b>Blokkeren</b>.'
        ]],
        ['p','Een bedrijf ziet dan dat je niet beschikbaar bent. Niet waarom; je notitie is alleen voor jou.'],
        ['h','Weer vrijgeven'],
        ['p','Klik op de dag en kies <b>Vrijgeven</b>, of klik bij Blokkades op het kruisje. Dat gaat meteen, zonder bevestiging.'],
        ['h','Blokkeren op een dag met een klus'],
        ['p','Dat mag. De knop heet dan Blokkeren (je klus blijft staan). De klus blijft staan; de dag toont dat je hem blokkeerde. Wil je echt niet, meld je dan af in de klus.'],
        ['vb','Sven blokkeerde di 26 tot do 28 jan met de notitie Verhuizen, alleen voor hem.']
      ],
      zie:['agenda-vaste-regels','klus-afmelden','wie-ziet-wat'] },

    { id:'agenda-vaste-regels', cat:'agenda', titel:'Vaste regels', kort:'Steeds terugkerende momenten waarop je niet beschikbaar bent.',
      scherm:'agenda',
      woorden:'vaste regels regel toevoegen herhalen elke week elk jaar avond augustus niet beschikbaar terugkerend',
      blok:[
        ['p','Met een vaste regel ben je steeds op dezelfde momenten niet beschikbaar, zonder elke dag apart te blokkeren.'],
        ['stappen',[
          'Klik bij Vaste regels op <b>Toevoegen</b>. Er opent een venster.',
          'Kies dagen van de week of een periode, en tot wanneer.'
        ]],
        ['p','Weghalen doe je met het kruisje achter de regel.'],
        ['vb','Sven heeft twee regels: In augustus niet, elk jaar. En: Elke woensdagavond niet, vanaf 18:00, tot 30 jun.']
      ],
      zie:['agenda-blokkeren','bezet-vanaf'] },

    { id:'bezet-vanaf', cat:'agenda', titel:'Bezet vanaf', kort:'Vanaf hoeveel uur werk op een dag je geen andere klus meer aanneemt.',
      scherm:'agenda',
      woorden:'bezet vanaf uren uur op een dag beschikbaar tweede klus halve dag drukte',
      blok:[
        ['p','Bij Hoe je beschikbaar bent staat <b>Bezet vanaf</b>: bij hoeveel uur werk op een dag je geen andere klus meer aanneemt.'],
        ['tabel',[
          ['0','Elke klus maakt de dag bezet.'],
          ['Een aantal uren','Heb je minder uren werk op een dag, dan sta je nog als beschikbaar.']
        ]]
      ],
      zie:['dagen-vasthouden','agenda-overzicht'] },

    { id:'dagen-vasthouden', cat:'agenda', titel:'Dagen vasthouden instellen', kort:'Hoeveel dagen een ja op een uitvraag geldt.',
      scherm:'agenda',
      woorden:'dagen vasthouden instellen hoe lang ja geldt vervallen termijn instelling',
      blok:[
        ['p','Bij Hoe je beschikbaar bent staat <b>Dagen vasthouden</b>: hoe lang een ja op een uitvraag geldt, vanaf de dag van je antwoord. Daarna vervalt hij en ben je weer vrij.'],
        ['p','Een nieuwe waarde geldt voor antwoorden die je daarna geeft.'],
        ['vb','Sven staat op 5 dagen. Bij elke uitvraag staat: je houdt een ja 5 dagen vast.']
      ],
      zie:['vasthouden','bezet-vanaf'] },

    // ---------- Opdrachtgevers ----------
    { id:'opdrachtgevers-lijst', cat:'opdrachtgevers', titel:'Je opdrachtgevers', kort:'De lijst van bedrijven, de stand van je afspraak en wat je ziet als je er een openklapt.',
      scherm:'opdrachtgevers',
      woorden:'opdrachtgevers bedrijven klanten relatie lijst getekend in gesprek wacht op handtekening geen afspraak eerder openklappen',
      blok:[
        ['p','Bij Opdrachtgevers staan de bedrijven waarvoor je werkt. Op elke regel staat de stand van je afspraak.'],
        ['tabel',[
          ['Getekend','Er is een vaste afspraak, door jullie allebei getekend.'],
          ['Voorstel wacht op jou','Het bedrijf stelde een nieuwe afspraak voor. De bal ligt bij jou.'],
          ['Wacht op je handtekening','Het bedrijf tekende; jij nog niet.'],
          ['Geen afspraak','Bij elke uitvraag geef je je voorwaarden mee.']
        ]],
        ['h','Een bedrijf openklappen'],
        ['lijst',[
          'Je vaste afspraken volledig, met prijs: voor welke rollen, de prijs, de rest, vanaf wanneer, en de handtekeningen.',
          'Een lopend voorstel, met wat anders is dan nu: het oude doorgestreept, het nieuwe erachter.',
          'Mijn paspoort delen, aan of uit.',
          'Je klussen bij dit bedrijf, met Alle klussen bij dit bedrijf.',
          'Onderaan: De relatie beëindigen.'
        ]],
        ['p','Onder <b>Uitnodigingen</b> staan uitnodigingen die je kreeg of stuurde. Onder <b>Eerder</b> staan bedrijven waarmee de relatie is beëindigd; alles blijft leesbaar.'],
        ['vb','Licht &amp; Co: Wacht op je handtekening. Mo Haddou tekende de afspraak Weekend en festivals op ma 4 jan, die geldt vanaf 1 feb 2027.']
      ],
      zie:['voorstel-beantwoorden','opdrachtgever-uitnodigen','afspraak-beeindigen'] },

    { id:'opdrachtgever-uitnodigen', cat:'opdrachtgevers', titel:'Een opdrachtgever uitnodigen', kort:'Een bedrijf uitnodigen, een uitnodiging intrekken of er een bekijken.',
      scherm:'opdrachtgevers',
      woorden:'uitnodigen uitnodiging bedrijf toevoegen opdrachtgever nieuw intrekken bekijken pilot mail link',
      blok:[
        ['stappen',[
          'Klik op <b>Opdrachtgever uitnodigen</b>.',
          'Vul het e-mailadres van het bedrijf in.',
          'Kies welke voorwaarden je meestuurt: een van je sets, Zelf invullen wat we bespraken, of Geen, eerst kennismaken.',
          'Klik op <b>Versturen</b>.'
        ]],
        ['p','Het bedrijf krijgt een mail met een link.'],
        ['let','Tijdens de pilot kun je alleen een bedrijf uitnodigen dat al met Kordis werkt.'],
        ['h','Uitnodigingen in de lijst'],
        ['tabel',[
          ['Een bedrijf nodigt jou uit','Met <b>Bekijken</b> zie je de uitnodiging en hun voorwaarden, voor je akkoord geeft.'],
          ['Jij nodigde een bedrijf uit','Je ziet wanneer en met welke set, en of het al geopend is. Met <b>Intrekken</b> trek je hem in.']
        ]],
        ['vb','Eventbouw Noord nodigde Sven uit op za 2 jan, met hun voorwaarden voor Podiumbouwer. Sven nodigde Stage Masters uit met Weekend en festivals; die is nog niet geopend.']
      ],
      zie:['opdrachtgevers-lijst','voorwaarden-set'] },

    { id:'voorstel-beantwoorden', cat:'opdrachtgevers', titel:'Een voorstel voor een vaste afspraak', kort:'Akkoord, Tegenvoorstel of Afwijzen, en zelf een afspraak voorstellen.',
      scherm:'opdrachtgevers',
      woorden:'voorstel vaste afspraak akkoord tegenvoorstel afwijzen nieuwe afspraak voorstellen voorwaarden aanbieden onderhandelen',
      blok:[
        ['p','Stelt een bedrijf een nieuwe vaste afspraak voor, dan staat die bij het bedrijf met Wacht op jou. Je ziet wat anders is dan nu.'],
        ['tabel',[
          ['Akkoord','Je gaat akkoord. Daarna tekenen jullie allebei.'],
          ['Tegenvoorstel','Je past aan wat je anders wilt en stuurt het terug.'],
          ['Afwijzen','Het voorstel vervalt. De huidige afspraak blijft gelden.']
        ]],
        ['h','Zelf voorstellen'],
        ['tabel',[
          ['Nieuwe afspraak voorstellen','Bij een bestaande afspraak. Je stelt een nieuwe afspraak voor, met een datum van ingang.'],
          ['Mijn voorwaarden aanbieden','Bij een bedrijf zonder vaste afspraak. Kies een set uit je voorwaarden, of vul zelf in wat jullie bespraken.']
        ]],
        ['vb','Karin de Boer van Podium Oost stelde op vr 1 jan voor: prijs van € 38,00 naar € 39,00 per uur, betaling van 30 naar 21 dagen.']
      ],
      zie:['opdrachtgevers-lijst','afspraak-beeindigen','document-tekenen'] },

    { id:'afspraak-beeindigen', cat:'opdrachtgevers', titel:'Een afspraak of relatie beëindigen', kort:'Het verschil tussen een afspraak beëindigen en de relatie beëindigen.',
      scherm:'opdrachtgevers',
      woorden:'beëindigen beeindigen stoppen afspraak relatie opzeggen niet meer uitvragen eerder leesbaar',
      blok:[
        ['tabel',[
          ['Afspraak beëindigen','Geldt voor nieuwe klussen. Lopende klussen houden hun afspraak.'],
          ['De relatie beëindigen','Na een bevestiging kan het bedrijf je niet meer uitvragen. Wat vastligt, blijft leesbaar.']
        ]],
        ['p','Een beëindigde relatie staat onder Eerder, met het aantal klussen. Met <b>Bekijken</b> zie je de afspraken en klussen van toen. Een gesprek met dat bedrijf in Berichten kun je lezen, maar niet meer schrijven.'],
        ['vb','Met Kerst &amp; Co is de relatie beëindigd op 1 okt 2026. De 4 klussen blijven leesbaar.']
      ],
      zie:['opdrachtgevers-lijst','berichten-overzicht'] },

    // ---------- Paspoort ----------
    { id:'paspoort-overzicht', cat:'paspoort', titel:'Je paspoort', kort:'Wat er in je paspoort staat en wat Wat aandacht vraagt betekent.',
      scherm:'paspoort',
      woorden:'paspoort overzicht bijna compleet wat aandacht vraagt certificaten ondernemer verzekeringen mijn voorwaarden kleuren geldig verloopt binnenkort',
      blok:[
        ['p','Bovenaan staan je naam en onderneming, en onder de titel wat er nog ontbreekt, zoals: bijna compleet, je ondernemersgegevens missen nog twee antwoorden.'],
        ['h','Wat aandacht vraagt'],
        ['p','Staat er alleen als er iets is, elk met zijn knop. Bijvoorbeeld een certificaat dat verloopt voor een klus (<b>Vernieuwen</b>), ondernemersgegevens (<b>Aanvullen</b>) of een terugblik (<b>Invullen</b>).'],
        ['h','Verder'],
        ['lijst',[
          '<b>Certificaten</b>, per groep zoals Veiligheid, Hoogte, Materieel en Vervoer, met de uitgever, het nummer en tot wanneer.',
          '<b>Terugblikken</b>, met Toon op mijn paspoort.',
          '<b>Ondernemer</b>: je onderneming, KvK, intake en tot wanneer die geldt.',
          '<b>Verzekeringen</b>.',
          '<b>Mijn voorwaarden</b>, met Naar Voorwaarden.',
          '<b>Met wie ik deel</b>.'
        ]],
        ['tabel',[
          ['Geldig (grijs)','Het certificaat is geldig.'],
          ['Verloopt binnenkort (paars)','Het verloopt snel. Vernieuw het met Vernieuwen, of met ⋯ bij het certificaat.']
        ]]
      ],
      zie:['certificaat-toevoegen','ondernemersgegevens','paspoort-delen'] },

    { id:'certificaat-toevoegen', cat:'paspoort', titel:'Een certificaat toevoegen of vernieuwen', kort:'Een certificaat toevoegen, vernieuwen, bekijken of verwijderen.',
      scherm:'paspoort',
      woorden:'certificaat toevoegen vernieuwen verlopen vca bhv heftruck hoogte rijbewijs uploaden verwijderen archief vervaldatum',
      blok:[
        ['stappen',[
          'Klik op <b>Certificaat toevoegen</b>, of op <b>Vernieuwen</b> bij Wat aandacht vraagt.',
          'Kies de soort, zoals VCA Basis, VCA VOL, BHV, Werken op hoogte, Heftruck of Anders.',
          'Vul in wie het uitgaf, het nummer, de datum van afgifte en de vervaldatum.',
          'Voeg het bestand toe en klik op <b>Certificaat toevoegen</b>.'
        ]],
        ['p','Het telt meteen voor je klussen.'],
        ['h','Vernieuwen en verwijderen'],
        ['p','Met de drie puntjes achter een certificaat kies je bekijken, vernieuwen of verwijderen. Vernieuw je er een, dan gaat het oude naar het archief. Niets wordt overschreven.'],
        ['let','Een certificaat dat in een vastgelegd dossier zit, kun je niet verwijderen. Het gaat naar het archief.'],
        ['vb','Svens VCA Basis verloopt op 28 jan. Licht &amp; Co vraagt een geldige VCA voor Lichtfestival op za 30 jan. Op zijn Startpunt staat het onder Loopt af.']
      ],
      zie:['paspoort-overzicht','klussen-lijst'] },

    { id:'ondernemersgegevens', cat:'paspoort', titel:'Ondernemersgegevens, KvK en verzekeringen', kort:'Je intake aanvullen, je KvK en je verzekeringen.',
      scherm:'paspoort',
      woorden:'ondernemersgegevens intake aanvullen kvk gecontroleerd verzekering beroepsaansprakelijkheid polis geldig tot vragen open',
      blok:[
        ['p','Een bedrijf kan je ondernemersgegevens vragen voor je dossier. Je vult ze in in de intake. Dat kost ongeveer vijf minuten.'],
        ['stappen',[
          'Klik op <b>Aanvullen</b> bij Wat aandacht vraagt, of op <b>Naar de intake</b> bij Ondernemer.',
          'De intake opent bij de vragen die nog open staan.',
          'Vul ze in.'
        ]],
        ['tabel',[
          ['Onderneming','De naam van je onderneming.'],
          ['KvK','Je KvK-nummer, en of het gecontroleerd is.'],
          ['Intake','Wanneer je hem invulde en hoeveel vragen open staan.'],
          ['Geldig tot','Tot wanneer je intake geldt.']
        ]],
        ['h','Verzekeringen'],
        ['p','Met <b>Verzekering toevoegen</b> vul je de soort, de verzekeraar, het polisnummer, het verzekerd bedrag, de vervaldatum en het bestand in.'],
        ['let','De gegevens zijn voor het dossier. Je klus gaat ook door als ze nog niet compleet zijn.'],
        ['vb','Meers EventSupport vraagt Svens klanten dit jaar en of hij een eigen verzekering heeft, voor Andre Rieu op ma 11 jan.']
      ],
      zie:['dossier','paspoort-intake','onderneming-account'] },

    { id:'paspoort-delen', cat:'paspoort', titel:'Je paspoort delen', kort:'Per bedrijf kiezen wat het van je paspoort ziet.',
      scherm:'paspoort',
      woorden:'paspoort delen met wie ik deel aan uit zichtbaar bedrijf ziet certificaten rollen ervaring',
      blok:[
        ['p','Per bedrijf kies je bij <b>Met wie ik deel</b> of het je paspoort ziet. Dat kan ook bij het bedrijf in Opdrachtgevers.'],
        ['tabel',[
          ['Aan','Het bedrijf ziet je certificaten, rollen en ervaring, ook buiten een klus.'],
          ['Uit','Het bedrijf ziet alleen wat een klus nodig heeft.']
        ]],
        ['p','Staan je terugblikken op je paspoort aan, dan zien de bedrijven waarmee je deelt die ook.'],
        ['vb','Sven deelt met Meers EventSupport, Podium Oost en Licht &amp; Co. Met Expo Events niet.']
      ],
      zie:['wie-ziet-wat','klus-terugblik','opdrachtgevers-lijst'] },

    // ---------- Voorwaarden ----------
    { id:'voorwaarden-set', cat:'voorwaarden', titel:'Een set voorwaarden maken', kort:'Je prijs, toeslagen, reizen en verblijf invullen in een set.',
      scherm:'voorwaarden',
      woorden:'voorwaarden set maken toevoegen prijs uurprijs dagprijs uren in een dag toeslagen avond nacht weekend feestdag reistijd reiskosten km hotel maaltijden ontbijt lunch avondeten overig btw',
      blok:[
        ['p','Je voorwaarden zijn je aanbod, nog geen afspraak. Je maakt er sets van, elk met een naam. Met <b>+ Set toevoegen</b> maak je een nieuwe.'],
        ['h','De velden'],
        ['tabel',[
          ['Naam van de set','Bijvoorbeeld Podiumbouw of Weekend en festivals.'],
          ['Prijs zonder btw','Per uur of per dag. Alleen de prijs is verplicht.'],
          ['Uren in een dag','Alleen bij een dagprijs, en dan verplicht.'],
          ['Toeslagen','Voor avond, nacht, weekend en feestdag: een percentage van je prijs, of een vast bedrag per uur erbij. Leeg laten kan.'],
          ['Reistijd voor eigen rekening','Eerste uur, Eerste half uur of Geen. Reistijd daarna reken je tegen je uurprijs.'],
          ['Reiskosten per km','Wat je per kilometer rekent.'],
          ['Verblijf','Bij een klus van meer dagen: Hotel, Huisje of hotel, of Niets nodig. En welke maaltijden: ontbijt, lunch, avondeten.'],
          ['Overig','Wat hier niet in past.']
        ]],
        ['p','Rechts schrijft het voorbeeld mee: zo ziet een opdrachtgever het.'],
        ['p','Wat je vraagt, kies je zelf. Kordis noemt nooit een prijs als suggestie. Ligt je prijs omgerekend per uur onder de wettelijke grens, dan staat er een neutrale regel bij. Opslaan kan wel.']
      ],
      zie:['voorwaarden-opslaan','voorwaarden-afspraak','uitvraag-voorwaarden-kiezen'] },

    { id:'voorwaarden-opslaan', cat:'voorwaarden', titel:'Opslaan, aanbieden en versies', kort:'Wat Opslaan en Aanbieden doen, en wat er gebeurt met wat al is afgesproken.',
      scherm:'voorwaarden',
      woorden:'opslaan aanbieden versie nieuwe versie wijzigen verwijderen archief afgesproken wat je met wie hebt afgesproken',
      blok:[
        ['tabel',[
          ['Opslaan','Maakt een nieuwe versie. Waar de set al is aangeboden of afgesproken, blijft de oude versie gelden. Opslaan kan pas als je iets wijzigde; er staat Je hebt wijzigingen of Geen wijzigingen.'],
          ['Aanbieden','Opent Opdrachtgevers, waar je kiest aan wie.']
        ]],
        ['p','Onder het formulier staat waar de set gebruikt wordt, bijvoorbeeld: aangeboden aan Podium Oost en meegegeven bij 2 antwoorden op een uitvraag.'],
        ['h','Wat je met wie hebt afgesproken'],
        ['p','Per bedrijf je afspraak en de stand, met <b>Bekijken</b> naar Opdrachtgevers. Een vaste afspraak kan afwijken van je voorwaarden. Pas je hier iets aan, dan blijft een getekende afspraak zoals hij is.'],
        ['let','Een set verwijderen kan alleen als hij nergens is aangeboden. Anders gaat hij naar het archief.']
      ],
      zie:['voorwaarden-set','opdrachtgevers-lijst'] },

    // ---------- Berichten ----------
    { id:'berichten-overzicht', cat:'berichten', titel:'Berichten', kort:'Je gesprekken, een nieuw bericht sturen en een gesprek stil zetten.',
      scherm:'berichten',
      woorden:'berichten chat gesprek inbox nieuw bericht sturen stil zetten ongelezen zoeken filter bedrijf klus project emoji wijzigen verwijderen',
      blok:[
        ['p','Bij Berichten staan al je gesprekken op een plek, het laatste bovenaan.'],
        ['tabel',[
          ['Chat van een project','De chat van een project waar je op staat.'],
          ['Bij een klus','Berichten tussen jou en het bedrijf over een klus.'],
          ['Bedrijf','Een gesprek met een bedrijf.']
        ]],
        ['p','Kies bovenaan Alles, Ongelezen, Projecten, Klussen of Bedrijven, of zoek op naam of project. Klik een gesprek; het opent rechts, op een telefoon in plaats van de lijst. Met de knop rechtsboven ga je naar de klus of het bedrijf.'],
        ['h','Een nieuw bericht'],
        ['stappen',[
          'Klik op <b>+ Nieuw bericht</b>.',
          'Kies een bedrijf uit je opdrachtgevers. Is er al een gesprek, dan opent dat.'
        ]],
        ['p','Een nieuw gesprek begin je alleen met een bedrijf in je netwerk. De chat van een project en de berichten bij een klus bestaan al. Een gesprek met een persoon bij een bedrijf begint het bedrijf.'],
        ['h','Stil zetten'],
        ['p','Bij <b>Meer</b> in een gesprek kies je <b>Stil zetten</b>: geen meldingen meer, en het telt niet mee in het getal in het menu. Met Weer meldingen krijgen zet je het terug.'],
        ['let','Een bericht kun je niet wijzigen of verwijderen. Niets uit Berichten komt in een dossier. Werkinstructies horen in de opdracht, niet in een bericht.']
      ],
      zie:['projectchat','afspraak-beeindigen','meldingen-bel'] },

    { id:'projectchat', cat:'berichten', titel:'De projectchat', kort:'Waarvoor de chat van een project is.',
      scherm:'berichten',
      woorden:'projectchat chat project groep parkeren poort praktisch werkinstructies',
      blok:[
        ['p','Sta je op een project, dan zit je in de chat van dat project. Je ziet wie wat schreef. De chat is voor praktische zaken rond het werk, zoals waar je parkeert en hoe laat de poort opengaat.'],
        ['let','Werkinstructies horen in de opdracht, niet in de chat. Niets uit de chat komt in een dossier.'],
        ['p','Meldingen van een projectchat komen gebundeld: hooguit een per uur per chat.'],
        ['vb','In de chat van Andre Rieu schrijft Jeroen Kok: parkeren bij de P3, laad en los aan de achterkant van hal 1.']
      ],
      zie:['berichten-overzicht','klus-openen'] },

    // ---------- Te ondertekenen ----------
    { id:'tekenen-lijst', cat:'tekenen', titel:'Te ondertekenen', kort:'De tabs en wat er op je handtekening wacht.',
      scherm:'tekenen',
      woorden:'te ondertekenen tekenen handtekening lijst wacht op mij wacht op een ander getekend opdrachtbevestiging vaste afspraak',
      blok:[
        ['tabel',[
          ['Wacht op mij','Documenten die op jouw handtekening wachten, met Lezen en tekenen.'],
          ['Wacht op een ander','Jij tekende, de ander nog niet.'],
          ['Getekend','Door allebei getekend, met Bekijken: het document met de bewijsbladen.']
        ]],
        ['p','Er staan twee soorten documenten: een opdrachtbevestiging bij een klus, en een vaste afspraak met een bedrijf. Per document staat wie het is en wanneer de ander tekende.'],
        ['let','Tekenen hoort bij je dossier. Je klus gaat ook door zonder handtekening.'],
        ['vb','Bij Sven wachten de opdrachtbevestiging van Andre Rieu, die Meers op 4 jan tekende, en de vaste afspraak Weekend en festivals van Licht &amp; Co.']
      ],
      zie:['document-tekenen','ik-teken-niet','dossier'] },

    { id:'document-tekenen', cat:'tekenen', titel:'Een document lezen en tekenen', kort:'Stap voor stap tekenen, en wat Kordis vastlegt.',
      scherm:'tekenen',
      woorden:'tekenen ondertekenen lezen handtekening vingerafdruk bewijsbladen document bewaren pdf gelezen vinkje',
      blok:[
        ['stappen',[
          'Klik op <b>Lezen en tekenen</b>, of op Tekenen in de klus.',
          'Je ziet wie er tekent en of ze al tekenden, en de tekst. Met <b>Het document openen</b> zie je het als pdf.',
          'Vink aan dat je het gelezen hebt en tekent namens je onderneming.',
          'Klik op <b>Ondertekenen</b>.'
        ]],
        ['p','Kordis legt vast: je naam, het moment van tekenen en een vingerafdruk van precies deze tekst. Daarna verandert het document niet meer.'],
        ['p','Hebben jullie allebei getekend, dan hoort het document bij je dossier. Rechtsboven staat dan <b>Document bewaren</b>: het document met de bewijsbladen, als pdf.'],
        ['h','Wat in een opdrachtbevestiging staat'],
        ['lijst',['De opdracht: rol, plek, dagen en shifts.','Prijs en betaling, uit je afspraak. Je stuurt zelf een factuur.','Uitvoering: je bepaalt zelf hoe je het werk uitvoert, binnen de tijden van het evenement en de veiligheidsregels van de plek. Je mag een ander voorstellen die aan de eisen van de rol voldoet.','Het nummer van het dossier.']]
      ],
      zie:['tekenen-lijst','ik-teken-niet','dossier'] },

    { id:'ik-teken-niet', cat:'tekenen', titel:'Ik teken niet', kort:'Een document niet tekenen, met je reden.',
      scherm:'tekenen',
      woorden:'ik teken niet weigeren niet tekenen reden oneens',
      blok:[
        ['stappen',[
          'Klik onder het document op <b>Ik teken niet</b>.',
          'Schrijf waarom je niet tekent.',
          'Klik op <b>Ik teken niet</b>.'
        ]],
        ['p','Het bedrijf krijgt een melding en ziet je reden. Je klus blijft staan.']
      ],
      zie:['document-tekenen','tekenen-lijst'] },

    // ---------- Meldingen ----------
    { id:'meldingen-bel', cat:'meldingen', titel:'De bel en je meldingen', kort:'Hoe de bel werkt, en wat er op de pagina Meldingen staat.',
      scherm:'meldingen',
      woorden:'bel meldingen notificaties ongelezen alles gelezen alle meldingen klok termijn paneel getal',
      blok:[
        ['p','Bovenaan staat de bel met het getal van wat ongelezen is. Klik erop voor een paneel met de laatste meldingen, met <b>Alles gelezen</b> en <b>Alle meldingen</b>.'],
        ['h','De pagina Meldingen'],
        ['lijst',[
          'Per dag een kaart, met de dag als kop.',
          'Per melding wat er gebeurde in een zin, bij welk project of welke persoon, en wanneer.',
          'Een termijn heeft een eigen teken: de klok.',
          'Tabs Alle meldingen en Ongelezen. Alles gelezen staat er alleen als er iets ongelezen is.',
          'Meldingsvoorkeuren gaat naar je instellingen.'
        ]],
        ['p','Klik op een melding om naar de plek te gaan waar het om gaat. Hij staat dan op gelezen.'],
        ['h','Welke meldingen je krijgt'],
        ['lijst',['Een nieuwe uitvraag, een ja die bijna vervalt, een antwoord op Ik kom erop terug.','Op een plek gezet, een vraag om te wisselen, een shift gewijzigd, bevestigd.','Een verzoek om te tekenen.','Een voorstel voor een vaste afspraak.','Een certificaat dat verloopt.','Nieuwe berichten. Een projectchat hooguit een keer per uur.']],
        ['let','Een melding noemt nooit een prijs of een uitkomst. Ook een vraag om te wisselen zegt alleen het project en de dag.']
      ],
      zie:['meldingsvoorkeuren','wat-op-je-wacht'] },

    { id:'meldingsvoorkeuren', cat:'meldingen', titel:'Meldingsvoorkeuren: wat je per mail krijgt', kort:'Per soort kiezen of er ook een mail komt.',
      scherm:'instellingen',
      woorden:'meldingsvoorkeuren mail e-mail instellingen schakelaar planning uitvraag klus dossier netwerk berichten account termijnen altijd per mail',
      blok:[
        ['p','In de app zie je alles. Bij Instellingen, Meldingen, kies je per soort of je het ook per mail krijgt. Een schakelaar slaat meteen op.'],
        ['tabel',[
          ['Planning','Op een plek gezet, een vraag om te wisselen, een shift gewijzigd, bevestigd.'],
          ['Uitvraag','Een nieuwe uitvraag, een ja die vervalt, een vraag die op jou wacht.'],
          ['Klus','Een nieuwe klus, geannuleerd, gegevens die een bedrijf vraagt.'],
          ['Dossier en documenten','Klaar om af te ronden, vastgelegd, getekend, ingetrokken.'],
          ['Netwerk en afspraken','Een kennismaking, een voorstel voor een vaste afspraak.'],
          ['Berichten','Een bericht aan jou. Een projectchat hooguit een keer per uur.'],
          ['Account','Een opdrachtgever accepteerde je uitnodiging, nieuwe voorwaarden van Kordis.']
        ]],
        ['h','Altijd per mail'],
        ['p','Deze twee kun je niet uitzetten: <b>Termijnen</b> (een certificaat of intake die verloopt, een termijn die nadert) en <b>Verzoeken om te tekenen</b>.']
      ],
      zie:['meldingen-bel','account-instellingen'] },

    // ---------- Instellingen ----------
    { id:'account-instellingen', cat:'instellingen', titel:'Je account', kort:'Naam, e-mailadres, wachtwoord en taal.',
      scherm:'instellingen',
      woorden:'account naam e-mailadres wachtwoord taal wijzigen bevestigen waar je werkt uitloggen',
      blok:[
        ['p','Je accountgegevens gelden in elke onderneming waarvoor je werkt.'],
        ['tabel',[
          ['Naam','Met Wijzigen pas je hem aan.'],
          ['E-mailadres','Een nieuw adres werkt pas als je het bevestigt. Er gaat een bevestiging naar het nieuwe adres.'],
          ['Wachtwoord','Met Wijzigen krijg je een mail om een nieuw wachtwoord te kiezen.'],
          ['Taal','Nederlands.']
        ]],
        ['p','Onder <b>Waar je werkt</b> staat je eigen onderneming. Uitloggen doe je via je naam rechtsboven.']
      ],
      zie:['onderneming-account','meldingsvoorkeuren'] },

    { id:'onderneming-account', cat:'instellingen', titel:'Je onderneming', kort:'Naam, KvK, btw, vertrekadres en telefoon, en wie wat ziet.',
      scherm:'instellingen',
      woorden:'onderneming bedrijfsgegevens naam kvk btw-nummer vertrekadres reisafstand telefoon wat anderen zien',
      blok:[
        ['p','Zo staat je onderneming in documenten en bij je opdrachtgevers.'],
        ['tabel',[
          ['Naam','De naam van je onderneming.'],
          ['KvK-nummer','Met Controleren controleert Kordis het opnieuw.'],
          ['Btw-nummer','Je btw-nummer.'],
          ['Vertrekadres','Een bedrijf ziet alleen de plaats. Kordis rekent er de reisafstand mee uit.'],
          ['Telefoon','Alleen voor een bedrijf waar je een klus hebt.']
        ]],
        ['p','Onder <b>Wat anderen zien</b> staat hoe je bij een opdrachtgever in zijn netwerk staat: je naam, je onderneming, je plaats en zzp\'er.'],
        ['vb','Sven staat als: Sven de Vries, De Vries Podiumtechniek, \'s-Hertogenbosch, zzp\'er.']
      ],
      zie:['ondernemersgegevens','wie-ziet-wat'] },

    { id:'agenda-koppelen', cat:'instellingen', titel:'Je agenda koppelen', kort:'Je shifts in je eigen agenda, en je eigen agenda\'s in Kordis.',
      scherm:'instellingen',
      woorden:'agenda koppelen google outlook icloud apple ics adres abonnement kopieer nieuw adres ontkoppelen nu bijwerken twee kanten bezet webcal',
      blok:[
        ['p','Bij Instellingen, Agenda koppelen, regel je twee dingen: je shifts uit Kordis in je eigen agenda, en je eigen agenda\'s in Kordis.'],
        ['h','Je shifts in je eigen agenda'],
        ['p','Kopieer het adres met <b>Kopieer</b> en voeg het toe in je agenda. Je shifts verschijnen en blijven vanzelf bij. Per shift: het project, de plaats en de tijden. Geen prijs.'],
        ['tabel',[
          ['Google','Instellingen, Agenda toevoegen, Via URL. Plak het adres.'],
          ['Apple','Bestand, Nieuw agenda-abonnement. Plak het adres.'],
          ['Outlook','Agenda toevoegen, Abonneren vanaf internet. Plak het adres.']
        ]],
        ['p','Met <b>Nieuw adres maken</b> krijg je een nieuw adres. Het oude werkt dan niet meer.'],
        ['h','Google of Outlook koppelen'],
        ['p','Dan werkt het twee kanten op: wat in je gekozen agenda\'s staat, maakt je bezet in Kordis, en een klus die je accepteert, zet Kordis zelf in je agenda. Kordis leest alleen wanneer je bezet bent, geen titels.'],
        ['stappen',[
          'Klik op <b>Google koppelen</b> of <b>Outlook koppelen</b> en geef Kordis toegang.',
          'Kies welke agenda\'s je bezet maken, zoals Privé en Werk. De andere tellen niet mee.',
          'Kies bij <b>Agenda voor je klussen</b> waar je klussen komen: een van je agenda\'s, of een nieuwe agenda Kordis. Verandert een shift, dan verandert hij mee.'
        ]],
        ['p','Bij Meer achter de koppeling: <b>Nu bijwerken</b>, of <b>Ontkoppelen</b>. Ontkoppel je, dan haalt Kordis eruit wat hij in je agenda zette.'],
        ['h','Agenda via een adres'],
        ['p','Voor iCloud of een andere agenda die niet te koppelen is. Klik op <b>+ Adres toevoegen</b>, geef een naam en plak het adres. Bij iCloud: deel de agenda openbaar en kopieer de link. Bij Google: het geheime adres. Bij Outlook: agenda publiceren. Kordis haalt hem elk half uur op.'],
        ['let','Een agenda via een adres werkt een kant op: wat erin staat, maakt je bezet. Je klussen zet je er zelf in met het adres van je shifts.'],
        ['vb','Sven koppelde Google: Privé en Werk tellen mee, Vakantie en Verjaardagen niet. Zijn iCloud Gezin komt binnen via een adres.']
      ],
      zie:['agenda-overzicht','startpunt-twee-weken','wie-ziet-wat'] },

    { id:'werken-schakelaars', cat:'instellingen', titel:'Werken: zelf mensen inhuren of crew leveren', kort:'Wat de twee schakelaars bij Werken doen.',
      scherm:'instellingen',
      woorden:'werken zelf mensen inhuren crew leveren schakelaar mensen meenemen opdrachtgever worden loonlijst uitbreiden',
      blok:[
        ['p','Bij Instellingen, Werken, staat hoe je met Kordis werkt. Nu werk je alleen voor jezelf.'],
        ['tabel',[
          ['Zelf mensen inhuren','Je neemt iemand mee op een klus en huurt hem zelf in. Je wordt zijn opdrachtgever, met een eigen dossier.'],
          ['Crew leveren','Een bedrijf vraagt je om mensen, jij kiest wie er komt. Je mensen zijn zzp\'ers of staan bij jou op de loonlijst.']
        ]],
        ['p','Zet je een van de twee aan, dan krijg je erbij: je mensen, je eigen dossiers en Inplannen voor je crew. Je betaalt dan de prijs van Kordis, net als een bedrijf. Daarom opent aanzetten eerst een venster met uitleg.'],
        ['p','Zet je ze weer uit, dan blijft wat vastligt leesbaar.']
      ],
      zie:['abonnement'] },

    { id:'abonnement', cat:'instellingen', titel:'Je abonnement', kort:'Wat je hebt, en wanneer je betaalt.',
      scherm:'instellingen',
      woorden:'abonnement kosten prijs gratis betalen planning per maand',
      blok:[
        ['p','Je hebt <b>Kordis voor zzp\'ers</b>: uitvragen, klussen, je agenda, je paspoort en je voorwaarden. Zolang je alleen voor jezelf werkt, betaal je niets.'],
        ['p','Zet je bij Werken Zelf mensen inhuren of Crew leveren aan, dan betaal je de prijs van Kordis, met Planning: € 49,50 per maand, zonder btw.']
      ],
      zie:['werken-schakelaars'] },

    // ---------- Gegevens en privacy ----------
    { id:'wie-ziet-wat', cat:'privacy', titel:'Wie ziet wat van je', kort:'Wat een bedrijf wel en niet van je ziet.',
      woorden:'privacy wie ziet wat zichtbaar bedrijf ziet agenda afspraken titel blokkade notitie andere bedrijven geheim',
      blok:[
        ['tabel',[
          ['Je beschikbaarheid','Een bedrijf ziet alleen of je beschikbaar bent, nooit waarom.'],
          ['Je eigen agenda','Kordis leest alleen wanneer je bezet bent. Een bedrijf ziet niet beschikbaar.'],
          ['Je blokkades en notities','Alleen voor jou.'],
          ['Waarmee een shift botst','Alleen jij ziet het. Het bedrijf ziet je antwoord, niet je agenda.'],
          ['Ik kom erop terug','Het bedrijf ziet dat je terugkomt, niet waarom of bij wie. Het andere bedrijf ziet niet van wie de andere vraag is.'],
          ['Andere mensen op een uitvraag','Je ziet niet wie dezelfde uitvraag nog meer kreeg, of hoeveel mensen er per shift nodig zijn.'],
          ['Je paspoort','Per bedrijf aan of uit. Uit: alleen wat een klus nodig heeft.'],
          ['Je terugblikken','Standaard niet. Aan: zonder naam van wie ze schreef.'],
          ['Je voorwaarden','Alleen wie je ze aanbiedt.'],
          ['Je vertrekadres','Alleen de plaats.'],
          ['Je telefoon','Alleen een bedrijf waar je een klus hebt.']
        ]]
      ],
      zie:['paspoort-delen','uitvraag-botsing','privacy-gegevens'] },

    { id:'privacy-gegevens', cat:'privacy', titel:'Je gegevens en meekijken door Kordis', kort:'Wat Kordis van je heeft, een kopie vragen en meekijken toestaan.',
      scherm:'instellingen',
      woorden:'gegevens privacy kopie downloaden wat kordis heeft privacyverklaring voorwaarden versie meekijken support toestemming',
      blok:[
        ['p','Bij Instellingen, Gegevens en privacy, staat wat Kordis van je heeft: je account, je paspoort, en je werk (je klussen, je voorwaarden, je afspraken en de dossiers die over jou gaan). Meer staat in de privacyverklaring.'],
        ['tabel',[
          ['Vraag een kopie','Een bestand met alles wat bij jou hoort. Je krijgt een mail zodra het klaar is.'],
          ['Voorwaarden','Welke versie van de voorwaarden van Kordis geldt, en wanneer je akkoord gaf.'],
          ['Meekijken door Kordis','Met Toestaan mag Kordis 7 dagen meekijken. Je kunt het altijd intrekken.']
        ]]
      ],
      zie:['account-verwijderen','wie-ziet-wat'] },

    { id:'account-verwijderen', cat:'privacy', titel:'Je account verwijderen', kort:'Wat er gebeurt als je je account verwijdert.',
      scherm:'instellingen',
      woorden:'account verwijderen opzeggen stoppen weg gegevens wissen',
      blok:[
        ['p','Je account en je paspoort gaan weg. Kordis vraagt eerst een bevestiging.'],
        ['lijst',[
          'Lopende klussen zeg je eerst af.',
          'Dossiers die over jou zijn vastgelegd, blijven bij het bedrijf bewaard zolang de wet dat vraagt.'
        ]],
        ['vb','Sven heeft nog Andre Rieu en Lichtfestival lopen. Die zegt hij eerst af.']
      ],
      zie:['privacy-gegevens','klus-afmelden'] }
  ]
};
