# KORDIS — MARKTPOTENTIE, JAARCIJFERS & BRONNEN

**Versie 2.0 · 13 augustus 2026**
**Vervangt: INHUURDOSSIER-POTENTIE-V1 en DBA-BRONNENLIJST (beide 12 aug 2026), die hierin zijn opgegaan.**
**Basis:** CBS StatLine (Q3 2026, via OData opgevraagd), ledentellingen brancheorganisaties (geteld aug 2026), SaaS-benchmarks (ChartMogul, Freemius/MicroConf, SaaS Capital, Baremetrics), doorgerekend 36-maandsmodel.
**Prijsuitgangspunt (gewijzigd t.o.v. v1):** kern €39,50/mnd ex btw (jaarplan €395), modules €25/mnd, plafond €99/mnd, crew-providers €25/mnd, zzp'ers gratis.

---

## Wat er veranderde ten opzichte van versie 1

Versie 1 rekende met één product van €50/mnd. Kordis heeft nu een kern van €39,50 met modules van €25 erbovenop en een plafond van €99. Dat heeft twee tegengestelde effecten:

- **De instap is 21% lager.** Blended ARPA in de kern-only-fase daalt van €46,67 naar **€36,87** (60% maandplan €39,50 / 40% jaarplan €395 = €32,92/mnd).
- **Het plafond per klant is ruim twee keer hoger.** Een klant die alles afneemt is €99/mnd waard in plaats van €50 — bijna €1.200 per jaar.

Netto: de eerste twee jaar liggen de cijfers ±20% lager dan in v1, en vanaf het moment dat de eerste module verkoopt loopt het verschil terug naar vrijwel nul. De structuur ruilt omzet vandaag in voor een hoger plafond morgen. Of die ruil goed uitpakt hangt volledig af van één getal dat we nog niet kennen: de **attach rate** — welk deel van de klanten een tweede module neemt. Alles hieronder met modules erin is daarom expliciet gemarkeerd als aanname.

---

## 1. Hoe groot is de markt echt?

### De harde cijfers (CBS, Q3 2026)

De sector is extreem eenpitter-zwaar — en eenpitters zijn geen kopers, dat zijn juist de zzp'ers zelf. Alleen bedrijven met 2+ werkzame personen tellen als potentiële klant:

| SBI | Sector | Totaal | Waarvan 2+ personen |
|---|---|---|---|
| 9002 | Diensten uitvoerende kunst (podiumtechniek, licht/geluid) | 19.825 | **1.820** |
| 5911/5912 | Film/tv-productie + facilitair | 23.120 | **1.610** |
| 8230 | Organisatie congressen/beurzen | 1.700 | **340** |
| 9004 | Theaters & evenementenhallen | 350 | **205** |
| 90012 | Producenten podiumkunst | 2.100 | **195** |
| 77299/77399 | Verhuur (event-relevant deel, ±30%) | 4.800 | **±400** |

### Vertaald naar jouw markt

Met een blended kernprijs van ±€442 per klant per jaar, en ±€1.100 als een klant alle modules afneemt:

| Laag | Omvang | Waarde kern-only | Waarde bij volledige module-adoptie |
|---|---|---|---|
| **TAM** — NL AV/event/podiumtechniek-bedrijven met personeel | ±3.000–4.500 bedrijven | €1,3–2,0 mln ARR | €3,3–5,0 mln ARR |
| **SAM** — daarvan regelmatige zzp-inhuurders (66% NL-gemiddeld; deze projectsector hoger: 75–90%, waarvan ⅔ regelmatig) | **±2.000–3.000 bedrijven** | €0,9–1,3 mln ARR | €2,2–3,3 mln ARR |
| **Beachhead** — georganiseerde kern die het AV-akkoord al kent (AFN ~24, NCP 81, NAPA ~85, VVEM ~185, VNPF 119, CLC-VECTA ~150; overlap-gecorrigeerd) | **±500–600 organisaties** | €220–265k ARR | €550–660k ARR |

**Eerlijke conclusie over de omvang:** dit blijft een echte maar kleine niche. Het realistische plafond in NL ligt tussen €1 en €2,5 mln ARR — een uitstekende micro-SaaS, geen schaalbedrijf. De modulestructuur verhoogt dat plafond aanzienlijk, maar alleen als klanten daadwerkelijk stapelen; met een attach rate van 30% zit je op ongeveer €1,1–1,6 mln SAM-waarde in plaats van €2,2–3,3 mln. Wil je meer, dan zit de rek in aanpalende sectoren (zelfde motor, andere checklists) en in de tweede doelgroep die de Evenement-module ontsluit (organisatoren in plaats van inhuurders).

### Waarom de timing klopt (vraagzijde)

- 66% van NL-bedrijven huurt zzp'ers in; 23,6% van de inhuurders wijzigde gedrag expliciet vanwege de DBA-handhaving (CBS 2025).
- Eén misboeking kost ±€10.500 per zzp'er per jaar aan naheffing (tot 5 jaar terug) — je kernabonnement van €474/jr is 4,5% van dat risico bij één persoon, en 0,9% bij vijf.
- Prijsankers van concurrenten (niet-verticaal): DBAtool €80–200 per gebruiker/mnd, Beheersingsmodel.nl €600–1.800/jr, Voca €2,50 per gewerkt uur. Bij €39,50 ben je nóg duidelijker de goedkoopste én de enige met sectorchecklists — de prijsverlaging versterkt het instapverhaal.

---

## 2. De benchmarks (wat er meestal echt gebeurt)

Voordat de scenario's komen, de eerlijke basisrates uit de data:

- **~70% van micro-SaaS blijft structureel onder €1.000 MRR** (Freemius/MicroConf 2025). Dat is de belangrijkste zin van dit document.
- Mediaan tijd tot €1k MRR voor wie het haalt: **±8 maanden** (spreiding 5–12). Bij €36,87 blended heb je daarvoor 27 klanten nodig in plaats van 21 — een reëel maar klein nadeel van de lagere instap.
- Trial→betaald: mediaan 8%; met creditcard vooraf 25–35%; via warme branche-leads hoger.
- Churn bij dit prijspunt: 3–5%/mnd op maandplannen; **jaarplannen halveren dit ruimschoots** (±92% retentie vs ±68%) — daarom is het jaarplan van €395 geen detail maar kernstrategie.
- **Module-attach is de tweede hefboom.** Benchmark voor verticale SaaS met add-ons: 20–40% van de klanten neemt binnen een jaar een tweede module, hoger naarmate de module dichter bij de dagelijkse workflow zit. Wij rekenen met 30% als middenscenario. Dit getal is een aanname en geen meting — het eerste harde cijfer krijg je pas na de planningsmodule.
- Verticale niche-penetratie: jaar 1: 0,5–2%, jaar 3: 3–8%, jaar 5: 5–15%; >20% alleen met sterk branche-endorsement.
- Kanaal: bij ±€475 ACV mag klantacquisitie max ±€250–400 kosten → betaalde advertenties vallen af; brancheorganisaties, referrals en content zijn de enige rendabele kanalen. Jouw netwerk is dus niet een voordeel — het is de hele strategie.

---

## 3. Verwachte jaarcijfers — drie scenario's (36 maanden)

Model: blended ARPA kern €36,87 (60% maandplan / 40% jaarplan), maandelijkse instroom en churn per scenario. Klantaantallen ongewijzigd t.o.v. v1; de lagere instapprijs kan de conversie licht verbeteren maar dat is niet ingerekend.

**Module-omzet is apart weergegeven**, met de aanname: modules komen beschikbaar zodra het go-signaal is bereikt (±50 klanten of €5k MRR), 30% van de dan bestaande klanten neemt er gemiddeld één, blended €23,33/mnd per module.

### Conservatief — "mediaan micro-SaaS die het wél haalt"
±2,5 nieuwe klanten/mnd in jaar 1, churn 3%/mnd

| Jaar | Klanten (eind) | MRR (eind) | Kern | Modules | **Jaaromzet** |
|---|---|---|---|---|---|
| 1 | 26 | €960 | €6.300 | — | **€6.300** |
| 2 | 59 | €2.175 | €19.750 | — | **€19.750** |
| 3 | 92 | €3.390 | €33.950 | ±€1.600 | **€35.550** |

3,7% SAM-penetratie na 3 jaar. Modules komen hier nauwelijks van de grond omdat het go-signaal pas laat in jaar 3 wordt gehaald. Dit is een bijverdienste, geen inkomen.

### Basis — "goede uitvoering + warm netwerk"
±5/mnd in jaar 1 oplopend naar 14/mnd, churn 2,2%/mnd (veel jaarplannen)

| Jaar | Klanten (eind) | MRR (eind) | Kern | Modules | **Jaaromzet** |
|---|---|---|---|---|---|
| 1 | 53 | €1.955 | €13.400 | — | **€13.400** |
| 2 | 147 | €5.420 | €46.600 | — | **€46.600** |
| 3 | 262 | €9.660 | €94.000 | ±€17.200 | **€111.200** |

10,5% SAM-penetratie. Vergelijking met v1: €111k tegenover €119k in jaar 3 — de lagere instap wordt bijna volledig goedgemaakt door de eerste module. Vanaf medio jaar 2 is dit een volwaardig solo-inkomen.

### Top — "brancheorganisatie-endorsement" (bijv. ledenvoordeel-deal AFN/VVEM/VNPF)
±10/mnd in jaar 1 oplopend naar 30/mnd, churn 1,5%/mnd

| Jaar | Klanten (eind) | MRR (eind) | Kern | Modules | **Jaaromzet** |
|---|---|---|---|---|---|
| 1 | 111 | €4.093 | €26.850 | — | **€26.850** |
| 2 | 336 | €12.388 | €104.250 | ±€8.500 | **€112.750** |
| 3 | 612 | €22.564 | €216.450 | ±€39.800 | **€256.250** |

24,5% SAM-penetratie — kan alleen als één of meer brancheorganisaties de tool actief aanraden. Dit is het scenario waarin "de app aanslaat".

### Kosten & resultaat (indicatief, jaar 3)

Vaste lasten blijven verwaarloosbaar: hosting/tooling ±€250/mnd, juridische toetsing getrapt (zie masterplan §11 — eerste jaren enkele honderden euro's, volledige review pas bij ±50 klanten), branche-events/marketing ±€4.000/jr, Stripe ±2%. Brutomarge 85–92%.

| Scenario | Omzet jr 3 | Kosten jr 3 | **Resultaat vóór eigen salaris/belasting** |
|---|---|---|---|
| Conservatief | €35.550 | ±€8.000 | **±€27.500** |
| Basis | €111.200 | ±€11.000 | **±€100.000** |
| Top | €256.250 | ±€15.000 | **±€241.000** |

### En het vierde scenario

Eerlijkheidshalve: de basisrate zegt dat ~70% van dit soort producten onder €1k MRR blijft steken. De redenen zijn vrijwel altijd distributie (niemand vindt het) of een verkeerd gekozen pijn. Je hebt op beide een streep voor (netwerk in de sector, wettelijke deadline per 1-1-2027), maar het risico verdwijnt niet. Daarom blijven de validatiegesprekken en 3–5 committeringen vóór de bouw de poort.

---

## 4. Wat bepaalt welk scenario het wordt

1. **De brancheorganisatie-deal** — het verschil tussen basis en top is één handtekening. Eerste gesprek: NCP/NAPA/AFN (zij zóchten een manier om hun akkoord uitvoerbaar te maken); daarnaast VNPF (119 podia/festivals) en VVEM.
2. **Jaarplannen pushen** — churn is de sluipmoordenaar van elk scenario; elke klant op €395/jr is er één die minimaal 12 maanden blijft. Doel: >60% op jaarplan.
3. **De attach rate** — dit is nieuw ten opzichte van v1 en op termijn de grootste hefboom. Elke 10 procentpunt attach is in het basisscenario ±€5.700 per jaar. Meet dit vanaf dag één van de planningsmodule; het bepaalt of de modulestructuur de juiste keuze was.
4. **De deadline berijden** — 1-1-2027 (volledige handhaving + rechtsvermoeden €38) is je marketingkalender. De maanden sep 2026–feb 2027 zijn je window.
5. **Creditcard/incasso vooraf in de trial** — verdrievoudigt de conversie t.o.v. een vrijblijvende trial.

## 5. Upside die niet in de cijfers zit

- **De Evenement-module opent een tweede doelgroep**: organisatoren die geen zzp'ers inhuren maar wel een evenement plannen. Die zitten niet in de SAM hierboven.
- **Crew-providers** (€25/mnd) zijn een aparte klantcategorie vanaf de planningsmodule, ook niet ingerekend.
- **Aanpalende sectoren** met dezelfde motor en andere checklists — zorg krimpt op zzp-inhuur (−13% in 2025) maar heeft duizenden instellingen met precies dit probleem; bouw en onderwijs idem. Elke sector verdubbelt grofweg de TAM.
- **Exit-waarde**: kleine winstgevende verticale SaaS verkoopt doorgaans voor 3–5× ARR; het basisscenario is na 3 jaar dus ook ±€330–560k aan verkoopbare waarde.

## 6. Conclusie

Er is aantoonbare potentie, met een eerlijk plafond. De niche telt ±2.000–3.000 kopende bedrijven, de betaalbereidheid is geankerd door duurdere generieke concurrenten en een naheffingsrisico van ±€10.500 per zzp'er per jaar, en de wettelijke deadline van 1-1-2027 creëert een koopmoment dat je maar één keer krijgt. Realistisch verwachtingsmanagement: **jaar 1 €6–27k, jaar 2 €20–113k, jaar 3 €36–256k omzet**, met het basisscenario (±€111k in jaar 3, ±€100k resultaat) als redelijke uitkomst bij goede uitvoering via je netwerk.

De prijsverlaging naar €39,50 kost je op korte termijn ongeveer een vijfde van de omzet en levert op middellange termijn een tweemaal hoger plafond per klant op. Dat is een verdedigbare ruil, maar het is een weddenschap op de attach rate — en dat getal moet je meten zodra je het kunt meten, niet aannemen.

---

# BRONNEN

*Links gecontroleerd 12 augustus 2026. Deze sectie verving de losse DBA-BRONNENLIJST.*

## 7. Het AV-sectorakkoord

| Bron | Link | Wat het is | Toegang |
|---|---|---|---|
| ZiPconomy: AV-sector bereikt overeenstemming met fiscus | zipconomy.nl/2026/05/audiovisuele-sector-bereikt-overeenstemming-met-fiscus-over-zzp-inhuur/ | Hoofdartikel over het akkoord (mei 2026). Partijen: NCP, NAPA, AFN + Belastingdienst. Beschrijft het pakket: per rol voorwaarden, bewijslast-formulieren, uitvraagformulier extern ondernemerschap | Openbaar |
| NCP (Nederlandse Content Producenten) | avproducenten.nl · nederlandsecontentproducenten.nl | Mede-opsteller. Contact: info@avproducenten.nl | Site openbaar, pakket niet |
| NAPA (Producentenalliantie) | producentenalliantie.nl/arbeidsmarkt.html | Mede-opsteller; arbeidsmarkt-pagina | Site openbaar, pakket niet |
| AFN (AV Federatie) | avfederatie.nl | Mede-opsteller; heeft o.a. Overeenkomst van Opdracht + orderformulier | Leden-only |
| zzpnieuws: "Belastingdienst weigert goedkeuring op werkafspraken" | zzpnieuws.nl/beheersmaatregelen-schijnzelfstandigheid-geen-goedkeuring/ | Cruciale nuance (aug 2026): de fiscus geeft géén formele goedkeuring op beheersmaatregelen, alleen "reflectie". Vooroverleg per branche kan wel | Openbaar |

**De per-functie vragenlijsten van het AV-akkoord zijn niet openbaar.** Ze gaan via de brancheorganisaties naar leden. Besluit (masterplan §11): we halen ze binnen via het partnership-gesprek, en we wachten er niet op — de checklist rust op openbare, juridisch sterkere bronnen.

## 8. De inhoudelijke basis van de checklist

| Bron | Link | Wat het is |
|---|---|---|
| **Belastingdienst — Toelichting Beoordeling arbeidsrelaties** | belastingdienst.nl → brochures_en_publicaties/toelichting-beoordeling-arbeidsrelaties · PDF: download.belastingdienst.nl/belastingdienst/docs/afwegingskader_dienstbetrekking_lh6301z2pl.pdf | **Hét afwegingskader**: de 9 Deliveroo-gezichtspunten zoals de fiscus zelf toetst. Laatst gewijzigd 16-4-2026. De ruggengraat van de checklist |
| **Webmodule beoordeling arbeidsrelatie** | beoordelingarbeidsrelatie.nl · uitleg: ondernemersplein.overheid.nl/personeel/inhuren/webmodule-beoordeling-arbeidsrelatie/ | De vragenset van de overheid zelf — referentie voor vraagformulering. Uitkomst is indicatie, geen juridische status |
| **OndernemersCheck** | belastingdienst.nl → hulpmiddel-checken-of-ik-ondernemer-ben-voor-de-inkomstenbelasting | Basis voor de ondernemers-intake per zzp'er |
| **fairPACCT Ketentafel Film/AV** | fairpacct.nl/ketentafel-film-av/ | Opdracht Kompas met **26 uitgewerkte rollen**, begrippenkader, matrix zzp-starttarieven, tarieventabellen t/m 2026, timesheets. Openbaar (laatste versies dec 2025). Basis voor de functieprofielen |
| **Handhavingsplan arbeidsrelaties 2026** | belastingdienst.nl → brochures_en_publicaties/handhavingsplan-arbeidsrelaties | Hoe de fiscus handhaaft in 2026 |
| **Handleiding bedrijfsbezoeken & boekenonderzoeken v6.0 (1-1-2026)** | vnpf.nl/content/uploads/2026/03/Bijlage-3-20260101-Arbeidsrelaties-Handleiding-bedrijfsbezoeken-en-boekenonderzoeken-v60.pdf | Intern Belastingdienst-document, openbaar gemaakt: wat inspecteurs feitelijk vragen bij een controle. **De ontwerpspec voor de dossier-export** |
| **Het Juiste Contract** | hetjuistecontract.nl | Keuzehulp contractvormen; basis onder de opdrachtbevestiging-templates |

## 9. Wetgeving & jurisprudentie

| Bron | Link | Kern |
|---|---|---|
| Deliveroo-arrest (HR 24-3-2023) | uitspraken.rechtspraak.nl → ECLI:NL:HR:2023:443 | De 9 gezichtspunten; basis van alle toetsing |
| Wet rechtsvermoeden (36.783) | eerstekamer.nl/wetsvoorstel/36783_wet_invoering | Aangenomen (EK 16-6-2026). **Grens: €38/uur** (peildatum 1-1-2026, geïndexeerd). Inwerkingtreding rond 1-1-2027 |
| VBAR-status | grantthornton.nl → zzp-wetgeving-in-beweging | Verduidelijkingsdeel VBAR ingetrokken (mrt 2026); kabinet werkt aan "Zelfstandigenwet". Checklists gaan dus wijzigen — versiebeheer is kernfeature |
| Zachte landing / boetes | rijksoverheid.nl → kamerbrief 2-10-2025 · zzp-nederland.nl → boetes 2026 uitgesteld | Geen verzuimboetes in 2026, wél naheffingen (terugwerkend tot 1-1-2025) en vergrijpboetes bij opzet; volledige handhaving per 2027 |
| Waadi (terbeschikkingstelling) | wetten.overheid.nl → Wet allocatie arbeidskrachten door intermediairs · registratiecheck via KVK | Bepaalt wanneer keten-inhuur uitlenen wordt in plaats van onderaanneming — de poort in §4.5 van het masterplan |

## 10. Buitenland — per land (voor de landenregels-engine)

Deze portalen zijn de primaire bron per regel. **Elke regel in de engine krijgt een link naar de officiële bron, een versienummer en een datum van laatste controle** — dat is geen administratie maar de kern van de abonnementswaarde. Verifieer elke URL bij het invoeren; overheidsportalen verhuizen regelmatig.

| Land | Onderwerp | Waar |
|---|---|---|
| **EU-breed** | A1-verklaring voor zelfstandigen | SVB (svb.nl) — aanvraag en uitleg; EU-verordening 883/2004 |
| **België** | Limosa-melding | limosa.be (RSZ/NSSO) — let op de bouw-kwalificatievraag; alleen dán vereist |
| **Duitsland** | Meldepflicht / Zoll | zoll.de — geldt voor gedetacheerde werknemers, niet voor echte zelfstandigen |
| **Frankrijk** | SIPSI-detacheringsmelding | sipsi.travail.gouv.fr — zelfstandigen buiten scope; wel A1 + bewijs zelfstandigheid |
| **Oostenrijk** | ZKO-melding | Bundesministerium für Finanzen (bmf.gv.at) — solo-zelfstandigen buiten scope |
| **Zwitserland** | Meldeverfahren, 8 dagen vooraf | easygov.swiss — max 90 dagen per kalenderjaar |
| **Verenigd Koninkrijk** | Creative Worker-route, A1 via TCA-protocol | gov.uk |
| **Gereedschap over de grens** | ATA-carnet | KVK (kvk.nl) / ICC |

## 11. Concurrenten & prijsankers

| Partij | Link | Wat |
|---|---|---|
| Beheersingsmodel.nl | beheersingsmodel.nl | AI-toetsing op de 9 gezichtspunten, €600–1.800+/jr. Directste prijsanker |
| DBAtool | dbatool.nl | €80–200 per gebruiker/mnd |
| Voca | vocazzp.nl | AI-compliancetool + beheersingsmodel via coöperatie, €2,50 per gewerkt uur |
| Rentman / CrewPlanner | rentman.io · crewplanner.com | Planningsconcurrenten, geen compliance |
| Voyage Control / Festivalpoort | voyagecontrol.com · festivalpoort.nl | Terreinlogistiek (enterprise resp. dienstverlening) — referentie voor de Evenement-module |

## 12. Andere sectormodellen (expansie-referentie)

| Sector | Bron | Status |
|---|---|---|
| Zorg | brancheorganisatieszorg.nl → Beheersingsmodel Zorg / Fiscaal Kader ZZP (BoZ+) | Gesprekken met fiscus opgeschort (jan 2025); ledenmateriaal per branche |
| Onderwijs | flexonderwijs.nl/blog/verantwoordingsmodel/ | Commercieel verantwoordingsmodel + modelovereenkomst |
| Kinderopvang | kidsvoorkinderen.nl → schijnzelfstandigheid-in-de-kinderopvang | Geen sectormodel; alleen uitleg |
| Vervolg-ontwikkelingen | zipconomy.nl/2026/07 → advies toetsingscommissie/sectoraal zzp-verbod | AWVN/Sira-advies (juli 2026): mogelijk toetsingscommissie + terugkeer modelovereenkomsten |

## 13. Events & cultuur — branchemateriaal

| Bron | Link | Wat |
|---|---|---|
| VNPF zzp-dossier | vnpf.nl/onderwerpen/zzp/ · vnpf.nl/nieuws/overzicht-belangrijke-documenten-rond-schijnzelfstandigheid/ | Openbaar; incl. praktijkvoorbeelden per sector (feb/mrt 2026) |
| Gids schijnzelfstandigheid (Creatieve Coalitie) | vnpf.nl/content/uploads/2025/05/Gids-schijnzelfstandigheid-zzp.pdf | Gids voor culturele/creatieve zzp'ers (mei 2025) |
| Kunstenbond | kunstenbond.nl/schijnzelfstandig-of-echt-zzper/ | Uitleg; advies deels leden-only |
| VVEM / CLC-VECTA | vvem.nl · clcvecta.nl | Geen openbare DBA-publicaties; kennisbank leden-only — partner-kandidaten |

## 14. Marktcijfers & benchmarks

- CBS StatLine 81589NED (bedrijven naar SBI × grootte, Q3 2026, via OData) · VVEM-berekening werkzame personen (2020)
- Ledentellingen aug 2026: avfederatie.nl · avproducenten.nl/onzeleden · producentenalliantie.nl · vvem.nl/leden · vnpf.nl/leden
- CBS "Ruim 4 op de 10 bedrijven verwachten minder zzp'ers" (mrt 2025) · KVK zzp-monitor (jun 2026)
- ChartMogul SaaS Conversion Report & "Against the Odds" · Freemius State of Micro-SaaS 2025 / MicroConf State of Indie SaaS · Baremetrics annual vs monthly · SaaS Capital retention · Tidemark Vertical SaaS truisms · Activant vertical software research · Userpilot CAC benchmarks
- Cumela naheffing-rekenvoorbeeld · dbatool.nl · beheersingsmodel.nl · vocazzp.nl (prijzen aug 2026)

---

## 15. Hoe je op de hoogte blijft — de onderhoudsroutine

Dit is geen bijlage maar een productproces: wetgeving en landenregels veranderen, en dat is precies waarvoor de klant blijft betalen.

**Elk kwartaal langs (±2 uur):**
- Belastingdienst — afwegingskader en handhavingsplan: is de versiedatum gewijzigd?
- De zes landenportalen uit §10: drempels, termijnen, formulieren
- fairPACCT: nieuwe of gewijzigde tarieventabellen en rollen
- ZiPconomy en VNPF: sectorontwikkelingen

**Doorlopend meelezen (gratis, e-mail):**
- ZiPconomy (zzp/arbeidsmarkt, de meest complete NL-bron voor dit onderwerp)
- Nieuwsbrieven van VNPF, VVEM en de brancheorganisatie waarmee je het partnership sluit
- Rijksoverheid-kamerbrieven over arbeidsmarkt/zzp
- Rechtspraak.nl attendering op arbeidsrelatie-uitspraken

**Jaarlijks:**
- Indexatie van de rechtsvermoeden-grens (nu €38) controleren en in de configuratie bijwerken
- De juridische toetsing uit masterplan §11, stap 3 of 4 afhankelijk van je klantaantal

**In het product zelf:**
- Elke landenregel en elke checklistversie draagt bron, versienummer en datum van laatste controle
- Meldknop "klopt dit niet meer?" in de UI — je klanten zijn je beste monitoringnetwerk, zij lopen als eerste tegen een gewijzigd formulier aan

**Wat je in de gaten houdt omdat het je product kan veranderen:** de Zelfstandigenwet die de ingetrokken VBAR moet vervangen, het advies over een toetsingscommissie en mogelijke terugkeer van modelovereenkomsten (AWVN/Sira, juli 2026), en of het AV-akkoord een opvolger of uitbreiding krijgt. Elk van deze drie kan een checklistversie forceren — en elke gedwongen versie is een bevestiging van waarom een abonnement logischer is dan een eenmalige tool.
