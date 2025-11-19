// Key for storing data in the browser's local storage
const STORAGE_KEY = 'instructorHoursLog';

// Load data on page load
document.addEventListener('DOMContentLoaded', () => {
    loadSessions();
    updateSummary();
});

// Function to log a new session
function logSession() {
    const dateInput = document.getElementById('session-date');
    const typeInput = document.getElementById('session-type');
    const startInput = document.getElementById('start-time');
    const endInput = document.getElementById('end-time');
    const errorDisplay = document.getElementById('error-message');

    // Basic validation
    if (!dateInput.value || !typeInput.value || !startInput.value || !endInput.value) {
        errorDisplay.textContent = 'Please fill out all fields.';
        errorDisplay.classList.remove('hidden');
        return;
    }

    const start = new Date(`${dateInput.value}T${startInput.value}`);
    const end = new Date(`${dateInput.value}T${endInput.value}`);
    
    // Check if end time is before start time
    if (end <= start) {
        errorDisplay.textContent = 'End time must be after the start time.';
        errorDisplay.classList.remove('hidden');
        return;
    }
    
    // Clear error message if validation passes
    errorDisplay.classList.add('hidden');

    // Calculate duration in milliseconds
    const durationMs = end - start;
    // Convert to hours (1000ms * 60s * 60min)
    const durationHours = durationMs / (1000 * 60 * 60);

    const session = {
        date: dateInput.value,
        type: typeInput.value,
        start: startInput.value,
        end: endInput.value,
        duration: durationHours
    };

    saveSession(session);
    loadSessions(); // Re-render the log
    updateSummary(); // Re-calculate totals

    // Clear form inputs
    dateInput.value = '';
    typeInput.value = '';
    startInput.value = '';
    endInput.value = '';
}

// Function to save a session to Local Storage
function saveSession(session) {
    let sessions = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    sessions.push(session);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

// Function to load all sessions and render the log list
function loadSessions() {
    const sessions = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const logList = document.getElementById('log-list');
    logList.innerHTML = ''; // Clear existing list

    sessions.forEach((session, index) => {
        const listItem = document.createElement('li');
        const durationFormatted = session.duration.toFixed(2);
        
        const typeDisplay = session.type === 'instructional' ? 'Instructional' : 'Non-Instructional';
        
        listItem.innerHTML = `
            <span>
                **${new Date(session.date).toLocaleDateString()}** | 
                ${session.start} - ${session.end} 
            </span>
            <span class="${session.type}">
                ${typeDisplay}: **${durationFormatted}** hrs
            </span>
        `;
        
        logList.appendChild(listItem);
    });
}

// Function to calculate and update the total hours summary
function updateSummary() {
    const sessions = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    let totalInstructional = 0;
    let totalNonInstructional = 0;

    sessions.forEach(session => {
        if (session.type === 'instructional') {
            totalInstructional += session.duration;
        } else if (session.type === 'non-instructional') {
            totalNonInstructional += session.duration;
        }
    });

    document.getElementById('total-instructional').textContent = totalInstructional.toFixed(2) + ' hours';
    document.getElementById('total-non-instructional').textContent = totalNonInstructional.toFixed(2) + ' hours';
}

// Function to clear all data
function clearAllData() {
    if (confirm('Are you sure you want to clear ALL logged data? This cannot be undone.')) {
        localStorage.removeItem(STORAGE_KEY);
        loadSessions(); // Clear the list display
        updateSummary(); // Reset the totals to 0
    }
}
