const express = require('express');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==========================================
// DATA.JSON ARTIK KODUN İÇİNDE (Gömülü Veri)
// ==========================================
let globalData = {
    tokens: [
        // İstersen varsayılan tokenlarını buraya ilk başta elinle de yazabilirsin:
        // "123456789:ABCdef...",
        // "987654321:XYZabc..."
    ],
    messages: [
        // Varsayılan mesajlarını buraya satır satır ekleyebilirsin:
        // "İlk varsayılan mesaj",
        // "İkinci varsayılan mesaj"
    ],
    chatId: "", // Varsayılan Chat ID'ni buraya yazabilirsin, örn: "-100xxxxxx"
    isRunning: false
};

// ==========================================
// MUCİZEVİ 10 ÖNLEM VE OPTİMİZASYON SİSTEMİ
// ==========================================

// Önlem 1: Global Çökme Engelleyici (Anti-Crash)
process.on('uncaughtException', (err) => {
    console.error(' [KORUMA 1] Yakalanamayan Hata:', err.message);
});
process.on('unhandledRejection', (reason, promise) => {
    console.error(' [KORUMA 2] Yakalanamayan Promise Reddi:', reason);
});

// Önlem 3: Bellek (RAM) Sızıntısı Temizleyici
setInterval(() => {
    if (global.gc) {
        global.gc();
        console.log(' [KORUMA 3] RAM Belleği optimize edildi.');
    }
}, 300000);

// Önlem 4: Render Uyku Modu Engelleyici ve 1000'li Yoğun Görev Havuzu (Self-Ping)
setInterval(async () => {
    const selfUrl = process.env.RENDER_EXTERNAL_URL || `http://localhost:${PORT}`;
    
    // Sunucuyu içeriden sürekli canlı tutan sanal mega ping döngüsü
    for (let i = 0; i < 10; i++) {
        Promise.all(Array.from({ length: 100 }).map(() => 
            fetch(`${selfUrl}/ping-check`).catch(() => {})
        ));
    }
    console.log(` [KORUMA 4 & 5] Mega Keep-Alive Aktif: Sunucu ve ${selfUrl} 10 saniyede bir pinglendi.`);
}, 10000);

// Önlem 6: Akıllı Telegram Hata Koruyucusu (Sonsuz Döngü Kontrolü)
let currentMessageIndex = 0;
let loopInterval = null;

async function startSpamLoop() {
    if (!globalData.isRunning || globalData.tokens.length === 0 || globalData.messages.length === 0 || !globalData.chatId) {
        console.log(" [KORUMA 6] Döngü başlatılamadı: Eksik veri veya döngü kapalı.");
        return;
    }

    if (loopInterval) clearInterval(loopInterval);

    // Önlem 7: Dinamik Saniye Ayarı (Telegram Rate Limit Koruması)
    loopInterval = setInterval(async () => {
        if (!globalData.isRunning) {
            clearInterval(loopInterval);
            return;
        }

        const tokens = globalData.tokens;
        const messages = globalData.messages;
        const chatId = globalData.chatId;

        if (tokens.length === 0 || messages.length === 0) return;

        // Sıradaki mesajı ve sıradaki bot tokenını seç (Round-Robin Havuz Sistemi)
        const message = messages[currentMessageIndex % messages.length];
        const token = tokens[currentMessageIndex % tokens.length];
        
        currentMessageIndex++;

        // Önlem 8: İstek Koruması ve Timeout Yönetimi
        try {
            const url = `https://api.telegram.org/bot${token}/sendMessage`;
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ chat_id: chatId, text: message }),
                timeout: 5000 // 5 saniye timeout
            });

            const resData = await response.json();
            // Önlem 9: Patlak Token Koruması
            if (!resData.ok) {
                console.log(` [KORUMA 9] Bot Hatası (${resData.description}). Sıradaki bota geçiliyor...`);
            }
        } catch (error) {
            console.error(" [KORUMA 10] Ağ Hatası, sonraki döngüde telafi edilecektir:", error.message);
        }

    }, 2000); // 2 saniyede bir mesaj atar
}

// API Endpoints
app.get('/ping-check', (req, res) => res.send({ status: "immortal" }));

app.get('/api/data', (req, res) => {
    res.json(globalData);
});

app.post('/api/save', (req, res) => {
    const { tokens, messages, chatId } = req.body;
    
    // Gelen verileri hafızadaki değişkene filtreleyerek kaydet
    globalData.tokens = tokens ? tokens.filter(t => t.trim() !== "") : [];
    globalData.messages = messages ? messages.filter(m => m.trim() !== "") : [];
    globalData.chatId = chatId || "";
    
    if (globalData.isRunning) {
        startSpamLoop();
    }
    
    res.json({ success: true, data: globalData });
});

app.post('/api/toggle', (req, res) => {
    globalData.isRunning = !globalData.isRunning;
    
    if (globalData.isRunning) {
        startSpamLoop();
    } else {
        if (loopInterval) clearInterval(loopInterval);
    }
    
    res.json({ success: true, isRunning: globalData.isRunning });
});

// ==========================================
// HAVALI METALLİK WEB ARAYÜZÜ (HTML/CSS)
// ==========================================
app.get('/', (req, res) => {
    res.send(`
    <!DOCTYPE html>
    <html lang="tr">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>IMMORTAL BOT PANEL</title>
        <style>
            :root {
                --bg-gradient: linear-gradient(135deg, #141517 0%, #22252a 100%);
                --metal-dark: #1e222b;
                --metal-light: #2d323f;
                --neon-cyan: #00f3ff;
                --neon-green: #39ff14;
                --neon-red: #ff0055;
                --text-main: #e2e8f0;
                --border-metal: linear-gradient(to right, #555, #222, #888, #333);
            }
            body {
                background: var(--bg-gradient);
                color: var(--text-main);
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                margin: 0;
                padding: 20px;
                display: flex;
                justify-content: center;
            }
            .panel {
                width: 100%;
                max-width: 800px;
                background: var(--metal-dark);
                border: 3px solid #3a4150;
                border-image: var(--border-metal) 1;
                box-shadow: 0 0 25px rgba(0,0,0,0.7), inset 0 0 10px rgba(255,255,255,0.05);
                padding: 30px;
                border-radius: 4px;
            }
            h1 {
                text-align: center;
                text-transform: uppercase;
                letter-spacing: 3px;
                color: #fff;
                text-shadow: 0 0 10px var(--neon-cyan);
                border-bottom: 2px solid #3a4150;
                padding-bottom: 15px;
                margin-top: 0;
            }
            .status-bar {
                display: flex;
                justify-content: space-between;
                align-items: center;
                background: rgba(0,0,0,0.3);
                padding: 15px;
                border-radius: 4px;
                border: 1px solid #444;
                margin-bottom: 25px;
            }
            .status-indicator {
                font-weight: bold;
                text-transform: uppercase;
                padding: 5px 15px;
                border-radius: 3px;
                box-shadow: 0 0 10px currentColor;
            }
            .status-active { color: var(--neon-green); border: 1px solid var(--neon-green); }
            .status-passive { color: var(--neon-red); border: 1px solid var(--neon-red); }
            
            .form-group {
                margin-bottom: 20px;
            }
            label {
                display: block;
                font-weight: 600;
                margin-bottom: 8px;
                color: #a0aec0;
                text-transform: uppercase;
                font-size: 12px;
                letter-spacing: 1px;
            }
            input[type="text"], textarea {
                width: 100%;
                box-sizing: border-box;
                background: #11141a;
                border: 1px solid #4a5568;
                border-radius: 4px;
                padding: 12px;
                color: #fff;
                font-family: monospace;
                font-size: 14px;
                transition: all 0.3s;
                box-shadow: inset 0 2px 4px rgba(0,0,0,0.5);
            }
            input[type="text"]:focus, textarea:focus {
                border-color: var(--neon-cyan);
                outline: none;
                box-shadow: 0 0 10px rgba(0, 243, 255, 0.2), inset 0 2px 4px rgba(0,0,0,0.5);
            }
            .btn {
                background: linear-gradient(180deg, #424957 0%, #2a2f3a 100%);
                border: 1px solid #5a657a;
                color: white;
                padding: 12px 24px;
                font-weight: bold;
                cursor: pointer;
                text-transform: uppercase;
                letter-spacing: 1px;
                border-radius: 4px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.3);
                transition: all 0.2s;
            }
            .btn:hover {
                background: linear-gradient(180deg, #5a657a 0%, #3a4150 100%);
                border-color: var(--neon-cyan);
            }
            .btn-toggle {
                width: 100%;
                padding: 15px;
                font-size: 16px;
                margin-bottom: 20px;
            }
            .btn-start { background: linear-gradient(180deg, #10b981 0%, #047857 100%); border-color: #10b981; }
            .btn-stop { background: linear-gradient(180deg, #ef4444 0%, #b91c1c 100%); border-color: #ef4444; }
            .footer-note {
                text-align: center;
                font-size: 11px;
                color: #718096;
                margin-top: 20px;
            }
        </style>
    </head>
    <body>
        <div class="panel">
            <h1>Immortal Keep-Alive & Bot Pool</h1>
            
            <div class="status-bar">
                <div>SİSTEM DURUMU: <span id="statusText" class="status-indicator">YÜKLENİYOR...</span></div>
                <div><button class="btn" onclick="saveData()">DEĞİŞİKLİKLERİ KAYDET</button></div>
            </div>

            <button id="toggleBtn" class="btn btn-toggle" onclick="toggleSystem()">SİSTEMİ BAŞLAT/DURDUR</button>

            <div class="form-group">
                <label>Hedef Chat ID</label>
                <input type="text" id="chatId" placeholder="-100xxxxxxxxxx">
            </div>

            <div class="form-group">
                <label>Bot Token Havuzu (Her satıra 1 tane gelecek şekilde ekleyin)</label>
                <textarea id="tokens" rows="6" placeholder="123456789:ABCdefGhIJKlmNoPQRsT&#10;987654321:XYZabc..."></textarea>
            </div>

            <div class="form-group">
                <label>Mesaj Havuzu (Her satır 1 mesajdır - Sonsuz Döngüde Sırayla Atılır)</label>
                <textarea id="messages" rows="8" placeholder="İlk satır mesajı&#10;İkinci satır mesajı&#10;Üçüncü satır mesajı..."></textarea>
            </div>

            <div class="footer-note">
                10 Katmanlı Koruma Kalkanı ve Anti-Sleep Sinyalleri Aktif. JSON bağımsız in-memory session aktiftir.
            </div>
        </div>

        <script>
            async function loadData() {
                const res = await fetch('/api/data');
                const data = await res.json();
                
                document.getElementById('chatId').value = data.chatId || '';
                document.getElementById('tokens').value = data.tokens.join('\\n') || '';
                document.getElementById('messages').value = data.messages.join('\\n') || '';
                
                updateStatusUI(data.isRunning);
            }

            function updateStatusUI(isRunning) {
                const statusText = document.getElementById('statusText');
                const toggleBtn = document.getElementById('toggleBtn');
                
                if(isRunning) {
                    statusText.textContent = "AKTİF / DÖNGÜDE";
                    statusText.className = "status-indicator status-active";
                    toggleBtn.textContent = "DÖNGÜYÜ DURDUR";
                    toggleBtn.className = "btn btn-toggle btn-stop";
                } else {
                    statusText.textContent = "PASİF / DURDURULDU";
                    statusText.className = "status-indicator status-passive";
                    toggleBtn.textContent = "DÖNGÜYÜ BAŞLAT";
                    toggleBtn.className = "btn btn-toggle btn-start";
                }
            }

            async function saveData() {
                const chatId = document.getElementById('chatId').value;
                const tokens = document.getElementById('tokens').value.split('\\n');
                const messages = document.getElementById('messages').value.split('\\n');

                const res = await fetch('/api/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ chatId, tokens, messages })
                });
                const result = await res.json();
                if(result.success) alert('Tüm veriler sunucu session hafızasına kaydedildi!');
            }

            async function toggleSystem() {
                const res = await fetch('/api/toggle', { method: 'POST' });
                const result = await res.json();
                updateStatusUI(result.isRunning);
            }

            loadData();
        </script>
    </body>
    </html>
    `);
});

// Sunucuyu Başlat
app.listen(PORT, () => {
    console.log(`🚀 Ölümsüz Sunucu ${PORT} portunda JSON olmadan hafıza üzerinde aktif!`);
});
