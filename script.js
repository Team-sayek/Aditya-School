// DOM elements
const chatMessages = document.getElementById('chatMessages');
const userInput = document.getElementById('userInput');
const sendButton = document.getElementById('sendButton');
const newChatButton = document.getElementById('newChatButton');
const mobileNewChatBtn = document.getElementById('mobileNewChatBtn');
const themeToggle = document.getElementById('themeToggle');
const settingsButton = document.getElementById('settingsButton');
const settingsModal = document.getElementById('settingsModal');
const closeModal = document.getElementById('closeModal');
const currentMode = document.getElementById('currentMode');
const subjectSelect = document.getElementById('subjectSelect');
const gradeButtons = document.querySelectorAll('.grade-btn');
const templateItems = document.querySelectorAll('.template-item');
const quickPromptBtns = document.querySelectorAll('.quick-prompt-btn');
const formatBtns = document.querySelectorAll('.format-btn');
const apiKeyInput = document.getElementById('apiKey');
const saveApiKeyBtn = document.getElementById('saveApiKey');

// API Configuration - Obfuscated
const keyParts = [
  'AIzaSyB3W',
  'RxsuS3v',
  'e8Bk57r',
  'vBvAAN7',
  'cAiVMWq',
  '4E'
];

// School Configuration
let SCHOOL_CONFIG = {
    currentSubject: 'general',
    currentGrade: 'middle',
    currentFormat: 'standard',
    apiKey: keyParts.join(''),
    useMock: false
};

// Chat history storage
let CHAT_HISTORY = [];

// Initialize the chat
function initChat() {
    console.log('Initializing EduNote AI...');
    
    // Load configurations
    loadTheme();
    loadSchoolConfig();
    loadChatHistory();
    
    // Set up event listeners
    sendButton.addEventListener('click', sendMessage);
    newChatButton.addEventListener('click', startNewChat);
    if (mobileNewChatBtn) mobileNewChatBtn.addEventListener('click', startNewChat);
    themeToggle.addEventListener('click', toggleTheme);
    settingsButton.addEventListener('click', openSettings);
    closeModal.addEventListener('click', closeSettings);
    saveApiKeyBtn.addEventListener('click', saveApiKey);
    
    // Subject and grade selection
    subjectSelect.addEventListener('change', updateSubject);
    gradeButtons.forEach(btn => {
        btn.addEventListener('click', () => updateGrade(btn.dataset.grade));
    });
    
    // Template items
    templateItems.forEach(item => {
        item.addEventListener('click', () => useTemplate(item.dataset.template));
    });
    
    // Quick prompts
    quickPromptBtns.forEach(btn => {
        btn.addEventListener('click', () => useQuickPrompt(btn.dataset.prompt));
    });
    
    // Format buttons
    formatBtns.forEach(btn => {
        btn.addEventListener('click', () => setFormat(btn.dataset.format));
    });
    
    // Text input handling
    userInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    userInput.addEventListener('input', autoResizeTextarea);
    
    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === settingsModal) {
            closeSettings();
        }
    });
    
    // Mobile enhancements
    initMobileFeatures();
    fixMobileScrolling();
    
    // Focus on input
    userInput.focus();
    
    console.log('EduNote AI initialized successfully');
}

// Fix mobile scrolling
function fixMobileScrolling() {
    setTimeout(() => scrollToBottom(), 500);
    window.addEventListener('load', () => setTimeout(scrollToBottom, 300));
    window.addEventListener('orientationchange', () => setTimeout(scrollToBottom, 300));
}

// Mobile features
function initMobileFeatures() {
    const viewportMeta = document.querySelector('meta[name=viewport]');
    if (viewportMeta) {
        userInput.addEventListener('focus', () => {
            viewportMeta.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=0');
        });
        
        userInput.addEventListener('blur', () => {
            viewportMeta.setAttribute('content', 'width=device-width, initial-scale=1.0');
        });
    }
    
    if ('ontouchstart' in window) {
        document.body.classList.add('touch-device');
        [sendButton, newChatButton, themeToggle, settingsButton].forEach(btn => {
            if (btn) {
                btn.style.cursor = 'pointer';
                btn.addEventListener('touchstart', function() {
                    this.style.transform = 'scale(0.95)';
                });
                btn.addEventListener('touchend', function() {
                    this.style.transform = 'scale(1)';
                });
            }
        });
    }
    
    let resizeTimeout;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            console.log('Window resized, scrolling to bottom...');
            scrollToBottom();
        }, 300);
    });
}

// Send a message
async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;
    
    addMessage(message, 'user');
    userInput.value = '';
    autoResizeTextarea();
    
    showTypingIndicator();
    
    try {
        const response = await getAIResponse(message);
        removeTypingIndicator();
        addFormattedMessage(response, 'bot');
        saveChatHistory();
    } catch (error) {
        removeTypingIndicator();
        const errorMsg = `Sorry, I'm having trouble connecting. Please try again. Error: ${error.message}`;
        addMessage(errorMsg, 'bot');
        console.error('API Error:', error);
        SCHOOL_CONFIG.useMock = true;
        saveChatHistory();
    }
}

// Get AI response with educational prompt
async function getAIResponse(message) {
    if (SCHOOL_CONFIG.useMock) {
        await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 1000));
        return generateEducationalResponse(message);
    }
    
    return await callGeminiAPI(message);
}

// Call Gemini API with educational context
async function callGeminiAPI(message) {
    const endpoints = [
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-lite:generateContent?key=${SCHOOL_CONFIG.apiKey}`,
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${SCHOOL_CONFIG.apiKey}`,
    ];
    
    // Enhanced educational prompt
    const educationalPrompt = `
You are "EduNote AI", an expert AI teaching assistant for educators. Your role is to create high-quality educational materials.

TEACHER REQUEST: "${message}"

CONTEXT:
- Subject: ${SCHOOL_CONFIG.currentSubject}
- Grade Level: ${SCHOOL_CONFIG.currentGrade}
- Format Preference: ${SCHOOL_CONFIG.currentFormat}

RESPONSE GUIDELINES:
1. Create professional, classroom-ready materials
2. Align with educational standards for the specified grade
3. Include clear learning objectives
4. Provide step-by-step instructions when appropriate
5. Use age-appropriate language and examples
6. Suggest assessment methods
7. Include differentiation strategies for diverse learners
8. Make content engaging and interactive

FORMATTING:
- Use clear headings and sections
- Use bullet points for lists
- Use tables for comparisons or schedules
- Bold important concepts
- Include estimated time for activities
- Provide printable-friendly formatting

Please create comprehensive educational materials based on the teacher's request:`;
    
    let lastError = null;
    
    for (const endpoint of endpoints) {
        try {
            console.log('Calling Gemini API for educational content...');
            
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    contents: [{parts: [{text: educationalPrompt}]}],
                    generationConfig: {
                        temperature: 0.7,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 2048,
                    },
                    safetySettings: [
                        {category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE"},
                        {category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE"},
                        {category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE"},
                        {category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE"}
                    ]
                })
            });
            
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`API error: ${response.status} - ${response.statusText}`);
            }
            
            const data = await response.json();
            if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
                return data.candidates[0].content.parts[0].text;
            } else {
                throw new Error('Unexpected API response format');
            }
            
        } catch (error) {
            console.error(`Endpoint failed:`, error);
            lastError = error;
            continue;
        }
    }
    
    throw lastError || new Error('All API endpoints failed');
}

// Generate educational mock response
function generateEducationalResponse(message) {
    const subjects = {
        math: "Mathematics",
        science: "Science",
        english: "English",
        history: "History",
        geography: "Geography",
        physics: "Physics",
        chemistry: "Chemistry",
        biology: "Biology",
        computer: "Computer Science"
    };
    
    const subjectName = subjects[SCHOOL_CONFIG.currentSubject] || SCHOOL_CONFIG.currentSubject;
    
    return `**${subjectName} Teaching Materials - ${SCHOOL_CONFIG.currentGrade.toUpperCase()} Grade**

**Learning Objectives:**
1. Students will understand key concepts
2. Students will apply knowledge through activities
3. Students will demonstrate comprehension through assessment

**Lesson Outline (45 minutes):**
1. **Introduction (10 min):** Engage students with a real-world example
2. **Direct Instruction (15 min):** Present core concepts with visual aids
3. **Guided Practice (10 min):** Collaborative problem-solving activity
4. **Independent Practice (5 min):** Worksheet or individual task
5. **Closure (5 min):** Review key takeaways and preview next lesson

**Differentiation Strategies:**
- **For struggling students:** Provide additional examples and guided support
- **For advanced students:** Offer extension activities and deeper exploration
- **For ELL students:** Use visual aids and simplified language

**Assessment Ideas:**
- Exit ticket with 3 key questions
- Quick quiz at end of lesson
- Observation during activities
- Homework assignment

**Resources Needed:**
- Whiteboard or projector
- Handouts/worksheets
- Manipulatives (if applicable)
- Technology devices

*Note: This is a sample structure. For complete, customized materials, please configure the API key in settings.*`;
}

// Add formatted message
function addFormattedMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'avatar';
    
    const avatarIcon = document.createElement('i');
    avatarIcon.className = sender === 'user' ? 'fas fa-user-tie' : 'fas fa-chalkboard-teacher';
    avatarDiv.appendChild(avatarIcon);
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content formatted-content';
    
    // Apply educational content styling
    let styledText = text;
    if (text.toLowerCase().includes('lesson plan')) {
        styledText = `<div class="lesson-plan">${formatResponseText(text)}</div>`;
    } else if (text.toLowerCase().includes('worksheet') || text.toLowerCase().includes('exercise')) {
        styledText = `<div class="worksheet">${formatResponseText(text)}</div>`;
    } else if (text.toLowerCase().includes('quiz') || text.toLowerCase().includes('question')) {
        styledText = `<div class="quiz">${formatResponseText(text)}</div>`;
    } else {
        styledText = formatResponseText(text);
    }
    
    contentDiv.innerHTML = styledText;
    
    const timestampSpan = document.createElement('span');
    timestampSpan.className = 'timestamp';
    timestampSpan.textContent = getCurrentTime();
    
    contentDiv.appendChild(timestampSpan);
    
    messageDiv.appendChild(avatarDiv);
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    
    // Add to history
    CHAT_HISTORY.push({
        text: text,
        sender: sender,
        timestamp: new Date().toISOString(),
        formatted: true,
        subject: SCHOOL_CONFIG.currentSubject,
        grade: SCHOOL_CONFIG.currentGrade
    });
    
    scrollToBottom();
}

// Add simple message
function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'avatar';
    
    const avatarIcon = document.createElement('i');
    avatarIcon.className = sender === 'user' ? 'fas fa-user-tie' : 'fas fa-chalkboard-teacher';
    avatarDiv.appendChild(avatarIcon);
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    const textParagraph = document.createElement('p');
    textParagraph.textContent = text;
    
    const timestampSpan = document.createElement('span');
    timestampSpan.className = 'timestamp';
    timestampSpan.textContent = getCurrentTime();
    
    contentDiv.appendChild(textParagraph);
    contentDiv.appendChild(timestampSpan);
    
    messageDiv.appendChild(avatarDiv);
    messageDiv.appendChild(contentDiv);
    chatMessages.appendChild(messageDiv);
    
    // Add to history
    CHAT_HISTORY.push({
        text: text,
        sender: sender,
        timestamp: new Date().toISOString(),
        formatted: false,
        subject: SCHOOL_CONFIG.currentSubject,
        grade: SCHOOL_CONFIG.currentGrade
    });
    
    scrollToBottom();
}

// Format response text
function formatResponseText(text) {
    if (!text) return '<p>No response received.</p>';
    
    let formattedText = text
        .replace(/```(\w+)?\n([\s\S]*?)```/g, '<div class="code-block"><div class="code-header">$1</div><pre><code>$2</code></pre></div>')
        .replace(/```([\s\S]*?)```/g, '<div class="code-block"><pre><code>$1</code></pre></div>')
        .replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>')
        .replace(/^### (.*$)/gim, '<h3>$1</h3>')
        .replace(/^## (.*$)/gim, '<h2>$1</h2>')
        .replace(/^# (.*$)/gim, '<h1>$1</h1>')
        .replace(/\*\*\*(.*?)\*\*\*/g, '<strong><em>$1</em></strong>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/^\s*[-*]\s+(.+)$/gim, '<li>$1</li>')
        .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br>');
    
    // Add quiz question styling
    formattedText = formattedText.replace(/(\d+\)|\d+\.)\s*(.*?)(?=\n\d+\)|\n\d+\.|$)/g, '<div class="quiz-question"><div class="question-number">$1</div><div class="question-text">$2</div></div>');
    
    if (!formattedText.includes('<h1') && !formattedText.includes('<h2') && !formattedText.includes('<div class="code-block"')) {
        formattedText = formattedText.split('\n').map(line => {
            if (line.trim() === '') return '</p><p>';
            return line;
        }).join('');
        formattedText = '<p>' + formattedText + '</p>';
    }
    
    formattedText = formattedText.replace(/<p><\/p>/g, '');
    
    return formattedText;
}

// School configuration functions
function updateSubject() {
    SCHOOL_CONFIG.currentSubject = subjectSelect.value;
    saveSchoolConfig();
    console.log(`Subject updated to: ${SCHOOL_CONFIG.currentSubject}`);
}

function updateGrade(grade) {
    SCHOOL_CONFIG.currentGrade = grade;
    gradeButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.grade === grade);
    });
    saveSchoolConfig();
    console.log(`Grade updated to: ${SCHOOL_CONFIG.currentGrade}`);
}

function setFormat(format) {
    SCHOOL_CONFIG.currentFormat = format;
    console.log(`Format set to: ${format}`);
}

function useTemplate(template) {
    const templates = {
        'lesson-plan': `Create a comprehensive 45-minute lesson plan for ${SCHOOL_CONFIG.currentSubject} suitable for ${SCHOOL_CONFIG.currentGrade} grade students. Include learning objectives, materials needed, step-by-step activities, assessment methods, and differentiation strategies.`,
        'worksheet': `Design a printable worksheet for ${SCHOOL_CONFIG.currentSubject} targeting ${SCHOOL_CONFIG.currentGrade} grade students. Include clear instructions, a variety of question types (multiple choice, short answer, matching), and an answer key. Make it engaging and age-appropriate.`,
        'quiz': `Create a 10-question quiz for ${SCHOOL_CONFIG.currentSubject} appropriate for ${SCHOOL_CONFIG.currentGrade} grade. Include different question types (true/false, multiple choice, short answer), clear scoring guidelines, and an answer key with explanations.`,
        'summary': `Write a concise chapter/section summary for ${SCHOOL_CONFIG.currentSubject} suitable for ${SCHOOL_CONFIG.currentGrade} grade students. Include key concepts, important vocabulary, main ideas, and review questions.`,
        'activity': `Design an engaging classroom activity for ${SCHOOL_CONFIG.currentSubject} that ${SCHOOL_CONFIG.currentGrade} grade students can complete in 20-30 minutes. Include objectives, materials, step-by-step instructions, and assessment criteria.`
    };
    
    userInput.value = templates[template] || '';
    userInput.focus();
    autoResizeTextarea();
}

function useQuickPrompt(prompt) {
    userInput.value = prompt;
    userInput.focus();
    autoResizeTextarea();
}

// Start new chat
function startNewChat() {
    while (chatMessages.children.length > 1) {
        chatMessages.removeChild(chatMessages.lastChild);
    }
    
    CHAT_HISTORY = [];
    localStorage.removeItem('chatHistory');
    removeTypingIndicator();
    userInput.focus();
    
    console.log('New teaching session started');
}

// Save API key
function saveApiKey() {
    const key = apiKeyInput.value.trim();
    if (key) {
        SCHOOL_CONFIG.apiKey = key;
        SCHOOL_CONFIG.useMock = false;
        localStorage.setItem('schoolConfig', JSON.stringify(SCHOOL_CONFIG));
        alert('API key saved! Enhanced AI features enabled.');
    } else {
        SCHOOL_CONFIG.useMock = true;
        localStorage.setItem('schoolConfig', JSON.stringify(SCHOOL_CONFIG));
        alert('Demo mode activated. Using sample educational content.');
    }
}

// Save school configuration
function saveSchoolConfig() {
    localStorage.setItem('schoolConfig', JSON.stringify(SCHOOL_CONFIG));
}

// Load school configuration
function loadSchoolConfig() {
    const saved = localStorage.getItem('schoolConfig');
    if (saved) {
        try {
            SCHOOL_CONFIG = { ...SCHOOL_CONFIG, ...JSON.parse(saved) };
            subjectSelect.value = SCHOOL_CONFIG.currentSubject;
            updateGrade(SCHOOL_CONFIG.currentGrade);
            apiKeyInput.value = SCHOOL_CONFIG.apiKey || '';
        } catch (e) {
            console.error('Error loading school config:', e);
        }
    }
}

// Chat history functions
function saveChatHistory() {
    try {
        localStorage.setItem('chatHistory', JSON.stringify(CHAT_HISTORY));
    } catch (error) {
        console.error('Error saving chat history:', error);
    }
}

function loadChatHistory() {
    try {
        const saved = localStorage.getItem('chatHistory');
        if (saved) {
            CHAT_HISTORY = JSON.parse(saved);
            while (chatMessages.children.length > 1) {
                chatMessages.removeChild(chatMessages.lastChild);
            }
            
            CHAT_HISTORY.forEach(msg => {
                if (msg.formatted) {
                    addFormattedMessage(msg.text, msg.sender);
                } else {
                    addMessage(msg.text, msg.sender);
                }
            });
        }
    } catch (error) {
        console.error('Error loading chat history:', error);
        CHAT_HISTORY = [];
    }
}

// Theme functions
function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme');
    const newTheme = current === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    const icon = themeToggle.querySelector('i');
    if (icon) {
        icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
    localStorage.setItem('theme', newTheme);
}

function loadTheme() {
    const saved = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', saved);
    const icon = themeToggle.querySelector('i');
    if (icon) {
        icon.className = saved === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
}

// Modal functions
function openSettings() {
    updateModeDisplay();
    settingsModal.style.display = 'flex';
}

function closeSettings() {
    settingsModal.style.display = 'none';
}

function updateModeDisplay() {
    if (currentMode) {
        currentMode.textContent = SCHOOL_CONFIG.useMock ? 
            'Demo Mode (Sample Content)' : 
            'AI Assistant Mode (Enhanced)';
        currentMode.style.color = SCHOOL_CONFIG.useMock ? 'orange' : 'green';
    }
}

// Utility functions
function getCurrentTime() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message typing-indicator';
    typingDiv.id = 'typingIndicator';
    
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'avatar';
    
    const avatarIcon = document.createElement('i');
    avatarIcon.className = 'fas fa-chalkboard-teacher';
    avatarDiv.appendChild(avatarIcon);
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    
    const dotsDiv = document.createElement('div');
    dotsDiv.className = 'typing-dots';
    
    for (let i = 0; i < 3; i++) {
        const dot = document.createElement('div');
        dot.className = 'typing-dot';
        dotsDiv.appendChild(dot);
    }
    
    contentDiv.appendChild(dotsDiv);
    typingDiv.appendChild(avatarDiv);
    typingDiv.appendChild(contentDiv);
    
    chatMessages.appendChild(typingDiv);
    scrollToBottom();
}

function removeTypingIndicator() {
    const indicator = document.getElementById('typingIndicator');
    if (indicator) indicator.remove();
}

function autoResizeTextarea() {
    userInput.style.height = 'auto';
    userInput.style.height = (userInput.scrollHeight) + 'px';
}

function scrollToBottom() {
    if (chatMessages) {
        setTimeout(() => {
            chatMessages.scrollTop = chatMessages.scrollHeight;
            const last = chatMessages.lastElementChild;
            if (last) last.scrollIntoView({ behavior: 'smooth', block: 'end' });
        }, 100);
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', initChat);