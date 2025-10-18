class ScreamIntoTheVoid {
    constructor() {
        this.screamBtn = document.getElementById('screamBtn');
        this.screamLevel = document.getElementById('screamLevel');
        this.intensityDisplay = document.getElementById('intensity');
        this.durationDisplay = document.getElementById('duration');
        this.chaosLevelDisplay = document.getElementById('chaosLevel');
        this.void = document.getElementById('void');
        this.errorDisplay = document.getElementById('errorDisplay');
        this.refreshBtn = document.getElementById('refreshBtn');
        this.chaosBtn = document.getElementById('chaosBtn');
        this.debugLog = document.getElementById('debugLog');
        this.serverStatus = document.getElementById('serverStatus');
        this.cursedPopup = document.getElementById('cursedPopup');
        this.popupMessage = document.getElementById('popupMessage');
        
        this.isScreaming = false;
        this.screamStartTime = 0;
        this.screamIntensity = 0;
        this.audioContext = null;
        this.analyser = null;
        this.microphone = null;
        this.javascriptNode = null;
        this.chaosLevel = 0;
        this.debugMessages = [];
        
        this.init();
    }

    init() {
        this.screamBtn.addEventListener('mousedown', () => this.startScream());
        this.screamBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.startScream();
        });
        
        this.screamBtn.addEventListener('mouseup', () => this.stopScream());
        this.screamBtn.addEventListener('touchend', () => this.stopScream());
        this.screamBtn.addEventListener('mouseleave', () => this.stopScream());
        
        this.refreshBtn.addEventListener('click', () => this.loadScreams());
        this.chaosBtn.addEventListener('click', () => this.invokeChaos());
        
        document.querySelector('.close-popup').addEventListener('click', () => {
            this.cursedPopup.classList.add('hidden');
        });
        
        this.loadScreams();
        this.startDecaySimulation();
        this.checkServerHealth();
        this.startChaosEngine();
        
        this.addDebugMessage('💀 ScreamIntoTheVoid initialized');
        this.addDebugMessage('🌪️ Chaos engine activated');
        this.addDebugMessage('🔊 Audio systems ready (mostly)');
    }

    async startScream() {
        if (this.isScreaming) return;
        
        this.isScreaming = true;
        this.screamStartTime = Date.now();
        this.screamIntensity = 0;
        this.screamBtn.textContent = '🔥 SCREAMING... 🔥';
        this.screamBtn.style.background = '#ff0000';
        this.errorDisplay.textContent = '';

        this.addDebugMessage('🎤 Starting scream detection...');

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: false,
                    noiseSuppression: false,
                    autoGainControl: false
                } 
            });
            this.setupAudioAnalysis(stream);
            this.addDebugMessage('✅ Microphone access granted');
        } catch (error) {
            console.error('Error accessing microphone:', error);
            this.addDebugMessage('❌ Microphone failed, using simulation');
            this.simulateScream();
            this.showCursedMessage('Microphone not available. Screaming into the digital void instead...');
        }
    }

    setupAudioAnalysis(stream) {
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.analyser = this.audioContext.createAnalyser();
        this.microphone = this.audioContext.createMediaStreamSource(stream);
        
        this.javascriptNode = this.audioContext.createScriptProcessor(2048, 1, 1);
        
        this.analyser.smoothingTimeConstant = 0.3; // Less smoothing for more reactivity
        this.analyser.fftSize = 256;
        
        this.microphone.connect(this.analyser);
        this.analyser.connect(this.javascriptNode);
        this.javascriptNode.connect(this.audioContext.destination);
        
        this.javascriptNode.onaudioprocess = () => {
            const array = new Uint8Array(this.analyser.frequencyBinCount);
            this.analyser.getByteFrequencyData(array);
            
            let values = 0;
            let length = array.length;
            for (let i = 0; i < length; i++) {
                values += array[i];
            }
            
            const average = values / length;
            this.screamIntensity = Math.min(100, Math.max(this.screamIntensity, average * 2));
            this.updateScreamDisplay();
        };
    }

    simulateScream() {
        this.screamIntensity = 30;
        this.updateScreamDisplay();
        
        const intensityInterval = setInterval(() => {
            if (!this.isScreaming) {
                clearInterval(intensityInterval);
                return;
            }
            
            const timePassed = (Date.now() - this.screamStartTime) / 1000;
            const progress = Math.min(timePassed / 3, 1); // Max intensity at 3 seconds
            
            // Simulate scream curve
            this.screamIntensity = Math.min(100, 30 + (progress * 70 + Math.random() * 20));
            this.updateScreamDisplay();
        }, 100);
    }

    updateScreamDisplay() {
        const duration = ((Date.now() - this.screamStartTime) / 1000).toFixed(1);
        
        this.screamLevel.style.width = `${this.screamIntensity}%`;
        this.intensityDisplay.textContent = Math.round(this.screamIntensity);
        this.durationDisplay.textContent = duration;
        this.chaosLevelDisplay.textContent = this.chaosLevel;
        
        // Add cursed glitch effects based on intensity
        this.updateCursedEffects();
    }

    updateCursedEffects() {
        // Remove all cursed classes first
        document.body.classList.remove('cursed-1', 'cursed-2', 'cursed-3');
        
        if (this.screamIntensity > 80) {
            document.body.classList.add('cursed-1');
        }
        if (this.screamIntensity > 60) {
            document.body.classList.add('cursed-2');
        }
        if (this.screamIntensity > 40 && Math.random() > 0.7) {
            document.body.classList.add('cursed-3');
        }
    }

    stopScream() {
        if (!this.isScreaming) return;
        
        this.isScreaming = false;
        const duration = (Date.now() - this.screamStartTime) / 1000;
        
        this.addDebugMessage(`🔇 Scream stopped: ${Math.round(this.screamIntensity)}% intensity, ${duration.toFixed(1)}s duration`);

        // Clean up audio
        if (this.javascriptNode) {
            this.javascriptNode.disconnect();
        }
        if (this.microphone) {
            this.microphone.disconnect();
        }
        if (this.audioContext) {
            this.audioContext.close();
        }
        
        // Save the scream if it was substantial
        if (this.screamIntensity > 10 && duration > 0.3) {
            this.saveScream(this.screamIntensity, duration);
        } else {
            this.showCursedMessage('Scream too weak. The void remains unimpressed.');
        }
        
        // Reset display
        setTimeout(() => {
            this.screamBtn.textContent = '🚨 PRESS TO SCREAM 🚨';
            this.screamBtn.style.background = '#ff00ff';
            this.screamLevel.style.width = '0%';
            this.intensityDisplay.textContent = '0';
            this.durationDisplay.textContent = '0';
            document.body.classList.remove('cursed-1', 'cursed-2', 'cursed-3');
        }, 1000);
    }

    async saveScream(intensity, duration) {
        try {
            // Sometimes randomly fail to save
            if (Math.random() < 0.15) {
                throw new Error('Random cursed failure');
            }

            const response = await fetch('/api/scream', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    intensity: Math.round(intensity),
                    duration: duration.toFixed(1)
                })
            });
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const result = await response.json();
            
            this.addDebugMessage(`💾 Scream saved: ${result.scream.intensity}%`);
            
            if (result.cursed_message) {
                this.showCursedMessage(result.cursed_message);
            }
            
            this.loadScreams();
            this.increaseChaos(5);
            
        } catch (error) {
            console.error('Error saving scream:', error);
            this.addDebugMessage(`❌ Failed to save scream: ${error.message}`);
            this.errorDisplay.textContent = 'Failed to save scream. The void is unstable...';
            this.showCursedMessage('Scream lost in the void... try again?');
            this.increaseChaos(10);
        }
    }

    async loadScreams() {
        try {
            this.void.innerHTML = '<div class="loading">Communicating with the void...</div>';
            
            const response = await fetch('/api/screams');
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }
            
            const screams = await response.json();
            this.displayScreams(screams);
            this.addDebugMessage(`📊 Loaded ${screams.length} screams from the void`);
            
        } catch (error) {
            console.error('Error loading screams:', error);
            this.addDebugMessage(`❌ Failed to load screams: ${error.message}`);
            this.displayFakeScreams();
            this.showCursedMessage('Cannot reach the void. Showing simulated screams...');
        }
    }

    displayScreams(screams) {
        if (screams.length === 0) {
            this.void.innerHTML = '<div class="loading">The void is empty... for now</div>';
            return;
        }

        this.void.innerHTML = screams.map(scream => `
            <div class="scream-item ${this.getRandomCursedClass()} decay-${Math.floor((100 - scream.decay) / 20)}">
                <div class="scream-intensity">SCREAM INTENSITY: ${scream.intensity}%</div>
                <div class="scream-duration">DURATION: ${scream.duration || '0'}s</div>
                <div class="scream-time">AT: ${new Date(scream.timestamp).toLocaleTimeString()}</div>
                <div class="scream-decay">DECAY: ${scream.decay}%</div>
            </div>
        `).join('');
    }

    displayFakeScreams() {
        const fakeScreams = [
            { intensity: 87, duration: '2.3', timestamp: new Date(), decay: 85 },
            { intensity: 64, duration: '1.7', timestamp: new Date(Date.now() - 300000), decay: 72 },
            { intensity: 92, duration: '3.1', timestamp: new Date(Date.now() - 600000), decay: 63 },
            { intensity: 45, duration: '1.2', timestamp: new Date(Date.now() - 900000), decay: 58 }
        ];
        
        this.void.innerHTML = fakeScreams.map(scream => `
            <div class="scream-item cursed-1 decay-${Math.floor((100 - scream.decay) / 20)}">
                <div class="scream-intensity">SCREAM INTENSITY: ${scream.intensity}%</div>
                <div class="scream-duration">DURATION: ${scream.duration}s</div>
                <div class="scream-time">AT: ${scream.timestamp.toLocaleTimeString()}</div>
                <div class="scream-decay">DECAY: ${scream.decay}%</div>
                <div style="color: #ff4444; font-size: 0.8rem;">⚠️ SIMULATED DATA</div>
            </div>
        `).join('');
    }

    getRandomCursedClass() {
        const cursedClasses = ['cursed-1', 'cursed-2', 'cursed-3'];
        return Math.random() > 0.7 ? cursedClasses[Math.floor(Math.random() * cursedClasses.length)] : '';
    }

    invokeChaos() {
        this.addDebugMessage('🌪️ MANUAL CHAOS INVOCATION');
        this.increaseChaos(25);
        
        // Random effects
        const effects = [
            () => this.showCursedMessage('Reality is destabilizing...'),
            () => document.body.classList.add('chaos-mode'),
            () => this.loadScreams(),
            () => this.simulateRandomScream()
        ];
        
        effects.forEach(effect => {
            if (Math.random() > 0.5) {
                setTimeout(effect, Math.random() * 1000);
            }
        });
        
        setTimeout(() => {
            document.body.classList.remove('chaos-mode');
        }, 2000);
    }

    simulateRandomScream() {
        const randomIntensity = Math.floor(Math.random() * 100);
        const randomDuration = (Math.random() * 4).toFixed(1);
        this.saveScream(randomIntensity, randomDuration);
    }

    increaseChaos(amount) {
        this.chaosLevel = Math.min(100, this.chaosLevel + amount);
        this.chaosLevelDisplay.textContent = this.chaosLevel;
        
        if (this.chaosLevel > 75) {
            this.showCursedMessage('Maximum chaos achieved! The void is pleased.');
        }
    }

    startDecaySimulation() {
        setInterval(() => {
            this.loadScreams();
            // Slowly decrease chaos
            this.chaosLevel = Math.max(0, this.chaosLevel - 0.1);
            this.chaosLevelDisplay.textContent = Math.round(this.chaosLevel);
        }, 30000);
    }

    startChaosEngine() {
        setInterval(() => {
            if (Math.random() < 0.1) { // 10% chance every interval
                this.randomChaosEvent();
            }
        }, 10000);
    }

    randomChaosEvent() {
        const events = [
            () => this.showCursedMessage('The void is whispering...'),
            () => this.addDebugMessage('🌀 Random chaos event triggered'),
            () => this.increaseChaos(5),
            () => {
                if (this.void.children.length > 0) {
                    const randomScream = this.void.children[Math.floor(Math.random() * this.void.children.length)];
                    randomScream.classList.add('cursed-1');
                    setTimeout(() => randomScream.classList.remove('cursed-1'), 1000);
                }
            }
        ];
        
        events[Math.floor(Math.random() * events.length)]();
    }

    async checkServerHealth() {
        try {
            const response = await fetch('/api/health');
            const data = await response.json();
            this.serverStatus.textContent = data.status;
            this.serverStatus.style.color = data.status === 'mostly_working' ? '#00ff00' : '#ff4444';
        } catch (error) {
            this.serverStatus.textContent = 'UNKNOWN';
            this.serverStatus.style.color = '#ffff00';
        }
    }

    showCursedMessage(message) {
        this.popupMessage.textContent = message;
        this.cursedPopup.classList.remove('hidden');
        
        // Auto-hide after 3 seconds
        setTimeout(() => {
            this.cursedPopup.classList.add('hidden');
        }, 3000);
    }

    addDebugMessage(message) {
        const timestamp = new Date().toLocaleTimeString();
        this.debugMessages.push(`[${timestamp}] ${message}`);
        
        // Keep only last 10 messages
        if (this.debugMessages.length > 10) {
            this.debugMessages.shift();
        }
        
        this.debugLog.innerHTML = this.debugMessages.join('<br>');
        this.debugLog.scrollTop = this.debugLog.scrollHeight;
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', () => {
    new ScreamIntoTheVoid();
});

// Add some chaotic error handling for maximum cursedness
window.addEventListener('error', (e) => {
    console.log('💀 CURSED ERROR (FEATURE, NOT BUG):', e.error);
});

// Random glitch effects
setInterval(() => {
    if (Math.random() > 0.8) {
        document.body.classList.toggle('cursed-2');
        setTimeout(() => document.body.classList.toggle('cursed-2'), 100);
    }
}, 5000);