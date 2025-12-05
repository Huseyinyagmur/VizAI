import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { getCaveats } from '../utils/caveats';
import './CaveatPanel.css';

const CaveatPanel = ({ chartType, context = {} }) => {
    if (!chartType) {
        return (
            <div className="caveat-panel">
                <div className="no-caveats">
                    Grafik seçildiğinde uyarılar burada görünecek
                </div>
            </div>
        );
    }

    const caveats = getCaveats(chartType, context);

    if (caveats.length === 0) {
        return (
            <div className="caveat-panel">
                <div className="no-caveats">
                    Bu grafik türü için özel uyarı bulunmuyor
                </div>
            </div>
        );
    }

    return (
        <div className="caveat-panel">
            <div className="caveat-header">
                <AlertTriangle size={20} />
                <div className="caveat-title">Önemli Uyarılar ve İpuçları</div>
            </div>

            <div className="caveat-list">
                {caveats.map((caveat, index) => (
                    <div key={index} className={`caveat-item ${caveat.type}`}>
                        <div className="caveat-item-header">
                            <span className="caveat-icon">{caveat.icon}</span>
                            <span className="caveat-item-title">{caveat.title}</span>
                        </div>
                        <div className="caveat-item-message">{caveat.message}</div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CaveatPanel;
