# J9 Terugblik

In P.2 heette deze pagina Beoordelingen. In de app heet hij Terugblik, omdat de beoordeling in het dossier het oordeel over de arbeidsrelatie is (ARCHITECTUUR 3.90). Waar dit document beoordeling zegt, is het zichtbare woord terugblik.

| | |
|---|---|
| Route | `/terugblik` (de lijst), een klus op `/terugblik/:id`, met het id van de klus |
| Voor wie | het bedrijf (eigenaar, planner, de projectleider van het project) en de zzp'er van een afgeronde klus |
| Fase | MP, Planning in de kern. Nieuw |
| Flows | PL-8 |

## 1. Functie

Na een klus zeggen beide kanten hoe de samenwerking ging, op een paar vaste onderdelen. Het bedrijf over het werk van de zzp'er, de zzp'er over het bedrijf als opdrachtgever. Wat de ander schreef, lees je pas als jullie allebei invulden, of veertien dagen na de laatste dag van de klus. Tot die dag kun je invullen.

Een beoordeling gaat over het werk. Hij heeft niets met het dossier te maken.

## 2. Hoe je hier komt en waar je heen gaat

Beoordelingen heeft geen eigen plek in het hoofdmenu. Je komt er langs vier wegen:

- **De melding** Hoe ging het?, de dag na de laatste dag van de klus (G3). Hij opent `/terugblik/:id`.
- **De persoon in het netwerk** (E12), voor het bedrijf: daar staan de beoordelingen met die persoon, met een link hierheen.
- **Het paspoort** (F1), voor de zzp'er: daar staat wat hij kreeg, en daar kiest hij of het op zijn paspoort staat.
- **De opdrachtgever** (F9), voor de zzp'er: daar staat wat hij over dat bedrijf schreef, en wat het bedrijf over hem schreef zodra het te lezen is.

Vanaf elk van die vier gaat een link naar de lijst op `/terugblik`.

## 3. Wat erop staat

**De lijst**, met drie tabs:

| Tab | Wat erin staat |
|---|---|
| In te vullen | afgeronde klussen waarvoor jij of je bedrijf nog niets gaf, met de dag tot wanneer het kan |
| Gegeven | wat je gaf, en of de ander het al kan lezen |
| Gekregen | wat de ander over jou of je bedrijf schreef, zodra het te lezen is |

Per regel het project, de ander (naam uit de kaart) en de dagen van de klus. Op datum, het nieuwste bovenaan.

**Een klus:**

1. **De klus.** Het project, de ander, de rol en de dagen. Niets uit het dossier.
2. **De vaste onderdelen.** Per onderdeel een keuze in woorden: Goed, Kon beter, Niet goed, of Weet ik niet. Elk onderdeel vraagt een keuze.

| Het bedrijf over de zzp'er | De zzp'er over het bedrijf |
|---|---|
| Het resultaat: was het werk zoals afgesproken | De opdracht: was vooraf duidelijk wat er moest gebeuren |
| De tijden: was hij er op de afgesproken dagen en tijden | De afspraken: kwam het bedrijf ze na, ook de dagen en de tijden |
| Het contact: was hij bereikbaar en duidelijk | Het contact: was het bedrijf bereikbaar en duidelijk |
| De voorbereiding: kwam hij met wat hij volgens de afspraak zelf meebracht | De plek: waren de toegang en de voorzieningen op de locatie in orde |

3. **Een toelichting**, vrij en niet verplicht, tot 1000 tekens. Onder het veld: schrijf over het werk, niet over de persoon.
4. **Versturen.**
5. **Na het versturen:** wat jij gaf, en of de ander het kan lezen. Is het te lezen, dan ook wat de ander gaf.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Versturen | de primaire actie, na een bevestiging. Daarna is hij niet meer te wijzigen. Gaf de ander al, dan is het nu voor beiden te lezen en krijgt de ander een melding |
| Niets invullen | mag. Veertien dagen na de laatste dag sluit het, en is wat de ander gaf te lezen |
| Op het paspoort zetten | alleen de zzp'er, in F1. Alles of niets |

## 5. Standen

- **Nog niets gegeven, de termijn loopt.** De dag tot wanneer het kan.
- **Jij gaf, de ander nog niet.** Je ziet wat je gaf en tot wanneer de ander heeft. Wat hij gaf, lees je nog niet.
- **Beiden gaven.** Beide te lezen.
- **De termijn is voorbij.** Wat er is, is te lezen. Wie niets gaf, kan niet meer.
- **Geen vraag** bij een klus die geannuleerd of afgewezen is, en bij een klus waarvan hij geen enkele shift deed, bijvoorbeeld na een ziekmelding voor alles. Na een ziekmelding voor een deel telt de laatste shift die hij deed.
- **Een klus zonder shifts.** De vraag komt na de laatste dag van de klus.
- **Een zzp'er die iemand meenam** (F4). Tussen hem en die persoon geldt hetzelfde; hij is dan de opdrachtgever.
- **Een zzp'er met een klus van een crew-leverancier** (J12). Hij en de leverancier beoordelen elkaar, zoals bij elke klus; de leverancier is de opdrachtgever. Het bedrijf van het project beoordeelt hem niet: het heeft geen klus met hem.
- **Medewerkers en crewleden in dienst** krijgen geen vraag: ze hebben geen klus.
- **De relatie is beeindigd.** Wat er is, blijft leesbaar voor beiden.
- **Projectleider.** Alleen de klussen op zijn eigen projecten.
- **Na opzeggen.** Geen verschil: het gaat over werk dat er al was.
- **Laden, mislukt** volgens de leeswijzer. Bij mislukt blijft wat je koos staan.

## 6. Gegevens

Nieuw in stap P.4, de namen zijn een voorstel: `reviews` (de klus, de kant `hiring_org` of `worker`, wie invulde, de toelichting, `submitted_at`) met `review_answers` (een onderdeel en een keuze, beide uit een vaste lijst), en `profiles.show_reviews` voor de keuze van de zzp'er, standaard uit (F1 hoofdstuk 10). Een ander bedrijf leest beoordelingen alleen via `reviews_for_profile` (F1), die het delen en de keuze nakijkt en geen naam van een bedrijf, geen project en geen datum teruggeeft.

Versturen gaat via een edge function, `submit-review`, die controleert dat de klus is afgerond en dat zijn kant nog niets gaf, en die de melding maakt. Of de ander een beoordeling kan lezen, rekent de beveiliging per rij uit: beide kanten verstuurden, of de termijn is voorbij. Er is dus geen stand die vanzelf om moet gaan. De vraag Hoe ging het? komt met de dagelijkse taak die er al is (`send-reminders`).

## 7. Wie wat mag

| Wie | Invullen | Lezen |
|---|---|---|
| Eigenaar, planner | voor elke klus van het bedrijf | wat het bedrijf gaf en kreeg |
| Projectleider | klussen op zijn eigen projecten | hetzelfde, op zijn eigen projecten |
| Zzp'er | zijn eigen klussen | wat hij gaf en kreeg |
| Een ander bedrijf | nooit | wat de zzp'er kreeg, alleen als hij het op zijn paspoort zet en zijn paspoort met dat bedrijf deelt (F1 hoofdstuk 10) |
| Medewerker | nee | nee |

Per klus is er een beoordeling per kant. Voor het bedrijf vult een persoon hem in, en zijn naam staat erbij. De melding gaat naar wie de klus verstuurde, en als die geen lid meer is naar de eigenaar.

## 8. Wat verder belangrijk is

- **De uitkomst van een dossier staat er nooit bij** (MASTERPLAN principe 10). Niet op deze pagina, niet in de lijst, niet op het paspoort. Een beoordeling komt nooit in een dossier, en een dossier leest nooit een beoordeling. De vraag komt na de laatste dag, los van de stand van het dossier.
- **Over het werk, niet over de persoon.** Geen cijfer, geen sterren, geen gemiddelde, geen totaal. De onderdelen staan los, in woorden. Nergens staat een rangorde, en er is geen filter of volgorde op beoordelingen, ook niet in Team (J2) of het netwerk (E10).
- **Geen onderdeel over instructies volgen.** Een opdrachtgever beoordeelt het resultaat en de afspraken, niet of iemand deed wat hem gezegd werd. Dat past bij wat het dossier laat zien.
- **Geen kleur.** Groen en oranje horen alleen bij de uitkomst van een dossier. De keuzes zijn woorden.
- **Verborgen tot beiden gaven.** Zo schrijft niemand als reactie op de ander. Daarom is versturen ook niet terug te draaien.
- **Op het paspoort.** Kordis heeft geen openbaar profiel. Op het paspoort staan betekent: een bedrijf waarmee hij zijn paspoort deelt, ziet ook wat bedrijven hem gaven, met de onderdelen en de toelichting, zonder de naam van die bedrijven, zonder het project en zonder datum (F1 hoofdstuk 10). Een bedrijf dat zijn paspoort alleen tijdens een klus ziet, ziet ze niet. Standaard uit. Alles of niets: hij kan er geen een weglaten, anders zegt de lijst niets. Uitzetten werkt meteen.
- **Wat een zzp'er over een bedrijf schrijft, leest alleen dat bedrijf.** Er is geen plek waar bedrijven met elkaar worden vergeleken.
- **In een melding of mail** staat nooit wat iemand gaf: alleen dat er een beoordeling te geven of te lezen is.
- **Het woord beoordeling.** In een dossier is de beoordeling die van het bedrijf over de arbeidsrelatie (de bundel, E8). Deze pagina gaat over hoe het werk ging. De teksten (P.3) houden die twee uit elkaar.
- **De privacyverklaring** krijgt een nieuwe versie als dit gebouwd wordt: wat een beoordeling is, wie hem ziet, en dat dat afhangt van de keuze van de zzp'er (B2).

## 9. Open punten

1. **Een beoordeling melden.** Een toelichting die beledigt of iets zegt wat er niet hoort. Voorstel: een knop Meld dit, die bij ons beheer uitkomt; wij kunnen alleen de toelichting weghalen. Voor de jurist, met de privacyverklaring.

## Klaar wanneer

Na een festival krijgen de planner en de zzp'er de vraag hoe het ging, geven allebei in een minuut de vaste onderdelen, en lezen elkaars beoordeling zodra de tweede verstuurt, zonder dat er ergens een uitkomst van een dossier bij staat.
