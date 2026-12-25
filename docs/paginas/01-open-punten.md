# Paginadocumenten: besluiten en wat nog open staat

**Datum:** 19-12-2026 | **Bij:** de paginadocumenten van de site en de kern

Op 19-12 zijn alle vragen uit de paginadocumenten met jullie doorgelopen. Dit document is de uitkomst: wat is besloten, wat nog open staat, wat naar de jurist gaat en wat er in KORDIS-DATABASE moet worden aangevuld.

**Waar een paginadocument onder Open punten nog een vraag of een voorstel noemt, geldt wat hier in hoofdstuk 5 staat.** De voorstellen van groep B (het bedrijf) en P (de pilot) zijn in een keer aangenomen en staan daarom niet allemaal in het document van de pagina zelf verwerkt.

---

## 1. Wat nog open staat

| Nr | Wat | Van wie | Document |
|---|---|---|---|
| 1 | De functies per module op de tijdlijn nalopen op de woorden van de sector | jullie | A02 |
| 2 | De echte tekst en een foto voor het blok Wie erachter zit | jullie | A01 |
| 3 | Welke dienst onverwachte fouten in de app opvangt | kiezen bij het BOUWPLAN | I01 |
| 4 | Het btw-nummer in het Impressum: Nederlands, Duits of beide | de boekhouder | B03 |
| 5 | Of de nieuwsbrief kan met de maildienst die we al gebruiken | uitzoeken bij het BOUWPLAN | A22 |

Geen van deze punten houdt de volgende stap tegen.

## 2. Voor de jurist, in oktober 2027

1. Welk recht en welke rechter, en welke toezichthouder voor de privacy (B01, B02).
2. Wat een Impressum moet bevatten voor een Nederlandse eenmanszaak in Duitsland (B03).
3. Bewaartermijnen: hoe lang een dossier blijft staan na de klus en na opzeggen (B02).
4. Wat er blijft staan na het verwijderen van een account, en wat er met de naam gebeurt (H07).
5. Of tekenen met een klik en een bewijsblad volstaat voor een vaste afspraak en een opdrachtbevestiging (D03).
6. Antwoorden per rol overnemen en per persoon bevestigen, en of bevestigen per gezichtspunt verantwoord is (E09).
7. Ziet de zzp'er de antwoorden van het bedrijf voor het vastleggen, en mag hij op zijn dossier reageren (D02, E08).
8. De meldtermijn bij een lek in de verwerkersovereenkomst (B04).
9. Welk kader geldt als een van beide partijen een Belgische of Duitse onderneming is (C03).
10. Zelf tellen zonder cookies en zonder toestemmingsmelding (B05, besloten op 20-12).
11. De zzp'er ziet de besluiten van het bedrijf bij Twijfel: ter controle (E08).

Niet te laten wachten tot oktober: de pilotversie van de verwerkersovereenkomst en van de voorwaarden. Wij maken een opzet, jullie lezen hem, voor de start van de pilot.

## 3. Wacht op iets van buiten

1. Het officiele bedrag van het rechtsvermoeden. Tot dan noemt geen pagina een bedrag (A01, A09, A16, D02, E06, F06).
2. Waar de site draait en vanaf welk adres de mail vertrekt (A10).
3. Kordis als handelsnaam bij de KvK, voor de site live gaat (B03).
4. De regio van de database: kies een regio in de Europese Unie bij het aanmaken (B02).
5. De landenregels opnieuw controleren voor M2, eind januari (E04-3).
6. Vervallen op 20-12: geen Matomo, we tellen zelf (ARCHITECTUUR 3.31).

## 4. Aanvullingen op KORDIS-DATABASE 2.0

Gevonden of besloten bij het uitwerken van de pagina's. **Alle veertien zijn op 19-12 verwerkt in KORDIS-DATABASE 2.1.** Bij punt 7 bleek de kaart het telefoonnummer alleen tijdens een klus te geven. Dat is aangepast: het bedrijf ziet het nu ook van iemand in zijn netwerk.

| Nr | Wat | Document |
|---|---|---|
| 1 | `network_availability` geeft de vaste regels en de toegezegde dagen uit een uitvraag nog niet terug | F05 |
| 2 | `chain_for_booking` geeft terug of een schakel een vastgelegd dossier heeft: ja of nee, zonder uitkomst | E04-5 |
| 3 | Een vereist certificaat toevoegen aan een rol nadat er mensen zijn uitgenodigd, met een melding. Wijzigen of verwijderen niet | E11 |
| 4 | De termijn waarin een zzp'er dagen vasthoudt, standaard veertien dagen, en per antwoord de datum tot wanneer het geldt | F05, E14 |
| 5 | Aanmeldingen als pilot bewaren, voor ons beheer | A10 |
| 6 | Toestemming om mee te kijken, en wat wij dan openden | H07 |
| 7 | Het telefoonnummer van een zzp'er op de kaart die een bedrijf in zijn netwerk ziet. Nagaan of de kaart dat al geeft | H01, E12 |
| 8 | Het land van vestiging en het soort registratienummer bij de onderneming | C03 |
| 9 | `respond-to-inquiry` en `propose-terms` alleen met een sessie, niet met alleen een token | D04, D02 |
| 10 | Een toeslag als percentage of als vast bedrag, per uur of per dag | F06 |
| 11 | De grens in uren bij de zzp'er, uren bij een eigen blokkade, en de berekening in `network_availability` | F05 |
| 12 | Aanmeldingen voor de nieuwsbrief, met de bevestiging | A22 |
| 13 | De termijn voor de snelle route, zes maanden, en de reactietermijn op een uitnodiging, vijf dagen, als instelling | E06 |
| 14 | De bedenktijd van veertien dagen bij het verwijderen van een account | H07 |

## 5. Besloten op 19-12

### De site

1. De prijs staat er ook tijdens de pilot.
2. Geen grens aan het aantal collega's.
3. De pagina Contact belooft een reactie binnen vijf werkdagen, met meteen een automatische bevestiging. De termijn staat op een plek in de teksten en kan later korter.
4. Geen telefoonnummer in het formulier voor de aanmelding.
5. We tellen bezoek zelf, zonder cookies en zonder melding (20-12, was: Matomo Cloud met een melding). De app achter het inloggen telt niet mee.
6. Het zakelijke adres is het woonadres, en dat staat in het Impressum, met het telefoonnummer.
7. Leren gaat live met vijf artikelen: zelfstandig of in dienst, wat een dossier is, het rechtsvermoeden, wat te doen bij Twijfel, werken in Duitsland.
8. Er komt een blog, Backstage, op het adres `/blog`, als A22 en A23. Categorieen: Handige tips, Overheid, Wetgeving, Uit de praktijk, Nieuw in Kordis, met Leren als ingang in dezelfde rij. Drie berichten bij livegang: waarom Kordis er is, wat een dossier is, een klus in Duitsland. Daarna een per maand.
9. Er komt een nieuwsbrief, met bevestigen via een link en afmelden met een klik. Het formulier staat er bij livegang, de eerste mail gaat bij het eerste nieuwe bericht daarna.
10. Home noemt dat de maker zelf in de evenementensector werkt, zonder de onderdelen van de sector te noemen.
11. De pagina voor wie zelf inhuurt heet Met een eigen ploeg, op `/eigen-ploeg`.
12. Functies wordt een tijdlijn met alle modules, elk met de losse functies eronder en een stand: Beschikbaar in de pilot, Hier werken we aan, Volgende stap, Komt later. **Dit vervangt besluit 3 van 17-12** voor de pagina Functies. De rest van de site gaat over wat er is. Nergens een datum, en geen prijs voor wat niet te koop is.
13. De eerste twee uitgebreide pagina's zijn Mensen en dossiers (A3) en Planning (A4). De pagina van Planning toont alle tien functies met een schets. Planning staat op Volgende stap tot de bouw begint. Beoordelingen staan erop, met erbij dat de zzp'er kiest of ze op zijn profiel staan.
14. Wij maken een opzet van de pilotversie van de voorwaarden en de verwerkersovereenkomst. Jullie lezen hem, de jurist ziet hem in oktober.
15. Het jaarplan wordt vanaf oktober 2027 meteen aangeboden.

### Account en links

16. Het registratienummer wordt bij het registreren gevraagd, en het land van vestiging bepaalt welk nummer: KvK in Nederland met controle op de achtergrond, het ondernemingsnummer in Belgie, het btw-nummer of Steuernummer in Duitsland. Een Belgisch of Duits nummer controleren we niet bij de start.
17. Een buitenlandse onderneming kan zich in de pilot registreren. Het dossier zegt bij een buitenlandse partij dat het kader Nederlands is.
18. Een pilotbedrijf bevestigt zijn e-mailadres. Een zzp'er die via een klus binnenkomt en een collega die een uitnodiging accepteert niet: de link is het bewijs.
19. De uitnodiging voor een pilotbedrijf ligt op dezelfde route als die voor een collega.
20. Een link is geldig: een klus tot de startdatum en hooguit dertig dagen, tekenen en kennismaken dertig dagen, een uitvraag tot zijn einddatum, collega of pilot veertien dagen. Herinneringen na drie dagen en twee dagen voor het verlopen.
21. Eerst een account, dan handelen. Zien kan zonder account. Accepteren, een ander voorstel doen en een uitvraag beantwoorden vragen eerst een account. Afwijzen en tekenen niet.
22. Bij Ik teken niet is er geen voorstel voor een wijziging. Dat loopt via de klus.
23. Bij een kennismaking met een afspraak erbij staat een extra knop Accepteren en akkoord met deze afspraak.
24. Inloggen in twee stappen komt na de pilot, als keuze die iemand zelf aanzet, eerst aangeboden aan eigenaren.

### De zzp'er

25. Een bedrijf dat het paspoort mag zien, ziet ook het bestand van een certificaat. Een bestand is hooguit tien megabyte.
26. Bij het vernieuwen van de intake staat het vorige antwoord erbij met de datum, en de zzp'er kiest per vraag Klopt nog of Is veranderd.
27. Een zzp'er kan voor verschillend werk een ander tarief hebben, elk als eigen set. Prijsafspraken per opdrachtgever liggen vast als vaste afspraak, en staan als overzicht op de pagina Mijn voorwaarden.
28. Een toeslag is een percentage of een vast bedrag. Bij een bedrag kiest de zzp'er of het per uur of per dag geldt.
29. Beschikbaarheid gaat op uren: de zzp'er stelt in vanaf hoeveel bezette uren op een dag hij geen andere klus meer aanneemt. In de kern telt een klus zonder tijden als een hele dag. Met de shifts van Planning wordt het precies.
30. De zzp'er bepaalt hoe lang hij dagen vasthoudt, standaard veertien dagen. Een ja op een uitvraag geldt tot de vroegste van die termijn en de datum van het bedrijf.
31. Het telefoonnummer van een zzp'er ziet een bedrijf dat hem in zijn netwerk heeft, op zijn pagina. Er is geen aparte instelling. De klus toont geen telefoonnummer van de planner.
32. De pagina van een opdrachtgever blijft onderdeel van F9.

### Het bedrijf

33. Bij het afronden bevestigt de planner na lezen, met Ik heb alles gelezen (25-12, in plaats van per vraag). Wij vragen de pilotbedrijven en de jurist of bevestigen na lezen verantwoord is, per persoon en per rol (DOSSIER 11.4).
34. De antwoorden van de rol kunnen voor meer mensen van een rol tegelijk bevestigd worden (25-12). Vraag 12 en 13, de uitkomst en het vastleggen blijven per persoon, met na elk dossier de knop Volgende.
35. Een projectleider maakt geen uitvraag en leest de vaste afspraken niet. Hij ziet wel de afspraken van een klus op zijn eigen project.
36. In een keten staat het verschil als bedrag alleen als beide prijzen dezelfde eenheid hebben. Anders de twee prijzen naast elkaar.
37. Het bedrijf ziet of een schakel in de keten een vastgelegd dossier heeft: ja of nee, zonder uitkomst.
38. De snelle route vervalt na zes maanden zonder klus bij dat bedrijf.
39. De reactietermijn op een uitnodiging is standaard vijf dagen, en nooit later dan de dag voor de klus.
40. In het overzicht van dossiers is te filteren op uitkomst.
41. Geen eigen notitie bij een persoon in de kern. Dat komt met Planning.
42. Een zzp'er kan zijn antwoord op een uitvraag aanpassen tot hij is toegewezen.
43. Een planner leest de gegevens van de onderneming. Wijzigen doet de eigenaar.
44. Een bedrijf heeft een eigenaar.
45. De voorbeeldrollen staan in een lijst, gesorteerd op de sector van het bedrijf.
46. Mails over gebeurtenissen van dezelfde soort binnen een uur worden een mail. Termijnen en verzoeken om te tekenen gaan meteen.
47. De zzp'er ziet in zijn dossier ook de besluiten van het bedrijf bij Twijfel.
48. Een vereist certificaat toevoegen aan een rol kan ook na het uitnodigen. Wijzigen of verwijderen niet.
49. Een uitvraag naar iemand zonder vaste afspraak mag.
50. Wie deels kan, wordt toegewezen op de dagen uit zijn antwoord.
51. Geen optelling van uitvragen bij een persoon in het netwerk. Die staat alleen bij vraag 13 van een dossier.

### De pilot

52. Een zzp'er kan tijdens de pilot alleen een bedrijf uitnodigen dat al met Kordis werkt. De pagina zegt dat voor hij een adres invult.
53. Op 1 oktober 2027 loopt het recht van een pilotbedrijf af. Lezen en exporteren blijft. Er is geen stilzwijgende overgang naar betalen, en wij nemen ruim daarvoor contact op.
54. Meekijken door ons gebeurt met toestemming per keer, voor hooguit een week, en wordt vastgelegd. Het staat in de pilotafspraak.
55. De bedenktijd bij het verwijderen van een account is veertien dagen.

### KORDIS-DOSSIER 0.3

56. Het dossier is op 19-12 gelezen en goed bevonden. Daarmee zijn akkoord: de soorten certificaten en hun groepen (6.2), de twaalf voorbeeldrollen (6.3), vraag 7, 8 en 9 staan bij het afronden altijd open (3.4), bij vraag 13 staan de uitvragen van dit bedrijf aan deze persoon (3.5), en de lijst met sectoren.
