# J13 Mijn crew

| | |
|---|---|
| Route | `/crew` |
| Voor wie | eigenaar en planner van een onderneming die Crew leveren aanzette (H4) |
| Fase | MP, Planning in de kern. Nieuw. J15 (Beschikbaarheid) is een tab van deze pagina |
| Flows | PL-10, PL-2 |

Rechten en patronen staan in `paginas/E00-bedrijf-rechten-en-patronen.md`.

## 1. Functie

De mensen die de leverancier kan leveren, met hun rollen. Een crewlid is iemand die bij de leverancier in dienst is, of een zzp'er uit zijn netwerk. Uit deze lijst kiest hij bij een aanvraag (J12).

## 2. Hoe je hier komt en waar je heen gaat

Uit het menu, groep Crew leveren. Van Aanvragen (J11) of een aanvraag (J12) als er nog geen crew is. Een naam openen gaat naar het crewlid (J14). De tab Beschikbaarheid is J15.

## 3. Wat erop staat

1. **Kop** met de knop Crewlid toevoegen, en de tabs Crew en Beschikbaarheid (J15).
2. **Zoeken en filteren:** op naam, op rol, op soort (in dienst of zzp'er), en op een soort certificaat. Bij een zzp'er telt dat filter alleen als hij zijn paspoort met je deelt; de pagina zegt hoeveel zzp'ers niet delen en dus niet in de uitkomst zitten, zoals E10.
3. **De lijst**, op naam. Per crewlid:

| Onderdeel | Opmerking |
|---|---|
| Naam | uit de kaart. Bij een zzp'er ook zijn onderneming |
| Soort | In dienst of Zzp'er |
| Rollen | zijn rollen bij jou |
| Certificaten | als hij zijn paspoort deelt: een teken als er een verloopt of verlopen is, of als een van zijn rollen een certificaat vraagt dat hij niet heeft. Deelt hij niet, dan staat er Niet gedeeld |
| Volgende inzet | de eerstvolgende dag waarop hij op een aanvraag staat |

4. **Uitnodigingen die openstaan:** aan wie, in dienst of zzp'er, met welke rollen, verstuurd op. Met Herinner en Intrekken.

Op een telefoon is elk crewlid een gestapelde regel.

## 4. Wat je er kunt doen

**Crewlid toevoegen.** De primaire actie. Een paneel met drie wegen, en bij elke weg de rollen:

| Weg | Wat er gebeurt |
|---|---|
| Uit Eigen personeel | een medewerker van je onderneming (J6). Geen nieuwe uitnodiging. Hij houdt de rol medewerker en kan dus ook op je eigen projecten staan |
| Uit je netwerk | een zzp'er met wie je een actieve relatie hebt (E10). Geen nieuwe uitnodiging |
| Iemand nieuw | naam, e-mailadres, en of hij bij je in dienst is of zzp'er. In dienst: een uitnodiging met de rol crew (`invite-member`); hij accepteert via D1. Zzp'er: de kennismaking (`invite-connection`); hij accepteert via D5. De rollen geef je in de uitnodiging mee. Ze gelden na het accepteren: dan staat hij in je crew met de rollen die je koos, en vult hij zijn paspoort (F1). Je kunt ze later wijzigen |

**De andere handelingen:**

| Handeling | Wat er gebeurt |
|---|---|
| Rollen kiezen | uit Onze rollen (H8), of een nieuwe rol met alleen een naam. De rest vul je later in bij H8. Een wijziging geldt voor aanvragen die daarna komen |
| Uit de crew halen | na een bevestiging. Staat hij nog op een komende shift, dan zegt het venster welke; daar blijft hij staan tot je hem in de aanvraag vervangt (J12). Een medewerker blijft medewerker, een zzp'er blijft in je netwerk. Bij iemand met de rol crew vraagt het venster de eigenaar of hij ook geen toegang meer krijgt (H3). Wat er was, blijft leesbaar |
| Herinner, Intrekken | bij een uitnodiging |
| Een crewlid openen | naar J14 |

## 5. Standen

- **Leeg.** De uitleg: hier staan de mensen die je levert, wie bij je in dienst is en zzp'ers uit je netwerk, met hun rollen. Met de knop.
- **Uitgenodigd, nog niet geaccepteerd.** Naam en e-mailadres. Zijn beschikbaarheid is onbekend.
- **Iemand met de rol crew** staat niet in Eigen personeel (J6) en niet bij Eigen mensen in Inplannen (J2): hij werkt via jou bij anderen. Wil je hem ook op eigen projecten, dan geeft de eigenaar hem de rol medewerker (H3).
- **Een zzp'er deelt zijn paspoort niet.** Bij certificaten staat Niet gedeeld. Tijdens een klus bij jou zie je ze wel, zoals in de kern.
- **Een zzp'er die crew levert** heeft dezelfde drie wegen: Team en rollen (H3) geldt ook voor hem. Heeft hij niemand in dienst, dan is Uit Eigen personeel leeg.
- **De relatie met een zzp'er is beeindigd** (E10, F9). Hij gaat uit de crew. Zijn klussen blijven zoals ze zijn.
- **Iemand in dienst heeft geen toegang meer** (H3). Hij gaat uit de crew.
- **Crew leveren uit, of na opzeggen.** Alles leesbaar. Toevoegen kan niet; de knop zegt waarom en wijst naar H4.
- **Tijdens de pilot.** Geen verschil.
- **Laden, mislukt** volgens de leeswijzer.

## 6. Gegevens

Bestaand: `org_members` met de rol `employee` of `crew` (`org_role` kent ze al), `connections` voor een zzp'er, `work_roles`, `profile_certificates`, de kaarten, `invite-member`, `accept-org-invite`, `invite-connection` en `accept-connection`.

Nieuw in stap P.4, de namen zijn een voorstel:

- `crew_members`: de onderneming, en iemand in dienst (`org_member_id`) of een zzp'er (`connection_id`), met wie hem toevoegde en wanneer hij eruit ging. Iemand met de rol crew staat er vanzelf in.
- De rollen: van iemand in dienst in `member_work_roles`, dezelfde als in J6; van een zzp'er in `crew_member_roles`.
- Iemand in dienst: de uitnodiging met de rol crew draagt de rollen mee in het token (`org_invite`), en accepteren zet hem in de crew (P.13a). Een zzp'er: `invite-connection` krijgt de rollen mee (`crewRoles`) en roept daarna `add_crew_member` aan op de nieuwe relatie. Het token van de kennismaking blijft zoals het is. Dat komt in P.13b (ARCHITECTUUR 3.108).
- Een wijziging aan wat er is: `create_org_invite`, die `invite-member` gebruikt, kijkt nu na dat de aanroeper eigenaar is (DATABASE, `invite-member`). Voor de rol crew moet hij ook de planner toelaten. Voor de andere rollen blijft het de eigenaar.
- De certificaten van iemand in dienst leest de leverancier zoals een bedrijf die van zijn medewerkers (J6): als hij zijn paspoort deelt. Van een zzp'er alleen met `connections.shares_passport`, of tijdens een klus.
- Functies: `crew_list`, `add_crew_member`, `set_crew_member_roles` en `remove_crew_member`. Elke overgang loopt via een functie.

## 7. Wie wat mag

Eigenaar en planner beheren de crew, ook het uitnodigen van iemand met de rol crew (E00, en 6 voor `create_org_invite`). Toegang intrekken en een andere rol geven doet de eigenaar, in H3. Die rol geeft geen recht op iets van de onderneming: alleen zijn eigen shifts, zijn paspoort, wat hij moet tekenen en Berichten, zoals een medewerker. Een medewerker uitnodigen blijft bij de eigenaar (H3, PL-5). Een projectleider, een medewerker en een crewlid zien deze pagina niet.

## 8. Wat verder belangrijk is

- **Een crewlid is geen soort account.** Iemand in dienst is lid van je onderneming. Een zzp'er is een eigen onderneming in je netwerk.
- **De rol crew krijgt hier zijn woord: Crewlid.** D1 zegt bij die rol wat hij kan, en dat hij via jou op projecten van andere bedrijven staat.
- **Een zzp'er blijft zelfstandig.** In je crew staan betekent niet dat hij moet. Voor elke inzet krijgt hij een klus met dossier en zegt hij per shift ja of nee (D2).
- **De rollen zijn van de leverancier** (Onze rollen, H8). Het bedrijf dat aanvraagt, ziet ze niet.
- **Toevoegen geeft geen melding**, zoals een groep in het netwerk (E10). Het crewlid hoort het als hij op een shift komt.
- **Geen oordeel over een crewlid.** Geen uitkomst van een dossier, geen sterren, geen volgorde op wie het vaakst werkte.

## Klaar wanneer

Een leverancier zet in een paar minuten zijn vaste mensen en een paar zzp'ers in zijn crew, met hun rollen, en ziet bij een aanvraag meteen wie de rol heeft.
