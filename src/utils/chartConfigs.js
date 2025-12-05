/**
 * Plotly.js Grafik Yapılandırmaları
 * Her grafik türü için Plotly config ve layout ayarları
 */

/**
 * Temel Plotly layout (tüm grafikler için ortak)
 */
const baseLayout = {
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(26, 19, 51, 0.3)',
    font: {
        family: 'Inter, sans-serif',
        color: '#f9fafb'
    },
    margin: { t: 40, r: 40, b: 60, l: 60 },
    hovermode: 'closest',
    showlegend: true,
    legend: {
        bgcolor: 'rgba(26, 19, 51, 0.8)',
        bordercolor: 'rgba(167, 139, 250, 0.3)',
        borderwidth: 1
    }
};

/**
 * Plotly config (interaktif özellikler)
 */
export const plotlyConfig = {
    responsive: true,
    displayModeBar: true,
    displaylogo: false,
    modeBarButtonsToRemove: ['lasso2d', 'select2d'],
    toImageButtonOptions: {
        format: 'png',
        filename: 'data_viz_chart',
        height: 800,
        width: 1200,
        scale: 2
    }
};

/**
 * Histogram yapılandırması
 */
export const createHistogramConfig = (data, columnName, palette = ['#7c3aed']) => {
    const values = data.map(row => row[columnName]);

    return {
        data: [{
            x: values,
            type: 'histogram',
            marker: {
                color: palette[0],
                line: {
                    color: '#a78bfa',
                    width: 1
                }
            },
            opacity: 0.8,
            name: columnName
        }],
        layout: {
            ...baseLayout,
            title: `${columnName} - Histogram`,
            xaxis: { title: columnName, gridcolor: 'rgba(167, 139, 250, 0.1)' },
            yaxis: { title: 'Frekans', gridcolor: 'rgba(167, 139, 250, 0.1)' },
            bargap: 0.05
        }
    };
};

/**
 * Scatter Plot yapılandırması
 */
export const createScatterConfig = (data, xColumn, yColumn, colorColumn = null, palette = ['#7c3aed', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899', '#14b8a6']) => {
    if (colorColumn) {
        // Kategorik renklendirme
        const categories = [...new Set(data.map(row => row[colorColumn]))];
        const traces = categories.map((category, idx) => {
            const filteredData = data.filter(row => row[colorColumn] === category);
            const colors = palette;

            return {
                x: filteredData.map(row => row[xColumn]),
                y: filteredData.map(row => row[yColumn]),
                mode: 'markers',
                type: 'scatter',
                name: category,
                marker: {
                    size: 8,
                    color: colors[idx % colors.length],
                    opacity: 0.7,
                    line: {
                        color: 'rgba(255, 255, 255, 0.3)',
                        width: 1
                    }
                }
            };
        });

        return {
            data: traces,
            layout: {
                ...baseLayout,
                title: `${xColumn} vs ${yColumn}`,
                xaxis: { title: xColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' },
                yaxis: { title: yColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' }
            }
        };
    }

    return {
        data: [{
            x: data.map(row => row[xColumn]),
            y: data.map(row => row[yColumn]),
            mode: 'markers',
            type: 'scatter',
            marker: {
                size: 8,
                color: palette[0],
                opacity: 0.6,
                line: {
                    color: 'rgba(255, 255, 255, 0.3)',
                    width: 1
                }
            }
        }],
        layout: {
            ...baseLayout,
            title: `${xColumn} vs ${yColumn}`,
            xaxis: { title: xColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' },
            yaxis: { title: yColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' }
        }
    };
};

/**
 * Bar Chart yapılandırması
 */
export const createBarConfig = (data, xColumn, yColumn, palette = ['#7c3aed']) => {
    // Kategorilere göre grupla ve topla
    const grouped = data.reduce((acc, row) => {
        const key = row[xColumn];
        if (!acc[key]) acc[key] = 0;
        acc[key] += parseFloat(row[yColumn]) || 1;
        return acc;
    }, {});

    // Değere göre sırala (azalan)
    const sorted = Object.entries(grouped).sort((a, b) => b[1] - a[1]);

    return {
        data: [{
            x: sorted.map(([key]) => key),
            y: sorted.map(([, value]) => value),
            type: 'bar',
            marker: {
                color: palette[0],
                line: {
                    color: '#a78bfa',
                    width: 1
                }
            },
            opacity: 0.8
        }],
        layout: {
            ...baseLayout,
            title: `${xColumn} - ${yColumn}`,
            xaxis: { title: xColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' },
            yaxis: {
                title: yColumn,
                gridcolor: 'rgba(167, 139, 250, 0.1)',
                rangemode: 'tozero' // Y ekseni sıfırdan başlar
            }
        }
    };
};

/**
 * Box Plot yapılandırması
 */
export const createBoxConfig = (data, yColumn, xColumn = null, palette = ['#7c3aed']) => {
    if (xColumn) {
        // Kategorilere göre grupla
        const categories = [...new Set(data.map(row => row[xColumn]))];
        const traces = categories.map(category => {
            const filteredData = data.filter(row => row[xColumn] === category);
            return {
                y: filteredData.map(row => row[yColumn]),
                type: 'box',
                name: category,
                marker: { color: palette[0] },
                boxmean: 'sd'
            };
        });

        return {
            data: traces,
            layout: {
                ...baseLayout,
                title: `${yColumn} - ${xColumn} Gruplarına Göre`,
                yaxis: { title: yColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' },
                xaxis: { gridcolor: 'rgba(167, 139, 250, 0.1)' }
            }
        };
    }

    return {
        data: [{
            y: data.map(row => row[yColumn]),
            type: 'box',
            marker: { color: palette[0] },
            boxmean: 'sd',
            name: yColumn
        }],
        layout: {
            ...baseLayout,
            title: `${yColumn} - Box Plot`,
            yaxis: { title: yColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' }
        }
    };
};

/**
 * Violin Plot yapılandırması
 */
export const createViolinConfig = (data, yColumn, xColumn, palette = ['#7c3aed']) => {
    const categories = [...new Set(data.map(row => row[xColumn]))];
    const traces = categories.map(category => {
        const filteredData = data.filter(row => row[xColumn] === category);
        return {
            y: filteredData.map(row => row[yColumn]),
            type: 'violin',
            name: category,
            box: { visible: true },
            meanline: { visible: true },
            marker: { color: palette[0] }
        };
    });

    return {
        data: traces,
        layout: {
            ...baseLayout,
            title: `${yColumn} - ${xColumn} Gruplarına Göre (Violin Plot)`,
            yaxis: { title: yColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' },
            xaxis: { gridcolor: 'rgba(167, 139, 250, 0.1)' }
        }
    };
};

/**
 * Line Chart yapılandırması
 */
export const createLineConfig = (data, xColumn, yColumn, groupColumn = null, palette = ['#7c3aed', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899', '#14b8a6']) => {
    if (groupColumn) {
        const groups = [...new Set(data.map(row => row[groupColumn]))];
        const colors = palette;

        const traces = groups.map((group, idx) => {
            const filteredData = data.filter(row => row[groupColumn] === group);
            // Tarihe göre sırala
            const sorted = filteredData.sort((a, b) => new Date(a[xColumn]) - new Date(b[xColumn]));

            return {
                x: sorted.map(row => row[xColumn]),
                y: sorted.map(row => row[yColumn]),
                type: 'scatter',
                mode: 'lines+markers',
                name: group,
                line: { color: colors[idx % colors.length], width: 2 },
                marker: { size: 6 }
            };
        });

        return {
            data: traces,
            layout: {
                ...baseLayout,
                title: `${yColumn} - Zaman İçinde`,
                xaxis: { title: xColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' },
                yaxis: { title: yColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' }
            }
        };
    }

    // Tarihe göre sırala
    const sorted = [...data].sort((a, b) => new Date(a[xColumn]) - new Date(b[xColumn]));

    return {
        data: [{
            x: sorted.map(row => row[xColumn]),
            y: sorted.map(row => row[yColumn]),
            type: 'scatter',
            mode: 'lines+markers',
            line: { color: palette[0], width: 2 },
            marker: { size: 6, color: '#a78bfa' }
        }],
        layout: {
            ...baseLayout,
            title: `${yColumn} - Zaman İçinde`,
            xaxis: { title: xColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' },
            yaxis: { title: yColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' }
        }
    };
};

/**
 * Area Chart yapılandırması
 */
export const createAreaConfig = (data, xColumn, yColumn, palette = ['#7c3aed']) => {
    const sorted = [...data].sort((a, b) => new Date(a[xColumn]) - new Date(b[xColumn]));

    return {
        data: [{
            x: sorted.map(row => row[xColumn]),
            y: sorted.map(row => row[yColumn]),
            type: 'scatter',
            mode: 'lines',
            fill: 'tozeroy',
            line: { color: palette[0], width: 2 },
            fillcolor: 'rgba(124, 58, 237, 0.3)'
        }],
        layout: {
            ...baseLayout,
            title: `${yColumn} - Zaman İçinde (Area)`,
            xaxis: { title: xColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' },
            yaxis: { title: yColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' }
        }
    };
};

/**
 * Density Plot (Histogram + KDE yaklaşımı)
 */
export const createDensityConfig = (data, columnName, palette = ['#7c3aed']) => {
    const values = data.map(row => row[columnName]);

    return {
        data: [{
            x: values,
            type: 'histogram',
            histnorm: 'probability density',
            marker: {
                color: palette[0],
                line: { color: '#a78bfa', width: 1 }
            },
            opacity: 0.7,
            name: 'Density'
        }],
        layout: {
            ...baseLayout,
            title: `${columnName} - Yoğunluk Grafiği`,
            xaxis: { title: columnName, gridcolor: 'rgba(167, 139, 250, 0.1)' },
            yaxis: { title: 'Yoğunluk', gridcolor: 'rgba(167, 139, 250, 0.1)' }
        }
    };
};

/**
 * 2D Density (Histogram2dContour)
 */
export const createDensity2DConfig = (data, xColumn, yColumn) => {
    return {
        data: [{
            x: data.map(row => row[xColumn]),
            y: data.map(row => row[yColumn]),
            type: 'histogram2dcontour',
            colorscale: [
                [0, 'rgba(124, 58, 237, 0)'],
                [0.5, 'rgba(124, 58, 237, 0.5)'],
                [1, 'rgba(124, 58, 237, 1)']
            ],
            reversescale: false,
            showscale: true
        }],
        layout: {
            ...baseLayout,
            title: `${xColumn} vs ${yColumn} - 2D Yoğunluk`,
            xaxis: { title: xColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' },
            yaxis: { title: yColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' }
        }
    };
};

/**
 * Lollipop Chart (Scatter + Line kombinasyonu)
 */
export const createLollipopConfig = (data, xColumn, yColumn, palette = ['#7c3aed']) => {
    const grouped = data.reduce((acc, row) => {
        const key = row[xColumn];
        if (!acc[key]) acc[key] = 0;
        acc[key] += parseFloat(row[yColumn]) || 1;
        return acc;
    }, {});

    const sorted = Object.entries(grouped).sort((a, b) => b[1] - a[1]);
    const categories = sorted.map(([key]) => key);
    const values = sorted.map(([, value]) => value);

    return {
        data: [
            {
                x: categories,
                y: values,
                mode: 'markers',
                type: 'scatter',
                marker: {
                    size: 12,
                    color: palette[0],
                    line: { color: '#a78bfa', width: 2 }
                },
                name: 'Değer'
            },
            {
                x: categories,
                y: values,
                mode: 'lines',
                type: 'scatter',
                line: { color: palette[0], width: 2 },
                showlegend: false
            }
        ],
        layout: {
            ...baseLayout,
            title: `${xColumn} - ${yColumn} (Lollipop)`,
            xaxis: { title: xColumn, gridcolor: 'rgba(167, 139, 250, 0.1)' },
            yaxis: {
                title: yColumn,
                gridcolor: 'rgba(167, 139, 250, 0.1)',
                rangemode: 'tozero'
            }
        }
    };
};

/**
 * Donut Chart
 */
export const createDonutConfig = (data, labelColumn, valueColumn, palette = ['#7c3aed', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899', '#14b8a6']) => {
    const grouped = data.reduce((acc, row) => {
        const key = row[labelColumn];
        if (!acc[key]) acc[key] = 0;
        acc[key] += parseFloat(row[valueColumn]) || 1;
        return acc;
    }, {});

    const labels = Object.keys(grouped);
    const values = Object.values(grouped);

    return {
        data: [{
            labels,
            values,
            type: 'pie',
            hole: 0.4,
            marker: {
                colors: palette
            },
            textinfo: 'label+percent',
            textposition: 'outside'
        }],
        layout: {
            ...baseLayout,
            title: `${labelColumn} Dağılımı`,
            showlegend: true
        }
    };
};

/**
 * Renk paletini al - Rainbow varsa ve sayısal veri için kullanılıyorsa Viridis kullan
 */
const getColorPalette = (colorPalette, isNumericData = false) => {
    // Eğer rainbow palette tespit edildiyse ve sayısal veri için kullanılıyorsa
    if (colorPalette?.hasRainbow && isNumericData) {
        // Viridis palette kullan
        return ['#440154', '#31688e', '#35b779', '#fde724'];
    }

    // Eğer palette varsa onu kullan
    if (colorPalette?.colors && !colorPalette?.hasRainbow) {
        return colorPalette.colors;
    }

    // Varsayılan palette
    return ['#7c3aed', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#ec4899', '#14b8a6'];
};

/**
 * Grafik türüne göre config oluşturucu
 */
export const createChartConfig = (chartType, data, columns, colorPalette = null) => {
    const palette = getColorPalette(colorPalette, false); // Kategorik için varsayılan

    switch (chartType) {
        case 'histogram':
            return createHistogramConfig(data, columns.x, palette);
        case 'density':
            return createDensityConfig(data, columns.x, palette);
        case 'box':
            return createBoxConfig(data, columns.y, columns.x, palette);
        case 'violin':
            return createViolinConfig(data, columns.y, columns.x, palette);
        case 'scatter':
            return createScatterConfig(data, columns.x, columns.y, columns.color, palette);
        case 'density2d':
            return createDensity2DConfig(data, columns.x, columns.y, colorPalette);
        case 'bar':
            return createBarConfig(data, columns.x, columns.y, palette);
        case 'lollipop':
            return createLollipopConfig(data, columns.x, columns.y, palette);
        case 'line':
            return createLineConfig(data, columns.x, columns.y, columns.group, palette);
        case 'area':
            return createAreaConfig(data, columns.x, columns.y, palette);
        case 'donut':
            return createDonutConfig(data, columns.x, columns.y, palette);
        default:
            return null;
    }
};
