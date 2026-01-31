# PaddleOCR-VL-1.5 文档解析 Web 应用

一个使用 **PaddleOCR-VL-1.5** 模型的文档解析 Web 应用程序，完全实现了与 Hugging Face 演示相同的功能。

## 功能特性

- 📄 **文档解析 (Document Parsing)** - 完整的 OCR 识别和文档结构分析
  - 使用 **PaddleOCR-VL-1.5** 模型进行 OCR 识别
  - 支持图表解析、文档去扭曲、方向检测等高级功能
  - 自动识别标题、段落、表格、列表等元素
  - 生成结构化的 Markdown 文档
  - 可视化标注显示文档结构

- 🔍 **元素级识别 (Element-level Recognition)** - 识别文档中的各个元素
  - 识别文本块、表格、标题、列表等
  - 显示每个元素的类型、内容和位置信息
  - 显示置信度评分

- 📍 **文本定位 (Spotting)** - 精确定位文档中的文本位置
  - 识别每个单词的位置和边界框
  - 可视化显示文本边界框
  - 支持显示/隐藏边界框和标签

- 🖼️ **图片上传** - 支持拖放和点击上传
- 📋 **多种视图** - Markdown 预览、可视化、源代码视图
- 🎨 **现代化 UI** - 响应式设计，美观的界面
- 📚 **图库功能** - 快速选择示例文档
- ⚙️ **解析选项** - 图表解析、文档去扭曲、方向检测等
- 📊 **统计信息** - 显示识别结果的统计信息

## 项目结构

```
DocumentParser/
├── index.html          # 主页面
├── css/
│   └── style.css      # 样式文件
├── js/
│   ├── config.js      # API 配置文件
│   ├── ocr-engine.js  # PaddleOCR-VL-1.5 引擎
│   └── app.js         # 应用逻辑
└── README.md          # 说明文档
```

## 使用方法

### 本地运行

1. 直接在浏览器中打开 `index.html` 文件
2. 或者使用本地服务器：

```bash
# 使用 Python
python -m http.server 8000

# 使用 Node.js (需要安装 http-server)
npx http-server

# 使用 PHP
php -S localhost:8000
```

3. 在浏览器中访问 `http://localhost:8000`

### 功能说明

1. **上传图片**
   - 点击"上传图片"按钮选择文件
   - 或直接拖放图片到上传区域

2. **解析文档**
   - 选择解析选项（图表解析、文档去扭曲、方向检测）
   - 点击"解析文档"按钮
   - 等待 PaddleOCR-VL-1.5 模型处理完成

3. **查看结果**
   - **Markdown Preview** - 查看格式化后的文档内容
   - **Visualization** - 查看文档结构可视化
   - **Markdown Source** - 查看原始 Markdown 代码

4. **图库**
   - 点击图库中的缩略图快速加载示例文档

## 技术栈

- **HTML5** - 页面结构
- **CSS3** - 样式和布局
- **JavaScript (ES6+)** - 交互逻辑
- **PaddleOCR-VL-1.5** - 文档解析模型（通过 API 调用）
- **Hugging Face Inference API** - 默认 API 服务（或本地部署）
- **Canvas API** - 图片标注和可视化
- **无框架** - 纯原生实现，易于定制

## API 配置

应用默认使用 Hugging Face Inference API 调用 PaddleOCR-VL-1.5 模型。要修改配置，请编辑 `js/config.js` 文件：

```javascript
const OCR_CONFIG = {
    // 使用 Hugging Face Inference API (默认)
    useHuggingFace: true,
    huggingFaceEndpoint: 'https://api-inference.huggingface.co/models/paddlepaddle/PaddleOCR-VL-1.5',
    huggingFaceToken: '', // 可选：填入你的 Hugging Face Token 以获得更好的性能
    
    // 或使用本地部署的 API
    useLocalAPI: false,
    localAPIEndpoint: 'http://localhost:8000/api/ocr',
    
    // 或使用自定义 API
    useCustomAPI: false,
    customAPIEndpoint: '',
    customAPIKey: ''
};
```

### 配置选项说明

1. **Hugging Face Inference API**（推荐用于演示）
   - 无需部署，直接使用
   - 首次调用可能需要等待模型加载（约 20-30 秒）
   - 可选的 Token 可以提升调用优先级

2. **本地部署的 API**
   - 需要自行部署 PaddleOCR 后端服务
   - 响应更快，无等待时间
   - 适合生产环境

3. **自定义 API**
   - 支持任何兼容的 API 端点
   - 需要提供 API Key（如需要）

## 自定义开发

### 使用说明

1. **文档解析**
   - 上传图片后点击"解析文档"
   - 系统会自动识别文档内容并分析结构
   - 查看 Markdown 预览、可视化标注或源代码

2. **元素级识别**
   - 切换到"Element-level Recognition"标签页
   - 上传图片并点击"识别元素"
   - 查看识别出的各个元素及其详细信息

3. **文本定位**
   - 切换到"Spotting"标签页
   - 上传图片并点击"定位文本"
   - 查看文本边界框和位置信息

### 部署本地 PaddleOCR 服务（可选）

如果你想使用本地部署的 PaddleOCR 服务以获得更好的性能和稳定性：

#### 方案 1：使用 Hugging Face Inference API（默认，已配置）

```javascript
// 在 js/ocr-engine.js 中修改 recognize 方法
async recognize(imageFile, options = {}) {
    // 将图片转换为 base64
    const base64Image = await this.fileToBase64(imageFile);
    
    // 调用 Hugging Face Inference API
    const response = await fetch(
        'https://api-inference.huggingface.co/models/paddlepaddle/PaddleOCR-VL-1.5',
        {
            method: 'POST',
            headers: {
                'Authorization': 'Bearer YOUR_HF_TOKEN', // 需要 Hugging Face token
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                inputs: base64Image,
                parameters: {
                    chart_parsing: options.chartParsing || false,
                    doc_unwarping: options.docUnwarping || false,
                    orientation: options.orientation || false
                }
            })
        }
    );
    
    const result = await response.json();
    return this.formatPaddleOCRResult(result);
}

async fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

formatPaddleOCRResult(result) {
    // 格式化 PaddleOCR 返回的结果
    return {
        text: result.text || '',
        words: result.words || [],
        lines: result.lines || [],
        paragraphs: result.paragraphs || [],
        blocks: result.blocks || [],
        layout: result.layout || []
    };
}
```

#### 方案 2：部署本地 PaddleOCR 服务

创建一个 Python Flask/FastAPI 后端服务：

```python
# backend.py
from flask import Flask, request, jsonify
from paddleocr import PaddleOCR
import base64
from io import BytesIO
from PIL import Image

app = Flask(__name__)
ocr = PaddleOCR(use_angle_cls=True, lang='ch')

@app.route('/api/ocr', methods=['POST'])
def ocr_api():
    if 'image' not in request.files:
        return jsonify({'error': 'No image file'}), 400
    
    image_file = request.files['image']
    image = Image.open(image_file)
    
    # 执行 OCR
    result = ocr.ocr(image, cls=True)
    
    # 格式化结果
    formatted_result = format_result(result)
    
    return jsonify(formatted_result)

def format_result(result):
    # 格式化 PaddleOCR 结果
    words = []
    lines = []
    text = ''
    
    for line in result:
        if line:
            line_text = ' '.join([word[1][0] for word in line])
            text += line_text + '\n'
            lines.append({
                'text': line_text,
                'bbox': line[0][0] + line[0][2]  # 边界框坐标
            })
            for word in line:
                words.append({
                    'text': word[1][0],
                    'confidence': word[1][1],
                    'bbox': word[0]
                })
    
    return {
        'text': text.strip(),
        'words': words,
        'lines': lines
    }

if __name__ == '__main__':
    app.run(port=8000, debug=True)
```

然后在 `js/config.js` 中配置：

```javascript
const OCR_CONFIG = {
    useHuggingFace: false,
    useLocalAPI: true,
    localAPIEndpoint: 'http://localhost:8000/api/ocr'
};
```

### 修改样式

编辑 `css/style.css` 文件来自定义界面样式。

### 添加新功能

在 `js/app.js` 的 `DocumentParserApp` 类中添加新方法。

## 浏览器支持

- Chrome (推荐)
- Firefox
- Safari
- Edge

## 注意事项

- **使用 PaddleOCR-VL-1.5 模型**：应用已完全集成 PaddleOCR-VL-1.5，默认使用 Hugging Face Inference API
- **首次调用延迟**：使用 Hugging Face API 时，首次调用可能需要 20-30 秒等待模型加载
- **API Token**：虽然可选，但建议在 `config.js` 中配置 Hugging Face Token 以获得更好的性能
- **本地部署**：对于生产环境，建议部署本地 PaddleOCR 服务以获得更快的响应速度
- **文件大小**：建议上传的图片文件大小不超过 10MB
- **网络要求**：使用 Hugging Face API 需要稳定的网络连接
- **CORS**：如果使用自定义 API，确保服务器已配置 CORS 允许跨域请求

## 故障排除

如果遇到 "Failed to fetch" 或其他错误，请查看 [TROUBLESHOOTING.md](TROUBLESHOOTING.md) 获取详细的故障排除指南。

常见问题：
- **CORS 错误**：使用本地部署的 API 或配置 CORS 代理
- **网络错误**：检查网络连接和防火墙设置
- **超时错误**：增加 `config.js` 中的 `timeout` 值

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

