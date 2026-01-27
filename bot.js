const mineflayer = require('mineflayer')
const readline = require('readline')

const BOT_CONFIG = {
  host: 'mc.craftlime.net', 
  username: 'TaylosAFK', 
  version: '1.20.1',         
}

const LOGIN_SIFRESI = 'taylosyokki1' 

const bot = mineflayer.createBot(BOT_CONFIG)
const rl = readline.createInterface({ input: process.stdin, output: process.stdout })

console.log(`🚀 ${BOT_CONFIG.username} mc.craftlime.net adresine bağlanıyor...`)

// --- 1. OYUNA GİRİŞ VE OTOMATİK İŞLEMLER ---
bot.on('spawn', () => {
  console.log("✅ Bot dünyaya giriş yaptı!")
  
  // Önce Login (3. saniye)
  setTimeout(() => {
    bot.chat(`/login ${LOGIN_SIFRESI}`)
    console.log(`🔑 Login yapıldı: /login ${LOGIN_SIFRESI}`)
  }, 3000)

  // Login'den SONRA İşlem Başlatma (8. saniye - Güvenli süre)
  setTimeout(() => {
    runTownSequence()
  }, 8000)

  // 15. saniyeden itibaren etrafa bakmaya başla
  setTimeout(() => {
    console.log("👀 Doğal bakış modu aktif edildi.")
    startNaturalLook()
  }, 15000)
})

// --- 2. TERMİNAL KONTROLÜ ---
rl.on('line', (line) => {
  if (line.trim() === 'run') {
    runTownSequence()
  } else {
    bot.chat(line)
  }
})

// --- 3. ANA AKIŞ: PUSULA -> GÖĞÜSLÜK -> KILIÇ ---
async function runTownSequence() {
  console.log("🔍 Envanterde pusula aranıyor...")
  const items = bot.inventory.items()
  const compass = items.find(item => item.name.includes('compass'))

  if (!compass) {
    console.log("❌ Pusula bulunamadı!")
    return
  }

  try {
    await bot.equip(compass, 'hand')
    bot.activateItem()
    console.log("🖱️ Pusula kullanıldı. 1. Menü bekleniyor...")

    bot.once('windowOpen', async (window1) => {
      console.log(`🪟 1. Menü açıldı: ${window1.title}`)
      
      const chestplate = window1.slots.find(item => item && item.name.includes('chainmail_chestplate'))
      
      if (chestplate) {
        setTimeout(async () => {
          await bot.clickWindow(chestplate.slot, 0, 0)
          console.log("🛡️ Zincir göğüslüğe tıklandı. 2. Menü bekleniyor...")

          bot.once('windowOpen', async (window2) => {
            console.log(`🪟 2. Menü açıldı: ${window2.title}`)
            const sword = window2.slots.find(item => item && item.name.includes('iron_sword'))
            
            if (sword) {
              setTimeout(async () => {
                await bot.clickWindow(sword.slot, 0, 0)
                console.log("⚔️ Demir kılıca tıklandı! Giriş yapılıyor...");
              }, 1500)
            } else {
              console.log("❌ 2. Menüde demir kılıç bulunamadı.")
            }
          })
        }, 1500)
      } else {
        console.log("❌ 1. Menüde zincir göğüslük bulunamadı.")
      }
    })
  } catch (err) {
    console.log(`⚠️ Hata: ${err.message}`)
  }
}

// --- 4. DOĞAL BAKIŞ FONKSİYONU (RİTİMSİZ) ---
async function startNaturalLook() {
  while (true) {
    // 10-30 saniye arası rastgele bekleme
    const waitTime = Math.floor(Math.random() * (30000 - 10000 + 1) + 10000)
    await new Promise(resolve => setTimeout(resolve, waitTime))

    const steps = 30 
    const totalRotation = Math.PI * 2 // 360 derece
    const stepRotation = totalRotation / steps

    for (let i = 0; i < steps; i++) {
      const currentYaw = bot.entity.yaw
      const randomPitch = (Math.random() * 0.4) - 0.2 // Hafif kafa oynatma
      
      bot.look(currentYaw + stepRotation, randomPitch, true)
      
      // Ritimsiz olması için her adımda farklı bekleme (100ms - 350ms)
      const stepDelay = Math.floor(Math.random() * (350 - 100 + 1) + 100)
      await new Promise(resolve => setTimeout(resolve, stepDelay))
    }
  }
}

// --- 5. HATA VE LOG TAKİBİ ---
bot.on('message', (jsonMsg) => {
  const message = jsonMsg.toString()
  if (message.includes('Spamlamayı kes')) console.log("⚠️ UYARI: Sunucu spam algıladı!")
  console.log(`[CHAT] ${message}`)
})

bot.on('error', (err) => console.log('❌ Hata:', err))

bot.on('kicked', (reason) => console.log('❌ Bot atıldı:', reason))
