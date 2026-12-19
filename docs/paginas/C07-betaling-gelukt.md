# C7 Betaling gelukt

| | |
|---|---|
| Route | `/betaling/gelukt` |
| Voor wie | een eigenaar die terugkomt van de betaalpagina |
| Fase | einde van de pilot, oktober 2027. Wordt niet gebouwd in januari en februari |
| Flows | KE-1, KE-11, KE-13 |

## 1. Functie

De eigenaar opvangen als hij terugkomt van Stripe, bevestigen dat het is gelukt, en hem verder sturen. De pagina zelf zet geen recht aan: dat doet het bericht van Stripe aan onze server.

## 2. Hoe je hier komt en waar je heen gaat

Van de betaalpagina van Stripe, na het afsluiten van de kern, een module of het vervolg op de tien gratis dossiers. Daarna naar waar hij vandaan kwam: het Startpunt (E1) of Modules en abonnement (H4).

## 3. Wat erop staat

1. Een bevestiging met wat hij heeft afgesloten en per wanneer.
2. Dat de factuur per mail komt en in Instellingen staat (H4).
3. De knop Verder.

## 5. Standen

- **Wachten op de bevestiging.** Het bericht van Stripe komt soms een paar tellen later dan de gebruiker. De pagina zegt dat de betaling wordt verwerkt en kijkt zelf opnieuw. De knop Verder verschijnt als het recht er staat.
- **Het duurt te lang.** Na een halve minuut: de betaling is binnen, het aanzetten duurt langer dan normaal. Hij kan verder, en krijgt een melding als het klaar is. Wij krijgen een signaal.
- **Geopend zonder dat er een betaling was.** Doorsturen naar H4.

## 6. Gegevens

`org_entitlements` en `subscriptions`, geschreven door `stripe-webhook` (DATABASE 3.4). De pagina leest alleen.

## 8. Wat verder belangrijk is

- **De pagina gelooft het adres niet.** Dat iemand op deze route staat, bewijst niets. Alleen het recht in de database telt.
- **Tijdens de pilot bestaat deze pagina niet.** Een pilotbedrijf krijgt zijn recht bij het registreren (C3). De stap met een pilotcode uit flow KE-1 vervalt daarmee: de uitnodiging is de code.

## Klaar wanneer

Een eigenaar die betaalt, kan direct daarna een project maken, ook als het bericht van Stripe een paar tellen later komt.
