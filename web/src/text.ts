// Every word the student sees is in this file (NFR-003: all buttons and menus in Sinhala).
// English is used only for grammar examples and grammar words, which come from the lessons.
//
// TODO(si-ui): these strings were drafted by Claude. A Sinhala speaker must check
// every line before the pilot (voice agent best practices, section 7).
// TODO(hutch): Hutch must confirm the consent text and the privacy notice
// (ISD release checklist) before real students sign up.

export const t = {
  appName: "AI ගුරුවරයා",
  tagline: "ඉංග්‍රීසි ව්‍යාකරණ සිංහලෙන් ඉගෙන ගන්න",
  // ISD-004: say that the teacher is an AI and not a person
  aiNotice: "මෙම ගුරුවරයා AI එකකි. සැබෑ පුද්ගලයෙක් නොවේ.",

  // ---------- welcome, sign up and login ----------
  signup: "අලුතින් ලියාපදිංචි වන්න",
  login: "ඇතුළු වන්න",
  name: "ඔබේ නම",
  grade: "ශ්‍රේණිය",
  gradeN: (n: number) => `${n} ශ්‍රේණිය`,
  parentPhone: "දෙමාපියන්ගේ ජංගම දුරකථන අංකය",
  phoneHint: "උදා: 077 123 4567",
  parentStep: "මෙම පියවර දෙමාපියෙකු හෝ භාරකරුවෙකු සමඟ කරන්න. SMS කේතය එන්නේ ඔවුන්ගේ දුරකථනයට.",
  consent:
    "මම මෙම දරුවාගේ දෙමාපියා හෝ භාරකරු වෙමි. පහත පෞද්ගලිකත්ව නිවේදනය කියවා මම එයට එකඟ වෙමි.",
  privacyTitle: "පෞද්ගලිකත්ව නිවේදනය",
  privacyLines: [
    "අපි ගබඩා කරන්නේ දරුවාගේ නම, ශ්‍රේණිය සහ දෙමාපියන්ගේ දුරකථන අංකය පමණි.",
    "ප්‍රගතිය පෙන්වීමට ප්‍රශ්නාවලියේ පිළිතුරු සහ ලකුණු ගබඩා කරයි.",
    "කටහඬ පටිගත කිරීම් කිසිවක් ගබඩා නොකරයි.",
    "දරුවාගේ දත්ත වෙළඳ දැන්වීම් සඳහා භාවිතා නොකරයි.",
    "\"මගේ දත්ත මකන්න\" මගින් ඕනෑම වේලාවක සියලු දත්ත මකා දැමිය හැක.",
  ],
  sendCode: "SMS කේතය එවන්න",
  otpTitle: "SMS කේතය ඇතුළත් කරන්න",
  otpSentTo: (phone: string) => `${phone} අංකයට කේතයක් එව්වා.`,
  otpLabel: "කේතය",
  confirm: "තහවුරු කරන්න",
  back: "ආපසු",
  wait: "රැඳී සිටින්න...",
  pickProfile: "ඔබ කවුද?",
  addChild: "තවත් දරුවෙකු එක් කරන්න",

  // ---------- home ----------
  hello: (name: string) => `ආයුබෝවන්, ${name}!`,
  streak: (n: number) => `දින ${n}ක් අඛණ්ඩව ඉගෙන ගත්තා`,
  minutesLeft: (n: number) => `අද ඉතිරි මිනිත්තු ${n}`,
  continue: "දිගටම ඉගෙන ගන්න",
  continueHint: "නැවැත්වූ තැනින් පටන් ගන්න",
  topics: "මාතෘකා",
  lesson: "පාඩම",
  quiz: "ප්‍රශ්නාවලිය",
  noTopics: "ඔබේ ශ්‍රේණියට තවම මාතෘකා නැත.",
  dailyLimit: "අද ඉගෙනීමේ කාලය අවසන්. හෙට නැවත එන්න!",
  navHome: "මුල් පිටුව",
  navProgress: "ප්‍රගතිය",
  navSettings: "සැකසුම්",
  navStickers: "ස්ටිකර",

  // ---------- home: the learning path map (ux/ui_ux_v4.html) ----------
  homeSub: "මාවතේ ඇවිදින්න, කාසි එකතු කරන්න, නිධානය සොයා ගන්න.",
  coins: (n: number) => `කාසි ${n}`,
  stopsDone: (done: number, total: number) => `නැවතුම් ${done} / ${total}`,
  mapLabel: "ඉගෙනුම් මාවතේ සිතියම",
  // The places on the path, in order. More stops than places use them again.
  // They match the icons in Art.tsx (PLACE_COUNT). TODO(si-ui): check the last three.
  places: ["ගම", "කුඹුරු", "තේ කඳු", "දිය ඇල්ල", "වෙරළ", "පන්සල", "වැව", "වනය"],
  stopStatus: { done: "ඉවරයි", here: "ඔබ මෙතන", next: "ඉදිරියට" } as Record<string, string>,
  stopOf: (n: number, place: string) => `නැවතුම ${n} · ${place}`,
  stopAria: (n: number, place: string, topic: string, status: string, coins: string) =>
    `නැවතුම ${n}: ${place}, ${topic}. ${status}. කාසි ${coins}`,
  coinsEarnedShort: (n: number) => `${n} ලැබුණා`,
  coinsEarned: (n: number) => `කාසි ${n}ක් ලැබුණා`,
  coinsToEarn: (n: number) => `කාසි +${n}`,
  continueWalk: "දිගටම යමු",
  playAgain: "ආයෙත් කරමු",
  lockedText: (prev: string) => `${prev} ඉවර කළාම ඔබට මෙතනට එන්න පුළුවන්. දිගටම යන්න, ඔබ හොඳින් යනවා!`,
  treasure: "නිධානය",
  bigTreasure: "මහා නිධානය",
  endOfPath: "මාවතේ අවසානය",
  openMe: "මාව අරින්න!",
  finishAll: "සියල්ල ඉවර කරන්න",
  treasureOpened: "ඇරලා ඉවරයි",
  treasureAria: (status: string) => `මහා නිධානය. ${status}`,
  coinsOf: (n: number, total: number) => `කාසි ${n} / ${total}`,
  openTreasure: "නිධානය අරින්න",
  treasureHint: (n: number, coin: number) =>
    `නිධානය අරින්න නැවතුම් ${n}ම ඉවර කරන්න. ඉවර කරන හැම නැවතුමකටම කාසි ${coin}ක් ලැබෙනවා.`,

  // ---------- treasure celebration ----------
  foundTreasure: "ඔබ නිධානය සොයා ගත්තා!",
  treasureText: (n: number) => `ඔබ මුළු මාවතම ඇවිද මාතෘකා ${n}ම ඉවර කළා. ඒක ඔබේ ඉංග්‍රීසියට ලොකු පියවරක්.`,
  rewards: "ඔබේ ත්‍යාග",
  coinsFromEach: (coin: number) => `මාවතේ හැම නැවතුමකින්ම කාසි ${coin} බැගින්`,
  goldenSticker: "රන් අලියා ස්ටිකරය",
  goldenStickerText: "මුළු මාවතම ඉවර කළාට විශේෂ ස්ටිකරයක්",
  backToMap: "සිතියමට ආපසු",
  goToMap: "සිතියමට යන්න",
  seeStickers: "මගේ ස්ටිකර බලන්න",

  // ---------- stickers ----------
  stickersTitle: "මගේ ස්ටිකර",
  stickersText: "ඉගෙනුම් ඉලක්කයකට ළඟා වෙන හැම වෙලාවකම සතෙකුගේ ස්ටිකරයක් ලැබෙනවා. ඉක්මන් වෙන්න ඕනෑ නැහැ, ඒවා ඔබ ළඟම තියෙනවා.",
  collected: "එකතු කළා",
  stickerCollection: "ස්ටිකර එකතුව",
  stickersCount: (n: number, total: number) => `ස්ටිකර ${total}න් ${n}ක් එකතු කළා`,
  earned: "ලැබුණා",
  notYet: "තවම නැහැ",
  newSticker: "නව ස්ටිකරයක්!",
  // name: the sticker; goal: how to earn it; got: the line when it is earned
  stickers: {
    first_steps: { name: "පළමු පියවර", goal: "ඔබේ පළමු පාඩම ඉවර කරන්න.", got: "ඔබේ පළමු පාඩම ඉවරයි." },
    sharp_eye: { name: "තියුණු ඇස", goal: "ප්‍රශ්නාවලියක හැම පිළිතුරක්ම හරියට දෙන්න.", got: "ප්‍රශ්නාවලියේ හැම පිළිතුරක්ම හරි." },
    keep_going: { name: "දිගටම යමු", goal: "මාතෘකාවක් ආයෙත් පුහුණු වෙන්න.", got: "ඔබ මාතෘකාවක් ආයෙත් පුහුණු වුණා." },
    quiz_explorer: { name: "ප්‍රශ්න ගවේෂකයා", goal: "ඔබේ පළමු ප්‍රශ්නාවලිය ඉවර කරන්න.", got: "ඔබේ පළමු ප්‍රශ්නාවලිය ඉවරයි." },
    new_place: { name: "අලුත් තැනක්", goal: "මාවතේ අලුත් නැවතුමකට යන්න.", got: "ඔබ මාවතේ අලුත් නැවතුමකට ආවා." },
    golden: { name: "රන් අලියා", goal: "මුළු මාවතම ඇවිද නිධානය අරින්න.", got: "ඔබ නිධානය ඇරියා." },
  } as Record<string, { name: string; goal: string; got: string }>,

  // ---------- lesson and quiz ----------
  subject: "ඉංග්‍රීසි ව්‍යාකරණ",
  aiTeacher: "AI ගුරුවරයා",
  start: "අරඹන්න",
  stop: "නවත්වන්න",
  // Status under the mascot, one for each state in ux/ui_ux_v4.html
  status: {
    idle: "සූදානම් වූ විට මයික් එක ඔබන්න",
    connecting: "සම්බන්ධ වෙමින්…",
    listening: "අහගෙන ඉන්නවා…",
    thinking: "හිතනවා…",
    speaking: "කතා කරනවා…",
    right: "හරි! නියමයි.",
    try_again: "ආසන්නයි! ආයෙත් උත්සාහ කරමු.",
    unclear: "පැහැදිලිව ඇසුණේ නැහැ.",
    wrong: "කමක් නෑ, මේක ඉගෙන ගමු.",
    score: "පාඩම අවසන්!",
  } as Record<string, string>,
  earphones: "ශබ්ද ඇති තැනක නම් ඉයර්ෆෝන් භාවිතා කරන්න.",
  speakNow: "කතා කරන්න. ගුරුවරයා අහගෙන ඉන්නවා.",
  sayOrType: "පිළිතුර කියන්න, නැත්නම් පහළ ලියන්න.",
  waitLittle: "පොඩ්ඩක් ඉන්න…",
  mic: "මයික් එක",
  heard: "ඔබ කිව්වේ:",
  exampleLabel: "උදාහරණය",
  questionLabel: "ප්‍රශ්නය",
  exampleOf: (n: number, total: number) => `පියවර ${n} / ${total}`,
  questionOf: (n: number, total: number) => `ප්‍රශ්න ${n} / ${total}`,
  typeAnswer: "පිළිතුර මෙතන ලියන්න",
  send: "යවන්න",
  correctAnswer: "නිවැරදි පිළිතුර",
  unclear: "කරුණාකර නැවත කියන්න.",
  timeLeft: (min: number) => `මිනිත්තු ${min}`,
  scoreGood: "හොඳ වැඩක්. ඔබ හැම ප්‍රශ්නයක්ම උත්සාහ කළා.",
  scoreLow: "හොඳ උත්සාහයක්. තව ටිකක් පුහුණු වුණාම මේක ලේසි වෙයි.",
  nextLesson: "ඊළඟ පාඩම",
  practiseAgainShort: "ආයෙත් පුහුණු වෙමු",
  startAgain: "ආයෙත් පටන් ගමු",
  sessionOver: "සැසිය අවසන්",
  tapToHear: "ගුරුවරයාට සවන් දීමට මෙතන ඔබන්න",
  micDenied:"මයික්‍රොෆෝනයට අවසර දෙන්න. බ්‍රවුසරයේ සැකසුම් බලන්න.",
  connectFailed: "සම්බන්ධ වීමට නොහැකි වුණා. අන්තර්ජාලය බලා නැවත උත්සාහ කරන්න.",
  ended: {
    finished: "පාඩම අවසන්. හොඳ වැඩක්!",
    time_limit: "අද සැසියේ කාලය අවසන්. ඔබේ ප්‍රගතිය සුරැකුවා.",
    silence: "ඔබේ හඬ නොඇසුණු නිසා සැසිය අවසන් කළා. ප්‍රගතිය සුරැකුවා.",
    error: "කුඩා ගැටලුවක් නිසා සැසිය නතර වුණා. ප්‍රගතිය සුරැකුවා. ටික වේලාවකින් නැවත උත්සාහ කරන්න.",
    student_left: "සැසිය නැවැත්තුවා. ඔබේ ප්‍රගතිය සුරැකුවා.",
    other: "සැසිය අවසන්.",
  } as Record<string, string>,
  backHome: "මුල් පිටුවට",

  // ---------- progress ----------
  progressTitle: "මගේ ප්‍රගතිය",
  finished: "ඉවරයි",
  youAreHere: "ඔබ මෙතන",
  lessonDone: "පාඩම අවසන්",
  inProgress: "අතරමග",
  notStarted: "තවම පටන් ගෙන නැත",
  bestScore: (n: number) => `හොඳම ලකුණ ${n}%`,
  noScore: "තවම ලකුණු නැත",
  practiseAgain: "නැවත පුහුණු වන්න",
  progressEmpty: "තවම මෙතන කිසිවක් නැත",
  progressEmptyText: "ඔබේ පළමු පාඩමෙන් පසු ලකුණු මෙතන පෙන්වයි.",
  startLesson: "පාඩම අරඹන්න",

  // ---------- settings ----------
  changeGrade: "ශ්‍රේණිය වෙනස් කරන්න",
  save: "සුරකින්න",
  saved: "සුරැකුවා.",
  switchProfile: "වෙනත් ගිණුමකට මාරු වන්න",
  logout: "මෙම උපාංගයෙන් ඉවත් වන්න",
  deleteTitle: "මගේ දත්ත මකන්න",
  deleteText:
    "මෙයින් ඔබේ නම, ලකුණු සහ ප්‍රගතිය සියල්ල සදහටම මැකේ. එය ආපසු ගත නොහැක.",
  deleteSure: "ඔබට විශ්වාසද?",
  deleteConfirm: "ඔව්, සියල්ල මකන්න",
  keepData: "නැහැ, තියාගන්න",
  deleted: "ඔබේ දත්ත මකා දැමුවා.",
  aboutApp: "මෙම යෙදුම ගැන",
  theme: "පෙනුම",
  themeHint: "මේ උපාංගයේ සියලු ගිණුම් සඳහා.",
  themes: { auto: "උපාංගය අනුව", light: "එළිය", dark: "අඳුරු" } as Record<string, string>,

  // ---------- about ----------
  backToSettings: "සැකසුම් වෙත ආපසු",
  aboutTitle: "ඉංග්‍රීසි ව්‍යාකරණ ගැන",
  aboutText: "ඉංග්‍රීසි ව්‍යාකරණ සිංහලෙන්, පියවරෙන් පියවර පුහුණු වෙන්න උදව් කරන AI ගුරුවරයෙක්.",
  // ISD-004
  aliyaIsAi: "AI ගුරුවරයා AI සහායකයෙක්, සැබෑ පුද්ගලයෙක් නොවේ.",
  partners: "හවුල්කරුවන්",
  poweredBy: "සහාය",
  developedBy: "නිර්මාණය",

  // ---------- errors from the API (detail codes in backend/routes/student.py) ----------
  errors: {
    consent_required: "දෙමාපියන්ගේ එකඟතාව අවශ්‍යයි.",
    too_many_students: "එක් දුරකථන අංකයකට දරුවන් තිදෙනෙකු පමණි.",
    invalid_phone: "නිවැරදි ජංගම දුරකථන අංකයක් ඇතුළත් කරන්න.",
    no_account: "මෙම අංකයට ගිණුමක් නැත. පළමුව ලියාපදිංචි වන්න.",
    too_many_otps: "කේත වැඩි ගණනක් ඉල්ලුවා. මිනිත්තු 15කින් නැවත උත්සාහ කරන්න.",
    otp_expired: "කේතය කල් ඉකුත් වී ඇත. අලුත් කේතයක් ඉල්ලන්න.",
    otp_wrong: "කේතය වැරදියි. නැවත බලන්න.",
    not_logged_in: "නැවත ඇතුළු වන්න.",
    daily_limit: "අද ඉගෙනීමේ කාලය අවසන්. හෙට නැවත එන්න!",
    voice_not_configured: "හඬ සේවාව තවම සූදානම් නැත.",
    no_topic: "මෙම මාතෘකාව නැත.",
    network: "සම්බන්ධ වීමට නොහැක. අන්තර්ජාලය බලන්න.",
    other: "යමක් වැරදුණා. නැවත උත්සාහ කරන්න.",
  } as Record<string, string>,
};

export function errorText(code: string): string {
  return t.errors[code] ?? t.errors.other;
}
