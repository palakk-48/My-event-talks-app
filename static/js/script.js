document.addEventListener('DOMContentLoaded', () => {
    // State management
    let allNotes = [];
    let activeFilter = 'all';
    let searchQuery = '';
    let selectedNote = null;

    // DOM Elements
    const refreshBtn = document.getElementById('refreshBtn');
    const refreshIcon = document.getElementById('refreshIcon');
    const syncStatus = document.getElementById('syncStatus');
    const searchInput = document.getElementById('searchInput');
    const clearSearchBtn = document.getElementById('clearSearchBtn');
    const filterChips = document.getElementById('filterChips');
    const releaseList = document.getElementById('releaseList');
    const skeletonLoader = document.getElementById('skeletonLoader');
    const errorState = document.getElementById('errorState');
    const errorMessage = document.getElementById('errorMessage');
    const emptyState = document.getElementById('emptyState');
    const retryBtn = document.getElementById('retryBtn');

    // Tweet Modal Elements
    const tweetModal = document.getElementById('tweetModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const cancelTweetBtn = document.getElementById('cancelTweetBtn');
    const submitTweetBtn = document.getElementById('submitTweetBtn');
    const tweetTextArea = document.getElementById('tweetTextArea');
    const charCounter = document.getElementById('charCounter');
    const charWarning = document.getElementById('charWarning');
    const previewTypeBadge = document.getElementById('previewTypeBadge');
    const previewDate = document.getElementById('previewDate');
    const previewTextContent = document.getElementById('previewTextContent');

    // Fetch release notes from backend API
    async function fetchReleaseNotes() {
        showLoadingState();
        try {
            const response = await fetch('/api/release-notes');
            const data = await response.json();
            
            if (data.success) {
                allNotes = data.notes;
                updateSyncTime();
                renderNotes();
                errorState.style.display = 'none';
            } else {
                showErrorState(data.error || 'Server failed to fetch release notes.');
            }
        } catch (error) {
            console.error('Fetch error:', error);
            showErrorState('Network error. Check if your Flask server is running.');
        } finally {
            hideLoadingState();
        }
    }

    // Update the sync timestamp display
    function updateSyncTime() {
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        syncStatus.textContent = `Last Synced: ${timeStr}`;
    }

    // UI State handlers
    function showLoadingState() {
        refreshBtn.classList.add('loading');
        refreshBtn.disabled = true;
        skeletonLoader.style.display = 'flex';
        releaseList.style.display = 'none';
        errorState.style.display = 'none';
        emptyState.style.display = 'none';
    }

    function hideLoadingState() {
        refreshBtn.classList.remove('loading');
        refreshBtn.disabled = false;
        skeletonLoader.style.display = 'none';
        releaseList.style.display = 'flex';
    }

    function showErrorState(msg) {
        errorMessage.textContent = msg;
        errorState.style.display = 'block';
        releaseList.style.display = 'none';
        emptyState.style.display = 'none';
    }

    // Render release notes list to DOM based on filters and search
    function renderNotes() {
        // Clear current items
        releaseList.innerHTML = '';

        // Apply filters
        let filteredNotes = allNotes.filter(note => {
            const matchesFilter = activeFilter === 'all' || note.type.toLowerCase() === activeFilter.toLowerCase();
            
            const contentToSearch = `${note.date} ${note.type} ${note.full_text}`.toLowerCase();
            const matchesSearch = contentToSearch.includes(searchQuery.toLowerCase());
            
            return matchesFilter && matchesSearch;
        });

        // Toggle Empty State
        if (filteredNotes.length === 0) {
            emptyState.style.display = 'block';
            releaseList.style.display = 'none';
            return;
        } else {
            emptyState.style.display = 'none';
            releaseList.style.display = 'flex';
        }

        // Render each note
        filteredNotes.forEach(note => {
            const card = document.createElement('article');
            card.className = `release-card type-${note.type.toLowerCase()}`;
            
            // Format card markup
            card.innerHTML = `
                <div class="card-header">
                    <div class="card-meta">
                        <span class="card-date">${note.date}</span>
                        <span class="type-tag tag-${note.type.toLowerCase()}">${note.type}</span>
                    </div>
                </div>
                <div class="card-content">
                    ${note.content}
                </div>
                <div class="card-actions">
                    <button class="btn btn-tweet-draft" data-id="${note.id}">
                        <i class="fab fa-x-twitter"></i> Share Update
                    </button>
                </div>
            `;
            
            releaseList.appendChild(card);
        });

        // Add event listeners to "Tweet Update" buttons
        document.querySelectorAll('.btn-tweet-draft').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const noteId = btn.getAttribute('data-id');
                const note = allNotes.find(n => n.id === noteId);
                if (note) {
                    openTweetComposer(note);
                }
            });
        });
    }

    // Tweet Composer Handlers
    function openTweetComposer(note) {
        selectedNote = note;
        
        // Update modal info preview
        previewDate.textContent = note.date;
        previewTypeBadge.textContent = note.type;
        previewTypeBadge.className = `preview-type-badge type-${note.type.toLowerCase()}`;
        previewTextContent.textContent = note.full_text;

        // Draft Tweet text optimization
        // Base template structure: "BigQuery Update ([Type]) - [Date]: \n\n[Summary]\n\nLink: https://cloud.google.com/bigquery/docs/release-notes #BigQuery #GCP"
        // Let's compute text lengths to prevent overflow
        const hashtag = " #BigQuery #GCP";
        const link = "\n\nhttps://cloud.google.com/bigquery/docs/release-notes";
        const header = `BigQuery Update (${note.type}) - ${note.date}:\n`;
        
        // Allowed characters for the text body: 280 - header_len - link_len - hashtag_len
        const reservedLen = header.length + link.length + hashtag.length;
        const maxBodyLen = 280 - reservedLen - 5; // offset buffer
        
        let bodyText = note.full_text;
        if (bodyText.length > maxBodyLen) {
            bodyText = bodyText.substring(0, maxBodyLen) + "...";
        }

        const draftTweet = `${header}${bodyText}${link}${hashtag}`;
        tweetTextArea.value = draftTweet;

        updateCharCount();

        // Show modal
        tweetModal.classList.add('show');
        document.body.style.overflow = 'hidden'; // Lock background scrolling
    }

    function closeTweetComposer() {
        tweetModal.classList.remove('show');
        document.body.style.overflow = '';
        selectedNote = null;
    }

    function updateCharCount() {
        const len = tweetTextArea.value.length;
        charCounter.textContent = `${len} / 280`;

        if (len > 280) {
            charCounter.className = 'char-counter over-limit';
            charWarning.style.display = 'block';
            submitTweetBtn.disabled = true;
        } else if (len > 250) {
            charCounter.className = 'char-counter near-limit';
            charWarning.style.display = 'none';
            submitTweetBtn.disabled = false;
        } else {
            charCounter.className = 'char-counter';
            charWarning.style.display = 'none';
            submitTweetBtn.disabled = false;
        }
    }

    // Submit Drafted Tweet to X
    function submitTweet() {
        const tweetText = tweetTextArea.value;
        const twitterIntentUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(tweetText)}`;
        window.open(twitterIntentUrl, '_blank');
        closeTweetComposer();
    }

    // Event Listeners for controls
    refreshBtn.addEventListener('click', fetchReleaseNotes);
    retryBtn.addEventListener('click', fetchReleaseNotes);

    // Search Box Logic
    searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        clearSearchBtn.style.display = searchQuery ? 'block' : 'none';
        renderNotes();
    });

    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchQuery = '';
        clearSearchBtn.style.display = 'none';
        searchInput.focus();
        renderNotes();
    });

    // Filter Chips logic
    filterChips.addEventListener('click', (e) => {
        const chip = e.target.closest('.chip');
        if (!chip) return;

        // Toggle Active styles
        document.querySelectorAll('.filter-chips .chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        // Update state and render
        activeFilter = chip.getAttribute('data-filter');
        renderNotes();
    });

    // Modal Control Events
    closeModalBtn.addEventListener('click', closeTweetComposer);
    cancelTweetBtn.addEventListener('click', closeTweetComposer);
    submitTweetBtn.addEventListener('click', submitTweet);
    tweetTextArea.addEventListener('input', updateCharCount);

    // Close modal on background click
    tweetModal.addEventListener('click', (e) => {
        if (e.target === tweetModal) {
            closeTweetComposer();
        }
    });

    // Close modal on Escape Key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && tweetModal.classList.contains('show')) {
            closeTweetComposer();
        }
    });

    // Init: Load Release Notes on startup
    fetchReleaseNotes();
});
