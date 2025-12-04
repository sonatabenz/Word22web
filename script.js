document.addEventListener('DOMContentLoaded', function() {
    const editor = document.getElementById('editor');
    const preview = document.getElementById('preview');
    const previewBtn = document.getElementById('previewBtn');
    const saveBtn = document.getElementById('saveBtn');
    const clearBtn = document.getElementById('clearBtn');
    
    // 预览功能
    function updatePreview() {
        const content = editor.innerHTML;
        preview.innerHTML = content;
    }
    
    // 保存为HTML文件
    function saveAsHtml() {
        const content = editor.innerHTML;
        
        // 创建完整的HTML文档结构
        const htmlContent = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Word文档网页版</title>
    <style>
        body {
            font-family: 'Microsoft YaHei', Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 1000px;
            margin: 0 auto;
            padding: 20px;
            background-color: #fff;
        }
        h1, h2, h3, h4, h5, h6 {
            margin-top: 1em;
            margin-bottom: 0.5em;
            font-weight: bold;
        }
        p {
            margin-bottom: 1em;
        }
        ul, ol {
            margin-left: 2em;
            margin-bottom: 1em;
        }
        table {
            border-collapse: collapse;
            width: 100%;
            margin-bottom: 1em;
        }
        table, th, td {
            border: 1px solid #ddd;
        }
        th, td {
            padding: 8px;
            text-align: left;
        }
        th {
            background-color: #f2f2f2;
        }
        img {
            max-width: 100%;
            height: auto;
        }
    </style>
</head>
<body>
    ${content}
</body>
</html>`;
        
        // 创建Blob对象
        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
        
        // 创建下载链接
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `Word文档_${new Date().toLocaleDateString().replace(/\//g, '-')}.html`;
        
        // 触发下载
        document.body.appendChild(a);
        a.click();
        
        // 清理
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(a.href);
        }, 100);
    }
    
    // 清空内容
    function clearContent() {
        if (confirm('确定要清空所有内容吗？')) {
            editor.innerHTML = '';
            preview.innerHTML = '';
        }
    }
    
    // 处理粘贴事件，保留格式
    editor.addEventListener('paste', function(e) {
        e.preventDefault();
        
        // 获取粘贴的内容
        const text = (e.clipboardData || window.clipboardData).getData('text/html');
        
        // 如果有HTML格式的数据，使用它；否则使用纯文本
        if (text) {
            document.execCommand('insertHTML', false, text);
        } else {
            const plainText = (e.clipboardData || window.clipboardData).getData('text/plain');
            document.execCommand('insertText', false, plainText);
        }
    });
    
    // 添加一些快捷键支持
    editor.addEventListener('keydown', function(e) {
        // Ctrl+B 粗体
        if (e.ctrlKey && e.key === 'b') {
            e.preventDefault();
            document.execCommand('bold', false, null);
        }
        
        // Ctrl+I 斜体
        if (e.ctrlKey && e.key === 'i') {
            e.preventDefault();
            document.execCommand('italic', false, null);
        }
        
        // Ctrl+U 下划线
        if (e.ctrlKey && e.key === 'u') {
            e.preventDefault();
            document.execCommand('underline', false, null);
        }
    });
    
    // 添加拖拽支持
    editor.addEventListener('dragover', function(e) {
        e.preventDefault();
    });
    
    editor.addEventListener('drop', function(e) {
        e.preventDefault();
        
        // 处理拖放的文件
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            const file = files[0];
            
            // 检查是否为图片文件
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    const img = document.createElement('img');
                    img.src = event.target.result;
                    img.style.maxWidth = '100%';
                    img.style.height = 'auto';
                    
                    // 插入图片到编辑器
                    const range = document.getSelection().getRangeAt(0);
                    range.deleteContents();
                    range.insertNode(img);
                    range.collapse(false);
                };
                reader.readAsDataURL(file);
            }
        }
    });
    
    // 自动保存到localStorage，防止意外关闭丢失内容
    editor.addEventListener('input', function() {
        localStorage.setItem('wordToWebContent', editor.innerHTML);
    });
    
    // 从localStorage恢复内容
    function loadFromLocalStorage() {
        const savedContent = localStorage.getItem('wordToWebContent');
        if (savedContent) {
            editor.innerHTML = savedContent;
            updatePreview();
        }
    }
    
    // 按钮事件监听
    previewBtn.addEventListener('click', updatePreview);
    saveBtn.addEventListener('click', saveAsHtml);
    clearBtn.addEventListener('click', clearContent);
    
    // 初始加载
    loadFromLocalStorage();
    
    // 自动更新预览
    editor.addEventListener('input', updatePreview);
    
    // 初始化时同步一次预览
    updatePreview();
});