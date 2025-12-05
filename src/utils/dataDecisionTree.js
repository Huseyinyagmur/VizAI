/**
 * Data-Driven Decision Tree for Chart Selection
 * Analyzes data structure to determine the best chart type
 * Based on "From Data to Viz" methodology
 */

/**
 * Determine best chart type from data structure
 * Used as fallback when visual recognition fails
 * 
 * @param {Object} analysis - Data analysis result from dataAnalyzer
 * @returns {Object} - {chartType, reason, detectedStructure, columns}
 */
export const determineChartFromData = (analysis) => {
    if (!analysis || !analysis.columnAnalysis) {
        return {
            chartType: 'bar',
            reason: 'Veri analizi yapılamadı, varsayılan grafik kullanılıyor',
            detectedStructure: 'unknown'
        };
    }

    const { columnAnalysis } = analysis;
    const columns = Object.keys(columnAnalysis);

    const numericColumns = columns.filter(col => columnAnalysis[col].type === 'numeric');
    const categoricalColumns = columns.filter(col => columnAnalysis[col].type === 'categorical');
    const temporalColumns = columns.filter(col => columnAnalysis[col].type === 'temporal');

    // Check for hierarchical structure
    const hasHierarchy = columns.some(col =>
        col.toLowerCase().includes('parent') ||
        col.toLowerCase().includes('child') ||
        col.toLowerCase().includes('category') && col.toLowerCase().includes('sub')
    );

    // SCENARIO E: Hierarchical Data → Treemap
    if (hasHierarchy && categoricalColumns.length >= 2 && numericColumns.length >= 1) {
        return {
            chartType: 'treemap',
            reason: 'Verinizdeki hiyerarşik yapı (parent-child) tespit edildi',
            detectedStructure: 'hierarchical',
            columns: {
                category: categoricalColumns[0],
                subcategory: categoricalColumns[1],
                value: numericColumns[0]
            },
            message: `Görsel türü algılanamadı ancak verinizdeki [${categoricalColumns.join(', ')}] hiyerarşik yapısına dayanarak, 'Data to Viz' metodolojisine en uygun olan Treemap otomatik seçildi.`
        };
    }

    // SCENARIO A: Single Numeric Column → Histogram or Density
    if (numericColumns.length === 1 && categoricalColumns.length === 0) {
        return {
            chartType: 'histogram',
            reason: 'Tek sayısal değişkenin dağılımını göstermek için',
            detectedStructure: 'single_numeric',
            columns: {
                x: numericColumns[0]
            },
            message: `Görsel türü algılanamadı ancak verinizdeki [${numericColumns[0]}] yapısına dayanarak, 'Data to Viz' metodolojisine en uygun olan Histogram otomatik seçildi.`
        };
    }

    // SCENARIO B: 1 Categorical + 1 Numeric → Bar or Lollipop
    if (categoricalColumns.length === 1 && numericColumns.length === 1) {
        const categoryCount = columnAnalysis[categoricalColumns[0]]?.info?.uniqueCount || 0;

        // Use Lollipop for many categories (>20) for better readability
        if (categoryCount > 20) {
            return {
                chartType: 'lollipop',
                reason: `Çok sayıda kategori (${categoryCount}) için okunabilirlik`,
                detectedStructure: 'categorical_numeric_many',
                columns: {
                    x: categoricalColumns[0],
                    y: numericColumns[0]
                },
                message: `Görsel türü algılanamadı ancak verinizdeki [${categoricalColumns[0]}, ${numericColumns[0]}] yapısına ve ${categoryCount} kategori sayısına dayanarak, 'Data to Viz' metodolojisine en uygun olan Lollipop Chart otomatik seçildi.`
            };
        }

        return {
            chartType: 'bar',
            reason: 'Kategoriler arası değer karşılaştırması için',
            detectedStructure: 'categorical_numeric',
            columns: {
                x: categoricalColumns[0],
                y: numericColumns[0]
            },
            message: `Görsel türü algılanamadı ancak verinizdeki [${categoricalColumns[0]}, ${numericColumns[0]}] yapısına dayanarak, 'Data to Viz' metodolojisine en uygun olan Bar Chart otomatik seçildi.`
        };
    }

    // SCENARIO C: 2 Numeric Columns → Scatter or Density2D
    if (numericColumns.length === 2 && categoricalColumns.length === 0) {
        const rowCount = analysis.rowCount || 0;

        // Use Density2D for large datasets to avoid overplotting
        if (rowCount > 1000) {
            return {
                chartType: 'density2d',
                reason: `Büyük veri seti (${rowCount} satır) için overplotting önleme`,
                detectedStructure: 'two_numeric_large',
                columns: {
                    x: numericColumns[0],
                    y: numericColumns[1]
                },
                message: `Görsel türü algılanamadı ancak verinizdeki [${numericColumns[0]}, ${numericColumns[1]}] yapısına ve ${rowCount} satır büyüklüğüne dayanarak, 'Data to Viz' metodolojisine en uygun olan 2D Density Plot otomatik seçildi.`
            };
        }

        return {
            chartType: 'scatter',
            reason: 'İki sayısal değişken arasındaki ilişkiyi göstermek için',
            detectedStructure: 'two_numeric',
            columns: {
                x: numericColumns[0],
                y: numericColumns[1],
                color: categoricalColumns[0] // Optional grouping
            },
            message: `Görsel türü algılanamadı ancak verinizdeki [${numericColumns[0]}, ${numericColumns[1]}] yapısına dayanarak, 'Data to Viz' metodolojisine en uygun olan Scatter Plot otomatik seçildi.`
        };
    }

    // SCENARIO D: 1 Categorical + Multiple Numeric → Violin or Box
    if (categoricalColumns.length === 1 && numericColumns.length >= 1) {
        const rowCount = analysis.rowCount || 0;

        // Prefer Violin for larger datasets (shows distribution better)
        if (rowCount > 100) {
            return {
                chartType: 'violin',
                reason: 'Gruplar arası dağılımı detaylı göstermek için (Boxplot\'tan daha iyi)',
                detectedStructure: 'categorical_multiple_numeric',
                columns: {
                    x: categoricalColumns[0],
                    y: numericColumns[0]
                },
                message: `Görsel türü algılanamadı ancak verinizdeki [${categoricalColumns[0]}, ${numericColumns[0]}] yapısına dayanarak, 'Data to Viz' metodolojisine en uygun olan Violin Plot otomatik seçildi.`
            };
        }

        return {
            chartType: 'box',
            reason: 'Gruplar arası dağılım karşılaştırması için',
            detectedStructure: 'categorical_multiple_numeric_small',
            columns: {
                x: categoricalColumns[0],
                y: numericColumns[0]
            },
            message: `Görsel türü algılanamadı ancak verinizdeki [${categoricalColumns[0]}, ${numericColumns[0]}] yapısına dayanarak, 'Data to Viz' metodolojisine en uygun olan Box Plot otomatik seçildi.`
        };
    }

    // SCENARIO: Temporal Data → Line Chart
    if (temporalColumns.length >= 1 && numericColumns.length >= 1) {
        return {
            chartType: 'line',
            reason: 'Zaman serisi verisi tespit edildi',
            detectedStructure: 'temporal_numeric',
            columns: {
                x: temporalColumns[0],
                y: numericColumns[0],
                group: categoricalColumns[0]
            },
            message: `Görsel türü algılanamadı ancak verinizdeki [${temporalColumns[0]}, ${numericColumns[0]}] zaman serisi yapısına dayanarak, 'Data to Viz' metodolojisine en uygun olan Line Chart otomatik seçildi.`
        };
    }

    // SCENARIO: Multiple Numeric Columns → Scatter with first two
    if (numericColumns.length >= 2) {
        return {
            chartType: 'scatter',
            reason: 'Çoklu sayısal değişkenlerden ilk ikisi seçildi',
            detectedStructure: 'multiple_numeric',
            columns: {
                x: numericColumns[0],
                y: numericColumns[1],
                color: categoricalColumns[0]
            },
            message: `Görsel türü algılanamadı ancak verinizdeki [${numericColumns[0]}, ${numericColumns[1]}] yapısına dayanarak, 'Data to Viz' metodolojisine en uygun olan Scatter Plot otomatik seçildi.`
        };
    }

    // DEFAULT FALLBACK: Bar Chart
    return {
        chartType: 'bar',
        reason: 'Veri yapısı belirlenemedi, en yaygın grafik türü kullanılıyor',
        detectedStructure: 'unknown',
        columns: {
            x: categoricalColumns[0] || columns[0],
            y: numericColumns[0] || columns[1]
        },
        message: `Görsel türü algılanamadı. Verinizdeki yapıya dayanarak varsayılan Bar Chart seçildi.`
    };
};
