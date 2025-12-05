/**
 * Uyarı Sistemi (Caveats) - "From Data to Viz" Best Practices
 * Her grafik türü için yaygın hatalar ve öneriler
 */

/**
 * Grafik türüne göre uyarıları döndürür
 * @param {string} chartType - Grafik türü
 * @param {Object} context - Bağlam bilgisi (veri özellikleri)
 * @returns {Array} - Uyarı listesi
 */
export const getCaveats = (chartType, context = {}) => {
    const caveats = {
        bar: [
            {
                type: 'critical',
                title: 'Y Eksenini Kesmeyin',
                message: 'Bar chart\'larda Y ekseni mutlaka sıfırdan başlamalıdır. Aksi halde yanıltıcı karşılaştırmalar oluşur.',
                icon: '⚠️'
            },
            {
                type: 'warning',
                title: 'Pasta Grafiği Kullanmayın',
                message: 'İnsan gözü açıları okumakta kötüdür. Kategorik karşılaştırma için bar chart kullanın.',
                icon: '🚫'
            },
            {
                type: 'info',
                title: 'Sıralama Önemlidir',
                message: 'Çubukları değere göre sıralayın (azalan veya artan). Alfabetik sıralama genellikle anlamsızdır.',
                icon: '💡'
            }
        ],
        lollipop: [
            {
                type: 'info',
                title: 'Bar Chart\'a Alternatif',
                message: 'Lollipop chart, bar chart\'tan daha az mürekkep kullanır ve modern görünür.',
                icon: '✨'
            },
            {
                type: 'warning',
                title: 'Çok Fazla Kategori',
                message: context.categoryCount > 20 ? 'Çok fazla kategori var! Grafiği okumak zorlaşabilir.' : 'Kategori sayısı makul seviyede.',
                icon: context.categoryCount > 20 ? '⚠️' : '✅'
            }
        ],
        scatter: [
            {
                type: 'critical',
                title: 'Overplotting Riski',
                message: context.dataPointCount > 1000
                    ? `${context.dataPointCount} veri noktası var! Noktalar üst üste binebilir. Hexbin veya 2D Density kullanmayı düşünün.`
                    : 'Veri noktası sayısı uygun.',
                icon: context.dataPointCount > 1000 ? '⚠️' : '✅'
            },
            {
                type: 'info',
                title: 'Şeffaflık Kullanın',
                message: 'Noktalara alpha (şeffaflık) ekleyerek yoğunluk bölgelerini daha iyi görebilirsiniz.',
                icon: '💡'
            },
            {
                type: 'info',
                title: 'Korelasyon ≠ Nedensellik',
                message: 'İki değişken arasında ilişki görmek, birinin diğerine sebep olduğu anlamına gelmez.',
                icon: '🔍'
            }
        ],
        hexbin: [
            {
                type: 'info',
                title: 'Overplotting Çözümü',
                message: 'Hexbin, çok sayıda veri noktası olduğunda scatter plot\'a mükemmel bir alternatiftir.',
                icon: '✅'
            },
            {
                type: 'warning',
                title: 'Renk Skalası',
                message: 'Sayısal değişkenler için gökkuşağı (rainbow) paleti kullanmayın. Tek renkli gradyan (sequential) kullanın.',
                icon: '🎨'
            }
        ],
        density2d: [
            {
                type: 'info',
                title: 'Yoğunluk Görselleştirmesi',
                message: '2D Density, veri noktalarının yoğunlaştığı bölgeleri gösterir.',
                icon: '📊'
            },
            {
                type: 'warning',
                title: 'Renk Skalası',
                message: 'Sayısal değişkenler için gökkuşağı (rainbow) paleti kullanmayın. Tek renkli gradyan kullanın.',
                icon: '🎨'
            }
        ],
        histogram: [
            {
                type: 'warning',
                title: 'Bin Sayısı Önemlidir',
                message: 'Çok az bin: Detay kaybı. Çok fazla bin: Gürültülü görünüm. Optimal bin sayısını deneyin.',
                icon: '⚙️'
            },
            {
                type: 'info',
                title: 'Dağılımı Anlayın',
                message: 'Histogram, verinin nasıl dağıldığını (normal, çarpık, bimodal) gösterir.',
                icon: '📈'
            }
        ],
        density: [
            {
                type: 'info',
                title: 'Yumuşatılmış Histogram',
                message: 'Density plot, histogram\'ın yumuşatılmış versiyonudur ve daha estetik görünür.',
                icon: '✨'
            }
        ],
        box: [
            {
                type: 'info',
                title: 'Çeyrekler ve Aykırı Değerler',
                message: 'Box plot, medyan (çizgi), Q1-Q3 (kutu) ve aykırı değerleri (noktalar) gösterir.',
                icon: '📦'
            },
            {
                type: 'warning',
                title: 'Dağılım Şeklini Göstermez',
                message: 'Box plot, dağılımın şeklini (bimodal, çarpık) göstermez. Violin plot daha bilgilendiricidir.',
                icon: '⚠️'
            }
        ],
        violin: [
            {
                type: 'info',
                title: 'Box Plot + Density',
                message: 'Violin plot, box plot\'un avantajlarını density plot ile birleştirir.',
                icon: '🎻'
            },
            {
                type: 'info',
                title: 'Dağılım Şeklini Gösterir',
                message: 'Violin plot, dağılımın bimodal veya çarpık olup olmadığını gösterir.',
                icon: '📊'
            }
        ],
        line: [
            {
                type: 'critical',
                title: 'Spaghetti Chart Riski',
                message: context.groupCount > 10
                    ? `${context.groupCount} grup var! Çok fazla çizgi grafiği karışık ve okunamaz hale getirir.`
                    : 'Grup sayısı makul seviyede.',
                icon: context.groupCount > 10 ? '⚠️' : '✅'
            },
            {
                type: 'info',
                title: 'Zaman Serisi İçindir',
                message: 'Line chart, zaman içindeki değişimi göstermek için kullanılır. Kategorik veriler için uygun değildir.',
                icon: '📅'
            },
            {
                type: 'warning',
                title: 'Eksen Kesme',
                message: 'Y eksenini kesmek, değişimi abartılı gösterebilir. Dikkatli kullanın.',
                icon: '⚠️'
            }
        ],
        area: [
            {
                type: 'info',
                title: 'Kümülatif Değişim',
                message: 'Area chart, kümülatif değişimi vurgulamak için uygundur.',
                icon: '📈'
            },
            {
                type: 'warning',
                title: 'Üst Üste Binme',
                message: 'Birden fazla alan grafiği kullanıyorsanız, üst üste binme sorununa dikkat edin.',
                icon: '⚠️'
            }
        ],
        treemap: [
            {
                type: 'info',
                title: 'Hiyerarşik Yapı',
                message: 'Treemap, hiyerarşik veriyi ve parça-bütün ilişkisini gösterir.',
                icon: '🌳'
            },
            {
                type: 'warning',
                title: 'Alan Karşılaştırması Zordur',
                message: 'İnsan gözü alanları karşılaştırmakta kötüdür. Kesin karşılaştırma için bar chart kullanın.',
                icon: '⚠️'
            }
        ],
        donut: [
            {
                type: 'critical',
                title: 'Pasta/Donut Grafiği Kullanmayın',
                message: 'İnsan gözü açıları ve alanları okumakta kötüdür. Bar chart kullanın!',
                icon: '🚫'
            },
            {
                type: 'warning',
                title: 'Maksimum 5 Kategori',
                message: 'Donut chart kullanacaksanız, maksimum 5 kategori kullanın. Daha fazlası okunamaz.',
                icon: '⚠️'
            }
        ],
        ridgeline: [
            {
                type: 'info',
                title: 'Dağılımları Karşılaştırın',
                message: 'Ridgeline plot, birden fazla grubun dağılımını üst üste gösterir.',
                icon: '⛰️'
            },
            {
                type: 'warning',
                title: 'Çok Fazla Grup',
                message: context.groupCount > 15
                    ? 'Çok fazla grup var! Grafiği okumak zorlaşabilir.'
                    : 'Grup sayısı uygun.',
                icon: context.groupCount > 15 ? '⚠️' : '✅'
            }
        ]
    };

    return caveats[chartType] || [];
};

/**
 * Genel renk kullanımı uyarıları
 */
export const getColorCaveats = () => {
    return [
        {
            type: 'critical',
            title: 'Gökkuşağı Paleti Kullanmayın',
            message: 'Sayısal değişkenler için gökkuşağı (rainbow) renk paleti kullanmayın. Tek renkli gradyan (sequential) veya diverging palet kullanın.',
            icon: '🌈🚫'
        },
        {
            type: 'info',
            title: 'Renk Körlüğü',
            message: 'Renk seçiminde renk körlüğünü (color blindness) göz önünde bulundurun. Kırmızı-yeşil kombinasyonundan kaçının.',
            icon: '👁️'
        },
        {
            type: 'info',
            title: 'Anlamlı Renkler',
            message: 'Renkleri anlamlı kullanın: Kırmızı (tehlike/negatif), Yeşil (başarı/pozitif), Mavi (nötr).',
            icon: '🎨'
        }
    ];
};

/**
 * Veri kalitesi uyarıları
 */
export const getDataQualityCaveats = (analysis) => {
    const warnings = [];

    if (analysis.rowCount < 30) {
        warnings.push({
            type: 'warning',
            title: 'Az Veri',
            message: `Sadece ${analysis.rowCount} satır veri var. İstatistiksel analizler güvenilir olmayabilir.`,
            icon: '⚠️'
        });
    }

    // Eksik veri kontrolü (gelecekte eklenebilir)

    return warnings;
};
