# AGENTS.md

Instructies voor AI-codeerassistenten die in deze repo werken.

ZWD (Zaken Woningkwaliteit en Duurzaamheid) is de applicatie van de gemeente Amsterdam voor het begeleiden van VvE's bij verduurzaming en woningkwaliteit: zaken aanmaken, taken uit de workflow afhandelen, contactpersonen en contactmeldingen per VvE bijhouden en gegevens importeren.

## Stack

Vite, TypeScript, React 19, Amsterdam Design System (`@amsterdam/design-system-*`), CSS Modules, react-hook-form met de velden van `@amsterdam/ee-ads-rhf`, en React Router (`createBrowserRouter`). De look and feel volgt `zaken-frontend`.

- **Eerst een voorbeeld, dan uitrollen.** Elke nieuwe soort wijziging begint met één pilot (één hook, component of pagina) die getest en goedgekeurd wordt. Voer een patroon nooit in één keer door de hele codebase door.
- Kijk voor een nieuw onderdeel eerst of het Amsterdam Design System het al heeft, en daarna of `zaken-frontend` er een voorbeeld van heeft.
- Imports gebruiken de `@/`-alias voor `src/` (`@/components`, `@/api/hooks`).

## Structuur

- `src/components`: gedeelde componenten (`Table`, `PageHeading`, `SectionHeading`, `DefaultLayout`, `Filters`, `Form`, `FormDialog`, `ConfirmDialog`, `toasts`).
- `src/pages`: de pagina's, elk in een eigen map met de componenten die alleen daar worden gebruikt.
- `src/routing`: de routes en de titels van de pagina's (breadcrumbs en tabblad).
- `src/api`: de hooks voor de API met TanStack Query (`hooks`, `queryKeys`, `queryClient`), zoals in `zaken-frontend`. Een fout geeft vanzelf een toast (uit te zetten met `meta: { globalErrorToast: false }`).
  - Een mutatie ververst in `onSuccess` alles wat de gewijzigde gegevens toont (`invalidateQueries` met een key uit `queryKeys`).
  - Wat een component na een actie doet (venster sluiten, toast), staat in `onSuccess` van `mutate`. De knop staat uit zolang `isPending` waar is.
  - Een venster in een tabelrij krijgt een `key` met het id van het item: `Table` hergebruikt een rij voor het item dat ervoor in de plaats komt.
  - De mutatie van een venster staat in het component met de knop, niet in het venster: `onSuccess` van `mutate` wordt niet meer aangeroepen als het venster intussen gesloten is.
- `src/hooks`, `src/utils`, `src/styles`: gedeelde hooks (zoals `useVisibleColumns`, de gekozen kolommen van een overzicht in `localStorage`), functies zonder React en globale stijlen.

## Regels

### Dependencies

- Voeg geen nieuwe dependencies toe zonder expliciete toestemming. Los het eerst op met wat er al is.
- Is een nieuwe dependency echt nodig, leg dan uit waarom en welke alternatieven je hebt overwogen.

### Afspraken over de interface

- **Pagina:** begint met `PageHeading` (breadcrumbs en titel) en zet zijn inhoud in eigen `Grid.Cell`'s van de `Grid` in `DefaultLayout`. Een cel is standaard een wit blok; `appearance="transparent"` voor iets op de grijze achtergrond (een melding, een knop onder de blokken).
- **Koppen:** een blok of deel van een pagina krijgt een h2 met `SectionHeading`. De actie van dat blok (zoals "Contactpersoon toevoegen") staat rechts op dezelfde regel, niet op een eigen regel. Een link naar meer detail over de inhoud (zoals "Bekijk eigenaren per woning") staat onder de inhoud, niet naast de kop. Sla geen kopniveau over.
- **Knoppen en links:** een knop doet iets, een link gaat ergens heen. Alleen de hoofdactie van een pagina (zoals "Nieuwe zaak aanmaken") is een primaire knop; andere acties zijn `variant="secondary"`. Wat alleen naar een andere pagina gaat, is een link (`RouterLink`, of een ADS-`StandaloneLink` met `useLinkClickHandler`), geen knop.
- **Laden:** een `Skeleton` van ADS in de vorm van wat er komt, geen spinner op een wit blok. De Amsterdam-spinner (drie kruisen) is alleen voor het inloggen.
- **Meldingen:** een geslaagde actie geeft een toast (`@/components/toasts`, `useToast`), in `onSuccess`. Een fout van de API geeft vanzelf een toast; een eigen melding (zoals "Zaak niet aangemaakt") komt daarvoor in de plaats, met `globalErrorToast: false`; gebruik voor fouten `console.error`, niet `console.log`. Toon één melding per fout. Een venster sluit pas na een geslaagde actie.
- **Tabellen:** gebruik het gedeelde `Table`. Rijen zijn klikbaar (`onClickRow` met `useNavigateWithModifier`, zodat Ctrl/Cmd-klik een nieuw tabblad opent). Sorteren gaat via een apart veld "Sorteren op", niet via de kolomkop. Een kleine tabel zonder dat veld heeft een vaste volgorde.
- **Filters, sorteren en paginering:** staan in de URL, met Nederlandse namen voor parameters en waarden.
- **Statussen:** een ADS-`Badge`. Zonder kleur is een badge groen (geslaagd/afgerond).
- **Gegevens van één item:** een ADS-`DataList`.
- **Tabs:** binnen een pagina ADS-`Tabs` of `TabNavigation`, met de actieve tab in de URL (`?tab=`).
- **Vensters:** `FormDialog` voor een formulier, `ConfirmDialog` voor een vraag, anders `OpenDialog`. Een venster staat alleen in de pagina als het open is (`{isOpen && <...Dialog onClose={...} />}`), en begint dus altijd met een schoon formulier.
- **Formulieren:** `useForm` met `defaultValues` voor elk veld, en de velden van `@amsterdam/ee-ads-rhf` (`TextInputControl`, `SelectControl`, ...). Een verplicht veld krijgt een tekst (`required: "Vul een naam in."`), geen `true`: anders is de foutmelding leeg. Waarden van opties zijn teksten. Labels zijn bij voorkeur een vraag ("Wat wil je importeren?"). Een kort veld krijgt een breedte in tekens (`size`). Bij een paar keuzes keuzerondjes, bij een lange lijst een keuzelijst.
  - **Op een pagina:** het gedeelde `Form`. De knop staat altijd aan; na een poging met fouten staat er bovenaan een overzicht met links naar de velden. Verdwijnt een veld door een andere keuze, wis dan de fout ervan met `clearErrors`.
  - **In een venster:** `FormDialog`, met `mode: "onChange"`. De knop staat uit tot alles klopt. Met een veld dat soms verborgen is: `shouldUnregister: true`, anders houdt het de knop uit.
- **Teksten:** Nederlands en met "je". Gebruik "-" en geen lange streepjes (— of –). De knop om te stoppen heet "Annuleren".
- **Layout:** gebruik de layoutcomponenten van ADS (`Grid`, `Column`, `Row`) in plaats van eigen CSS. Geen inline `style`, behalve voor een waarde die pas in JavaScript bekend is; anders een CSS Module.
- **Overrides:** `src/styles/design-system-overrides.css` bevat alleen overrides die echt nodig zijn, elk met een commentaar waarom.

### Controleren

Voor elke wijziging: `npm run typecheck`, `npm run lint`, `npm run format:check` en `npm test` moeten slagen.
