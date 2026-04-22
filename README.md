# ✨ MiniMax Studio

> 全模态 AI 创作平台 — 基于 MiniMax API 的一站式 Web 控制台

MiniMax Studio 是一个聚合了 MiniMax 开放平台全部核心能力的可视化工具，覆盖 **文本生成**、**语音合成**、**图片生成**、**视频生成**、**音乐生成** 五大模态。无需编写代码，通过简洁的 Web 界面即可调用 MiniMax 的全部模型能力。

---

## 🚀 功能一览

| 模态 | 功能 | 对应 MiniMax 额度 |
|------|------|-------------------|
| 💬 **文本** | LLM 多轮对话（M2.7 / M2.5 / M2.1 / M2） | 文本生成 5h |
| 🔊 **语音** | TTS 语音合成，支持多音色、情感、语速调节 | Text to Speech HD |
| 🖼️ **图片** | 文生图、图生图（主体参考，保持人物一致性） | image-01 |
| 🎬 **视频** | 文生视频、图生视频、首尾帧视频、主体参考视频 | Hailuo-2.3 系列 |
| 🎵 **音乐** | 文生音乐、歌词生成、一步翻唱、两步翻唱 | music-2.5 / 2.6 / cover |

---

## 📸 界面预览

深色主题设计，流畅的交互动效：

- **顶部导航**：五大模态一键切换，渐变高亮标签
- **文本面板**：模型选择、参数调节、推理过程可视化
- **语音面板**：8 种音色 × 5 种情感，实时试听
- **图片面板**：即时预览，一键下载
- **视频面板**：异步任务进度轮询，生成完成自动播放
- **音乐面板**：歌词生成 → 音乐创作工作流

---

## 🛠️ 快速开始

### 前置要求

- Python 3.8+
- MiniMax API Key（[获取方式](https://platform.minimaxi.com/mini-user-center/basic-information)）

### 安装与启动

```bash
# 克隆仓库
git clone https://github.com/YOUR_USERNAME/minimax-studio.git
cd minimax-studio

# 创建虚拟环境（可选）
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 设置环境变量
export MINIMAX_API_KEY="your-api-key-here"

# 启动服务
python app.py
```

浏览器打开 http://localhost:5000

---

## 📁 项目结构

```
minimax-studio/
├── app.py                 # Flask 后端（API 代理 + 路由）
├── requirements.txt      # 依赖
├── README.md              # 本文件
└── static/
    ├── index.html         # 前端主页面
    ├── style.css          # 深色主题样式
    └── app.js             # 前端交互逻辑
```

---

## 🔧 技术栈

| 层级 | 技术 |
|------|------|
| 后端 | Flask + Python 3 |
| 前端 | 原生 HTML5 + CSS3 + JavaScript |
| 样式 | CSS 变量 + 渐变 + 动画 |
| API | MiniMax Open Platform |

---

## 🔐 安全设计

- **API Key 后端保管**：前端不直接接触 MiniMax API Key
- **代理转发**：所有请求通过 Flask 后端代理到 MiniMax
- **环境变量注入**：Key 通过 `MINIMAX_API_KEY` 环境变量传入

---

## 📋 详细功能说明

### 💬 文本生成
- 支持模型：MiniMax-M2.7 / M2.7-highspeed / M2.5 / M2.5-highspeed / M2.1 / M2
- 可调参数：temperature（0-1）、max_tokens（1-8192）
- 支持 system prompt 设定角色
- 显示推理过程（reasoning_content）

### 🔊 语音合成
- 模型：speech-2.8-hd
- 8 种系统音色：青涩、精英、霸道、大学生、少女、御姐、成熟、甜美
- 5 种情感：开心、悲伤、愤怒、平静、兴奋
- 可调参数：语速（0.5-2）、音调（-10~10）、音量（0-10）
- 输出格式：MP3 / WAV / PCM

### 🖼️ 图片生成
- 模型：image-01
- 文生图：文本描述直接生成
- 图生图：提供参考图，保持主体特征一致性
- 宽高比：1:1 / 16:9 / 9:16 / 3:4 / 4:3

### 🎬 视频生成
- 模型：MiniMax-Hailuo-2.3 / Hailuo-02 / S2V-01
- 文生视频：文本描述生成
- 图生视频：首帧图片 + 文本生成
- 首尾帧视频：首帧 + 尾帧生成过渡视频
- 主体参考视频：人物照片保持特征一致性
- 异步轮询：自动查询任务状态，实时进度条

### 🎵 音乐生成
- 模型：music-2.6 / music-2.5 / music-cover
- 文生音乐：风格描述 + 可选歌词 → 完整歌曲
- 纯器乐模式：is_instrumental
- 歌词自动生成：lyrics_optimizer
- 歌词生成：按主题自动写词（含 Verse/Chorus/Bridge 结构）
- 一步翻唱：参考音频 + 风格描述
- 两步翻唱：预处理提取歌词 → 修改 → 生成翻唱

---

## 🌐 API 端点

所有 API 以 `/api` 为前缀：

| 端点 | 方法 | 说明 |
|------|------|------|
| `/api/text/chat` | POST | 文本对话 |
| `/api/tts` | POST | 语音合成 |
| `/api/image/text` | POST | 文生图 |
| `/api/image/image` | POST | 图生图 |
| `/api/video/text` | POST | 文生视频 |
| `/api/video/image` | POST | 图生视频 |
| `/api/video/start-end` | POST | 首尾帧视频 |
| `/api/video/subject` | POST | 主体参考视频 |
| `/api/video/status` | POST | 查询视频任务 |
| `/api/video/download` | POST | 获取视频下载地址 |
| `/api/music/generate` | POST | 音乐生成 |
| `/api/music/lyrics` | POST | 歌词生成 |
| `/api/music/cover-preprocess` | POST | 翻唱预处理 |

---

## ⚙️ 环境变量

| 变量名 | 必填 | 说明 |
|--------|------|------|
| `MINIMAX_API_KEY` | 是 | MiniMax 开放平台 API Key |

---

## 🤝 贡献

欢迎提交 Issue 和 PR！

---

## 📄 License

MIT License © 2026

---

> 本项目基于 [MiniMax 开放平台](https://platform.minimaxi.com) 构建
