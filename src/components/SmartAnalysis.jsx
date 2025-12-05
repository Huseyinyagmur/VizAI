import React from 'react';
import { Sparkles, TrendingUp, BarChart3 } from 'lucide-react';
import './SmartAnalysis.css';

const SmartAnalysis = ({ analysis, recommendation, onGenerateChart }) => {
    if (!analysis || !recommendation) {
        return (
            <div className="no-data-message">
                Veri analizi için lütfen bir dosya yükleyin
            </div>
        );
    }

    const getTypeLabel = (type) => {
        const labels = {
            numeric: 'Sayısal',
            categorical: 'Kategorik',
            temporal: 'Zaman',
            unknown: 'Bilinmeyen'
        };
        return labels[type] || type;
    };

    const getTypeBadgeClass = (type) => {
        return `column-type-badge type-${type}`;
    };

    return (
        <div className="smart-analysis">
            {/* Sütun Tipleri */}
            <div className="analysis-section">
                <div className="section-title">
                    <TrendingUp size={18} />
                    Tespit Edilen Sütun Tipleri
                </div>
                <div className="column-types">
                    {Object.entries(analysis.columnAnalysis).map(([column, info]) => (
                        <div key={column} className="column-type-item">
                            <span className="column-name">{column}</span>
                            <span className={getTypeBadgeClass(info.type)}>
                                {getTypeLabel(info.type)}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Öneri */}
            <div className="analysis-section">
                <div className="section-title">
                    <Sparkles size={18} />
                    Önerilen Grafik
                </div>

                <div className="recommendation-card">
                    <div className="recommendation-header">
                        <BarChart3 className="recommendation-icon" size={24} />
                        <div className="recommendation-title">
                            {recommendation.primary.name}
                        </div>
                    </div>

                    <div className="recommendation-reason">
                        {recommendation.primary.reason}
                    </div>

                    {recommendation.primary.warning && (
                        <div className="recommendation-warning">
                            ⚠️ {recommendation.primary.warning}
                        </div>
                    )}

                    <button
                        className="generate-btn"
                        onClick={() => onGenerateChart(recommendation.primary)}
                    >
                        <BarChart3 size={20} />
                        Grafiği Oluştur
                    </button>
                </div>

                {/* Alternatifler */}
                {recommendation.alternatives && recommendation.alternatives.length > 0 && (
                    <div className="alternatives">
                        <div className="alternatives-title">
                            Alternatif Grafikler
                        </div>
                        <div className="alternative-list">
                            {recommendation.alternatives.map((alt, index) => (
                                <div
                                    key={index}
                                    className="alternative-item"
                                    onClick={() => onGenerateChart(alt)}
                                >
                                    <div className="alternative-name">{alt.name}</div>
                                    <div>{alt.reason}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Pie Chart Uyarısı */}
                {recommendation.caveat && recommendation.caveat.type === 'pie-warning' && (
                    <div className="recommendation-warning" style={{ marginTop: 'var(--spacing-md)' }}>
                        {recommendation.caveat.message}
                    </div>
                )}
            </div>
        </div>
    );
};

export default SmartAnalysis;
