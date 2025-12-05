/**
 * Karar Ağacı - "From Data to Viz" Metodolojisi
 * Veri tipine göre en uygun grafik türünü önerir
 */

import { hasOverplottingRisk, hasTooManyCategories } from './dataAnalyzer';

/**
 * Veri analizine göre grafik önerisi yapar
 * @param {Object} analysis - analyzeDataset fonksiyonundan gelen analiz
 * @returns {Object} - {primary: {...}, alternatives: [...]}
 */
export const recommendChart = (analysis) => {
    if (!analysis || !analysis.columnAnalysis) {
        return null;
    }

    const { columnAnalysis, rowCount } = analysis;
    const columns = Object.keys(columnAnalysis);

    // Sütun tiplerini say
    const numericColumns = columns.filter(col => columnAnalysis[col].type === 'numeric');
    const categoricalColumns = columns.filter(col => columnAnalysis[col].type === 'categorical');
    const temporalColumns = columns.filter(col => columnAnalysis[col].type === 'temporal');

    // KARAR AĞACI MANTĞI

    // 1. ZAMAN SERİSİ (Temporal + Numeric)
    if (temporalColumns.length >= 1 && numericColumns.length >= 1) {
        const categoryCount = categoricalColumns.length > 0
            ? columnAnalysis[categoricalColumns[0]].info.uniqueCount
            : 0;

        if (categoryCount > 10) {
            return {
                primary: {
                    type: 'line',
                    name: 'Çizgi Grafiği (Line Chart)',
                    reason: 'Zaman serisi verisi tespit edildi',
                    columns: {
                        x: temporalColumns[0],
                        y: numericColumns[0],
                        group: categoricalColumns[0]
                    },
                    warning: 'Çok fazla grup var! Spaghetti Chart (karışık çizgiler) oluşabilir. Grupları filtrelemeyi düşünün.'
                },
                alternatives: [
                    {
                        type: 'area',
                        name: 'Alan Grafiği (Area Chart)',
                        reason: 'Zaman içindeki değişimi vurgulamak için'
                    }
                ]
            };
        }

        return {
            primary: {
                type: 'line',
                name: 'Çizgi Grafiği (Line Chart)',
                reason: 'Zaman serisi verisi tespit edildi',
                columns: {
                    x: temporalColumns[0],
                    y: numericColumns[0],
                    group: categoricalColumns.length > 0 ? categoricalColumns[0] : null
                }
            },
            alternatives: [
                {
                    type: 'area',
                    name: 'Alan Grafiği (Area Chart)',
                    reason: 'Zaman içindeki değişimi vurgulamak için'
                }
            ]
        };
    }

    // 2. TEK SAYISAL DEĞİŞKEN - Dağılım
    if (numericColumns.length === 1 && categoricalColumns.length === 0) {
        return {
            primary: {
                type: 'histogram',
                name: 'Histogram',
                reason: 'Tek sayısal değişkenin dağılımını gösterir',
                columns: {
                    x: numericColumns[0]
                }
            },
            alternatives: [
                {
                    type: 'density',
                    name: 'Yoğunluk Grafiği (Density Plot)',
                    reason: 'Daha yumuşak dağılım görselleştirmesi'
                },
                {
                    type: 'box',
                    name: 'Kutu Grafiği (Box Plot)',
                    reason: 'Medyan, çeyrekler ve aykırı değerleri gösterir'
                }
            ]
        };
    }

    // 3. İKİ SAYISAL DEĞİŞKEN - İlişki
    if (numericColumns.length >= 2) {
        const hasOverplotting = hasOverplottingRisk(rowCount);

        if (hasOverplotting) {
            return {
                primary: {
                    type: 'hexbin',
                    name: 'Hexbin Grafiği',
                    reason: `${rowCount} veri noktası var - overplotting riski tespit edildi`,
                    columns: {
                        x: numericColumns[0],
                        y: numericColumns[1],
                        color: categoricalColumns.length > 0 ? categoricalColumns[0] : null
                    },
                    warning: 'Çok fazla veri noktası! Scatter plot yerine Hexbin veya 2D Density kullanılmalı.'
                },
                alternatives: [
                    {
                        type: 'density2d',
                        name: '2D Yoğunluk (2D Density)',
                        reason: 'Yoğunluk dağılımını gösterir'
                    },
                    {
                        type: 'scatter',
                        name: 'Nokta Grafiği (Scatter Plot)',
                        reason: 'Klasik ilişki grafiği (overplotting riski var)'
                    }
                ]
            };
        }

        return {
            primary: {
                type: 'scatter',
                name: 'Nokta Grafiği (Scatter Plot)',
                reason: 'İki sayısal değişken arasındaki ilişkiyi gösterir',
                columns: {
                    x: numericColumns[0],
                    y: numericColumns[1],
                    color: categoricalColumns.length > 0 ? categoricalColumns[0] : null
                }
            },
            alternatives: [
                {
                    type: 'hexbin',
                    name: 'Hexbin Grafiği',
                    reason: 'Daha fazla veri noktası için uygun'
                },
                {
                    type: 'density2d',
                    name: '2D Yoğunluk (2D Density)',
                    reason: 'Yoğunluk dağılımını gösterir'
                }
            ]
        };
    }

    // 4. BİR SAYISAL + BİR KATEGORİK - Karşılaştırma
    if (numericColumns.length >= 1 && categoricalColumns.length >= 1) {
        const categoryCount = columnAnalysis[categoricalColumns[0]].info.uniqueCount;

        return {
            primary: {
                type: 'bar',
                name: 'Çubuk Grafiği (Bar Chart)',
                reason: 'Kategoriler arası sayısal karşılaştırma için en uygun',
                columns: {
                    x: categoricalColumns[0],
                    y: numericColumns[0]
                },
                warning: categoryCount > 15 ? 'Çok fazla kategori var! Grafiği okumak zorlaşabilir.' : null
            },
            alternatives: [
                {
                    type: 'lollipop',
                    name: 'Lolipop Grafiği',
                    reason: 'Daha modern ve temiz görünüm'
                },
                {
                    type: 'treemap',
                    name: 'Ağaç Haritası (Treemap)',
                    reason: 'Hiyerarşik yapıyı ve oranları gösterir'
                }
            ],
            caveat: {
                type: 'pie-warning',
                message: '⚠️ Pasta Grafiği (Pie Chart) kullanmayın! İnsan gözü açıları okumakta kötüdür. Bar Chart kullanın.'
            }
        };
    }

    // 5. ÇOKLU GRUP DAĞILIMI (Numeric + Categorical with groups)
    if (numericColumns.length >= 1 && categoricalColumns.length >= 1) {
        return {
            primary: {
                type: 'violin',
                name: 'Keman Grafiği (Violin Plot)',
                reason: 'Gruplar arası dağılım karşılaştırması',
                columns: {
                    x: categoricalColumns[0],
                    y: numericColumns[0]
                }
            },
            alternatives: [
                {
                    type: 'box',
                    name: 'Kutu Grafiği (Box Plot)',
                    reason: 'Daha basit dağılım gösterimi'
                },
                {
                    type: 'ridgeline',
                    name: 'Sırt Çizgisi (Ridgeline Plot)',
                    reason: 'Dağılımları üst üste gösterir'
                }
            ]
        };
    }

    // 6. SADECE KATEGORİK
    if (categoricalColumns.length >= 1 && numericColumns.length === 0) {
        return {
            primary: {
                type: 'bar',
                name: 'Çubuk Grafiği (Bar Chart)',
                reason: 'Kategori sayılarını gösterir',
                columns: {
                    x: categoricalColumns[0]
                }
            },
            alternatives: [
                {
                    type: 'donut',
                    name: 'Halka Grafiği (Donut Chart)',
                    reason: 'Parça-bütün ilişkisi (dikkatli kullanın)'
                }
            ]
        };
    }

    // Varsayılan
    return {
        primary: {
            type: 'table',
            name: 'Tablo',
            reason: 'Uygun grafik türü bulunamadı',
            columns: {}
        },
        alternatives: []
    };
};

/**
 * Belirli bir grafik türü için gerekli veri yapısını döndürür
 * @param {string} chartType - Grafik türü
 * @returns {Object} - Gereksinimler
 */
export const getChartRequirements = (chartType) => {
    const requirements = {
        histogram: {
            name: 'Histogram',
            required: ['1 Sayısal Değişken'],
            description: 'Tek bir sayısal değişkenin dağılımını gösterir',
            example: 'Yaş, Gelir, Sıcaklık'
        },
        density: {
            name: 'Yoğunluk Grafiği (Density Plot)',
            required: ['1 Sayısal Değişken'],
            description: 'Histogram\'ın yumuşatılmış versiyonu',
            example: 'Yaş dağılımı, Gelir dağılımı'
        },
        box: {
            name: 'Kutu Grafiği (Box Plot)',
            required: ['1 Sayısal Değişken', 'Opsiyonel: 1 Kategorik Değişken'],
            description: 'Medyan, çeyrekler ve aykırı değerleri gösterir',
            example: 'Maaş dağılımı, Departmana göre maaş'
        },
        violin: {
            name: 'Keman Grafiği (Violin Plot)',
            required: ['1 Sayısal Değişken', '1 Kategorik Değişken'],
            description: 'Gruplar arası dağılım karşılaştırması',
            example: 'Şehirlere göre sıcaklık dağılımı'
        },
        scatter: {
            name: 'Nokta Grafiği (Scatter Plot)',
            required: ['2 Sayısal Değişken'],
            description: 'İki değişken arasındaki ilişkiyi gösterir',
            example: 'Boy vs Kilo, Yaş vs Gelir'
        },
        hexbin: {
            name: 'Hexbin Grafiği',
            required: ['2 Sayısal Değişken (Çok veri noktası)'],
            description: 'Overplotting problemini çözer',
            example: '10,000+ noktalı scatter plot yerine'
        },
        density2d: {
            name: '2D Yoğunluk (2D Density)',
            required: ['2 Sayısal Değişken'],
            description: 'İki boyutlu yoğunluk dağılımı',
            example: 'Koordinat yoğunluğu'
        },
        bar: {
            name: 'Çubuk Grafiği (Bar Chart)',
            required: ['1 Kategorik Değişken', '1 Sayısal Değişken'],
            description: 'Kategoriler arası karşılaştırma',
            example: 'Şehirlere göre satış, Ürünlere göre gelir'
        },
        lollipop: {
            name: 'Lolipop Grafiği',
            required: ['1 Kategorik Değişken', '1 Sayısal Değişken'],
            description: 'Bar chart\'ın modern versiyonu',
            example: 'Ülkelere göre nüfus'
        },
        line: {
            name: 'Çizgi Grafiği (Line Chart)',
            required: ['1 Zaman Değişkeni', '1 Sayısal Değişken'],
            description: 'Zaman içindeki değişimi gösterir',
            example: 'Aylık satışlar, Yıllık büyüme'
        },
        area: {
            name: 'Alan Grafiği (Area Chart)',
            required: ['1 Zaman Değişkeni', '1 Sayısal Değişken'],
            description: 'Zaman içindeki değişimi vurgular',
            example: 'Kümülatif satışlar'
        },
        treemap: {
            name: 'Ağaç Haritası (Treemap)',
            required: ['1-2 Kategorik Değişken', '1 Sayısal Değişken'],
            description: 'Hiyerarşik parça-bütün ilişkisi',
            example: 'Kategori ve alt kategorilere göre satış'
        },
        donut: {
            name: 'Halka Grafiği (Donut Chart)',
            required: ['1 Kategorik Değişken', '1 Sayısal Değişken'],
            description: 'Parça-bütün ilişkisi (dikkatli kullanın)',
            example: 'Pazar payı'
        },
        ridgeline: {
            name: 'Sırt Çizgisi (Ridgeline Plot)',
            required: ['1 Sayısal Değişken', '1 Kategorik Değişken'],
            description: 'Dağılımları üst üste gösterir',
            example: 'Aylara göre sıcaklık dağılımı'
        }
    };

    return requirements[chartType] || null;
};
