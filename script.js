// DOM Elements
const noteInput = document.getElementById('noteInput');
const colorPalette = document.getElementById('colorPalette');
const postBtn = document.getElementById('postBtn');
const freedomWall = document.getElementById('freedomWall');
const usernameInput = document.getElementById('usernameInput');
const anonToggle = document.getElementById('anonToggle');

// Load stored notes and custom nickname from local storage on startup
let notesArray = JSON.parse(localStorage.getItem('freedomNotes')) || [];
usernameInput.value = localStorage.getItem('customNickname') || '';

// Automatically save the username as they type so they don't have to hit save
usernameInput.addEventListener('input', () => {
    localStorage.setItem('customNickname', usernameInput.value.trim());
});

// Function to render all notes to the screen
function displayNotes() {
    freedomWall.innerHTML = ''; // Clear current display
    
    notesArray.forEach((note, index) => {
        const noteCard = document.createElement('div');
        noteCard.classList.add('sticky-note');
        noteCard.style.backgroundColor = note.color;

        // Determine what name string to print out on the note card
        const authorDisplay = note.isAnonymous ? "Anonymous" : `By: ${note.author}`;

        noteCard.innerHTML = `
            <p class="note-text">${escapeHTML(note.text)}</p>
            <div class="note-footer">
                <span class="author-tag">${escapeHTML(authorDisplay)}</span>
                <span>${note.date}</span>
                <button class="delete-btn" onclick="deleteNote(${index})">🗑️</button>
            </div>
        `;

        freedomWall.appendChild(noteCard);
    });
}

// Function to add a brand new note to the wall
function addNote() {
    const text = noteInput.value.trim();
    const color = colorPalette.value;
    const rawName = usernameInput.value.trim();
    const isAnonymous = anonToggle.checked;

    // Validation checks
    if (text === '') {
        alert("You can't post an empty thought! Speak your mind.");
        return;
    }

    if (!isAnonymous && rawName === '') {
        alert("Please enter a Custom Display Name, or check the 'Post anonymously' box!");
        return;
    }

    // Capture standard formatting for dates
    const options = { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' };
    const dateString = new Date().toLocaleDateString('en-US', options);

    // Build the note structure with author settings
    const newNote = {
        text: text,
        color: color,
        date: dateString,
        isAnonymous: isAnonymous,
        author: isAnonymous ? "Anonymous" : rawName
    };

    notesArray.unshift(newNote); // Prepend note to show at the top/front
    localStorage.setItem('freedomNotes', JSON.stringify(notesArray)); // Store data string
    
    noteInput.value = ''; // Clean up textarea box
    displayNotes(); // Redraw UI
}

// Global scope attachment for deletion functionality
window.deleteNote = function(index) {
    notesArray.splice(index, 1);
    localStorage.setItem('freedomNotes', JSON.stringify(notesArray));
    displayNotes();
};

// Security layer against structural text injection breaks
function escapeHTML(str) {
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// System Trigger Listeners
postBtn.addEventListener('click', addNote);

noteInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        addNote();
    }
});

// Render the existing items upon browser load
displayNotes();

// --- LIVE ACTIVE MEMBERS MONITORING SYSTEM ---

const membersList = document.getElementById('membersList');
const memberCount = document.getElementById('memberCount');

function updatePresence() {
    // Read the current global registry or start a clean object
    let presenceRegistry = JSON.parse(localStorage.getItem('wallPresence')) || {};
    
    // Fall back to a default if they haven't set a custom name yet
    const myName = usernameInput.value.trim() || "Anonymous Explorer";
    
    // Timestamp our current presence state
    presenceRegistry[myName] = Date.now();
    
    // Save back to storage
    localStorage.setItem('wallPresence', JSON.stringify(presenceRegistry));
    
    renderActiveMembers(presenceRegistry);
}

function renderActiveMembers(registry) {
    const NOW = Date.now();
    const TIMEOUT_LIMIT = 10000; // 10 seconds of inactivity = offline
    let activeUsers = [];

    // Filter registry keys to find who is still active
    for (const username in registry) {
        if (NOW - registry[username] < TIMEOUT_LIMIT) {
            activeUsers.push(username);
        }
    }

    // Update the UI Panel lists
    membersList.innerHTML = '';
    activeUsers.forEach(user => {
        const li = document.createElement('li');
        li.textContent = user;
        membersList.appendChild(li);
    });

    // Update the aggregate header count number
    memberCount.textContent = activeUsers.length;
}

// 1. Fire immediately when loading up the page
updatePresence();

// 2. Loop the broadcast state every 3 seconds to stay green 
setInterval(updatePresence, 3000);