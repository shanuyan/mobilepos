// FR-4 Weather- & Festival-Aware Demand Forecasting + RQ1–RQ3 Benchmarks
export const PERISHABLE_CATEGORIES = [
  { id: 'PRODUCE', label: 'Produce (Fruits & Veg)', unit: 'kg', leadTimeDays: 1, currentStock: 310, safetyFactor: 1.65 },
  { id: 'DAIRY', label: 'Dairy & Fresh Milk', unit: 'units', leadTimeDays: 2, currentStock: 410, safetyFactor: 1.65 },
  { id: 'MEATS', label: 'Fresh Meats & Seafood', unit: 'kg', leadTimeDays: 1, currentStock: 145, safetyFactor: 1.8 },
  { id: 'POULTRY', label: 'Chilled Poultry', unit: 'packs', leadTimeDays: 2, currentStock: 260, safetyFactor: 1.65 },
  { id: 'BREAD/BAKERY', label: 'Bread & Bakery', unit: 'loaves', leadTimeDays: 1, currentStock: 195, safetyFactor: 1.5 },
];

export const FORECAST_SERIES_BY_CATEGORY = {
  PRODUCE: [
    { day: 'Tue 01', actual: 268, weatherLgb: 272, calendarLgb: 258, naive: 252, xgboost: 270, rainMm: 2.4, tempMax: 31, festival: null, errorStd: 18 },
    { day: 'Wed 02', actual: 245, weatherLgb: 248, calendarLgb: 264, naive: 259, xgboost: 251, rainMm: 28.6, tempMax: 28, festival: null, errorStd: 22 },
    { day: 'Thu 03', actual: 234, weatherLgb: 239, calendarLgb: 262, naive: 256, xgboost: 241, rainMm: 34.2, tempMax: 27, festival: null, errorStd: 24 },
    { day: 'Fri 04', actual: null, weatherLgb: 284, calendarLgb: 276, naive: 265, xgboost: 281, rainMm: 4.1, tempMax: 31, festival: null, errorStd: 19 },
    { day: 'Sat 05', actual: null, weatherLgb: 342, calendarLgb: 318, naive: 295, xgboost: 336, rainMm: 0.8, tempMax: 32, festival: 'Poya Eve', errorStd: 25 },
    { day: 'Sun 06', actual: null, weatherLgb: 398, calendarLgb: 365, naive: 340, xgboost: 391, rainMm: 1.2, tempMax: 32, festival: 'Unduvap Poya', errorStd: 28 },
    { day: 'Mon 07', actual: null, weatherLgb: 356, calendarLgb: 348, naive: 329, xgboost: 352, rainMm: 14.5, tempMax: 29, festival: null, errorStd: 23 },
  ],
  DAIRY: [
    { day: 'Tue 01', actual: 192, weatherLgb: 195, calendarLgb: 190, naive: 186, xgboost: 194, rainMm: 2.4, tempMax: 31, festival: null, errorStd: 12 },
    { day: 'Wed 02', actual: 178, weatherLgb: 182, calendarLgb: 192, naive: 189, xgboost: 184, rainMm: 28.6, tempMax: 28, festival: null, errorStd: 14 },
    { day: 'Thu 03', actual: 174, weatherLgb: 179, calendarLgb: 191, naive: 185, xgboost: 180, rainMm: 34.2, tempMax: 27, festival: null, errorStd: 14 },
    { day: 'Fri 04', actual: null, weatherLgb: 204, calendarLgb: 198, naive: 194, xgboost: 202, rainMm: 4.1, tempMax: 31, festival: null, errorStd: 13 },
    { day: 'Sat 05', actual: null, weatherLgb: 248, calendarLgb: 228, naive: 210, xgboost: 244, rainMm: 0.8, tempMax: 32, festival: 'Poya Eve', errorStd: 18 },
    { day: 'Sun 06', actual: null, weatherLgb: 295, calendarLgb: 268, naive: 235, xgboost: 290, rainMm: 1.2, tempMax: 32, festival: 'Unduvap Poya', errorStd: 21 },
    { day: 'Mon 07', actual: null, weatherLgb: 238, calendarLgb: 231, naive: 218, xgboost: 235, rainMm: 14.5, tempMax: 29, festival: null, errorStd: 16 },
  ],
  MEATS: [
    { day: 'Tue 01', actual: 112, weatherLgb: 115, calendarLgb: 110, naive: 108, xgboost: 114, rainMm: 2.4, tempMax: 31, festival: null, errorStd: 11 },
    { day: 'Wed 02', actual: 98, weatherLgb: 101, calendarLgb: 112, naive: 109, xgboost: 103, rainMm: 28.6, tempMax: 28, festival: null, errorStd: 12 },
    { day: 'Thu 03', actual: 94, weatherLgb: 97, calendarLgb: 109, naive: 105, xgboost: 99, rainMm: 34.2, tempMax: 27, festival: null, errorStd: 13 },
    { day: 'Fri 04', actual: null, weatherLgb: 121, calendarLgb: 118, naive: 114, xgboost: 120, rainMm: 4.1, tempMax: 31, festival: null, errorStd: 11 },
    { day: 'Sat 05', actual: null, weatherLgb: 146, calendarLgb: 138, naive: 128, xgboost: 143, rainMm: 0.8, tempMax: 32, festival: 'Poya Eve', errorStd: 15 },
    { day: 'Sun 06', actual: null, weatherLgb: 78, calendarLgb: 142, naive: 155, xgboost: 82, rainMm: 1.2, tempMax: 32, festival: 'Unduvap Poya', errorStd: 14 },
    { day: 'Mon 07', actual: null, weatherLgb: 188, calendarLgb: 175, naive: 162, xgboost: 184, rainMm: 14.5, tempMax: 29, festival: null, errorStd: 17 },
  ],
  POULTRY: [
    { day: 'Tue 01', actual: 134, weatherLgb: 136, calendarLgb: 131, naive: 129, xgboost: 135, rainMm: 2.4, tempMax: 31, festival: null, errorStd: 10 },
    { day: 'Wed 02', actual: 118, weatherLgb: 122, calendarLgb: 133, naive: 130, xgboost: 124, rainMm: 28.6, tempMax: 28, festival: null, errorStd: 12 },
    { day: 'Thu 03', actual: 115, weatherLgb: 119, calendarLgb: 132, naive: 126, xgboost: 120, rainMm: 34.2, tempMax: 27, festival: null, errorStd: 12 },
    { day: 'Fri 04', actual: null, weatherLgb: 144, calendarLgb: 139, naive: 135, xgboost: 142, rainMm: 4.1, tempMax: 31, festival: null, errorStd: 11 },
    { day: 'Sat 05', actual: null, weatherLgb: 172, calendarLgb: 165, naive: 158, xgboost: 169, rainMm: 0.8, tempMax: 32, festival: 'Poya Eve', errorStd: 14 },
    { day: 'Sun 06', actual: null, weatherLgb: 92, calendarLgb: 168, naive: 182, xgboost: 96, rainMm: 1.2, tempMax: 32, festival: 'Unduvap Poya', errorStd: 15 },
    { day: 'Mon 07', actual: null, weatherLgb: 218, calendarLgb: 204, naive: 192, xgboost: 214, rainMm: 14.5, tempMax: 29, festival: null, errorStd: 17 },
  ],
  'BREAD/BAKERY': [
    { day: 'Tue 01', actual: 210, weatherLgb: 214, calendarLgb: 208, naive: 205, xgboost: 212, rainMm: 2.4, tempMax: 31, festival: null, errorStd: 13 },
    { day: 'Wed 02', actual: 232, weatherLgb: 229, calendarLgb: 206, naive: 202, xgboost: 226, rainMm: 28.6, tempMax: 28, festival: null, errorStd: 14 },
    { day: 'Thu 03', actual: 239, weatherLgb: 235, calendarLgb: 208, naive: 204, xgboost: 232, rainMm: 34.2, tempMax: 27, festival: null, errorStd: 15 },
    { day: 'Fri 04', actual: null, weatherLgb: 218, calendarLgb: 215, naive: 210, xgboost: 216, rainMm: 4.1, tempMax: 31, festival: null, errorStd: 13 },
    { day: 'Sat 05', actual: null, weatherLgb: 245, calendarLgb: 238, naive: 228, xgboost: 242, rainMm: 0.8, tempMax: 32, festival: 'Poya Eve', errorStd: 16 },
    { day: 'Sun 06', actual: null, weatherLgb: 262, calendarLgb: 249, naive: 240, xgboost: 258, rainMm: 1.2, tempMax: 32, festival: 'Unduvap Poya', errorStd: 18 },
    { day: 'Mon 07', actual: null, weatherLgb: 254, calendarLgb: 242, naive: 234, xgboost: 250, rainMm: 14.5, tempMax: 29, festival: null, errorStd: 15 },
  ],
};

export const FORECAST_ABLATION_METRICS = [
  { id: 'F1a', model: 'F1a • Seasonal-Naive (t − 7d)', features: 'Same weekday last week', mae: 31.4, rmse: 44.2, wape: 15.8, rainyWape: 21.4, pValue: 'Baseline', best: false },
  { id: 'F1b', model: 'F1b • Calendar-Only LightGBM', features: 'Weekday, month, lag-7/14, rolling mean', mae: 22.8, rmse: 31.6, wape: 11.4, rainyWape: 15.9, pValue: 'p < 0.001', best: false },
  { id: 'F2', model: 'F2 • Calendar + Holidays & Promos', features: 'F1b + promotions + holiday calendar', mae: 19.6, rmse: 27.4, wape: 9.8, rainyWape: 14.2, pValue: 'p = 0.004', best: false },
  { id: 'F3', model: 'F3 • Weather + Festival LightGBM', features: 'F2 + Open-Meteo rainfall, temp, 3d rain', mae: 16.9, rmse: 23.8, wape: 8.4, rainyWape: 10.6, pValue: 'p = 0.012 (vs F2)', best: true },
  { id: 'F3b', model: 'F3b • Weather + Festival XGBoost', features: 'Secondary algorithm validation check', mae: 17.4, rmse: 24.3, wape: 8.7, rainyWape: 11.0, pValue: 'p = 0.019 (vs F2)', best: false },
];

export const VISION_BENCHMARKS = [
  { variant: 'MobileNetV3-Small (FP32)', sizeMb: '9.8 MB', publicF1: '0.942', inStorePre: '0.774', inStorePost: '0.868', medMs: '184 ms', p95Ms: '268 ms', status: 'Baseline' },
  { variant: 'MobileNetV3-Small (INT8 TFLite)', sizeMb: '2.6 MB', publicF1: '0.931', inStorePre: '0.761', inStorePost: '0.859', medMs: '94 ms', p95Ms: '142 ms', status: 'Deployed on POS' },
  { variant: 'EfficientNet-Lite0 (INT8 TFLite)', sizeMb: '4.9 MB', publicF1: '0.946', inStorePre: '0.782', inStorePost: '0.871', medMs: '162 ms', p95Ms: '248 ms', status: 'Candidate' },
];

export const SL_FESTIVALS = [
  { date: '06 Dec 2026', name: 'Unduvap Full Moon Poya', impact: '+24% Produce & Dairy / −38% Meats' },
  { date: '25 Dec 2026', name: 'Christmas Day', impact: '+42% Bakery, Poultry & Fruit Boxes' },
  { date: '14 Jan 2027', name: 'Thai Pongal', impact: '+36% Rice, Milk & Ambul Bananas' },
  { date: '14 Apr 2027', name: 'Sinhala & Tamil New Year', impact: '+55% Perishables & Kiribath Kits' },
];
