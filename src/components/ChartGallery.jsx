import React, { useState } from 'react';
import { BarChart3, PieChart, TrendingUp, Grid3x3, Info } from 'lucide-react';
import { getChartRequirements } from '../utils/decisionTree';
import './ChartGallery.css';

const ChartGallery = ({ onChartSelect }) => {
    const [selectedChart, setSelectedChart] = useState(null);

    const chartCategories = [
        {
            name: 'Dağılım (Distribution)',
            icon: <BarChart3 size={18} />,
            charts: [
                { type: 'histogram', name: 'Histogram', icon: '📊', description: 'Tek değişken dağılımı' },
                { type: 'density', name: 'Yoğunluk', icon: '📈', description: 'Yumuşak dağılım' },
                { type: 'box', name: 'Kutu Grafiği', icon: '📦', description: 'Çeyrekler ve aykırı değerler' },
                { type: 'violin', name: 'Keman Grafiği', icon: '🎻', description: 'Grup dağılımları' }
            ]
        },
        {
            name: 'İlişki (Relationship)',
            icon: <Grid3x3 size={18} />,
            charts: [
                { type: 'scatter', name: 'Nokta Grafiği', icon: '⚫', description: 'İki değişken ilişkisi' },
                { type: 'hexbin', name: 'Hexbin', icon: '⬡', description: 'Yoğun veri noktaları' },
                { type: 'density2d', name: '2D Yoğunluk', icon: '🌊', description: 'İki boyutlu dağılım' }
            ]
        },
        {
            name: 'Sıralama (Ranking)',
            icon: <TrendingUp size={18} />,
            charts: [
                { type: 'bar', name: 'Çubuk Grafiği', icon: '📊', description: 'Kategori karşılaştırma' },
                { type: 'lollipop', name: 'Lollipop', icon: '🍭', description: 'Modern çubuk grafik' },
                { type: 'treemap', name: 'Ağaç Haritası', icon: '🌳', description: 'Hiyerarşik yapı' }
            ]
        },
        {
            name: 'Parça-Bütün (Part-to-Whole)',
            icon: <PieChart size={18} />,
            charts: [
                { type: 'donut', name: 'Halka Grafiği', icon: '🍩', description: 'Oranlar (dikkatli kullanın)' }
            ]
        },
        {
            name: 'Zaman Serisi (Time Series)',
            icon: <TrendingUp size={18} />,
            charts: [
                { type: 'line', name: 'Çizgi Grafiği', icon: '📈', description: 'Zaman içinde değişim' },
                { type: 'area', name: 'Alan Grafiği', icon: '📊', description: 'Kümülatif değişim' }
            ]
        }
    ];

    const handleChartClick = (chartType) => {
        setSelectedChart(chartType);
        onChartSelect(chartType);
    };

    const requirements = selectedChart ? getChartRequirements(selectedChart) : null;

    return (
        <div className="chart-gallery">
            <div className="gallery-categories">
                {chartCategories.map((category, idx) => (
                    <div key={idx} className="category-section">
                        <div className="category-title">
                            {category.icon}
                            {category.name}
                        </div>
                        <div className="chart-grid">
                            {category.charts.map((chart) => (
                                <div
                                    key={chart.type}
                                    className={`chart-card ${selectedChart === chart.type ? 'selected' : ''}`}
                                    onClick={() => handleChartClick(chart.type)}
                                >
                                    <div className="chart-card-icon">{chart.icon}</div>
                                    <div className="chart-card-name">{chart.name}</div>
                                    <div className="chart-card-description">{chart.description}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {requirements && (
                <div className="requirements-panel">
                    <div className="requirements-title">
                        <Info size={20} />
                        {requirements.name} - Gereksinimler
                    </div>
                    <ul className="requirements-list">
                        {requirements.required.map((req, idx) => (
                            <li key={idx}>{req}</li>
                        ))}
                    </ul>
                    <div className="requirements-description">
                        {requirements.description}
                    </div>
                    <div className="requirements-example">
                        <strong>Örnek:</strong> {requirements.example}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChartGallery;
