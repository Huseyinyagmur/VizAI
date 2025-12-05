/**
 * Veri İşleme Yardımcı Fonksiyonları
 * Sadece performans için minimal işleme
 */

/**
 * Veri setini örnekle (çok fazla satır varsa)
 * @param {Array} data - Veri seti
 * @param {number} maxRows - Maksimum satır sayısı
 * @param {string} method - Örnekleme metodu: 'random' veya 'systematic'
 * @returns {Array} - Örneklenmiş veri
 */
export const sampleData = (data, maxRows = 10000, method = 'systematic') => {
    if (!data || data.length <= maxRows) return data;

    if (method === 'random') {
        // Rastgele örnekleme
        const sampled = [];
        const indices = new Set();
        while (indices.size < maxRows) {
            indices.add(Math.floor(Math.random() * data.length));
        }
        indices.forEach(idx => sampled.push(data[idx]));
        return sampled;
    } else {
        // Sistematik örnekleme (her N. satırı al)
        const step = Math.floor(data.length / maxRows);
        return data.filter((_, index) => index % step === 0).slice(0, maxRows);
    }
};

/**
 * Veri setini akıllıca işle (grafik türüne göre)
 * @param {Array} data - Veri seti
 * @param {string} chartType - Grafik türü
 * @param {Object} columns - Sütun bilgileri
 * @param {Object} analysis - Veri analizi
 * @returns {Object} - {data: processedData, info: processingInfo}
 */
export const smartProcessData = (data, chartType, columns, analysis) => {
    if (!data || data.length === 0) {
        return { data, info: null };
    }

    let processedData = data;
    let info = {
        originalRowCount: data.length,
        processedRowCount: data.length,
        actions: []
    };

    // Sadece scatter plot için çok büyük veri setlerinde örnekleme yap
    // (Performans için - tarayıcı donmasını önlemek)
    if ((chartType === 'scatter' || chartType === 'density2d') && data.length > 10000) {
        processedData = sampleData(processedData, 10000);
        info.processedRowCount = processedData.length;
        info.actions.push(`Performans için ${data.length} veri noktası → ${processedData.length} noktaya örneklendi`);
    }

    // HİÇBİR FİLTRELEME YOK - Kullanıcı tüm veriyi görmek istiyor
    // Line chart, bar chart, violin vb. için grup/kategori filtrelemesi YOK

    return { data: processedData, info };
};
