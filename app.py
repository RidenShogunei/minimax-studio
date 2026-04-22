"""
MiniMax Web - Flask backend
代理 MiniMax API，避免前端暴露 API Key
"""

import os
import base64
import requests
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS

app = Flask(__name__, static_folder="static")
CORS(app)

API_KEY = os.environ.get("MINIMAX_API_KEY", "")
IMAGE_API = "https://api.minimaxi.com/v1/image_generation"
VIDEO_API = "https://api.minimaxi.com/v1/video_generation"
VIDEO_QUERY_API = "https://api.minimaxi.com/v1/video_generation/query"
MUSIC_API = "https://api.minimaxi.com/v1/music_generation"
LYRICS_API = "https://api.minimaxi.com/v1/lyrics_generation"
COVER_PRE_API = "https://api.minimaxi.com/v1/music_cover_preprocess"
TEXT_API = "https://api.minimaxi.com/v1/text/chatcompletion_v2"
TTS_API = "https://api.minimaxi.com/v1/t2a_v2"


def minimax_headers():
    return {
        "Authorization": f"Bearer {API_KEY}",
        "Content-Type": "application/json",
    }


@app.route("/")
def index():
    return send_from_directory("static", "index.html")


# ==================== 图片生成 ====================

@app.route("/api/image/text", methods=["POST"])
def image_text():
    """文生图"""
    data = request.json
    payload = {
        "model": data.get("model", "image-01"),
        "prompt": data["prompt"],
        "aspect_ratio": data.get("aspect_ratio", "1:1"),
        "response_format": "base64",
    }
    resp = requests.post(IMAGE_API, headers=minimax_headers(), json=payload)
    return jsonify(resp.json()), resp.status_code


@app.route("/api/image/image", methods=["POST"])
def image_image():
    """图生图（主体参考）"""
    data = request.json
    payload = {
        "model": data.get("model", "image-01"),
        "prompt": data["prompt"],
        "aspect_ratio": data.get("aspect_ratio", "1:1"),
        "response_format": "base64",
        "subject_reference": [
            {
                "type": "character",
                "image_file": data["subject_reference"],
            }
        ],
    }
    resp = requests.post(IMAGE_API, headers=minimax_headers(), json=payload)
    return jsonify(resp.json()), resp.status_code


# ==================== 视频生成 ====================

@app.route("/api/video/text", methods=["POST"])
def video_text():
    """文生视频"""
    data = request.json
    payload = {
        "prompt": data["prompt"],
        "model": data.get("model", "MiniMax-Hailuo-2.3"),
        "duration": data.get("duration", 6),
        "resolution": data.get("resolution", "1080P"),
    }
    resp = requests.post(VIDEO_API, headers=minimax_headers(), json=payload)
    return jsonify(resp.json()), resp.status_code


@app.route("/api/video/image", methods=["POST"])
def video_image():
    """图生视频"""
    data = request.json
    payload = {
        "prompt": data["prompt"],
        "first_frame_image": data["first_frame_image"],
        "model": data.get("model", "MiniMax-Hailuo-2.3"),
        "duration": data.get("duration", 6),
        "resolution": data.get("resolution", "1080P"),
    }
    resp = requests.post(VIDEO_API, headers=minimax_headers(), json=payload)
    return jsonify(resp.json()), resp.status_code


@app.route("/api/video/start-end", methods=["POST"])
def video_start_end():
    """首尾帧视频"""
    data = request.json
    payload = {
        "prompt": data["prompt"],
        "first_frame_image": data["first_frame_image"],
        "last_frame_image": data["last_frame_image"],
        "model": data.get("model", "MiniMax-Hailuo-02"),
        "duration": data.get("duration", 6),
        "resolution": data.get("resolution", "1080P"),
    }
    resp = requests.post(VIDEO_API, headers=minimax_headers(), json=payload)
    return jsonify(resp.json()), resp.status_code


@app.route("/api/video/subject", methods=["POST"])
def video_subject():
    """主体参考视频"""
    data = request.json
    payload = {
        "prompt": data["prompt"],
        "subject_reference": [
            {
                "type": "character",
                "image": [data["subject_image"]],
            }
        ],
        "model": data.get("model", "S2V-01"),
        "duration": data.get("duration", 6),
        "resolution": data.get("resolution", "1080P"),
    }
    resp = requests.post(VIDEO_API, headers=minimax_headers(), json=payload)
    return jsonify(resp.json()), resp.status_code


@app.route("/api/video/status", methods=["POST"])
def video_status():
    """查询视频任务状态"""
    data = request.json
    payload = {"task_id": data["task_id"]}
    resp = requests.post(VIDEO_QUERY_API, headers=minimax_headers(), json=payload)
    return jsonify(resp.json()), resp.status_code


@app.route("/api/video/download", methods=["POST"])
def video_download():
    """获取视频下载地址"""
    data = request.json
    file_id = data.get("file_id")
    if not file_id:
        return jsonify({"error": "Missing file_id"}), 400
    url = f"https://api.minimaxi.com/v1/files/{file_id}"
    resp = requests.get(url, headers=minimax_headers())
    return jsonify(resp.json()), resp.status_code


# ==================== 音乐生成 ====================

@app.route("/api/music/generate", methods=["POST"])
def music_generate():
    """音乐生成（含歌词/纯器乐/翻唱）"""
    data = request.json
    payload = {
        "model": data.get("model", "music-2.6"),
        "prompt": data["prompt"],
        "audio_setting": data.get("audio_setting", {
            "sample_rate": 44100,
            "bitrate": 256000,
            "format": "mp3"
        }),
        "output_format": "url",
    }
    if data.get("lyrics"):
        payload["lyrics"] = data["lyrics"]
    if data.get("is_instrumental"):
        payload["is_instrumental"] = True
    if data.get("lyrics_optimizer"):
        payload["lyrics_optimizer"] = True
    if data.get("audio_url"):
        payload["audio_url"] = data["audio_url"]
    if data.get("cover_feature_id"):
        payload["cover_feature_id"] = data["cover_feature_id"]

    resp = requests.post(MUSIC_API, headers=minimax_headers(), json=payload)
    return jsonify(resp.json()), resp.status_code


@app.route("/api/music/lyrics", methods=["POST"])
def music_lyrics():
    """歌词生成"""
    data = request.json
    payload = {
        "mode": data.get("mode", "write_full_song"),
        "prompt": data["prompt"],
    }
    resp = requests.post(LYRICS_API, headers=minimax_headers(), json=payload)
    return jsonify(resp.json()), resp.status_code


@app.route("/api/music/cover-preprocess", methods=["POST"])
def music_cover_preprocess():
    """翻唱前处理（提取歌词和特征）"""
    data = request.json
    payload = {
        "model": data.get("model", "music-cover"),
        "audio_url": data["audio_url"],
    }
    resp = requests.post(COVER_PRE_API, headers=minimax_headers(), json=payload)
    return jsonify(resp.json()), resp.status_code


# ==================== 文本生成 ====================

@app.route("/api/text/chat", methods=["POST"])
def text_chat():
    """文本对话/生成"""
    data = request.json
    payload = {
        "model": data.get("model", "MiniMax-M2.7"),
        "messages": data["messages"],
    }
    if "stream" in data:
        payload["stream"] = data["stream"]
    if "max_tokens" in data:
        payload["max_tokens"] = data["max_tokens"]
    if "temperature" in data:
        payload["temperature"] = data["temperature"]

    resp = requests.post(TEXT_API, headers=minimax_headers(), json=payload)
    return jsonify(resp.json()), resp.status_code


# ==================== 语音合成 ====================

@app.route("/api/tts", methods=["POST"])
def tts():
    """语音合成（TTS）"""
    data = request.json
    payload = {
        "model": data.get("model", "speech-2.8-hd"),
        "text": data["text"],
        "stream": False,
        "voice_setting": {
            "voice_id": data.get("voice_id", "male-qn-qingse"),
            "speed": data.get("speed", 1),
            "vol": data.get("vol", 1),
            "pitch": data.get("pitch", 0),
            "emotion": data.get("emotion", "happy"),
        },
        "audio_setting": {
            "sample_rate": data.get("sample_rate", 32000),
            "bitrate": data.get("bitrate", 128000),
            "format": data.get("format", "mp3"),
            "channel": 1,
        },
    }

    resp = requests.post(TTS_API, headers=minimax_headers(), json=payload)
    result = resp.json()

    # 将 hex 编码的音频转为 base64，方便前端直接播放
    if "data" in result and "audio" in result["data"]:
        hex_audio = result["data"]["audio"]
        result["data"]["audio_base64"] = base64.b64encode(
            bytes.fromhex(hex_audio)
        ).decode("utf-8")

    return jsonify(result), resp.status_code


if __name__ == "__main__":
    if not API_KEY:
        print("警告: 未设置 MINIMAX_API_KEY 环境变量")
    app.run(host="0.0.0.0", port=5000, debug=True)
