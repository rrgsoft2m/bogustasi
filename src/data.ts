import type {
  GraftingMethodId,
  GraftingVariety,
  OrchardTree,
  ReminderItem,
  TreeAnalysis,
  UserProfile,
} from './types';

export const APP_IMAGES = {
  orchardHero: '/src/assets/images/orchard_hero_bg_1797701089331.jpg',
  peachTree: '/src/assets/images/peach_tree_scan_1797701091044.jpg',
  prunedTree: '/src/assets/images/apple_tree_pruned_1797701091942.jpg',
  pruningShears: '/src/assets/images/pruning_shears_branch_1797701091854.jpg',
  graftingTape: '/src/assets/images/grafting_branch_tape_1797701093112.jpg',
  gardenerAvatar: '/src/assets/images/gardener_avatar_1797701093631.jpg',
} as const;

export const INITIAL_PROFILE: UserProfile = {
  name: 'AgroLife',
  region: 'Toshkent viloyati',
  membership: 'Premium foydalanuvchi',
  notificationsEnabled: true,
  seasonalAlerts: true,
  graftFollowUpAlerts: true,
};

export const INITIAL_TREES: OrchardTree[] = [
  {
    id: 'tree-shaftoli-1',
    name: 'Shaftoli',
    variety: 'Oq shaftoli',
    ageYears: 5,
    lastCheckedDate: '12.05.2026',
    healthStatus: 'E’tibor kerak',
    imageUrl: APP_IMAGES.peachTree,
    notes: 'Ichki qismdagi bir nechta shoxlar soyalanish hosil qilmoqda.',
    history: ['12.05.2026 — AI tahlil o‘tkazildi', '22.03.2026 — Bahorgi shakllantirish butashi'],
  },
  {
    id: 'tree-olma-1',
    name: 'Olma',
    variety: 'Sariq olma (Golden)',
    ageYears: 7,
    lastCheckedDate: '28.04.2026',
    healthStatus: 'Sog‘lom',
    imageUrl: APP_IMAGES.prunedTree,
    notes: 'Yorug‘lik o‘tishi yaxshi, hosil kurtaklari me’yorda.',
    history: ['28.04.2026 — Butash natijasi tekshirildi', '18.04.2026 — Ko‘chat payvandi qilindi'],
  },
  {
    id: 'tree-nok-1',
    name: 'Nok',
    variety: 'Kuzgi nok',
    ageYears: 6,
    lastCheckedDate: '15.04.2026',
    healthStatus: 'Sog‘lom',
    imageUrl: APP_IMAGES.orchardHero,
    notes: 'Pastki novdalar tozalandi, yosh kurtaklar sog‘lom rivojlanmoqda.',
    history: ['15.04.2026 — Yillik ko‘rikdan o‘tkazildi', '25.03.2026 — Qurigan shoxlar kesildi'],
  },
];

export const INITIAL_REMINDERS: ReminderItem[] = [
  {
    id: 'rem-1',
    title: 'Butash mavsumi',
    dateLabel: '20–31 Mart',
    description: 'Qishki uyqudan oldin yoki erta bahorda ichki va quruq shoxlarni tozalang.',
    category: 'pruning',
    completed: false,
    createdAt: '2026-03-01',
  },
  {
    id: 'rem-2',
    title: 'Payvandlash vaqti',
    dateLabel: '15–30 Aprel',
    description: 'Shira yurishi faollashgan davrda olma va nok uchun payvandlash ishlarini bajaring.',
    category: 'grafting',
    completed: false,
    createdAt: '2026-04-01',
  },
  {
    id: 'rem-3',
    title: 'Yiliga bir marta',
    dateLabel: 'tekshirib chiqing',
    description: 'Barcha daraxtlarning po‘stlog‘i, asosiy shoxlari va ildiz atrofini umumiy ko‘rikdan o‘tkazing.',
    category: 'checkup',
    completed: false,
    createdAt: '2026-04-15',
  },
];

export const DEFAULT_ANALYSIS: TreeAnalysis = {
  id: 'default-peach-analysis',
  imageUrl: APP_IMAGES.peachTree,
  species: 'Shaftoli daraxti',
  estimatedAge: '5 yosh',
  healthLabel: 'E’tibor kerak',
  summary: 'Daraxtning umumiy shoxlanishi yaxshi, lekin markazga qarab o‘sayotgan 2 ta shox quyosh nurini to‘smoqda.',
  primaryWarningTitle: 'Bu shoxni kesish tavsiya etiladi',
  primaryWarningText: 'U daraxt markaziga qarab o‘smoqda va soyalanish qiladi.',
  recommendedSeason: 'Erta bahor (Mart oxiri)',
  markers: [
    {
      id: 'm-1',
      x: 52,
      y: 35,
      status: 'prune',
      title: 'Bu shoxni kesish tavsiya etiladi',
      reason: 'U daraxt markaziga qarab o‘smoqda va soyalanish qiladi.',
    },
    {
      id: 'm-2',
      x: 33,
      y: 44,
      status: 'keep',
      title: 'Asosiy skelet shoxni saqlang',
      reason: 'Tashqariga 45° burchak ostida o‘sgan, hosil yukini yaxshi ko‘taradi.',
    },
    {
      id: 'm-3',
      x: 68,
      y: 46,
      status: 'check',
      title: 'Kesishmadan oldin tekshiring',
      reason: 'Qo‘shni novdaga yaqin joylashgan, barg chiqqanda ishqalanishini kuzating.',
    },
    {
      id: 'm-4',
      x: 61,
      y: 28,
      status: 'prune',
      title: 'Tik o‘sayotgan suv novda',
      reason: 'Bu novda hosil bermaydi va asosiy shoxlardan ozuqa tortib oladi.',
    },
    {
      id: 'm-5',
      x: 41,
      y: 27,
      status: 'keep',
      title: 'Yorug‘lik oluvchi yuqori shox',
      reason: 'Meva kurtaklari zich joylashgan, qisqartirish shart emas.',
    },
  ],
  pruningSteps: [
    'Asosiy shoxlarni saqlang',
    'Ichki shoxlarni tozalang',
    'Kesishni kuzatib boring',
  ],
  analyzedAt: '12.05.2026',
  isAiGenerated: false,
};

export const GRAFTING_VARIETIES: GraftingVariety[] = [
  {
    id: 'olma-sariq',
    name: 'Olma (Sariq)',
    thickness: '0.8–1.5 sm',
    season: 'Bahor',
    compatibility: 'Olma, yovvoyi olma',
    imageUrl: APP_IMAGES.prunedTree,
    notes: 'Sovuqqa chidamli, payvand tutuvchanligi yuqori (85–90%).',
  },
  {
    id: 'shaftoli-oq',
    name: 'Shaftoli (Oq)',
    thickness: '0.7–1.2 sm',
    season: 'Erta bahor / Avg.',
    compatibility: 'Shaftoli, achchiq bodom, olxo‘ri',
    imageUrl: APP_IMAGES.peachTree,
    notes: 'Kesimni tez va toza bajaring, namlikni ushlab turish muhim.',
  },
  {
    id: 'nok-kuzgi',
    name: 'Nok (Kuzgi)',
    thickness: '0.8–1.4 sm',
    season: 'Bahor',
    compatibility: 'Nok, behi',
    imageUrl: APP_IMAGES.orchardHero,
    notes: 'Shira yurishi boshlanganda payvand qilish eng yaxshi natija beradi.',
  },
  {
    id: 'orik-subhoni',
    name: 'O‘rik (Subhoni)',
    thickness: '0.6–1.3 sm',
    season: 'Aprel – May',
    compatibility: 'O‘rik, olcha-olxo‘ri',
    imageUrl: APP_IMAGES.graftingTape,
    notes: 'Havo harorati +15°C dan yuqori bo‘lgan kunni tanlang.',
  },
];

export const GRAFTING_METHODS: Array<{
  id: GraftingMethodId;
  title: string;
  subtitle: string;
  duration: string;
  steps: string[];
}> = [
  {
    id: 'kochat',
    title: 'Ko‘chat payvandi',
    subtitle: 'Bir xil qalinlikdagi novdalarni ulash uchun eng ishonchli usul',
    duration: '14–21 kun',
    steps: [
      'Asosiy novda va qalamchada 30° qiya tekis kesma hosil qiling.',
      'Ikkala kesmaning kambiy (yashil po‘stloq osti) qatlamlarini aniq tutashtiring.',
      'Payvand joyini havo kirmaydigan qilib maxsus lenta bilan zich o‘rang.',
      'Yuqori ochiq kesmani bog‘ mumi (var) bilan yopib qo‘ying.',
    ],
  },
  {
    id: 'kurtak',
    title: 'Kurtak payvand',
    subtitle: 'Yozgi-kuzgi mavsumda bitta kurtak bilan ko‘paytirish',
    duration: '10–14 kun',
    steps: [
      'Payvandtag po‘stlog‘ida T-shaklidagi ehtiyotkor kesim oching.',
      'Tanlangan navdan sog‘lom kurtakni yupqa yog‘och qatlami bilan kesib oling.',
      'Kurtakni kesim ichiga joylab, yuqori qismini tekislang.',
      'Kurtak ko‘zini ochiq qoldirib, atrofini lenta bilan mahkamlang.',
    ],
  },
  {
    id: 'yarim',
    title: 'Yarim kesma',
    subtitle: 'Qalinroq shoxlarga yangi nav ulash uchun qulay usul',
    duration: '20–30 kun',
    steps: [
      'Qalin shoxni tekis arralab, chetini o‘tkir pichoq bilan silliqlang.',
      'Markazdan 3–4 sm chuqurlikda vertikal yoriq hosil qiling.',
      'Pona shaklida yo‘nilgan qalamchani po‘stloq qatlami mos keladigan qilib joylang.',
      'Ulash joyini mahkam bog‘lab, kesim yuzasini bog‘ mumi bilan qoplang.',
    ],
  },
];

export const DAILY_TIPS = [
  {
    tree: 'Shaftoli',
    text: 'Shaftolida ichki shoxlarni yorug‘lik uchun oching',
  },
  {
    tree: 'Olma',
    text: 'Olma shoxlarini kesganda kurtak ustidan 45° burchakda oling',
  },
  {
    tree: 'Nok',
    text: 'Payvanddan keyin 14 kun davomida namlik va lentani tekshiring',
  },
];

export const STORAGE_KEYS = {
  onboarding: 'bog_ustasi_onboarding_v1',
  trees: 'bog_ustasi_trees_v1',
  reminders: 'bog_ustasi_reminders_v1',
  profile: 'bog_ustasi_profile_v1',
  lastAnalysis: 'bog_ustasi_last_analysis_v1',
  grafts: 'bog_ustasi_grafts_v1',
} as const;

export function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors
  }
}

export function formatUzDate(date = new Date()): string {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}.${m}.${y}`;
}

export function formatFutureDateLabel(daysAhead: number): string {
  const months = [
    'Yanvar',
    'Fevral',
    'Mart',
    'Aprel',
    'May',
    'Iyun',
    'Iyul',
    'Avgust',
    'Sentyabr',
    'Oktyabr',
    'Noyabr',
    'Dekabr',
  ];
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return `${d.getDate()} ${months[d.getMonth()]}`;
}

async function compressImageDataUrl(
  dataUrl: string,
  maxSide = 1280,
  quality = 0.82,
): Promise<{base64: string; mimeType: string}> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const {width, height} = img;
      const scale = Math.min(1, maxSide / Math.max(width || 1, height || 1));
      const targetW = Math.max(1, Math.round(width * scale));
      const targetH = Math.max(1, Math.round(height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,/.exec(dataUrl);
        resolve({base64: dataUrl, mimeType: match ? match[1] : 'image/jpeg'});
        return;
      }
      ctx.drawImage(img, 0, 0, targetW, targetH);
      resolve({
        base64: canvas.toDataURL('image/jpeg', quality),
        mimeType: 'image/jpeg',
      });
    };
    img.onerror = () => {
      const match = /^data:(image\/[a-zA-Z0-9+.-]+);base64,/.exec(dataUrl);
      resolve({base64: dataUrl, mimeType: match ? match[1] : 'image/jpeg'});
    };
    img.src = dataUrl;
  });
}

export async function urlToBase64(imageUrl: string): Promise<{base64: string; mimeType: string}> {
  if (imageUrl.startsWith('data:')) {
    return compressImageDataUrl(imageUrl);
  }
  const resp = await fetch(imageUrl);
  const blob = await resp.blob();
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Rasmni o‘qishda xatolik'));
    reader.readAsDataURL(blob);
  });
  return compressImageDataUrl(dataUrl);
}
