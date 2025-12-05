/**
 * Görsel Analiz Yardımcı Fonksiyonları
 * Yüklenen görselden grafik türünü Vision API ile tespit eder
 * FULLY AUTOMATIC - No manual selection required
 */

import { analyzeImage, getChartName } from './visionService';

/**
 * Yüklenen görseli Vision API ile analiz ederek grafik türünü tespit et
 * Priority 1: Filename analysis
 * Priority 2: Data structure analysis (Decision Tree)
 * @param {File} file - Yüklenen görsel dosyası
 * @param {Object} analysis - Veri analizi (decision tree için)
 * @returns {Promise<Object>} - {type, confidence, name, visualFeatures, autoCorrection}
 */
export const detectChartTypeFromImage = async (file, analysis = null) => {
    try {
        // Priority 1: Vision API ile görseli analiz et (filename-based)
        const visionResult = await analyzeImage(file);

        // Eğer Vision API kesin bir sonuç döndürdüyse kullan
        if (visionResult.chartType && visionResult.confidence > 0.7) {
            return {
                type: visionResult.chartType,
                name: getChartName(visionResult.chartType),
                confidence: visionResult.confidence,
                visualFeatures: visionResult.visualFeatures,
                colorPalette: visionResult.colorPalette,
                metadata: visionResult.metadata,
                autoCorrection: visionResult.autoCorrection,
                requiresManualSelection: false,
                source: 'vision_api'
            };
        }

        // Priority 2: Eğer Vision API belirsizse ve veri analizi varsa, Decision Tree kullan
        if (analysis && visionResult.confidence <= 0.7) {
            const { determineChartFromData } = await import('./dataDecisionTree.js');
            const dataDecision = determineChartFromData(analysis);

            return {
                type: dataDecision.chartType,
                name: getChartName(dataDecision.chartType),
                confidence: 0.85, // Data-driven decisions are reliable
                visualFeatures: ['data_driven_selection'],
                colorPalette: visionResult.colorPalette,
                metadata: {
                    ...visionResult.metadata,
                    decisionSource: 'data_structure'
                },
                autoCorrection: {
                    detected: 'unknown_from_image',
                    correctedTo: dataDecision.chartType,
                    reason: dataDecision.reason,
                    dataStructure: dataDecision.detectedStructure
                },
                dataDecision: dataDecision, // Include full decision info
                requiresManualSelection: false,
                source: 'data_decision_tree'
            };
        }

        // Fallback: Vision API result even if low confidence
        return {
            type: visionResult.chartType,
            name: getChartName(visionResult.chartType),
            confidence: visionResult.confidence,
            visualFeatures: visionResult.visualFeatures,
            colorPalette: visionResult.colorPalette,
            metadata: visionResult.metadata,
            autoCorrection: visionResult.autoCorrection,
            requiresManualSelection: false,
            source: 'vision_api_fallback'
        };
    } catch (error) {
        console.error('Vision API analysis error:', error);

        // Hata durumunda data decision tree kullan
        if (analysis) {
            const { determineChartFromData } = await import('./dataDecisionTree.js');
            const dataDecision = determineChartFromData(analysis);

            return {
                type: dataDecision.chartType,
                name: getChartName(dataDecision.chartType),
                confidence: 0.8,
                note: 'Görsel analizi başarısız oldu, veri yapısına göre grafik seçildi',
                error: error.message,
                requiresManualSelection: false,
                dataDecision: dataDecision,
                source: 'data_decision_tree_error'
            };
        }

        // Son fallback
        return {
            type: 'bar',
            name: getChartName('bar'),
            confidence: 0.5,
            note: 'Görsel analizi başarısız oldu, Barplot kullanılıyor',
            error: error.message,
            requiresManualSelection: false,
            source: 'error_fallback'
        };
    }
};

/**
 * Görselden renk paleti çıkar
 * Vision API sonuçlarını kullanır veya bağımsız analiz yapar
 * @param {File} file - Görsel dosyası
 * @param {Object} visionResult - Vision API'den gelen sonuç (opsiyonel)
 * @returns {Promise<Object>} - {colors, hasRainbow, warning}
 */
export const extractColorPalette = async (file, visionResult = null) => {
    // Eğer Vision API sonucu varsa, ondan renk paletini al
    if (visionResult && visionResult.colorPalette) {
        const palette = visionResult.colorPalette;

        if (palette.hasRainbow) {
            return {
                hasRainbow: true,
                colors: palette.colors,
                dominantColors: palette.dominantColors,
                warning: '⚠️ Görselde gökkuşağı paleti tespit edildi. Sayısal verilerde yanıltıcı olabilir.'
            };
        }

        return {
            hasRainbow: false,
            colors: palette.colors,
            dominantColors: palette.dominantColors,
            palette: 'detected'
        };
    }

    // Vision API sonucu yoksa varsayılan Viridis paleti kullan
    return {
        hasRainbow: false,
        colors: ['#440154', '#31688e', '#35b779', '#fde724'],
        palette: 'viridis'
    };
};

/**
 * Tespit edilen grafik türünün veri ile uyumluluğunu kontrol et
 * From Data to Viz kurallarına göre
 * @param {string} detectedType - Tespit edilen grafik türü
 * @param {Object} analysis - Veri analizi sonucu
 * @returns {Object} - {compatible, suggestedType, warning, message}
 */
export const checkImageDataCompatibility = (detectedType, analysis) => {
    if (!analysis || !analysis.columnAnalysis) {
        return {
            compatible: false,
            warning: 'Veri analizi bulunamadı',
            suggestedType: null
        };
    }

    const { columnAnalysis } = analysis;
    const columns = Object.keys(columnAnalysis);

    const numericColumns = columns.filter(col => columnAnalysis[col].type === 'numeric');
    const categoricalColumns = columns.filter(col => columnAnalysis[col].type === 'categorical');
    const temporalColumns = columns.filter(col => columnAnalysis[col].type === 'temporal');

    // SENARYO 1: Pie Chart Uyarısı (YASAKLI - From Data to Viz)
    // Kaynak: https://www.data-to-viz.com/caveat/pie.html
    if (detectedType === 'pie' || detectedType === 'donut') {
        return {
            compatible: false,
            suggestedType: 'bar',
            warning: 'Pie Chart Önerilmez',
            message: '⚠️ Görselinizde Pasta Grafiği tespit edildi. Ancak "From Data to Viz" kaynaklarına göre insanlar açıları okumakta kötüdür. Veriniz bunun yerine Barplot ile çiziliyor.',
            action: 'Otomatik olarak Bar Chart\'a dönüştürüldü'
        };
    }

    // SENARYO 2: Line Chart - Zaman Serisi Kontrolü
    if (detectedType === 'line' || detectedType === 'area') {
        if (temporalColumns.length === 0) {
            return {
                compatible: false,
                suggestedType: 'bar',
                warning: 'Zaman Serisi Gerekli',
                message: '⚠️ Line Chart sadece sıralı veriler (zaman serileri) içindir. Veriniz kategorik olduğu için Bar Chart çizildi.',
                action: 'Otomatik olarak Bar Chart\'a dönüştürüldü'
            };
        }

        if (numericColumns.length === 0) {
            return {
                compatible: false,
                suggestedType: 'bar',
                warning: 'Sayısal Veri Gerekli',
                message: '⚠️ Line Chart için en az bir sayısal değişken gereklidir.',
                action: 'Bar Chart önerildi'
            };
        }

        return {
            compatible: true,
            message: '✅ Line Chart için uygun zaman serisi verisi tespit edildi.',
            detectedColumns: {
                x: temporalColumns[0],
                y: numericColumns[0],
                group: categoricalColumns[0]
            }
        };
    }

    // SENARYO 3: Violin Plot - Veri Uygunluğu (DOĞRU EŞLEŞME)
    // Kaynak: https://www.data-to-viz.com/graph/violin.html
    if (detectedType === 'violin') {
        if (numericColumns.length === 0 || categoricalColumns.length === 0) {
            return {
                compatible: false,
                suggestedType: 'histogram',
                warning: 'Uygun Veri Yapısı Yok',
                message: '⚠️ Violin Plot için 1 sayısal ve 1 kategorik değişken gereklidir.',
                action: 'Histogram önerildi'
            };
        }

        return {
            compatible: true,
            message: '✅ Boxplot yerine dağılımı daha detaylı gösteren Violin seçildi.',
            detectedColumns: {
                y: numericColumns[0],
                x: categoricalColumns[0]
            }
        };
    }

    // Scatter Plot
    if (detectedType === 'scatter') {
        if (numericColumns.length < 2) {
            return {
                compatible: false,
                suggestedType: 'histogram',
                warning: 'İki Sayısal Değişken Gerekli',
                message: '⚠️ Scatter Plot için en az 2 sayısal değişken gereklidir.',
                action: 'Histogram önerildi'
            };
        }

        return {
            compatible: true,
            message: '✅ Scatter Plot için uygun veri yapısı tespit edildi.',
            detectedColumns: {
                x: numericColumns[0],
                y: numericColumns[1],
                color: categoricalColumns[0]
            }
        };
    }

    // Bar Chart
    if (detectedType === 'bar' || detectedType === 'lollipop') {
        if (categoricalColumns.length === 0 || numericColumns.length === 0) {
            return {
                compatible: false,
                suggestedType: 'histogram',
                warning: 'Uygun Veri Yapısı Yok',
                message: '⚠️ Bar Chart için 1 kategorik ve 1 sayısal değişken gereklidir.'
            };
        }

        return {
            compatible: true,
            message: '✅ Bar Chart için uygun veri yapısı tespit edildi.',
            detectedColumns: {
                x: categoricalColumns[0],
                y: numericColumns[0]
            }
        };
    }

    // Histogram
    if (detectedType === 'histogram') {
        if (numericColumns.length === 0) {
            return {
                compatible: false,
                suggestedType: 'bar',
                warning: 'Sayısal Veri Gerekli',
                message: '⚠️ Histogram için sayısal değişken gereklidir.'
            };
        }

        return {
            compatible: true,
            message: '✅ Histogram için uygun veri yapısı tespit edildi.',
            detectedColumns: {
                x: numericColumns[0]
            }
        };
    }

    // Box Plot
    if (detectedType === 'box') {
        if (numericColumns.length === 0) {
            return {
                compatible: false,
                suggestedType: 'bar',
                warning: 'Sayısal Veri Gerekli',
                message: '⚠️ Box Plot için sayısal değişken gereklidir.'
            };
        }

        return {
            compatible: true,
            message: '✅ Box Plot için uygun veri yapısı tespit edildi.',
            detectedColumns: {
                y: numericColumns[0],
                x: categoricalColumns[0]
            }
        };
    }

    // SILENT FALLBACK: Scatter Plot - needs 2 numeric columns
    // If not available, auto-fallback to Histogram or Bar
    if (detectedType === 'scatter') {
        if (numericColumns.length < 2) {
            return {
                compatible: false,
                suggestedType: numericColumns.length >= 1 ? 'histogram' : 'bar',
                warning: 'Otomatik Düzeltme',
                message: '⚠️ Scatter Plot için 2 sayısal değişken gerekli. Otomatik olarak ' +
                    (numericColumns.length >= 1 ? 'Histogram' : 'Barplot') + ' çiziliyor.',
                action: 'Sessiz mod: Veri uyumsuzluğu tespit edildi',
                silentFallback: true
            };
        }
    }

    // SILENT FALLBACK: Map/Geographic charts - needs geographic data
    // If no geographic columns, auto-fallback to Bar
    if (detectedType === 'map' || detectedType === 'choropleth') {
        const hasGeographicData = columns.some(col =>
            col.toLowerCase().includes('country') ||
            col.toLowerCase().includes('ülke') ||
            col.toLowerCase().includes('lat') ||
            col.toLowerCase().includes('lon') ||
            col.toLowerCase().includes('coordinate')
        );

        if (!hasGeographicData) {
            return {
                compatible: false,
                suggestedType: 'bar',
                warning: 'Coğrafi Veri Yok',
                message: '⚠️ Harita grafiği için coğrafi koordinat/ülke adı gerekli. Barplot çiziliyor.',
                action: 'Sessiz mod: Coğrafi veri bulunamadı',
                silentFallback: true
            };
        }
    }

    // Varsayılan: Uyumlu
    return {
        compatible: true,
        message: '✅ Tespit edilen grafik türü veri ile uyumlu.',
        detectedColumns: {}
    };
};
