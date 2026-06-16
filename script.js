document.addEventListener("DOMContentLoaded", () => {
  /* ════════════ 1. NAVIGATION & GENERAL ════════════ */
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  const navLinkItems = document.querySelectorAll(".nav-links a");

  // Mobile menu toggle
  navToggle.addEventListener("click", () => {
    navLinks.classList.toggle("active");
  });

  // Close nav on click of any link
  navLinkItems.forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("active");
    });
  });

  /* ════════════ AUDIO SYNTHESIZER (Web Audio API) ════════════ */
  // Safely initialize Web Audio Context on first user interaction
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
  }

  // Soft bubble pop synthesizer sound
  function playPopSound() {
    try {
      initAudio();
      if (!audioCtx) return;
      
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = "sine";
      // Quick pitch sweep up
      osc.frequency.setValueAtTime(120, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.08);
      
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
      console.warn("Audio Context not supported or allowed yet", e);
    }
  }

  // Chime chord reward sound
  function playChimeSound() {
    try {
      initAudio();
      if (!audioCtx) return;

      const now = audioCtx.currentTime;
      // Synthesize a nice clean major triad (C5, E5, G5)
      const freqs = [523.25, 659.25, 783.99]; 
      
      freqs.forEach((freq, index) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + index * 0.05); // slight delay for arpeggio
        
        gain.gain.setValueAtTime(0.15, now + index * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.005, now + index * 0.05 + 0.6);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start(now + index * 0.05);
        osc.stop(now + index * 0.05 + 0.65);
      });
    } catch (e) {
      console.warn("Audio Context error", e);
    }
  }

  // Audio trigger on button clicks to initialize audio context
  document.addEventListener("click", () => {
    initAudio();
  }, { once: true });


  /* ════════════ 2. FLOATING BACKGROUND PARTICLES ════════════ */
  const bgParticles = document.getElementById("bg-particles");
  const heartEmojis = ["❤️", "💖", "💕", "💗", "🌸", "✨"];

  function spawnBgParticle() {
    if (!bgParticles) return;
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
    
    // Randomize initial horizontal positions
    const startX = Math.random() * 100;
    particle.style.left = `${startX}vw`;
    
    // Randomize size, rotation, path divergence, and duration
    const scale = 0.5 + Math.random() * 1.2;
    const rot = 180 + Math.random() * 360;
    const xEnd = (Math.random() - 0.5) * 200; // float left or right
    const duration = 6 + Math.random() * 6; // 6s to 12s
    
    particle.style.setProperty("--scale", scale);
    particle.style.setProperty("--rot", `${rot}deg`);
    particle.style.setProperty("--x-end", `${xEnd}px`);
    particle.style.animationDuration = `${duration}s`;
    particle.style.fontSize = `${14 + Math.random() * 16}px`;

    bgParticles.appendChild(particle);

    // Remove particle when animation ends
    setTimeout(() => {
      particle.remove();
    }, duration * 1000);
  }

  // Start spawning particles
  setInterval(spawnBgParticle, 450);


  /* ════════════ 3. CUSTOM HEART TRAIL CURSOR ════════════ */
  const heartTrail = document.getElementById("heart-trail");
  let lastTrailSpawn = 0;

  window.addEventListener("mousemove", (e) => {
    const now = Date.now();
    if (now - lastTrailSpawn < 60) return; // limit spawning rate
    lastTrailSpawn = now;

    if (!heartTrail) return;

    const trailHeart = document.createElement("span");
    trailHeart.className = "trail-heart";
    trailHeart.textContent = heartEmojis[Math.floor(Math.random() * 3)]; // choose romantic hearts
    
    // Position at mouse coords
    trailHeart.style.left = `${e.clientX}px`;
    trailHeart.style.top = `${e.clientY}px`;
    
    // Randomize font size slightly
    trailHeart.style.fontSize = `${10 + Math.random() * 12}px`;

    heartTrail.appendChild(trailHeart);

    setTimeout(() => {
      trailHeart.remove();
    }, 1000);
  });


  /* ════════════ 4. SPIN THE WHEEL ════════════ */
  const canvas = document.getElementById("wheel-canvas");
  const spinBtn = document.getElementById("spin-btn");
  const wheelResult = document.getElementById("wheel-result");
  const wheelResultText = document.getElementById("wheel-result-text");

  const dateIdeas = [
    "Movie Night 🍿",
    "Fancy Dinner 🕯️",
    "Picnic in the Park 🧺",
    "Arcade Adventure 🎮",
    "Stargazing Trip 🌌",
    "Baking Session 🧁",
    "Spa Day at Home 🧖‍♀️",
    "Road Trip 🚗"
  ];

  const sectorColors = [
    "#ff6584", // accent-pink
    "#ffb4a2", // accent-peach
    "#e2c0e8", // accent-lavender
    "#ffcad4", // light pink
    "#fbc4cb", // soft pink
    "#f8ad9d", // warm coral
    "#fbc5b1", // light peach
    "#d8b2d1"  // soft lilac
  ];

  let currentAngle = 0;
  let isSpinning = false;

  if (canvas) {
    const ctx = canvas.getContext("2d");
    const sectorsCount = dateIdeas.length;
    const sectorAngle = (2 * Math.PI) / sectorsCount;

    function drawWheel() {
      const radius = canvas.width / 2;
      const center = canvas.width / 2;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < sectorsCount; i++) {
        const angle = currentAngle + i * sectorAngle;
        
        // Draw sector arc
        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.arc(center, center, radius - 10, angle, angle + sectorAngle);
        ctx.closePath();
        ctx.fillStyle = sectorColors[i % sectorColors.length];
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();

        // Draw Text inside sector
        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(angle + sectorAngle / 2);
        
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 15px 'Nunito', sans-serif";
        // Shadow for premium look
        ctx.shadowColor = "rgba(0, 0, 0, 0.2)";
        ctx.shadowBlur = 4;
        
        ctx.fillText(dateIdeas[i], radius - 25, 0);
        ctx.restore();
      }

      // Center Hub
      ctx.beginPath();
      ctx.arc(center, center, 35, 0, 2 * Math.PI);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#ff6584";
      ctx.stroke();

      // Tiny heart in the hub
      ctx.fillStyle = "#ff6584";
      ctx.font = "20px 'Nunito', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("❤️", center, center);
    }

    // Initial draw
    drawWheel();

    function spin() {
      if (isSpinning) return;
      isSpinning = true;
      spinBtn.disabled = true;
      wheelResult.classList.add("hidden");

      // Random target spin distance
      const minRotations = 5;
      const maxRotations = 10;
      const totalSpinAngle = (minRotations + Math.random() * (maxRotations - minRotations)) * 2 * Math.PI;
      
      const duration = 4000; // 4 seconds spin
      const start = performance.now();
      const startAngle = currentAngle;

      function animateSpin(timestamp) {
        const elapsed = timestamp - start;
        const progress = Math.min(elapsed / duration, 1);

        // Ease-out cubic formula
        const easeOut = 1 - Math.pow(1 - progress, 3);
        currentAngle = startAngle + easeOut * totalSpinAngle;

        drawWheel();

        // Make ticking sound at intervals as sectors pass
        // Calculate which sector the pointer is on
        const currentSectorIndex = Math.floor(
          (sectorsCount - ((currentAngle * (180 / Math.PI)) % 360) / (360 / sectorsCount)) % sectorsCount
        );

        if (progress < 1) {
          requestAnimationFrame(animateSpin);
        } else {
          isSpinning = false;
          spinBtn.disabled = false;

          // Determine selected date idea
          // The pointer points downwards at the top (angle -Math.PI / 2)
          // Adjust calculation for correct sector indexing
          const normalizedAngle = (currentAngle + Math.PI / 2) % (2 * Math.PI);
          const rawSector = Math.floor((2 * Math.PI - normalizedAngle) / sectorAngle) % sectorsCount;
          const selectedSector = (rawSector + sectorsCount) % sectorsCount;

          wheelResultText.textContent = dateIdeas[selectedSector];
          wheelResult.classList.remove("hidden");

          // Play success sounds & start confetti
          playChimeSound();
          triggerShortConfetti();
        }
      }

      requestAnimationFrame(animateSpin);
    }

    spinBtn.addEventListener("click", () => {
      playPopSound();
      spin();
    });
  }


  /* ════════════ 5. POP THE BUBBLES GAME ════════════ */
  const bubbleArena = document.getElementById("bubble-arena");
  const bubblesRemaining = document.getElementById("bubbles-remaining");
  const bubbleResetBtn = document.getElementById("bubble-reset-btn");
  const bubbleMessage = document.getElementById("bubble-message");
  const bubbleMessageText = document.getElementById("bubble-message-text");
  const bubbleMessageClose = document.getElementById("bubble-message-close");

  const bubbleCompliments = [
    "Your smile lights up my whole world. 🌟",
    "You have the kindest, most beautiful heart. ❤️",
    "I love the way you laugh — it's my favorite sound. 🎵",
    "You make every ordinary moment feel magical. ✨",
    "You're my favorite adventure. 🗺️",
    "You make me want to be the best version of myself. 💫",
    "My favorite place in the world is right next to you. 🫂",
    "You have the most beautiful soul. 🌸",
    "You make my heart beat faster and slower at the same time. 💓",
    "Everything is better when I'm with you. ☀️",
    "You are my dream come true. 💍",
    "I love all your little quirks and faces you make. 😜",
    "You are my safest, warmest home. 🏡",
    "I fall in love with you more and more every single day. 📈",
    "You are my absolute everything. ♾️"
  ];

  let remainingCount = bubbleCompliments.length;

  function createBubbles() {
    if (!bubbleArena) return;
    bubbleArena.innerHTML = "";
    remainingCount = bubbleCompliments.length;
    bubblesRemaining.textContent = remainingCount;
    bubbleResetBtn.classList.add("hidden");

    // We shuffle compliments so popping is random
    const shuffled = [...bubbleCompliments].sort(() => Math.random() - 0.5);

    shuffled.forEach((compliment, index) => {
      const bubble = document.createElement("div");
      bubble.className = "bubble";
      bubble.textContent = ["🎈", "🫧", "✨", "💗", "💖", "🌸"][index % 6];
      
      // Random coordinates that avoid borders
      const top = 10 + Math.random() * 70; // 10% to 80%
      const left = 5 + Math.random() * 80; // 5% to 85%
      
      bubble.style.top = `${top}%`;
      bubble.style.left = `${left}%`;
      bubble.style.animationDelay = `${Math.random() * 2}s`;
      bubble.style.fontSize = `${16 + Math.random() * 8}px`;

      bubble.addEventListener("click", () => {
        playPopSound();
        popBubble(bubble, compliment);
      });

      bubbleArena.appendChild(bubble);
    });
  }

  function popBubble(bubbleEl, complimentText) {
    // Spawn quick pop effect particles
    createPopParticles(bubbleEl);
    
    // Remove bubble from DOM
    bubbleEl.remove();

    // Show compliment popup
    bubbleMessageText.textContent = complimentText;
    bubbleMessage.classList.remove("hidden");

    // Decrement remaining bubbles count
    remainingCount--;
    bubblesRemaining.textContent = remainingCount;

    if (remainingCount <= 0) {
      bubbleResetBtn.classList.remove("hidden");
      playChimeSound();
    }
  }

  function createPopParticles(bubbleEl) {
    const rect = bubbleEl.getBoundingClientRect();
    const arenaRect = bubbleArena.getBoundingClientRect();
    
    // Center of bubble relative to arena
    const x = rect.left - arenaRect.left + rect.width / 2;
    const y = rect.top - arenaRect.top + rect.height / 2;

    for (let i = 0; i < 8; i++) {
      const p = document.createElement("span");
      p.className = "trail-heart";
      p.textContent = "✨";
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.position = "absolute";
      
      // Random direction
      const angle = Math.random() * 2 * Math.PI;
      const speed = 20 + Math.random() * 40;
      const dx = Math.cos(angle) * speed;
      const dy = Math.sin(angle) * speed;

      bubbleArena.appendChild(p);

      p.animate([
        { transform: "translate(-50%, -50%) scale(1)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0)`, opacity: 0 }
      ], {
        duration: 600,
        easing: "ease-out"
      });

      setTimeout(() => p.remove(), 600);
    }
  }

  if (bubbleMessageClose) {
    bubbleMessageClose.addEventListener("click", () => {
      bubbleMessage.classList.add("hidden");
    });
  }

  if (bubbleResetBtn) {
    bubbleResetBtn.addEventListener("click", () => {
      createBubbles();
    });
  }

  // Initial bubble load
  createBubbles();


  /* ════════════ 6. WHY I LOVE YOU GENERATOR ════════════ */
  const loveText = document.getElementById("love-text");
  const loveBtn = document.getElementById("love-btn");
  const confettiCanvas = document.getElementById("confetti-canvas");

  const loveReasons = [
    "The way you hold my hand like you never want to let go.",
    "Your incredible kindness and how you care for everyone around you.",
    "How your eyes sparkle when you talk about something you love.",
    "The way you support and believe in me, even when I doubt myself.",
    "Your cute nose scrunch when you laugh really hard.",
    "How you make me feel safe, protected, and loved no matter what.",
    "The silly, spontaneous dances we do together in the kitchen.",
    "How you remember the tiniest details about my day.",
    "The warmth of your hugs that immediately melts away all my stress.",
    "Your passion, drive, and beautiful intellect.",
    "How you make even a simple trip to the store feel like a fun adventure.",
    "The way you love me at my worst and celebrate me at my best.",
    "Your laugh, which is hands down the sweetest music in the world.",
    "The way you make our space feel like a warm, loving home.",
    "How you always know exactly how to cheer me up when I'm down.",
    "Your patience, understanding, and open heart.",
    "The sweet morning text messages that always start my day with a smile.",
    "Your beautiful, radiant energy that lights up any room you walk into.",
    "The way we can talk for hours or just sit in comfortable, loving silence.",
    "Because you are simply and uniquely you, my perfect match. 💍"
  ];

  let currentReasonIndex = -1;

  if (loveBtn && loveText) {
    loveBtn.addEventListener("click", () => {
      playPopSound();

      // Find a random index different from current
      let newIndex = Math.floor(Math.random() * loveReasons.length);
      while (newIndex === currentReasonIndex) {
        newIndex = Math.floor(Math.random() * loveReasons.length);
      }
      currentReasonIndex = newIndex;

      // Animation class swap
      loveText.classList.remove("text-fade");
      void loveText.offsetWidth; // trigger reflow
      loveText.textContent = loveReasons[currentReasonIndex];
      loveText.classList.add("text-fade");

      // Trigger Confetti effect
      triggerConfetti();
    });
  }

  // --- Confetti Engine ---
  let confettiActive = false;
  let confettiParticles = [];
  const colors = ["#ff6584", "#ffb4a2", "#e2c0e8", "#ff4d6d", "#fff"];

  function triggerConfetti() {
    if (!confettiCanvas) return;
    const ctx = confettiCanvas.getContext("2d");
    
    // Fit canvas to parent card
    const rect = confettiCanvas.parentElement.getBoundingClientRect();
    confettiCanvas.width = rect.width;
    confettiCanvas.height = rect.height;

    // Generate confetti particles
    confettiParticles = [];
    for (let i = 0; i < 60; i++) {
      confettiParticles.push({
        x: confettiCanvas.width / 2 + (Math.random() - 0.5) * 50,
        y: confettiCanvas.height - 20,
        size: 5 + Math.random() * 7,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: (Math.random() - 0.5) * 8,
        speedY: -6 - Math.random() * 8,
        gravity: 0.25,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        opacity: 1
      });
    }

    if (!confettiActive) {
      confettiActive = true;
      updateConfetti();
    }
  }

  function triggerShortConfetti() {
    // Global fullscreen confetti trigger (used when wheel finishes spinning)
    if (!confettiCanvas) return;
    const ctx = confettiCanvas.getContext("2d");
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;

    confettiParticles = [];
    for (let i = 0; i < 80; i++) {
      confettiParticles.push({
        x: Math.random() * confettiCanvas.width,
        y: -20,
        size: 6 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        speedX: (Math.random() - 0.5) * 6,
        speedY: 2 + Math.random() * 6,
        gravity: 0.15,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 5,
        opacity: 1
      });
    }

    if (!confettiActive) {
      confettiActive = true;
      updateConfetti();
    }
  }

  function updateConfetti() {
    if (!confettiCanvas) return;
    const ctx = confettiCanvas.getContext("2d");
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    let activeCount = 0;

    confettiParticles.forEach((p) => {
      if (p.opacity <= 0) return;
      activeCount++;

      // Physics
      p.x += p.speedX;
      p.y += p.speedY;
      p.speedY += p.gravity;
      p.rotation += p.rotationSpeed;
      p.opacity -= 0.015;

      // Draw
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(p.opacity, 0);
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    });

    if (activeCount > 0) {
      requestAnimationFrame(updateConfetti);
    } else {
      confettiActive = false;
      ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }


  /* ════════════ 7. RELATIONSHIP TIMER ════════════ */
  const timerDays = document.getElementById("timer-days");
  const timerHours = document.getElementById("timer-hours");
  const timerMinutes = document.getElementById("timer-minutes");
  const timerSeconds = document.getElementById("timer-seconds");

  // Date Proposal: July 3, 2025 at 7:27 PM
  const anniversaryDate = new Date("2025-07-03T19:27:00").getTime();

  function updateAnniversaryTimer() {
    const now = new Date().getTime();
    const diff = now - anniversaryDate;

    if (diff < 0) {
      // If we are somehow before proposal date
      timerDays.textContent = "0";
      timerHours.textContent = "0";
      timerMinutes.textContent = "0";
      timerSeconds.textContent = "0";
      return;
    }

    // Time calculations
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    timerDays.textContent = days;
    timerHours.textContent = hours;
    timerMinutes.textContent = minutes;
    timerSeconds.textContent = seconds;
  }

  // Ticking updates
  setInterval(updateAnniversaryTimer, 1000);
  updateAnniversaryTimer(); // initial call


  /* ════════════ 8. MYSTERY LOVE LETTER ════════════ */
  const envelope = document.getElementById("envelope");

  if (envelope) {
    envelope.addEventListener("click", () => {
      envelope.classList.toggle("open");
      playPopSound();
    });
  }
});
