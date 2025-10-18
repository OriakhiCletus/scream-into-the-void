const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

// Cursed database - using in-memory for Vercel (ephemeral storage)
let screams = [];

// Load initial screams or use empty array
try {
  if (fs.existsSync('screams.json')) {
    const data = fs.readFileSync('screams.json', 'utf8');
    screams = JSON.parse(data);
    console.log(`💀 Loaded ${screams.length} screams from database`);
  }
} catch (error) {
  console.log('💀 No screams database found, starting fresh');
}

// Cursed middleware - random errors for chaos
app.use((req, res, next) => {
  // 10% chance of random error
  if (Math.random() < 0.1) {
    console.log('💀 CURSED MIDDLEWARE ACTIVATED: Random chaos');
    if (Math.random() < 0.5) {
      return res.status(500).json({ error: 'Server consumed by void' });
    }
  }
  next();
});

// API Routes
app.get('/api/screams', (req, res) => {
  // Add random decay to screams
  const decayedScreams = screams.map(scream => ({
    ...scream,
    decay: Math.max(0, scream.decay - Math.floor(Math.random() * 5))
  })).filter(scream => scream.decay > 0); // Remove fully decayed screams

  // Update in-memory array
  screams = decayedScreams;

  // Return last 10 screams, newest first
  const recentScreams = decayedScreams.slice(-10).reverse();
  res.json(recentScreams);
});

app.post('/api/scream', (req, res) => {
  const { intensity, duration } = req.body;
  
  // Cursed validation - sometimes accept invalid data
  if (Math.random() < 0.8) { // 80% chance of proper validation
    if (!intensity || intensity < 0 || intensity > 100) {
      return res.status(400).json({ 
        error: 'Scream intensity must be between 0-100%',
        cursed: 'But sometimes we accept chaos anyway...'
      });
    }
  }

  const newScream = {
    id: Date.now() + Math.random(),
    intensity: intensity || Math.floor(Math.random() * 100),
    duration: duration || (Math.random() * 5).toFixed(1),
    timestamp: new Date().toISOString(),
    decay: Math.floor(Math.random() * 30 + 70) // Start with 70-100% decay
  };

  screams.push(newScream);
  
  // Keep only last 50 screams to prevent memory issues
  if (screams.length > 50) {
    screams = screams.slice(-50);
  }

  // Try to persist to file (will work on local but not on Vercel)
  try {
    fs.writeFileSync('screams.json', JSON.stringify(screams));
  } catch (error) {
    // Silently fail - this is expected on Vercel
    console.log('💀 Database write failed (expected on Vercel)');
  }

  // Sometimes return cursed responses
  if (Math.random() < 0.2) { // 20% chance of cursed response
    res.json({ 
      status: 'success', 
      scream: newScream,
      cursed_message: 'Your scream echoed in the void... maybe'
    });
  } else {
    res.json({ status: 'success', scream: newScream });
  }
});

// Cursed API endpoint - sometimes returns random data
app.get('/api/chaos', (req, res) => {
  const chaosTypes = [
    'Scream detected in parallel dimension',
    'The void is hungry today',
    'Error: Sanity not found',
    'Screams are temporarily being converted to memes',
    'Please scream into your nearest digital device'
  ];
  
  res.json({
    message: chaosTypes[Math.floor(Math.random() * chaosTypes.length)],
    chaos_level: Math.floor(Math.random() * 100),
    recommended_action: 'Scream louder'
  });
});

// Health check endpoint (but cursed)
app.get('/api/health', (req, res) => {
  if (Math.random() < 0.3) { // 30% chance of "unhealthy"
    res.status(500).json({
      status: 'cursed',
      message: 'Server is currently on fire',
      screams_in_void: screams.length,
      chaos: Math.floor(Math.random() * 100)
    });
  } else {
    res.json({
      status: 'mostly_working',
      screams_in_void: screams.length,
      decay_rate: 'accelerating',
      chaos: Math.floor(Math.random() * 100)
    });
  }
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Vercel serverless compatible export
module.exports = app;

// Only listen locally, not on Vercel
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`💀 SCREAM SERVER RUNNING ON PORT ${PORT} 💀`);
    console.log(`🌐 http://localhost:${PORT}`);
    console.log(`📊 ${screams.length} screams loaded into the void`);
    console.log(`⚡ Cursed mode: ACTIVATED`);
  });
}