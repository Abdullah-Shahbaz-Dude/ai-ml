import type { GeneratedRevisionPack } from "./generate";
import type { RevisionFlashcard } from "./types";

const CARDS: Omit<RevisionFlashcard, "id">[] = [
  {
    front: "What is a physical quantity?",
    back: "A measurable property of a physical system, such as mass, length, time, or force. Physics laws are written in terms of these quantities.",
    memoryHook: "If you can measure it and give it a unit, it is a physical quantity.",
    kind: "definition",
  },
  {
    front: "Distinguish base quantities from derived quantities.",
    back: "Base quantities are independent (length, mass, time). Derived quantities are defined from base quantities, such as velocity, acceleration, and force.",
    memoryHook: "Base = building blocks. Derived = built from the blocks.",
    kind: "definition",
  },
  {
    front: "What two steps are required to measure a base quantity?",
    back: "1) Choose a standard. 2) Compare the unknown with that standard so the result is a number and a unit.",
    memoryHook: "Standard first, then compare.",
    kind: "concept",
  },
  {
    front: "Name the SI base units for length, mass, and time.",
    back: "Length: metre (m). Mass: kilogram (kg). Time: second (s).",
    siUnit: "m, kg, s",
    memoryHook: "MKS: metre, kilogram, second.",
    kind: "si-unit",
  },
  {
    front: "Write the SI unit of force and express it in base units.",
    back: "The newton (N) is the SI unit of force. 1 N = 1 kg m s^-2.",
    formula: "1 N = 1 kg m s^{-2}",
    siUnit: "N",
    memoryHook: "Force is mass times acceleration, so kg times m/s^2.",
    kind: "formula",
  },
  {
    front: "What is the SI unit of energy, and how is it related to the joule?",
    back: "The SI unit of energy is the joule (J). 1 J = 1 N m = 1 kg m^2 s^-2.",
    formula: "1 J = 1 kg m^{2} s^{-2}",
    siUnit: "J",
    kind: "si-unit",
  },
  {
    front: "Define uncertainty in a measurement.",
    back: "Uncertainty is the doubt that exists about the result of any measurement. It is often recorded as ± the least count of the instrument.",
    memoryHook: "Every reading carries a plus-or-minus doubt.",
    kind: "definition",
  },
  {
    front: "State the rule for adding or subtracting measured values with absolute uncertainties.",
    back: "Absolute uncertainties add, even when the measured values are subtracted.",
    formula: "If z = x ± y, then Δz = Δx + Δy",
    memoryHook: "Uncertainties never cancel; they always add.",
    kind: "formula",
  },
  {
    front: "How do percentage uncertainties combine when quantities are multiplied or divided?",
    back: "Percentage uncertainties add for both multiplication and division.",
    formula: "If z = xy or z = x/y, then %Δz = %Δx + %Δy",
    kind: "formula",
  },
  {
    front: "What is a significant figure?",
    back: "A significant figure is a digit that is known reliably, plus the first uncertain digit. Leading zeros are not significant; trailing zeros after a decimal are.",
    memoryHook: "Count the honest digits, including the first doubtful one.",
    kind: "definition",
  },
  {
    front: "Distinguish precision from accuracy.",
    back: "Precision is how close repeated readings are to each other. Accuracy is how close a reading is to the true value.",
    memoryHook: "Precision = clustered. Accuracy = on target.",
    kind: "definition",
  },
  {
    front: "Write the dimensions of force.",
    back: "Force = mass × acceleration, so [F] = [M][L][T]^{-2}.",
    formula: "[F] = M L T^{-2}",
    memoryHook: "Newton is kg m / s^2, so M L T^{-2}.",
    kind: "derivation",
  },
];

export function getPreviewMeasurementsPack(): GeneratedRevisionPack {
  return {
    cards: CARDS.map((card, index) => ({
      ...card,
      id: `preview-measurements-${index + 1}`,
    })),
    recap: {
      english: [
        "This is a three-minute board recap of Class 11 Physics, Chapter 1, Measurements. Physics is an experimental science, so every law begins with a carefully measured physical quantity. If the measurement is vague, the law cannot be tested.",
        "A physical quantity is anything you can measure and write as a number with a unit. Base quantities such as length, mass, and time stand alone. Derived quantities such as velocity, force, and energy are built from those base quantities. Velocity is length divided by time. Force is mass times acceleration.",
        "To measure a base quantity you choose a standard and compare the unknown with that standard. The result is always a number and a unit. In SI, length is the metre, mass is the kilogram, and time is the second. Force is measured in newtons, and one newton equals one kilogram metre per second squared. Energy is measured in joules, and one joule equals one newton metre.",
        "No instrument is perfect. Uncertainty is the doubt in a reading, often plus or minus the least count of the instrument. When you add or subtract measured values, the absolute uncertainties add. When you multiply or divide, the percentage uncertainties add. Uncertainties never cancel each other.",
        "Significant figures are the reliable digits plus the first uncertain digit. Leading zeros are not significant. Trailing zeros after a decimal point are significant. Precision means repeated readings agree with each other. Accuracy means the reading is close to the true value. A precise result can still be inaccurate if the instrument is wrongly calibrated.",
        "Dimensions let you check a formula before you calculate. Force has dimensions M L T to the power minus two, because force equals mass times acceleration. If both sides of an equation do not match, the equation cannot be correct, even if the arithmetic looks neat.",
        "A common board trap is mixing precision with accuracy, or forgetting that uncertainties add during subtraction. Another trap is writing a derived unit without converting it back to base units when the question asks for dimensions.",
        "Before the exam, say each definition, then the SI unit, then one everyday example. That three-step hook is enough for short questions on the van to college or just before bed. Recite metre, kilogram, second, newton, and joule until the units feel automatic.",
      ],
      mix: [
        "Yeh Class 11 Physics Chapter 1 Measurements ka three-minute recap hai. Physics experimental science hai, is liye har law measurement se shuru hota hai. Agar measurement vague ho to law test nahi ho sakta.",
        "Physical quantity woh hai jise aap measure karke number aur unit likh sako. Length, mass, time base quantities hain. Velocity, force, energy derived quantities hain. Velocity length divided by time hai. Force mass times acceleration hai.",
        "Base quantity measure karne ke do steps: pehle standard choose karo, phir unknown ko us standard se compare karo. Result hamesha number aur unit hota hai. SI mein length metre, mass kilogram, time second. Force newton mein, aur 1 N = 1 kg m s^-2. Energy joule mein, aur 1 J = 1 N m.",
        "Har reading mein uncertainty hoti hai, aksar plus-minus least count. Add ya subtract mein absolute uncertainties add hoti hain. Multiply ya divide mein percentage uncertainties add hoti hain. Uncertainties kabhi cancel nahi hoti.",
        "Significant figures reliable digits plus pehla uncertain digit. Leading zeros significant nahi. Decimal ke baad trailing zeros significant hain. Precision matlab readings aapas mein close hon. Accuracy matlab reading true value ke close ho. Precise result bhi inaccurate ho sakta hai agar instrument galat calibrated ho.",
        "Dimensions se formula check hota hai. Force ki dimensions M L T^-2 hain, kyun ke force = mass times acceleration. Agar equation ke dono sides match na karein to equation sahi nahi ho sakti.",
        "Board trap: precision aur accuracy mix karna, ya subtraction mein uncertainties add karna bhool jana. Derived unit ko base units mein convert karna bhi aksar poocha jata hai.",
        "Exam se pehle har definition, phir SI unit, phir ek everyday example. Yeh teen-step hook short questions ke liye kaafi hai, van mein college jate hue ya sone se pehle. Metre, kilogram, second, newton, joule repeat karo jab tak units automatic na ho jayein.",
      ],
      urdu: [
        "یہ جماعت یازدہم طبیعیات، باب اول پیمائش کا تین منٹ کا اعادہ ہے۔ طبیعیات تجرباتی علم ہے، اس لیے ہر قانون پیمائش سے شروع ہوتا ہے۔ اگر پیمائش مبہم ہو تو قانون کی جانچ نہیں ہو سکتی۔",
        "طبعی مقدار وہ ہے جسے ناپ کر عدد اور اکائی لکھی جا سکے۔ لمبائی، کمیت اور وقت بنیادی مقداریں ہیں۔ سمتی رفتار، قوت اور توانائی ماخوذ مقداریں ہیں۔ سمتی رفتار لمبائی تقسیم وقت ہے، اور قوت کمیت ضرب اسراع ہے۔",
        "بنیادی مقدار ناپنے کے دو مرحلے ہیں: پہلے معیار چنیں، پھر نامعلوم کو اس معیار سے موازنہ کریں۔ نتیجہ ہمیشہ عدد اور اکائی ہوتا ہے۔ ایس آئی میں لمبائی میٹر، کمیت کلوگرام، وقت سیکنڈ ہے۔ قوت نیوٹن میں اور توانائی جول میں ناپی جاتی ہے۔",
        "ہر پیمائش میں غیر یقینی پن ہوتا ہے، اکثر جمع منفی کم ترین شمار۔ جمع یا تفریق میں مطلق غیر یقینی پن جمع ہوتے ہیں۔ ضرب یا تقسیم میں فی صد غیر یقینی پن جمع ہوتے ہیں۔ غیر یقینی پن ایک دوسرے کو ختم نہیں کرتے۔",
        "معنی خیز ہندسے قابلِ اعتماد ہندسے اور پہلا مشکوک ہندسہ ہیں۔ شروع کے صفر معنی خیز نہیں ہوتے۔ درستگی کا مطلب پڑھتوں کا آپس میں قریب ہونا ہے، جبکہ صحت کا مطلب حقیقی قدر کے قریب ہونا ہے۔ غلط پیمانے پر درست پڑھتیں بھی غلط ہو سکتی ہیں۔",
        "ابعاد سے فارمولا چیک ہوتا ہے۔ قوت کے ابعاد ایم ایل ٹی منفی دو ہیں کیونکہ قوت کمیت ضرب اسراع ہے۔ اگر مساوات کے دونوں اطراف نہ ملیں تو مساوات درست نہیں ہو سکتی۔",
        "بورڈ کا عام جال درستگی اور صحت کو ملا دینا ہے، یا تفریق میں غیر یقینی پن جمع کرنا بھول جانا ہے۔ ماخوذ اکائی کو بنیادی اکائیوں میں بدلنا بھی اکثر پوچھا جاتا ہے۔",
        "امتحان سے پہلے تعریف، پھر ایس آئی اکائی، پھر ایک روزمرہ مثال دہرائیں۔ میٹر، کلوگرام، سیکنڈ، نیوٹن اور جول اتنی بار دہرائیں کہ اکائیاں خود بخود یاد آ جائیں۔",
      ],
    },
    model: "preview-fallback",
    source: "fallback",
  };
}
