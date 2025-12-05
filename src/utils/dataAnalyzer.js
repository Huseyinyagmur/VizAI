/**
 * Veri Analiz Yardımcı Fonksiyonları
 * Sütun tiplerini tespit eder ve veri özelliklerini analiz eder
 */

/**
 * Bir değerin sayısal olup olmadığını kontrol eder
 */
const isNumeric = (value) => {
  if (value === null || value === undefined || value === '') return false;
  return !isNaN(parseFloat(value)) && isFinite(value);
};

/**
 * Bir değerin tarih olup olmadığını kontrol eder
 */
const isDate = (value) => {
  if (!value) return false;
  const date = new Date(value);
  return date instanceof Date && !isNaN(date);
};

/**
 * Sütun tipini tespit eder
 * @param {Array} values - Sütundaki değerler
 * @returns {Object} - {type: 'numeric'|'categorical'|'temporal', info: {...}}
 */
export const detectColumnType = (values) => {
  // Boş değerleri filtrele
  const nonEmptyValues = values.filter(v => v !== null && v !== undefined && v !== '');
  
  if (nonEmptyValues.length === 0) {
    return { type: 'unknown', info: {} };
  }

  // Sayısal kontrol
  const numericCount = nonEmptyValues.filter(isNumeric).length;
  const numericRatio = numericCount / nonEmptyValues.length;

  if (numericRatio > 0.8) {
    const numericValues = nonEmptyValues.map(v => parseFloat(v));
    return {
      type: 'numeric',
      info: {
        min: Math.min(...numericValues),
        max: Math.max(...numericValues),
        mean: numericValues.reduce((a, b) => a + b, 0) / numericValues.length,
        uniqueCount: new Set(numericValues).size,
        totalCount: numericValues.length
      }
    };
  }

  // Tarih kontrol
  const dateCount = nonEmptyValues.filter(isDate).length;
  const dateRatio = dateCount / nonEmptyValues.length;

  if (dateRatio > 0.8) {
    const dates = nonEmptyValues.map(v => new Date(v));
    return {
      type: 'temporal',
      info: {
        min: new Date(Math.min(...dates)),
        max: new Date(Math.max(...dates)),
        uniqueCount: new Set(dates.map(d => d.getTime())).size,
        totalCount: dates.length
      }
    };
  }

  // Kategorik
  const uniqueValues = new Set(nonEmptyValues);
  return {
    type: 'categorical',
    info: {
      uniqueCount: uniqueValues.size,
      totalCount: nonEmptyValues.length,
      categories: Array.from(uniqueValues).slice(0, 20), // İlk 20 kategori
      isOrdered: false // Gelecekte sıralı kategorik tespiti eklenebilir
    }
  };
};

/**
 * Veri setini analiz eder
 * @param {Array<Object>} data - Veri seti
 * @returns {Object} - Analiz sonuçları
 */
export const analyzeDataset = (data) => {
  if (!data || data.length === 0) {
    return { columns: [], rowCount: 0 };
  }

  const columns = Object.keys(data[0]);
  const columnAnalysis = {};

  columns.forEach(column => {
    const values = data.map(row => row[column]);
    columnAnalysis[column] = detectColumnType(values);
  });

  return {
    columns,
    rowCount: data.length,
    columnAnalysis
  };
};

/**
 * Overplotting riski kontrolü
 * @param {number} dataPointCount - Veri noktası sayısı
 * @returns {boolean} - Overplotting riski var mı?
 */
export const hasOverplottingRisk = (dataPointCount) => {
  return dataPointCount > 1000;
};

/**
 * Çok fazla kategori kontrolü (Spaghetti chart riski)
 * @param {number} categoryCount - Kategori sayısı
 * @returns {boolean} - Çok fazla kategori var mı?
 */
export const hasTooManyCategories = (categoryCount) => {
  return categoryCount > 10;
};

/**
 * Veri setinden örnek al
 * @param {Array} data - Veri seti
 * @param {number} sampleSize - Örnek boyutu
 * @returns {Array} - Örnek veri
 */
export const sampleData = (data, sampleSize = 100) => {
  if (data.length <= sampleSize) return data;
  
  const step = Math.floor(data.length / sampleSize);
  return data.filter((_, index) => index % step === 0).slice(0, sampleSize);
};
