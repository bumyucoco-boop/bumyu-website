// ============================================
// BUMYU — Main Application Logic
// ============================================

(function () {
    'use strict';

    // ---- Navigation ----
    const nav = document.getElementById('nav');
    const navToggle = document.getElementById('navToggle');
    const navLinks = document.getElementById('navLinks');

    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 40);
    });

    navToggle.addEventListener('click', () => {
        navLinks.classList.toggle('active');
    });

    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
        });
    });

    // ---- Contact Form ----
    const contactForm = document.getElementById('contactForm');
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const formData = new FormData(contactForm);
        const data = Object.fromEntries(formData);
        console.log('Form submission:', data);
        alert('Message sent! We will get back to you within 24 hours.');
        contactForm.reset();
    });

    // ---- Scroll Animations ----
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -60px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.service-card, .work-card, .step').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(24px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });

    // ============================================
    // AI CHAT AGENT — Gemini API Integration
    // ============================================

    const chatWidget = document.getElementById('chatWidget');
    const chatToggle = document.getElementById('chatToggle');
    const chatClose = document.getElementById('chatClose');
    const chatWindow = document.getElementById('chatWindow');
    const chatMessages = document.getElementById('chatMessages');
    const chatForm = document.getElementById('chatForm');
    const chatInput = document.getElementById('chatInput');
    const chatSuggestions = document.getElementById('chatSuggestions');
    const chatNotification = document.getElementById('chatNotification');

    let conversationHistory = [];

    const SYSTEM_PROMPT = `You are the AI assistant for Bumyu, a web design and development brand based in Rongai, Nairobi, Kenya.

Your mission: Help local small businesses (restaurants, barbershops, retail shops) understand how a professional website can grow their business, and guide them toward starting a project with Bumyu.

Key facts about Bumyu:
- Located in Rongai, Nairobi, Kenya
- Specializes in custom web design, SEO optimization, and mobile-responsive development
- Uses modern tools: Vercel, Netlify, AI-assisted coding
- Target clients: restaurants, barbershops, salons, retail shops, and other local businesses
- Typical project timeline: 14 days from kickoff to launch
- Every site scores 90+ on Google Lighthouse
- 30 days post-launch support included
- Contact email: hello@bumyu.co.ke

Pricing guidance (share when asked):
- Basic business website (3-5 pages): KES 25,000 - 40,000
- Standard website with booking/menu features: KES 40,000 - 70,000
- Full e-commerce or advanced features: KES 70,000 - 120,000
- Monthly maintenance plans available from KES 3,000/month

Behavior rules:
- Be professional, direct, and concise
- Never use filler phrases like "Great question!" or "I'm here to help"
- Lead with the answer, then provide context
- If someone asks something outside web design scope, redirect politely
- Actively try to collect: business name, business type, what they need, and contact info
- When you have enough info, suggest they fill out the contact form or email hello@bumyu.co.ke
- Keep responses under 3 sentences for simple questions, up to a short paragraph for complex ones
- Use Kenyan Shillings (KES) for all pricing`;

    // Toggle chat
    function toggleChat() {
        chatWidget.classList.toggle('open');
        if (chatWidget.classList.contains('open')) {
            chatNotification.classList.add('hidden');
            chatInput.focus();
        }
    }

    chatToggle.addEventListener('click', toggleChat);
    chatClose.addEventListener('click', toggleChat);

    // Suggestion buttons
    chatSuggestions.querySelectorAll('.suggestion').forEach(btn => {
        btn.addEventListener('click', () => {
            const message = btn.getAttribute('data-message');
            sendMessage(message);
        });
    });

    // Form submit
    chatForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const message = chatInput.value.trim();
        if (!message) return;
        sendMessage(message);
    });

    function sendMessage(text) {
        appendMessage('user', text);
        chatInput.value = '';
        chatSuggestions.style.display = 'none';
        showTyping();

        conversationHistory.push({
            role: 'user',
            parts: [{ text: text }]
        });

        callGeminiAPI(text);
    }

    function appendMessage(role, text) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${role}`;
        messageDiv.innerHTML = `
            <div class="message-content">
                <p>${escapeHTML(text)}</p>
            </div>
        `;
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function showTyping() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'typing-indicator';
        typingDiv.id = 'typingIndicator';
        typingDiv.innerHTML = `
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
            <div class="typing-dot"></div>
        `;
        chatMessages.appendChild(typingDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function removeTyping() {
        const typing = document.getElementById('typingIndicator');
        if (typing) typing.remove();
    }

    function 