import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { escapeHtml, fillPlaceholders, renderEmail } from "./render";

const payload = {
  name: "Honza",
  event_title: "Tuning show Trojhalí",
  event_slug: "tuning-show-trojhali-2027",
  event_starts_at: "2027-06-19T08:00:00Z",
  event_ends_at: "2027-06-20T16:00:00Z",
  event_timezone: "Europe/Prague",
  vehicle: "BMW E30",
};

describe("e-maily", () => {
  it("schválení česky obsahuje jméno, auto, termín a odkaz", () => {
    const mail = renderEmail("registration_approved", "cs", payload);
    expect(mail.subject).toBe("Jsi přijat(a) – Tuning show Trojhalí");
    expect(mail.text).toContain("Ahoj Honza");
    expect(mail.text).toContain("BMW E30");
    expect(mail.text).toContain("19.–20. 6. 2027");
    expect(mail.html).toContain("/cs/e/tuning-show-trojhali-2027");
  });

  it("schválení nese informace pro účastníky (escapované)", () => {
    const mail = renderEmail("registration_approved", "cs", {
      ...payload,
      participant_info: "Příjezd od 8:00, brána <B>",
    });
    expect(mail.text).toContain("Informace pro účastníky:\nPříjezd od 8:00, brána <B>");
    expect(mail.html).toContain("brána &lt;B&gt;");
  });

  it("žádost o doplnění obsahuje text pořadatele a odkaz na Moje registrace", () => {
    const mail = renderEmail("registration_info_requested", "cs", {
      ...payload,
      message: "Přidej prosím fotky interiéru.",
    });
    expect(mail.subject).toBe("Doplň prosím přihlášku – Tuning show Trojhalí");
    expect(mail.text).toContain("Přidej prosím fotky interiéru.");
    expect(mail.html).toContain("/cs/account/registrations");
  });

  it("potvrzení žádosti o akreditaci médií vede na event", () => {
    const mail = renderEmail("media_request_received", "cs", payload);
    expect(mail.subject).toBe("Žádost o akreditaci odeslána – Tuning show Trojhalí");
    expect(mail.text).toContain("dorazila k pořadateli");
    expect(mail.html).toMatch(/\/cs\/e\//);
  });

  it("schválení akreditace: vlastní e-mail pro média se zprávou pořadatele", () => {
    const mail = renderEmail("media_approved", "cs", { ...payload, message: "Parkuj u brány C" });
    expect(mail.subject).toBe("Akreditace schválena – Tuning show Trojhalí");
    expect(mail.text).toContain("Zpráva od pořadatele:\nParkuj u brány C");
    expect(mail.text).not.toContain("vozidlem");
  });

  it("zamítnutí akreditace", () => {
    const mail = renderEmail("media_rejected", "en", payload);
    expect(mail.subject).toBe("Accreditation – Tuning show Trojhalí");
  });

  it("informace pro účastníky: anglický příjemce dostane anglickou verzi, jinak českou", () => {
    const texts = { participant_info: "Příjezd v pátek", participant_info_en: "Arrive on Friday" };
    expect(renderEmail("registration_approved", "en", { ...payload, ...texts }).text).toContain("Arrive on Friday");
    expect(renderEmail("registration_approved", "cs", { ...payload, ...texts }).text).toContain("Příjezd v pátek");
    expect(renderEmail("registration_approved", "en", { ...payload, participant_info: "Jen česky" }).text).toContain("Jen česky");
  });

  it("zamítnutí obsahuje vlastní text pořadatele", () => {
    const mail = renderEmail("registration_rejected", "cs", { ...payload, reason: "capacity", rejection_info: "Zkus to na jaře!" });
    expect(mail.text).toContain("Zkus to na jaře!");
  });

  it("anglická verze", () => {
    const mail = renderEmail("registration_waitlist", "en", payload);
    expect(mail.subject).toBe("Waitlist – Tuning show Trojhalí");
    expect(mail.html).toContain('lang="en"');
  });

  it("zamítnutí obsahuje důvod a zprávu pořadatele", () => {
    const mail = renderEmail("registration_rejected", "cs", {
      ...payload,
      reason: "criteria",
      message: "Letos hlavně americká auta.",
    });
    expect(mail.text).toContain("Důvod: Vozidlo nesplňuje kritéria selekce");
    expect(mail.text).toContain("Letos hlavně americká auta.");
  });

  it("text od uživatelů je escapovaný (žádné vložené HTML)", () => {
    const mail = renderEmail("broadcast", "cs", {
      ...payload,
      subject: "Info",
      body: "Ahoj {jmeno}, <script>alert(1)</script>",
    });
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).toContain("Ahoj Honza, &lt;script&gt;");
    expect(escapeHtml('"a" & <b>')).toBe("&quot;a&quot; &amp; &lt;b&gt;");
  });

  it("schválení se zónou a platbou: zóna, pokyny k platbě, text zóny (anglicky pro en)", () => {
    const base = {
      ...payload,
      zone: "Hala",
      zone_info: "Vjezd branou B.",
      zone_info_en: "Enter through gate B.",
      payment_required: true,
      payment_info: "Účet 123/0100, 500 Kč",
      payment_info_en: "Account 123/0100, CZK 500",
    };
    const cs = renderEmail("registration_approved", "cs", base);
    expect(cs.text).toContain("Zóna: Hala");
    expect(cs.text).toContain("Účet 123/0100, 500 Kč");
    expect(cs.text).toContain("Vjezd branou B.");
    const en = renderEmail("registration_approved", "en", base);
    expect(en.text).toContain("Account 123/0100, CZK 500");
    expect(en.text).toContain("Enter through gate B.");
    const free = renderEmail("registration_approved", "cs", { ...base, payment_required: false });
    expect(free.text).not.toContain("Účet 123/0100");
  });

  it("nabídka jiné zóny a potvrzení platby", () => {
    const offer = renderEmail("registration_zone_offered", "cs", {
      ...payload,
      offered_zone: "Venku",
      message: "Hala je plná.",
    });
    expect(offer.text).toContain("Venku");
    expect(offer.text).toContain("Hala je plná.");
    const paid = renderEmail("registration_paid", "cs", { ...payload, zone: "Hala", zone_info: "Stavba od 7:00." });
    expect(paid.subject).toContain("Potvrzeno");
    expect(paid.text).toContain("Stavba od 7:00.");
  });

  it("číslo přihlášky (VS) a formátování pořadatele", () => {
    const mail = renderEmail("registration_approved", "cs", {
      ...payload,
      payment_required: true,
      reg_number: 2700001,
      payment_info: "Zaplať **500 Kč** do *pátku*",
    });
    expect(mail.text).toContain("variabilní symbol): 2700001");
    expect(mail.text).toContain("Zaplať 500 Kč do pátku");
    expect(mail.html).toContain("<strong>500 Kč</strong>");
    expect(mail.html).toContain("<em>pátku</em>");
  });

  it("zrušení pořadatelem a média: vlastní texty", () => {
    const cancelled = renderEmail("registration_cancelled_by_organizer", "cs", { ...payload, message: "Domluveno po telefonu" });
    expect(cancelled.text).toContain("Domluveno po telefonu");
    const rejected = renderEmail("media_rejected", "en", { ...payload, media_info: "Česky", media_info_en: "Sorry, full" });
    expect(rejected.text).toContain("Sorry, full");
    const approved = renderEmail("media_approved", "cs", { ...payload, media_info: "Vstup branou B" });
    expect(approved.text).toContain("Vstup branou B");
  });

  it("doplní {jmeno} a {event}", () => {
    expect(fillPlaceholders("Ahoj {jmeno} na {event}", "Eva", "Sraz")).toBe("Ahoj Eva na Sraz");
  });
});
