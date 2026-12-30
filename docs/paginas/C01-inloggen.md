# C1 Inloggen

| | |
|---|---|
| Route | `/inloggen` |
| Voor wie | iedereen met een account |
| Fase | M0. Nieuw |
| Flows | KE-12, en elke flow die in de app begint |

## 1. Functie

Iemand met een account zo snel mogelijk terugbrengen naar waar hij wilde zijn.

## 2. Hoe je hier komt en waar je heen gaat

Uit de kop van de site, of omdat een pagina in de app een sessie vroeg. Na het inloggen terug naar de pagina die hij opende. Was dat er geen, dan naar zijn startpunt: het Startpunt (E1) voor een bedrijf, het werk-paspoort (F1) voor een zzp'er.

## 3. Wat erop staat

1. De titel, op het papier van de site. Op een breed scherm staat rechts het Planbord met de regel uit de voet (O.30). Het woordmerk staat in de kop van de site erboven.
2. E-mailadres en wachtwoord, met een knop om het wachtwoord te tonen.
3. De knop Inloggen.
4. Een link Wachtwoord vergeten (C5).
5. Onderaan: nog geen account. De vraag staat als tekst, alleen de actie is een link. Tijdens de pilot leidt die naar de aanmelding (A10), daarna naar Registreren (C2).

## 4. Wat je er kunt doen

| Handeling | Wat er gebeurt |
|---|---|
| Inloggen | sessie, daarna doorsturen. Werkt hij voor meer dan een onderneming, dan opent de laatst gebruikte |
| Inloggen terwijl het e-mailadres nog niet is bevestigd | naar C4, met de knop om de mail opnieuw te sturen |

## 5. Standen

- **Bezig.** De knop is uitgeschakeld.
- **Klopt niet.** Een melding die niet zegt of het e-mailadres of het wachtwoord fout is.
- **Te veel pogingen.** De melding zegt hoe lang hij moet wachten.
- **Al ingelogd.** De pagina stuurt meteen door.
- **Sessie verlopen.** Een regel bovenaan dat hij opnieuw moet inloggen, en daarna terug naar waar hij was.
- **Gekomen van een linkpagina** (D2, D3, D4, D5). Na het inloggen terug naar die link, zodat de klus of het document aan zijn account hangt.

## 6. Gegevens

De aanmelding van Supabase. Daarna `org_members` om te bepalen voor welke onderneming hij werkt en welk startpunt daarbij hoort.

## 8. Wat verder belangrijk is

- **De pagina waar hij heen wilde, gaat mee in het geheugen van de browser, niet in de link.** Alleen een pad binnen de app wordt geaccepteerd, zodat niemand via een link naar een andere site kan sturen.
- **Geen melding die verraadt of een e-mailadres bestaat.**
- **Het veld voor het wachtwoord werkt met een wachtwoordbeheerder**: de juiste kenmerken op de velden.
- **Geen inloggen met Google of een andere dienst bij de start.** Dat is een extra partij in de privacyverklaring. Het kan later.

## 9. Open punten

1. **Inloggen in twee stappen** (two-factor authentication): na het wachtwoord een code uit een app op de telefoon. Bij de start niet, maar een eigenaar die dossiers van anderen beheert, is er een reden voor. Besloten op 19-12: na de pilot, als keuze die iemand zelf aanzet, en eerst aangeboden aan eigenaren. De aanmelding die we gebruiken ondersteunt het, dus het is later toe te voegen zonder verbouwing.

## Klaar wanneer

Wie een beveiligde pagina opende zonder sessie, komt na het inloggen op die pagina uit, en een fout wachtwoord verraadt niets over het account.
