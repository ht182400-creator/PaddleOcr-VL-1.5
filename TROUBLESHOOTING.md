# 故障排除指南

## "Failed to fetch" 错误

如果遇到 "Failed to fetch" 错误，通常是由以下原因引起的：

### 1. CORS 跨域问题

**问题**：浏览器阻止了跨域请求

**解决方案**：

#### 方案 A：使用本地部署的 API（推荐）

1. 部署 PaddleOCR 后端服务（参考 README.md）
2. 在 `js/config.js` 中配置：

```javascript
const OCR_CONFIG = {
    useHuggingFace: false,
    useLocalAPI: true,
    localAPIEndpoint: 'http://localhost:8000/api/ocr'
};
```

#### 方案 B：使用 CORS 代理

1. 在 `js/config.js` 中启用 CORS 代理：

```javascript
const OCR_CONFIG = {
    useCORSProxy: true,
    corsProxy: 'https://cors-anywhere.herokuapp.com/' // 或使用其他代理
};
```

**注意**：公共 CORS 代理可能不稳定，建议使用自己的代理服务器。

#### 方案 C：使用浏览器扩展

安装 CORS 浏览器扩展（仅用于开发测试）：
- Chrome: "CORS Unblock" 或 "Allow CORS"
- Firefox: "CORS Everywhere"

### 2. 网络连接问题

**检查**：
- 网络连接是否正常
- 防火墙是否阻止了请求
- 代理设置是否正确

### 3. API 服务不可用

**Hugging Face API**：
- 首次调用可能需要等待模型加载（20-30秒）
- 如果持续失败，可能是服务暂时不可用
- 建议配置 Hugging Face Token 以获得更好的服务

### 4. 本地 API 连接失败

**检查**：
- API 服务器是否正在运行
- 端口号是否正确
- 服务器是否配置了 CORS 头

在服务器端添加 CORS 支持：

```python
# Flask 示例
from flask_cors import CORS
app = Flask(__name__)
CORS(app)

# FastAPI 示例
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## 其他常见问题

### 模型加载时间过长

Hugging Face API 首次调用需要加载模型，可能需要 20-30 秒。这是正常的。

### 超时错误

如果处理时间超过 2 分钟，会触发超时。可以在 `config.js` 中增加 `timeout` 值。

### 图片格式不支持

确保上传的图片格式为：JPG、PNG、WebP 等常见格式。

## 获取帮助

如果问题仍然存在，请：
1. 检查浏览器控制台的详细错误信息
2. 确认 API 配置正确
3. 尝试使用本地部署的 API
4. 查看 PaddleOCR 官方文档
