// State Engine
let operator = {
  name: "Operator_01",
  level: 14,
  xp: 760,
  xpToNextLevel: 1000,
  gridGold: 2450,
  avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDkvfTkcxQlUhxEZzywZgh4w96IRcXq2Y83rt8ygIdXu9arrMRjP_D_khnbGnVFn7vFtjcH_mLGt_8cNkj2uqXXmbNYnpYLYJFFG9UM1RSP0h6e-jPVaW-VyVLmeR3-ewgfiCjnKb7CBZFuzSTIjbHyNia7PeBxmlfXZDB-2Qn7v5TiyrRpQI8UvesM_QUzoyOAejBgV51WiQxEUEwmSwor_djtEmRETQlTM2pCdNSLY-Vn79h5WZuZXUxf3CtWMPJtIzTnxu9WuQ",
  rank: "Byte Crusader"
};

let boss = {
  name: "The Burnout Dragon",
  hp: 2250,
  maxHp: 5000
};

let logs = [
  { id: 1, title: "SYNAPTIC NODE UNLOCKED", detail: "Deep focus module integrated.", category: "habit", xpGained: 150, goldGained: 50, timestamp: "08:12 LOCAL" },
  { id: 2, title: "ENGINE DEPLOY SUCCESSFUL", detail: "Production compilation verified.", category: "system", xpGained: 200, goldGained: 80, timestamp: "07:35 LOCAL" }
];

let skills = [
  { id: "mindfulness", name: "Deep Cognitive Breath", category: "focus", cost: 100, unlocked: false, multiplierEffect: "1.2x Focus Gold", description: "Optimize autonomic stress responses to elongate focus session resilience.", icon: "brain" },
  { id: "anchoring", name: "Physical Workspace Anchor", category: "habit", cost: 150, unlocked: false, multiplierEffect: "1.5x XP Boost", description: "Ground neural tasks in physical workspaces to trigger faster behavioral recall.", icon: "anchor" },
  { id: "buffer", name: "Chunking Buffer", category: "habit", cost: 200, unlocked: false, multiplierEffect: "3.5x Multiplier", description: "Buffer coding chunks into hyper-focused micro-sprints.", icon: "zap" }
];

let rewards = [
  { id: "void_theme", name: "Void Purple Theme", cost: 800, purchased: false, desc: "Saturates the visual interface in cosmic violet hue.", icon: "eye" },
  { id: "lofi_node", name: "Lofi Focus Node", cost: 1200, purchased: false, desc: "Unlocks synth wave generator on the stats panel.", icon: "volume2" }
];

let heatmapCells = [];
let voidThemeUnlocked = false;
let isVoidThemeActive = false;

// Audio context state for the Focus Timer
let audioCtx = null;
let timerInterval = null;
let timerSecondsLeft = 1500; // 25 mins
let timerMaxSeconds = 1500;
let isTimerRunning = false;
let isAudioMuted = true;

// Init Load
function init() {
  loadFromStorage();
  generateHeatmap();
  renderAll();
  initTimer();
  addLog("MAIN_SYSTEM_INITIALIZED", "AetherFlow core synced.", "system", 0, 0);
}

// Generate 35-day grid starting June 29, 2026 to August 2, 2026
function generateHeatmap() {
  const startDate = new Date(2026, 5, 29); // June 29
  heatmapCells = [];
  
  for (let i = 0; i < 35; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    
    const dayLabel = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][d.getDay()];
    const dateString = d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const formattedShortDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const isCurrentMonth = d.getMonth() === 6; // July
    
    let level = 0;
    const r = Math.random();
    if (r > 0.82) level = 3;
    else if (r > 0.55) level = 2;
    else if (r > 0.3) level = 1;

    // Fixed Wednesday, July 1 Node matching the layout query perfectly
    const isJuly1 = d.getFullYear() === 2026 && d.getMonth() === 6 && d.getDate() === 1;

    heatmapCells.push({
      idx: i,
      day: dayLabel,
      level: isJuly1 ? 3 : level,
      date: dateString,
      dayOfMonth: d.getDate(),
      isCurrentMonth,
      commits: isJuly1 ? 3 : (level > 1 ? Math.floor(Math.random() * 4) + 1 : 0),
      pagesRead: isJuly1 ? 12 : (level > 0 ? Math.floor(Math.random() * 10) + 2 : 0)
    });
  }
}

// Renderers
function renderAll() {
  // Stats
  document.getElementById("nav-gold-display").innerText = `${operator.gridGold.toLocaleString()} Grid Gold`;
  document.getElementById("sidebar-name").innerText = operator.name;
  document.getElementById("config-handle").value = operator.name;
  document.getElementById("sidebar-rank").innerText = `Lvl ${operator.level} ${operator.rank}`;
  document.getElementById("hero-lvl-badge").innerText = `LVL ${operator.level}`;
  document.getElementById("xp-left-display").innerText = `${operator.xpToNextLevel - operator.xp} XP left to Level ${operator.level + 1}`;
  document.getElementById("hero-xp-bar").style.width = `${(operator.xp / operator.xpToNextLevel) * 100}%`;
  
  // Boss
  document.getElementById("boss-hp-numerical").innerText = `BOSS HEALTH: ${boss.hp}/${boss.maxHp} HP`;
  document.getElementById("boss-hp-percentage").innerText = `${Math.floor((boss.hp / boss.maxHp) * 100)}%`;
  document.getElementById("boss-hp-bar").style.width = `${(boss.hp / boss.maxHp) * 100}%`;

  // Render Calendar Grid
  const gridContainer = document.getElementById("calendar-grid");
  gridContainer.innerHTML = "";
  heatmapCells.forEach((cell) => {
    const block = document.createElement("div");
    block.className = `heatmap-cell relative flex flex-col justify-between p-1.5 sm:p-2.5 aspect-square rounded-lg cursor-pointer transition-all duration-200 border ${getHeatmapClass(cell.level)} ${!cell.isCurrentMonth ? 'opacity-35 hover:opacity-60' : 'hover:scale-[1.02]'}`;
    
    block.innerHTML = `
      <span class="text-[10px] font-mono font-bold self-start opacity-60">${cell.dayOfMonth}</span>
      ${cell.level > 0 ? '<div class="w-1.5 h-1.5 rounded-full self-end bg-white/40"></div>' : ''}
    `;

    block.onmouseenter = (e) => showPopover(e, cell);
    block.onclick = (e) => showPopover(e, cell);
    block.onmouseleave = hidePopover;

    gridContainer.appendChild(block);
  });

  // Timeline Stream
  const stream = document.getElementById("activity-stream");
  stream.innerHTML = "";
  logs.forEach((log) => {
    const item = document.createElement("div");
    item.className = "flex items-start gap-4 p-3.5 glass-card rounded-xl border border-[#434656]/15 hover:border-[#b7c4ff]/30 transition-all duration-300 relative group";
    item.innerHTML = `
      <div class="p-2 rounded bg-[#0c0e17] border border-[#434656]/30">
        <i data-lucide="${getCategoryIcon(log.category)}" class="w-4 h-4 text-[#b7c4ff]"></i>
      </div>
      <div class="flex-1">
        <h4 class="font-sans text-xs font-bold text-[#e1e1ef] tracking-wide">${log.title}</h4>
        <p class="text-[#c3c5d9] text-[10px] mt-1 font-mono">${log.detail}</p>
      </div>
      <div class="text-right">
        <span class="font-mono text-[9px] text-[#c3c5d9] block opacity-50">${log.timestamp}</span>
        <span class="font-mono text-[10px] text-[#4edea3] font-bold block">+${log.xpGained} XP</span>
      </div>
    `;
    stream.appendChild(item);
  });

  // Shop
  const shopGrid = document.getElementById("shop-items-grid");
  shopGrid.innerHTML = "";
  rewards.forEach((item) => {
    const card = document.createElement("div");
    card.className = `md:col-span-6 glass-card p-5 rounded-xl border flex flex-col justify-between h-48 transition-all duration-300 ${item.purchased ? 'border-[#4edea3]/30 bg-[#4edea3]/5' : 'border-[#434656]/20'}`;
    card.innerHTML = `
      <div>
        <div class="flex justify-between items-start mb-3">
          <h4 class="font-sans text-sm font-bold text-[#e1e1ef]">${item.name}</h4>
          <i data-lucide="${item.icon}" class="w-4 h-4 text-[#b7c4ff]"></i>
        </div>
        <p class="text-[#c3c5d9] text-xs leading-relaxed">${item.desc}</p>
      </div>
      <div class="mt-4 pt-3 border-t border-[#434656]/10 flex justify-between items-center">
        <span class="font-mono text-xs font-bold text-[#4edea3]">${item.cost} GOLD</span>
        ${item.purchased 
          ? '<span class="text-xs font-mono text-[#4edea3] uppercase font-bold">PURCHASED</span>'
          : `<button onclick="buyShopItem('${item.id}')" class="px-3 py-1 bg-[#0052ff] hover:bg-[#004ced] text-white font-mono text-[10px] font-bold uppercase rounded">BUY</button>`
        }
      </div>
    `;
    shopGrid.appendChild(card);
  });

  // Skills
  const skillsList = document.getElementById("skills-list");
  skillsList.innerHTML = "";
  skills.forEach((skill) => {
    const card = document.createElement("div");
    card.className = `glass-card p-5 rounded-xl border transition-all duration-300 ${skill.unlocked ? 'border-[#0052ff]/50 bg-[#0052ff]/5' : 'border-[#434656]/20'}`;
    card.innerHTML = `
      <div class="flex items-start gap-4">
        <div class="p-2.5 rounded-lg bg-[#282934] border border-[#434656]/30">
          <i data-lucide="${skill.icon}" class="w-5 h-5 text-[#b7c4ff]"></i>
        </div>
        <div>
          <h4 class="font-sans text-sm font-bold text-[#e1e1ef] flex items-center gap-2">
            ${skill.name}
            ${skill.unlocked ? '<span class="text-[#4edea3] text-[9px] font-mono uppercase bg-[#4edea3]/10 px-1.5 py-0.5 rounded border border-[#4edea3]/20">ACTIVE</span>' : ''}
          </h4>
          <p class="text-[#c3c5d9] text-xs mt-1 leading-relaxed">${skill.description}</p>
        </div>
      </div>
      <div class="mt-4 pt-3 border-t border-[#434656]/10 flex justify-between items-center">
        <span class="text-[10px] font-mono text-[#b7c4ff] uppercase">Boost: ${skill.multiplierEffect}</span>
        ${skill.unlocked 
          ? '<span class="text-[10px] font-mono text-[#4edea3] uppercase font-bold">INTEGRATED</span>'
          : `<button onclick="unlockSkill('${skill.id}')" class="px-3 py-1 bg-[#0052ff] hover:bg-[#004ced] text-white font-mono text-[10px] font-bold uppercase rounded">INTEGRATE: ${skill.cost} XP</button>`
        }
      </div>
    `;
    skillsList.appendChild(card);
  });

  // Re-render Lucide icons
  lucide.createIcons();
}

function getHeatmapClass(level) {
  if (level === 0) return "level-0";
  if (level === 1) return "level-1";
  if (level === 2) return "level-2";
  return "level-3";
}

function getCategoryIcon(cat) {
  if (cat === "habit") return "brain";
  if (cat === "system") return "terminal";
  return "zap";
}

// Nav views switching
function switchTab(tabId) {
  const tabs = ["dashboard", "analytics", "rewards", "skills", "settings"];
  tabs.forEach(t => {
    const view = document.getElementById(`view-${t}`);
    const btn = document.getElementById(`btn-tab-${t}`);
    if (view) {
      if (t === tabId) {
        view.classList.remove("hidden");
      } else {
        view.classList.add("hidden");
      }
    }
    if (btn) {
      if (t === tabId) {
        btn.classList.add("text-[#b7c4ff]", "bg-[#0052ff]/20", "border-r-4", "border-[#b7c4ff]");
        btn.classList.remove("text-[#c3c5d9]");
      } else {
        btn.classList.remove("text-[#b7c4ff]", "bg-[#0052ff]/20", "border-r-4", "border-[#b7c4ff]");
        btn.classList.add("text-[#c3c5d9]");
      }
    }
  });
}

// Action Engine Simulations
function strikeBoss() {
  const dmg = Math.floor(Math.random() * 250) + 150;
  boss.hp = Math.max(0, boss.hp - dmg);
  
  const combatLog = document.getElementById("combat-log");
  combatLog.classList.remove("hidden");
  combatLog.innerText = `💥 CRITICAL SWORD STRIKE: Dealt -${dmg} DMG to Burnout Dragon!`;

  if (boss.hp <= 0) {
    alert("🎉 DEFEAT! The Burnout Dragon has been completely vanquished! Grid Gold +500! System stabilized!");
    boss.hp = boss.maxHp;
    operator.gridGold += 500;
  }
  
  addLog("BOSS_STRIKE", `Engaged dragon raid target for -${dmg} productivity payload.`, "combat", 40, 20);
  gainXp(40);
  saveToStorage();
  renderAll();
}

function deployEngine() {
  const gold = Math.floor(Math.random() * 40) + 30;
  const xp = Math.floor(Math.random() * 60) + 40;
  
  operator.gridGold += gold;
  alert(`🚀 DEPLOY CONGRATS! Compiled AetherFlow codebase successfully. Earned +${xp} XP, +${gold} Gold!`);
  
  addLog("ENGINE_DEPLOY_VERIFIED", `Successfully built application container nodes to cloud cluster.`, "system", xp, gold);
  gainXp(xp);
  saveToStorage();
  renderAll();
}

function gainXp(amount) {
  operator.xp += amount;
  if (operator.xp >= operator.xpToNextLevel) {
    operator.xp -= operator.xpToNextLevel;
    operator.level += 1;
    operator.xpToNextLevel = Math.floor(operator.xpToNextLevel * 1.15);
    alert(`🌟 LEVEL UP! You reached Operator Level ${operator.level}!`);
  }
}

function simulateLog(type) {
  if (type === 'commit') {
    addLog("COMMIT_LOGGED", "Synchronized master Git branch to cloud.", "system", 50, 20);
    operator.gridGold += 20;
    gainXp(50);
  } else if (type === 'habit') {
    addLog("HABIT_LOGGED", "Completed daily physical stretching sequence.", "habit", 40, 15);
    operator.gridGold += 15;
    gainXp(40);
  } else {
    addLog("FOCUS_LOGGED", "Elongated continuous hyper-focus interval.", "focus", 60, 30);
    operator.gridGold += 30;
    gainXp(60);
  }
  saveToStorage();
  renderAll();
}

function addLog(title, detail, category, xp, gold) {
  const time = new Date().toLocaleTimeString('en-US', { hour12: false }) + " LOCAL";
  logs.unshift({ id: Date.now(), title, detail, category, xpGained: xp, goldGained: gold, timestamp: time });
  if (logs.length > 8) logs.pop();
}

// Shop Purchases
function buyShopItem(itemId) {
  const item = rewards.find(i => i.id === itemId);
  if (!item) return;
  if (operator.gridGold < item.cost) {
    alert("⚠️ INSUFFICIENT GOLD!");
    return;
  }
  operator.gridGold -= item.cost;
  item.purchased = true;
  
  if (itemId === "void_theme") {
    voidThemeUnlocked = true;
    isVoidThemeActive = true;
    document.body.classList.add("void-active");
    alert("🌌 Cosmic Void Violet Theme is now fully active! Refreshing UI view.");
  } else {
    alert("🎵 Lofi stream audio synthesizer unlocked successfully.");
  }
  saveToStorage();
  renderAll();
}

// Skills Unlock
function unlockSkill(skillId) {
  const skill = skills.find(s => s.id === skillId);
  if (!skill) return;
  if (operator.xp < skill.cost) {
    alert("⚠️ INSUFFICIENT XP to integrate this neuron node!");
    return;
  }
  operator.xp -= skill.cost;
  skill.unlocked = true;
  alert(`🌟 NODE INTEGRATED: "${skill.name}" is now fully integrated. Mult Booster: ${skill.multiplierEffect}`);
  saveToStorage();
  renderAll();
}

// Save handle name
function saveHandleName() {
  const name = document.getElementById("config-handle").value.trim();
  if (!name) return;
  operator.name = name;
  alert(`Handle updated successfully to "${name}".`);
  saveToStorage();
  renderAll();
}

// Reset Wipe
function wipeData() {
  if (confirm("⚠️ Execute extreme diagnostic wipe? Restores baseline defaults.")) {
    localStorage.clear();
    location.reload();
  }
}

// Popover tooltip logic
function showPopover(e, cell) {
  const popover = document.getElementById("calendar-popover");
  const popoverDate = document.getElementById("popover-date");
  const popoverStatus = document.getElementById("popover-status");
  const popoverCommits = document.getElementById("popover-commits");
  const popoverPages = document.getElementById("popover-pages");

  popoverDate.innerText = cell.date;
  popoverStatus.innerText = cell.level === 3 ? "Peak Focus Duration" : (cell.level === 2 ? "Compounding Activity" : (cell.level === 1 ? "Low Threshold Node" : "Idle Node"));
  popoverCommits.innerText = cell.commits > 0 ? `+${cell.commits * 50} XP` : "0 XP";
  popoverPages.innerText = cell.pagesRead > 0 ? `+${cell.pagesRead * 4} XP` : "0 XP";

  popover.classList.remove("hidden");
  
  // Position popover perfectly over cell
  const rect = e.currentTarget.getBoundingClientRect();
  const containerRect = e.currentTarget.parentElement.getBoundingClientRect();
  const left = rect.left - containerRect.left + (rect.width / 2);
  const top = rect.top - containerRect.top;
  
  popover.style.left = `${left}px`;
  popover.style.top = `${top}px`;
}

function hidePopover() {
  // Option: persist popover on click, hide on leave if not selected
}

// LocalStorage helpers
function saveToStorage() {
  localStorage.setItem("aether_operator", JSON.stringify(operator));
  localStorage.setItem("aether_boss", JSON.stringify(boss));
  localStorage.setItem("aether_logs", JSON.stringify(logs));
  localStorage.setItem("aether_skills", JSON.stringify(skills));
  localStorage.setItem("aether_rewards", JSON.stringify(rewards));
  localStorage.setItem("aether_void_active", isVoidThemeActive ? "true" : "false");
}

function loadFromStorage() {
  const op = localStorage.getItem("aether_operator");
  if (op) operator = JSON.parse(op);
  const b = localStorage.getItem("aether_boss");
  if (b) boss = JSON.parse(b);
  const l = localStorage.getItem("aether_logs");
  if (l) logs = JSON.parse(l);
  const s = localStorage.getItem("aether_skills");
  if (s) skills = JSON.parse(s);
  const r = localStorage.getItem("aether_rewards");
  if (r) rewards = JSON.parse(r);
  
  isVoidThemeActive = localStorage.getItem("aether_void_active") === "true";
  if (isVoidThemeActive) {
    document.body.classList.add("void-active");
  }
}

// Synthesis Focus Timer & Sounds
function initTimer() {
  const timerCircle = document.getElementById("timer-progress-circle");
  if (timerCircle) {
    timerCircle.style.strokeDasharray = "389";
    timerCircle.style.strokeDashoffset = "0";
  }
}

function setTimerPreset(mins) {
  timerSecondsLeft = mins * 60;
  timerMaxSeconds = mins * 60;
  updateTimerUI();
}

function updateTimerUI() {
  const m = Math.floor(timerSecondsLeft / 60).toString().padStart(2, '0');
  const s = (timerSecondsLeft % 60).toString().padStart(2, '0');
  document.getElementById("timer-time").innerText = `${m}:${s}`;
  
  const progress = 389 - ((timerSecondsLeft / timerMaxSeconds) * 389);
  document.getElementById("timer-progress-circle").style.strokeDashoffset = progress;
}

function toggleTimer() {
  const btn = document.getElementById("timer-play-btn");
  if (isTimerRunning) {
    clearInterval(timerInterval);
    isTimerRunning = false;
    btn.innerHTML = `<i class="w-3 h-3" data-lucide="play"></i><span>Resume Sprint</span>`;
  } else {
    isTimerRunning = true;
    btn.innerHTML = `<i class="w-3 h-3" data-lucide="pause"></i><span>Pause Sprint</span>`;
    timerInterval = setInterval(() => {
      timerSecondsLeft--;
      updateTimerUI();
      if (timerSecondsLeft <= 0) {
        clearInterval(timerInterval);
        isTimerRunning = false;
        triggerTimerEnd();
      }
    }, 1000);
  }
  lucide.createIcons();
}

function resetTimer() {
  clearInterval(timerInterval);
  isTimerRunning = false;
  timerSecondsLeft = timerMaxSeconds;
  updateTimerUI();
  const btn = document.getElementById("timer-play-btn");
  btn.innerHTML = `<i class="w-3 h-3" data-lucide="play"></i><span>Start Sprint</span>`;
  lucide.createIcons();
}

function triggerTimerEnd() {
  alert("🔔 DEEP FOCUS COMPLETE: You have finalized a coding micro-sprint segment! Gain +100 XP.");
  gainXp(100);
  addLog("FOCUS_TIMER_COMPLETE", "Finished full focused sprint interval.", "focus", 100, 40);
  operator.gridGold += 40;
  playSynthTone();
  resetTimer();
}

function toggleAudio() {
  isAudioMuted = !isAudioMuted;
  const btn = document.getElementById("timer-sound-btn");
  if (isAudioMuted) {
    btn.innerHTML = `<i class="w-3 h-3" data-lucide="volume-x"></i><span>Mute</span>`;
  } else {
    btn.innerHTML = `<i class="w-3 h-3" data-lucide="volume-2"></i><span>Sound On</span>`;
    // Init Audio Context safely
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }
  lucide.createIcons();
}

// HTML5 Web Audio Synthesis
function playSynthTone() {
  if (isAudioMuted || !audioCtx) return;
  
  // Sine-wave ambient sweep
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  
  osc.type = "sine";
  osc.frequency.setValueAtTime(330, audioCtx.currentTime); // E4
  osc.frequency.exponentialRampToValueAtTime(660, audioCtx.currentTime + 1.2); // E5
  
  gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.5);
  
  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  
  osc.start();
  osc.stop(audioCtx.currentTime + 1.6);
}

// Bootstrap
window.onload = init;