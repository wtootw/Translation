// 监听来自网页的翻译和朗读请求
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "translateAndRead") {
    const selectedText = request.text;

    // 1. 调用 Chrome 内置的 TTS API 朗读
    chrome.tts.speak(selectedText, { rate: 1.0 });

    // 2. 调用免费的 Google 翻译接口
    const targetLang = 'zh-CN';
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(selectedText)}`;

    fetch(url)
      .then(response => response.json())
      .then(result => {
        // 解析返回结果并回传给网页
        const translatedText = result[0].map(item => item[0]).join("");
        sendResponse({ success: true, translation: translatedText });
      })
      .catch(error => {
        console.error("翻译出错:", error);
        sendResponse({ success: false, error: "翻译请求失败，请检查网络" });
      });

    // 返回 true 表示我们会异步（延迟）发送响应 sendResponse
    return true; 
  }
});