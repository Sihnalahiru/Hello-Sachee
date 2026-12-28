import { LessonData, SubjectId } from '../types';

// Chapter index transcribed from the official Grade 8 Sinhala textbook contents pages.
// Chapter index and page boundaries checked against Sinhala OCR of the source PDFs.
// Original PDFs remain authoritative; OCR is not presented as a verified translation.
const chapters: Record<'buddhism' | 'civic' | 'history', {title:string; page:number; code:string}[]> = {
  "buddhism": [
    {
      "title": "ගැටලු විසඳමු දැහැමි විලසින්",
      "page": 1,
      "code": "8.1.1"
    },
    {
      "title": "බොදු සිරිත් පිළිපැද වෙමු අපි සොඳුරු දරුවන්",
      "page": 10,
      "code": "8.1.2"
    },
    {
      "title": "ධර්ම රත්නයේ ගුණ",
      "page": 18,
      "code": "8.1.3"
    },
    {
      "title": "අපේ සිරිත් අපි සුරකිමු",
      "page": 23,
      "code": "8.2.1"
    },
    {
      "title": "බුදු ගුණ සිහි කර බවුන් වඩමු",
      "page": 32,
      "code": "8.2.2"
    },
    {
      "title": "අගසව් දෙනමගෙන් උගනිමු",
      "page": 41,
      "code": "8.2.3"
    },
    {
      "title": "පමා බවෙන් මිදුණු කෙනෙක් මුළු ලෝකෙම එළිය කරයි",
      "page": 48,
      "code": "8.2.4"
    },
    {
      "title": "සඟරුවනට අනුව හුරු පුරුදු වෙමු සුසිරිත්",
      "page": 54,
      "code": "8.2.5"
    },
    {
      "title": "ශීල ශික්ෂාවේ ඉදිරි පියවර",
      "page": 60,
      "code": "8.3.1"
    },
    {
      "title": "උගනිමු අඹු-සැමි, හිත-මිතුරු යුතුකම",
      "page": 70,
      "code": "8.3.2"
    },
    {
      "title": "උපාය කුසලතාවෙන් යුතු වෙමු",
      "page": 78,
      "code": "8.4.1"
    },
    {
      "title": "එකමුතු ව ජීවත් වෙමු",
      "page": 83,
      "code": "8.5.1"
    },
    {
      "title": "දුක දුටු හැඳින නුවණින් ගත කරමු දිවි දැහැමින්",
      "page": 88,
      "code": "8.6.1"
    },
    {
      "title": "තණ්හාය ජායතී සෝකෝ",
      "page": 95,
      "code": "8.6.2"
    },
    {
      "title": "හළොත් යෙහෙකි පවකම නොතබා ම සිත",
      "page": 100,
      "code": "8.6.3"
    },
    {
      "title": "ජීවිත නොනසමු දේපළ සුරකිමු",
      "page": 109,
      "code": "8.7.1"
    },
    {
      "title": "බුදු සිරිත හා බැඳුණු තුරුලතා රැක ගනිමු",
      "page": 114,
      "code": "8.7.2"
    },
    {
      "title": "සසුන්කෙත රැක්මට බැඳුණ රන්වැට",
      "page": 121,
      "code": "8.8.1"
    },
    {
      "title": "සිරි දළදා අසිරිය",
      "page": 127,
      "code": "8.8.2"
    },
    {
      "title": "සැපවත් ජීවිතයකට මග",
      "page": 134,
      "code": "8.9.1"
    },
    {
      "title": "පිරිහීම මග හරින අපරිහානීය ධර්ම",
      "page": 141,
      "code": "8.9.2"
    },
    {
      "title": "මහා මංගල සූත්‍රය",
      "page": 147,
      "code": "8.10.1"
    }
  ],
  "civic": [
    {
      "title": "පොදු සේවා",
      "page": 1,
      "code": "01"
    },
    {
      "title": "ප්‍රජාතන්ත්‍රවාදී ජන සමාජය",
      "page": 34,
      "code": "02"
    },
    {
      "title": "බහු සංස්කෘතික ජන සමාජය",
      "page": 54,
      "code": "03"
    },
    {
      "title": "කාලීන ගැටලු",
      "page": 74,
      "code": "04"
    },
    {
      "title": "ගැටලු විසඳමින් අභියෝග ජය ගනිමු",
      "page": 112,
      "code": "05"
    },
    {
      "title": "වැඩ ලෝකයට පිවිසෙමු",
      "page": 126,
      "code": "06"
    }
  ],
  "history": [
    {
      "title": "ජල තාක්ෂණය",
      "page": 1,
      "code": "1.1"
    },
    {
      "title": "මැටි තාක්ෂණය",
      "page": 16,
      "code": "1.2"
    },
    {
      "title": "වාස්තු විද්‍යාත්මක හා කලාත්මක නිර්මාණ",
      "page": 20,
      "code": "1.3"
    },
    {
      "title": "මහනුවර රාජධානියේ ආරම්භය",
      "page": 31,
      "code": "2.1"
    },
    {
      "title": "මහනුවර රාජධානියේ ආර්ථික රටාව",
      "page": 39,
      "code": "2.2"
    },
    {
      "title": "මහනුවර රාජධානියේ සමාජය",
      "page": 40,
      "code": "2.3"
    },
    {
      "title": "වාස්තු විද්‍යාව හා කලා ශිල්ප",
      "page": 40,
      "code": "2.4"
    },
    {
      "title": "පුනරුදයේ පසුබිම",
      "page": 44,
      "code": "3.1"
    },
    {
      "title": "පුනරුදය ඇතිවීම",
      "page": 46,
      "code": "3.2"
    },
    {
      "title": "දේශ ගවේෂණ කටයුතුවල පසුබිම",
      "page": 55,
      "code": "4.1"
    },
    {
      "title": "දේශ ගවේෂණවලට රාජ්‍ය අනුග්‍රහය ලැබීම",
      "page": 58,
      "code": "4.2"
    },
    {
      "title": "යුරෝපා ජාතීන් ආසියාවට පැමිණීම",
      "page": 62,
      "code": "4.3"
    },
    {
      "title": "පෘතුගීසීන්ගේ අවධානය ශ්‍රී ලංකාවට යොමු වීම",
      "page": 65,
      "code": "5.1"
    },
    {
      "title": "පෘතුගීසීන්ගේ දේශපාලන, ආර්ථික හා සංස්කෘතික කටයුතු",
      "page": 68,
      "code": "5.2"
    }
  ]
};
const books = {
  buddhism: { file: 'bud g-8.pdf', label: 'බුද්ධ ධර්මය' },
  civic: { file: 'civic g-8 S.pdf', label: 'පුරවැසි අධ්‍යාපනය' },
  history: { file: 'history G-8 S.pdf', label: 'ඉතිහාසය' },
} as const;
function makeLessons(subjectId: 'buddhism' | 'civic' | 'history'): LessonData[] {
  const list = chapters[subjectId];
  const book = books[subjectId];
  return list.map((chapter, index) => {
    const next = list[index + 1];
    const endPrinted = next ? next.page - 1 : subjectId === 'buddhism' ? 153 : subjectId === 'civic' ? 149 : 78;
    const startPdf = chapter.page + 10;
    const endPdf = Math.max(startPdf, endPrinted + 10);
    const title = chapter.title;
    const pageRange = 'මුද්‍රිත පිටු ' + chapter.page + '–' + endPrinted + ' · PDF පිටු ' + startPdf + '–' + endPdf;
    const pdf = import.meta.env.BASE_URL + 'assets/aistudio/' + encodeURIComponent(book.file);
    return {
      id: subjectId + '-chapter-' + String(index + 1).padStart(2, '0'), subjectId: subjectId as SubjectId,
      term: (index < 8 ? 'Term 1' : index < 16 ? 'Term 2' : 'Term 3') as LessonData['term'],
      unitNumber: index + 1, title, titleSi: title,
      overview: 'Official Grade 8 textbook chapter. Open the linked original PDF at the printed page range for the complete lesson, illustrations and activities.',
      overviewSi: 'නිල 8 ශ්‍රේණියේ පෙළපොතේ අන්තර්ගත පිටුවෙන් ලබාගත් පාඩම් මාතෘකාවයි. සම්පූර්ණ කරුණු, රූප සහ ක්‍රියාකාරකම් සඳහා මුල් PDF පිටු විවෘත කරන්න.',
      pageRange, pbPdfUrl: pdf, pbPdfPage: startPdf, pbPageRange: [startPdf, endPdf], pbBookLabel: book.label,
      notes: [{ heading: 'මුල් පෙළපොත් මූලාශ්‍රය', contentEn: 'The official source textbook is in Sinhala. This lesson links directly to the original pages; no unverified English translation or invented notes are presented.', contentSi: 'මෙම පාඩමේ සම්පූර්ණ අන්තර්ගතය මුල් සිංහල පෙළපොතේ අදාළ පිටුවල ඇත. PDF එක විවෘත කර මුල් පාඨය සහ රූප පරීක්ෂා කරන්න.', pageRef: pageRange }],
      sections: [{ title, type: 'reading', pageRef: pageRange, contentEn: 'Read the original Sinhala textbook pages using the PDF reader below.', explanationSi: 'පහත PDF කියවනයෙන් අදාළ මුල් පෙළපොත් පිටු කියවන්න. OCR මඟින් සියලු වචන නිවැරදි බව තහවුරු කර නැති බැවින් මුල් පිටුවම ප්‍රධාන මූලාශ්‍රය වේ.' }],
      activities: [], workbookActivities: [], vocabulary: [], examples: [], homework: [], mcqs: [],
      readingPassage: 'මුල් පෙළපොතේ ' + pageRange + ' කියවන්න.',
      speakingPrompt: 'මෙම පාඩමේ ප්‍රධාන කරුණු මුල් පෙළපත ඇසුරින් පැහැදිලි කරන්න.',
      practicalTask: { title: 'පෙළපොත් අධ්‍යයනය', prompt: 'සබැඳි PDF හි අදාළ පාඩම කියවා මුල් පොතේ ඇති ක්‍රියාකාරකම් සම්පූර්ණ කරන්න.', instructionSi: 'මුල් පෙළපොත කියවා එහි ඇති ක්‍රියාකාරකම් සහ ප්‍රශ්න සම්පූර්ණ කරන්න.' },
    };
  });
}
export const SOCIAL_STUDIES_SOURCE_LESSONS: LessonData[] = [
  ...makeLessons('buddhism'), ...makeLessons('civic'), ...makeLessons('history'),
];
