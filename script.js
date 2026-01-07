let users = {};
let currentUser = null;
let countriesData = [];

const API_BASE = 'https://695e153d2556fd22f677400c.mockapi.io/api/v1';

function fetchAPI(endpoint) {
    return fetch(`${API_BASE}/${endpoint}`)
        .then(response => {
            if (!response.ok) throw new Error(`API cavab xətası: ${response.status}`);
            return response.json();
        });
}

const authPage = document.getElementById('authPage');
const homePage = document.getElementById('homePage');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const showRegister = document.getElementById('showRegister');
const showLogin = document.getElementById('showLogin');
const logoutBtn = document.getElementById('logoutBtn');
const successMessage = document.getElementById('successMessage');

const catalogTabs = document.querySelectorAll('.catalog-tab');
const countriesSection = document.getElementById('countriesSection');
const weaponsSection = document.getElementById('weaponsSection');
const countriesGrid = document.getElementById('countriesGrid');
const countrySearch = document.getElementById('countrySearch');
const countryModal = document.getElementById('countryModal');
const closeModal = document.getElementById('closeModal');
const modalOverlay = document.getElementById('modalOverlay');
const weaponCatCards = document.querySelectorAll('.weapon-cat-card');
const categoryDetails = document.getElementById('categoryDetails');
const backToCategories = document.getElementById('backToCategories');

showRegister.addEventListener('click', e => {
    e.preventDefault();
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    clearErrors();
});

showLogin.addEventListener('click', e => {
    e.preventDefault();
    registerForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
    clearErrors();
});

registerForm.addEventListener('submit', e => {
    e.preventDefault();
    clearErrors();

    const fullname = document.getElementById('regFullname').value;
    const username = document.getElementById('regUsername').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;
    const confirmPassword = document.getElementById('regConfirmPassword').value;

    let hasError = false;

    if (users[username]) { showError('regUsernameError', '⚠️ Bu operator kodu artıq mövcuddur'); hasError = true; }
    if (password.length < 6) { showError('regPasswordError', '⚠️ Şifrə minimum 6 simvol olmalıdır'); hasError = true; }
    if (password !== confirmPassword) { showError('regConfirmError', '⚠️ Şifrələr uyğun gəlmir'); hasError = true; }

    if (!hasError) {
        users[username] = { fullname, email, password };
        showSuccess('✓ Qeydiyyat uğurla tamamlandı! İndi sistemə daxil ola bilərsiniz.');
        registerForm.reset();
        registerForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
    }
});

loginForm.addEventListener('submit', e => {
    e.preventDefault();
    clearErrors();

    const username = document.getElementById('loginUsername').value;
    const password = document.getElementById('loginPassword').value;

    if (!users[username]) { showError('loginUsernameError', '⚠️ Operator kodu sistemdə tapılmadı'); return; }
    if (users[username].password !== password) { showError('loginPasswordError', '⚠️ Yanlış şifrə. Giriş rədd edildi.'); return; }

    currentUser = users[username];
    authPage.classList.add('hidden');
    homePage.classList.remove('hidden');
    document.getElementById('currentUser').textContent = '👨‍✈️ ' + currentUser.fullname;

    loadCountries(); 
});

logoutBtn.addEventListener('click', () => {
    currentUser = null;
    authPage.classList.remove('hidden');
    homePage.classList.add('hidden');
    loginForm.reset();
});

function showError(elementId, message) {
    const el = document.getElementById(elementId);
    el.textContent = message;
    el.style.display = 'block';
}

function clearErrors() {
    document.querySelectorAll('.error-msg').forEach(el => { el.style.display = 'none'; el.textContent = ''; });
    successMessage.style.display = 'none';
}

function showSuccess(message) {
    successMessage.textContent = message;
    successMessage.style.display = 'block';
    setTimeout(() => { successMessage.style.display = 'none'; }, 3000);
}

catalogTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        catalogTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');

        if (tab.dataset.catalog === 'countries') { countriesSection.classList.remove('hidden'); weaponsSection.classList.add('hidden'); }
        else { countriesSection.classList.add('hidden'); weaponsSection.classList.remove('hidden'); }
    });
});

function loadCountries() {
    countriesGrid.innerHTML = '<div class="loader">⚙️ Məlumatlar yüklənir...</div>';
    fetchAPI('countries')
        .then(data => {
            countriesData = data.sort((a,b) => a.name.localeCompare(b.name));
            displayCountries(countriesData);
        })
        .catch(err => {
            console.error(err);
            countriesGrid.innerHTML = `<div class="loader">⚠️ Məlumat yüklənmədi: ${err.message}</div>`;
        });
}

function displayCountries(countries) {
    if (!countries.length) { countriesGrid.innerHTML = '<div class="loader">🔍 Heç bir nəticə tapılmadı</div>'; return; }
    countriesGrid.innerHTML = '';
    countries.forEach(c => countriesGrid.appendChild(createCountryCard(c)));
}

function createCountryCard(country) {
    const card = document.createElement('div'); card.className = 'country-card';
    card.innerHTML = `
        <div class="country-flag">${country.flag || '🏳️'}</div>
        <div class="country-name">${country.name || 'Ad məlum deyil'}</div>
        <div class="country-stats">
            <div class="country-stat"><span>Əhali:</span><span class="stat-value">${country.population ? (country.population/1000000).toFixed(1) : 'N/A'}M</span></div>
            <div class="country-stat"><span>Sahə:</span><span class="stat-value">${country.area ? (country.area/1000).toFixed(0) : 'N/A'}K km²</span></div>
            <div class="country-stat"><span>Paytaxt:</span><span class="stat-value">${country.capital || 'N/A'}</span></div>
        </div>
    `;
    card.addEventListener('click', () => showCountryModal(country));
    return card;
}

function showCountryModal(country) {
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `
        <div class="modal-header"><div class="modal-flag">${country.flag || '🏳️'}</div><h2 class="modal-country-name">${country.name || 'Ad məlum deyil'}</h2></div>
        <div class="modal-section">
            <h4>📊 ÜMUMİ MƏLUMATLAR</h4>
            <div class="modal-grid">
                <div class="modal-stat"><div class="modal-stat-label">Əhali</div><div class="modal-stat-value">${country.population ? country.population.toLocaleString() : 'N/A'}</div></div>
                <div class="modal-stat"><div class="modal-stat-label">Sahə</div><div class="modal-stat-value">${country.area ? country.area.toLocaleString() : 'N/A'} km²</div></div>
                <div class="modal-stat"><div class="modal-stat-label">Paytaxt</div><div class="modal-stat-value">${country.capital || 'N/A'}</div></div>
                <div class="modal-stat"><div class="modal-stat-label">Region</div><div class="modal-stat-value">${country.region || 'N/A'}</div></div>
            </div>
        </div>
    `;
    countryModal.classList.remove('hidden');
}

closeModal.addEventListener('click', () => countryModal.classList.add('hidden'));
modalOverlay.addEventListener('click', () => countryModal.classList.add('hidden'));

countrySearch.addEventListener('input', e => {
    const term = e.target.value.toLowerCase();
    displayCountries(countriesData.filter(c => (c.name || '').toLowerCase().includes(term)));
});

weaponCatCards.forEach(card => {
    card.addEventListener('click', () => showCategoryDetails(card.dataset.category));
});

backToCategories.addEventListener('click', () => {
    categoryDetails.classList.add('hidden');
    document.querySelector('.weapon-categories').classList.remove('hidden');
});

function showCategoryDetails(category) {
    document.querySelector('.weapon-categories').classList.add('hidden');
    categoryDetails.classList.remove('hidden');

    const titles = { tanks:'🪖 TANKLAR', aircraft:'✈️ TƏYYARƏLƏR', missiles:'🚀 RAKETLƏR', navy:'⚓ DONANMA', artillery:'💥 ARTİLLERİYA', personnel:'👨‍✈️ PERSONALLAR' };
    document.getElementById('categoryTitle').textContent = titles[category];

    const categoryGrid = document.getElementById('categoryGrid');
    categoryGrid.innerHTML = '<div class="loader">⚙️ Məlumatlar yüklənir...</div>';

    fetchAPI(category)
        .then(items => displayWeaponItems(items))
        .catch(err => {
            console.error(err);
            categoryGrid.innerHTML = `<div class="loader">⚠️ Məlumat yüklənmədi: ${err.message}</div>`;
        });
}

function displayWeaponItems(items) {
    const categoryGrid = document.getElementById('categoryGrid');
    categoryGrid.innerHTML = '';
    if (!items.length) { categoryGrid.innerHTML = '<div class="loader">🔍 Heç bir məlumat tapılmadı</div>'; return; }

    items.forEach(item => {
        const card = document.createElement('div'); card.className = 'item-card';
        let props = '';
        for (const [k,v] of Object.entries(item)) {
            if(!['id','createdAt','name'].includes(k)) props += `<p><strong>${k.charAt(0).toUpperCase()+k.slice(1)}:</strong> ${v}</p>`;
        }
        card.innerHTML = `<h4>${item.name || 'Ad məlum deyil'}</h4>${props}<p><strong>Ölkə:</strong> ${item.country || 'N/A'}</p>`;
        categoryGrid.appendChild(card);
    });
}

console.log('Hərbi Platforma sistemi başladı');
