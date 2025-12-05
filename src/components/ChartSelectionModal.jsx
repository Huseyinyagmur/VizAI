import React, { useState } from 'react';
import { X, Info } from 'lucide-react';
import './ChartSelectionModal.css';

/**
 * Modal for manual chart type selection
 * Opens when Vision API cannot confidently detect chart type
 * Organized by "From Data to Viz" categories
 */
const ChartSelectionModal = ({ isOpen, onClose, onSelect, imageName }) => {
    const [selectedChart, setSelectedChart] = useState(null);

    if (!isOpen) return null;

    const chartCategories = [
        {
            name: 'Dağılım (Distribution)',
            charts: [
                {
                    type: 'violin',
                    name: 'Violin Plot',
                    description: 'Veri dağılımı (eğrilerle)',
                    icon: '🎻',
                    source: 'https://www.data-to-viz.com/graph/violin.html'
                },
                {
                    type: 'box',
                    name: 'Box Plot',
                    description: 'Kutu grafiği (özet)',
                    icon: '📦',
                    source: 'https://www.data-to-viz.com/graph/boxplot.html'
                },
                {
                    type: 'histogram',
                    name: 'Histogram',
                    description: 'Sütunlu dağılım',
                    icon: '📊',
                    source: 'https://www.data-to-viz.com/graph/histogram.html'
                },
                {
                    type: 'ridgeline',
                    name: 'Ridgeline Plot',
                    description: 'Üst üste binen dağlar',
                    icon: '⛰️',
                    source: 'https://www.data-to-viz.com/graph/ridgeline.html'
                }
            ]
        },
        {
            name: 'İlişki (Correlation)',
            charts: [
                {
                    type: 'scatter',
                    name: 'Scatter Plot',
                    description: 'Nokta bulutu',
                    icon: '⚫',
                    source: 'https://www.data-to-viz.com/graph/scatter.html'
                },
                {
                    type: 'density2d',
                    name: 'Heatmap',
                    description: 'Renk matrisi',
                    icon: '🔥',
                    source: 'https://www.data-to-viz.com/graph/heatmap.html'
                },
                {
                    type: 'line',
                    name: 'Line Chart',
                    description: 'Zaman serisi',
                    icon: '📈',
                    source: 'https://www.data-to-viz.com/graph/line.html'
                }
            ]
        },
        {
            name: 'Sıralama (Ranking)',
            charts: [
                {
                    type: 'bar',
                    name: 'Bar Chart',
                    description: 'Sütun grafiği',
                    icon: '📊',
                    source: 'https://www.data-to-viz.com/graph/barplot.html'
                },
                {
                    type: 'lollipop',
                    name: 'Lollipop Chart',
                    description: 'Çubuk ve nokta',
                    icon: '🍭',
                    source: 'https://www.data-to-viz.com/graph/lollipop.html'
                }
            ]
        },
        {
            name: 'Parça-Bütün (Part of Whole)',
            charts: [
                {
                    type: 'treemap',
                    name: 'Treemap',
                    description: 'İç içe dikdörtgenler',
                    icon: '🗺️',
                    source: 'https://www.data-to-viz.com/graph/treemap.html'
                },
                {
                    type: 'donut',
                    name: 'Donut Chart',
                    description: 'Halka grafiği',
                    icon: '🍩',
                    source: 'https://www.data-to-viz.com/graph/donut.html',
                    warning: true
                },
                {
                    type: 'pie',
                    name: 'Pie Chart',
                    description: 'Pasta dilimi',
                    icon: '🥧',
                    source: 'https://www.data-to-viz.com/caveat/pie.html',
                    warning: true
                }
            ]
        }
    ];

    const handleSelect = () => {
        if (selectedChart) {
            onSelect(selectedChart);
            setSelectedChart(null);
        }
    };

    const handleClose = () => {
        setSelectedChart(null);
        onClose();
    };

    return (
        <div className="modal-overlay" onClick={handleClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <div>
                        <h2 className="modal-title">Grafik Türünü Seçin</h2>
                        <p className="modal-subtitle">
                            Görseli tanıyamadık: <strong>{imageName}</strong>
                        </p>
                        <p className="modal-hint">
                            Bu hangi grafik türü? Lütfen aşağıdan seçin:
                        </p>
                    </div>
                    <button className="modal-close-btn" onClick={handleClose}>
                        <X size={24} />
                    </button>
                </div>

                <div className="modal-body">
                    {chartCategories.map((category, idx) => (
                        <div key={idx} className="chart-category">
                            <h3 className="category-title">{category.name}</h3>
                            <div className="chart-grid">
                                {category.charts.map((chart) => (
                                    <button
                                        key={chart.type}
                                        className={`chart-option ${selectedChart?.type === chart.type ? 'selected' : ''} ${chart.warning ? 'warning' : ''}`}
                                        onClick={() => setSelectedChart(chart)}
                                    >
                                        <div className="chart-icon">{chart.icon}</div>
                                        <div className="chart-info">
                                            <div className="chart-name">{chart.name}</div>
                                            <div className="chart-description">{chart.description}</div>
                                        </div>
                                        {chart.warning && (
                                            <div className="chart-warning-badge">
                                                <Info size={14} />
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {selectedChart?.warning && (
                    <div className="pie-warning">
                        <Info size={20} />
                        <div>
                            <strong>Uyarı:</strong> Pasta grafikleri açıları okumayı zorlaştırır.
                            From Data to Viz kaynaklarına göre Bar Chart tercih edilmelidir.
                        </div>
                    </div>
                )}

                <div className="modal-footer">
                    <button className="btn-cancel" onClick={handleClose}>
                        İptal
                    </button>
                    <button
                        className="btn-confirm"
                        onClick={handleSelect}
                        disabled={!selectedChart}
                    >
                        Seçimi Onayla
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ChartSelectionModal;
