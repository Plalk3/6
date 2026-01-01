
export type AttendanceStatus = 
  | 'work'              // منتظم
  | 'work_shift'        // شغل تطبيق (جديد)
  | 'mission_saidi'     // مأمورية الصعيد
  | 'mission_aswan1'    // مأمورية أسوان 1
  | 'mission_aswan2'    // مأمورية أسوان 2
  | 'mission_saidi_institutions' // مامورية موسسات الصعيد
  | 'mission_canal_institutions' // مامورية موسسات القنال
  | 'mission_delta_institutions' // مامورية موسسات الدلتا
  | 'rest_allowance'    // بدل راحة
  | 'shift_allowance'   // بدل تطبيق
  | 'holiday_allowance' // بدل عيد
  | 'annual'            // سنوي
  | 'sick'              // مرضي
  | 'injury'            // اصابة عمل
  | 'absent'            // غياب
  | 'absent_with_perm'  // غياب باذن
  | 'penalty'           // جزاء
  | 'rest'              // راحة
  | 'empty';            // يدوي (فارغ)

export interface Employee {
  id: string;
  name: string;
  code: string;
  jobTitle: string;
  category: string;
  annualBalance: number;
  phoneNumber?: string;
  phoneNumber2?: string;
  hireDate?: string;
  birthDate?: string;
  photoUrl?: string;
}

export interface StatusOption {
  value: AttendanceStatus;
  label: string;
  colorClass: string;
}

export const STATUS_OPTIONS: StatusOption[] = [
  { value: 'empty', label: 'فارغ (يدوي)', colorClass: 'bg-transparent text-slate-300 hover:bg-slate-100/50' },
  { value: 'work', label: 'منتظم', colorClass: 'bg-white text-slate-800 border-slate-200' },
  { value: 'work_shift', label: 'شغل تطبيق', colorClass: 'bg-purple-600 text-white border-purple-700' },
  { value: 'mission_saidi', label: 'مأمورية الصعيد', colorClass: 'bg-green-600 text-white border-green-700' },
  { value: 'mission_aswan1', label: 'مأمورية أسوان 1', colorClass: 'bg-green-700 text-white border-green-800' },
  { value: 'mission_aswan2', label: 'مأمورية أسوان 2', colorClass: 'bg-emerald-600 text-white border-emerald-700' },
  { value: 'mission_saidi_institutions', label: 'مامورية موسسات الصعيد', colorClass: 'bg-teal-600 text-white border-teal-700' },
  { value: 'mission_canal_institutions', label: 'مامورية موسسات القنال', colorClass: 'bg-cyan-600 text-white border-cyan-700' },
  { value: 'mission_delta_institutions', label: 'مامورية موسسات الدلتا', colorClass: 'bg-sky-600 text-white border-sky-700' },
  { value: 'rest_allowance', label: 'بدل راحة (أجازة)', colorClass: 'bg-blue-500 text-white border-blue-600' },
  { value: 'shift_allowance', label: 'بدل تطبيق (أجازة)', colorClass: 'bg-blue-700 text-white border-blue-800' },
  { value: 'holiday_allowance', label: 'بدل عيد', colorClass: 'bg-indigo-600 text-white border-indigo-700' },
  { value: 'annual', label: 'سنوي', colorClass: 'bg-yellow-400 text-yellow-900 border-yellow-500' },
  { value: 'sick', label: 'مرضي', colorClass: 'bg-gray-900 text-white border-black' },
  { value: 'injury', label: 'اصابة عمل', colorClass: 'bg-rose-900 text-white border-black' },
  { value: 'absent', label: 'غياب', colorClass: 'bg-red-600 text-white border-red-700' },
  { value: 'absent_with_perm', label: 'غياب باذن', colorClass: 'bg-orange-500 text-white border-orange-600' },
  { value: 'penalty', label: 'جزاء', colorClass: 'bg-red-800 text-white border-red-900' },
  { value: 'rest', label: 'راحة', colorClass: 'bg-gray-200 text-gray-600 border-gray-300' },
];

export const HOLIDAYS_2026 = [
  { date: '2026-01-07', name: 'عيد الميلاد المجيد' },
  { date: '2026-01-25', name: 'عيد الشرطة وثورة يناير' },
  { date: '2026-03-20', name: 'عيد الفطر المبارك (1)' },
  { date: '2026-03-21', name: 'عيد الفطر المبارك (2)' },
  { date: '2026-03-22', name: 'عيد الفطر المبارك (3)' },
  { date: '2026-04-13', name: 'شم النسيم' },
  { date: '2026-04-25', name: 'عيد تحرير سيناء' },
  { date: '2026-05-01', name: 'عيد العمال' },
  { date: '2026-05-26', name: 'وقفة عرفات' },
  { date: '2026-05-27', name: 'عيد الأضحى (1)' },
  { date: '2026-05-28', name: 'عيد الأضحى (2)' },
  { date: '2026-05-29', name: 'عيد الأضحى (3)' },
  { date: '2026-06-17', name: 'رأس السنة الهجرية' },
  { date: '2026-06-30', name: 'ثورة 30 يونيو' },
  { date: '2026-07-23', name: 'ثورة 23 يوليو' },
  { date: '2026-08-26', name: 'المولد النبوي' },
  { date: '2026-10-06', name: 'عيد القوات المسلحة' },
];

export const ATTENDANCE_EMPLOYEES: Employee[] = [
  // --- Group 1: Managers & Car Supervisors ---
  { id: '10002066', name: 'رمضان علي عيد ابودبيكي ..', code: '10002066', jobTitle: 'مدير &مشرف عام الحركه', category: 'الحركة', annualBalance: 30, hireDate: '2000-01-16', birthDate: '1977-01-06' },
  { id: '10010198', name: 'سيد محمد سيد', code: '10010198', jobTitle: 'مشرف حركه سيارات', category: 'الحركة', annualBalance: 30, hireDate: '2007-08-29', birthDate: '1970-07-06' },
  { id: '10038494', name: 'اشرف محمد منشى محمد', code: '10038494', jobTitle: 'مشرف حركه سيارات', category: 'الحركة', annualBalance: 30, hireDate: '2018-05-02', birthDate: '1984-06-09' },
  
  // --- Group 2: Grocery Drivers ---
  { id: '10011448', name: 'ابراهيم شوقى احمد', code: '10011448', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 30, hireDate: '2007-12-05', birthDate: '1977-10-28' },
  { id: '10020431', name: 'علي عيد محمد علي', code: '10020431', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 30, hireDate: '2010-03-18', birthDate: '1982-07-09', phoneNumber: '01275589142' },
  { id: '10022831', name: 'احمد محمد احمد ياسين', code: '10022831', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 30, hireDate: '2010-08-12', birthDate: '1974-12-02' },
  { id: '10024393', name: 'محمد سالم مصطفي سليمان', code: '10024393', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 30, hireDate: '2010-11-04', birthDate: '1978-06-06', phoneNumber: '01014289898' },
  { id: '10028962', name: 'محمدعبده جمعة هريدى', code: '10028962', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 30, hireDate: '2011-12-20', birthDate: '1973-01-02' },
  { id: '10029508', name: 'ايهاب سعيد سليمان بسيوني', code: '10029508', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 30, hireDate: '2012-02-29', birthDate: '1973-09-27', phoneNumber: '01208239390' },
  { id: '10034910', name: 'محمد صدقى محمد مصطفي', code: '10034910', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 30, hireDate: '2015-02-09', birthDate: '1980-07-30' },
  { id: '10036271', name: 'محمد فؤاد محمد محمود', code: '10036271', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 21, hireDate: '2016-06-01', birthDate: '1982-06-05', phoneNumber: '01286861490' },
  { id: '10037760', name: 'مرعى موسى حجازى محمد', code: '10037760', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 21, hireDate: '2017-06-05', birthDate: '1989-03-13' },
  { id: '10038077', name: 'يونس احمد عوض الله فرغل', code: '10038077', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 30, hireDate: '2017-11-01', birthDate: '1967-12-14', phoneNumber: '01276227712' },
  { id: '10038085', name: 'ايمن محمد ابراهيم ابراهيم', code: '10038085', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 21, hireDate: '2017-11-01', birthDate: '1976-04-27' },
  { id: '10038129', name: 'تامر محمد احمد عبد الحافظ', code: '10038129', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 21, hireDate: '2017-12-01', birthDate: '1985-04-27', phoneNumber: '01278822581' },
  { id: '10038489', name: 'كمال محمد حسن محمد', code: '10038489', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 21, hireDate: '2018-05-02', birthDate: '1989-02-27', phoneNumber: '01278711199' },
  { id: '10039316', name: 'محمد سيد مصطفي سيد هنداوى', code: '10039316', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 21, hireDate: '2018-11-01', birthDate: '1975-07-14', phoneNumber: '01204759422' },
  { id: '10040372', name: 'اسامة سعد عبد السلام فرج', code: '10040372', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 30, hireDate: '2019-06-01', birthDate: '1974-05-08' },
  { id: '10041050', name: 'هانى عثمان حسن محمد', code: '10041050', jobTitle: 'سائق اتوبيس', category: 'اتوبيسات', annualBalance: 21, hireDate: '2020-02-01', birthDate: '1985-09-15', phoneNumber: '01202839196' },
  { id: '10041411', name: 'جمال عبد البديع محمد الفقي', code: '10041411', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 21, hireDate: '2020-07-13', birthDate: '1980-10-07', phoneNumber: '01204154627' },
  { id: '10045494', name: 'مصطفي ربيع حسين', code: '10045494', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 21, hireDate: '2024-06-02', birthDate: '1987-08-03', phoneNumber: '01114896345' },
  { id: '10045689', name: 'محمد صالح محمد عبدالله المجرحي', code: '10045689', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 21, hireDate: '2024-07-15', birthDate: '1979-11-09', phoneNumber: '01032510790' },
  { id: '10045963', name: 'ابراهيم عبد العال طبليبة صميدة', code: '10045963', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 21, hireDate: '2024-10-10', birthDate: '1993-02-19', phoneNumber: '01070532375' },
  { id: '10046146', name: 'عبد العظيم احمد عبد العظيم', code: '10046146', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 21, hireDate: '2024-12-08', birthDate: '1984-05-28' },
  { id: '10046389', name: 'محمد محمود طه عبود', code: '10046389', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 21, hireDate: '2025-04-09', birthDate: '1986-05-22' },
  { id: '10046828', name: 'مصطفى رزق سالم نصار', code: '10046828', jobTitle: 'سائق جروسرى', category: 'جروسري', annualBalance: 21, hireDate: '2025-09-15', birthDate: '1979-12-02', phoneNumber: '01004295019' },

  // --- Group 3: Bus Supervisors & Drivers ---
  { id: '10006517', name: 'خالد محمد شحاتة عبد الرازق', code: '10006517', jobTitle: 'مشرف اتوبيسات', category: 'اتوبيسات', annualBalance: 30, hireDate: '2006-08-27', birthDate: '1967-05-23' },
  { id: '10010056', name: 'احمد محمد فؤاد محمد', code: '10010056', jobTitle: 'مشرف حركة سيارات', category: 'الحركة', annualBalance: 30, hireDate: '2007-08-19', birthDate: '1969-08-10' },
  { id: '10001861', name: 'رافت عبدالرؤوف مرسى', code: '10001861', jobTitle: 'سائق اتوبيس', category: 'اتوبيسات', annualBalance: 30, hireDate: '2001-10-01', birthDate: '1966-04-09', phoneNumber: '01275088022' },
  { id: '10002103', name: 'محمد احمد السيد ابوالعلا', code: '10002103', jobTitle: 'سائق اتوبيس', category: 'اتوبيسات', annualBalance: 30, hireDate: '1999-11-30', birthDate: '1969-03-26' },
  { id: '10005985', name: 'مجدي حامد حسن محمود', code: '10005985', jobTitle: 'سائق اتوبيس', category: 'اتوبيسات', annualBalance: 30, hireDate: '2006-06-27', birthDate: '1975-08-31', phoneNumber: '01289095401' },
  { id: '10008126', name: 'احمد ابو سريع قطب عطا الله', code: '10008126', jobTitle: 'سائق اتوبيس', category: 'اتوبيسات', annualBalance: 30, hireDate: '2007-04-03', birthDate: '1967-09-10' },
  { id: '10015461', name: 'محمد اسماعيل فهمي', code: '10015461', jobTitle: 'سائق اتوبيس', category: 'اتوبيسات', annualBalance: 30, hireDate: '2008-10-21', birthDate: '1967-05-08' },
  { id: '10037053', name: 'عبدالمنعم رمضان عبدالمنعم', code: '10037053', jobTitle: 'سائق اتوبيس', category: 'اتوبيسات', annualBalance: 30, hireDate: '2016-11-10', birthDate: '1974-07-22' },
  { id: '10045220', name: 'محمد ناصر عبد الحميد عطية', code: '10045220', jobTitle: 'سائق اتوبيس', category: 'اتوبيسات', annualBalance: 21, hireDate: '2024-03-17', birthDate: '1997-05-08', phoneNumber: '011101025047' }, 
  { id: '10045593', name: 'وليد فاروق حسين البرلس', code: '10045593', jobTitle: 'سائق اتوبيس', category: 'اتوبيسات', annualBalance: 30, hireDate: '2024-06-01', birthDate: '1978-02-22', phoneNumber: '01144642909' },
  { id: '10045898', name: 'محمود مصطفي عبد العال قطب', code: '10045898', jobTitle: 'سائق اتوبيس', category: 'اتوبيسات', annualBalance: 21, hireDate: '2024-09-11', birthDate: '1977-05-22', phoneNumber: '01012792880' },

  // --- Group 4: More Supervisors ---
  { id: '10002102', name: 'محمود علي عبدالمعطي عبد الهادي', code: '10002102', jobTitle: 'مشرف حركه سيارات', category: 'الحركة', annualBalance: 30, hireDate: '2000-05-25', birthDate: '1968-07-14', phoneNumber: '01211142001' },
  { id: '10024247', name: 'حمادة محمد عبد الجليل علي', code: '10024247', jobTitle: 'مشرف حركه سيارات', category: 'الحركة', annualBalance: 30, hireDate: '2010-10-26', birthDate: '1983-02-20' },
  { id: '10031469', name: 'محمود محمد محي خلف الله', code: '10031469', jobTitle: 'مشرف حركه سيارات', category: 'الحركة', annualBalance: 30, hireDate: '2012-11-12', birthDate: '1988-01-14' },

  // --- Group 5: Fresh Drivers ---
  { id: '10002108', name: 'ماهر احمد رمضان رجب', code: '10002108', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2000-12-14', birthDate: '1966-09-25' },
  { id: '10002822', name: 'احمد علي ابراهيم الهواري', code: '10002822', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2003-06-06', birthDate: '1969-10-18' },
  { id: '10003448', name: 'ياسر كرم محمود ابراهيم', code: '10003448', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2004-04-19', birthDate: '1976-05-27' },
  { id: '10010468', name: 'فاروق نبيل فاروق', code: '10010468', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2007-10-05', birthDate: '1982-11-16' },
  { id: '10011736', name: 'عبد الرحمن عثمان محمود علي', code: '10011736', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2008-01-22', birthDate: '1972-01-01' },
  { id: '10023498', name: 'ناصر نصر ابو طالب حسين', code: '10023498', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2010-09-16', birthDate: '1970-05-10' },
  { id: '10023999', name: 'محمد مصطفي عبد الله ابراهيم', code: '10023999', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2010-10-17', birthDate: '1970-03-10' },
  { id: '10027049', name: 'عيد حسان قرني علي', code: '10027049', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2011-04-17', birthDate: '1982-01-29' },
  { id: '10027100', name: 'زكي احمد محمد زكي', code: '10027100', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2011-04-28', birthDate: '1975-08-10' },
  { id: '10029652', name: 'عبد ابو هواش عبد الجليل عبد السلام', code: '10029652', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2012-04-10', birthDate: '1970-01-08' },
  { id: '10031363', name: 'شرقاوي شعبان محمود ابراهيم', code: '10031363', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2012-10-22', birthDate: '1989-05-01' },
  { id: '10033076', name: 'عادل محمد رشاد محمد .', code: '10033076', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2013-07-11', birthDate: '1976-12-09', phoneNumber: '01281453333' },
  { id: '10033578', name: 'مصطفى عبد المبديء احمد', code: '10033578', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2013-10-01', birthDate: '1969-12-30' },
  { id: '10038200', name: 'هشام محمد رشاد محمد صالح', code: '10038200', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 21, hireDate: '2018-02-05', birthDate: '1985-08-08', phoneNumber: '01275319589' },
  { id: '10039748', name: 'ايهاب قرني عبد الحميد عبد الرحمن', code: '10039748', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 21, hireDate: '2019-02-01', birthDate: '1978-09-19', phoneNumber: '01204194046' },
  { id: '10040640', name: 'محمود ربيع محمد محمد', code: '10040640', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 21, hireDate: '2019-08-01', birthDate: '1987-09-01' },
  { id: '10041517', name: 'يسرى ابراهيم ابراهيم يسرى', code: '10041517', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 21, hireDate: '2020-08-09', birthDate: '1983-07-28' },
  { id: '10041685', name: 'مصطفى ابو المجد ابراهيم محمد', code: '10041685', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2020-09-08', birthDate: '1967-06-30', phoneNumber: '01283324605' },
  { id: '10042240', name: 'احمد رشدى رشيدى محمد', code: '10042240', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 21, hireDate: '2021-02-08', birthDate: '1985-05-15', phoneNumber: '01275011154' },
  { id: '10042286', name: 'احمد خلف احمد عبد الرحمن', code: '10042286', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2021-02-11', birthDate: '1970-10-08', phoneNumber: '01212067253' },
  { id: '10043238', name: 'محمود ابراهيم حسين خليفة', code: '10043238', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 21, hireDate: '2022-06-01', birthDate: '1995-08-19', phoneNumber: '01222238813' },
  { id: '10043360', name: 'مصعب عيد بدر السيد', code: '10043360', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 21, hireDate: '2022-07-20', birthDate: '1993-08-07', phoneNumber: '01282157519' },
  { id: '10044104', name: 'محمود اسماعيل صادق هاشم', code: '10044104', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 21, hireDate: '2023-02-01', birthDate: '1994-07-15', phoneNumber: '01127698180' },
  { id: '10044544', name: 'بلال محمد شاكر عبد الجابر', code: '10044544', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 21, hireDate: '2023-09-13', birthDate: '1983-02-16' },
  { id: '10045758', name: 'عمرو عادل فاروق عبد المقصود', code: '10045758', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 21, hireDate: '2024-08-01', birthDate: '1997-01-01', phoneNumber: '01125307756' },
  { id: '10045760', name: 'عادل احمد عبدالرحيم محمود', code: '10045760', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 30, hireDate: '2024-08-04', birthDate: '1979-02-05', phoneNumber: '01144277077' },
  { id: '10046813', name: 'رجب مصطفى حسين مصطفى', code: '10046813', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 21, hireDate: '2025-09-09', birthDate: '1989-03-05', phoneNumber: '01068054011' },
  { id: '10046829', name: 'رجب محمد ديب خميس', code: '10046829', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 21, hireDate: '2025-09-16', birthDate: '1973-12-12', phoneNumber: '01001805901' },
  { id: '10046887', name: 'محمد عبد الله فتحي محمد احمد', code: '10046887', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 21, hireDate: '2025-10-06', birthDate: '1989-11-01', phoneNumber: '01155483609', phoneNumber2: '01210705116' },
  { id: '10046938', name: 'رضا ابراهيم السيد حموده', code: '10046938', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 21, hireDate: '2025-11-04', birthDate: '1993-11-27', phoneNumber: '01013000781' },
  { id: '10046953', name: 'ابراهيم سيد اسعد معوض', code: '10046953', jobTitle: 'سائق فريش', category: 'فريش', annualBalance: 21, hireDate: '2025-11-05', birthDate: '1976-02-09', phoneNumber: '01145422060', phoneNumber2: '01120218940' },

  // --- Group 6: Washing Workers ---
  { id: '10003601', name: 'عيد رشاد لملوم محمد', code: '10003601', jobTitle: 'عامل غسيل سيارات', category: 'عمال غسيل', annualBalance: 30, hireDate: '2004-05-24', birthDate: '1973-08-03', phoneNumber: '01146552775' },
  { id: '10013900', name: 'رجب محمد محمد طرفية', code: '10013900', jobTitle: 'عامل غسيل سيارات', category: 'عمال غسيل', annualBalance: 30, hireDate: '2008-06-26', birthDate: '1977-12-11', phoneNumber: '00111773698', phoneNumber2: '01277879429' },
  { id: '10015678', name: 'شريف عبد الحميد عبد الجواد', code: '10015678', jobTitle: 'عامل غسيل سيارات', category: 'عمال غسيل', annualBalance: 30, hireDate: '2008-11-05', birthDate: '1976-03-03', phoneNumber: '01224936898' },
  { id: '10018577', name: 'جابر عيسى محمد احمد', code: '10018577', jobTitle: 'عامل غسيل سيارات', category: 'عمال غسيل', annualBalance: 30, hireDate: '2009-11-04', birthDate: '1981-03-21', phoneNumber: '01155323911' },
  { id: '10042565', name: 'ممدوح خالد راشد ابراهيم', code: '10042565', jobTitle: 'عامل غسيل سيارات', category: 'عمال غسيل', annualBalance: 21, hireDate: '2021-06-01', birthDate: '1997-06-10', phoneNumber: '01211038586' },
  { id: '10041098', name: 'علي محمد محمد ابراهيم', code: '10041098', jobTitle: 'عامل غسيل سيارات', category: 'عمال غسيل', annualBalance: 21, hireDate: '2020-03-01', birthDate: '1986-06-06' }
];
