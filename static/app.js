// MiniMax Web Frontend

// ========== 标签切换 ==========

document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`${btn.dataset.mode}-panel`).classList.add('active');
    });
});

document.querySelectorAll('.sub-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const parent = btn.closest('.panel');
        parent.querySelectorAll('.sub-btn').forEach(b => b.classList.remove('active'));
        parent.querySelectorAll('.sub-panel').forEach(p => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.sub).classList.add('active');
    });
});

// ========== 工具函数 ==========

function showToast(msg, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.style.borderColor = type === 'success' ? 'var(--success)' : type === 'error' ? 'var(--error)' : 'var(--border-color)';
    toast.style.color = type === 'success' ? 'var(--success)' : type === 'error' ? 'var(--error)' : 'var(--text-primary)';
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3000);
}

function setLoading(btn, loading) {
    btn.disabled = loading;
    btn.textContent = loading ? '生成中...' : '生成' + (btn.textContent.includes('图片') ? '图片' : '视频');
}

async function apiPost(path, body) {
    const resp = await fetch(`/api${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
    const data = await resp.json();
    if (!resp.ok) {
        throw new Error(data.description || data.error || `HTTP ${resp.status}`);
    }
    return data;
}

// ========== 图片生成 ==========

async function generateTextImage() {
    const btn = document.querySelector('#text-to-image .generate-btn');
    const prompt = document.getElementById('img-text-prompt').value.trim();
    if (!prompt) return showToast('请输入提示词');

    setLoading(btn, true);
    try {
        const data = await apiPost('/image/text', {
            prompt,
            aspect_ratio: document.getElementById('img-text-ratio').value,
            model: document.getElementById('img-text-model').value,
        });
        const base64 = data.data.image_base64[0];
        showImageResult(base64);
        showToast('图片生成成功');
    } catch (e) {
        showToast('生成失败: ' + e.message);
    } finally {
        setLoading(btn, false);
    }
}

async function generateImageImage() {
    const btn = document.querySelector('#image-to-image .generate-btn');
    const prompt = document.getElementById('img-img-prompt').value.trim();
    const ref = document.getElementById('img-img-ref').value.trim();
    if (!prompt || !ref) return showToast('请输入提示词和参考图片URL');

    setLoading(btn, true);
    try {
        const data = await apiPost('/image/image', {
            prompt,
            subject_reference: ref,
            aspect_ratio: document.getElementById('img-img-ratio').value,
            model: document.getElementById('img-img-model').value,
        });
        const base64 = data.data.image_base64[0];
        showImageResult(base64);
        showToast('图片生成成功');
    } catch (e) {
        showToast('生成失败: ' + e.message);
    } finally {
        setLoading(btn, false);
    }
}

function showImageResult(base64) {
    const result = document.getElementById('image-result');
    const img = document.getElementById('generated-image');
    const download = document.getElementById('download-image');
    
    img.src = `data:image/jpeg;base64,${base64}`;
    download.href = img.src;
    download.download = `generated_${Date.now()}.jpg`;
    result.classList.remove('hidden');
}

// ========== 视频生成 ==========

async function generateTextVideo() {
    const btn = document.querySelector('#text-to-video .generate-btn');
    const prompt = document.getElementById('vid-text-prompt').value.trim();
    if (!prompt) return showToast('请输入提示词');

    setLoading(btn, true);
    try {
        const data = await apiPost('/video/text', {
            prompt,
            duration: parseInt(document.getElementById('vid-text-duration').value),
            resolution: document.getElementById('vid-text-resolution').value,
            model: document.getElementById('vid-text-model').value,
        });
        showToast('视频任务已创建，开始轮询...');
        pollVideoStatus(data.task_id);
    } catch (e) {
        showToast('创建任务失败: ' + e.message);
        setLoading(btn, false);
    }
}

async function generateImageVideo() {
    const btn = document.querySelector('#image-to-video .generate-btn');
    const prompt = document.getElementById('vid-img-prompt').value.trim();
    const firstFrame = document.getElementById('vid-img-first').value.trim();
    if (!prompt || !firstFrame) return showToast('请输入提示词和首帧图片URL');

    setLoading(btn, true);
    try {
        const data = await apiPost('/video/image', {
            prompt,
            first_frame_image: firstFrame,
            duration: parseInt(document.getElementById('vid-img-duration').value),
            resolution: document.getElementById('vid-img-resolution').value,
        });
        showToast('视频任务已创建，开始轮询...');
        pollVideoStatus(data.task_id);
    } catch (e) {
        showToast('创建任务失败: ' + e.message);
        setLoading(btn, false);
    }
}

async function generateStartEndVideo() {
    const btn = document.querySelector('#start-end-video .generate-btn');
    const prompt = document.getElementById('vid-se-prompt').value.trim();
    const first = document.getElementById('vid-se-first').value.trim();
    const last = document.getElementById('vid-se-last').value.trim();
    if (!prompt || !first || !last) return showToast('请填写所有字段');

    setLoading(btn, true);
    try {
        const data = await apiPost('/video/start-end', {
            prompt,
            first_frame_image: first,
            last_frame_image: last,
            duration: parseInt(document.getElementById('vid-se-duration').value),
            resolution: document.getElementById('vid-se-resolution').value,
        });
        showToast('视频任务已创建，开始轮询...');
        pollVideoStatus(data.task_id);
    } catch (e) {
        showToast('创建任务失败: ' + e.message);
        setLoading(btn, false);
    }
}

async function generateSubjectVideo() {
    const btn = document.querySelector('#subject-video .generate-btn');
    const prompt = document.getElementById('vid-sub-prompt').value.trim();
    const subject = document.getElementById('vid-sub-image').value.trim();
    if (!prompt || !subject) return showToast('请输入提示词和人物图片URL');

    setLoading(btn, true);
    try {
        const data = await apiPost('/video/subject', {
            prompt,
            subject_image: subject,
            duration: parseInt(document.getElementById('vid-sub-duration').value),
            resolution: document.getElementById('vid-sub-resolution').value,
            model: document.getElementById('vid-sub-model').value,
        });
        showToast('视频任务已创建，开始轮询...');
        pollVideoStatus(data.task_id);
    } catch (e) {
        showToast('创建任务失败: ' + e.message);
        setLoading(btn, false);
    }
}

// ========== 视频轮询 ==========

async function pollVideoStatus(taskId) {
    const statusArea = document.getElementById('video-status');
    const resultArea = document.getElementById('video-result');
    const progress = document.getElementById('progress-fill');
    const statusText = document.getElementById('status-text');
    
    statusArea.classList.remove('hidden');
    resultArea.classList.add('hidden');
    
    let attempts = 0;
    const maxAttempts = 60; // 5分钟（5秒 * 60）
    
    while (attempts < maxAttempts) {
        try {
            const data = await apiPost('/video/status', { task_id: taskId });
            const status = data.status;
            
            progress.style.width = `${Math.min((attempts / maxAttempts) * 100, 95)}%`;
            statusText.textContent = `状态: ${status} (${attempts * 5}秒)`;
            
            if (status === 'success') {
                progress.style.width = '100%';
                statusText.textContent = '生成完成！';
                
                // 获取下载地址
                const fileId = data.file_id;
                if (fileId) {
                    const dlData = await apiPost('/video/download', { file_id: fileId });
                    if (dlData.url) {
                        showVideoResult(dlData.url);
                    } else {
                        showToast('无法获取下载地址');
                    }
                }
                break;
            } else if (status === 'fail') {
                statusText.textContent = '生成失败: ' + (data.description || '未知错误');
                showToast('视频生成失败');
                break;
            }
            
            await new Promise(r => setTimeout(r, 5000));
            attempts++;
        } catch (e) {
            statusText.textContent = '查询状态出错: ' + e.message;
            await new Promise(r => setTimeout(r, 5000));
            attempts++;
        }
    }
    
    if (attempts >= maxAttempts) {
        statusText.textContent = '轮询超时，请手动刷新状态';
        showToast('轮询超时');
    }
    
    // 重置按钮状态
    document.querySelectorAll('#video-panel .generate-btn').forEach(b => setLoading(b, false));
}

function showVideoResult(url) {
    const result = document.getElementById('video-result');
    const video = document.getElementById('generated-video');
    const download = document.getElementById('download-video');
    
    video.src = url;
    download.href = url;
    download.download = `video_${Date.now()}.mp4`;
    result.classList.remove('hidden');
    showToast('视频已就绪！');
}

// ========== 音乐生成 ==========

async function generateMusic() {
    const btn = document.querySelector('#text-to-music .generate-btn');
    const prompt = document.getElementById('music-prompt').value.trim();
    if (!prompt) return showToast('请输入音乐风格描述');

    setLoading(btn, true);
    try {
        const body = {
            model: document.getElementById('music-model').value,
            prompt,
        };
        const lyrics = document.getElementById('music-lyrics').value.trim();
        if (lyrics) body.lyrics = lyrics;
        if (document.getElementById('music-instrumental').value === 'true') {
            body.is_instrumental = true;
        }
        if (document.getElementById('music-optimizer').value === 'true') {
            body.lyrics_optimizer = true;
        }

        const data = await apiPost('/music/generate', body);
        const url = data.data?.url || data.url;
        if (url) {
            showMusicResult(url);
            showToast('音乐生成成功');
        } else {
            showToast('生成中，请稍后刷新查看');
        }
    } catch (e) {
        showToast('生成失败: ' + e.message);
    } finally {
        setLoading(btn, false);
    }
}

async function generateLyrics() {
    const btn = document.querySelector('#lyrics .generate-btn');
    const prompt = document.getElementById('lyrics-prompt').value.trim();
    if (!prompt) return showToast('请输入主题');

    setLoading(btn, true);
    try {
        const data = await apiPost('/music/lyrics', {
            mode: document.getElementById('lyrics-mode').value,
            prompt,
        });
        const lyrics = data.data?.lyrics || data.lyrics || data.text || JSON.stringify(data, null, 2);
        document.getElementById('generated-lyrics').textContent = lyrics;
        document.getElementById('lyrics-result').classList.remove('hidden');
        showToast('歌词生成成功');
    } catch (e) {
        showToast('生成失败: ' + e.message);
    } finally {
        setLoading(btn, false);
    }
}

function useLyrics() {
    const lyrics = document.getElementById('generated-lyrics').textContent;
    document.getElementById('music-lyrics').value = lyrics;
    // 切换到文生音乐
    document.querySelector('[data-mode="music"]').click();
    document.querySelector('#music-panel [data-sub="text-to-music"]').click();
    showToast('歌词已填入文生音乐面板', 'success');
}

async function generateCoverOne() {
    const btn = document.querySelector('#cover-one .generate-btn');
    const audioUrl = document.getElementById('cover-one-audio').value.trim();
    const prompt = document.getElementById('cover-one-prompt').value.trim();
    if (!audioUrl || !prompt) return showToast('请填写参考音频和风格');

    setLoading(btn, true);
    try {
        const data = await apiPost('/music/generate', {
            model: 'music-cover',
            prompt,
            audio_url: audioUrl,
        });
        const url = data.data?.url || data.url;
        if (url) {
            showMusicResult(url);
            showToast('翻唱生成成功');
        }
    } catch (e) {
        showToast('生成失败: ' + e.message);
    } finally {
        setLoading(btn, false);
    }
}

async function preprocessCover() {
    const btn = document.querySelector('#cover-two .step-box .generate-btn');
    const audioUrl = document.getElementById('cover-two-audio').value.trim();
    if (!audioUrl) return showToast('请输入参考音频URL');

    setLoading(btn, true);
    try {
        const data = await apiPost('/music/cover-preprocess', {
            model: 'music-cover',
            audio_url: audioUrl,
        });
        document.getElementById('extracted-lyrics').value = data.formatted_lyrics || '';
        document.getElementById('cover-feature-id').value = data.cover_feature_id || '';
        document.getElementById('preprocess-result').classList.remove('hidden');
        showToast('特征提取成功');
    } catch (e) {
        showToast('预处理失败: ' + e.message);
    } finally {
        setLoading(btn, false);
    }
}

async function generateCoverTwo() {
    const btn = document.querySelector('#cover-two .step-box:last-child .generate-btn');
    const featureId = document.getElementById('cover-feature-id').value;
    const prompt = document.getElementById('cover-two-prompt').value.trim();
    const lyrics = document.getElementById('extracted-lyrics').value.trim();

    if (!featureId) return showToast('请先完成步骤1的预处理');
    if (!prompt) return showToast('请输入目标风格');
    if (!lyrics) return showToast('歌词不能为空');

    setLoading(btn, true);
    try {
        const data = await apiPost('/music/generate', {
            model: 'music-cover',
            prompt,
            cover_feature_id: featureId,
            lyrics,
        });
        const url = data.data?.url || data.url;
        if (url) {
            showMusicResult(url);
            showToast('翻唱生成成功');
        }
    } catch (e) {
        showToast('生成失败: ' + e.message);
    } finally {
        setLoading(btn, false);
    }
}

function showMusicResult(url) {
    const result = document.getElementById('music-result');
    const audio = document.getElementById('generated-audio');
    const download = document.getElementById('download-music');
    
    audio.src = url;
    download.href = url;
    download.download = `music_${Date.now()}.mp3`;
    result.classList.remove('hidden');
}

// ========== 文本生成 ==========

async function generateText() {
    const btn = document.querySelector('#text-panel .generate-btn');
    const prompt = document.getElementById('text-prompt').value.trim();
    if (!prompt) return showToast('请输入用户输入');

    setLoading(btn, true);
    try {
        const messages = [];
        const system = document.getElementById('text-system').value.trim();
        if (system) {
            messages.push({ role: 'system', content: system, name: 'System' });
        }
        messages.push({ role: 'user', content: prompt, name: 'User' });

        const data = await apiPost('/text/chat', {
            model: document.getElementById('text-model').value,
            messages,
            max_tokens: parseInt(document.getElementById('text-max-tokens').value),
            temperature: parseFloat(document.getElementById('text-temp').value),
        });

        const choice = data.choices?.[0];
        if (choice) {
            const content = choice.message?.content || '';
            const reasoning = choice.message?.reasoning_content || '';
            
            document.getElementById('text-output').textContent = content;
            document.getElementById('text-result').classList.remove('hidden');
            
            if (reasoning) {
                document.getElementById('text-reasoning-content').textContent = reasoning;
                document.getElementById('text-reasoning').classList.remove('hidden');
            } else {
                document.getElementById('text-reasoning').classList.add('hidden');
            }
            
            showToast('生成完成');
        }
    } catch (e) {
        showToast('生成失败: ' + e.message);
    } finally {
        setLoading(btn, false);
    }
}

// ========== 语音合成 ==========

async function generateTTS() {
    const btn = document.querySelector('#tts-panel .generate-btn');
    const text = document.getElementById('tts-text').value.trim();
    if (!text) return showToast('请输入要合成的文本');

    setLoading(btn, true);
    try {
        const data = await apiPost('/tts', {
            text,
            voice_id: document.getElementById('tts-voice').value,
            emotion: document.getElementById('tts-emotion').value,
            speed: parseFloat(document.getElementById('tts-speed').value),
            pitch: parseInt(document.getElementById('tts-pitch').value),
            vol: parseFloat(document.getElementById('tts-vol').value),
            format: document.getElementById('tts-format').value,
        });

        const base64Audio = data.data?.audio_base64;
        const format = data.data?.audio_format || 'mp3';
        if (base64Audio) {
            const mimeType = format === 'wav' ? 'audio/wav' : format === 'pcm' ? 'audio/pcm' : 'audio/mp3';
            const url = `data:${mimeType};base64,${base64Audio}`;
            
            const result = document.getElementById('tts-result');
            const audio = document.getElementById('tts-audio');
            const download = document.getElementById('download-tts');
            
            audio.src = url;
            download.href = url;
            download.download = `tts_${Date.now()}.${format}`;
            result.classList.remove('hidden');
            showToast('语音合成成功', 'success');
        } else {
            showToast('合成失败，未返回音频数据', 'error');
        }
    } catch (e) {
        showToast('合成失败: ' + e.message);
    } finally {
        setLoading(btn, false);
    }
}
