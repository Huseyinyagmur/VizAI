import React, { useState, useRef } from 'react';
import { Image, X } from 'lucide-react';
import { detectChartTypeFromImage, checkImageDataCompatibility, extractColorPalette } from '../utils/imageAnalyzer';
import { getChartName } from '../utils/visionService';
import './ImageUploader.css';

const ImageUploader = ({ analysis, onChartDetected }) => {
    const [dragActive, setDragActive] = useState(false);
    const [uploadedImage, setUploadedImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [detectedChart, setDetectedChart] = useState(null);
    const [compatibility, setCompatibility] = useState(null);
    const [colorPalette, setColorPalette] = useState(null);
    const fileInputRef = useRef(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const handleFile = async (file) => {
        // Dosya türü kontrolü
        if (!file.type.startsWith('image/')) {
            alert('Lütfen bir görsel dosyası yükleyin (JPG, PNG)');
            return;
        }

        // Önizleme oluştur
        const reader = new FileReader();
        reader.onload = (e) => {
            setImagePreview(e.target.result);
        };
        reader.readAsDataURL(file);

        setUploadedImage(file);

        // FULLY AUTOMATIC: Grafik türünü Vision API ile tespit et
        // Priority 1: Filename analysis
        // Priority 2: Data structure analysis (Decision Tree)
        try {
            const detected = await detectChartTypeFromImage(file, analysis);
            setDetectedChart(detected);

            // Renk paletini Vision API sonuçlarından çıkar
            const palette = await extractColorPalette(file, detected);
            setColorPalette(palette);

            // Veri ile uyumluluğu kontrol et ve otomatik işle
            if (analysis) {
                const compat = checkImageDataCompatibility(detected.type, analysis);
                setCompatibility(compat);

                // Uyumlu veya önerilen grafiği parent'a bildir
                // SILENT FALLBACK: Uyumsuzsa otomatik olarak önerilen türü kullan
                const finalChartType = compat.compatible ? detected.type : compat.suggestedType;
                const finalColumns = detected.dataDecision?.columns || compat.detectedColumns || {};

                if (onChartDetected) {
                    onChartDetected({
                        type: finalChartType,
                        name: detected.name || getChartName(finalChartType),
                        columns: finalColumns,
                        compatibility: compat,
                        colorPalette: palette,
                        visionConfidence: detected.confidence,
                        visualFeatures: detected.visualFeatures,
                        autoCorrection: detected.autoCorrection,
                        dataDecision: detected.dataDecision, // Include data-driven decision info
                        source: detected.source
                    });
                }
            }
        } catch (error) {
            console.error('Chart detection error:', error);
        }
    };

    const handleRemoveImage = () => {
        setUploadedImage(null);
        setImagePreview(null);
        setDetectedChart(null);
        setCompatibility(null);
        setColorPalette(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
        if (onChartDetected) {
            onChartDetected(null);
        }
    };

    return (
        <div className="image-uploader">
            <div
                className={`image-upload-zone ${dragActive ? 'drag-active' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <div className="upload-icon-small">
                    <Image size={32} />
                </div>
                <div className="upload-text">
                    Örnek Grafik Yükle (Opsiyonel)
                </div>
                <div className="upload-hint">
                    JPG veya PNG formatında grafik görseli
                </div>
                <input
                    ref={fileInputRef}
                    type="file"
                    className="file-input"
                    accept="image/jpeg,image/png,image/jpg"
                    onChange={handleChange}
                    style={{ display: 'none' }}
                />
            </div>

            {imagePreview && (
                <div className="image-preview">
                    <img src={imagePreview} alt="Yüklenen grafik" className="preview-image" />
                    <button className="remove-image-btn" onClick={handleRemoveImage}>
                        <X size={16} />
                    </button>
                </div>
            )}

            {detectedChart && (
                <div className="detected-chart-type">
                    <div className="detected-label">Tespit Edilen Grafik</div>
                    <div className="detected-value">{detectedChart.name}</div>
                    {detectedChart.confidence && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                            Güven Skoru: {(detectedChart.confidence * 100).toFixed(0)}%
                        </div>
                    )}
                    {detectedChart.visualFeatures && detectedChart.visualFeatures.length > 0 && (
                        <div style={{ fontSize: '0.7rem', color: 'var(--color-text-muted)', marginTop: '6px' }}>
                            Tespit edilen özellikler: {detectedChart.visualFeatures.slice(0, 3).join(', ')}
                        </div>
                    )}
                    {detectedChart.note && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                            {detectedChart.note}
                        </div>
                    )}
                </div>
            )}

            {compatibility && !compatibility.compatible && (
                <div className="compatibility-warning">
                    <strong>{compatibility.warning}</strong>
                    <div style={{ marginTop: '4px' }}>{compatibility.message}</div>
                    {compatibility.action && (
                        <div style={{ marginTop: '4px', fontSize: '0.8rem' }}>
                            → {compatibility.action}
                        </div>
                    )}
                </div>
            )}

            {compatibility && compatibility.compatible && (
                <div className="compatibility-success">
                    {compatibility.message}
                </div>
            )}

            {detectedChart && detectedChart.dataDecision && (
                <div className="compatibility-success" style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                    <strong>📊 Veri Yapısına Göre Otomatik Seçim</strong>
                    <div style={{ marginTop: '6px', fontSize: '0.85rem' }}>
                        {detectedChart.dataDecision.message}
                    </div>
                    <div style={{ marginTop: '6px', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                        Veri Yapısı: {detectedChart.dataDecision.detectedStructure}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ImageUploader;
