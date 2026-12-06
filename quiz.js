// ==========================================
// ✏️ 編輯者設定區：只要改這裡就能更新整個活動！
// ==========================================
const quizConfig = {
    theme: "傳遞意志的神廟",
    question: "第三道關卡：從每日提供的線索中找出指定的通關密語(英文、全大寫)",
    
    // 正確答案（支援設定多個可接受的答案，例如全形/半形或同義詞）
    correctAnswers: ["LOVE"],

    // 成功頁面的獎盃/獎勵圖示設定：
    // type 可以填 "image" (自訂圖片) 或 "emoji" (預設符號)
    successIcon: {
        type: "image",                   // 改成 "emoji" 就會顯示下方的符號
        content: "images/LOVE.jpg"   // 請將自訂像素圖放入 images 資料夾
    },

    // 7 個解題線索設定：
    // type 可以填 "text" (純文字)、"image" (圖片)、或 "empty" (尚未公開的空白線索)
    clues: [
        { type: "text", content: "612 , 250 , 311" },
        { type: "empty", content: "賓州，台灣，日本" }, // 請將圖片放入 images 資料夾
        { type: "empty", content: "印第安納波利斯" },
        { type: "empty", content: "塞爾維亞，德國科隆，奧地利薩爾斯堡" },
        { type: "empty", content: "費城，台北，東京" },
        { type: "empty", content: "JFK Plaza，台北101，i-LAND Tower" },
        { type: "empty", content: "四個字" }
    ]
};

// ==========================================
// 🎵 純程式碼 8-bit 掌機音效引擎 (Web Audio API)
// ==========================================
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function play8BitSound(type) {
    if (!audioCtx) {
        audioCtx = new AudioCtx();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }

    const now = audioCtx.currentTime;

    function playTone(freq, startTime, duration, vol = 0.08) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'square'; // 經典 8-bit 方波音色
        osc.frequency.setValueAtTime(freq, startTime);
        
        gain.gain.setValueAtTime(vol, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(startTime);
        osc.stop(startTime + duration);
    }

    if (type === 'click') {
        // 點擊線索：清脆確認音
        playTone(987.77, now, 0.06, 0.06);
        playTone(1318.51, now + 0.06, 0.12, 0.06);
    } 
    else if (type === 'locked') {
        // 點擊未解鎖格子：低沉悶響
        playTone(150, now, 0.08, 0.06);
    }
    else if (type === 'error') {
        // 答錯震動：低頻警告音
        playTone(190, now, 0.12, 0.1);
        playTone(140, now + 0.12, 0.2, 0.1);
    } 
    else if (type === 'success') {
        // 答對過關：RPG 升級上升琶音
        playTone(523.25, now, 0.09, 0.09);
        playTone(659.25, now + 0.09, 0.09, 0.09);
        playTone(783.99, now + 0.18, 0.09, 0.09);
        playTone(1046.50, now + 0.27, 0.35, 0.1);
    }
}

// ==========================================
// ⚙️ 系統運作核心（以下程式碼不需要修改）
// ==========================================

// 初始化題目頁內容
function initQuiz() {
    document.getElementById("quizTheme").innerText = quizConfig.theme;
    document.getElementById("quizQuestion").innerText = quizConfig.question;

    const cluesGrid = document.getElementById("cluesGrid");
    cluesGrid.innerHTML = "";

    // 渲染 7 個線索格子（區分已解鎖與未解鎖狀態）
    quizConfig.clues.forEach((clue, index) => {
        const card = document.createElement("div");
        const isUnlocked = clue.type !== "empty";
        card.className = isUnlocked ? "clue-card unlocked" : "clue-card locked";

        if (clue.type === "image") {
            const img = document.createElement("img");
            img.src = clue.content;
            img.alt = `線索 ${index + 1}`;
            card.appendChild(img);
            card.onclick = () => {
                play8BitSound('click');
                openModal(`🔍 線索 #${index + 1}`, `<img src="${clue.content}">`);
            };
        } 
        else if (clue.type === "text") {
            const span = document.createElement("span");
            span.className = "clue-text-preview";
            span.innerText = clue.content;
            card.appendChild(span);
            card.onclick = () => {
                play8BitSound('click');
                openModal(`📜 線索 #${index + 1}`, `<p>${clue.content}</p>`);
            };
        } 
        else {
            const span = document.createElement("span");
            span.className = "clue-empty";
            span.innerHTML = `<span class="lock-icon">🔒</span><br>線索 ${index + 1}`;
            card.appendChild(span);
            card.onclick = () => {
                play8BitSound('locked');
                card.classList.add("shake-error");
                setTimeout(() => card.classList.remove("shake-error"), 300);
            };
        }

        cluesGrid.appendChild(card);
    });

    // 支援鍵盤按下 Enter 鍵直接送出答案
    document.getElementById("answerInput").addEventListener("keypress", function(e) {
        if (e.key === "Enter") {
            checkAnswer();
        }
    });
}

// 檢查答案邏輯
function checkAnswer() {
    const inputEl = document.getElementById("answerInput");
    const errorEl = document.getElementById("errorMsg");
    const userAnswer = inputEl.value.trim();

    if (userAnswer === "") return;

    const isCorrect = quizConfig.correctAnswers.some(
        ans => ans.toLowerCase() === userAnswer.toLowerCase()
    );

    if (isCorrect) {
        // 答對：播放過關音效，延遲 0.55 秒等音效播完再跳轉至成功頁面
        play8BitSound('success');
        inputEl.disabled = true;
        setTimeout(() => {
            window.location.href = "success.html";
        }, 550);
    } else {
        // 答錯：播放警告音效、清空輸入框、顯示錯誤提示與震動特效
        play8BitSound('error');
        inputEl.value = "";
        inputEl.classList.add("shake-error");
        errorEl.classList.add("show");

        setTimeout(() => {
            inputEl.classList.remove("shake-error");
        }, 300);

        setTimeout(() => {
            errorEl.classList.remove("show");
        }, 2500);
    }
}

// 開啟線索放大視窗
function openModal(title, htmlContent) {
    document.getElementById("modalTitle").innerText = title;
    document.getElementById("modalContent").innerHTML = htmlContent;
    document.getElementById("clueModal").classList.add("active");
}

// 關閉線索放大視窗
function closeModal() {
    play8BitSound('locked');
    document.getElementById("clueModal").classList.remove("active");
}

// 初始化成功頁面圖示
function initSuccessPage() {
    const iconContainer = document.getElementById("successIconBox");
    if (!iconContainer || !quizConfig.successIcon) return;

    if (quizConfig.successIcon.type === "image") {
        iconContainer.innerHTML = `<img src="${quizConfig.successIcon.content}" alt="過關獎勵圖示" onerror="this.parentElement.innerText='🏆'">`;
    } else {
        iconContainer.innerText = quizConfig.successIcon.content;
    }
}

// 頁面載入時自動判斷要執行哪一頁的初始化
window.onload = function() {
    if (document.getElementById("quizQuestion")) {
        initQuiz(); // 題目頁
    }
    if (document.getElementById("successIconBox")) {
        initSuccessPage(); // 成功頁
    }
};
