import React, { useState, useRef } from 'react';
import { Upload, FileText, X, CheckCircle } from 'lucide-react';
import Papa from 'papaparse';
import './DataUploader.css';

const DataUploader = ({ onDataLoaded }) => {
    const [dragActive, setDragActive] = useState(false);
    const [uploadedFile, setUploadedFile] = useState(null);
    const [error, setError] = useState(null);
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

    const handleFile = (file) => {
        setError(null);

        // Dosya türü kontrolü
        const fileExtension = file.name.split('.').pop().toLowerCase();

        if (fileExtension === 'csv') {
            parseCSV(file);
        } else if (fileExtension === 'json') {
            parseJSON(file);
        } else {
            setError('Desteklenmeyen dosya formatı. Lütfen CSV veya JSON dosyası yükleyin.');
        }
    };

    const parseCSV = (file) => {
        Papa.parse(file, {
            header: true,
            dynamicTyping: true,
            skipEmptyLines: true,
            complete: (results) => {
                if (results.data && results.data.length > 0) {
                    setUploadedFile({
                        name: file.name,
                        size: file.size,
                        rowCount: results.data.length,
                        columnCount: Object.keys(results.data[0]).length
                    });
                    onDataLoaded(results.data);
                } else {
                    setError('CSV dosyası boş veya geçersiz.');
                }
            },
            error: (error) => {
                setError(`CSV ayrıştırma hatası: ${error.message}`);
            }
        });
    };

    const parseJSON = (file) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target.result);
                const data = Array.isArray(json) ? json : [json];

                if (data.length > 0) {
                    setUploadedFile({
                        name: file.name,
                        size: file.size,
                        rowCount: data.length,
                        columnCount: Object.keys(data[0]).length
                    });
                    onDataLoaded(data);
                } else {
                    setError('JSON dosyası boş.');
                }
            } catch (err) {
                setError(`JSON ayrıştırma hatası: ${err.message}`);
            }
        };

        reader.onerror = () => {
            setError('Dosya okuma hatası.');
        };

        reader.readAsText(file);
    };

    const handleRemoveFile = () => {
        setUploadedFile(null);
        setError(null);
        onDataLoaded(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    return (
        <div>
            <div
                className={`data-uploader ${dragActive ? 'drag-active' : ''}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <div className="upload-icon">
                    <Upload size={48} />
                </div>
                <div className="upload-title">
                    Veri Dosyası Yükleyin
                </div>
                <div className="upload-subtitle">
                    CSV veya JSON dosyanızı sürükleyip bırakın veya tıklayın
                </div>
                <input
                    ref={fileInputRef}
                    type="file"
                    className="file-input"
                    accept=".csv,.json"
                    onChange={handleChange}
                />
            </div>

            {uploadedFile && (
                <div className="uploaded-file-info">
                    <div className="file-info-left">
                        <CheckCircle className="file-icon" size={24} />
                        <div className="file-details">
                            <div className="file-name">{uploadedFile.name}</div>
                            <div className="file-stats">
                                {uploadedFile.rowCount} satır × {uploadedFile.columnCount} sütun • {formatFileSize(uploadedFile.size)}
                            </div>
                        </div>
                    </div>
                    <button className="remove-file-btn" onClick={handleRemoveFile}>
                        <X size={20} />
                    </button>
                </div>
            )}

            {error && (
                <div className="upload-error">
                    {error}
                </div>
            )}
        </div>
    );
};

export default DataUploader;
