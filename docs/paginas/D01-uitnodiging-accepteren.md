# D1 Uitnodiging accepteren

| | |
|---|---|
| Route | `/uitnodiging/:token` |
| Voor wie | een collega die door een eigenaar is uitgenodigd, en tijdens de pilot een bedrijf dat wij uitnodigen |
| Fase | M0. Nieuw. Planning voegt de rol crewlid toe in stap P.2 |
| Flows | KE-8, KE-17, BH-1 |

Het patroon staat in `paginas/D00-linkpaginas-patroon.md`.

## 1. Functie

Iemand toegang geven tot een onderneming. Er zijn twee soorten uitnodiging met dezelfde pagina: een collega die bij een bestaand bedrijf komt, en een pilotbedrijf dat zijn eigen account gaat maken.

## 2. Hoe je hier komt en waar je heen gaat

Uit de mail. Een collega komt daarna op het startpunt van het bedrijf. Een pilotbedrijf gaat door naar het formulier (C3).

## 3. Wat erop staat

**Voor een collega:**

1. Wie hem uitnodigt en voor welk bedrijf.
2. Welke rol hij krijgt, met in gewone taal wat hij daarmee kan.

| Rol | Wat hij kan |
|---|---|
| Planner | projecten, mensen inhuren, dossiers afronden en vastleggen |
| Projectleider | zijn eigen projecten voorbereiden tot en met de uitkomst. Vastleggen doet een planner of de eigenaar |
| Medewerker | zijn eigen agenda en wat hij moet tekenen |

3. Zonder account: naam en wachtwoord. Met account: inloggen.
4. De knop Accepteren, en een link Dit is niet voor mij.

**Voor een pilotbedrijf:**

1. Een welkom van ons, met in drie punten wat de pilot is.
2. De knop Maak je account, naar C3 met het soort account en het e-mailadres al ingevuld.

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Accepteren als collega | `accept-org-invite`: profiel als dat er niet was, lidmaatschap met de rol, het token is verbruikt. Daarna naar het startpunt |
| Dit is niet voor mij | de uitnodiging wordt ingetrokken en de eigenaar krijgt een melding |
| Maak je account | naar C3. Het token wordt pas verbruikt als het account er staat |

## 5. Standen

De standen uit het patroon, en:

- **Hij heeft al een account bij een andere onderneming.** Dat kan. Na het accepteren werkt hij voor twee ondernemingen en kiest hij in de app voor welke. De pagina zegt dat erbij, zodat hij niet schrikt van een tweede omgeving.
- **Hij is zelf zzp'er met een account.** Hetzelfde: zijn eigen paspoort en klussen blijven van hem. Zijn werkgever ziet die niet.

## 6. Gegevens

`access_tokens` met het doel `org_invite` of `pilot_invite`, via de functie. Een uitnodiging voor een collega bestaat alleen als token tot hij is geaccepteerd (DATABASE 3.5).

## 8. Wat verder belangrijk is

- **De rol staat in de uitnodiging en is hier niet te wijzigen.**
- **Een zzp'er in loondienst bij een ander bedrijf** is een gewoon geval in deze sector. De scheiding tussen zijn eigen onderneming en het bedrijf waar hij meewerkt moet op deze pagina in een zin duidelijk zijn.
- **De uitnodiging voor een klus is een andere pagina** (D2). De mail zegt welke van de twee het is.

## 9. Besloten op 19-12

1. **Een route voor twee doelen.** De uitnodiging voor een pilotbedrijf ligt op dezelfde route als die voor een collega. Een pilotbedrijf bevestigt daarna wel zijn e-mailadres (C4). Gebouwd bij 0.7 (ARCHITECTUUR 3.41).

## 10. Met Planning (P.2, 24-12)

- **De rol crew** heet op deze pagina Crewlid. Wie hem accepteert, hoort bij een crew-leverancier en staat in Mijn crew (J13). Hij vult daarna zijn paspoort (F1), zoals een medewerker.
- **Een zzp'er** wordt geen crewlid via deze pagina. Hij komt bij een leverancier via de kennismaking (D5) en blijft zijn eigen onderneming (PL-10).
- **De rol medewerker** is met Planning inplanbaar. De zin bij die rol zegt dat het bedrijf hem op shifts kan zetten, en dat hij zijn shifts in zijn agenda ziet (G1).

## 11. In E (O.32, 30-12)

- **Toegang, niet rol.** De pagina zegt "Je krijgt toegang als Planner." met in de je-vorm wat je daarmee kunt. Het woord rol hoort bij het werk: bij een medewerker en een crewlid staan onder Je rollen op het werk de rollen uit de uitnodiging, zoals Podiumbouwer.
- **Vier soorten.** Een collega (Planner, Projectleider), personeel (Medewerker: na het accepteren direct op shifts te zetten), een crewlid van een leverancier (wie hem toevoegt, en dat een andere leverancier dit niet ziet) en een pilotbedrijf (welkom en Maak je account).
- **De vorm.** Bovenaan wie uitnodigt, met initialen. Daaronder een lichtpaars vlak met de toegang. Tot wanneer de link geldt. Accepteren en Dit is niet voor mij in de balk uit de app: op een telefoon vast in beeld, op een breed scherm onder de inhoud. De tab heeft de titel van de uitnodiging.
- **Na het accepteren** komt op het Startpunt een keer de tip Koppel je agenda, met Agenda koppelen (H6) en Later.
- **Met een bestaand account bij een tweede leverancier** erbij komen bouwt Deel F.

## Klaar wanneer

Een collega zonder account werkt na een formulier met twee velden in de omgeving van het bedrijf, met precies de rol uit de uitnodiging.
