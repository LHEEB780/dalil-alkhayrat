import {
  UnifiedProduct,
  SupplierOffer,
  StoreProfile,
  SupplierProfile,
  DriverProfile,
  VanInventoryItem,
  VanRouteStop,
  VanTransactionRecord,
  CreditAccount,
  LedgerEntry,
  SubOrder,
  StoreInventoryItem,
  CollectiveBuyingPool,
  StorePosterConfig,
  Governorate,
  District,
  Area,
  DeliveryZone,
  Brand,
  SupplierInventoryBatch,
  VanExpenseRecord,
  VanReturnRecord,
  ShiftCloseReport,
  Dispute,
  DeliveryPartner,
  DeliveryVehicle,
  DeliveryDriver,
  DeliveryRateRule,
  DeliveryPlatformSettings,
  DeliveryJob,
  GeoFence
} from './types.ts';
import { buildBranchProductsAndOffers } from './branchProductsSeed.ts';

const branchSeedData = buildBranchProductsAndOffers();

export const initialGovernorates: Governorate[] = [
  {
    id: 'gov_najaf',
    nameAr: 'النجف الأشرف',
    nameEn: 'Najaf',
    code: 'NJF',
    lat: 32.0000,
    lng: 44.3360
  },
  {
    id: 'gov_karbala',
    nameAr: 'كربلاء المقدسة',
    nameEn: 'Karbala',
    code: 'KRB',
    lat: 32.6160,
    lng: 44.0249
  },
  {
    id: 'gov_babil',
    nameAr: 'بابل',
    nameEn: 'Babil',
    code: 'BBL',
    lat: 32.4637,
    lng: 44.4196
  },
  {
    id: 'gov_baghdad',
    nameAr: 'بغداد',
    nameEn: 'Baghdad',
    code: 'BGW',
    lat: 33.3152,
    lng: 44.3661
  }
];

export const initialDistricts: District[] = [
  // Najaf
  { id: 'dist_najaf_center', governorateId: 'gov_najaf', nameAr: 'قضاء النجف', nameEn: 'Najaf District', lat: 32.0000, lng: 44.3360 },
  { id: 'dist_najaf_kufa', governorateId: 'gov_najaf', nameAr: 'قضاء الكوفة', nameEn: 'Kufa District', lat: 32.0330, lng: 44.4000 },
  { id: 'dist_najaf_manathera', governorateId: 'gov_najaf', nameAr: 'قضاء المناذرة', nameEn: 'Al-Manathera District', lat: 31.9080, lng: 44.4870 },
  // Karbala
  { id: 'dist_karbala_center', governorateId: 'gov_karbala', nameAr: 'قضاء كربلاء', nameEn: 'Karbala District', lat: 32.6160, lng: 44.0249 },
  { id: 'dist_karbala_hindiya', governorateId: 'gov_karbala', nameAr: 'قضاء الهندية (طويريج)', nameEn: 'Al-Hindiya District', lat: 32.5467, lng: 44.2225 },
  // Babil
  { id: 'dist_babil_hilla', governorateId: 'gov_babil', nameAr: 'قضاء الحلة', nameEn: 'Al-Hillah District', lat: 32.4637, lng: 44.4196 },
  { id: 'dist_babil_musayyib', governorateId: 'gov_babil', nameAr: 'قضاء المسيب', nameEn: 'Al-Musayyib District', lat: 32.7787, lng: 44.2901 },
  { id: 'dist_babil_mahawil', governorateId: 'gov_babil', nameAr: 'قضاء المحاويل', nameEn: 'Al-Mahawil District', lat: 32.6580, lng: 44.4100 },
  // Baghdad (preserved)
  { id: 'dist_baghdad_karkh', governorateId: 'gov_baghdad', nameAr: 'الكرخ', nameEn: 'Al-Karkh', lat: 33.3152, lng: 44.3540 },
  { id: 'dist_baghdad_rusafa', governorateId: 'gov_baghdad', nameAr: 'الرصافة', nameEn: 'Al-Rusafa', lat: 33.3400, lng: 44.3900 }
];

export const initialAreas: Area[] = [
  // Najaf Areas
  { id: 'area_najaf_ameer', districtId: 'dist_najaf_center', governorateId: 'gov_najaf', deliveryZoneId: 'zone_najaf_center', nameAr: 'حي الأمير وشارع الكوفة', nameEn: 'Al-Ameer & Kufa St', lat: 32.0120, lng: 44.3520 },
  { id: 'area_najaf_saad', districtId: 'dist_najaf_center', governorateId: 'gov_najaf', deliveryZoneId: 'zone_najaf_center', nameAr: 'حي السعد والغدير', nameEn: 'Al-Saad & Al-Ghadeer', lat: 32.0250, lng: 44.3450 },
  { id: 'area_najaf_old', districtId: 'dist_najaf_center', governorateId: 'gov_najaf', deliveryZoneId: 'zone_najaf_center', nameAr: 'المدينة القديمة وشارع الروان', nameEn: 'Old City & Al-Rawan St', lat: 31.9960, lng: 44.3150 },
  { id: 'area_kufa_center', districtId: 'dist_najaf_kufa', governorateId: 'gov_najaf', deliveryZoneId: 'zone_najaf_kufa', nameAr: 'مركز الكوفة وحي ميسان', nameEn: 'Kufa Center & Maysan', lat: 32.0330, lng: 44.4000 },
  { id: 'area_manathera_center', districtId: 'dist_najaf_manathera', governorateId: 'gov_najaf', deliveryZoneId: 'zone_najaf_kufa', nameAr: 'مركز المناذرة والحيرة', nameEn: 'Al-Manathera & Al-Hira', lat: 31.9080, lng: 44.4870 },
  // Karbala Areas
  { id: 'area_karbala_hussein', districtId: 'dist_karbala_center', governorateId: 'gov_karbala', deliveryZoneId: 'zone_karbala_center', nameAr: 'حي الحسين وشارع السناتر', nameEn: 'Al-Hussein District', lat: 32.6080, lng: 44.0120 },
  { id: 'area_karbala_mowadhafin', districtId: 'dist_karbala_center', governorateId: 'gov_karbala', deliveryZoneId: 'zone_karbala_center', nameAr: 'حي الموظفين والملحق', nameEn: 'Al-Mowadhafin & Mulhaq', lat: 32.6240, lng: 44.0050 },
  { id: 'area_karbala_abbas', districtId: 'dist_karbala_center', governorateId: 'gov_karbala', deliveryZoneId: 'zone_karbala_center', nameAr: 'المركز التجاري وباب بغداد', nameEn: 'Commercial Center & Bab Baghdad', lat: 32.6190, lng: 44.0320 },
  { id: 'area_hindiya_center', districtId: 'dist_karbala_hindiya', governorateId: 'gov_karbala', deliveryZoneId: 'zone_karbala_hindiya', nameAr: 'مركز الهندية (طويريج)', nameEn: 'Al-Hindiya Center (Tuwairij)', lat: 32.5467, lng: 44.2225 },
  // Babil Areas
  { id: 'area_hilla_60', districtId: 'dist_babil_hilla', governorateId: 'gov_babil', deliveryZoneId: 'zone_babil_hilla', nameAr: 'شارع 60 وحي الجزائر', nameEn: '60th St & Al-Jazaer', lat: 32.4700, lng: 44.4250 },
  { id: 'area_hilla_jamea', districtId: 'dist_babil_hilla', governorateId: 'gov_babil', deliveryZoneId: 'zone_babil_hilla', nameAr: 'حي الجمعية والأسكان', nameEn: 'Al-Jameeya & Iskan', lat: 32.4590, lng: 44.4120 },
  { id: 'area_musayyib_center', districtId: 'dist_babil_musayyib', governorateId: 'gov_babil', deliveryZoneId: 'zone_babil_musayyib', nameAr: 'مركز المسيب والإسكندرية', nameEn: 'Musayyib & Iskandariya', lat: 32.7787, lng: 44.2901 },
  { id: 'area_mahawil_center', districtId: 'dist_babil_mahawil', governorateId: 'gov_babil', deliveryZoneId: 'zone_babil_musayyib', nameAr: 'مركز المحاويل والمشروع', nameEn: 'Al-Mahawil Center', lat: 32.6580, lng: 44.4100 },
  // Baghdad Areas (preserving existing Baghdad districts)
  { id: 'mansoor', districtId: 'dist_baghdad_karkh', governorateId: 'gov_baghdad', deliveryZoneId: 'zone_baghdad_karkh', nameAr: 'المنصور - شارع 14 رمضان (حي دراغ)', nameEn: 'Al-Mansoor - 14th Ramadan St (Daragh)', lat: 33.3152, lng: 44.3540 },
  { id: 'karkh_yarmouk', districtId: 'dist_baghdad_karkh', governorateId: 'gov_baghdad', deliveryZoneId: 'zone_baghdad_karkh', nameAr: 'الكرخ - اليرموك وحي الجامعة', nameEn: 'Karkh - Yarmouk & Jamiaa', lat: 33.3080, lng: 44.3420 },
  { id: 'bayaa', districtId: 'dist_baghdad_karkh', governorateId: 'gov_baghdad', deliveryZoneId: 'zone_baghdad_karkh', nameAr: 'البياع وحي العامل والسيدية', nameEn: 'Bayaa, Amil & Saydiya', lat: 33.2650, lng: 44.3450 },
  { id: 'doura', districtId: 'dist_baghdad_karkh', governorateId: 'gov_baghdad', deliveryZoneId: 'zone_baghdad_karkh', nameAr: 'الدورة والمهدية', nameEn: 'Doura & Mahdiya', lat: 33.2500, lng: 44.3850 },
  { id: 'shorja', districtId: 'dist_baghdad_rusafa', governorateId: 'gov_baghdad', deliveryZoneId: 'zone_baghdad_rusafa', nameAr: 'الرصافة - الشورجة وشارع الرشيد', nameEn: 'Rusafa - Shorja & Rasheed St', lat: 33.3400, lng: 44.3900 },
  { id: 'karrada', districtId: 'dist_baghdad_rusafa', governorateId: 'gov_baghdad', deliveryZoneId: 'zone_baghdad_rusafa', nameAr: 'الكرادة داخل وخارج', nameEn: 'Karrada Dakhil & Kharij', lat: 33.2980, lng: 44.4250 },
  { id: 'jamila', districtId: 'dist_baghdad_rusafa', governorateId: 'gov_baghdad', deliveryZoneId: 'zone_baghdad_rusafa', nameAr: 'مدينة جميلة الصناعية - قطاع التموين', nameEn: 'Jamila Industrial City - Food Sector', lat: 33.3750, lng: 44.4420 },
  { id: 'adhamiya', districtId: 'dist_baghdad_rusafa', governorateId: 'gov_baghdad', deliveryZoneId: 'zone_baghdad_rusafa', nameAr: 'الأعظمية وشارع المغرب', nameEn: 'Adhamiya & Maghrib St', lat: 33.3700, lng: 44.3750 }
];

export const initialDeliveryZones: DeliveryZone[] = [
  { id: 'zone_najaf_center', governorateId: 'gov_najaf', nameAr: 'نطاق توصيل مركز النجف', nameEn: 'Najaf Center Delivery Zone', areaIds: ['area_najaf_ameer', 'area_najaf_saad', 'area_najaf_old'], estimatedDeliveryHours: 4 },
  { id: 'zone_najaf_kufa', governorateId: 'gov_najaf', nameAr: 'نطاق توصيل الكوفة والمناذرة', nameEn: 'Kufa & Manathera Delivery Zone', areaIds: ['area_kufa_center', 'area_manathera_center'], estimatedDeliveryHours: 6 },
  { id: 'zone_karbala_center', governorateId: 'gov_karbala', nameAr: 'نطاق توصيل مركز كربلاء', nameEn: 'Karbala Center Delivery Zone', areaIds: ['area_karbala_hussein', 'area_karbala_mowadhafin', 'area_karbala_abbas'], estimatedDeliveryHours: 4 },
  { id: 'zone_karbala_hindiya', governorateId: 'gov_karbala', nameAr: 'نطاق توصيل قضاء الهندية', nameEn: 'Al-Hindiya Delivery Zone', areaIds: ['area_hindiya_center'], estimatedDeliveryHours: 6 },
  { id: 'zone_babil_hilla', governorateId: 'gov_babil', nameAr: 'نطاق توصيل مركز الحلة', nameEn: 'Al-Hillah Center Delivery Zone', areaIds: ['area_hilla_60', 'area_hilla_jamea'], estimatedDeliveryHours: 4 },
  { id: 'zone_babil_musayyib', governorateId: 'gov_babil', nameAr: 'نطاق توصيل شمال بابل (المسيب والمحاويل)', nameEn: 'North Babil Delivery Zone', areaIds: ['area_musayyib_center', 'area_mahawil_center'], estimatedDeliveryHours: 6 },
  { id: 'zone_baghdad_karkh', governorateId: 'gov_baghdad', nameAr: 'نطاق توصيل بغداد - الكرخ', nameEn: 'Baghdad Karkh Delivery Zone', areaIds: ['mansoor', 'karkh_yarmouk', 'bayaa', 'doura'], estimatedDeliveryHours: 3 },
  { id: 'zone_baghdad_rusafa', governorateId: 'gov_baghdad', nameAr: 'نطاق توصيل بغداد - الرصافة', nameEn: 'Baghdad Rusafa Delivery Zone', areaIds: ['shorja', 'karrada', 'jamila', 'adhamiya'], estimatedDeliveryHours: 3 }
];

export const initialBrands: Brand[] = [
  { id: 'brand_abu_kharouf', nameAr: 'أبو خروف الذهبي', nameEn: 'Abu Kharouf Al-Dhahabi' },
  { id: 'brand_afia_furat', nameAr: 'عافية الفرات', nameEn: 'Afia Al-Furat' },
  { id: 'brand_rafidain_gold', nameAr: 'الرافدين الذهبي', nameEn: 'Al-Rafidain Gold' },
  { id: 'brand_luna_baghdad', nameAr: 'لونا بغداد', nameEn: 'Luna Baghdad' },
  { id: 'brand_etihad_sugar', nameAr: 'الاتحاد التكرير', nameEn: 'Al-Etihad Sugar' },
  { id: 'brand_kurdi_tea', nameAr: 'شاي الكردي سيلان', nameEn: 'Al-Kurdi Ceylon Tea' },
  { id: 'brand_murjan', nameAr: 'المرجان الخليجي', nameEn: 'Al-Murjan Gulf' },
  { id: 'brand_barilla', nameAr: 'باريلا فينيسيا', nameEn: 'Barilla Venezia' },
  { id: 'brand_ferrara', nameAr: 'فيرارا (Ferrara)', nameEn: 'Ferrara' },
  { id: 'brand_maxwell_house', nameAr: 'ماكسويل هاوس (Maxwell House)', nameEn: 'Maxwell House' },
  { id: 'brand_nescafe', nameAr: 'نسكافيه (Nescafé)', nameEn: 'Nescafé' },
  { id: 'brand_ambassador', nameAr: 'أمباسادور (Ambassador)', nameEn: 'Ambassador' },
  { id: 'brand_lavazza', nameAr: 'لافاتزا (Lavazza)', nameEn: 'Lavazza' },
  { id: 'brand_lor', nameAr: "لور (L'OR)", nameEn: "L'OR" },
  { id: 'brand_dallmayr', nameAr: 'دالماير (Dallmayr)', nameEn: 'Dallmayr' },
  { id: 'brand_jacobs', nameAr: 'جاكوبس (Jacobs)', nameEn: 'Jacobs' },
  { id: 'brand_fairy_nahrain', nameAr: 'فيري النهرين', nameEn: 'Fairy Al-Nahrain' },
  { id: 'brand_dettol_rafidain', nameAr: 'ديتول الرافدين', nameEn: 'Dettol Al-Rafidain' },
  { id: 'brand_tide_pro', nameAr: 'تايد بروفيشنال', nameEn: 'Tide Professional' },
  { id: 'brand_jif_clean', nameAr: 'جيف كلين', nameEn: 'Jif Clean' },
  { id: 'brand_alwaha_water', nameAr: 'الواحة للمياه المعدنية', nameEn: 'Al-Waha Mineral Water' },
  { id: 'brand_furat_frozen', nameAr: 'الفرات للمجمدات', nameEn: 'Al-Furat Frozen Foods' }
];

export const initialProducts: UnifiedProduct[] = [
  {
    barcode: '6281007000123',
    nameAr: 'أرز بسمتي هندي عنبر درجة أولى',
    nameEn: 'Amber Premium Indian Basmati Rice 10kg',
    brand: 'أبو خروف الذهبي',
    brandId: 'brand_abu_kharouf',
    category: 'مواد غذائية أساسية',
    unit: 'كيس (10 كغم)',
    packSize: '10 كغم',
    packageQuantity: 1,
    imageUrl: '/assets/images/carton_unit_rice_bale.jpg',
    images: [
      '/assets/images/carton_unit_rice_bale.jpg',
      '/assets/images/carton_rice_grain_bulk.jpg',
      '/assets/images/white_basmati_rice.jpg',
      '/assets/images/white_pasta_pack.jpg'
    ],
    descriptionAr: 'أرز بسمتي فاخر حبة طويلة ناصع البياض مثالي للمطاعم والولائم العراقية.',
    isPerishable: false,
    storageType: 'dry',
    countryOfOrigin: 'الهند',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 32000,
    discountPercent: 11,
    badgeType: 'top_seller',
    rating: 4.8,
    reviewsCount: 312,
    isSmartShipping: true,
    subCategory: 'أرز'
  },
  {
    barcode: '6210001234567',
    nameAr: 'زيت دوار الشمس النقي مكرر عافية',
    nameEn: 'Pure Sunflower Cooking Oil (12 x 1L)',
    brand: 'عافية الفرات',
    brandId: 'brand_afia_furat',
    category: 'زيوت وسمن ودهون',
    unit: 'كرتون (12 × 1 لتر)',
    packSize: '12 × 1 لتر',
    packageQuantity: 12,
    imageUrl: '/assets/images/carton_unit_sunflower_oil.jpg',
    images: [
      '/assets/images/carton_unit_sunflower_oil.jpg',
      '/assets/images/carton_olive_oil_open.jpg',
      '/assets/images/white_sunflower_oil.jpg',
      '/assets/images/carton_cooking_oil_main.jpg'
    ],
    descriptionAr: 'زيت نباتي صافي خالي من الكوليسترول معبأ بأعلى معايير الجودة الغذائية.',
    isPerishable: false,
    storageType: 'ambient',
    countryOfOrigin: 'العراق',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 29000,
    discountPercent: 15,
    badgeType: 'promo_day',
    rating: 4.9,
    reviewsCount: 185,
    isSmartShipping: true,
    subCategory: 'زيت دوار الشمس'
  },
  {
    barcode: '6281001234501',
    nameAr: 'حليب بودرة كامل الدسم فوري الرافدين',
    nameEn: 'Full Cream Instant Milk Powder (24 x 400g)',
    brand: 'الرافدين الذهبي',
    brandId: 'brand_rafidain_gold',
    category: 'ألبان وبيض',
    unit: 'كرتون (24 × 400 غرام)',
    packSize: '24 × 400 غرام',
    packageQuantity: 24,
    imageUrl: '/assets/images/carton_unit_milk_powder.jpg',
    images: [
      '/assets/images/carton_unit_milk_powder.jpg',
      '/assets/images/carton_canned_open_tins.jpg',
      '/assets/images/white_milk_powder.jpg',
      '/assets/images/carton_dairy_milk_main.jpg'
    ],
    descriptionAr: 'حليب بودرة أوروبي معزز بفيتامين د وأ الكالسيوم سريع الذوبان.',
    isPerishable: true,
    storageType: 'dry',
    countryOfOrigin: 'هولندا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 58000,
    discountPercent: 17,
    badgeType: 'discount',
    rating: 4.7,
    reviewsCount: 94,
    isSmartShipping: true,
    subCategory: 'حليب بودرة ومبخر ومكثف'
  },
  {
    barcode: '5201002345678',
    nameAr: 'معجون طماطم تركي مركز 28-30% لونا',
    nameEn: 'Turkish Tomato Paste Double Concentrated (48 x 800g)',
    brand: 'لونا بغداد',
    brandId: 'brand_luna_baghdad',
    category: 'معلبات وأغذية محفوظة',
    unit: 'كرتون (48 × 800 غرام)',
    packSize: '48 × 800 غرام',
    packageQuantity: 48,
    imageUrl: '/assets/images/carton_unit_tomato_paste.jpg',
    images: [
      '/assets/images/carton_unit_tomato_paste.jpg',
      '/assets/images/carton_canned_open_tins.jpg',
      '/assets/images/white_tomato_paste.jpg',
      '/assets/images/carton_canned_tomato_main.jpg'
    ],
    descriptionAr: 'صلصة طماطم حمراء طبيعية خالية من الألوان الاصطناعية طعم عراقي غني.',
    isPerishable: false,
    storageType: 'ambient',
    countryOfOrigin: 'تركيا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 46000,
    discountPercent: 12,
    badgeType: 'discount',
    rating: 4.8,
    reviewsCount: 420,
    isSmartShipping: true,
    subCategory: 'معجون وصلصة الطماطم'
  },
  {
    barcode: '6281008765432',
    nameAr: 'سكر أبيض نقي مكرر عالي النقاوة الاتحاد',
    nameEn: 'Pure Refined White Cane Sugar 50kg',
    brand: 'الاتحاد التكرير',
    brandId: 'brand_etihad_sugar',
    category: 'مواد غذائية أساسية',
    unit: 'شوال (50 كغم)',
    packSize: '50 كغم',
    packageQuantity: 1,
    imageUrl: '/assets/images/product_white_sugar_50kg.jpg',
    images: [
      '/assets/images/product_white_sugar_50kg.jpg',
      '/assets/images/carton_rice_grain_bulk.jpg',
      '/assets/images/white_sugar_pack.jpg',
      '/assets/images/carton_unit_rice_bale.jpg'
    ],
    descriptionAr: 'سكر مبلور ناعم الحبيبات إنتاج محلي معتمد للمخابز والمتاجر.',
    isPerishable: false,
    storageType: 'dry',
    countryOfOrigin: 'العراق',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 48000,
    discountPercent: 8,
    badgeType: 'top_seller',
    rating: 4.9,
    reviewsCount: 156,
    isSmartShipping: true,
    subCategory: 'سكر ومحليات'
  },
  {
    barcode: '7622210123456',
    nameAr: 'شاي سيلاني أسود كلاسيك فرط الكردي',
    nameEn: 'Ceylon Black Tea Loose Leaf (24 x 400g)',
    brand: 'شاي الكردي سيلان',
    brandId: 'brand_kurdi_tea',
    category: 'شاي وقهوة',
    unit: 'كرتون (24 × 400 غرام)',
    packSize: '24 × 400 غرام',
    packageQuantity: 24,
    imageUrl: '/assets/images/carton_unit_tea_box.jpg',
    images: [
      '/assets/images/carton_unit_tea_box.jpg',
      '/assets/images/carton_snacks_open_packs.jpg',
      '/assets/images/white_ceylon_tea.jpg',
      '/assets/images/carton_tea_coffee_main.jpg'
    ],
    descriptionAr: 'شاي عراقي أصيل بنكهة الهيل واللون الياقوتي الفاخر.',
    isPerishable: false,
    storageType: 'dry',
    countryOfOrigin: 'سريلانكا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 85000,
    discountPercent: 8,
    badgeType: 'top_seller',
    rating: 4.9,
    reviewsCount: 280,
    isSmartShipping: true,
    subCategory: 'شاي أسود'
  },
  {
    barcode: '6291001239999',
    nameAr: 'تونة خفيفة قطع في زيت دوار الشمس المرجان',
    nameEn: 'Light Tuna Chunks in Sunflower Oil (48 x 185g)',
    brand: 'المرجان الخليجي',
    brandId: 'brand_murjan',
    category: 'معلبات وأغذية محفوظة',
    unit: 'كرتون (48 × 185 غرام)',
    packSize: '48 × 185 غرام',
    packageQuantity: 48,
    imageUrl: '/assets/images/carton_canned_open_tins.jpg',
    images: [
      '/assets/images/carton_canned_open_tins.jpg',
      '/assets/images/carton_unit_tomato_paste.jpg',
      '/assets/images/white_canned_goods.jpg',
      '/assets/images/carton_canned_tomato_main.jpg'
    ],
    descriptionAr: 'قطع تونة صفراء متماسكة غنية بأوميغا 3 وسهلة الفتح.',
    isPerishable: false,
    storageType: 'ambient',
    countryOfOrigin: 'تايلاند',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 60000,
    discountPercent: 12,
    badgeType: 'promo_day',
    rating: 4.8,
    reviewsCount: 78,
    isSmartShipping: true,
    subCategory: 'تونة وأسماك معلبة'
  },
  {
    barcode: '6281005551234',
    nameAr: 'معكرونة إسباغيتي قمح صلب باريلا',
    nameEn: 'Italian Durum Wheat Spaghetti (20 x 500g)',
    brand: 'باريلا فينيسيا',
    brandId: 'brand_barilla',
    category: 'مواد غذائية أساسية',
    unit: 'كرتون (20 × 500 غرام)',
    packSize: '20 × 500 غرام',
    packageQuantity: 20,
    imageUrl: '/assets/images/carton_unit_pasta.jpg',
    images: [
      '/assets/images/carton_unit_pasta.jpg',
      '/assets/images/carton_snacks_open_packs.jpg',
      '/assets/images/white_pasta_pack.jpg',
      '/assets/images/carton_snacks_biscuits_main.jpg'
    ],
    descriptionAr: 'مكرونة مصنوعة من سميد القمح الصلب لا تتعجن سريعة التحضير.',
    isPerishable: false,
    storageType: 'dry',
    countryOfOrigin: 'إيطاليا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 22000,
    discountPercent: 18,
    badgeType: 'discount',
    rating: 4.8,
    reviewsCount: 165,
    isSmartShipping: true,
    subCategory: 'مكرونة وشعرية ونودلز'
  },
  // ================= Rozetka Coffee Showcase Products =================
  {
    barcode: '8001007788991',
    nameAr: 'حبوب قهوة فيرارا للماكينات القهوة عبوة 2 كجم إيطالية',
    nameEn: 'Ferrara Professional Coffee Beans 2kg',
    brand: 'فيرارا (Ferrara)',
    brandId: 'brand_ferrara',
    category: 'شاي وقهوة',
    unit: 'كيس (2 كغم)',
    packSize: '2 كغم',
    packageQuantity: 1,
    imageUrl: '/assets/images/carton_unit_coffee_jar.jpg',
    images: [
      '/assets/images/carton_unit_coffee_jar.jpg',
      '/assets/images/white_espresso_coffee.jpg',
      '/assets/images/white_coffee_pods.jpg',
      '/assets/images/white_drip_coffee.jpg'
    ],
    descriptionAr: 'تحميص إيطالي متوسط فاخر للماكينات الاحترافية والمقاهي والسوبرماركت.',
    isPerishable: false,
    storageType: 'dry',
    countryOfOrigin: 'إيطاليا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 55000,
    discountPercent: 12,
    badgeType: 'promo_day',
    rating: 4.9,
    reviewsCount: 580,
    isSmartShipping: true,
    subCategory: 'حبوب كاملة'
  },
  {
    barcode: '7622201456789',
    nameAr: 'عبوة مشروب قهوة ماكسويل هاوس 3 في 1 إس دي الأصلية',
    nameEn: 'Maxwell House 3-in-1 Original Coffee Mix (30 Sticks)',
    brand: 'ماكسويل هاوس (Maxwell House)',
    brandId: 'brand_maxwell_house',
    category: 'شاي وقهوة',
    unit: 'علبة (30 ظرف)',
    packSize: '30 ظرف',
    packageQuantity: 30,
    imageUrl: '/assets/images/carton_unit_coffee_jar.jpg',
    images: [
      '/assets/images/carton_unit_coffee_jar.jpg',
      '/assets/images/white_instant_coffee.jpg',
      '/assets/images/white_coffee_pods.jpg',
      '/assets/images/white_espresso_coffee.jpg'
    ],
    descriptionAr: 'مزيج قهوة سريع التحضير مع مبيض وسكر، النكهة الكلاسيكية الأكثر مبيعاً.',
    isPerishable: false,
    storageType: 'dry',
    countryOfOrigin: 'هولندا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 23500,
    discountPercent: 38,
    badgeType: 'discount',
    rating: 4.7,
    reviewsCount: 37,
    isSmartShipping: true,
    subCategory: 'سريعة التحضير'
  },
  {
    barcode: '7613036987123',
    nameAr: 'كبسولات قهوة نسكافيه دولتشي غوستو لاتيه ماكياتو عبوة كرتون',
    nameEn: 'Nescafé Dolce Gusto Latte Macchiato Capsules (16 pods)',
    brand: 'نسكافيه دولتشي (Nescafé)',
    brandId: 'brand_nescafe',
    category: 'شاي وقهوة',
    unit: 'علبة (16 كبسولة)',
    packSize: '16 كبسولة',
    packageQuantity: 16,
    imageUrl: '/assets/images/carton_unit_coffee_jar.jpg',
    images: [
      '/assets/images/carton_unit_coffee_jar.jpg',
      '/assets/images/white_coffee_pods.jpg',
      '/assets/images/white_instant_coffee.jpg',
      '/assets/images/white_espresso_coffee.jpg'
    ],
    descriptionAr: 'كبسولات حليب وقهوة متوافقة مع ماكينات دولتشي غوستو مع رغوة غنية.',
    isPerishable: false,
    storageType: 'dry',
    countryOfOrigin: 'سويسرا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 24000,
    discountPercent: 18,
    badgeType: 'promo_day',
    rating: 4.8,
    reviewsCount: 172,
    isSmartShipping: true,
    subCategory: 'كبسولات سريعة'
  },
  {
    barcode: '7612654000034',
    nameAr: 'مجموعة قهوة أمباسادور المطحونة 225 غرام × 3 قطع عرض خاص',
    nameEn: 'Ambassador Ground Coffee 3 x 225g Bundle',
    brand: 'أمباسادور (Ambassador)',
    brandId: 'brand_ambassador',
    category: 'شاي وقهوة',
    unit: 'باكيت (3 × 225 غرام)',
    packSize: '3 × 225 غرام',
    packageQuantity: 3,
    imageUrl: '/assets/images/carton_unit_coffee_jar.jpg',
    images: [
      '/assets/images/carton_unit_coffee_jar.jpg',
      '/assets/images/white_drip_coffee.jpg',
      '/assets/images/white_espresso_coffee.jpg',
      '/assets/images/white_instant_coffee.jpg'
    ],
    descriptionAr: 'قهوة مطحونة داكنة وغنية مثالية للفلتر والإسبريسو المنزلي والتجاري.',
    isPerishable: false,
    storageType: 'dry',
    countryOfOrigin: 'سويسرا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 32000,
    discountPercent: 20,
    badgeType: 'promo_day',
    rating: 4.8,
    reviewsCount: 413,
    isSmartShipping: true,
    subCategory: 'القهوة المقطرة'
  },
  {
    barcode: '7613035554321',
    nameAr: 'قهوة سريعة التحضير نسكافيه جولد عبوة اقتصادية 400 غرام',
    nameEn: 'Nescafé Gold Rich & Smooth Instant Coffee 400g Refill',
    brand: 'نسكافيه جولد (Nescafé Gold)',
    brandId: 'brand_nescafe',
    category: 'شاي وقهوة',
    unit: 'مرطبان (400 غرام)',
    packSize: '400 غرام',
    packageQuantity: 1,
    imageUrl: '/assets/images/carton_unit_coffee_jar.jpg',
    images: [
      '/assets/images/carton_unit_coffee_jar.jpg',
      '/assets/images/white_instant_coffee.jpg',
      '/assets/images/white_espresso_coffee.jpg',
      '/assets/images/white_drip_coffee.jpg'
    ],
    descriptionAr: 'حبيبات قهوة ذهبية مجففة بالتجميد بمذاق غني ورائحة لا تقاوم.',
    isPerishable: false,
    storageType: 'dry',
    countryOfOrigin: 'سويسرا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 40000,
    discountPercent: 20,
    badgeType: 'discount',
    rating: 4.9,
    reviewsCount: 622,
    isSmartShipping: true,
    subCategory: 'سريعة التحضير'
  },
  {
    barcode: '8000070012345',
    nameAr: 'حبوب قهوة لافاتزا كواليتي أورو 1000 غرام أرابيكا تحميص متوسط',
    nameEn: 'Lavazza Qualità Oro 100% Arabica Coffee Beans 1kg',
    brand: 'لافاتزا (Lavazza)',
    brandId: 'brand_lavazza',
    category: 'شاي وقهوة',
    unit: 'كيس (1 كغم)',
    packSize: '1 كغم',
    packageQuantity: 1,
    imageUrl: '/assets/images/carton_unit_coffee_jar.jpg',
    images: [
      '/assets/images/carton_unit_coffee_jar.jpg',
      '/assets/images/white_espresso_coffee.jpg',
      '/assets/images/white_drip_coffee.jpg',
      '/assets/images/white_coffee_pods.jpg'
    ],
    descriptionAr: 'أشهر خلطة إيطالية من حبوب أرابيكا الفاخرة بطعم متوازن وملاحظات زهرية.',
    isPerishable: false,
    storageType: 'dry',
    countryOfOrigin: 'إيطاليا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 79000,
    discountPercent: 38,
    badgeType: 'discount',
    rating: 4.9,
    reviewsCount: 394,
    isSmartShipping: true,
    subCategory: 'أرابيكا'
  },
  {
    barcode: '8711000388221',
    nameAr: 'قهوة مطحونة في كبسولات ألومنيوم L\'OR Lungo Profondo 10 كبسولات',
    nameEn: 'L\'OR Espresso Lungo Profondo Aluminum Capsules (10 pods)',
    brand: 'لور (L\'OR)',
    brandId: 'brand_lor',
    category: 'شاي وقهوة',
    unit: 'علبة (10 كبسولات)',
    packSize: '10 كبسولات',
    packageQuantity: 10,
    imageUrl: '/assets/images/carton_unit_coffee_jar.jpg',
    images: [
      '/assets/images/carton_unit_coffee_jar.jpg',
      '/assets/images/white_coffee_pods.jpg',
      '/assets/images/white_espresso_coffee.jpg',
      '/assets/images/white_instant_coffee.jpg'
    ],
    descriptionAr: 'كبسولات ألومنيوم تحافظ على النكهة الطازجة متوافقة مع ماكينات نيسبريسو.',
    isPerishable: false,
    storageType: 'dry',
    countryOfOrigin: 'فرنسا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 19500,
    discountPercent: 15,
    badgeType: 'discount',
    rating: 4.7,
    reviewsCount: 90,
    isSmartShipping: true,
    subCategory: 'كبسولات سريعة'
  },
  {
    barcode: '4008167103714',
    nameAr: 'قهوة دالماير برودومو مطحونة 500 غرام خلطة أرابيكا النبيلة',
    nameEn: 'Dallmayr Prodomo 100% Arabica Ground Coffee 500g',
    brand: 'دالماير (Dallmayr)',
    brandId: 'brand_dallmayr',
    category: 'شاي وقهوة',
    unit: 'عبوة (500 غرام)',
    packSize: '500 غرام',
    packageQuantity: 1,
    imageUrl: '/assets/images/carton_unit_coffee_jar.jpg',
    images: [
      '/assets/images/carton_unit_coffee_jar.jpg',
      '/assets/images/white_drip_coffee.jpg',
      '/assets/images/white_espresso_coffee.jpg',
      '/assets/images/white_instant_coffee.jpg'
    ],
    descriptionAr: 'قهوة ألمانية شهيرة مكررة منتقاة من أجود مزارع المرتفعات.',
    isPerishable: false,
    storageType: 'dry',
    countryOfOrigin: 'ألمانيا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 28000,
    discountPercent: 25,
    badgeType: 'discount',
    rating: 4.9,
    reviewsCount: 418,
    isSmartShipping: true,
    subCategory: 'القهوة المقطرة'
  },
  {
    barcode: '8711000543210',
    nameAr: 'قهوة جاكوبس مونارك سريعة التحضير عبوة اقتصادية 400 غرام',
    nameEn: 'Jacobs Monarch Instant Coffee 400g Refill Bag',
    brand: 'جاكوبس (Jacobs)',
    brandId: 'brand_jacobs',
    category: 'شاي وقهوة',
    unit: 'كيس اقتصادي (400 غرام)',
    packSize: '400 غرام',
    packageQuantity: 1,
    imageUrl: '/assets/images/carton_unit_coffee_jar.jpg',
    images: [
      '/assets/images/carton_unit_coffee_jar.jpg',
      '/assets/images/white_instant_coffee.jpg',
      '/assets/images/white_drip_coffee.jpg',
      '/assets/images/white_coffee_pods.jpg'
    ],
    descriptionAr: 'نكهة ملوك القهوة برائحة ساحرة وسرعة تحضير عالية مناسبة للسوبرماركت.',
    isPerishable: false,
    storageType: 'dry',
    countryOfOrigin: 'ألمانيا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 36000,
    discountPercent: 18,
    badgeType: 'top_seller',
    rating: 4.9,
    reviewsCount: 911,
    isSmartShipping: true,
    subCategory: 'سريعة التحضير'
  },
  {
    barcode: '8001007788992',
    nameAr: 'حبوب قهوة فيرارا كافيه 100% أرابيكا مع صمام تنفيس 1 كجم',
    nameEn: 'Ferrara Caffè 100% Arabica Whole Beans 1kg Valve Pack',
    brand: 'فيرارا (Ferrara)',
    brandId: 'brand_ferrara',
    category: 'شاي وقهوة',
    unit: 'كيس (1 كغم)',
    packSize: '1 كغم',
    packageQuantity: 1,
    imageUrl: '/assets/images/carton_unit_coffee_jar.jpg',
    images: [
      '/assets/images/carton_unit_coffee_jar.jpg',
      '/assets/images/white_espresso_coffee.jpg',
      '/assets/images/white_drip_coffee.jpg',
      '/assets/images/white_coffee_pods.jpg'
    ],
    descriptionAr: 'أرابيكا نقية 100% غنية بنوتات الكراميل والشوكولاتة.',
    isPerishable: false,
    storageType: 'dry',
    countryOfOrigin: 'إيطاليا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 38000,
    discountPercent: 22,
    badgeType: 'top_seller',
    rating: 4.9,
    reviewsCount: 2749,
    isSmartShipping: true,
    subCategory: 'أرابيكا'
  },
  {
    barcode: '6281009911223',
    nameAr: 'منظف ومعقم أطباق مركز بالليمون والنعناع (كرتون 24 عبوة)',
    nameEn: 'Concentrated Dishwashing Liquid & Disinfectant Carton (24 x 500ml)',
    brand: 'فيري النهرين',
    brandId: 'brand_fairy_nahrain',
    category: 'منظفات',
    unit: 'كرتون (24 × 500 مل)',
    packSize: '24 × 500 مل',
    packageQuantity: 24,
    imageUrl: '/assets/images/carton_unit_detergent.jpg',
    images: [
      '/assets/images/carton_unit_detergent.jpg',
      '/assets/images/white_cleaner_bottles.jpg',
      '/assets/images/carton_paper_tissues_main.jpg',
      '/assets/images/carton_personal_care_main.jpg'
    ],
    descriptionAr: 'منظف أطباق ومعقم منزلي فائق الرغوة برائحة الليمون والنعناع مخصص لتجار التجزئة.',
    isPerishable: false,
    storageType: 'ambient',
    countryOfOrigin: 'العراق',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 34000,
    discountPercent: 14,
    badgeType: 'discount',
    rating: 4.8,
    reviewsCount: 142,
    isSmartShipping: true,
    subCategory: 'منظفات الأطباق'
  },
  {
    barcode: '6281009911330',
    nameAr: 'معقم ومطهر أرضيات متعدد الاستخدام برائحة الصنوبر (كرتون 12 لتر)',
    nameEn: 'Multi-Surface Pine Disinfectant & Floor Sanitizer (12 x 1L)',
    brand: 'ديتول الرافدين',
    brandId: 'brand_dettol_rafidain',
    category: 'منظفات',
    unit: 'كرتون (12 × 1 لتر)',
    packSize: '12 × 1 لتر',
    packageQuantity: 12,
    imageUrl: '/assets/images/carton_unit_detergent.jpg',
    images: [
      '/assets/images/carton_unit_detergent.jpg',
      '/assets/images/white_cleaner_bottles.jpg',
      '/assets/images/carton_paper_tissues_main.jpg',
      '/assets/images/carton_personal_care_main.jpg'
    ],
    descriptionAr: 'معقم ومطهر عالي التركيز يقضي على الجراثيم برائحة الصنوبر المنعشة للأسواق والمطاعم.',
    isPerishable: false,
    storageType: 'ambient',
    countryOfOrigin: 'العراق',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 41000,
    discountPercent: 17,
    badgeType: 'promo_day',
    rating: 4.9,
    reviewsCount: 215,
    isSmartShipping: true,
    subCategory: 'مطهرات ومعقمات'
  },
  {
    barcode: '6281009911446',
    nameAr: 'سائل غسيل ملابس أتوماتيك مركز بعبوة اقتصادية (كرتون 6 × 3 لتر)',
    nameEn: 'Concentrated Automatic Laundry Liquid Detergent (6 x 3L)',
    brand: 'تايد بروفيشنال',
    brandId: 'brand_tide_pro',
    category: 'منظفات',
    unit: 'كرتون (6 × 3 لتر)',
    packSize: '6 × 3 لتر',
    packageQuantity: 6,
    imageUrl: '/assets/images/carton_unit_detergent.jpg',
    images: [
      '/assets/images/carton_unit_detergent.jpg',
      '/assets/images/white_cleaner_bottles.jpg',
      '/assets/images/carton_paper_tissues_main.jpg',
      '/assets/images/carton_personal_care_main.jpg'
    ],
    descriptionAr: 'سائل غسيل فائق الفعالية لإزالة البقع الصعبة مناسب لمحلات السوبرماركت والمغاسل.',
    isPerishable: false,
    storageType: 'ambient',
    countryOfOrigin: 'تركيا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 62000,
    discountPercent: 15,
    badgeType: 'top_seller',
    rating: 4.8,
    reviewsCount: 189,
    isSmartShipping: true,
    subCategory: 'منظفات الغسيل'
  },
  {
    barcode: '6281009911552',
    nameAr: 'منظف زجاج وأسطح بخاخ احترافي باللافندر (كرتون 12 عبوة)',
    nameEn: 'Lavender Glass & Surface Cleaner Spray Carton (12 x 750ml)',
    brand: 'جيف كلين',
    brandId: 'brand_jif_clean',
    category: 'منظفات',
    unit: 'كرتون (12 × 750 مل)',
    packSize: '12 × 750 مل',
    packageQuantity: 12,
    imageUrl: '/assets/images/carton_unit_detergent.jpg',
    images: [
      '/assets/images/carton_unit_detergent.jpg',
      '/assets/images/white_cleaner_bottles.jpg',
      '/assets/images/carton_paper_tissues_main.jpg',
      '/assets/images/carton_personal_care_main.jpg'
    ],
    descriptionAr: 'بخاخ منظف وملمع للزجاج والأسطح يزيل الدهون بدون أثر مخصص للمحلات والشركات.',
    isPerishable: false,
    storageType: 'ambient',
    countryOfOrigin: 'تركيا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 27000,
    discountPercent: 15,
    badgeType: 'discount',
    rating: 4.7,
    reviewsCount: 118,
    isSmartShipping: true,
    subCategory: 'منظفات الزجاج'
  },
  // Demo products for key new departments (Beverages / Water & Frozen Foods)
  {
    barcode: '6281008810001',
    nameAr: 'مياه معدنية طبيعية الواحة (شريط 12 × 500 مل)',
    nameEn: 'Al-Waha Natural Mineral Water Pack (12 x 500ml)',
    brand: 'الواحة للمياه المعدنية',
    brandId: 'brand_alwaha_water',
    category: 'مشروبات',
    unit: 'شريط (12 × 500 مل)',
    packSize: '12 × 500 مل',
    packageQuantity: 12,
    imageUrl: '/assets/images/carton_unit_water_pack.jpg',
    images: [
      '/assets/images/carton_unit_water_pack.jpg',
      '/assets/images/carton_beverages_water_case.jpg',
      '/assets/images/carton_unit_beverages.jpg',
      '/assets/images/carton_tea_coffee_main.jpg'
    ],
    descriptionAr: 'مياه شرب معدنية نقية قليلة الصوديوم معبأة آلياً للمتاجر والمطاعم.',
    isPerishable: false,
    storageType: 'ambient',
    countryOfOrigin: 'العراق',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 3000,
    discountPercent: 10,
    badgeType: 'top_seller',
    rating: 4.8,
    reviewsCount: 124,
    isSmartShipping: true,
    subCategory: 'مياه معدنية'
  },
  {
    barcode: '6281008820002',
    nameAr: 'بطاطا مقلية مجمدة جاهزة للقلي الفرات (كرتون 4 × 2.5 كغم)',
    nameEn: 'Al-Furat Frozen French Fries Carton (4 x 2.5kg)',
    brand: 'الفرات للمجمدات',
    brandId: 'brand_furat_frozen',
    category: 'مجمدات',
    unit: 'كرتون (4 × 2.5 كغم)',
    packSize: '4 × 2.5 كغم',
    packageQuantity: 4,
    imageUrl: '/assets/images/carton_frozen_meat_main.jpg',
    images: [
      '/assets/images/carton_frozen_meat_main.jpg',
      '/assets/images/carton_snacks_open_packs.jpg',
      '/assets/images/white_pasta_pack.jpg',
      '/assets/images/carton_dairy_milk_main.jpg'
    ],
    descriptionAr: 'بطاطا مجمدة مقرمشة عالية الجودة مخصصة للمطاعم والسوبرماركت.',
    isPerishable: true,
    storageType: 'frozen',
    countryOfOrigin: 'هولندا',
    standardBarcodeFormat: 'EAN-13',
    oldPrice: 26000,
    discountPercent: 12,
    badgeType: 'promo_day',
    rating: 4.8,
    reviewsCount: 86,
    isSmartShipping: true,
    subCategory: 'بطاطا مجمدة'
  },
  ...branchSeedData.products
];

export const initialSuppliers: SupplierProfile[] = [
  {
    id: 'supp_rafidain',
    companyName: 'شركة الرافدين للتجارة العامة والأغذية',
    contactPerson: 'الحاج جاسم الربيعي',
    phone: '+964 770 123 4567',
    city: 'بغداد',
    address: 'شارع الرشيد - حي الشورجة التجاري',
    categories: ['أرز وحبوب', 'سكر ومحليات', 'زيوت وسمن'],
    rating: 4.9,
    totalVans: 8,
    activeCreditLinesCount: 42,
    isVerified: true,
    businessType: 'wholesaler',
    verificationStatus: 'verified_business',
    accountStatus: 'active',
    kyc: {
      licenseNo: 'BGD-10482',
      taxId: 'TX-901245',
      checklist: [
        { key: 'commercial_license', status: 'approved' },
        { key: 'owner_id', status: 'approved' },
        { key: 'address_proof', status: 'approved' },
        { key: 'phone_verified', status: 'approved' }
      ]
    },
    serviceZoneIds: ['zone_baghdad_karkh', 'zone_baghdad_rusafa', 'zone_najaf_center', 'zone_najaf_kufa', 'zone_karbala_center'],
    orderRules: {
      minOrderValueIQD: 150000
    },
    deliverySettings: {
      hasOwnFleet: true,
      allowPlatformDelivery: false,
      allowStorePickup: true
    },
    createdAt: '2023-01-15'
  },
  {
    id: 'supp_baghdad_hub',
    companyName: 'مجمع بغداد للمواد الاستهلاكية والتوزيع',
    contactPerson: 'المهندس كريم الشمري',
    phone: '+964 780 987 6543',
    city: 'بغداد',
    address: 'المنطقة الصناعية - جميلة القديمة',
    categories: ['ألبان وأجبان', 'معلبات ومخللات', 'مكرونة وشعرية'],
    rating: 4.8,
    totalVans: 12,
    activeCreditLinesCount: 65,
    isVerified: true,
    businessType: 'warehouse',
    verificationStatus: 'verified',
    accountStatus: 'active',
    kyc: {
      licenseNo: 'BGD-22319',
      taxId: 'TX-774512',
      checklist: [
        { key: 'commercial_license', status: 'approved' },
        { key: 'owner_id', status: 'approved' },
        { key: 'address_proof', status: 'approved' },
        { key: 'phone_verified', status: 'approved' }
      ]
    },
    serviceZoneIds: ['zone_baghdad_karkh', 'zone_baghdad_rusafa', 'zone_babil_hilla', 'zone_babil_musayyib', 'zone_karbala_center', 'zone_karbala_hindiya'],
    orderRules: {
      minOrderValueIQD: 120000
    },
    deliverySettings: {
      hasOwnFleet: true,
      allowPlatformDelivery: false,
      allowStorePickup: true
    },
    createdAt: '2023-03-20'
  },
  {
    id: 'supp_dijla',
    companyName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    contactPerson: 'سركار خليل الأربيلي',
    phone: '+964 750 444 3322',
    city: 'أربيل',
    address: 'شارع 100 متري - مجمع المخازن اللوجستية',
    categories: ['مشروبات وشاي', 'زيوت وسمن', 'معلبات ومخللات'],
    rating: 4.7,
    totalVans: 6,
    activeCreditLinesCount: 28,
    isVerified: true,
    businessType: 'authorized_distributor',
    verificationStatus: 'authorized_distributor',
    accountStatus: 'active',
    kyc: {
      licenseNo: 'EBL-55901',
      taxId: 'TX-662018',
      checklist: [
        { key: 'commercial_license', status: 'approved' },
        { key: 'owner_id', status: 'approved' },
        { key: 'address_proof', status: 'approved' },
        { key: 'phone_verified', status: 'approved' }
      ]
    },
    serviceZoneIds: ['zone_baghdad_rusafa', 'zone_najaf_center', 'zone_babil_hilla'],
    orderRules: {
      minOrderValueIQD: 100000
    },
    deliverySettings: {
      hasOwnFleet: false,
      allowPlatformDelivery: true,
      allowStorePickup: true,
      notes: 'توصيل عبر شبكة المنصة (بيانات تجريبية)'
    },
    createdAt: '2023-06-10'
  },
  {
    id: 'supp_furat_pending',
    companyName: 'مؤسسة الفرات الأوسط للتجارة والتوزيع',
    contactPerson: 'علي حسين الكعبي',
    phone: '+964 780 555 7711',
    city: 'النجف',
    address: 'حي السعد - المنطقة التجارية الثانية',
    categories: ['أرز وحبوب', 'معلبات ومخللات'],
    rating: 4.5,
    totalVans: 2,
    activeCreditLinesCount: 0,
    isVerified: false,
    businessType: 'wholesaler',
    verificationStatus: 'pending',
    accountStatus: 'active',
    kyc: {
      licenseNo: 'NJF-44192',
      taxId: 'TX-883210',
      checklist: [
        { key: 'commercial_license', status: 'pending' },
        { key: 'owner_id', status: 'approved' },
        { key: 'address_proof', status: 'pending' },
        { key: 'phone_verified', status: 'approved' }
      ]
    },
    serviceZoneIds: ['zone_baghdad_karkh', 'zone_baghdad_rusafa', 'zone_najaf_center', 'zone_najaf_kufa'],
    orderRules: {
      minOrderValueIQD: 100000
    },
    deliverySettings: {
      hasOwnFleet: true,
      allowPlatformDelivery: false,
      allowStorePickup: true
    },
    createdAt: '2026-11-24'
  }
];

export const initialOffers: SupplierOffer[] = [
  // Product 1: أرز بسمتي هندي (6281007000123)
  {
    id: 'off_rice_rafidain',
    barcode: '6281007000123',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    supplierCity: 'بغداد - الشورجة',
    priceIQD: 28500,
    priceUSD: 18.6,
    minOrderQuantity: 5,
    availableStock: 450,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 45, allowsCash: true },
    discountTiers: [{ minQuantity: 20, discountPercent: 4 }, { minQuantity: 50, discountPercent: 7 }]
  },
  {
    id: 'off_rice_baghdad_hub',
    barcode: '6281007000123',
    supplierId: 'supp_baghdad_hub',
    supplierName: 'مجمع بغداد للمواد الاستهلاكية والتوزيع',
    supplierCity: 'بغداد - جميلة',
    priceIQD: 29000,
    priceUSD: 18.9,
    minOrderQuantity: 2,
    availableStock: 220,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true }
  },
  {
    id: 'off_rice_furat_pending',
    barcode: '6281007000123',
    supplierId: 'supp_furat_pending',
    supplierName: 'مؤسسة الفرات الأوسط للتجارة والتوزيع',
    supplierCity: 'النجف',
    priceIQD: 28200,
    priceUSD: 18.4,
    minOrderQuantity: 3,
    availableStock: 300,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: false, maxCreditDays: 0, allowsCash: true }
  },
  // Product 2: زيت دوار الشمس (6210001234567)
  {
    id: 'off_oil_rafidain',
    barcode: '6210001234567',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    supplierCity: 'بغداد - الشورجة',
    priceIQD: 36000,
    priceUSD: 23.5,
    minOrderQuantity: 10,
    availableStock: 800,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 45, allowsCash: true },
    discountTiers: [{ minQuantity: 30, discountPercent: 5 }]
  },
  {
    id: 'off_oil_dijla',
    barcode: '6210001234567',
    supplierId: 'supp_dijla',
    supplierName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    supplierCity: 'أربيل',
    priceIQD: 35200, // Cheapest
    priceUSD: 23.0,
    minOrderQuantity: 15,
    availableStock: 1200,
    deliveryDays: 2,
    paymentTerms: { allowsCredit: false, maxCreditDays: 0, allowsCash: true } // Cash only
  },
  // Product 3: حليب بودرة كامل الدسم (6281001234501)
  {
    id: 'off_milk_baghdad_hub',
    barcode: '6281001234501',
    supplierId: 'supp_baghdad_hub',
    supplierName: 'مجمع بغداد للمواد الاستهلاكية والتوزيع',
    supplierCity: 'بغداد - جميلة',
    priceIQD: 64000,
    priceUSD: 41.8,
    minOrderQuantity: 3,
    availableStock: 310,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true }
  },
  // Clearance near-expiry offer!
  {
    id: 'off_milk_clearance_rafidain',
    barcode: '6281001234501',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    supplierCity: 'بغداد - الشورجة',
    priceIQD: 48000, // 25% discount!
    priceUSD: 31.3,
    minOrderQuantity: 5,
    availableStock: 65,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 15, allowsCash: true },
    isClearanceNearExpiry: true,
    clearanceDiscountPercent: 25,
    expiryDate: '2026-12-15'
  },
  // Product 4: معجون طماطم لونا (5201002345678)
  {
    id: 'off_tomato_baghdad_hub',
    barcode: '5201002345678',
    supplierId: 'supp_baghdad_hub',
    supplierName: 'مجمع بغداد للمواد الاستهلاكية والتوزيع',
    supplierCity: 'بغداد - جميلة',
    priceIQD: 42000,
    priceUSD: 27.4,
    minOrderQuantity: 4,
    availableStock: 540,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 45, allowsCash: true }
  },
  {
    id: 'off_tomato_dijla',
    barcode: '5201002345678',
    supplierId: 'supp_dijla',
    supplierName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    supplierCity: 'أربيل',
    priceIQD: 40500,
    priceUSD: 26.4,
    minOrderQuantity: 8,
    availableStock: 900,
    deliveryDays: 2,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true }
  },
  // Product 5: سكر أبيض (6281008765432)
  {
    id: 'off_sugar_rafidain',
    barcode: '6281008765432',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    supplierCity: 'بغداد - الشورجة',
    priceIQD: 44000,
    priceUSD: 28.7,
    minOrderQuantity: 10,
    availableStock: 600,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true }
  },
  // Product 6: شاي سيلاني أحمد تي (7622210123456)
  {
    id: 'off_tea_dijla',
    barcode: '7622210123456',
    supplierId: 'supp_dijla',
    supplierName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    supplierCity: 'أربيل',
    priceIQD: 78000,
    priceUSD: 50.9,
    minOrderQuantity: 2,
    availableStock: 180,
    deliveryDays: 2,
    paymentTerms: { allowsCredit: true, maxCreditDays: 60, allowsCash: true }
  },
  // Product 7: تونة خفيفة (6291001239999)
  {
    id: 'off_tuna_baghdad_hub',
    barcode: '6291001239999',
    supplierId: 'supp_baghdad_hub',
    supplierName: 'مجمع بغداد للمواد الاستهلاكية والتوزيع',
    supplierCity: 'بغداد - جميلة',
    priceIQD: 53000,
    priceUSD: 34.6,
    minOrderQuantity: 2,
    availableStock: 420,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true }
  },
  // Product 8: مكرونة إسباغيتي (6281005551234)
  {
    id: 'off_pasta_rafidain',
    barcode: '6281005551234',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    supplierCity: 'بغداد - الشورجة',
    priceIQD: 18500,
    priceUSD: 12.0,
    minOrderQuantity: 5,
    availableStock: 750,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 45, allowsCash: true }
  },
  // ================= Coffee Offers =================
  // Ferarra 2kg (8001007788991)
  {
    id: 'off_coffee_ferrara_2kg_dijla',
    barcode: '8001007788991',
    supplierId: 'supp_dijla',
    supplierName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    supplierCity: 'أربيل',
    priceIQD: 48500,
    priceUSD: 31.7,
    minOrderQuantity: 1,
    availableStock: 350,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 45, allowsCash: true }
  },
  // Maxwell House (7622201456789)
  {
    id: 'off_coffee_maxwell_rafidain',
    barcode: '7622201456789',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    supplierCity: 'بغداد - الشورجة',
    priceIQD: 14500,
    priceUSD: 9.5,
    minOrderQuantity: 2,
    availableStock: 520,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true }
  },
  // Dolce Gusto (7613036987123)
  {
    id: 'off_coffee_dolce_dijla',
    barcode: '7613036987123',
    supplierId: 'supp_dijla',
    supplierName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    supplierCity: 'أربيل',
    priceIQD: 18500,
    priceUSD: 12.1,
    minOrderQuantity: 3,
    availableStock: 280,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true }
  },
  // Ambassador 3x225g (7612654000034)
  {
    id: 'off_coffee_ambassador_hub',
    barcode: '7612654000034',
    supplierId: 'supp_baghdad_hub',
    supplierName: 'مجمع بغداد للمواد الاستهلاكية والتوزيع',
    supplierCity: 'بغداد - جميلة',
    priceIQD: 25500,
    priceUSD: 16.6,
    minOrderQuantity: 2,
    availableStock: 410,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true }
  },
  // Nescafé Gold 400g (7613035554321)
  {
    id: 'off_coffee_nescafe_gold_rafidain',
    barcode: '7613035554321',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    supplierCity: 'بغداد - الشورجة',
    priceIQD: 32000,
    priceUSD: 20.9,
    minOrderQuantity: 1,
    availableStock: 630,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 45, allowsCash: true }
  },
  // Lavazza Qualità Oro 1kg (8000070012345)
  {
    id: 'off_coffee_lavazza_oro_dijla',
    barcode: '8000070012345',
    supplierId: 'supp_dijla',
    supplierName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    supplierCity: 'أربيل',
    priceIQD: 49000,
    priceUSD: 32.0,
    minOrderQuantity: 1,
    availableStock: 210,
    deliveryDays: 2,
    paymentTerms: { allowsCredit: true, maxCreditDays: 45, allowsCash: true }
  },
  // L'OR Lungo Capsules (8711000388221)
  {
    id: 'off_coffee_lor_dijla',
    barcode: '8711000388221',
    supplierId: 'supp_dijla',
    supplierName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    supplierCity: 'أربيل',
    priceIQD: 16500,
    priceUSD: 10.8,
    minOrderQuantity: 2,
    availableStock: 190,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true }
  },
  // Dallmayr prodomo 500g (4008167103714)
  {
    id: 'off_coffee_dallmayr_hub',
    barcode: '4008167103714',
    supplierId: 'supp_baghdad_hub',
    supplierName: 'مجمع بغداد للمواد الاستهلاكية والتوزيع',
    supplierCity: 'بغداد - جميلة',
    priceIQD: 21000,
    priceUSD: 13.7,
    minOrderQuantity: 2,
    availableStock: 340,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true }
  },
  // Jacobs Monarch 400g (8711000543210)
  {
    id: 'off_coffee_jacobs_rafidain',
    barcode: '8711000543210',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    supplierCity: 'بغداد - الشورجة',
    priceIQD: 29500,
    priceUSD: 19.3,
    minOrderQuantity: 2,
    availableStock: 480,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 45, allowsCash: true }
  },
  // Ferrara 100% Arabica 1kg (8001007788992)
  {
    id: 'off_coffee_ferrara_1kg_dijla',
    barcode: '8001007788992',
    supplierId: 'supp_dijla',
    supplierName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    supplierCity: 'أربيل',
    priceIQD: 29800,
    priceUSD: 19.5,
    minOrderQuantity: 1,
    availableStock: 560,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 45, allowsCash: true }
  },
  {
    id: 'off_clean_baghdad',
    barcode: '6281009911223',
    supplierId: 'supp_baghdad_hub',
    supplierName: 'مجمع بغداد للمواد الاستهلاكية والتوزيع',
    supplierCity: 'بغداد',
    priceIQD: 29000,
    priceUSD: 19.3,
    minOrderQuantity: 2,
    availableStock: 420,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true },
    discountTiers: [{ minQuantity: 10, discountPercent: 5 }]
  },
  {
    id: 'off_clean_dijla',
    barcode: '6281009911223',
    supplierId: 'supp_dijla',
    supplierName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    supplierCity: 'أربيل',
    priceIQD: 30500,
    priceUSD: 20.3,
    minOrderQuantity: 1,
    availableStock: 310,
    deliveryDays: 2,
    paymentTerms: { allowsCredit: true, maxCreditDays: 45, allowsCash: true }
  },
  {
    id: 'off_clean_pine_baghdad',
    barcode: '6281009911330',
    supplierId: 'supp_baghdad_hub',
    supplierName: 'مجمع بغداد للمواد الاستهلاكية والتوزيع',
    supplierCity: 'بغداد',
    priceIQD: 34000,
    priceUSD: 22.6,
    minOrderQuantity: 2,
    availableStock: 350,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true },
    discountTiers: [{ minQuantity: 8, discountPercent: 5 }]
  },
  {
    id: 'off_clean_pine_rafidain',
    barcode: '6281009911330',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    supplierCity: 'بغداد',
    priceIQD: 35500,
    priceUSD: 23.6,
    minOrderQuantity: 1,
    availableStock: 280,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 45, allowsCash: true }
  },
  {
    id: 'off_clean_laundry_baghdad',
    barcode: '6281009911446',
    supplierId: 'supp_baghdad_hub',
    supplierName: 'مجمع بغداد للمواد الاستهلاكية والتوزيع',
    supplierCity: 'بغداد',
    priceIQD: 52500,
    priceUSD: 35.0,
    minOrderQuantity: 1,
    availableStock: 240,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true },
    discountTiers: [{ minQuantity: 6, discountPercent: 4 }]
  },
  {
    id: 'off_clean_laundry_dijla',
    barcode: '6281009911446',
    supplierId: 'supp_dijla',
    supplierName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    supplierCity: 'أربيل',
    priceIQD: 54000,
    priceUSD: 36.0,
    minOrderQuantity: 1,
    availableStock: 190,
    deliveryDays: 2,
    paymentTerms: { allowsCredit: true, maxCreditDays: 45, allowsCash: true }
  },
  {
    id: 'off_clean_glass_baghdad',
    barcode: '6281009911552',
    supplierId: 'supp_baghdad_hub',
    supplierName: 'مجمع بغداد للمواد الاستهلاكية والتوزيع',
    supplierCity: 'بغداد',
    priceIQD: 22900,
    priceUSD: 15.2,
    minOrderQuantity: 2,
    availableStock: 380,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true }
  },
  {
    id: 'off_clean_glass_rafidain',
    barcode: '6281009911552',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    supplierCity: 'بغداد',
    priceIQD: 24000,
    priceUSD: 16.0,
    minOrderQuantity: 1,
    availableStock: 260,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 45, allowsCash: true }
  },
  {
    id: 'off_water_alwaha_rafidain',
    barcode: '6281008810001',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    supplierCity: 'بغداد',
    priceIQD: 2700,
    priceUSD: 1.8,
    minOrderQuantity: 10,
    availableStock: 1200,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true }
  },
  {
    id: 'off_frozen_fries_baghdad_hub',
    barcode: '6281008820002',
    supplierId: 'supp_baghdad_hub',
    supplierName: 'مجمع بغداد للمواد الاستهلاكية والتوزيع',
    supplierCity: 'بغداد - جميلة',
    priceIQD: 23000,
    priceUSD: 15.0,
    minOrderQuantity: 3,
    availableStock: 180,
    deliveryDays: 1,
    paymentTerms: { allowsCredit: true, maxCreditDays: 30, allowsCash: true }
  },
  ...branchSeedData.offers
];

export const initialStores: StoreProfile[] = [
  {
    id: 'store_almansoor',
    name: 'سوبرماركت المنصور المركزي',
    ownerName: 'عمار خضير الدوري',
    phone: '+964 771 555 8899',
    city: 'بغداد',
    district: 'حي المنصور - شارع 14 رمضان',
    address: 'قرب ساحة الرواد، عمارة الأمل',
    storeType: 'supermarket',
    walletBalanceIQD: 1850000,
    isVerified: true,
    verificationStatus: 'verified',
    accountStatus: 'active',
    kyc: {
      licenseNo: 'STR-BGD-9012',
      taxId: 'STX-44102',
      checklist: [
        { key: 'commercial_license', status: 'approved' },
        { key: 'owner_id', status: 'approved' },
        { key: 'address_proof', status: 'approved' },
        { key: 'phone_verified', status: 'approved' }
      ]
    },
    customDomainSlug: 'almansoor-market',
    qrScanCount: 428,
    createdAt: '2023-04-10'
  },
  {
    id: 'store_karrada',
    name: 'أسواق دجلة الخير - الكرادة',
    ownerName: 'حيدر الزيدي',
    phone: '+964 770 333 2211',
    city: 'بغداد',
    district: 'الكرادة داخل',
    address: 'محلة 903، زقاق 12',
    storeType: 'grocery',
    walletBalanceIQD: 640000,
    isVerified: true,
    verificationStatus: 'verified',
    accountStatus: 'active',
    kyc: {
      licenseNo: 'STR-BGD-7721',
      taxId: 'STX-31094',
      checklist: [
        { key: 'commercial_license', status: 'approved' },
        { key: 'owner_id', status: 'approved' },
        { key: 'address_proof', status: 'approved' },
        { key: 'phone_verified', status: 'approved' }
      ]
    },
    customDomainSlug: 'dijla-karrada',
    qrScanCount: 215,
    createdAt: '2023-07-19'
  },
  {
    id: 'store_basra_amal',
    name: 'سوبرماركت العشار الذهبي',
    ownerName: 'ضرغام التميمي',
    phone: '+964 780 111 4455',
    city: 'البصرة',
    district: 'العشار',
    address: 'شارع الكويت، قرب جسر الساعي',
    storeType: 'supermarket',
    walletBalanceIQD: 3200000,
    isVerified: true,
    verificationStatus: 'verified',
    accountStatus: 'active',
    kyc: {
      licenseNo: 'STR-BSR-5510',
      taxId: 'STX-88211',
      checklist: [
        { key: 'commercial_license', status: 'approved' },
        { key: 'owner_id', status: 'approved' },
        { key: 'address_proof', status: 'approved' },
        { key: 'phone_verified', status: 'approved' }
      ]
    },
    customDomainSlug: 'ashar-basra',
    qrScanCount: 680,
    createdAt: '2023-02-05'
  },
  {
    id: 'store_najaf_pending',
    name: 'أسواق الغدير للتجارة الحديثة',
    ownerName: 'مهدي عبد الأمير',
    phone: '+964 781 666 3344',
    city: 'النجف',
    district: 'حي الأمير',
    address: 'الشارع الحولي، قرب تقاطع الجامعة',
    storeType: 'grocery',
    walletBalanceIQD: 0,
    isVerified: false,
    verificationStatus: 'pending',
    accountStatus: 'active',
    kyc: {
      licenseNo: 'STR-NJF-1129',
      taxId: 'STX-55209',
      checklist: [
        { key: 'commercial_license', status: 'pending' },
        { key: 'owner_id', status: 'approved' },
        { key: 'address_proof', status: 'pending' },
        { key: 'phone_verified', status: 'approved' }
      ]
    },
    customDomainSlug: 'ghadeer-najaf',
    qrScanCount: 0,
    createdAt: '2026-11-24'
  }
];

export const initialDrivers: DriverProfile[] = [
  {
    id: 'drv_ahmed_baghdad',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    name: 'أحمد كاظم البغدادي',
    phone: '+964 772 888 1234',
    vehiclePlate: 'بغداد 48215 ط',
    vehicleModel: 'تويوتا هايس هاي روف 2023',
    vanWarehouseName: 'فان رقم 1 - قاطع الكرخ والمنصور',
    currentCashCollectedIQD: 1450000,
    isActiveShift: true,
    accountStatus: 'active',
    kyc: {
      licenseNo: 'DRV-BGD-9182',
      checklist: [
        { key: 'commercial_license', status: 'approved' },
        { key: 'owner_id', status: 'approved' },
        { key: 'address_proof', status: 'approved' },
        { key: 'phone_verified', status: 'approved' }
      ]
    },
    shiftStartTime: '2026-11-17T07:30:00Z',
    dailyTargetIQD: 2500000,
    commissionRatePercent: 1.5,
    todayCashSalesIQD: 950000,
    todayCreditSalesIQD: 420000,
    todayDebtCollectedIQD: 500000,
    todayExpensesIQD: 45000,
    availabilityStatus: 'available',
    odometerStartKm: 118420,
    odometerEndKm: 118468,
    fuelLevelPercent: 78,
    chillerTempC: 4.2,
    inspectionChecklist: {
      tiresOk: true,
      chillerOk: true,
      lightsOk: true,
      hygieneOk: true,
      checkedAt: '2026-11-24T07:15:00Z'
    }
  },
  {
    id: 'drv_mustafa_karkh',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    name: 'مصطفى كريم الدليمي',
    phone: '+964 770 512 4488',
    vehiclePlate: 'بغداد 61904 ن',
    vehicleModel: 'هيونداي H-100 مبرد 2024',
    vanWarehouseName: 'فان رقم 2 - قاطع الكرادة والجادرية',
    currentCashCollectedIQD: 820000,
    isActiveShift: true,
    accountStatus: 'active',
    kyc: {
      licenseNo: 'DRV-BGD-7731',
      checklist: [
        { key: 'commercial_license', status: 'approved' },
        { key: 'owner_id', status: 'approved' },
        { key: 'address_proof', status: 'approved' },
        { key: 'phone_verified', status: 'approved' }
      ]
    },
    shiftStartTime: '2026-11-17T07:45:00Z',
    dailyTargetIQD: 2000000,
    commissionRatePercent: 1.5,
    todayCashSalesIQD: 620000,
    todayCreditSalesIQD: 280000,
    todayDebtCollectedIQD: 200000
  },
  {
    id: 'drv_ali_rasheed',
    supplierId: 'supp_baghdad_hub',
    supplierName: 'مجمع بغداد للمواد الاستهلاكية والتوزيع',
    name: 'علي حسن الساعدي',
    phone: '+964 781 444 9900',
    vehiclePlate: 'بغداد 19022 ب',
    vehicleModel: 'كيا موترز بونغو 3 تبريد',
    vanWarehouseName: 'فان رقم 3 - قاطع الرصافة والكرادة',
    currentCashCollectedIQD: 980000,
    isActiveShift: true,
    accountStatus: 'active',
    kyc: {
      licenseNo: 'DRV-BGD-5540',
      checklist: [
        { key: 'commercial_license', status: 'approved' },
        { key: 'owner_id', status: 'approved' },
        { key: 'address_proof', status: 'approved' },
        { key: 'phone_verified', status: 'approved' }
      ]
    },
    shiftStartTime: '2026-11-17T08:00:00Z',
    dailyTargetIQD: 2200000,
    commissionRatePercent: 1.25,
    todayCashSalesIQD: 980000,
    todayCreditSalesIQD: 0,
    todayDebtCollectedIQD: 0
  }
];

export const initialVanInventory: VanInventoryItem[] = [
  {
    id: 'van_inv_1',
    driverId: 'drv_ahmed_baghdad',
    barcode: '6281007000123',
    productName: 'أرز بسمتي هندي عنبر درجة أولى',
    unit: 'كيس (10 كغم)',
    loadedQuantity: 40,
    soldQuantity: 18,
    returnedQuantity: 0,
    damagedQuantity: 0,
    remainingQuantity: 22,
    unitPriceIQD: 28500,
    batchNumber: 'LOT-RICE-2611',
    expiryDate: '2027-08-15',
    bulkDiscountMinQty: 5,
    bulkUnitPriceIQD: 27000
  },
  {
    id: 'van_inv_2',
    driverId: 'drv_ahmed_baghdad',
    barcode: '6210001234567',
    productName: 'زيت دوار الشمس النقي مكرر',
    unit: 'كرتون (12 × 1 لتر)',
    loadedQuantity: 50,
    soldQuantity: 25,
    returnedQuantity: 1,
    damagedQuantity: 0,
    remainingQuantity: 24,
    unitPriceIQD: 36000,
    batchNumber: 'LOT-OIL-2604',
    expiryDate: '2026-12-18',
    bulkDiscountMinQty: 5,
    bulkUnitPriceIQD: 34250
  },
  {
    id: 'van_inv_3',
    driverId: 'drv_ahmed_baghdad',
    barcode: '6281008765432',
    productName: 'سكر أبيض نقي مكرر',
    unit: 'شوال (50 كغم)',
    loadedQuantity: 25,
    soldQuantity: 10,
    returnedQuantity: 0,
    damagedQuantity: 1,
    remainingQuantity: 14,
    unitPriceIQD: 44000,
    batchNumber: 'LOT-SUG-2609',
    expiryDate: '2027-11-30',
    bulkDiscountMinQty: 4,
    bulkUnitPriceIQD: 42000
  },
  {
    id: 'van_inv_4',
    driverId: 'drv_ahmed_baghdad',
    barcode: '6281005551234',
    productName: 'معكرونة إسباغيتي قمح صلب',
    unit: 'كرتون (20 × 500 غرام)',
    loadedQuantity: 60,
    soldQuantity: 32,
    returnedQuantity: 0,
    damagedQuantity: 0,
    remainingQuantity: 28,
    unitPriceIQD: 18500,
    batchNumber: 'LOT-PAS-2607',
    expiryDate: '2026-12-22',
    bulkDiscountMinQty: 6,
    bulkUnitPriceIQD: 17500
  },
  {
    id: 'van_inv_5',
    driverId: 'drv_mustafa_karkh',
    barcode: '6281007000123',
    productName: 'أرز بسمتي هندي عنبر درجة أولى',
    unit: 'كيس (10 كغم)',
    loadedQuantity: 30,
    soldQuantity: 12,
    returnedQuantity: 0,
    damagedQuantity: 0,
    remainingQuantity: 18,
    unitPriceIQD: 28500
  },
  {
    id: 'van_inv_6',
    driverId: 'drv_mustafa_karkh',
    barcode: '6210001234567',
    productName: 'زيت دوار الشمس النقي مكرر',
    unit: 'كرتون (12 × 1 لتر)',
    loadedQuantity: 35,
    soldQuantity: 14,
    returnedQuantity: 0,
    damagedQuantity: 0,
    remainingQuantity: 21,
    unitPriceIQD: 36000
  }
];

export const initialVanRouteStops: VanRouteStop[] = [
  {
    id: 'stop_1',
    driverId: 'drv_ahmed_baghdad',
    storeId: 'store_almansoor',
    storeName: 'سوبرماركت المنصور المركزي',
    district: 'المنصور - شارع 14 رمضان',
    address: 'قرب ساحة الرواد، عمارة الأمل',
    phone: '+964 771 234 5678',
    sequence: 1,
    status: 'sold',
    lastSaleAmountIQD: 570000,
    visitedAt: '2026-11-17T08:40:00Z',
    notes: 'تم تسليم 10 أكياس أرز و 8 كراتين زيت'
  },
  {
    id: 'stop_2',
    driverId: 'drv_ahmed_baghdad',
    storeId: 'store_karrada',
    storeName: 'أسواق دجلة الخير - الكرادة',
    district: 'الكرادة داخل',
    address: 'شارع كرادة داخل قرب تقاطع المسبح',
    phone: '+964 780 991 2233',
    sequence: 2,
    status: 'pending',
    notes: 'يحتاج تجديد رصيد السكر والزيت + تحصيل دفعة آجل'
  },
  {
    id: 'stop_3',
    driverId: 'drv_ahmed_baghdad',
    storeId: 'store_basra_amal',
    storeName: 'سوبرماركت العشار الذهبي',
    district: 'قاطع التوزيع الخارجي',
    address: 'نقطة تسليم الفرع المعتمد',
    phone: '+964 773 410 8822',
    sequence: 3,
    status: 'pending',
    notes: 'طلبية سريعة عند توفر المعكرونة'
  },
  {
    id: 'stop_4',
    driverId: 'drv_mustafa_karkh',
    storeId: 'store_karrada',
    storeName: 'أسواق دجلة الخير - الكرادة',
    district: 'الكرادة داخل',
    address: 'شارع كرادة داخل قرب تقاطع المسبح',
    phone: '+964 780 991 2233',
    sequence: 1,
    status: 'sold',
    lastSaleAmountIQD: 620000,
    visitedAt: '2026-11-17T09:15:00Z'
  }
];

export const initialVanTransactions: VanTransactionRecord[] = [
  {
    id: 'vtx_1001',
    receiptNumber: 'VAN-2026-1001',
    driverId: 'drv_ahmed_baghdad',
    driverName: 'أحمد كاظم البغدادي',
    supplierId: 'supp_rafidain',
    storeId: 'store_almansoor',
    storeName: 'سوبرماركت المنصور المركزي',
    type: 'direct_sale',
    paymentType: 'cash',
    items: [
      {
        barcode: '6281007000123',
        productName: 'أرز بسمتي هندي عنبر درجة أولى',
        unit: 'كيس (10 كغم)',
        quantity: 10,
        unitPriceIQD: 28500,
        totalIQD: 285000
      },
      {
        barcode: '6210001234567',
        productName: 'زيت دوار الشمس النقي مكرر',
        unit: 'كرتون (12 × 1 لتر)',
        quantity: 8,
        unitPriceIQD: 36000,
        totalIQD: 288000
      }
    ],
    totalAmountIQD: 573000,
    createdAt: '2026-11-17T08:40:00Z',
    notes: 'بيع مباشر من الفان + مزامنة فورية لمخزون الكاشير'
  },
  {
    id: 'vtx_1002',
    receiptNumber: 'COL-2026-1002',
    driverId: 'drv_ahmed_baghdad',
    driverName: 'أحمد كاظم البغدادي',
    supplierId: 'supp_rafidain',
    storeId: 'store_almansoor',
    storeName: 'سوبرماركت المنصور المركزي',
    type: 'debt_collection',
    paymentType: 'cash',
    totalAmountIQD: 500000,
    createdAt: '2026-11-17T08:45:00Z',
    notes: 'تحصيل دفعة نقدية من حساب الآجل - وصل ميداني'
  }
];

export const initialCreditAccounts: CreditAccount[] = [
  {
    id: 'cred_almansoor_rafidain',
    supplierId: 'supp_rafidain',
    storeId: 'store_almansoor',
    storeName: 'سوبرماركت المنصور المركزي',
    creditLimitIQD: 15000000, // 15 million IQD
    currentUsedCreditIQD: 4850000,
    availableCreditIQD: 10150000,
    isBlocked: false,
    supplierExceptionAllowed: false,
    paymentTermDays: 45,
    aging: {
      bucket0_30: 3200000,
      bucket31_60: 1650000,
      bucket61_90: 0,
      bucket90Plus: 0
    },
    lastPaymentDate: '2026-10-24'
  },
  {
    id: 'cred_almansoor_baghdad_hub',
    supplierId: 'supp_baghdad_hub',
    storeId: 'store_almansoor',
    storeName: 'سوبرماركت المنصور المركزي',
    creditLimitIQD: 8000000,
    currentUsedCreditIQD: 2100000,
    availableCreditIQD: 5900000,
    isBlocked: false,
    supplierExceptionAllowed: true,
    paymentTermDays: 30,
    aging: {
      bucket0_30: 2100000,
      bucket31_60: 0,
      bucket61_90: 0,
      bucket90Plus: 0
    },
    lastPaymentDate: '2026-11-01'
  },
  {
    id: 'cred_karrada_rafidain',
    supplierId: 'supp_rafidain',
    storeId: 'store_karrada',
    storeName: 'أسواق دجلة الخير - الكرادة',
    creditLimitIQD: 5000000,
    currentUsedCreditIQD: 5400000, // Exceeded!
    availableCreditIQD: 0,
    isBlocked: true,
    blockReason: 'تجاوز سقف الائتمان المسموح به ووجود فواتير متأخرة تجاوزت 60 يوماً',
    supplierExceptionAllowed: false,
    paymentTermDays: 30,
    aging: {
      bucket0_30: 1200000,
      bucket31_60: 2400000,
      bucket61_90: 1800000,
      bucket90Plus: 0
    },
    lastPaymentDate: '2026-09-15'
  }
];

export const initialLedgerEntries: LedgerEntry[] = [
  {
    id: 'led_1',
    creditAccountId: 'cred_almansoor_rafidain',
    supplierId: 'supp_rafidain',
    storeId: 'store_almansoor',
    referenceType: 'OPENING_BALANCE',
    referenceId: 'INIT-2026',
    entryDate: '2026-09-01',
    dueDate: '2026-10-15',
    debitIQD: 2500000,
    creditIQD: 0,
    runningBalanceIQD: 2500000,
    descriptionAr: 'رصيد افتتاحي معتمد من مطابقة كشف الحساب',
    isReversed: false
  },
  {
    id: 'led_2',
    creditAccountId: 'cred_almansoor_rafidain',
    supplierId: 'supp_rafidain',
    storeId: 'store_almansoor',
    referenceType: 'PAYMENT',
    referenceId: 'RCT-4921',
    entryDate: '2026-09-28',
    debitIQD: 0,
    creditIQD: 2500000,
    runningBalanceIQD: 0,
    descriptionAr: 'تسديد نقدي عبر مندوب التوزيع أحمد كاظم (وصل رقم 4921)',
    isReversed: false
  },
  {
    id: 'led_3',
    creditAccountId: 'cred_almansoor_rafidain',
    supplierId: 'supp_rafidain',
    storeId: 'store_almansoor',
    referenceType: 'INVOICE',
    referenceId: 'INV-8812',
    entryDate: '2026-10-12',
    dueDate: '2026-11-26',
    debitIQD: 1650000,
    creditIQD: 0,
    runningBalanceIQD: 1650000,
    descriptionAr: 'فاتورة توريد طلبية مواد غذائية - أرز وسكر',
    isReversed: false
  },
  {
    id: 'led_4',
    creditAccountId: 'cred_almansoor_rafidain',
    supplierId: 'supp_rafidain',
    storeId: 'store_almansoor',
    referenceType: 'INVOICE',
    referenceId: 'INV-9045',
    entryDate: '2026-10-28',
    dueDate: '2026-12-12',
    debitIQD: 3200000,
    creditIQD: 0,
    runningBalanceIQD: 4850000,
    descriptionAr: 'فاتورة توريد زيت عافية ومعكرونة إسباغيتي',
    isReversed: false
  },
  {
    id: 'led_sub_104',
    creditAccountId: 'cred_almansoor_baghdad_hub',
    supplierId: 'supp_baghdad_hub',
    storeId: 'store_almansoor',
    referenceType: 'INVOICE',
    referenceId: 'ord_sub_104',
    entryDate: '2026-11-24',
    dueDate: '2026-12-24',
    debitIQD: 336000,
    creditIQD: 0,
    runningBalanceIQD: 2100000,
    descriptionAr: 'فاتورة طلبية جملة رقم ord_sub_104 - 1 صنف',
    isReversed: false
  }
];

export const initialStoreInventory: StoreInventoryItem[] = [
  {
    id: 'st_inv_1',
    storeId: 'store_almansoor',
    barcode: '6281007000123',
    productName: 'أرز بسمتي هندي عنبر درجة أولى',
    category: 'أرز وحبوب',
    unit: 'كيس (10 كغم)',
    stockQuantity: 4, // Low stock alert!
    reorderLevel: 8,
    costPriceIQD: 28500,
    retailSellingPriceIQD: 33000,
    expiryDate: '2027-08-30',
    isNearExpiry: false,
    isLowStock: true,
    monthlyAverageSales: 35
  },
  {
    id: 'st_inv_2',
    storeId: 'store_almansoor',
    barcode: '6210001234567',
    productName: 'زيت دوار الشمس النقي مكرر',
    category: 'زيوت وسمن',
    unit: 'كرتون (12 × 1 لتر)',
    stockQuantity: 18,
    reorderLevel: 10,
    costPriceIQD: 36000,
    retailSellingPriceIQD: 42000,
    expiryDate: '2027-01-12',
    isNearExpiry: false,
    isLowStock: false,
    monthlyAverageSales: 50
  },
  {
    id: 'st_inv_3',
    storeId: 'store_almansoor',
    barcode: '6281001234501',
    productName: 'حليب بودرة كامل الدسم فوري',
    category: 'ألبان وأجبان',
    unit: 'كرتون (24 × 400 غرام)',
    stockQuantity: 6,
    reorderLevel: 5,
    costPriceIQD: 64000,
    retailSellingPriceIQD: 74000,
    expiryDate: '2026-12-06', // Near expiry within 1 month!
    isNearExpiry: true,
    isLowStock: false,
    monthlyAverageSales: 22
  },
  {
    id: 'st_inv_4',
    storeId: 'store_almansoor',
    barcode: '5201002345678',
    productName: 'معجون طماطم تركي مركز',
    category: 'معلبات ومخللات',
    unit: 'كرتون (48 × 800 غرام)',
    stockQuantity: 2, // Low stock alert!
    reorderLevel: 6,
    costPriceIQD: 42000,
    retailSellingPriceIQD: 49000,
    expiryDate: '2027-10-01',
    isNearExpiry: false,
    isLowStock: true,
    monthlyAverageSales: 28
  },
  {
    id: 'st_inv_5',
    storeId: 'store_almansoor',
    barcode: '7622210123456',
    productName: 'شاي سيلاني أسود كلاسيك',
    category: 'مشروبات وشاي',
    unit: 'كرتون (24 × 400 غرام)',
    stockQuantity: 12,
    reorderLevel: 5,
    costPriceIQD: 78000,
    retailSellingPriceIQD: 90000,
    expiryDate: '2028-05-10',
    isNearExpiry: false,
    isLowStock: false,
    monthlyAverageSales: 16
  },
  {
    id: 'st_inv_6',
    storeId: 'store_almansoor',
    barcode: '6281008765432',
    productName: 'سكر أبيض نقي مكرر عالي النقاوة',
    category: 'سكر ومحليات',
    unit: 'شوال (50 كغم)',
    stockQuantity: 14,
    reorderLevel: 6,
    costPriceIQD: 44000,
    retailSellingPriceIQD: 51000,
    expiryDate: '2028-12-01',
    isNearExpiry: false,
    isLowStock: false,
    monthlyAverageSales: 38
  },
  {
    id: 'st_inv_7',
    storeId: 'store_almansoor',
    barcode: '6291001239999',
    productName: 'تونة خفيفة قطع في زيت دوار الشمس',
    category: 'معلبات ومخللات',
    unit: 'كرتون (48 × 185 غرام)',
    stockQuantity: 9,
    reorderLevel: 5,
    costPriceIQD: 53000,
    retailSellingPriceIQD: 62000,
    expiryDate: '2026-12-16',
    isNearExpiry: true,
    isLowStock: false,
    monthlyAverageSales: 20
  },
  {
    id: 'st_inv_8',
    storeId: 'store_almansoor',
    barcode: '6281005551234',
    productName: 'معكرونة إسباغيتي قمح صلب',
    category: 'مكرونة وشعرية',
    unit: 'كرتون (20 × 500 غرام)',
    stockQuantity: 22,
    reorderLevel: 8,
    costPriceIQD: 18500,
    retailSellingPriceIQD: 23000,
    expiryDate: '2027-01-25',
    isNearExpiry: false,
    isLowStock: false,
    monthlyAverageSales: 44
  },
  {
    id: 'st_inv_9',
    storeId: 'store_almansoor',
    barcode: '8001007788991',
    productName: 'حبوب قهوة فيرارا للماكينات 2 كغم إيطالية',
    category: 'قهوة ومشروبات ساخنة',
    unit: 'كيس (2 كغم)',
    stockQuantity: 11,
    reorderLevel: 4,
    costPriceIQD: 48500,
    retailSellingPriceIQD: 58000,
    expiryDate: '2027-09-25',
    isNearExpiry: false,
    isLowStock: false,
    monthlyAverageSales: 18
  },
  {
    id: 'st_inv_10',
    storeId: 'store_almansoor',
    barcode: '7613035554321',
    productName: 'قهوة سريعة التحضير نسكافيه جولد 400 غرام',
    category: 'قهوة ومشروبات ساخنة',
    unit: 'مرطبان (400 غرام)',
    stockQuantity: 16,
    reorderLevel: 6,
    costPriceIQD: 32000,
    retailSellingPriceIQD: 38500,
    expiryDate: '2026-12-22',
    isNearExpiry: true,
    isLowStock: false,
    monthlyAverageSales: 30
  },
  {
    id: 'st_inv_11',
    storeId: 'store_almansoor',
    barcode: '6281009911223',
    productName: 'منظف ومعقم أطباق مركز بالليمون (كرتون 24)',
    category: 'منظفات وعناية',
    unit: 'كرتون (24 × 500 مل)',
    stockQuantity: 3,
    reorderLevel: 5,
    costPriceIQD: 29000,
    retailSellingPriceIQD: 35000,
    expiryDate: '2028-04-20',
    isNearExpiry: false,
    isLowStock: true,
    monthlyAverageSales: 24
  },
  {
    id: 'st_inv_12',
    storeId: 'store_almansoor',
    barcode: '6281009911330',
    productName: 'معقم ومطهر أرضيات برائحة الصنوبر (كرتون 12)',
    category: 'منظفات وعناية',
    unit: 'كرتون (12 × 1 لتر)',
    stockQuantity: 15,
    reorderLevel: 5,
    costPriceIQD: 34000,
    retailSellingPriceIQD: 41000,
    expiryDate: '2028-07-12',
    isNearExpiry: false,
    isLowStock: false,
    monthlyAverageSales: 19
  }
];

export const initialSubOrders: SubOrder[] = [
  {
    id: 'ord_sub_101',
    parentOrderId: 'ord_main_1',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    storeId: 'store_almansoor',
    storeName: 'سوبرماركت المنصور المركزي',
    storePhone: '+964 771 555 8899',
    storeCity: 'بغداد',
    storeAddress: 'حي المنصور - شارع 14 رمضان',
    items: [
      {
        barcode: '6281007000123',
        productName: 'أرز بسمتي هندي عنبر درجة أولى',
        unit: 'كيس (10 كغم)',
        quantity: 10,
        unitPriceIQD: 28500,
        totalPriceIQD: 285000
      },
      {
        barcode: '6210001234567',
        productName: 'زيت دوار الشمس النقي مكرر',
        unit: 'كرتون (12 × 1 لتر)',
        quantity: 15,
        unitPriceIQD: 36000,
        totalPriceIQD: 540000
      }
    ],
    subtotalIQD: 825000,
    paymentMethod: 'credit',
    status: 'out_for_delivery',
    deliveryType: 'supplier_fleet',
    assignedDriverId: 'drv_ahmed_baghdad',
    assignedDriverName: 'أحمد كاظم البغدادي',
    deliveryPin: '4192',
    createdAt: '2026-11-08T08:15:00Z',
    notes: 'التسليم في الصباح قبل ازدحام شارع 14 رمضان'
  },
  {
    id: 'ord_sub_102',
    parentOrderId: 'ord_main_1',
    supplierId: 'supp_baghdad_hub',
    supplierName: 'مجمع بغداد للمواد الاستهلاكية والتوزيع',
    storeId: 'store_almansoor',
    storeName: 'سوبرماركت المنصور المركزي',
    storePhone: '+964 771 555 8899',
    storeCity: 'بغداد',
    storeAddress: 'حي المنصور - شارع 14 رمضان',
    items: [
      {
        barcode: '5201002345678',
        productName: 'معجون طماطم تركي مركز',
        unit: 'كرتون (48 × 800 غرام)',
        quantity: 8,
        unitPriceIQD: 42000,
        totalPriceIQD: 336000
      }
    ],
    subtotalIQD: 336000,
    paymentMethod: 'credit',
    status: 'assigned_driver',
    deliveryType: 'supplier_fleet',
    assignedDriverId: 'drv_ali_rasheed',
    assignedDriverName: 'علي حسن الساعدي',
    deliveryPin: '7308',
    createdAt: '2026-11-08T08:15:00Z'
  },
  {
    id: 'ord_sub_103',
    parentOrderId: 'ord_main_2',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    storeId: 'store_almansoor',
    storeName: 'سوبرماركت المنصور المركزي',
    storePhone: '+964 771 555 8899',
    storeCity: 'بغداد',
    storeAddress: 'حي المنصور - شارع 14 رمضان',
    items: [
      {
        barcode: '6281008765432',
        productName: 'سكر أبيض نقي مكرر عالي النقاوة',
        unit: 'شوال (50 كغم)',
        quantity: 6,
        unitPriceIQD: 44000,
        totalPriceIQD: 264000
      }
    ],
    subtotalIQD: 264000,
    paymentMethod: 'cod',
    status: 'delivered',
    deliveryType: 'supplier_fleet',
    assignedDriverId: 'drv_ahmed_baghdad',
    assignedDriverName: 'أحمد كاظم البغدادي',
    deliveryPin: '5914',
    paidAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    deliveredAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    notes: 'تم التسليم في الفرع الرئيسي'
  },
  {
    id: 'ord_sub_104',
    parentOrderId: 'ord_main_3',
    supplierId: 'supp_baghdad_hub',
    supplierName: 'مجمع بغداد للمواد الاستهلاكية والتوزيع',
    storeId: 'store_almansoor',
    storeName: 'سوبرماركت المنصور المركزي',
    storePhone: '+964 771 555 8899',
    storeCity: 'بغداد',
    storeAddress: 'حي المنصور - شارع 14 رمضان',
    items: [
      {
        barcode: '5201002345678',
        productName: 'معجون طماطم تركي مركز',
        unit: 'كرتون (48 × 800 غرام)',
        quantity: 8,
        unitPriceIQD: 42000,
        totalPriceIQD: 336000
      }
    ],
    subtotalIQD: 336000,
    paymentMethod: 'credit',
    status: 'disputed',
    deliveryType: 'supplier_fleet',
    assignedDriverId: 'drv_ali_rasheed',
    assignedDriverName: 'علي حسن الساعدي',
    deliveryPin: '8420',
    deliveredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    notes: 'إبلاغ عن تلف جزئي في كرتونين أثناء التفريغ'
  },
  {
    id: 'ord_sub_105',
    parentOrderId: 'ord_main_4',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    storeId: 'store_karrada',
    storeName: 'أسواق دجلة الخير - الكرادة',
    storePhone: '+964 770 444 7711',
    storeCity: 'بغداد',
    storeAddress: 'الكرادة داخل - قرب ساحة كهرمانة',
    items: [
      {
        barcode: '6281005551234',
        productName: 'معكرونة إسباغيتي قمح صلب',
        unit: 'كرتون (20 × 500 غرام)',
        quantity: 12,
        unitPriceIQD: 18500,
        totalPriceIQD: 222000
      }
    ],
    subtotalIQD: 222000,
    paymentMethod: 'cod',
    status: 'pending',
    deliveryType: 'supplier_fleet',
    deliveryPin: '3619',
    createdAt: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
    notes: 'طلبية بانتظار اعتماد المورد منذ أكثر من 24 ساعة'
  },
  // ================= PHASE D2 DEMO SUB-ORDERS FOR PLATFORM DELIVERY DISPATCH =================
  {
    id: 'ord_sub_201',
    parentOrderId: 'ord_main_d2_1',
    supplierId: 'supp_dijla',
    supplierName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    storeId: 'store_najaf_pending',
    storeName: 'أسواق الغدير للتجارة الحديثة',
    storePhone: '+964 781 666 3344',
    storeCity: 'النجف',
    storeAddress: 'النجف - حي الأمير - الشارع الحولي، قرب تقاطع الجامعة',
    items: [
      {
        barcode: '6281007000123',
        productName: 'أرز بسمتي هندي عنبر درجة أولى',
        unit: 'كيس (10 كغم)',
        quantity: 6,
        unitPriceIQD: 28500,
        totalPriceIQD: 171000
      }
    ],
    subtotalIQD: 171000,
    paymentMethod: 'credit',
    status: 'approved',
    deliveryType: 'platform_driver',
    deliveryZoneId: 'zone_najaf_center',
    deliveryJobId: 'djob_201_open',
    deliveryPin: '5182',
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    notes: 'شحنة بانتظار التوزيع على شبكة المنصة (النجف المركز)'
  },
  {
    id: 'ord_sub_202',
    parentOrderId: 'ord_main_d2_2',
    supplierId: 'supp_dijla',
    supplierName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    storeId: 'store_najaf_pending',
    storeName: 'أسواق الغدير للتجارة الحديثة',
    storePhone: '+964 781 666 3344',
    storeCity: 'النجف',
    storeAddress: 'النجف - حي الأمير - الشارع الحولي، قرب تقاطع الجامعة',
    items: [
      {
        barcode: '6210001234567',
        productName: 'زيت دوار الشمس النقي مكرر',
        unit: 'كرتون (12 × 1 لتر)',
        quantity: 5,
        unitPriceIQD: 36000,
        totalPriceIQD: 180000
      }
    ],
    subtotalIQD: 180000,
    paymentMethod: 'credit',
    status: 'assigned_driver',
    deliveryType: 'platform_driver',
    deliveryZoneId: 'zone_najaf_center',
    deliveryJobId: 'djob_202_accepted',
    assignedDriverId: 'ddrv_partner_furat_1',
    assignedDriverName: 'سجاد كريم الحسناوي (سائق شريك)',
    deliveryPin: '6420',
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    notes: 'شحنة مقبولة من شركة الفرات وجاهزة للتحرك للاستلام'
  },
  {
    id: 'ord_sub_203',
    parentOrderId: 'ord_main_d2_3',
    supplierId: 'supp_dijla',
    supplierName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    storeId: 'store_najaf_pending',
    storeName: 'أسواق الغدير للتجارة الحديثة',
    storePhone: '+964 781 666 3344',
    storeCity: 'النجف',
    storeAddress: 'النجف - حي الأمير - الشارع الحولي، قرب تقاطع الجامعة',
    items: [
      {
        barcode: '5201002345678',
        productName: 'معجون طماطم تركي مركز',
        unit: 'كرتون (48 × 800 غرام)',
        quantity: 4,
        unitPriceIQD: 42000,
        totalPriceIQD: 168000
      }
    ],
    subtotalIQD: 168000,
    paymentMethod: 'credit',
    status: 'delivered',
    deliveryType: 'platform_driver',
    deliveryZoneId: 'zone_najaf_center',
    deliveryJobId: 'djob_203_delivered',
    assignedDriverId: 'ddrv_partner_furat_1',
    assignedDriverName: 'سجاد كريم الحسناوي (سائق شريك)',
    deliveryPin: '7741',
    deliveredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    notes: 'تم التسليم بنجاح عبر شبكة توصيل المنصة'
  },
  {
    id: 'ord_sub_204',
    parentOrderId: 'ord_main_d2_4',
    supplierId: 'supp_dijla',
    supplierName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    storeId: 'store_najaf_pending',
    storeName: 'أسواق الغدير للتجارة الحديثة',
    storePhone: '+964 781 666 3344',
    storeCity: 'النجف',
    storeAddress: 'النجف - حي الأمير - الشارع الحولي، قرب تقاطع الجامعة',
    items: [
      {
        barcode: '6281005551234',
        productName: 'معكرونة إسباغيتي قمح صلب',
        unit: 'كرتون (20 × 500 غرام)',
        quantity: 7,
        unitPriceIQD: 18500,
        totalPriceIQD: 129500
      }
    ],
    subtotalIQD: 129500,
    paymentMethod: 'credit',
    status: 'assigned_driver',
    deliveryType: 'platform_driver',
    deliveryZoneId: 'zone_najaf_center',
    deliveryJobId: 'djob_204_failed',
    assignedDriverId: 'ddrv_partner_furat_1',
    assignedDriverName: 'سجاد كريم الحسناوي (سائق شريك)',
    deliveryPin: '9033',
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    notes: 'مهمة فشلت بسبب إغلاق المتجر وقت الظهيرة وتنتظر إعادة التوزيع'
  }
];

export const initialDisputes: Dispute[] = [
  {
    id: 'disp_101',
    subOrderId: 'ord_sub_104',
    openedBy: 'store',
    reasonCode: 'damaged',
    description: 'وصول كرتونين من معجون الطماطم التركي بحالة منبعجة وتسرب في العبوات عند الاستلام.',
    claimedAmountIQD: 84000,
    status: 'open',
    createdAt: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
    notes: [
      {
        id: 'dnote_1',
        at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
        author: 'المدير العام (Super Admin)',
        text: 'تم استلام صور الشحنة ومخاطبة مستودع مجمع بغداد لتأكيد الاستبدال أو الخصم الآجل.'
      }
    ]
  },
  {
    id: 'disp_102',
    subOrderId: 'ord_sub_103',
    openedBy: 'store',
    reasonCode: 'missing_items',
    description: 'نقص شوال واحد من شحنة السكر الأبيض المسلّمة للفرع، وتم استكمال تسليمه من الفان في اليوم التالي.',
    claimedAmountIQD: 44000,
    status: 'resolved',
    resolution: {
      type: 'replacement',
      amountIQD: 44000,
      restockToSupplier: false,
      note: 'تم تسليم الشوال الناقص عبر مندوب التوزيع وتأكيد الاستلام من أمين المخزن.',
      resolvedBy: 'admin_root'
    },
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    resolvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    notes: []
  }
];

export const initialCollectivePools: CollectiveBuyingPool[] = [
  {
    id: 'pool_sugar_50',
    barcode: '6281008765432',
    productName: 'سكر أبيض نقي مكرر (شوال 50 كغم)',
    targetQuantity: 100,
    currentPledgedQuantity: 74,
    standardPriceIQD: 44000,
    factoryBulkPriceIQD: 39500, // 10% discount from factory
    discountPercentage: 10.2,
    deadline: '2026-11-12T20:00:00Z',
    supplierId: 'supp_rafidain',
    supplierName: 'شركة الرافدين للتجارة العامة والأغذية',
    participantsCount: 8,
    status: 'active'
  },
  {
    id: 'pool_oil_sunflower',
    barcode: '6210001234567',
    productName: 'زيت دوار الشمس عافية (كرتون 12 × 1 لتر)',
    targetQuantity: 200,
    currentPledgedQuantity: 165,
    standardPriceIQD: 36000,
    factoryBulkPriceIQD: 32400,
    discountPercentage: 10.0,
    deadline: '2026-11-10T18:00:00Z',
    supplierId: 'supp_dijla',
    supplierName: 'مجموعة دجلة للمشروبات والسلع الغذائية',
    participantsCount: 14,
    status: 'active'
  }
];

export const initialPosters: StorePosterConfig[] = [
  {
    storeId: 'store_almansoor',
    storeName: 'سوبرماركت المنصور المركزي',
    slug: 'almansoor-market',
    tagline: 'تسوق من البيت ونوصلك لباب الدار في المنصور',
    phone: '+964 771 555 8899',
    themeColor: '#0E6E5C',
    qrDestinationUrl: 'https://souqaljumla.iq/store/almansoor-market',
    totalScans: 428,
    lastScannedAt: '2026-11-08T11:20:00Z'
  }
];

export const initialStorePOSSales = [
  {
    id: 'sale_27357',
    receiptNumber: 27357,
    storeId: 'store_almansoor',
    orderMode: 'in_store' as const,
    customerName: 'كريم العامري',
    paymentType: 'cash' as const,
    items: [
      { barcode: '6210001234567', productName: 'زيت دوار الشمس النقي مكرر', quantity: 2, unitPriceIQD: 42000 },
      { barcode: '6281007000123', productName: 'أرز بسمتي هندي عنبر درجة أولى', quantity: 1, unitPriceIQD: 33000 }
    ],
    subtotalIQD: 117000,
    discountIQD: 0,
    totalIQD: 117000,
    profitIQD: 16500,
    createdAt: '2026-11-15T09:15:00Z'
  },
  {
    id: 'sale_27358',
    receiptNumber: 27358,
    storeId: 'store_almansoor',
    orderMode: 'online_order' as const,
    customerName: 'سارة الشمري',
    paymentType: 'card' as const,
    items: [
      { barcode: '7613035554321', productName: 'قهوة سريعة التحضير نسكافيه جولد 400 غرام', quantity: 2, unitPriceIQD: 38500 },
      { barcode: '6281001234501', productName: 'حليب بودرة كامل الدسم فوري', quantity: 1, unitPriceIQD: 74000 }
    ],
    subtotalIQD: 151000,
    discountIQD: 5000,
    totalIQD: 146000,
    profitIQD: 18000,
    createdAt: '2026-11-15T10:30:00Z'
  },
  {
    id: 'sale_27359',
    receiptNumber: 27359,
    storeId: 'store_almansoor',
    orderMode: 'take_away' as const,
    customerName: 'حسين الربيعي',
    paymentType: 'cash' as const,
    items: [
      { barcode: '7622210123456', productName: 'شاي سيلاني أسود كلاسيك', quantity: 1, unitPriceIQD: 90000 },
      { barcode: '6281008765432', productName: 'سكر أبيض نقي مكرر عالي النقاوة', quantity: 2, unitPriceIQD: 51000 }
    ],
    subtotalIQD: 192000,
    discountIQD: 0,
    totalIQD: 192000,
    profitIQD: 26000,
    createdAt: '2026-11-15T11:45:00Z'
  },
  {
    id: 'sale_27360',
    receiptNumber: 27360,
    storeId: 'store_almansoor',
    orderMode: 'in_store' as const,
    customerName: 'مطبخ المنصور الأهلي',
    paymentType: 'credit_ledger' as const,
    items: [
      { barcode: '5201002345678', productName: 'معجون طماطم تركي مركز', quantity: 2, unitPriceIQD: 49000 },
      { barcode: '6281005551234', productName: 'معكرونة إسباغيتي قمح صلب', quantity: 3, unitPriceIQD: 23000 }
    ],
    subtotalIQD: 167000,
    discountIQD: 0,
    totalIQD: 167000,
    profitIQD: 27500,
    createdAt: '2026-11-15T13:10:00Z'
  },
  {
    id: 'sale_27361',
    receiptNumber: 27361,
    storeId: 'store_almansoor',
    orderMode: 'online_order' as const,
    customerName: 'أحمد الدوري',
    paymentType: 'cash' as const,
    items: [
      { barcode: '8001007788991', productName: 'حبوب قهوة فيرارا للماكينات 2 كغم إيطالية', quantity: 1, unitPriceIQD: 58000 },
      { barcode: '6281009911330', productName: 'معقم ومطهر أرضيات برائحة الصنوبر (كرتون 12)', quantity: 2, unitPriceIQD: 41000 }
    ],
    subtotalIQD: 140000,
    discountIQD: 0,
    totalIQD: 140000,
    profitIQD: 23500,
    createdAt: '2026-11-15T14:20:00Z'
  }
];

export const initialSupplierInventoryBatches: SupplierInventoryBatch[] = [
  {
    id: 'sup_batch_raf_1',
    supplierId: 'supp_rafidain',
    barcode: '6281001234501',
    productName: 'حليب بودرة كامل الدسم فوري (دفعة مستودع الشورجة)',
    category: 'ألبان وبيض',
    unit: 'كرتون (24 × 400 غرام)',
    stockQuantity: 65,
    costPriceIQD: 56000,
    wholesalePriceIQD: 64000,
    expiryDate: '2026-12-08',
    batchCode: 'BATCH-RAF-2601'
  },
  {
    id: 'sup_batch_raf_2',
    supplierId: 'supp_rafidain',
    barcode: '5201002345678',
    productName: 'معجون طماطم تركي مركز لونا',
    category: 'معلبات وأغذية محفوظة',
    unit: 'كرتون (48 × 800 غرام)',
    stockQuantity: 42,
    costPriceIQD: 37000,
    wholesalePriceIQD: 42000,
    expiryDate: '2026-12-15',
    batchCode: 'BATCH-RAF-2602'
  },
  {
    id: 'sup_batch_raf_3',
    supplierId: 'supp_rafidain',
    barcode: '6281005551234',
    productName: 'معكرونة إسباغيتي قمح صلب',
    category: 'مواد غذائية أساسية',
    unit: 'كرتون (20 × 500 غرام)',
    stockQuantity: 110,
    costPriceIQD: 15500,
    wholesalePriceIQD: 18500,
    expiryDate: '2026-12-21',
    batchCode: 'BATCH-RAF-2603'
  },
  {
    id: 'sup_batch_raf_4',
    supplierId: 'supp_rafidain',
    barcode: '6210001234567',
    productName: 'زيت دوار الشمس النقي مكرر عافية',
    category: 'زيوت وسمن ودهون',
    unit: 'كرتون (12 × 1 لتر)',
    stockQuantity: 85,
    costPriceIQD: 32500,
    wholesalePriceIQD: 36000,
    expiryDate: '2027-01-10',
    batchCode: 'BATCH-RAF-2604'
  },
  {
    id: 'sup_batch_raf_5',
    supplierId: 'supp_rafidain',
    barcode: '6281008765432',
    productName: 'سكر أبيض نقي مكرر عالي النقاوة',
    category: 'مواد غذائية أساسية',
    unit: 'شوال (50 كغم)',
    stockQuantity: 54,
    costPriceIQD: 39000,
    wholesalePriceIQD: 44000,
    expiryDate: '2027-01-24',
    batchCode: 'BATCH-RAF-2605'
  }
];

export const initialVanExpenses: VanExpenseRecord[] = [
  {
    id: 'vexp_1',
    driverId: 'drv_ahmed_baghdad',
    supplierId: 'supp_rafidain',
    category: 'fuel',
    description: 'تعبئة وقود ديزل للفان — محطة المنصور',
    amountIQD: 30000,
    receiptRef: 'FUEL-8821',
    createdAt: '2026-11-24T07:50:00Z'
  },
  {
    id: 'vexp_2',
    driverId: 'drv_ahmed_baghdad',
    supplierId: 'supp_rafidain',
    category: 'loading_labor',
    description: 'أجور عمال تنزيل دفعة الأرز والسكر',
    amountIQD: 15000,
    receiptRef: 'LAB-104',
    createdAt: '2026-11-24T08:55:00Z'
  }
];

export const initialVanReturns: VanReturnRecord[] = [
  {
    id: 'vret_1',
    rmaNumber: 'RMA-2026-401',
    driverId: 'drv_ahmed_baghdad',
    supplierId: 'supp_rafidain',
    storeId: 'store_almansoor',
    storeName: 'سوبرماركت المنصور المركزي',
    barcode: '6210001234567',
    productName: 'زيت دوار الشمس النقي مكرر',
    unit: 'كرتون (12 × 1 لتر)',
    quantity: 1,
    unitPriceIQD: 36000,
    creditNoteAmountIQD: 36000,
    type: 'return',
    batchNumber: 'LOT-OIL-2604',
    expiryDate: '2026-12-18',
    reason: 'زيادة طلب عند الزبون — عبوة سليمة أُعيدت لمخزون الفان',
    createdAt: '2026-11-24T09:10:00Z'
  },
  {
    id: 'vret_2',
    rmaNumber: 'RMA-2026-402',
    driverId: 'drv_ahmed_baghdad',
    supplierId: 'supp_rafidain',
    storeId: 'store_karrada',
    storeName: 'أسواق دجلة الخير - الكرادة',
    barcode: '6281008765432',
    productName: 'سكر أبيض نقي مكرر',
    unit: 'شوال (50 كغم)',
    quantity: 1,
    unitPriceIQD: 44000,
    creditNoteAmountIQD: 44000,
    type: 'damage',
    batchNumber: 'LOT-SUG-2609',
    expiryDate: '2027-11-30',
    reason: 'تمزق في الشوال أثناء المناولة — تم عزله عن البيع',
    createdAt: '2026-11-24T10:25:00Z'
  }
];

export const initialShiftReports: ShiftCloseReport[] = [
  {
    id: 'SHIFT-20261123-01',
    driverId: 'drv_ahmed_baghdad',
    driverName: 'أحمد كاظم البغدادي',
    supplierId: 'supp_rafidain',
    date: '2026-11-23T18:10:00Z',
    expectedCashIQD: 1840000,
    actualCashIQD: 1840000,
    cashVarianceIQD: 0,
    totalOrdersDelivered: 4,
    totalDirectVanSales: 72,
    returnsCount: 1,
    totalExpensesIQD: 35000,
    totalCreditSalesIQD: 540000,
    totalDebtCollectedIQD: 650000,
    odometerStartKm: 118340,
    odometerEndKm: 118420,
    strikeRatePercent: 85,
    notes: 'مطابقة تامة للصندوق واعتماد المحاسب',
    status: 'settled',
    settledAt: '2026-11-23T18:45:00Z'
  }
];

// ================= PLATFORM DELIVERY NETWORK SEED (DEMO DATA — PHASE D1) =================

const demoDateDaysFromNow = (days: number): string =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

export const initialDeliveryPartners: DeliveryPartner[] = [
  {
    id: 'dp_furat_logistics',
    registrationCode: 'DP-100101',
    type: 'company',
    name: 'شركة الفرات اللوجستية للنقل المبرد (تجريبي)',
    phone: '+964 780 100 2001',
    city: 'النجف الأشرف',
    governorateId: 'gov_najaf',
    serviceZoneIds: ['zone_najaf_center', 'zone_najaf_kufa', 'zone_karbala_center'],
    accountStatus: 'active',
    statusReason: 'شريك معتمد للتشغيل التجريبي في الفرات الأوسط',
    statusChangedAt: '2026-11-10T09:00:00Z',
    statusChangedBy: 'admin_platform',
    kyc: {
      licenseNo: 'LOG-NJF-2026',
      checklist: [
        { key: 'driver_license', status: 'approved' },
        { key: 'vehicle_registration', status: 'approved' },
        { key: 'insurance', status: 'approved' },
        { key: 'vehicle_inspection', status: 'approved' }
      ]
    },
    payoutAccount: {
      method: 'bank',
      accountRef: 'IQ-DEMO-BANK-101'
    },
    acceptedTermsAt: '2026-11-10T08:30:00Z',
    termsVersion: 'draft-v1-needs-legal-review',
    createdAt: '2026-11-10T08:30:00Z'
  },
  {
    id: 'dp_haider_individual',
    registrationCode: 'DP-100102',
    type: 'individual',
    name: 'حيدر عبد الله الخفاجي (سائق شريك تجريبي)',
    phone: '+964 781 200 3002',
    city: 'كربلاء المقدسة',
    governorateId: 'gov_karbala',
    serviceZoneIds: ['zone_karbala_center', 'zone_karbala_hindiya'],
    accountStatus: 'active',
    statusReason: 'موافقة تشغيلية بعد فحص وثائق البيك أب',
    statusChangedAt: '2026-11-14T10:15:00Z',
    statusChangedBy: 'admin_platform',
    kyc: {
      licenseNo: 'DRV-KRB-3302',
      checklist: [
        { key: 'driver_license', status: 'approved' },
        { key: 'vehicle_registration', status: 'approved' },
        { key: 'insurance', status: 'approved' },
        { key: 'vehicle_inspection', status: 'approved' }
      ]
    },
    payoutAccount: {
      method: 'zaincash',
      accountRef: 'ZC-DEMO-07812003002'
    },
    acceptedTermsAt: '2026-11-14T09:00:00Z',
    termsVersion: 'draft-v1-needs-legal-review',
    createdAt: '2026-11-14T09:00:00Z'
  },
  {
    id: 'dp_babil_pending',
    registrationCode: 'DP-100103',
    type: 'individual',
    name: 'مهند طارق الجبوري (طلب معلق تجريبي)',
    phone: '+964 772 300 4003',
    city: 'الحلة - بابل',
    governorateId: 'gov_babil',
    serviceZoneIds: ['zone_babil_hilla', 'zone_babil_musayyib'],
    accountStatus: 'pending',
    kyc: {
      licenseNo: 'DRV-BBL-9910',
      checklist: [
        { key: 'driver_license', status: 'pending' },
        { key: 'vehicle_registration', status: 'pending' },
        { key: 'insurance', status: 'pending' },
        { key: 'vehicle_inspection', status: 'pending' }
      ]
    },
    payoutAccount: {
      method: 'cash'
    },
    acceptedTermsAt: '2026-11-26T11:20:00Z',
    termsVersion: 'draft-v1-needs-legal-review',
    createdAt: '2026-11-26T11:20:00Z'
  }
];

export const initialDeliveryVehicles: DeliveryVehicle[] = [
  {
    id: 'dveh_platform_ref_1',
    ownerType: 'platform',
    plateNumber: 'NJF-9010-PL (تجريبي)',
    vehicleClass: 'refrigerated_truck',
    makeModel: 'إيسوزو NPR مبرد (أسطول المنصة)',
    year: 2024,
    capacityUnits: 250,
    temperatureSupport: ['ambient', 'chilled', 'frozen'],
    status: 'active',
    statusReason: 'مركبة تبريد مركزية تابعة للمنصة',
    statusChangedAt: '2026-11-01T08:00:00Z',
    statusChangedBy: 'admin_platform',
    docsExpiry: {
      registrationExpiry: demoDateDaysFromNow(220),
      insuranceExpiry: demoDateDaysFromNow(180),
      inspectionExpiry: demoDateDaysFromNow(12) // Expiring within 30 days to trigger alert!
    },
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'dveh_furat_small_1',
    ownerType: 'partner',
    partnerId: 'dp_furat_logistics',
    plateNumber: 'NJF-4421-PT (تجريبي)',
    vehicleClass: 'small_truck',
    makeModel: 'كيا بونغو 3 صندوق مغلق',
    year: 2022,
    capacityUnits: 90,
    temperatureSupport: ['ambient'],
    status: 'active',
    statusReason: 'مركبة معتمدة للتشغيل في النجف وكربلاء',
    statusChangedAt: '2026-11-10T09:00:00Z',
    statusChangedBy: 'admin_platform',
    docsExpiry: {
      registrationExpiry: demoDateDaysFromNow(200),
      insuranceExpiry: demoDateDaysFromNow(190),
      inspectionExpiry: demoDateDaysFromNow(150)
    },
    createdAt: '2026-11-10T08:30:00Z'
  },
  {
    id: 'dveh_haider_pickup_1',
    ownerType: 'partner',
    partnerId: 'dp_haider_individual',
    plateNumber: 'KRB-3180-PT (تجريبي)',
    vehicleClass: 'pickup',
    makeModel: 'تويوتا هايلوكس بيك أب',
    year: 2021,
    capacityUnits: 35,
    temperatureSupport: ['ambient'],
    status: 'active',
    statusReason: 'مركبة شريك فردي معتمدة في كربلاء',
    statusChangedAt: '2026-11-14T10:15:00Z',
    statusChangedBy: 'admin_platform',
    docsExpiry: {
      registrationExpiry: demoDateDaysFromNow(18), // Also within 30 days
      insuranceExpiry: demoDateDaysFromNow(120),
      inspectionExpiry: demoDateDaysFromNow(90)
    },
    createdAt: '2026-11-14T09:00:00Z'
  },
  {
    id: 'dveh_babil_pending_1',
    ownerType: 'partner',
    partnerId: 'dp_babil_pending',
    plateNumber: 'BBL-7712-PT (تجريبي)',
    vehicleClass: 'pickup',
    makeModel: 'ميتسوبيشي L200',
    year: 2020,
    capacityUnits: 35,
    temperatureSupport: ['ambient'],
    status: 'pending',
    docsExpiry: {
      registrationExpiry: demoDateDaysFromNow(240),
      insuranceExpiry: demoDateDaysFromNow(240)
    },
    createdAt: '2026-11-26T11:20:00Z'
  }
];

export const initialDeliveryDrivers: DeliveryDriver[] = [
  {
    id: 'ddrv_platform_najaf_1',
    providerType: 'platform',
    name: 'عباس فاضل الموسوي (سائق منصة)',
    phone: '+964 780 911 0001',
    licenseNo: 'PLT-NJF-1101',
    licenseExpiry: demoDateDaysFromNow(300),
    assignedVehicleId: 'dveh_platform_ref_1',
    governorateId: 'gov_najaf',
    serviceZoneIds: ['zone_najaf_center', 'zone_najaf_kufa', 'zone_karbala_center'],
    accountStatus: 'active',
    isAvailable: true,
    availability: 'online',
    cashOnHandIQD: 0,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'ddrv_platform_babil_2',
    providerType: 'platform',
    name: 'زيدون حسين المعموري (سائق منصة)',
    phone: '+964 780 911 0002',
    licenseNo: 'PLT-BBL-1102',
    licenseExpiry: demoDateDaysFromNow(280),
    governorateId: 'gov_babil',
    serviceZoneIds: ['zone_babil_hilla', 'zone_babil_musayyib'],
    accountStatus: 'active',
    isAvailable: true,
    availability: 'online',
    cashOnHandIQD: 0,
    createdAt: '2026-11-05T08:00:00Z'
  },
  {
    id: 'ddrv_partner_furat_1',
    providerType: 'partner',
    partnerId: 'dp_furat_logistics',
    name: 'سجاد كريم الحسناوي (سائق شريك)',
    phone: '+964 780 100 2099',
    licenseNo: 'PRT-NJF-2099',
    licenseExpiry: demoDateDaysFromNow(210),
    assignedVehicleId: 'dveh_furat_small_1',
    governorateId: 'gov_najaf',
    serviceZoneIds: ['zone_najaf_center', 'zone_najaf_kufa'],
    accountStatus: 'active',
    isAvailable: true,
    availability: 'online',
    cashOnHandIQD: 0,
    createdAt: '2026-11-10T09:00:00Z'
  },
  {
    id: 'ddrv_partner_haider_1',
    providerType: 'partner',
    partnerId: 'dp_haider_individual',
    name: 'حيدر عبد الله الخفاجي (سائق شريك تجريبي)',
    phone: '+964 781 200 3002',
    licenseNo: 'DRV-KRB-3302',
    licenseExpiry: demoDateDaysFromNow(180),
    assignedVehicleId: 'dveh_haider_pickup_1',
    governorateId: 'gov_karbala',
    serviceZoneIds: ['zone_karbala_center', 'zone_karbala_hindiya'],
    accountStatus: 'active',
    isAvailable: true,
    availability: 'online',
    cashOnHandIQD: 0,
    createdAt: '2026-11-14T10:15:00Z'
  }
];

export const initialDeliveryPlatformSettings: DeliveryPlatformSettings = {
  freeDeliveryThresholdIQD: 250000, // قيمة تجريبية للعرض — قابلة للتعديل من الإدارة
  partnerCommissionPercent: 0,
  codAllowedForPartners: false,
  staleOpenJobMinutes: 30,
  maxActiveJobsPerDriver: 3,
  outsideCoveragePolicy: 'admin_only',
  vehicleClassDefaults: [
    {
      vehicleClass: 'motorcycle',
      labelAr: 'دراجة نارية / ستوتة',
      labelEn: 'Motorcycle / Cargo Bike',
      capacityUnits: 12,
      temperatureSupport: ['ambient']
    },
    {
      vehicleClass: 'pickup',
      labelAr: 'بيك أب',
      labelEn: 'Pickup Truck',
      capacityUnits: 35,
      temperatureSupport: ['ambient']
    },
    {
      vehicleClass: 'small_truck',
      labelAr: 'شاحنة صغيرة (كيا / بونغو)',
      labelEn: 'Small Truck',
      capacityUnits: 90,
      temperatureSupport: ['ambient']
    },
    {
      vehicleClass: 'medium_truck',
      labelAr: 'شاحنة متوسطة',
      labelEn: 'Medium Truck',
      capacityUnits: 300,
      temperatureSupport: ['ambient']
    },
    {
      vehicleClass: 'refrigerated_truck',
      labelAr: 'شاحنة مبردة',
      labelEn: 'Refrigerated Truck',
      capacityUnits: 250,
      temperatureSupport: ['ambient', 'chilled', 'frozen']
    }
  ],
  updatedAt: '2026-11-01T08:00:00Z',
  updatedBy: 'admin_platform'
};

export const initialDeliveryRateRules: DeliveryRateRule[] = [
  // Najaf Zone Override (example showing Zone > Governorate specificity)
  {
    id: 'rate_najaf_center_moto',
    nameAr: 'تعرفة النجف المركز - دراجة (قيمة تجريبية)',
    nameEn: 'Najaf Center - Motorcycle (Demo)',
    scope: { governorateId: 'gov_najaf', deliveryZoneId: 'zone_najaf_center' },
    vehicleClass: 'motorcycle',
    baseFeeIQD: 3000,
    perUnitFeeIQD: 250,
    minFeeIQD: 4000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  // Governorate Rules: Najaf
  {
    id: 'rate_gov_najaf_moto',
    nameAr: 'تعرفة محافظة النجف - دراجة (تجريبي)',
    nameEn: 'Najaf Gov - Motorcycle (Demo)',
    scope: { governorateId: 'gov_najaf' },
    vehicleClass: 'motorcycle',
    baseFeeIQD: 3500,
    perUnitFeeIQD: 300,
    minFeeIQD: 5000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_gov_najaf_pickup',
    nameAr: 'تعرفة محافظة النجف - بيك أب (تجريبي)',
    nameEn: 'Najaf Gov - Pickup (Demo)',
    scope: { governorateId: 'gov_najaf' },
    vehicleClass: 'pickup',
    baseFeeIQD: 7000,
    perUnitFeeIQD: 350,
    minFeeIQD: 8000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_gov_najaf_small',
    nameAr: 'تعرفة محافظة النجف - شاحنة صغيرة (تجريبي)',
    nameEn: 'Najaf Gov - Small Truck (Demo)',
    scope: { governorateId: 'gov_najaf' },
    vehicleClass: 'small_truck',
    baseFeeIQD: 12000,
    perUnitFeeIQD: 300,
    minFeeIQD: 15000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_gov_najaf_medium',
    nameAr: 'تعرفة محافظة النجف - شاحنة متوسطة (تجريبي)',
    nameEn: 'Najaf Gov - Medium Truck (Demo)',
    scope: { governorateId: 'gov_najaf' },
    vehicleClass: 'medium_truck',
    baseFeeIQD: 20000,
    perUnitFeeIQD: 250,
    minFeeIQD: 25000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_gov_najaf_ref',
    nameAr: 'تعرفة محافظة النجف - شاحنة مبردة (تجريبي)',
    nameEn: 'Najaf Gov - Refrigerated Truck (Demo)',
    scope: { governorateId: 'gov_najaf' },
    vehicleClass: 'refrigerated_truck',
    baseFeeIQD: 16000,
    perUnitFeeIQD: 400,
    minFeeIQD: 20000,
    refrigeratedSurchargeIQD: 6000,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  // Governorate Rules: Karbala
  {
    id: 'rate_gov_karbala_moto',
    nameAr: 'تعرفة محافظة كربلاء - دراجة (تجريبي)',
    nameEn: 'Karbala Gov - Motorcycle (Demo)',
    scope: { governorateId: 'gov_karbala' },
    vehicleClass: 'motorcycle',
    baseFeeIQD: 3500,
    perUnitFeeIQD: 300,
    minFeeIQD: 5000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_gov_karbala_pickup',
    nameAr: 'تعرفة محافظة كربلاء - بيك أب (تجريبي)',
    nameEn: 'Karbala Gov - Pickup (Demo)',
    scope: { governorateId: 'gov_karbala' },
    vehicleClass: 'pickup',
    baseFeeIQD: 7500,
    perUnitFeeIQD: 350,
    minFeeIQD: 8500,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_gov_karbala_small',
    nameAr: 'تعرفة محافظة كربلاء - شاحنة صغيرة (تجريبي)',
    nameEn: 'Karbala Gov - Small Truck (Demo)',
    scope: { governorateId: 'gov_karbala' },
    vehicleClass: 'small_truck',
    baseFeeIQD: 12500,
    perUnitFeeIQD: 300,
    minFeeIQD: 15000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_gov_karbala_medium',
    nameAr: 'تعرفة محافظة كربلاء - شاحنة متوسطة (تجريبي)',
    nameEn: 'Karbala Gov - Medium Truck (Demo)',
    scope: { governorateId: 'gov_karbala' },
    vehicleClass: 'medium_truck',
    baseFeeIQD: 21000,
    perUnitFeeIQD: 250,
    minFeeIQD: 25000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_gov_karbala_ref',
    nameAr: 'تعرفة محافظة كربلاء - شاحنة مبردة (تجريبي)',
    nameEn: 'Karbala Gov - Refrigerated Truck (Demo)',
    scope: { governorateId: 'gov_karbala' },
    vehicleClass: 'refrigerated_truck',
    baseFeeIQD: 17000,
    perUnitFeeIQD: 400,
    minFeeIQD: 20000,
    refrigeratedSurchargeIQD: 6500,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  // Governorate Rules: Babil
  {
    id: 'rate_gov_babil_moto',
    nameAr: 'تعرفة محافظة بابل - دراجة (تجريبي)',
    nameEn: 'Babil Gov - Motorcycle (Demo)',
    scope: { governorateId: 'gov_babil' },
    vehicleClass: 'motorcycle',
    baseFeeIQD: 4000,
    perUnitFeeIQD: 300,
    minFeeIQD: 5000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_gov_babil_pickup',
    nameAr: 'تعرفة محافظة بابل - بيك أب (تجريبي)',
    nameEn: 'Babil Gov - Pickup (Demo)',
    scope: { governorateId: 'gov_babil' },
    vehicleClass: 'pickup',
    baseFeeIQD: 8000,
    perUnitFeeIQD: 350,
    minFeeIQD: 9000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_gov_babil_small',
    nameAr: 'تعرفة محافظة بابل - شاحنة صغيرة (تجريبي)',
    nameEn: 'Babil Gov - Small Truck (Demo)',
    scope: { governorateId: 'gov_babil' },
    vehicleClass: 'small_truck',
    baseFeeIQD: 13000,
    perUnitFeeIQD: 300,
    minFeeIQD: 16000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_gov_babil_medium',
    nameAr: 'تعرفة محافظة بابل - شاحنة متوسطة (تجريبي)',
    nameEn: 'Babil Gov - Medium Truck (Demo)',
    scope: { governorateId: 'gov_babil' },
    vehicleClass: 'medium_truck',
    baseFeeIQD: 22000,
    perUnitFeeIQD: 250,
    minFeeIQD: 26000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_gov_babil_ref',
    nameAr: 'تعرفة محافظة بابل - شاحنة مبردة (تجريبي)',
    nameEn: 'Babil Gov - Refrigerated Truck (Demo)',
    scope: { governorateId: 'gov_babil' },
    vehicleClass: 'refrigerated_truck',
    baseFeeIQD: 17500,
    perUnitFeeIQD: 400,
    minFeeIQD: 21000,
    refrigeratedSurchargeIQD: 6500,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  // Global Fallback Rules (for Baghdad or any other zone)
  {
    id: 'rate_default_moto',
    nameAr: 'التعرفة العامة الافتراضية - دراجة (تجريبي)',
    nameEn: 'Global Default - Motorcycle (Demo)',
    scope: {},
    vehicleClass: 'motorcycle',
    baseFeeIQD: 4000,
    perUnitFeeIQD: 300,
    minFeeIQD: 5000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_default_pickup',
    nameAr: 'التعرفة العامة الافتراضية - بيك أب (تجريبي)',
    nameEn: 'Global Default - Pickup (Demo)',
    scope: {},
    vehicleClass: 'pickup',
    baseFeeIQD: 8000,
    perUnitFeeIQD: 400,
    minFeeIQD: 10000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_default_small',
    nameAr: 'التعرفة العامة الافتراضية - شاحنة صغيرة (تجريبي)',
    nameEn: 'Global Default - Small Truck (Demo)',
    scope: {},
    vehicleClass: 'small_truck',
    baseFeeIQD: 14000,
    perUnitFeeIQD: 350,
    minFeeIQD: 17000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_default_medium',
    nameAr: 'التعرفة العامة الافتراضية - شاحنة متوسطة (تجريبي)',
    nameEn: 'Global Default - Medium Truck (Demo)',
    scope: {},
    vehicleClass: 'medium_truck',
    baseFeeIQD: 24000,
    perUnitFeeIQD: 300,
    minFeeIQD: 28000,
    refrigeratedSurchargeIQD: 0,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  },
  {
    id: 'rate_default_ref',
    nameAr: 'التعرفة العامة الافتراضية - شاحنة مبردة (تجريبي)',
    nameEn: 'Global Default - Refrigerated Truck (Demo)',
    scope: {},
    vehicleClass: 'refrigerated_truck',
    baseFeeIQD: 18000,
    perUnitFeeIQD: 450,
    minFeeIQD: 22000,
    refrigeratedSurchargeIQD: 7000,
    isActive: true,
    createdAt: '2026-11-01T08:00:00Z'
  }
];

export const initialDeliveryJobs: DeliveryJob[] = [
  {
    id: 'djob_201_open',
    subOrderId: 'ord_sub_201',
    supplierId: 'supp_dijla',
    storeId: 'store_najaf_pending',
    governorateId: 'gov_najaf',
    deliveryZoneId: 'zone_najaf_center',
    pickup: {
      name: 'مجموعة دجلة للمشروبات والسلع الغذائية',
      phone: '+964 750 444 3322',
      city: 'أربيل',
      address: 'شارع 100 متري - مجمع المخازن اللوجستية'
    },
    dropoff: {
      name: 'أسواق الغدير للتجارة الحديثة',
      phone: '+964 781 666 3344',
      city: 'النجف',
      address: 'حي الأمير - الشارع الحولي، قرب تقاطع الجامعة'
    },
    unitsCount: 6,
    requiredTemperature: 'ambient',
    paymentMethod: 'credit',
    orderSubtotalIQD: 171000,
    estimatedPayoutIQD: 12000,
    status: 'open',
    pickupPin: '3519',
    attempts: 0,
    createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    history: [
      {
        status: 'open',
        at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        actorType: 'system',
        actorName: 'النظام',
        note: 'فتح مهمة توصيل تلقائياً بعد اعتماد المورد للطلب'
      }
    ]
  },
  {
    id: 'djob_202_accepted',
    subOrderId: 'ord_sub_202',
    supplierId: 'supp_dijla',
    storeId: 'store_najaf_pending',
    governorateId: 'gov_najaf',
    deliveryZoneId: 'zone_najaf_center',
    pickup: {
      name: 'مجموعة دجلة للمشروبات والسلع الغذائية',
      phone: '+964 750 444 3322',
      city: 'أربيل',
      address: 'شارع 100 متري - مجمع المخازن اللوجستية'
    },
    dropoff: {
      name: 'أسواق الغدير للتجارة الحديثة',
      phone: '+964 781 666 3344',
      city: 'النجف',
      address: 'حي الأمير - الشارع الحولي، قرب تقاطع الجامعة'
    },
    unitsCount: 5,
    requiredTemperature: 'ambient',
    paymentMethod: 'credit',
    orderSubtotalIQD: 180000,
    estimatedPayoutIQD: 12000,
    status: 'accepted',
    assignedPartnerId: 'dp_furat_logistics',
    assignedDriverId: 'ddrv_partner_furat_1',
    assignedVehicleId: 'dveh_furat_small_1',
    pickupPin: '2468',
    attempts: 1,
    createdAt: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
    acceptedAt: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
    history: [
      {
        status: 'open',
        at: new Date(Date.now() - 110 * 60 * 1000).toISOString(),
        actorType: 'system',
        actorName: 'النظام',
        note: 'فتح مهمة توصيل للطلب ord_sub_202'
      },
      {
        status: 'accepted',
        at: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
        actorType: 'partner',
        actorId: 'dp_furat_logistics',
        actorName: 'شركة الفرات اللوجستية للنقل المبرد (تجريبي)',
        note: 'تم قبول المهمة وتخصيص المركبة NJF-4421-PT'
      }
    ]
  },
  {
    id: 'djob_203_delivered',
    subOrderId: 'ord_sub_203',
    supplierId: 'supp_dijla',
    storeId: 'store_najaf_pending',
    governorateId: 'gov_najaf',
    deliveryZoneId: 'zone_najaf_center',
    pickup: {
      name: 'مجموعة دجلة للمشروبات والسلع الغذائية',
      phone: '+964 750 444 3322',
      city: 'أربيل',
      address: 'شارع 100 متري - مجمع المخازن اللوجستية'
    },
    dropoff: {
      name: 'أسواق الغدير للتجارة الحديثة',
      phone: '+964 781 666 3344',
      city: 'النجف',
      address: 'حي الأمير - الشارع الحولي، قرب تقاطع الجامعة'
    },
    unitsCount: 4,
    requiredTemperature: 'ambient',
    paymentMethod: 'credit',
    orderSubtotalIQD: 168000,
    estimatedPayoutIQD: 12000,
    status: 'delivered',
    assignedPartnerId: 'dp_furat_logistics',
    assignedDriverId: 'ddrv_partner_furat_1',
    assignedVehicleId: 'dveh_furat_small_1',
    pickupPin: '4110',
    attempts: 1,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    acceptedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 20 * 60 * 1000).toISOString(),
    pickedUpAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(),
    deliveredAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    history: [
      {
        status: 'open',
        at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        actorType: 'system',
        actorName: 'النظام',
        note: 'فتح مهمة التوصيل'
      },
      {
        status: 'accepted',
        at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 20 * 60 * 1000).toISOString(),
        actorType: 'partner',
        actorId: 'dp_furat_logistics',
        actorName: 'شركة الفرات اللوجستية للنقل المبرد (تجريبي)',
        note: 'تم قبول المهمة'
      },
      {
        status: 'picked_up',
        at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString(),
        actorType: 'driver',
        actorId: 'ddrv_partner_furat_1',
        actorName: 'سجاد كريم الحسناوي (سائق شريك)',
        note: 'تم التحقق من رمز الاستلام من المستودع'
      },
      {
        status: 'delivered',
        at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        actorType: 'driver',
        actorId: 'ddrv_partner_furat_1',
        actorName: 'سجاد كريم الحسناوي (سائق شريك)',
        note: 'تم التسليم للمتجر برمز PIN'
      }
    ]
  },
  {
    id: 'djob_204_failed',
    subOrderId: 'ord_sub_204',
    supplierId: 'supp_dijla',
    storeId: 'store_najaf_pending',
    governorateId: 'gov_najaf',
    deliveryZoneId: 'zone_najaf_center',
    pickup: {
      name: 'مجموعة دجلة للمشروبات والسلع الغذائية',
      phone: '+964 750 444 3322',
      city: 'أربيل',
      address: 'شارع 100 متري - مجمع المخازن اللوجستية'
    },
    dropoff: {
      name: 'أسواق الغدير للتجارة الحديثة',
      phone: '+964 781 666 3344',
      city: 'النجف',
      address: 'حي الأمير - الشارع الحولي، قرب تقاطع الجامعة'
    },
    unitsCount: 7,
    requiredTemperature: 'ambient',
    paymentMethod: 'credit',
    orderSubtotalIQD: 129500,
    estimatedPayoutIQD: 12000,
    status: 'failed',
    assignedPartnerId: 'dp_furat_logistics',
    assignedDriverId: 'ddrv_partner_furat_1',
    assignedVehicleId: 'dveh_furat_small_1',
    pickupPin: '8314',
    attempts: 1,
    failure: {
      reasonCode: 'store_closed',
      note: 'المتجر مغلق وقت الظهيرة ولم يتم الرد على الهاتف — يرجى إعادة فتح المهمة',
      failedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      failedBy: 'سجاد كريم الحسناوي (سائق شريك)'
    },
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    acceptedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    history: [
      {
        status: 'open',
        at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        actorType: 'system',
        actorName: 'النظام',
        note: 'فتح مهمة توصيل للطلب ord_sub_204'
      },
      {
        status: 'accepted',
        at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
        actorType: 'partner',
        actorId: 'dp_furat_logistics',
        actorName: 'شركة الفرات اللوجستية للنقل المبرد (تجريبي)',
        note: 'قبول المهمة'
      },
      {
        status: 'failed',
        at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        actorType: 'driver',
        actorId: 'ddrv_partner_furat_1',
        actorName: 'سجاد كريم الحسناوي (سائق شريك)',
        note: 'store_closed: المتجر مغلق وقت الظهيرة ولم يتم الرد على الهاتف — يرجى إعادة فتح المهمة'
      }
    ]
  }
];

export const initialGeoFences: GeoFence[] = [
  {
    id: 'fence_najaf_center',
    nameAr: 'سياق مركز النجف الأشرف الدائري',
    nameEn: 'Najaf Center Circle Fence',
    color: '#3b82f6',
    shape: 'circle',
    center: { lat: 32.0000, lng: 44.3360 },
    radiusMeters: 12000,
    areaKm2: 452.389,
    purpose: 'delivery_zone',
    enforcement: 'warning_only',
    matchBy: 'store_location',
    status: 'active',
    governorateId: 'gov_najaf',
    members: [
      { type: 'store', id: 'store_najaf_pending', name: 'أسواق الغدير للتجارة الحديثة' },
      { type: 'delivery_partner', id: 'dp_furat_logistics', name: 'شركة الفرات للنقل السريع والتبريد' },
      { type: 'delivery_driver', id: 'ddrv_platform_najaf_1', name: 'حسين علي النجفي (أسطول المنصة)' }
    ],
    notes: [
      { id: 'not_1', text: 'سياق أساسي لتغطية وسط النجف الأشرف ومحيط الحرم المطهر', author: 'المدير العام', createdAt: new Date().toISOString() }
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'fence_kufa_polygon',
    nameAr: 'منطقة كوفة - مضلع التوزيع الحصري',
    nameEn: 'Kufa Exclusive Polygon Zone',
    color: '#10b981',
    shape: 'polygon',
    polygon: [
      { lat: 32.0450, lng: 44.3800 },
      { lat: 32.0600, lng: 44.4200 },
      { lat: 32.0200, lng: 44.4500 },
      { lat: 31.9900, lng: 44.4100 }
    ],
    areaKm2: 24.500,
    purpose: 'supplier_exclusive',
    enforcement: 'strict_block',
    matchBy: 'dropoff_location',
    status: 'active',
    governorateId: 'gov_najaf',
    members: [
      { type: 'supplier', id: 'supp_rafidain', name: 'شركة الرافدين للتجارة العامة والأغذية' }
    ],
    notes: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'fence_baghdad_karkh',
    nameAr: 'سياق الكرخ التجاري - بغداد',
    nameEn: 'Baghdad Karkh Commercial Fence',
    color: '#f59e0b',
    shape: 'polygon',
    polygon: [
      { lat: 33.3500, lng: 44.3200 },
      { lat: 33.3600, lng: 44.3800 },
      { lat: 33.2800, lng: 44.4000 },
      { lat: 33.2400, lng: 44.3300 }
    ],
    areaKm2: 85.200,
    purpose: 'delivery_zone',
    enforcement: 'warning_only',
    matchBy: 'store_location',
    status: 'active',
    governorateId: 'gov_baghdad',
    members: [],
    notes: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'fence_karbala_zone',
    nameAr: 'سياق كربلاء المقدسة المركزي',
    nameEn: 'Karbala Central Circle Fence',
    color: '#8b5cf6',
    shape: 'circle',
    center: { lat: 32.6160, lng: 44.0249 },
    radiusMeters: 10000,
    areaKm2: 314.159,
    purpose: 'delivery_zone',
    enforcement: 'warning_only',
    matchBy: 'store_location',
    status: 'active',
    governorateId: 'gov_karbala',
    members: [
      { type: 'delivery_partner', id: 'dp_haider_individual', name: 'حيدر عبد الله الخفاجي' }
    ],
    notes: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'fence_restricted_depot',
    nameAr: 'منطقة أمنية مقيدة - محيط المستودعات المركزية',
    nameEn: 'Restricted Central Depot Zone',
    color: '#ef4444',
    shape: 'circle',
    center: { lat: 33.3750, lng: 44.4420 },
    radiusMeters: 3000,
    areaKm2: 28.274,
    purpose: 'restricted',
    enforcement: 'strict_block',
    matchBy: 'store_location',
    status: 'active',
    governorateId: 'gov_baghdad',
    members: [],
    notes: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];




