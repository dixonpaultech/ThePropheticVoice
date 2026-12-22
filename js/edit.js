const { createClient } = supabase;
const supabaseUrl = "https://ytdkhxvrclhobqfkgiet.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0ZGtoeHZyY2xob2JxZmtnaWV0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgyNTQyNDUsImV4cCI6MjA5MzgzMDI0NX0.AxLFK7VzwsueyB_1LXoYipGXb914JeaoVuD2wFZF8NY";
const supabaseClient = createClient(supabaseUrl, supabaseAnonKey);
let user;

const params = new URLSearchParams(window.location.search);
let quoteId = params.get('id') ? params.get('id') : -1;
let toggleSetting = "D";
let quoteToEdit;

const editForm = document.getElementById("editForm");
const doctrineToggle = document.getElementById('doctrineToggle');
const doctrineOrInvitation = document.getElementById('doctrineOrInvitation');
const homeButton = document.getElementById("homeButton");
const scriptureInputs = document.getElementById('scriptureInputs');
const editTitle = document.getElementById('editTitle'); 
const editYear = document.getElementById('editYear');
const editSpeaker = document.getElementById('editSpeaker');
const editPosition = document.getElementById('editPosition');
const editQuote = document.getElementById('editQuote');
const editLink = document.getElementById('editLink');
const editScriptureBtn = document.getElementById('editScriptureBtn');
const clearPage = document.getElementById('clearPage');
const editDelete = document.getElementById('editDelete');
const editMonthApril = document.getElementById('editMonthApril');
const editMonthOctober = document.getElementById('editMonthOctober');
const deleteModal = document.getElementById('deleteModal');
const deleteModalClose = document.getElementById('deleteModalClose');
const deleteModalConfirm = document.getElementById('deleteModalConfirm');
const statusMessage = document.getElementById('status-message'); 

const categories = {
    "The Godhead" : [
        "God The Father", "Jesus Christ", "The Holy Spirit", "Prayer & Worship", "Heavenly Mother"
    ], 
    "The Plan of Salvation" : [
        "Premortal Life", "Creation & The Fall", "Agency", "Mortal Life & Opposition", "Death & The Spirit World", "Resurrection & The Second Coming", "Judgment & Degrees of Glory"
    ], 
    "The Gospel of Jesus Christ" : [
        "Jesus's Earthly Ministry & Atonement", "Faith in Jesus Christ", "Repentance & Salvation", "Discipleship", "Christlike Attributes & Spiritual Gifts"
    ], 
    "The Restoration" : [
        "Dispensation & Apostasy", "The Restoration of Christ's Church", "Gathering Israel", "Church Service"
    ], 
    "Revelation & Scripture" : [
        "Prophets & Apostles", "Personal Revelation", "Scripture Study"
    ], 
    "Ordinances & Covenants" : [
        "Gospel Ordinances", "Gospel Covenants", "Proxy Temple Work", "The Covenant Path & Exaltation"
    ], 
    "Relationships & Identity" : [
        "Divine Identity & Belonging", "Marriage & Family Relationships", "Fatherhood & Motherhood"
    ], 
    "Commandments" : [
        "Love God", "Love Your Neighbor", "Sabbath Day Holy", "Tithing & Fasting", "Word of Wisdom", "Law of Chastity"
    ]
};

const categoryArray = Object.keys(categories);

function getPriority(position, date) {
    const roleMultipliers = {
        "president": 1,
        "first presidency": 3,
        "apostle": 4,
        "general authority": 10,
        "general officer": 10
    };

    const normalizedPosition = position ? position.toLowerCase().trim() : "general officer";
    const multiplier = roleMultipliers[normalizedPosition] ?? 10;

    const quoteDate = new Date(date);
    if (isNaN(quoteDate.getTime())) {
        throw new Error("Invalid date provided to getPriority.");
    }
    const talkYear = quoteDate.getFullYear();
    const talkMonth = quoteDate.getMonth() + 1;

    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    
    let anchorYear = currentYear;
    let anchorMonth = 4;

    if (currentMonth >= 10) {
        anchorMonth = 10;
    } else if (currentMonth < 4) {
        anchorMonth = 10;
        anchorYear = currentYear - 1;
    }

    const anchorTotalHalfYears = (anchorYear * 2) + (anchorMonth === 10 ? 1 : 0);
    const talkTotalHalfYears = (talkYear * 2) + (talkMonth >= 10 ? 1 : 0);
    
    let conferencesAgo = anchorTotalHalfYears - talkTotalHalfYears;
    if (conferencesAgo < 0) conferencesAgo = 0;

    const i = conferencesAgo + 1;
    return i * multiplier;
}

function createScriptureRow(value = "") {
    const row = document.createElement("div");
    row.className = "scripture-input-row";

    const input = document.createElement("input");
    input.type = "text";
    input.name = "scriptures[]";
    input.classList.add("scriptureInput");
    input.placeholder = "e.g., John 3:16";
    input.value = value;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-scripture-btn";
    removeBtn.textContent = "✕";
    removeBtn.setAttribute("aria-label", "Remove scripture");
    removeBtn.addEventListener("click", () => row.remove());

    row.appendChild(input);
    row.appendChild(removeBtn);
    scriptureInputs.appendChild(row);
}

function fillEdit() {
    scriptureInputs.innerHTML = "";
    if (quoteToEdit.scriptures) {
        quoteToEdit.scriptures
            .split(";")
            .filter(s => s.trim() !== "")
            .forEach(scripture => {
                createScriptureRow(scripture.trim());
            });
    }

    if (quoteToEdit.doctrine) {
        doctrineToggle.checked = true;
        toggleSetting = "I";
        doctrineOrInvitation.textContent = "INVITATIONS";
    } else {
        doctrineToggle.checked = false;
        toggleSetting = "D";
        doctrineOrInvitation.textContent = "DOCTRINE";
    }

    editTitle.value = quoteToEdit.title || "";
    editLink.value = quoteToEdit.link || "";

    if (quoteToEdit.date && quoteToEdit.date[5] === "0") {
        editMonthApril.checked = true;
        editMonthOctober.checked = false;
    } else {
        editMonthOctober.checked = true;
        editMonthApril.checked = false;
    }

    if (quoteToEdit.date) {
        editYear.value = quoteToEdit.date.slice(0, 4);
    }

    editSpeaker.value = quoteToEdit.speaker || "";
    editPosition.value = quoteToEdit.position || "General Officer";
    editQuote.value = quoteToEdit.quote || "";

    document.querySelectorAll(".topicCheckbox").forEach(topicCheckbox => {
        topicCheckbox.checked = (topicCheckbox.value === quoteToEdit.topic);
    });

    document.querySelectorAll("details").forEach(detail => {
        const categoryName = detail.querySelector("summary");
        if (categoryName && categoryName.textContent.trim() === quoteToEdit.category) {
            detail.open = true;
        }
    });
}

function clearEdit() {
    editForm.reset();
    document.querySelectorAll(".topicCheckbox").forEach(cb => {
        cb.checked = false;
    });
    scriptureInputs.innerHTML = "";
    doctrineToggle.checked = false;
    toggleSetting = "D";
    doctrineOrInvitation.textContent = "DOCTRINE";
    statusMessage.innerText = "";
    document.querySelectorAll("details").forEach(detail => {
        detail.open = false;
    });
}

async function findQuote() {
    const { data, error } = await supabaseClient
        .from('quotes')
        .select('*')
        .eq('id', quoteId)
        .single();
    
    if (error || !data) {
        console.error('Error fetching quote:', error?.message);
        window.location.href = 'index.html';
        return;
    }
    quoteToEdit = data;
}

async function fetchWithRetry(resource, options = {}, retries = 3) {
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 60000); 

    try {
        const response = await fetch(resource, {
            ...options,
            signal: controller.signal
        });
        clearTimeout(id);

        if (!response.ok) throw new Error('Server responded with an error');
        return await response.json();

    } catch (error) {
        clearTimeout(id);
        if (retries > 0) {
            statusMessage.innerText = `⏳ Server is waking up... Retrying (${retries} left)...`;
            return await fetchWithRetry(resource, options, retries - 1);
        }
        throw error;
    }
}

function extractMetadata(doc) {
    const rawTitle = doc.querySelector('title')?.innerText || doc.querySelector('h1')?.innerText || '';
    const cleanTitle = rawTitle.split('|')[0].split(' - ')[0].trim();
    editTitle.value = cleanTitle;

    const urlMatch = editLink.value.match(/\/general-conference\/(\d{4})\/(04|10)\//);
    if (urlMatch) {
        editYear.value = urlMatch[1];
        if (urlMatch[2] === '04') {
            editMonthApril.checked = true;
        } else {
            editMonthOctober.checked = true;
        }
    }

    let speakerFound = false;
    const jsonLdScripts = doc.querySelectorAll('script[type="application/ld+json"]');
    for (const script of jsonLdScripts) {
        try {
            const schema = JSON.parse(script.textContent);
            const authorObj = schema.mainEntity?.author || schema.author;
            const speakerName = Array.isArray(authorObj) ? authorObj[0]?.name : authorObj?.name;

            if (speakerName) {
                editSpeaker.value = speakerName.replace(/^By\s+/i, '').trim();
                speakerFound = true;
            }

            if (!urlMatch && schema.datePublished) {
                const dateObj = new Date(schema.datePublished);
                editYear.value = dateObj.getUTCFullYear();
                const month = dateObj.getUTCMonth();
                (month === 3 || month === 4) ? editMonthApril.checked = true : editMonthOctober.checked = true;
            }
        } catch (e) {}
    }

    if (!speakerFound) {
        const authorEl = doc.querySelector('.author-name, [class*="author"] p:first-child, byline');
if (authorEl) {
editSpeaker.value = authorEl.textContent.replace(/^By\s+/i, '').trim();
}
}
const roleElement = doc.querySelector('.author-role, [class*="author-role"], [class*="role"]');
let positionValue = 'General Officer';
if (roleElement) {
const roleText = roleElement.textContent.toLowerCase();
if (roleText.includes('president of the church')) {
positionValue = 'President';
} else if (roleText.includes('first presidency')) {
positionValue = 'First Presidency';
} else if (roleText.includes('apostle') || roleText.includes('apostles') || roleText.includes('twelve')) {
positionValue = 'Apostle';
}
}
editPosition.value = positionValue;
}
async function handleSubmit(event) {
event.preventDefault();
const doctrine = doctrineToggle.checked;
const title = editTitle.value.trim();
const month = document.querySelector('input[name="month"]:checked')?.value;
const year = editYear.value;
const date = `${year}-${(month == "April" ? "04-01" : "10-01")}`;
const speaker = editSpeaker.value.trim();
const position = editPosition.value;
const quote = editQuote.value.trim();
const link = editLink.value.trim();
const selectedTopics = [...document.querySelectorAll(".topicCheckbox:checked")]
.map(cb => cb.value);
if (selectedTopics.length === 0) {
alert("Please select at least one topic before saving.");
return null;
}
const scriptureList = [...document.querySelectorAll(".scriptureInput")]
.map(input => input.value.trim())
.filter(value => value !== "");
let scriptures = "";
scriptureList.forEach((scripture) => {
scriptures += scripture + ";";
});
const priority = getPriority(position, date);
const { error: deleteError } = await supabaseClient.from('quotes').delete().eq('id', quoteId);
if (deleteError) {
console.error(deleteError);
return null;
}
for (const selectedTopic of selectedTopics) {
const category = Object.keys(categories).find(key =>
categories[key].includes(selectedTopic)
);
const { error: insertError } = await supabaseClient.from('quotes').insert({
doctrine,
title,
date,
speaker,
position,
quote,
category,
topic: selectedTopic,
link,
scriptures,
priority,
});
if (insertError) {
console.error(insertError);
}
}
return selectedTopics[0];
}
function cancelEdit() {
const catIdx = quoteToEdit ? categoryArray.indexOf(quoteToEdit.category) : 0;
window.location.href = `view.html?id=${catIdx >= 0 ? catIdx : 0}`;
}
document.addEventListener('DOMContentLoaded', async () => {
    try {
        const { data: { session } } = await supabaseClient.auth.getSession();
        if (!session || !session.user) {
        window.location.href = 'index.html';
        return;
        }
        user = session.user;
        if (quoteId == -1) {
        window.location.href = 'index.html';
        return;
        }
        // 1. Populate Years BEFORE fillEdit() runs
        const currentYear = new Date().getFullYear();
        for (let year = currentYear; year >= 1970; year--) {
        const option = document.createElement("option");
        option.value = year;
        option.textContent = year;
        editYear.appendChild(option);
        }
        clearEdit();
        await findQuote();
        fillEdit();
        // 2. Morphing Hamburger Menu
        const menuTrigger = document.getElementById("userMenuTrigger");
        const menuDropdown = document.getElementById("userMenuDropdown");
        if (menuTrigger && menuDropdown) {
        menuTrigger.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = menuDropdown.classList.toggle("open");
        menuTrigger.classList.toggle("is-active", isOpen);
        menuTrigger.setAttribute("aria-expanded", isOpen);
        });
        document.addEventListener("click", (e) => {
        if (!menuDropdown.contains(e.target) && !menuTrigger.contains(e.target)) {
        menuDropdown.classList.remove("open");
        menuTrigger.classList.remove("is-active");
        menuTrigger.setAttribute("aria-expanded", "false");
        }
        });
        }
        // 3. Dark Mode Switch
        const savedTheme = localStorage.getItem("tpv-theme") || "light";
        document.documentElement.setAttribute("data-theme", savedTheme);
        const themeToggleBtn = document.getElementById("themeToggleBtn");
        const themeToggleLabel = document.getElementById("themeToggleLabel");
        const themeToggleIcon = document.getElementById("themeToggleIcon");
        function syncThemeLabel(theme) {
        if (!themeToggleLabel || !themeToggleIcon) return;
        themeToggleLabel.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
        themeToggleIcon.textContent = theme === "dark" ? "☀️" : "🌙";
        }
        syncThemeLabel(savedTheme);
        if (themeToggleBtn) {
        themeToggleBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem("tpv-theme", next);
        syncThemeLabel(next);
        });
        }
        // 4. Sign Out & Home
        const authActionBtn = document.getElementById("authActionBtn");
        if (authActionBtn) {
        authActionBtn.addEventListener("click", async () => {
        await supabaseClient.auth.signOut();
        window.location.href = "index.html";
        });
        }
        homeButton.addEventListener("click", () => {
        window.location.href = 'index.html';
        });
        // 5. Autofill from Talk Link
        editLink.addEventListener('change', async (e) => {
        const url = e.target.value;
        if (!url.includes('churchofjesuschrist.org')) return;
        statusMessage.innerText = "⏳ Connecting to autofill server...";
        statusMessage.style.color = "#d97706";
        editLink.disabled = true;
        try {
        const htmlData = await fetchWithRetry('https://conference-proxy.onrender.com/api/fetch-talk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url })
        });
        const parser = new DOMParser();
        const doc = parser.parseFromString(htmlData.html, 'text/html');
        extractMetadata(doc);
        statusMessage.innerText = "✅ Form autofilled successfully!";
        statusMessage.style.color = "var(--dark-green)";
        } catch (err) {
        console.error("Autofill failed: ", err);
        statusMessage.innerText = "❌ Connection timed out. Please try again or fill fields manually.";
        statusMessage.style.color = "var(--red)";
        } finally {
        editLink.disabled = false;
        }
        });
        // 6. Save & Redirect
        editForm.addEventListener("submit", async (e) => {
        const firstTopic = await handleSubmit(e);
        if (!firstTopic) return;
        const myCategory = Object.keys(categories).find(key => categories[key].includes(firstTopic));
        const catIdx = categoryArray.indexOf(myCategory);
        window.location.href = `view.html?id=${catIdx >= 0 ? catIdx : 0}`;
        });
        editScriptureBtn.addEventListener('click', () => {
        createScriptureRow("");
        });
        clearPage.addEventListener('click', () => {
        fillEdit(); // Resets back to original quote values
        if (menuDropdown) menuDropdown.classList.remove("open");
        if (menuTrigger) menuTrigger.classList.remove("is-active");
        });
        // 7. Delete Modal Controls
        editDelete.addEventListener('click', () => {
        deleteModal.classList.remove("hidden");
        });
        deleteModalClose.addEventListener('click', () => {
        deleteModal.classList.add("hidden");
        });
        deleteModal.addEventListener('click', (e) => {
        if (e.target === deleteModal) {
        deleteModal.classList.add("hidden");
        }
        });
        deleteModalConfirm.addEventListener('click', async () => {
        const { error } = await supabaseClient.from('quotes').delete().eq('id', quoteId);
        if (error) {
        console.error(error);
        return;
        }
        deleteModal.classList.add("hidden");
        cancelEdit();
        });
        // 8. Segmented Pill Toggle
        const segDoctrine = document.getElementById("segDoctrine");
        const segInvitations = document.getElementById("segInvitations");
        if (segDoctrine && segInvitations && doctrineToggle) {
        segDoctrine.addEventListener("click", (e) => {
        e.preventDefault();
        if (doctrineToggle.checked) {
        doctrineToggle.checked = false;
        doctrineToggle.dispatchEvent(new Event("change"));
        }
        });
        segInvitations.addEventListener("click", (e) => {
        e.preventDefault();
        if (!doctrineToggle.checked) {
        doctrineToggle.checked = true;
        doctrineToggle.dispatchEvent(new Event("change"));
        }
        });
        }
        doctrineToggle.addEventListener('change', function() {
        if (this.checked) {
        toggleSetting = "I";
        doctrineOrInvitation.textContent = "INVITATIONS";
        } else {
        toggleSetting = "D";
        doctrineOrInvitation.textContent = "DOCTRINE";
        }
        });
    } catch (error) {
        console.error('Error initializing edit page:', error);
    }
});   