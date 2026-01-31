// PaddleOCR-VL-1.5 OCR 引擎
class OCREngine {
    constructor() {
        this.isInitialized = false;
        this.apiEndpoint = null;
        this.apiKey = null;
        this.init();
    }

    init() {
        // 根据配置选择 API 端点
        if (OCR_CONFIG.useCustomAPI && OCR_CONFIG.customAPIEndpoint) {
            this.apiEndpoint = OCR_CONFIG.customAPIEndpoint;
            this.apiKey = OCR_CONFIG.customAPIKey || null;
        } else if (OCR_CONFIG.useLocalAPI && OCR_CONFIG.localAPIEndpoint) {
            this.apiEndpoint = OCR_CONFIG.localAPIEndpoint;
            this.apiKey = null;
        } else if (OCR_CONFIG.useHuggingFace) {
            this.apiEndpoint = OCR_CONFIG.huggingFaceEndpoint;
            this.apiKey = OCR_CONFIG.huggingFaceToken || null;
        } else {
            console.warn('未配置 API 端点，将使用 Hugging Face 默认端点');
            this.apiEndpoint = 'https://api-inference.huggingface.co/models/paddlepaddle/PaddleOCR-VL-1.5';
            this.apiKey = null;
        }
        
        this.isInitialized = true;
        console.log('PaddleOCR-VL-1.5 引擎初始化完成，API 端点:', this.apiEndpoint);
    }

    async initialize() {
        // PaddleOCR 不需要本地初始化，只需要配置 API 端点
        if (!this.isInitialized) {
            this.init();
        }
        return Promise.resolve();
    }

    // 将文件转换为 base64
    async fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                // 移除 data:image/...;base64, 前缀
                const base64 = reader.result.split(',')[1];
                resolve(base64);
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    // 更新进度
    updateProgress(progress, status) {
        if (window.onOCRProgress) {
            window.onOCRProgress(progress, status);
        }
    }

    // 获取实际的 API 端点（处理 CORS 代理）
    getActualEndpoint(endpoint) {
        if (OCR_CONFIG.useCORSProxy && OCR_CONFIG.corsProxy) {
            return OCR_CONFIG.corsProxy + endpoint;
        }
        return endpoint;
    }

    // 带超时的 fetch
    async fetchWithTimeout(url, options, timeout = OCR_CONFIG.timeout) {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), timeout);
        
        try {
            const response = await fetch(url, {
                ...options,
                signal: controller.signal
            });
            clearTimeout(timeoutId);
            return response;
        } catch (error) {
            clearTimeout(timeoutId);
            if (error.name === 'AbortError') {
                throw new Error(`请求超时（${timeout / 1000}秒）。请检查网络连接或稍后重试。`);
            }
            throw error;
        }
    }

    // 调用 PaddleOCR API
    async recognize(imageFile, options = {}) {
        if (!this.isInitialized) {
            await this.initialize();
        }

        try {
            this.updateProgress(10, '准备图片...');

            // 判断使用哪种 API 格式
            const isHuggingFace = this.apiEndpoint.includes('huggingface.co');
            const actualEndpoint = this.getActualEndpoint(this.apiEndpoint);
            
            let response;
            
            if (isHuggingFace) {
                // Hugging Face Inference API 格式
                this.updateProgress(20, '上传图片到 API...');
                
                const base64Image = await this.fileToBase64(imageFile);
                
                const requestBody = {
                    inputs: base64Image,
                    parameters: {
                        chart_parsing: options.chartParsing !== undefined ? options.chartParsing : OCR_CONFIG.chartParsing,
                        doc_unwarping: options.docUnwarping !== undefined ? options.docUnwarping : OCR_CONFIG.docUnwarping,
                        orientation: options.orientation !== undefined ? options.orientation : OCR_CONFIG.orientation
                    }
                };

                const headers = {
                    'Content-Type': 'application/json'
                };
                
                if (this.apiKey) {
                    headers['Authorization'] = `Bearer ${this.apiKey}`;
                }

                this.updateProgress(40, '调用 PaddleOCR-VL-1.5 API...');
                
                try {
                    response = await this.fetchWithTimeout(actualEndpoint, {
                        method: 'POST',
                        headers: headers,
                        body: JSON.stringify(requestBody)
                    });
                } catch (fetchError) {
                    // 处理 CORS 或网络错误
                    if (fetchError.message.includes('Failed to fetch') || fetchError.message.includes('NetworkError')) {
                        throw new Error(
                            '网络请求失败。可能的原因：\n' +
                            '1. CORS 跨域问题 - 请使用本地部署的 API 或配置 CORS 代理\n' +
                            '2. 网络连接问题 - 请检查网络连接\n' +
                            '3. API 服务不可用 - 请稍后重试\n\n' +
                            '建议：在 config.js 中设置 useLocalAPI: true 使用本地 API'
                        );
                    }
                    throw fetchError;
                }
            } else {
                // 本地 API 或自定义 API 格式 (使用 FormData)
                this.updateProgress(20, '上传图片到 API...');
                
                const formData = new FormData();
                formData.append('image', imageFile);
                
                if (options.chartParsing !== undefined) {
                    formData.append('chart_parsing', options.chartParsing);
                }
                if (options.docUnwarping !== undefined) {
                    formData.append('doc_unwarping', options.docUnwarping);
                }
                if (options.orientation !== undefined) {
                    formData.append('orientation', options.orientation);
                }

                const headers = {};
                if (this.apiKey) {
                    headers['Authorization'] = `Bearer ${this.apiKey}`;
                }

                this.updateProgress(40, '调用 PaddleOCR-VL-1.5 API...');
                
                try {
                    response = await this.fetchWithTimeout(actualEndpoint, {
                        method: 'POST',
                        headers: headers,
                        body: formData
                    });
                } catch (fetchError) {
                    if (fetchError.message.includes('Failed to fetch') || fetchError.message.includes('NetworkError')) {
                        throw new Error(
                            `无法连接到 API 服务器: ${this.apiEndpoint}\n\n` +
                            '请检查：\n' +
                            '1. API 服务器是否正在运行\n' +
                            '2. API 端点地址是否正确\n' +
                            '3. 网络连接是否正常'
                        );
                    }
                    throw fetchError;
                }
            }

            this.updateProgress(60, '处理响应...');

            if (!response.ok) {
                // 处理 Hugging Face 的异步响应
                if (response.status === 503 && isHuggingFace) {
                    let errorData;
                    try {
                        errorData = await response.json();
                    } catch (e) {
                        errorData = {};
                    }
                    if (errorData.error && errorData.estimated_time) {
                        throw new Error(`模型正在加载，预计等待 ${Math.ceil(errorData.estimated_time)} 秒。请稍后重试。`);
                    }
                    throw new Error('模型正在加载中，请稍后重试（通常需要 20-30 秒）');
                }
                
                let errorMessage = `API 请求失败: ${response.status} ${response.statusText}`;
                try {
                    const errorData = await response.json();
                    if (errorData.error) {
                        errorMessage += `\n错误详情: ${errorData.error}`;
                    }
                } catch (e) {
                    // 忽略 JSON 解析错误
                }
                throw new Error(errorMessage);
            }

            this.updateProgress(80, '解析结果...');
            
            let result;
            try {
                result = await response.json();
            } catch (jsonError) {
                throw new Error('API 返回的数据格式错误，无法解析 JSON');
            }
            
            this.updateProgress(100, '完成');
            
            return this.formatPaddleOCRResult(result);

        } catch (error) {
            console.error('PaddleOCR API 调用失败:', error);
            
            // 提供更友好的错误信息
            if (error.message) {
                throw error;
            } else {
                throw new Error(`OCR 识别失败: ${error.toString()}`);
            }
        }
    }

    // 格式化 PaddleOCR 返回的结果
    formatPaddleOCRResult(result) {
        // PaddleOCR-VL-1.5 返回格式处理
        const formatted = {
            text: '',
            words: [],
            lines: [],
            paragraphs: [],
            blocks: []
        };

        // 处理不同的返回格式
        if (result.text) {
            formatted.text = result.text;
        }

        // 处理 words
        if (result.words && Array.isArray(result.words)) {
            formatted.words = result.words.map(word => {
                if (Array.isArray(word)) {
                    // PaddleOCR 标准格式: [[x1,y1], [x2,y2], [x3,y3], [x4,y4]], (text, confidence)
                    return {
                        text: word[1]?.[0] || '',
                        confidence: word[1]?.[1] || 0,
                        bbox: {
                            x0: word[0]?.[0]?.[0] || 0,
                            y0: word[0]?.[0]?.[1] || 0,
                            x1: word[0]?.[2]?.[0] || 0,
                            y1: word[0]?.[2]?.[1] || 0
                        }
                    };
                } else {
                    return {
                        text: word.text || '',
                        confidence: word.confidence || 0,
                        bbox: word.bbox || {}
                    };
                }
            });
        }

        // 处理 lines
        if (result.lines && Array.isArray(result.lines)) {
            formatted.lines = result.lines.map(line => {
                if (Array.isArray(line) && line.length > 0) {
                    // PaddleOCR 标准格式
                    const lineText = line.map(word => word[1]?.[0] || '').join(' ');
                    const firstWord = line[0];
                    const lastWord = line[line.length - 1];
                    return {
                        text: lineText,
                        bbox: {
                            x0: firstWord[0]?.[0]?.[0] || 0,
                            y0: firstWord[0]?.[0]?.[1] || 0,
                            x1: lastWord[0]?.[2]?.[0] || 0,
                            y1: lastWord[0]?.[2]?.[1] || 0
                        },
                        confidence: line[0]?.[1]?.[1] || 0
                    };
                } else {
                    return {
                        text: line.text || '',
                        bbox: line.bbox || {},
                        confidence: line.confidence || 0
                    };
                }
            });
        } else if (result.data && Array.isArray(result.data)) {
            // 处理 PaddleOCR 原始格式
            formatted.lines = result.data.map(line => {
                if (line && Array.isArray(line) && line.length > 0) {
                    const lineText = line.map(word => word[1]?.[0] || '').join(' ');
                    const firstWord = line[0];
                    const lastWord = line[line.length - 1];
                    return {
                        text: lineText,
                        bbox: {
                            x0: firstWord[0]?.[0]?.[0] || 0,
                            y0: firstWord[0]?.[0]?.[1] || 0,
                            x1: lastWord[0]?.[2]?.[0] || 0,
                            y1: lastWord[0]?.[2]?.[1] || 0
                        },
                        confidence: line[0]?.[1]?.[1] || 0
                    };
                }
                return null;
            }).filter(Boolean);
        }

        // 从 lines 生成完整文本
        if (!formatted.text && formatted.lines.length > 0) {
            formatted.text = formatted.lines.map(line => line.text).join('\n');
        }

        // 从 words 生成 lines（如果没有 lines）
        if (formatted.words.length > 0 && formatted.lines.length === 0) {
            formatted.lines = this.groupWordsIntoLines(formatted.words);
        }

        // 处理 blocks/layout
        if (result.layout && Array.isArray(result.layout)) {
            formatted.blocks = result.layout.map(block => ({
                type: block.type || 'text',
                text: block.text || '',
                bbox: block.bbox || {},
                confidence: block.confidence || 0
            }));
        } else if (result.blocks && Array.isArray(result.blocks)) {
            formatted.blocks = result.blocks;
        }

        return formatted;
    }

    // 将单词组合成行
    groupWordsIntoLines(words) {
        if (!words || words.length === 0) return [];
        
        const lines = [];
        let currentLine = null;
        const lineThreshold = 20; // 同一行的 y 坐标阈值
        
        words.forEach(word => {
            const bbox = word.bbox || {};
            const y = bbox.y0 !== undefined ? bbox.y0 : (bbox.y !== undefined ? bbox.y : 0);
            const text = word.text || '';
            
            if (!currentLine || Math.abs(y - currentLine.y) > lineThreshold) {
                if (currentLine) {
                    lines.push(currentLine);
                }
                currentLine = {
                    text: text,
                    y: y,
                    words: [word],
                    bbox: { ...bbox },
                    confidence: word.confidence || 0
                };
            } else {
                currentLine.text += ' ' + text;
                currentLine.words.push(word);
                // 更新边界框
                if (bbox.x1 && bbox.x1 > currentLine.bbox.x1) {
                    currentLine.bbox.x1 = bbox.x1;
                }
                if (bbox.y1 && bbox.y1 > currentLine.bbox.y1) {
                    currentLine.bbox.y1 = bbox.y1;
                }
            }
        });
        
        if (currentLine) {
            lines.push(currentLine);
        }
        
        return lines;
    }

    // 检测布局
    async detectLayout(imageFile) {
        if (!this.isInitialized) {
            await this.initialize();
        }

        try {
            // 先执行 OCR 识别
            const ocrResult = await this.recognize(imageFile);
            
            // 分析布局
            const layout = this.analyzeLayout(ocrResult);
            return layout;
        } catch (error) {
            console.error('布局分析失败:', error);
            throw error;
        }
    }

    // 分析布局
    analyzeLayout(ocrResult) {
        const elements = [];
        
        // 优先使用 blocks，如果没有则使用 lines
        let sourceData = [];
        
        if (ocrResult.blocks && Array.isArray(ocrResult.blocks) && ocrResult.blocks.length > 0) {
            sourceData = ocrResult.blocks;
        } else if (ocrResult.lines && Array.isArray(ocrResult.lines) && ocrResult.lines.length > 0) {
            sourceData = ocrResult.lines;
        } else if (ocrResult.words && Array.isArray(ocrResult.words) && ocrResult.words.length > 0) {
            sourceData = this.groupWordsIntoLines(ocrResult.words);
        }
        
        sourceData.forEach((item) => {
            try {
                const bbox = item.bbox || {};
                const text = item.text || '';
                
                if (!text.trim()) return;

                // 判断元素类型
                let type = item.type || 'text';
                if (!['title', 'table', 'list', 'text'].includes(type)) {
                    type = this.detectElementType(text);
                }

                elements.push({
                    type: type,
                    text: text.trim(),
                    bbox: {
                        x0: bbox.x0 || bbox[0]?.[0] || 0,
                        y0: bbox.y0 || bbox[0]?.[1] || 0,
                        x1: bbox.x1 || bbox[2]?.[0] || (bbox.x0 || 0) + 100,
                        y1: bbox.y1 || bbox[2]?.[1] || (bbox.y0 || 0) + 20
                    },
                    confidence: item.confidence || 0
                });
            } catch (error) {
                console.warn('处理元素时出错:', error);
            }
        });

        return {
            elements: elements,
            totalElements: elements.length,
            textBlocks: elements.filter(e => e.type === 'text').length,
            tables: elements.filter(e => e.type === 'table').length,
            titles: elements.filter(e => e.type === 'title').length,
            lists: elements.filter(e => e.type === 'list').length
        };
    }

    // 检测元素类型
    detectElementType(text) {
        if (this.isTable(text)) return 'table';
        if (this.isTitle(text)) return 'title';
        if (this.isList(text)) return 'list';
        return 'text';
    }

    isTable(text) {
        const lines = text.split('\n');
        if (lines.length < 2) return false;
        const separatorCount = lines.filter(line => 
            line.includes('|') || line.includes('\t') || /^\s*[-=]+\s*$/.test(line)
        ).length;
        return separatorCount >= lines.length * 0.3;
    }

    isTitle(text) {
        const lines = text.split('\n');
        if (lines.length > 3) return false;
        const avgLineLength = lines.reduce((sum, line) => sum + line.length, 0) / lines.length;
        return avgLineLength < 50 && text.length < 100;
    }

    isList(text) {
        const lines = text.split('\n');
        const listPattern = /^[\s]*[•\-\*\d+\.\)]\s+/;
        const listLines = lines.filter(line => listPattern.test(line));
        return listLines.length >= lines.length * 0.5;
    }

    async terminate() {
        // PaddleOCR API 不需要终止操作
        this.isInitialized = false;
    }
}

// 全局 OCR 引擎实例
const ocrEngine = new OCREngine();
