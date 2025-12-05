import React, { useEffect, useRef, useState } from 'react';
import Plotly from 'plotly.js-dist-min';
import { AlertCircle } from 'lucide-react';
import { createChartConfig, plotlyConfig } from '../utils/chartConfigs';
import './ChartRenderer.css';

const ChartRenderer = ({ data, chartType, columns, colorPalette }) => {
    const plotRef = useRef(null);
    const [error, setError] = useState(null);
    const [isRendering, setIsRendering] = useState(false);

    useEffect(() => {
        if (!data || !chartType || !columns) {
            return;
        }

        if (isRendering) {
            return; // Zaten render ediliyor, tekrar çağırma
        }

        const renderChart = async () => {
            setIsRendering(true);
            setError(null);

            try {
                // Element kontrolü
                const element = plotRef.current;
                if (!element) {
                    console.error('Plot element not found');
                    setError('Grafik alanı bulunamadı');
                    setIsRendering(false);
                    return;
                }

                const config = createChartConfig(chartType, data, columns, colorPalette);

                if (!config) {
                    throw new Error('Grafik yapılandırması oluşturulamadı');
                }

                // Plotly grafiğini oluştur
                await Plotly.newPlot(
                    element,
                    config.data,
                    config.layout,
                    plotlyConfig
                );

                setIsRendering(false);
            } catch (err) {
                console.error('Chart rendering error:', err);
                setError(err.message || 'Grafik oluşturulamadı');
                setIsRendering(false);
            }
        };

        // requestAnimationFrame ile bir sonraki frame'de render et
        const rafId = requestAnimationFrame(() => {
            renderChart();
        });

        // Cleanup
        return () => {
            cancelAnimationFrame(rafId);
            if (plotRef.current) {
                try {
                    Plotly.purge(plotRef.current);
                } catch (e) {
                    // Ignore cleanup errors
                }
            }
        };
    }, [data, chartType, columns, colorPalette]);

    if (error) {
        return (
            <div className="chart-error">
                <div className="error-icon">
                    <AlertCircle size={48} />
                </div>
                <div className="error-message">Grafik Oluşturma Hatası</div>
                <div className="error-details">{error}</div>
            </div>
        );
    }

    return (
        <div className="chart-renderer">
            <div
                ref={plotRef}
                className="chart-wrapper"
                style={{ minHeight: '500px', width: '100%' }}
            />
            {isRendering && (
                <div className="chart-loading" style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' }}>
                    <div className="loading-spinner"></div>
                </div>
            )}
        </div>
    );
};

export default ChartRenderer;
