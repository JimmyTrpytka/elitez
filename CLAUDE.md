# CLAUDE.md – pravidla projektu ELITEZ

## Co projekt je
ELITEZ je mezinárodní **klub** a platforma pro automobilovou komunitu (tuning, youngtimery, americká auta, veteráni, motorky): garáž, eventy s registrací a schvalováním pořadatelem, odznaky za účast, status Verified, později SPOTy/challenge a bazar.
ELITEZ není pořadatel. Eventy pořádají promotéři (zpočátku vlastník projektu).
Podrobnosti jsou v `SPEC.md` (zdroj pravdy o rozsahu). Před každým větším úkolem si ho přečti.

## Důležité o uživateli
Vlastník projektu **není programátor**. Proto:
- Vysvětluj kroky srozumitelně a česky, bez zbytečného žargonu.
- Před větší změnou stručně řekni, co a proč uděláš.
- Dělej **malé kroky**, po každém spusť aplikaci/testy a řekni, jak si výsledek vyzkoušet.
- Nic nenasazuj ani nemaž bez výslovného souhlasu. Žádné destruktivní příkazy (reset databáze, force push) bez potvrzení.
- Nikdy nevkládej tajné klíče do kódu ani do gitu.

## Technologie
- Next.js (App Router) + TypeScript + Tailwind CSS, PWA
- Supabase (PostgreSQL, Auth, Storage, Row Level Security)
- E-maily: Resend. Mapy: MapLibre/OpenStreetMap
- i18n od začátku (čeština, angličtina; texty nikdy natvrdo v komponentách)

## Pravidla pro kód
- TypeScript striktně, žádné `any` bez důvodu.
- Databázové změny **jen přes migrace** ve složce `supabase/migrations`.
- **Row Level Security zapnutá na každé tabulce.** Každá nová tabulka musí mít politiky ještě před použitím.
- Oprávnění vždy kontroluj na serveru/databázi, nikdy jen v UI.
- Garáž a vozidla mají viditelnost **public / private**; respektuj ji v každém dotazu i v politikách RLS. Prodaná vozidla se archivují, nemažou.
- Status **Verified** uděluje jen admin; uživatel si ho nesmí změnit sám.
- Soukromé vozidlo přihlášené na event vidí jen pořadatel tohoto eventu, dokud majitel nepovolí zveřejnění.
- Eventy mají přístup **public / verified_only / invite_only** a oddělená okna registrace pro Verified a ostatní. Pozvánkové eventy jsou pro nepozvané neviditelné (i v API/RLS).
- Pořadatel vidí a spravuje **jen své eventy** (model je připravený na více pořadatelů, i když zpočátku je jen jeden).
- Soukromá data (videa pro Verified, e-maily, přesné údaje) nesmí být veřejně čitelná. Videa jsou v soukromém bucketu a po ověření se mažou.
- Fotky se při nahrání zmenšují a ukládají ve více velikostech (řízení nákladů).
- Žádné fotky SPZ nesmí být zveřejněné (viz SPEC).
- Peníze/ticketing ve v1 neřešíme. Nepřidávej platby bez zadání.

## Design
- **Kombinace tmavé a světlé** (SPEC 11): tmavé „výkladní“ části (úvod, eventy, profily, vozidla), světlé „pracovní“ (formuláře, správa, admin).
- Černá + žlutá: žlutá je **akcent** (tlačítka, odznaky, záře, zvýraznění). Na tmavém smí být žlutý text, na bílém **nikdy** (kontrast); na žlutých plochách černý text.
- Nadpisy: úzké tučné písmo verzálkami (`font-display`), texty Inter. Velké fotky aut, hodně prostoru.
- Tmavé sekce: komponenty v `src/components/brand/` (DarkSection, Eyebrow, DisplayHeading). Barvy `night-*` v `globals.css`.
- Mobil na prvním místě (většina uživatelů bude na telefonu).

## Struktura projektu (návrh)
```
/src/app            stránky a routy
/src/components     UI komponenty
/src/lib            pomocné funkce, klient Supabase
/src/i18n           překlady (cs, en)
/supabase/migrations  databázové migrace
/docs               SPEC, rozhodnutí, poznámky
```

## Postup práce
1. Před úkolem: přečti `SPEC.md`, shrň plán, počkej na souhlas u větších změn.
2. Implementuj po malých částech, spusť `npm run lint` a testy (`npm test`, `npm run test:db`, `npm run test:api`).
3. Po dokončení: stručně popiš, co se změnilo, jak to vyzkoušet a co zbývá.
4. Při nejasnosti produktového rozhodnutí **zeptej se**, neodhaduj.
5. Změny rozsahu zapisuj do `SPEC.md`.

## Příkazy
- Vývoj: `npm run dev`
- Kontrola kódu: `npm run lint`
- Sestavení (odhalí i chyby typů): `npm run build`
- Testy: `npm test` (unit testy, Vitest) a `npm run test:db` (test pravidel RLS proti databázi, vše se vrací rollbackem)
- Kontrola dotazů: `npm run test:api` – najde ve zdrojovém kódu všechny `.from(…).select(…)` s propojenými tabulkami a spustí je proti databázi jako návštěvník (jen čtení). Chytí nejednoznačná / chybějící propojení a neexistující sloupce. **Spouštěj po každé migraci (po `db:push`) a před každým commitem, který mění dotazy.**
- Migrace do databáze: `npm run db:push` (Supabase CLI, projekt je propojený přes `supabase link`)
- Typy z databáze po migraci: `npm run db:types` → `src/lib/supabase/database.types.ts`

## Technické poznámky (Milník 1)
- Next.js 16: „middleware“ se jmenuje `src/proxy.ts`. Zapnuté `cacheComponents` – cokoli, co čte cookies/přihlášení nebo parametry adresy, musí být uvnitř `<Suspense>`.
- Překlady: `next-intl`, jazyk z adresy přes `next/root-params`. Serverové akce nemůžou číst jazyk z adresy – posílej ho skrytým polem `locale` a vracej klíč chyby, text přeloží formulář.
- Supabase: `src/lib/supabase/server.ts` (server), `src/lib/supabase/proxy.ts` (obnova přihlášení). Přihlášeného uživatele zjišťuj přes `getCurrentUser()` v `src/lib/auth/user.ts`.

## Technické poznámky (Milník 2)
- Úložiště `avatars` a `vehicle-photos` jsou SOUKROMÁ; obrázky se zobrazují přes podepsané odkazy (`signFiles` v `src/lib/storage.ts`), které Supabase vydá jen při splnění RLS.
- Fotky se zmenšují v prohlížeči (`src/lib/images/resize.ts`) do sm/md/lg; Safari neumí WebP → JPEG (`vehicle_photos.format`). Cesta: `{vehicle_id}/{photo_id}-{size}.{format}`.
- `public.vehicle_has_event_history()` vrací zatím `false`; v Milníku 4 ji přepiš na kontrolu `event_registrations` (blokuje mazání vozidel z eventů).
- Při úpravě RLS doplň případ do `supabase/tests/rls_test.sql`.

## Technické poznámky (Milník 3)
- Oprávnění pořadatele: `public.my_organizer_ids()` (jen schválení) a `public.is_admin()`; obě security definer. Stav pořadatele mění jen admin funkcí `admin_set_organizer_status`.
- Event na pozvánky (`invite_only`) je v RLS viditelný jen pořadateli – v Milníku 6 doplň pozvané (`event_invites`) do politiky `events: read visible` i do úložiště `event-images`.
- Časy: v DB UTC, ve formulářích a zobrazení `src/lib/dates.ts` (Europe/Prague). `registration_verified_opens_at` počítá trigger z předstihu.
- Účet `gastoys` je admin a pořadatel „ELITEZ“ (nastaveno ručně SQL, ne migrací).
- Po `npm run build` při běžícím `npm run dev` může dev server držet staré překlady – restartuj ho.

## Technické poznámky (Milník 4)
- Do `event_registrations` aplikace NEZAPISUJE přímo (práva odebraná). Vše přes funkce `register_for_event`, `cancel_registration`, `decide_registration` (security definer, zamykají event kvůli kapacitě). Chyby vrací jako text výjimky → `RegistrationErrors` v překladech.
- Čekací listinu doplňuje `fill_from_waitlist` (jen při nastavené kapacitě; Verified první při `verified_priority`).
- Interní poznámky pořadatele jsou v samostatné tabulce `event_registration_notes` (uchazeč nemá přístup).
- Pořadatel vidí soukromé vozidlo a profil uchazeče přes politiky „organizer reads applicants“.
- Zobrazení stavu registrace: `src/lib/registration-window.ts` (stejná pravidla jako v DB, jen pro UI).
- E-mailové notifikace o změně stavu přijdou v Milníku 5.

## Technické poznámky (Milník 5)
- Změna stavu přihlášky → trigger `registration_status_notify` → `enqueue_user_message` zapíše upozornění (`notifications`) a e-mail do fronty (`email_outbox`). Hromadné zprávy přes `send_broadcast` (limit 5/event/24 h).
- Frontu odesílá `processEmailOutbox()` (`src/lib/email/outbox.ts`) přes Resend batch API – volá se přes `after()` po akcích a denně cronem `/api/cron/emails` (vercel.json, chráněno `CRON_SECRET`). Hlídá `EMAIL_DAILY_LIMIT`.
- Fronta potřebuje `SUPABASE_SECRET_KEY` (jen server, `src/lib/supabase/admin.ts`) – funkce `claim_email_batch`/`complete_email`/`fail_email` smí volat jen service_role.
- Šablony e-mailů: `src/lib/email/render.ts`, texty v překladech (`Email`). Uživatelský text se vždy escapuje. V ICU textech piš doslovné složené závorky jako `'{jmeno}'`.
- Export CSV: `/api/organizer/events/[id]/export` (UTF-8 BOM, středníky). Tisková stránka `/organizer/events/[id]/print`; hlavička a patička mají `print:hidden`.
- Unit testy: `vitest.config.ts` (alias `@`).

## Technické poznámky (testovací provoz, členové, admin)
- Produkce: https://www.elitezclub.eu (Vercel), e-maily z noreply@elitezclub.eu (Resend, DNS u Forpsi). Přihlašovací e-maily Supabase jdou přes SMTP Resend; šablony jsou v `supabase/templates/` – do Supabase se vkládají ručně jako HTML (CLI je nenahrává).
- `createClient()` volá `await connection()` – Supabase pracuje s aktuálním časem a Next.js (cacheComponents) to jinak ve vývoji hlásí jako chybu a rozbije Suspense.
- Správa uživatelů: `admin_list_users`, `admin_set_admin` (sám sobě nelze odebrat), `admin_set_organizer` (odebrání = pozastavení). Stránka `/admin/users`.
- Veřejní členové: `public_members()` – jen veřejné profily, bez e-mailů. Stránka `/members`.
- Prohlížeč fotek: `src/components/lightbox.tsx` (`Lightbox`, `PhotoGrid`, `HeroGallery`).
- Pruh „Testovací verze“ vypíná `SITE.beta` v `src/lib/site-config.ts`.

## Technické poznámky (Milník 5b – turba, sledování, Síň slávy, Garáž snů)
- Do `turbos`, `follows`, `user_badges` aplikace NEZAPISUJE přímo. Turbo/sledování jen přes `toggle_turbo` / `toggle_follow` (`src/lib/social/actions.ts`); řádky turb vidí jen dárce.
- Počty a seznamy čti funkcemi `profile_social_stats`, `photo_turbo_stats`, `vehicle_social_stats`, `turbo_givers`, `leaderboard_*` (jen veřejná data) – `src/lib/data/social.ts`.
- Odznaky: katalog `badges` (nové odznaky = nový řádek; automatické podle `category` + `threshold`), udělení `award_badge` (interní) / `admin_award_badge`. Unikátní odznak hlídá zámek. Odebrané turbo odznak nebere.
- Trigger `turbo_after_insert`: denní série (`turbo_days`, pražský den), odznaky, Objevitel, souhrnné upozornění (jedno nepřečtené na auto/garáž; jména jen veřejných profilů).
- Garáž snů: `dream_cars` (RLS), fotky v soukromém bucketu `dream-photos`: `{owner_id}/{dream_id}/{photo_key}-{size}.{format}`.
- Migrace se dají vyzkoušet předem v paměťové databázi PGlite (náhrada `auth`/`storage` schémat) – nahrání do ostré DB (`npm run db:push`) spouští vlastník.
- Náhledy odkazů (Open Graph): `src/lib/data/share.ts` čte přes `createPublicClient()` (bez cookies = jako návštěvník) → soukromý obsah se do náhledu nedostane. Výchozí obrázek `/brand/hero.jpg`, `metadataBase` z `NEXT_PUBLIC_SITE_URL`.
- Kalendář: `src/lib/calendar.ts` (.ics + Google odkaz, testy), soubor na `/api/events/[slug]/calendar` (RLS volajícího).
- QR samolepka: `/garage/qr` (knihovna `qrcode`), QR vždy vede na ostrý web (ne localhost).
- Čas „teď“ v serverových komponentách přes pomocné funkce (`hasEnded` v `src/lib/dates.ts`) – lint zakazuje `Date.now()` přímo v renderu.
- Když po `npm run build` vývojový server hlásí `JSON.parse` chyby (500 na všech stránkách), zastav ho, smaž `.next/dev` a spusť znovu.

## Technické poznámky (Milník 5c – pořadatelé)
- Profil pořadatele `/o/<slug>` (slug z názvu přes `public.slugify`, lze změnit v `/organizer/profile`), seznam `/organizers`. Logo v soukromém bucketu `organizer-logos`: `{organizer_id}/{logo_key}-{sm|md}.{format}`.
- Sledování pořadatelů jen přes `toggle_organizer_follow`. Upozornění sledujícím vytváří trigger `events_organizer_notify` (zveřejnění, zrušení, přeplánování).
- `notifications.visible_from`: naplánované upozornění („otevřela se registrace“) RLS neukáže ani nedovolí označit jako přečtené, dokud nenastane. Při změně času registrace se přeplánuje (`schedule_registration_open` / `unschedule_registration_open`).

## Technické poznámky (Milník 5d – Crew)
- Crew: `crews` + `crew_members`; zápis jen přes funkce `create_crew` (jen Verified, 1 čekající / 3 založené), `admin_set_crew_status`, `join_crew`, `leave_crew` (zakladatel nesmí), `decide_crew_member`, `set_home_crew`. Správce = zakladatel/admin crew (`is_crew_manager`). Zakladatel mění jen popis, zaměření, vstup a obrázky (sloupcová práva).
- Unikátnost názvu: `crew_name_key` (slugify bez pomlček) + unikátní index mimo zamítnuté. Stránky `/crews`, `/crews/new`, `/c/<slug>`, `/c/<slug>/edit`, admin `/admin/crews`.
- Verified uděluje admin přepínačem v `/admin/users` (`admin_set_verified`) – do Milníku 6.
- Odznaky crew: tabulka `crew_badges`, kategorie `crew` podle počtu členů (trigger), `crew_of_month` ručně (`admin_award_crew_badge`, zatím bez UI). Obrázky v bucketu `crew-images`.
- Horní lišta má 4 odkazy → plné menu od `lg`, pod tím hamburger.
- Crew jako pořadatel: `organizers.crew_id` (pořadatel = člověk NEBO crew). `my_organizer_ids()` zahrnuje crew, kde je uživatel zakladatel/správce. Výběr spravovaného pořadatele: cookie `elitez_organizer` (`src/lib/organizer/current.ts`, akce `switchOrganizer`) – `getMyOrganizer()` vrací ten vybraný.
- Přístup eventu `crew_only`: RLS `events: read visible` jen pro aktivní členy (`is_organizer_crew_member`), trigger `events_check_crew_only` (jen crew-pořadatel) a `event_registrations_check_crew_only` (přihláška jen člen). Upozornění: `event_audience` = sledující (veřejné/Verified eventy) + členové crew.
- Žádost o pořádání: `request_crew_organizer`, schválení `admin_set_crew_organizer` (v `/admin/crews`).

## Technické poznámky (připomínky testerů, překlady)
- Nahrávání obrázků: `loadImage` má zálohu přes `<img>`; chyby rozlišuje `classifyUploadError` (`src/lib/images/upload-error.ts`) → texty `Upload.*` (heic, format, size, network, permission, server) a detail do konzole.
- Dlouhé formuláře: tlačítko v `StickyActions` (přilepené dole) a po přesměrování `?saved=1` + `SavedNotice`.
- Nepovinné `DateTimeField` (bez `required`) mají tlačítko × pro smazání (Safari neumí vymazat datum).
- Překlady: DeepL (`DEEPL_API_KEY`, jen server; klíč končící `:fx` = bezplatné API). Mezipaměť `translations` (jen service_role, klíč = sha256 textu + cílový jazyk). `translateTexts` v `src/lib/translate/index.ts`; `needsTranslation` přeskočí text už v jazyce čtenáře. Eventy se překládají automaticky (`?original=1` = originál), auta a profily tlačítkem (`Translatable`/`TText`, akce `translateContent` s RLS volajícího). Bez klíče se nic nepřekládá a tlačítko se nezobrazí.
- Spolupořadatelé: tabulka `organizer_members`; přidává/odebírá jen vlastník (`is_organizer_owner`: člověk-pořadatel, správce crew-pořadatele, admin) funkcemi `add_organizer_member` (podle uživatelského jména) / `remove_organizer_member` (i sám sebe). `my_organizer_ids()` je zahrnuje → plná správa eventů. UI: sekce v `/organizer/profile`.
- Správce crew jmenuje jen zakladatel (`set_crew_member_role`), UI u členů na `/c/<slug>`.
- Pravidla úložiště: v poddotazu nad tabulkou se sloupcem `name` (crews, organizers) VŽDY psát `storage.foldername(objects.name)` – jinak se `name` vezme z té tabulky (byla to chyba u obrázků crew a log pořadatelů).
- Sociální sítě: sloupce `website_url`, `instagram_url`, `facebook_url`, `tiktok_url`, `youtube_url` u `profiles`, `organizers`, `crews`. Formulář `SocialFields`, zobrazení `SocialLinks`, čtení z formuláře `parseSocialFields` (`@jmeno` → celý odkaz přes `normalizeSocial`).
- Sociální sítě i u `events` (formulář eventu, ikonky pod hlavičkou eventu).
- Smazání pořadatele: `delete_organizer` (vlastník/správce crew/admin, jen bez eventů); logo maže server admin klíčem (pravidla úložiště to po smazání už nedovolí). UI dole v `/organizer/profile`.
- Mazání potvrzuj přímo na stránce (dvoukrokové tlačítko), ne `window.confirm` – mobilní prohlížeče v aplikacích a PWA ho umí potichu blokovat (sen se na mobilu nedal smazat).
- Patička a `/register` hlídají přihlášení (přihlášený nevidí „Přidat se ke klubu“, z registrace jde do `/account`).

## Technické poznámky (CREATOR – část 1)
- `profiles.is_creator`, `creator_skills` (photo/video/drone), `cover_key`/`cover_format`. Cover: `CoverUploader`, akce `setProfileCover` (`src/lib/portfolio/actions.ts`).
- Portfolio: tabulka `portfolio_items` (fotka nebo video odkazem; přidat smí jen Creator – RLS), limity triggerem (300 prací, 12 připíchnutých). Uživatel mění jen popisek, připíchnutí a náhled (sloupcová práva).
- Úložiště `profile-media` (soukromé): `{user_id}/cover/…` a `{user_id}/portfolio/{item_id}/{key}-{size}.{format}`; čtení = profil je vidět.
- Videa: `src/lib/portfolio/video.ts` (`parseVideoUrl`, `videoEmbed`, testy) – YouTube (nocookie), Instagram, TikTok, Vimeo; krátké odkazy vm.tiktok.com jen ven. Přehrávač až po klepnutí (`PortfolioGallery`).
- Data `listPortfolio(owner, "featured" | "archive" | "all")` (`src/lib/data/portfolio.ts`), prvních 12 = profil. Nahrávání více velikostí: `uploadVariants` (`src/lib/images/upload-variants.ts`).

## Technické poznámky (CREATOR – část 2, média na eventu)
- `events.media_enabled`, `events.media_capacity` (null = bez limitu). Formulář: `MediaFields` (`media_enabled`, `media_limit`, `media_capacity`).
- Tabulka `event_media_requests` (stav pending/approved/rejected/cancelled). Aplikace NEZAPISUJE přímo – funkce `request_media` (jen Creator s username), `cancel_media_request`, `decide_media_request` (pořadatel; limit → chyba `media_full`, zámek eventu). Chyby → `MediaErrors` v překladech.
- Veřejný seznam schválených: `event_media_list` (jen veřejné profily, bez kontaktů, jen u eventu, který čtenář smí vidět). Upozornění `media_approved` / `media_rejected` (jen v aplikaci, ne e-mail).
- Žádost o akreditaci: trigger `event_media_requests_notify` → creator dostane `media_request_received` (i e-mail), správci pořadatele `media_requested` (odkaz `/organizer/events/[id]#media`).
- UI: `src/components/media/` – `MediaSection` (detail eventu), `MediaRequestBox`, `OrganizerMediaList` (karta Média v `/organizer/events/[id]`), `MyMediaRequests` (Moje registrace). Data `src/lib/data/media.ts`, akce `src/lib/media/actions.ts`.

## Technické poznámky (povinný souhlas s propagací)
- `profiles.promo_consent_at` / `promo_consent_version` – uživatel je nemůže měnit přímo. Registrace posílá `promo_consent_version` v údajích (trigger `handle_new_user` ho zapíše), stávající člen přes `accept_promo_consent`.
- Verze textu: `PROMO_CONSENT_VERSION` v `src/lib/consent.ts` – při změně znění zvyš verzi → všichni souhlasí znovu.
- Okno pro stávající členy: `PromoConsentGate` v `src/app/[locale]/layout.tsx` (na `/privacy` se nezobrazí, jde se odhlásit).

## Technické poznámky (spolupořádání eventů)
- Tabulka `event_cohosts` (event × pořadatel, stav pending/accepted/declined, `invited_by_host` = kdo začal). Zápis jen funkcemi `request_event_cohost` (spolupořadatel), `invite_event_cohost` (hlavní, podle slugu), `decide_event_cohost` (potvrzuje vždy strana, která nezačala), `remove_event_cohost`. Protistrana už čekající → okamžité potvrzení.
- Spolupořadatel nemá žádná práva na správu eventu (`my_organizer_ids` ani `is_event_organizer` se nemění). Potvrzené řádky čte kdokoli, kdo vidí event.
- Upozornění: `cohost_request` / `cohost_invite` / `cohost_accepted` správcům (`organizer_manager_ids`), po potvrzení `notify_cohost_audience` (sledující + členové crew, bez duplicit).
- UI: `src/components/cohosts/` – `HostCohostPanel` (správa eventu), `EventCohostBox` (detail eventu pro správce jiných pořadatelů), `MyCohosting` (sekce v `/organizer`). Profil pořadatele zahrnuje i spolupořádané eventy (`listPublicEvents(organizerId)`).

## Technické poznámky (CREATOR 3a – galerie eventu, označení)
- `portfolio_items.event_id` / `vehicle_id` (creator mění sám), `hidden_in_event` (jen pořadatel funkcí `set_event_photo_hidden`). Trigger `portfolio_items_check_tags`: event jen se schválenou akreditací (`not_event_media`), auto jen veřejné (`vehicle_unavailable`); `portfolio_items_notify_tag` → upozornění `vehicle_tagged`. Majitel auta odebírá `untag_vehicle_photo`.
- Fotky pořadatele: tabulka `event_photos` (RLS: zápis/mazání jen pořadatel eventu, čtení kdo vidí event, limit 300), úložiště `event-gallery` `{event_id}/{photo_id}/{key}-{size}.{format}`.
- Čtení: `event_media_works` (práce médií v galerii, skryté vidí jen pořadatel; pomocná `event_is_visible`), `vehicle_creator_works`. Data `src/lib/data/gallery.ts`, akce `src/lib/gallery/actions.ts`, UI `src/components/gallery/` + `TagEditor` v portfoliu. `PortfolioGallery` umí autora (`credit`).
- POZOR: `event_cohosts` (primární klíč event_id + organizer_id) je pro Supabase spojovací tabulka events↔organizers → vnoření `organizers(...)` z `events` je nejednoznačné a dotaz SKONČÍ CHYBOU (zmizely všechny eventy z webu). Vždy psát `organizers!events_organizer_id_fkey(...)`. Totéž hlídej u každé nové tabulky se složeným klíčem ze dvou cizích klíčů.

## Technické poznámky (CREATOR 3b – turba na portfoliu)
- `turbos.portfolio_item_id` (třetí typ cíle; `turbos_one_target`). `toggle_turbo(p_photo_id, p_profile_id, p_portfolio_item_id)` – právě jeden cíl. Upozornění klíč `portfolio` (`target: "portfolio"`). Počty `portfolio_turbo_stats` / `getPortfolioTurbos`.
- Statistiky garáže a žebříček garáží filtrují `profile_id is not null or vehicle public` → turba portfolia se tam nepočítají (záměr); odznaky a žebříček fanoušků ano.
- `PortfolioGallery` prop `turbo` (mode, viewerId, initial); u práce `turboable` a `ownerId` (vlastní práce = jen počet).

## Technické poznámky (pozvánka pro testery)
- Landing page `src/app/[locale]/invite/page.tsx` (texty `Welcome`), komponenty `src/components/welcome/` (`CarMarquee` – CSS `.marquee-track`, `TurboDemo` – jen ukázka, nic neukládá). Krátká adresa `/invite` přesměruje podle jazyka prohlížeče.
- Odznak `beta_tester` (trigger `profiles_beta_tester` → `award_badge`). Při spuštění ho vypni `badges.active = false` – kdo ho má, tomu zůstane (Síň slávy čte získané odznaky bez ohledu na `active`).

## Technické poznámky (připomínky testerů – 3. kolo)
- E-mailové šablony (`supabase/templates/`) mají odkaz `https://www.elitezclub.eu/auth/confirm?token_hash={{ .TokenHash }}&type=…&next=…` místo `{{ .ConfirmationURL }}` – funguje i v jiném prohlížeči, než kde začala registrace (PKCE kód to neumí). Route `/auth/confirm` umí obojí.
- `vehicles.proud_of` (≤300), `vehicles.highlighted` (srdcovka, akce `setVehicleHighlighted`), kategorie `performance`, `drift`, úprava `exhaust`. Úprava položky `updateVehicleMod`.
- `ShowMoreGrid` (`src/components/ui/show-more.tsx`) – prvních N položek + „Ukázat další (#)“; `PortfolioGallery collapsed` = 1 řádek + Rozbalit. `VEHICLE_GRID` = třídy mřížky aut.

## Technické poznámky (rychlost)
- Podepisování souborů je v `src/lib/storage-sign.ts` (`signFiles`, jen server); `src/lib/storage.ts` má jen cesty a názvy úložišť (importují ho i klientské komponenty).
- `signFiles` podepíše nejdřív jako nepřihlášený návštěvník a takový (veřejný) odkaz znovu používá 30 min → prohlížeč fotky nestahuje znovu. Soukromé soubory podepíše klient uživatele, bez mezipaměti. Platnost odkazů 90 min.
- Malé náhledy brát ve velikosti `sm` (žebříček, mřížka portfolia). Úvodní fotka přes `next/image` (AVIF/WebP podle displeje).
- Místo „Načítám…“ na veřejných stránkách `SkeletonGrid` / `SkeletonDetail` (`src/components/ui/skeleton.tsx`).
- Event na mobilu: přilepená lišta `StickyRegisterBar` (jen když je box `#registrace` pod obrazovkou).
- Tlačítko „Přeložit“: `needsTranslation` u nejistého jazyka a krátkého textu (méně než 5 slov) vrací false; u auta se posuzují všechny texty dohromady.
- Server (funkce Vercelu) běží ve Frankfurtu `fra1` (`vercel.json` → `regions`) vedle databáze Supabase (eu-central-1). Bez toho běžel v USA a každý dotaz přeletěl Atlantik.

## Technické poznámky (registrace – vychytání, SPEC 5.1k)
- `events.min_photos` (kontrola v `register_for_event` → chyba `not_enough_photos`), `events.auto_approve` (přihláška rovnou `approved`; trigger pak posílá `registration_approved`, ne „přijato“).
- Informace pro schválené: tabulka `event_participant_info` (RLS: `is_approved_participant` / pořadatel). Ukládá se ve `saveEvent`, kopíruje při duplikaci, zobrazuje v `RegistrationBox` (`#ucastnici`), do e-mailu jde přes `payload.participant_info`.
- Úprava přihlášky jen funkcí `update_registration` (stav pending/waitlist, před začátkem) – UI `EditRegistration` v Moje registrace.
- Hvězdičky a koncepty rozhodnutí: tabulka `event_registration_reviews` (čte jen pořadatel; uchazeč čte svůj řádek v `event_registrations`, proto koncept NESMÍ být tam). Zápis jen `set_registration_rating`, `decide_registration` (při `events.hold_decisions` ukládá koncept; „pending“ koncept zahodí), `release_registration_decisions` (pořadí: zamítnutí, listina, schválení; kapacita). Skutečné provedení `apply_registration_decision` (interní).
- Seznam přihlášek pracuje s `effectiveStatus` (koncept, jinak stav); detail má navigaci a „Schválit a další“ podle stejného filtru (`?status&verified&sort`).
- „Doplň prosím“: sloupce `info_request/info_requested_at/info_reply/info_replied_at` v `event_registrations` (uchazeč je vidí), funkce `request_registration_info` (e-mail `registration_info_requested`) a `reply_registration_info` (upozornění správcům `registration_info_provided`). Nové hodnoty výčtu vždy v samostatné migraci (nedají se použít ve stejné transakci).
- Vlastní otázky: `event_questions` (RLS čtení přes viditelnost eventu), odpovědi `event_registrations.answers` (jsonb `{id otázky: hodnota}`), kontrola `clean_registration_answers` v `register_for_event(…, p_answers)`. Editor `QuestionsEditor` → `questions_json` → `parseQuestionsJson` (`src/lib/questions-parse.ts`, testy) → synchronizace v `saveEvent`. Formulář: pole `q_<id>` (`answersFromForm`). Export CSV má sloupec pro každou otázku.
- Potvrzení účasti: `events.confirm_days_before`, `event_registrations.attendance_confirmed_at` / `confirm_requested_at`. Okno `attendance_window_open` (DB) = `attendanceWindowOpen` (`src/lib/registration-window.ts`, testy). Člen: `confirm_attendance`, „Nepřijedu“ = `cancel_registration`. Výzvy rozesílá `send_attendance_requests` (jen service_role) v denním cronu `/api/cron/emails`.


## Technické poznámky (audit výkonu a UX, 22. 11. 2026)
- Profilovky mají malou verzi `-sm` (128 px, `avatarThumbPath`). Seznamy, žebříčky a „Turbo dali“ podepisují přes `signAvatarThumbs` (chybí-li malá, použije velkou). Starší profilovky doplnil skript `scripts/backfill-avatar-thumbs.mjs` (bez `--write` jen počítá).
- Úvodní fotky (auto, event, prohlížeč) mají `srcset` md/lg přes `photoSrcSet` (`src/lib/images/srcset.ts`) – telefon stáhne 1200 px místo 2048 px. `LightboxPhoto.medium`.
- Do prohlížeče jdou jen překlady z `CLIENT_NAMESPACES` (`src/i18n/client-namespaces.ts`). Nová část překladů použitá přes `useTranslations` → přidat sem (hlídá test `client-namespaces.test.ts`).
- Štítky na kartách eventů: `cardRegistrationBadge` (`src/lib/registration-window.ts`, testy) + `EventView.approvedCount` z `event_approved_counts` (jen počet, jen viditelné eventy s kapacitou).
- Mřížky se zkracovaným textem (`truncate`) musí mít `grid-cols-1` (jinak se na mobilu roztáhnou přes okraj).

## Technické poznámky (připomínky 15. 12. 2026)
- `events.tickets_url` (jen https) / `tickets_note` – tlačítko „Koupit vstupenky“ na stránce eventu (prodej mimo ELITEZ). `events.exhibitor_info` – zvýrazněný blok na stránce eventu i na `/e/[slug]/register`; překládá se automaticky jako ostatní texty eventu.
- `event_participant_info` má teď `body`, `body_en`, `rejection_body`, `rejection_body_en` (vše nepovinné). Trigger posílá do e-mailu obě verze (`participant_info(_en)`, `rejection_info(_en)`), `renderEmail` vybere podle jazyka příjemce; na webu `participantInfoFor(texts, locale)`.
- `decide_media_request` posílá `media_approved` / `media_rejected` i e-mailem (jen při skutečné změně stavu).
- Štítek data na kartě eventu: `eventDateBadge` (`src/lib/dates.ts`) – vícedenní „19–20 / ČVN“.
- Formulář eventu: „Najít podle adresy“ = serverová akce `geocodeAddress` (`src/lib/organizer/geocode.ts`, OpenStreetMap Nominatim, jen přihlášení) + odkaz na kontrolu v Google Mapách.
- POZOR `npm run db:types` (15. 12. 2026): generátor Supabase teď vypisuje nový formát (`ComputedFields`, funkce nad `events` jako sloupce) a build pak padá v `src/lib/data/events.ts`. Do vyřešení nové sloupce dopisuj do `database.types.ts` ručně a vygenerovaný soubor vrať (`git checkout`).

## Technické poznámky (zóny a platba – SPEC 5.1l)
- Tabulky `event_zones` (čte kdo vidí event, zapisuje pořadatel) a `event_zone_texts` (texty do e-mailů; čte pořadatel `is_zone_organizer` a schválený v zóně). `event_registrations.zone_id`, `offered_zone_id`/`offered_at`/`offer_message`, `paid_at`/`paid_by`. `events.payment_required`, `event_participant_info.payment_body(_en)`.
- Kapacita zóny: `zone_is_full` v `register_for_event(…, p_zone_id)`, `apply_registration_decision` a `fill_from_waitlist` (doplňuje i při limitu jen u zóny). Veřejné počty `event_zone_counts`.
- Funkce: `set_registration_zone`, `offer_registration_zone` (null = stáhnout nabídku), `respond_zone_offer` (člen; přijetí = přesun + schválení, odmítnutí = zamítnutí bez e-mailu „zamítnuto“ – trigger přeskočí zamítnutí, které provedl sám uchazeč), `confirm_registration_payment`. Upozornění `registration_zone_offered`, `registration_offer_answered`, `registration_paid`.
- Editor zón `ZonesEditor` → `zones_json` → `parseZonesJson` (`src/lib/zones-parse.ts`, testy) → synchronizace v `saveEvent` (zónu s přihláškami nejde smazat → `zoneInUse`). Data `src/lib/data/zones.ts`, UI pořadatele `RegistrationZone`, člen `ZoneOffer`.
- Supabase vnoření `event_zones` z `event_registrations` je dvojí (zone_id, offered_zone_id) → vždy `event_zones!event_registrations_zone_id_fkey(...)`.

## Technické poznámky (nástroje admina – SPEC 5.1m)
- Ban: `profiles.banned_at` / `banned_reason` / `visibility_before_ban` (uživatel nemá právo UPDATE). `admin_set_banned` přepne profil na soukromý (trigger `profiles_keep_ban_private` nedovolí zveřejnit); přihlášení blokuje server přes Auth (`ban_duration`, `src/lib/admin/moderation.ts`). Admina ani sebe zabanovat nejde.
- `admin_delete_user` (ne admin, ne sebe, ne pořadatel s eventy → `user_has_events`; napřed smaže přihlášky, pak `auth.users` kaskádou), `admin_delete_event`, přehledy `admin_list_events`, `admin_list_organizers`. Pořadatele maže stávající `delete_organizer`.
- Úložiště po smazání čistí server admin klíčem (`removeFolder` – rekurzivně podle složek `{user_id}`, `{vehicle_id}`, `{event_id}`, `{crew_id}`, `{organizer_id}`). Databáze soubory v úložišti sama nesmaže.
- UI: `src/components/admin/moderation-buttons.tsx` (dvoukrokové potvrzení), stránky `/admin/events`, `/admin/organizers`, ban/smazání v `/admin/users`.


## Technické poznámky (připomínky 16. 12. – odpoledne)
- Mapa: MapLibre 6 hledá worker vedle sebe → po sestavení chyběl (prázdná mapa). `scripts/copy-map-worker.mjs` (predev/prebuild) ho kopíruje do `public/vendor/` (v .gitignore), `MapView` volá `setWorkerUrl`.
- Obsazenost: `event_approved_counts` zrušena, `event_zone_counts` vrací data jen pořadateli/adminovi. Karty eventů mají jen štítky „otevřená“ / „od data“.
- `event_registrations.reg_number` (VS, rok eventu ×100000 + pořadí; čítač `registration_counters`, trigger při vložení, nejde změnit), `cancelled_by` (kdo zrušil – rozlišuje upozornění `registration_cancelled_by_organizer` s e-mailem).
- Pořadatel: `organizer_cancel_registration` / `organizer_delete_registration`, `organizer_cancel_media_request` (upozornění `media_cancelled`) / `organizer_delete_media_request`. UI `RemoveActions` (`src/components/organizer/remove-actions.tsx`).
- Texty pro média: tabulka `event_media_info` (jen pořadatel), do e-mailu přes `decide_media_request` (`media_info(_en)`). Akce médií teď hned odesílají frontu e-mailů (dřív čekaly na cron).
- Formátování: `src/lib/richtext.ts` (`parseRich`, `stripRich`, `richToEmailHtml`, testy), zobrazení `RichText`, pole `RichTextareaField`. Uživatelské texty pořadatele zobrazuj přes `RichText`, do náhledů/kalendáře `stripRich`.

## Technické poznámky (audit 21. 12. 2026)
- Žebříčky: `SITE.leaderboardPeriods = false` → vše od začátku, bez přepínače období, „Nejoblíbenější auto“ na úvodu.
- `getCurrentUser()` je obalené `cache()` (jedno volání Auth na načtení stránky). V datových funkcích NEvolat `supabase.auth.getUser()` přímo, vždy `getCurrentUser()`.
- Bezpečnostní hlavičky v `next.config.ts` (`X-Frame-Options: DENY` – web nejde vložit do iframe).
- `submit_feedback`: nepřihlášení max 30/h, e-mail adminům max 10 připomínek/h (zbytek jen v `/admin`).
- Zbývá (nízká priorita): `profiles` ukazuje návštěvníkům sloupec `role`; překlad tlačítkem jde i bez přihlášení (spotřeba DeepL); `leaderboard_*` počítají celou tabulku turb (při růstu přepsat / cachovat); pravidla „organizer reads applicants“ volají funkci pro každý řádek.

## Technické poznámky (přihlášení v anonymním okně, 22. 12. 2026)
- `signOut({ scope: "local" })` – odhlášení platí jen pro daný prohlížeč. Výchozí rozsah Supabase je `global` (odhlásí účet na všech zařízeních).
- Připomínka „přihlášení se přeneslo mezi anonymním a běžným oknem“ se nepodařilo zopakovat (izolovaný test s oddělenými cookies, 1500 souběžných požadavků více uživatelů). Přihlášení nikdy neukládej do proměnné modulu ani do sdílené mezipaměti.

## Technické poznámky (připomínky 22. 12. 2026)
- `cn()` třídy jen spojuje (není to tailwind-merge). Dvě kolidující třídy (`bg-white/5` + `bg-accent`) rozhodne pořadí v CSS, ne pořadí v kódu → barvy varianty vždy NAHRAĎ, nepřidávej (kvůli tomu nebylo dané turbo nikdy žluté).
- Poměr stran u náhledu: rodič `relative aspect-square overflow-hidden`, obrázek `absolute inset-0 h-full w-full object-cover`. Bez `overflow-hidden` fotka na výšku box roztáhne.
- Pořadí aut: `vehicles.sort_order` (null = nezařazené, až za seřazenými), ukládá `reorder_vehicles(uuid[])` (security invoker, jen vlastní auta). UI `VehicleOrder` v `/garage`.
- Heslo: `PasswordField` (oko), druhé pole `password_confirm` se kontroluje na serveru v `signUp` i `updatePassword`.
