let floatingBtn = null;
let selectedText = "";

// 初始化并创建悬浮按钮（刚开始处于隐藏状态）
function createFloatingButton() {
  if (!floatingBtn) {
    floatingBtn = document.createElement('div');
    floatingBtn.id = 'my-translate-floating-btn';
    floatingBtn.innerText = '译 / 读';
    document.body.appendChild(floatingBtn);

    // 监听悬浮按钮的【鼠标按下】事件
    floatingBtn.addEventListener('mousedown', (e) => {
      e.preventDefault();  // 阻止默认事件，防止点击按钮时选中的文字消失
      e.stopPropagation();

      if (selectedText) {
        // 通知后台脚本进行翻译和朗读
        chrome.runtime.sendMessage(
          { action: "translateAndRead", text: selectedText },
          (response) => {
            if (response && response.success) {
              showPopup(selectedText, response.translation);
            } else {
              showPopup(selectedText, "翻译失败，请检查网络（可能无法连接Google服务）。");
            }
          }
        );
      }
      floatingBtn.style.display = 'none'; // 点击后隐藏按钮
    });
  }
}

// 1. 监听【鼠标抬起】，检查是否选中了文字
document.addEventListener('mouseup', (e) => {
  // 如果点击的位置是悬浮按钮或弹窗内部，则不做处理
  if (e.target && e.target.closest && (e.target.closest('#my-translate-floating-btn') || e.target.closest('#my-translate-extension-popup'))) {
    return;
  }

  // 延迟10毫秒获取，防止双击选词时获取有误
  setTimeout(() => {
    const selection = window.getSelection();
    selectedText = selection.toString().trim();

    if (selectedText.length > 0) {
      createFloatingButton();
      
      // 计算选中的文字在屏幕上的位置
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      
      // 将按钮定位在选中文本的正上方（距离 35px 左右）
      const top = rect.top + window.scrollY - 35;
      const left = rect.left + window.scrollX + (rect.width / 2) - 30; // 稍微居中一点
      
      floatingBtn.style.top = `${top > 0 ? top : 0}px`;
      floatingBtn.style.left = `${left > 0 ? left : 0}px`;
      floatingBtn.style.display = 'block';
    } else {
      if (floatingBtn) floatingBtn.style.display = 'none';
    }
  }, 10);
});

// 2. 监听【鼠标按下】，如果点在空白处，隐藏悬浮按钮
document.addEventListener('mousedown', (e) => {
  if (e.target && e.target.closest && !e.target.closest('#my-translate-floating-btn') && !e.target.closest('#my-translate-extension-popup')) {
    if (floatingBtn) {
      floatingBtn.style.display = 'none';
    }
  }
});

// 3. 显示右下角翻译结果弹窗
function showPopup(original, translation) {
  const existingPopup = document.getElementById('my-translate-extension-popup');
  if (existingPopup) existingPopup.remove();

  const popup = document.createElement('div');
  popup.id = 'my-translate-extension-popup';

  popup.innerHTML = `
    <div class="close-btn" id="translate-close-btn">&times;</div>
    <div class="translate-text"><strong>原文：</strong><br>${original}</div>
    <div class="translate-text" style="color:#1a73e8;"><strong>翻译：</strong><br>${translation}</div>
  `;

  document.body.appendChild(popup);

  document.getElementById('translate-close-btn').addEventListener('click', () => {
    popup.remove();
  });

  // 8秒后自动关闭
  setTimeout(() => {
    if (document.getElementById('my-translate-extension-popup')) {
      popup.remove();
    }
  }, 8000);
}