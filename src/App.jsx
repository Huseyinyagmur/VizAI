import React, { useState } from 'react';
import { Brain, Sparkles, Grid3x3, Info } from 'lucide-react';
import DataUploader from './components/DataUploader';
import ImageUploader from './components/ImageUploader';
import SmartAnalysis from './components/SmartAnalysis';
import ChartGallery from './components/ChartGallery';
import ChartRenderer from './components/ChartRenderer';
import CaveatPanel from './components/CaveatPanel';
import { analyzeDataset } from './utils/dataAnalyzer';
import { recommendChart } from './utils/decisionTree';
import { smartProcessData } from './utils/dataProcessor';
import './App.css';

function App() {
    const [mode, setMode] = useState('smart'); // 'smart' veya 'gallery'
    const [data, setData] = useState(null);
    const [analysis, setAnalysis] = useState(null);
    const [recommendation, setRecommendation] = useState(null);
    const [currentChart, setCurrentChart] = useState(null);
    const [processingInfo, setProcessingInfo] = useState(null);

    const handleDataLoaded = (loadedData) => {
        setData(loadedData);
        setCurrentChart(null);
        setProcessingInfo(null);

        if (loadedData) {
            // Veriyi analiz et
            const dataAnalysis = analyzeDataset(loadedData);
            setAnalysis(dataAnalysis);

            // Grafik önerisi al
            const chartRecommendation = recommendChart(dataAnalysis);
            setRecommendation(chartRecommendation);
        } else {
            setAnalysis(null);
            setRecommendation(null);
        }
    };

    const handleGenerateChart = (chartInfo) => {
        if (!data) return;

        // Veriyi akıllıca işle (çok fazla grup/kategori varsa filtrele)
        const { data: processedData, info } = smartProcessData(
            data,
            chartInfo.type,
            chartInfo.columns,
            analysis
        );

        setProcessingInfo(info);
        setCurrentChart({
            type: chartInfo.type,
            name: chartInfo.name,
            columns: chartInfo.columns,
            processedData: processedData,
            context: {
                dataPointCount: processedData.length,
                categoryCount: chartInfo.columns?.x && analysis?.columnAnalysis[chartInfo.columns.x]?.info?.uniqueCount,
                groupCount: chartInfo.columns?.group && analysis?.columnAnalysis[chartInfo.columns.group]?.info?.uniqueCount
            }
        });
    };

    const handleChartSelect = (chartType) => {
        // Galeriden grafik seçildiğinde, kullanıcıya uygun sütunları seçmesi için rehberlik edilmeli
        // Şimdilik basit bir implementasyon: ilk uygun sütunları otomatik seç
        if (!data || !analysis) return;

        const { columnAnalysis } = analysis;
        const columns = Object.keys(columnAnalysis);

        const numericColumns = columns.filter(col => columnAnalysis[col].type === 'numeric');
        const categoricalColumns = columns.filter(col => columnAnalysis[col].type === 'categorical');
        const temporalColumns = columns.filter(col => columnAnalysis[col].type === 'temporal');

        let chartColumns = {};

        // Grafik türüne göre sütunları otomatik seç
        switch (chartType) {
            case 'histogram':
            case 'density':
                chartColumns = { x: numericColumns[0] };
                break;
            case 'box':
            case 'violin':
                chartColumns = {
                    y: numericColumns[0],
                    x: categoricalColumns[0]
                };
                break;
            case 'scatter':
            case 'density2d':
                chartColumns = {
                    x: numericColumns[0],
                    y: numericColumns[1],
                    color: categoricalColumns[0]
                };
                break;
            case 'bar':
            case 'lollipop':
            case 'donut':
                chartColumns = {
                    x: categoricalColumns[0],
                    y: numericColumns[0]
                };
                break;
            case 'line':
            case 'area':
                chartColumns = {
                    x: temporalColumns[0] || columns[0],
                    y: numericColumns[0],
                    group: categoricalColumns[0]
                };
                break;
            default:
                return;
        }

        // Veriyi akıllıca işle
        const { data: processedData, info } = smartProcessData(
            data,
            chartType,
            chartColumns,
            analysis
        );

        setProcessingInfo(info);
        setCurrentChart({
            type: chartType,
            name: chartType,
            columns: chartColumns,
            processedData: processedData,
            context: {
                dataPointCount: processedData.length,
                categoryCount: chartColumns.x && columnAnalysis[chartColumns.x]?.info?.uniqueCount,
                groupCount: chartColumns.group && columnAnalysis[chartColumns.group]?.info?.uniqueCount
            }
        });
    };

    const handleImageChartDetected = (imageChartInfo) => {
        if (!imageChartInfo || !data) return;

        // Görsel tabanlı grafik oluşturma
        const { data: processedData, info } = smartProcessData(
            data,
            imageChartInfo.type,
            imageChartInfo.columns,
            analysis
        );

        setProcessingInfo(info);
        setCurrentChart({
            type: imageChartInfo.type,
            name: imageChartInfo.name,
            columns: imageChartInfo.columns,
            processedData: processedData,
            context: {
                dataPointCount: processedData.length,
                categoryCount: imageChartInfo.columns?.x && analysis?.columnAnalysis[imageChartInfo.columns.x]?.info?.uniqueCount,
                groupCount: imageChartInfo.columns?.group && analysis?.columnAnalysis[imageChartInfo.columns.group]?.info?.uniqueCount
            },
            fromImage: true,
            compatibility: imageChartInfo.compatibility,
            colorPalette: imageChartInfo.colorPalette
        });
    };

    return (
        <div className="app">
            {/* Header */}
            <header className="app-header">
                <h1 className="app-title">
                    <Brain size={40} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '12px' }} />
                    VizAI
                </h1>
                <p className="app-subtitle">
                    Akıllı Veri Görselleştirme Platformu
                </p>
            </header>

            {/* Main Container */}
            <div className="app-container">
                {/* Left Panel */}
                <div className="left-panel">
                    {/* Data Upload */}
                    <div className="panel-card">
                        <h2 className="panel-title">
                            📁 Veri Yükleme
                        </h2>
                        <DataUploader onDataLoaded={handleDataLoaded} />

                        {/* Image Upload - Optional */}
                        {data && (
                            <div style={{ marginTop: 'var(--spacing-lg)' }}>
                                <ImageUploader
                                    analysis={analysis}
                                    onChartDetected={handleImageChartDetected}
                                />
                            </div>
                        )}
                    </div>

                    {/* Mode Selector */}
                    {data && (
                        <div className="panel-card">
                            <div className="mode-selector">
                                <button
                                    className={`mode-button ${mode === 'smart' ? 'active' : ''}`}
                                    onClick={() => setMode('smart')}
                                >
                                    <Sparkles size={18} />
                                    Akıllı Analiz
                                </button>
                                <button
                                    className={`mode-button ${mode === 'gallery' ? 'active' : ''}`}
                                    onClick={() => setMode('gallery')}
                                >
                                    <Grid3x3 size={18} />
                                    Galeri
                                </button>
                            </div>

                            {/* Mode Content */}
                            {mode === 'smart' ? (
                                <SmartAnalysis
                                    analysis={analysis}
                                    recommendation={recommendation}
                                    onGenerateChart={handleGenerateChart}
                                />
                            ) : (
                                <ChartGallery onChartSelect={handleChartSelect} />
                            )}
                        </div>
                    )}
                </div>

                {/* Right Panel */}
                <div className="right-panel">
                    {/* Chart Display */}
                    <div className="chart-container">
                        {currentChart ? (
                            <>
                                {/* Compatibility Warning from Image */}
                                {currentChart.fromImage && currentChart.compatibility && !currentChart.compatibility.compatible && (
                                    <div style={{
                                        padding: 'var(--spacing-md)',
                                        marginBottom: 'var(--spacing-md)',
                                        background: 'rgba(245, 158, 11, 0.1)',
                                        border: '1px solid rgba(245, 158, 11, 0.3)',
                                        borderRadius: 'var(--radius-md)',
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: 'var(--spacing-sm)'
                                    }}>
                                        <Info size={20} style={{ color: '#f59e0b', flexShrink: 0, marginTop: '2px' }} />
                                        <div>
                                            <div style={{ fontWeight: 600, color: '#f59e0b', marginBottom: '4px' }}>
                                                {currentChart.compatibility.warning}
                                            </div>
                                            <div style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
                                                {currentChart.compatibility.message}
                                            </div>
                                            {currentChart.compatibility.action && (
                                                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                                                    {currentChart.compatibility.action}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {processingInfo && processingInfo.actions.length > 0 && (
                                    <div style={{
                                        padding: 'var(--spacing-md)',
                                        marginBottom: 'var(--spacing-md)',
                                        background: 'rgba(59, 130, 246, 0.1)',
                                        border: '1px solid rgba(59, 130, 246, 0.3)',
                                        borderRadius: 'var(--radius-md)',
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: 'var(--spacing-sm)'
                                    }}>
                                        <Info size={20} style={{ color: '#3b82f6', flexShrink: 0, marginTop: '2px' }} />
                                        <div>
                                            <div style={{ fontWeight: 600, color: '#3b82f6', marginBottom: '4px' }}>
                                                Veri Otomatik Filtrelendi
                                            </div>
                                            <div style={{ fontSize: '0.9rem', color: 'var(--color-text-secondary)' }}>
                                                {processingInfo.actions.map((action, idx) => (
                                                    <div key={idx}>• {action}</div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}
                                <ChartRenderer
                                    data={currentChart.processedData || data}
                                    chartType={currentChart.type}
                                    columns={currentChart.columns}
                                    colorPalette={currentChart.colorPalette}
                                />
                            </>
                        ) : (
                            <div className="empty-state">
                                <div className="empty-state-icon">📊</div>
                                <div className="empty-state-title">
                                    Grafik Bekleniyor
                                </div>
                                <div className="empty-state-description">
                                    {data
                                        ? 'Bir grafik türü seçin veya önerilen grafiği oluşturun'
                                        : 'Başlamak için lütfen bir veri dosyası yükleyin'
                                    }
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Caveat Panel */}
                    {currentChart && (
                        <CaveatPanel
                            chartType={currentChart.type}
                            context={currentChart.context}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

export default App;
