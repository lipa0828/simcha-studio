/** Authentic chasidish invitation copy. Loshon Kodesh is `chassidish`; Yiddish is `yi`. */

function quad(chassidish, ashkenaz, short, yi) {
  return { chassidish, ashkenaz, short, yi };
}

function same(text) {
  return quad(text, text, text, text);
}

const bh = same("ב״ה");
const place = same("{place}\n{address}");
const free = same("{free1}");
const joy = "מיט גרויס פרייד";
const yiOpen = "מיט גרויס לויב און דאנק צום אייבערשטן\nאיך בין מכבד אלע קרובים ידידים ומכירים\nצו קומען זיך מיטפרייען ביי מיין שמחה";

function sign(close, honor = "ר׳") {
  return quad(
    `${close}\n{father}\nבן ${honor} {av} הי״ו\nחתן ${honor} {mechutan} הי״ו`,
    `${close}\n{father}\nבן ${honor} {av} הי״ו`,
    "{father}",
    `${joy}\n{father}\nבן ר׳ {av} הי״ו\nחתן ר׳ {mechutan} הי״ו`,
  );
}

function body(full, yi) {
  const shortAshkenaz = full.split("\n").slice(0, 2).join("\n");
  return quad(full, shortAshkenaz, "", yi);
}

const boy = "ברוב שבח והודאה להשי״ת\nבשמחת הולדת בני למזל טוב\nאתכבד בזה להזמין את כל קרובי ידידי ומכירי\nלבוא להשתתף בשמחת";
const girl = "ברוב שבח והודאה להשי״ת\nבשמחת הולדת בתי למזל טוב\nאתכבד בזה להזמין את כל קרובי ידידי ומכירי\nלבוא להשתתף בשמחת";
const vachBoy = "ברוב שבח והודאה להשי״ת\nבשמחת הולדת בני למזל טוב\nאתכבד בזה להזמין את כל\nמע״כ לבוא להשתתף בשמחת";
const hosts = "ברוב שבח והודאה להשי״ת\nהננו בזה להזמין את כבוד קרובינו ידידינו ומכירינו\nלבוא ולהשתתף בשמחת נישואי בנינו";
const shevaHosts = "ברוב שבח והודאה להשי״ת\nהננו בזה להזמין את כל קרובינו ידידינו ומכירינו\nלבוא ולהשתתף בשמחת";
const circle = "ברוב שבח והודאה להשי״ת\nהננו בזה להתכבד את כל קרובי ידידי ומכירי\nלבוא ולהשתתף בשמחתי אצל";

export const INVITATION = {
  "shalom-zachor": {
    kicker: bh,
    title: same("שלום זכר"),
    body: body(boy, `${yiOpen}\nפון הולדת בני למזל טוב`),
    detail: quad("שתתקיים אי״ה {parsha}", "ליל {parsha}", "{parsha}", "וואס וועט פארקומען אי״ה\nליל {parsha}"),
    place: quad("בבית {place}\n{address}", "{place}\n{address}", "{place}", "אין שטוב {place}\n{address}"),
    names: sign("המצפה לקבל פניכם באהבה", "מו״ה"),
    free,
  },
  "vach-nacht": {
    kicker: bh,
    title: same("וואך נאכט"),
    body: body(vachBoy, `${yiOpen}\nפון וואך נאכט און קריאת שמע`),
    detail: quad("שתתקיים אי״ה {parsha}", "{parsha}", "{parsha}", "וואס וועט פארקומען אי״ה\n{parsha}"),
    place,
    names: sign("המצפה לקבל פניכם"),
    free,
  },
  bris: {
    kicker: bh,
    title: same("ברית מילה"),
    body: body(vachBoy, `${yiOpen}\nצום ברית פון מיין זון\nשיכנס לבריתו של אברהם אבינו`),
    detail: quad("שתתקיים אי״ה למחרתו\n{time}", "למחרתו\n{time}", "{time}", "וואס וועט פארקומען אי״ה למחרתו\n{time}"),
    place,
    names: sign("המצפה לקבל פניכם"),
    free,
  },
  "pidyon-haben": {
    kicker: bh,
    title: same("פדיון הבן"),
    body: body("ברוב שבח והודאה להשי״ת\nבשמחת פדיון בני הבכור למזל טוב\nאתכבד בזה להזמין את כל קרובי ידידי ומכירי\nלבוא להשתתף בשמחת", `${yiOpen}\nצום פדיון הבן פון מיין בכור`),
    detail: quad("שתתקיים אי״ה ביום {hebrewDate}\n{time}\nכהן {kohen}", "{hebrewDate}\n{time}", "{hebrewDate}", "וואס וועט פארקומען אי״ה\n{hebrewDate}\n{time}"),
    place,
    names: sign("המצפה לקבל פניכם"),
    free,
  },
  kiddush: {
    kicker: bh,
    title: same("קידושא רבא"),
    body: body(girl, `${yiOpen}\nפון הולדת בתי למזל טוב`),
    detail: quad("שיתקיים אי״ה {parsha}\nלאחר התפילה", "{parsha}\nלאחר התפילה", "{parsha}", "וואס וועט פארקומען אי״ה\n{parsha}\nנאך דאווענען"),
    place: quad("בבית המדרש {shul}\n{address}", "{shul}\n{address}", "{shul}", "אין בית המדרש {shul}\n{address}"),
    names: sign("המצפה לקבל פניכם"),
    free,
  },
  upsherin: {
    kicker: bh,
    title: same("שמחת האפשערן"),
    body: body("ברוב שבח והודאה להשי״ת\nבהגיע בני יקירי {child} נ״י לגיל שלש\nאתכבד בזה להזמין את כל קרובי ידידי ומכירי\nלבוא להשתתף בשמחת", `${yiOpen}\nאז מיין זון {child} נ״י איז געווארן דריי יאר`),
    detail: quad("שתתקיים אי״ה {parsha}", "{parsha}", "{hebrewDate}", "וואס וועט פארקומען אי״ה\n{parsha}"),
    place: quad("באולם {place}\n{address}", "{place}\n{address}", "{place}", "אין זאל {place}\n{address}"),
    names: sign("המצפה לקבל פניכם"),
    free,
  },
  "bar-mitzvah": {
    kicker: bh,
    title: same("סעודת בר מצוה"),
    body: body("ברוב שבח והודאה להשי״ת\nבהגיע בני יקירי הבה״ח {child} נ״י לעול תורה ומצות\nאתכבד בזה להזמין את כל קרובי ידידי ומכירי\nלבוא להשתתף בשמחת", `${yiOpen}\nאז מיין זון הבה״ח {child} נ״י איז געווארן בר מצוה`),
    detail: quad("שתתקיים אי״ה {parsha}\nקבלת פנים {time}", "{parsha}\n{time}", "{hebrewDate}", "וואס וועט פארקומען אי״ה\n{parsha}\nקבלת פנים {time}"),
    place: quad("באולם {place}\n{address}", "{place}\n{address}", "{place}", "אין זאל {place}\n{address}"),
    names: sign("המצפה לקבל פניכם באהבה", "מו״ה"),
    free,
  },
  tenoyim: {
    kicker: bh,
    title: same("מסיבת התנאים"),
    body: body(circle, `${yiOpen}\nביי די תנאים`),
    detail: quad("לרגל ארוסי בני החתן הבה״ח {chosson} נ״י\nעב״ג הכלה {kallah} תחי׳\nבת מחותני מו״ה {mechutan} הי״ו\nיתקיים אי״ה {parsha}", "החתן {chosson} נ״י\nהכלה {kallah} תחי׳\n{hebrewDate}", "{chosson}\n{kallah}", "לכבוד ארוסי בני החתן {chosson} נ״י\nעב״ג הכלה {kallah} תחי׳\nוואס וועט פארקומען אי״ה {parsha}"),
    place: quad("באולם {place}\n{address}", "{place}\n{address}", "{place}", "אין זאל {place}\n{address}"),
    names: sign("המצפה לקבל פניכם באהבה", "מו״ה"),
    free,
  },
  vort: {
    kicker: bh,
    title: same("סעודת הווארט"),
    body: body(circle, `${yiOpen}\nביים ווארט`),
    detail: quad("לרגל ארוסי בני החתן הבה״ח {chosson} נ״י\nעב״ג הכלה {kallah} תחי׳\nיתקיים אי״ה {parsha}", "{chosson} נ״י\n{kallah} תחי׳\n{hebrewDate}", "{chosson}\n{kallah}", "וואס וועט פארקומען אי״ה\n{parsha}"),
    place,
    names: sign("המצפה לקבל פניכם באהבה", "מו״ה"),
    free,
  },
  lchaim: {
    kicker: bh,
    title: same("שמחת הלחיים"),
    body: body("ברוב שבח והודאה להשי״ת\nלרגל ארוסי בני החתן הבה״ח {chosson} נ״י\nאתכבד בזה להזמין את כל קרובי ידידי ומכירי\nלבוא להשתתף בשמחת", `${yiOpen}\nביים לחיים לכבוד דעם שידוך`),
    detail: quad("עב״ג הכלה {kallah} תחי׳\nיתקיים אי״ה {parsha}", "{kallah}\n{hebrewDate}", "{hebrewDate}", "וואס וועט פארקומען אי״ה\n{hebrewDate}"),
    place,
    names: sign("המצפה לקבל פניכם באהבה", "מו״ה"),
    free,
  },
  bavarfen: {
    kicker: bh,
    title: same("שמחת הבאווארפן"),
    body: body("ברוב שבח והודאה להשי״ת\nלרגל נישואי בני החתן הבה״ח {chosson} נ״י\nאתכבד בזה להזמין את כל קרובי ידידי ומכירי\nלשמחת האויפרוף והקידוש", `${yiOpen}\nצום אויפרוף און קידוש\nלכבוד מיין זון החתן {chosson} נ״י`),
    detail: quad("{parsha}", "{parsha}", "{parsha}", "{parsha}"),
    place: quad("בבית המדרש {shul}\n{address}", "{shul}\n{address}", "{shul}", "אין בית המדרש {shul}\n{address}"),
    names: sign("המצפה לקבל פניכם", "מו״ה"),
    free,
  },
  wedding: {
    kicker: bh,
    title: same("שמחת הנישואין"),
    body: body(hosts, "מיט גרויס לויב און דאנק צום אייבערשטן\nמיר לאדן איין אונזערע קרובים ידידים ומכירים\nזיך מיטפרייען ביי דער חתונה פון אונזער זון"),
    detail: quad("החתן הבה״ח {chosson} נ״י\nעב״ג הכלה {kallah} תחי׳\nשתתקיים אי״ה {parsha}\nקבלת פנים {time}", "החתן {chosson} נ״י\nהכלה {kallah} תחי׳\n{hebrewDate}\n{time}", "{chosson}\n{kallah}", "החתן {chosson} נ״י\nעב״ג הכלה {kallah} תחי׳\nוואס וועט פארקומען אי״ה {parsha}\nקבלת פנים {time}"),
    place: quad("באולם {place}\n{address}", "{place}\n{address}", "{place}", "אין זאל {place}\n{address}"),
    names: quad("המצפים לקבל פניכם באהבה\n{father}\nבן מו״ה {av} הי״ו\nחתן מו״ה {mechutan} הי״ו", "המצפים לקבל פניכם באהבה\n{father}", "{father}", `${joy}\n{father}\nבן ר׳ {av} הי״ו\nחתן ר׳ {mechutan} הי״ו`),
    free,
  },
  "sheva-brachos": {
    kicker: bh,
    title: same("סעודת שבע ברכות"),
    body: body(shevaHosts, "מיט גרויס לויב און דאנק צום אייבערשטן\nמיר לאדן איין אלע קרובים ידידים ומכירים\nזיך מיטפרייען ביי דער סעודה"),
    detail: quad("לכבוד החתן {chosson} נ״י והכלה {kallah} תחי׳\nשתתקיים אי״ה {parsha}", "{chosson}\n{kallah}\n{hebrewDate}", "{chosson}\n{kallah}", "לכבוד החתן {chosson} נ״י און די כלה {kallah} תחי׳\nוואס וועט פארקומען אי״ה {parsha}"),
    place,
    names: quad("המצפים לקבל פניכם באהבה\n{father}", "{father}", "{father}", `${joy}\n{father}`),
    free,
  },
  "shabbos-schedule": {
    kicker: bh,
    title: same("שבת שבע ברכות"),
    body: quad(
      "הדלקת נרות {time}\nמנחה וקבלת שבת\nסעודת ליל שבת\nשחרית\nקידושא רבא\nמנחה וסעודה שלישית\nמעריב והבדלה",
      "הדלקת נרות {time}\nמנחה וקבלת שבת\nשחרית\nקידושא רבא",
      "הדלקת נרות {time}\nשחרית",
      "הדלקת נרות {time}\nמנחה וקבלת שבת\nסעודת ליל שבת\nשחרית\nקידושא רבא\nמנחה וסעודה שלישית\nמעריב והבדלה",
    ),
    detail: same("{parsha}"),
    place: quad("{shul}\n{address}", "{shul}\n{address}", "{address}", "{shul}\n{address}"),
    names: same("{free1}"),
    free,
  },
  chanukah: {
    kicker: bh,
    title: quad("מסיבת חנוכה", "סעודת חנוכה", "הדלקת נרות", "א פרייליכן חנוכה"),
    body: body("ברוב שבח והודאה להשי״ת\nאתכבד בזה להזמין את כל קרובי ידידי ומכירי\nלבוא ולהשתתף בשמחת הדלקת נרות חנוכה", `${yiOpen}\nביי הדלקת נרות חנוכה\nא פרייליכן חנוכה`),
    detail: quad("זמני הדלקת נר חנוכה\n{hebrewDate}\n{time}", "{hebrewDate}\n{time}", "{time}", "זמני הדלקת נר חנוכה\n{hebrewDate}"),
    place,
    names: sign("המצפה לקבל פניכם"),
    free,
  },
  purim: {
    kicker: bh,
    title: same("סעודת פורים"),
    body: body("ברוב שבח והודאה להשי״ת\nאתכבד בזה להזמין את כל קרובי ידידי ומכירי\nלבוא ולהשתתף בשמחת סעודת פורים", `${yiOpen}\nביי דער סעודת פורים`),
    detail: quad("{hebrewDate}\n{time}", "{hebrewDate}", "{hebrewDate}", "{hebrewDate}\n{time}"),
    place,
    names: sign("המצפה לקבל פניכם"),
    free,
  },
  "yom-tov": {
    kicker: bh,
    title: same("סעודת יום טוב"),
    body: body("ברוב שבח והודאה להשי״ת\nאתכבד בזה להזמין את כל קרובי ידידי ומכירי\nלבוא ולהשתתף בסעודת יום טוב", `${yiOpen}\nביי דער סעודת יום טוב`),
    detail: quad("{hebrewDate}\n{time}", "{hebrewDate}", "{hebrewDate}", "{hebrewDate}\n{time}"),
    place,
    names: sign("המצפה לקבל פניכם"),
    free,
  },
};

export const CATEGORY_FIELDS = {
  "shalom-zachor": ["family", "father", "mother", "av", "mechutan", "parsha", "time", "place", "address", "free1"],
  "vach-nacht": ["family", "father", "mother", "av", "mechutan", "parsha", "hebrewDate", "time", "place", "address", "sandak", "free1"],
  bris: ["family", "father", "mother", "av", "mechutan", "hebrewDate", "time", "place", "address", "sandak", "mohel", "free1"],
  "pidyon-haben": ["family", "father", "mother", "av", "mechutan", "child", "hebrewDate", "time", "place", "address", "kohen", "free1"],
  kiddush: ["family", "father", "mother", "av", "mechutan", "child", "parsha", "time", "shul", "place", "address", "free1"],
  upsherin: ["family", "father", "mother", "av", "mechutan", "child", "parsha", "hebrewDate", "time", "place", "address", "free1"],
  "bar-mitzvah": ["family", "father", "mother", "av", "mechutan", "child", "parsha", "hebrewDate", "time", "shul", "place", "address", "free1"],
  tenoyim: ["family", "father", "av", "mechutan", "chosson", "kallah", "parsha", "hebrewDate", "time", "place", "address", "free1"],
  vort: ["family", "father", "av", "mechutan", "chosson", "kallah", "parsha", "hebrewDate", "time", "place", "address", "free1"],
  lchaim: ["family", "father", "av", "mechutan", "chosson", "kallah", "parsha", "hebrewDate", "time", "place", "address", "free1"],
  bavarfen: ["family", "father", "av", "mechutan", "chosson", "kallah", "parsha", "time", "shul", "address", "free1"],
  wedding: ["family", "father", "av", "mother", "mechutan", "mechutenes", "chosson", "kallah", "parsha", "hebrewDate", "time", "place", "address", "free1"],
  "sheva-brachos": ["family", "father", "chosson", "kallah", "parsha", "hebrewDate", "time", "place", "address", "free1"],
  chanukah: ["family", "father", "av", "mechutan", "hebrewDate", "time", "place", "address", "free1"],
  purim: ["family", "father", "av", "mechutan", "hebrewDate", "time", "place", "address", "free1"],
  "yom-tov": ["family", "father", "av", "mechutan", "hebrewDate", "time", "place", "address", "free1"],
  "shabbos-schedule": ["shul", "parsha", "hebrewDate", "time", "place", "address", "free1"],
};

export const INVITATION_RULES = [
  "Write invitation wording the way a chasidish tzetel is written. Never use modern Israeli phrasing such as נשמח לראותכם, הצטרפו אלינו, בואו לשמוח, or אנו שמחים להזמין אתכם.",
  "Loshon Kodesh opens with ב״ה, then ברוב שבח והודאה להשי״ת, then אתכבד בזה להזמין את כל קרובי ידידי ומכירי לבוא להשתתף בשמחת.",
  "Vach Nacht and Bris use מע״כ in that invitation. Titles: וואך נאכט, ברית מילה, שלום זכר, קידושא רבא, שמחת האפשערן, סעודת בר מצוה, מסיבת התנאים, שמחת הבאווארפן, שמחת הנישואין, סעודת שבע ברכות, שבת שבע ברכות.",
  "The date line is שתתקיים אי״ה. A bris the next morning is שתתקיים אי״ה למחרתו. Sign off המצפה לקבל פניכם, the name, בן ר׳ … הי״ו or בן מו״ה … הי״ו, and חתן ר׳ … הי״ו. A couple signs המצפים.",
  "Yiddish is chasidish, not YIVO: מיט גרויס לויב און דאנק צום אייבערשטן, איך בין מכבד אלע קרובים ידידים ומכירים, צו קומען זיך מיטפרייען ביי מיין שמחה, וואס וועט פארקומען אי״ה, מיט גרויס פרייד.",
  "Sample names stay heimish: חיים צבי, משה חיים, יעקב יוסף, שלמה דוד, מרים אסתר, משפחת שטערן. Do not invent stiff placeholder prose.",
].join(" ");
