/**
 * Browser-Based Image Analysis Service
 * Analyzes actual image content using Canvas API
 * Detects chart types from visual features (shapes, colors, patterns)
 */

/**
 * Analyze image using Canvas API
 * @param {File} file - Image file
 * @returns {Promise<Object>} Analysis result with chart type and confidence
 */
export const analyzeImage = async (file) => {
    try {
        // Load image to canvas
        const imageData = await loadImageToCanvas(file);

        // Analyze visual features
        const features = analyzeVisualFeatures(imageData);

        // Detect chart type from features
        const detection = detectChartType(features);

        // Simulate processing delay (realistic UX)
        await new Promise(resolve => setTimeout(resolve, 500));

        return {
            chartType: detection.chartType,
            confidence: detection.confidence,
            visualFeatures: detection.features,
            colorPalette: features.colorPalette,
            metadata: {
                imageSize: file.size,
                imageType: file.type,
                analyzedAt: new Date().toISOString(),
                analysisMethod: 'canvas_api'
            },
            autoCorrection: detection.autoCorrection
        };
    } catch (error) {
        console.error('Canvas analysis error:', error);
        throw error;
    }
};

/**
 * Load image to canvas for pixel analysis
 * @param {File} file - Image file
 * @returns {Promise<ImageData>} Canvas image data
 */
const loadImageToCanvas = (file) => {
    return new Promise((resolve, reject) => {
        const img = new Image();
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        img.onload = () => {
            // Resize for faster processing (max 400px)
            const maxSize = 400;
            let width = img.width;
            let height = img.height;

            if (width > maxSize || height > maxSize) {
                if (width > height) {
                    height = (height / width) * maxSize;
                    width = maxSize;
                } else {
                    width = (width / height) * maxSize;
                    height = maxSize;
                }
            }

            canvas.width = width;
            canvas.height = height;
            ctx.drawImage(img, 0, 0, width, height);

            const imageData = ctx.getImageData(0, 0, width, height);
            resolve(imageData);
        };

        img.onerror = reject;
        img.src = URL.createObjectURL(file);
    });
};

/**
 * Analyze visual features from image data
 * @param {ImageData} imageData - Canvas image data
 * @returns {Object} Visual features
 */
const analyzeVisualFeatures = (imageData) => {
    const { data, width, height } = imageData;

    // Color analysis
    const colorStats = analyzeColors(data);

    // Shape analysis
    const shapeStats = analyzeShapes(imageData);

    // Pattern analysis
    const patternStats = analyzePatterns(imageData);

    return {
        colorPalette: colorStats,
        shapes: shapeStats,
        patterns: patternStats,
        dimensions: { width, height }
    };
};

/**
 * Analyze color distribution
 * @param {Uint8ClampedArray} data - Pixel data
 * @returns {Object} Color statistics
 */
const analyzeColors = (data) => {
    const colorCounts = {};
    const colors = [];

    // Sample every 4th pixel for performance
    for (let i = 0; i < data.length; i += 16) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];

        if (a < 128) continue; // Skip transparent pixels

        // Quantize colors (reduce to 32 levels per channel)
        const qr = Math.floor(r / 32) * 32;
        const qg = Math.floor(g / 32) * 32;
        const qb = Math.floor(b / 32) * 32;
        const colorKey = `${qr},${qg},${qb}`;

        colorCounts[colorKey] = (colorCounts[colorKey] || 0) + 1;
    }

    // Get dominant colors
    const sortedColors = Object.entries(colorCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([color]) => {
            const [r, g, b] = color.split(',').map(Number);
            return `rgb(${r},${g},${b})`;
        });

    // Detect rainbow palette
    const hasRainbow = detectRainbowPalette(sortedColors);

    return {
        dominantColors: sortedColors,
        colorCount: Object.keys(colorCounts).length,
        hasRainbow,
        colors: sortedColors
    };
};

/**
 * Detect rainbow palette
 * @param {Array} colors - Dominant colors
 * @returns {boolean} Has rainbow palette
 */
const detectRainbowPalette = (colors) => {
    if (colors.length < 5) return false;

    // Check for high color diversity (rainbow indicator)
    const hues = colors.map(color => {
        const rgb = color.match(/\d+/g).map(Number);
        return rgbToHue(rgb[0], rgb[1], rgb[2]);
    });

    const hueRange = Math.max(...hues) - Math.min(...hues);
    return hueRange > 200; // Wide hue range suggests rainbow
};

/**
 * Convert RGB to Hue
 * @param {number} r - Red
 * @param {number} g - Green
 * @param {number} b - Blue
 * @returns {number} Hue (0-360)
 */
const rgbToHue = (r, g, b) => {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    if (delta === 0) return 0;

    let hue;
    if (max === r) {
        hue = ((g - b) / delta) % 6;
    } else if (max === g) {
        hue = (b - r) / delta + 2;
    } else {
        hue = (r - g) / delta + 4;
    }

    return Math.round(hue * 60);
};

/**
 * Analyze shapes in image
 * @param {ImageData} imageData - Canvas image data
 * @returns {Object} Shape statistics
 */
const analyzeShapes = (imageData) => {
    const { data, width, height } = imageData;

    // Edge detection (simplified Sobel)
    const edges = detectEdges(data, width, height);

    // Detect circular shapes (pie/doughnut)
    const circularScore = detectCircularShapes(edges, width, height);

    // Detect rectangular shapes (bars)
    const rectangularScore = detectRectangularShapes(edges, width, height);

    // Detect scattered points
    const scatterScore = detectScatteredPoints(data, width, height);

    return {
        circular: circularScore,
        rectangular: rectangularScore,
        scattered: scatterScore
    };
};

/**
 * Simple edge detection
 * @param {Uint8ClampedArray} data - Pixel data
 * @param {number} width - Image width
 * @param {number} height - Image height
 * @returns {Array} Edge map
 */
const detectEdges = (data, width, height) => {
    const edges = new Array(width * height).fill(0);
    const threshold = 30;

    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            const idx = (y * width + x) * 4;
            const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;

            const rightIdx = (y * width + (x + 1)) * 4;
            const rightBrightness = (data[rightIdx] + data[rightIdx + 1] + data[rightIdx + 2]) / 3;

            const downIdx = ((y + 1) * width + x) * 4;
            const downBrightness = (data[downIdx] + data[downIdx + 1] + data[downIdx + 2]) / 3;

            const gradient = Math.abs(brightness - rightBrightness) + Math.abs(brightness - downBrightness);

            if (gradient > threshold) {
                edges[y * width + x] = 1;
            }
        }
    }

    return edges;
};

/**
 * Detect circular shapes (pie/doughnut charts)
 * @param {Array} edges - Edge map
 * @param {number} width - Image width
 * @param {number} height - Image height
 * @returns {number} Circular score (0-1)
 */
const detectCircularShapes = (edges, width, height) => {
    const centerX = Math.floor(width / 2);
    const centerY = Math.floor(height / 2);
    const maxRadius = Math.min(width, height) / 2;

    let circularEdges = 0;
    let totalEdges = 0;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            if (edges[y * width + x]) {
                totalEdges++;

                const dx = x - centerX;
                const dy = y - centerY;
                const distance = Math.sqrt(dx * dx + dy * dy);

                // Check if edge is near a circular radius
                if (distance > maxRadius * 0.3 && distance < maxRadius * 0.9) {
                    circularEdges++;
                }
            }
        }
    }

    return totalEdges > 0 ? circularEdges / totalEdges : 0;
};

/**
 * Detect rectangular shapes (bar charts)
 * @param {Array} edges - Edge map
 * @param {number} width - Image width
 * @param {number} height - Image height
 * @returns {number} Rectangular score (0-1)
 */
const detectRectangularShapes = (edges, width, height) => {
    let verticalLines = 0;
    let horizontalLines = 0;

    // Count vertical edges
    for (let x = 0; x < width; x++) {
        let verticalEdgeCount = 0;
        for (let y = 0; y < height; y++) {
            if (edges[y * width + x]) verticalEdgeCount++;
        }
        if (verticalEdgeCount > height * 0.3) verticalLines++;
    }

    // Count horizontal edges
    for (let y = 0; y < height; y++) {
        let horizontalEdgeCount = 0;
        for (let x = 0; x < width; x++) {
            if (edges[y * width + x]) horizontalEdgeCount++;
        }
        if (horizontalEdgeCount > width * 0.3) horizontalLines++;
    }

    const rectangularScore = (verticalLines + horizontalLines) / (width + height);
    return Math.min(rectangularScore * 2, 1);
};

/**
 * Detect scattered points (scatter plots)
 * @param {Uint8ClampedArray} data - Pixel data
 * @param {number} width - Image width
 * @param {number} height - Image height
 * @returns {number} Scatter score (0-1)
 */
const detectScatteredPoints = (data, width, height) => {
    let pointClusters = 0;
    const sampleSize = 20;

    for (let sy = 0; sy < height; sy += sampleSize) {
        for (let sx = 0; sx < width; sx += sampleSize) {
            let hasPoint = false;

            // Check small region for isolated points
            for (let dy = 0; dy < sampleSize && sy + dy < height; dy++) {
                for (let dx = 0; dx < sampleSize && sx + dx < width; dx++) {
                    const idx = ((sy + dy) * width + (sx + dx)) * 4;
                    const brightness = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;

                    if (brightness < 200) { // Dark pixel (potential point)
                        hasPoint = true;
                        break;
                    }
                }
                if (hasPoint) break;
            }

            if (hasPoint) pointClusters++;
        }
    }

    const totalRegions = (width / sampleSize) * (height / sampleSize);
    return pointClusters / totalRegions;
};

/**
 * Analyze patterns in image
 * @param {ImageData} imageData - Canvas image data
 * @returns {Object} Pattern statistics
 */
const analyzePatterns = (imageData) => {
    // Placeholder for pattern analysis
    // Could detect: lines, curves, distributions, etc.
    return {
        hasLines: false,
        hasCurves: false,
        hasDistributions: false
    };
};

/**
 * Detect chart type from visual features
 * @param {Object} features - Visual features
 * @returns {Object} Detection result
 */
const detectChartType = (features) => {
    const { shapes, colorPalette } = features;

    let chartType = 'bar'; // default
    let confidence = 0.5;
    let detectedFeatures = [];
    let autoCorrection = null;

    // CIRCULAR DETECTION → Pie/Doughnut (with auto-correction)
    if (shapes.circular > 0.4) {
        chartType = 'bar'; // AUTO-CORRECTED!
        confidence = 0.85 + (shapes.circular * 0.1);
        detectedFeatures = ['circular_shape', 'radial_pattern'];
        autoCorrection = {
            detected: 'pie',
            correctedTo: 'bar',
            reason: 'Resimde dairesel grafik tespit edildi ancak From Data to Viz metodolojisine göre Barplot daha uygun',
            source: 'Canvas visual analysis'
        };
    }

    // RECTANGULAR DETECTION → Bar Chart
    else if (shapes.rectangular > 0.3) {
        chartType = 'bar';
        confidence = 0.75 + (shapes.rectangular * 0.15);
        detectedFeatures = ['rectangular_bars', 'vertical_lines', 'categorical_layout'];
    }

    // SCATTER DETECTION → Scatter Plot
    else if (shapes.scattered > 0.4) {
        chartType = 'scatter';
        confidence = 0.70 + (shapes.scattered * 0.2);
        detectedFeatures = ['scattered_points', 'point_distribution', 'correlation_pattern'];
    }

    // LOW CONFIDENCE → Will trigger data-driven selection
    else {
        chartType = 'bar';
        confidence = 0.50;
        detectedFeatures = ['unknown_pattern', 'low_confidence'];
    }

    return {
        chartType,
        confidence,
        features: detectedFeatures,
        autoCorrection
    };
};

/**
 * Get human-readable chart name
 * @param {string} chartType - Chart type identifier
 * @returns {string} Human-readable name
 */
export const getChartName = (chartType) => {
    const names = {
        'violin': 'Keman Grafiği (Violin Plot)',
        'ridgeline': 'Ridgeline Plot',
        'treemap': 'Ağaç Haritası (Treemap)',
        'scatter': 'Nokta Grafiği (Scatter Plot)',
        'pie': 'Pasta Grafiği (Pie Chart)',
        'donut': 'Halka Grafiği (Doughnut Chart)',
        'bar': 'Çubuk Grafiği (Bar Chart)',
        'line': 'Çizgi Grafiği (Line Chart)',
        'histogram': 'Histogram',
        'box': 'Kutu Grafiği (Box Plot)',
        'lollipop': 'Lollipop Chart',
        'area': 'Alan Grafiği (Area Chart)',
        'density': 'Yoğunluk Grafiği (Density Plot)',
        'density2d': '2D Yoğunluk Grafiği'
    };

    return names[chartType] || chartType;
};
