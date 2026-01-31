// PaddleOCR-VL-1.5 配置
const OCR_CONFIG = {
    // API 配置
    // 选项 1: 使用 Hugging Face Inference API (推荐用于演示)
    useHuggingFace: true,
    huggingFaceEndpoint: 'https://api-inference.huggingface.co/models/paddlepaddle/PaddleOCR-VL-1.5',
    huggingFaceToken: '', // 在此填入你的 Hugging Face Token (可选，但推荐)
    
    // CORS 代理（如果遇到 CORS 错误，可以使用代理）
    // 注意：公共代理可能不稳定，建议使用本地 API 或自己的代理服务器
    useCORSProxy: false,
    corsProxy: 'https://cors-anywhere.herokuapp.com/', // 或使用其他 CORS 代理
    
    // 选项 2: 使用本地部署的 PaddleOCR 服务
    useLocalAPI: false,
    localAPIEndpoint: 'http://localhost:8000/api/ocr',
    
    // 选项 3: 使用自定义 API 端点
    useCustomAPI: false,
    customAPIEndpoint: '',
    customAPIKey: '',
    
    // 默认选项
    chartParsing: true,
    docUnwarping: false,
    orientation: false,
    
    // 超时设置（毫秒）
    timeout: 120000 // 2 分钟
};
