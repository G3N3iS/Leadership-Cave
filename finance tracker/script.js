// ============================================
// FINANCE TRACKER - JAVASCRIPT
// ============================================

// DATA STORAGE & STATE
let transactions = [];
let recurringTransactions = [];
let savingsGoals = [];
let customAccounts = [];
let budget = { amount: 0, threshold: 80 };
let categoryLimits = {};
let settings = { 
    currency: '₦',
    darkMode: false,
    encryption: false,
    lastBackup: 'Never'
};
let currentCurrency = '₦';
let filterState = { type: 'all', search: '', startDate: '', endDate: '', category: '', account: '' };
let editId = null;

// CATEGORIES
const categories = {
    income: [
        { name: 'Salary', keywords: ['salary', 'wage', 'pay'] },
        { name: 'Freelance', keywords: ['freelance', 'gig', 'project'] },
        { name: 'Business', keywords: ['business', 'sales', 'revenue'] },
        { name: 'Investment', keywords: ['dividend', 'interest', 'investment'] },
        { name: 'Gift', keywords: ['gift', 'bonus'] },
        { name: 'Other Income', keywords: [] }
    ],
    expense: [
        { name: 'Food & Dining', keywords: ['food', 'restaurant', 'lunch', 'dinner', 'breakfast', 'groceries'] },
        { name: 'Transport', keywords: ['uber', 'fuel', 'transport', 'bus', 'taxi'] },
        { name: 'Bills', keywords: ['electricity', 'water', 'internet', 'phone', 'bill'] },
        { name: 'Rent', keywords: ['rent', 'accommodation', 'housing'] },
        { name: 'Shopping', keywords: ['shopping', 'clothes', 'fashion'] },
        { name: 'Entertainment', keywords: ['movie', 'cinema', 'netflix', 'entertainment'] },
        { name: 'Health', keywords: ['hospital', 'doctor', 'medicine', 'pharmacy'] },
        { name: 'Education', keywords: ['school', 'course', 'book', 'tuition'] },
        { name: 'Utilities', keywords: ['gas', 'electricity', 'water'] },
        { name: 'Other Expenses', keywords: [] }
    ]
};

// ============================================
// DATA MANAGEMENT
// ============================================

function loadData() {
    try {
        const rawData = localStorage.getItem('transactions');
        const rawRecurring = localStorage.getItem('recurringTransactions');
        const rawGoals = localStorage.getItem('savingsGoals');
        const rawAccounts = localStorage.getItem('customAccounts');
        const rawBudget = localStorage.getItem('budget');
        const rawLimits = localStorage.getItem('categoryLimits');
        const rawSettings = localStorage.getItem('settings');

        transactions = rawData ? JSON.parse(rawData) : [];
        recurringTransactions = rawRecurring ? JSON.parse(rawRecurring) : [];
        savingsGoals = rawGoals ? JSON.parse(rawGoals) : [];
        customAccounts = rawAccounts ? JSON.parse(rawAccounts) : [];
        budget = rawBudget ? JSON.parse(rawBudget) : { amount: 0, threshold: 80 };
        categoryLimits = rawLimits ? JSON.parse(rawLimits) : {};
        settings = rawSettings ? JSON.parse(rawSettings) : { currency: '₦', darkMode: false, encryption: false, lastBackup: 'Never' };

        currentCurrency = settings.currency || '₦';
        const selector = document.getElementById('currencySelector');
        if (selector) selector.value = currentCurrency;
    } catch (e) {
        console.error('Error loading data:', e);
    }
}

// Initialize Lucide icons for static elements
document.addEventListener('DOMContentLoaded', () => {
    initLucideIcons();
    // ensure categories and date default
    updateCategories();
    const d = document.getElementById('date'); if (d) d.valueAsDate = new Date();
});

function saveData() {
    try {
        localStorage.setItem('transactions', JSON.stringify(transactions));
        localStorage.setItem('recurringTransactions', JSON.stringify(recurringTransactions));
        localStorage.setItem('savingsGoals', JSON.stringify(savingsGoals));
        localStorage.setItem('customAccounts', JSON.stringify(customAccounts));
        localStorage.setItem('budget', JSON.stringify(budget));
        localStorage.setItem('categoryLimits', JSON.stringify(categoryLimits));
        localStorage.setItem('settings', JSON.stringify(settings));
    } catch (e) {
        alert('Error saving data: ' + e.message);
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function formatMoney(amount) {
    return currentCurrency + amount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}

function autoCategorizarion(description, type) {
    const desc = description.toLowerCase();
    const cats = categories[type];
    
    for (let cat of cats) {
        for (let keyword of cat.keywords) {
            if (desc.includes(keyword)) return cat.name;
        }
    }
    
    return type === 'income' ? 'Other Income' : 'Other Expenses';
}

function validateTransaction(amount, date) {
    const errors = {};
    const today = new Date().toISOString().split('T')[0];

    if (!amount || amount <= 0) {
        errors.amount = '❌ Amount must be positive';
    }
    
    if (date > today) {
        errors.date = '❌ Date cannot be in the future';
    }

    return errors;
}

function showError(element, message) {
    const errorDiv = document.getElementById(element + 'Error');
    if (errorDiv) {
        errorDiv.textContent = message;
        document.getElementById(element).classList.add('form-error');
    }
}

function clearErrors() {
    document.querySelectorAll('.form-error').forEach(el => el.classList.remove('form-error'));
    document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
}

function detectDuplicate(amount, description, type, date) {
    const recentDate = new Date(date);
    recentDate.setDate(recentDate.getDate() - 1);
    
    return transactions.some(t => 
        Math.abs(t.amount - amount) < 0.01 &&
        t.description.toLowerCase() === description.toLowerCase() &&
        t.type === type &&
        new Date(t.date) >= recentDate
    );
}

// ============================================
// CURRENCY & THEME
// ============================================

function changeCurrency() {
    currentCurrency = document.getElementById('currencySelector').value;
    settings.currency = currentCurrency;
    saveData();
    updateDashboard();
    displayTransactions();
    updateBudgetDisplay();
}

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    settings.darkMode = document.body.classList.contains('dark-mode');
    saveData();
}

function loadDarkMode() {
    if (settings.darkMode) {
        document.body.classList.add('dark-mode');
    }
}

function initLucideIcons() {
    const tryCreate = () => {
        const l = window.lucide || window.Lucide || window.LucideIcons;
        if (l && typeof l.createIcons === 'function') {
            try { l.createIcons(); return true; } catch (e) { console.warn('Lucide createIcons error', e); }
        }
        return false;
    };

    if (tryCreate()) return;

    // If lucide isn't available yet, attempt to inject a known UMD build and call createIcons on load.
    if (!document.getElementById('lucide-umd-script')) {
        const s = document.createElement('script');
        s.id = 'lucide-umd-script';
        // Primary CDN
        s.src = 'https://cdn.jsdelivr.net/npm/lucide@0.291.0/dist/lucide.min.js';
        s.onload = () => { if (!tryCreate()) { /* if still not ready, try fallback CDN */ tryFallbackCDN(); } };
        s.onerror = (e) => { console.warn('Lucide primary CDN failed, trying fallback', e); tryFallbackCDN(); };
        document.head.appendChild(s);
    } else {
        // retry a few times if script is present but not yet ready
        let attempts = 0;
        const retry = setInterval(() => {
            attempts++;
            if (tryCreate() || attempts > 8) clearInterval(retry);
        }, 200);
    }
}

function tryFallbackCDN() {
    // Attempt a second CDN (unpkg) and then fallback to emoji replacement
    if (document.getElementById('lucide-umd-fallback')) return;
    const f = document.createElement('script');
    f.id = 'lucide-umd-fallback';
    f.src = 'https://unpkg.com/lucide@0.291.0/dist/lucide.min.js';
    f.onload = () => {
        // give it a moment then attempt to create icons
        setTimeout(() => { if (!window.lucide && !window.Lucide) console.warn('Lucide loaded but global not found'); if (window.lucide || window.Lucide) { try { (window.lucide||window.Lucide).createIcons(); } catch(e){ console.warn('createIcons error after fallback', e);} }
        }, 80);
    };
    f.onerror = (e) => {
        console.warn('Lucide fallback CDN failed. Falling back to emoji icons.', e);
        fallbackReplaceIconsWithEmoji();
    };
    document.head.appendChild(f);
    // also set a safety timer: if after 2s icons still not created, use emoji
    setTimeout(() => {
        const anySvg = document.querySelector('i[data-lucide] svg');
        if (!anySvg) fallbackReplaceIconsWithEmoji();
    }, 2000);
}

function fallbackReplaceIconsWithEmoji() {
    const map = {
        'plus': '➕', 'list': '📋', 'repeat': '🔁', 'target': '🎯', 'bar-chart-2': '📊',
        'bank': '🏦', 'lightbulb': '💡', 'download': '⬇️', 'settings': '⚙️', 'moon': '🌙',
        'trash-2': '🗑️', 'edit-2': '✏️', 'tag': '🏷️', 'credit-card': '💳', 'calendar': '📅'
    };
    document.querySelectorAll('i[data-lucide]').forEach(el => {
        const key = el.getAttribute('data-lucide');
        if (!key) return;
        const emoji = map[key] || '•';
        el.textContent = emoji;
        el.style.fontSize = '16px';
        el.style.lineHeight = '1';
        el.style.display = 'inline-flex';
        el.style.alignItems = 'center';
        el.style.justifyContent = 'center';
    });
}

// ============================================
// CATEGORIES MANAGEMENT
// ============================================

function updateCategories() {
    const type = document.getElementById('type').value;
    const categorySelect = document.getElementById('category');
    categorySelect.innerHTML = '';
    
    categories[type].forEach(cat => {
        const option = document.createElement('option');
        option.value = cat.name;
        option.textContent = cat.name;
        categorySelect.appendChild(option);
    });

    const recurCategory = document.getElementById('recurCategory');
    if (recurCategory) {
        recurCategory.innerHTML = '';
        categories[document.getElementById('recurType').value].forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.name;
            option.textContent = cat.name;
            recurCategory.appendChild(option);
        });
    }
}

// ============================================
// TRANSACTIONS
// ============================================

function addTransaction(e) {
    e.preventDefault();
    clearErrors();
    
    const type = document.getElementById('type').value;
    const amount = parseFloat(document.getElementById('amount').value);
    const category = document.getElementById('category').value;
    const date = document.getElementById('date').value;
    const description = document.getElementById('description').value;
    const tags = document.getElementById('tags').value.split(',').map(t => t.trim()).filter(t => t);
    const account = document.getElementById('account').value;
    const isRecurring = document.getElementById('isRecurring').checked;
    const recurrenceType = document.getElementById('recurrenceType').value;

    const errors = validateTransaction(amount, date);
    if (Object.keys(errors).length > 0) {
        Object.entries(errors).forEach(([key, msg]) => showError(key, msg));
        return;
    }

    if (detectDuplicate(amount, description, type, date)) {
        if (!confirm('⚠️ Similar transaction found. Add anyway?')) {
            return;
        }
    }

    let finalCategory = category;
    if (description && category.includes('Other')) {
        finalCategory = autoCategorizarion(description, type) || category;
    }

    if (editId) {
        // update existing
        const idx = transactions.findIndex(t => t.id === editId);
        if (idx !== -1) {
            transactions[idx] = {
                ...transactions[idx],
                type,
                amount,
                category: finalCategory,
                date,
                description,
                tags,
                account
            };
            showAlert('success', '✓ Transaction updated');
        }
        editId = null;
        const saveBtn = document.getElementById('saveTransactionBtn');
        if (saveBtn) saveBtn.textContent = 'Save Transaction';
    } else {
        const transaction = {
            id: Date.now(),
            type,
            amount,
            category: finalCategory,
            date,
            description,
            tags,
            account,
            timestamp: new Date().toISOString()
        };
        transactions.push(transaction);
    }

    if (isRecurring) {
        const recurring = {
            id: Date.now() + 1,
            ...transaction,
            recurrenceType,
            active: true
        };
        recurringTransactions.push(recurring);
    }

    saveData();
    document.getElementById('transactionForm').reset();
    document.getElementById('date').valueAsDate = new Date();
    document.getElementById('isRecurring').checked = false;
    const recurringGroup = document.getElementById('recurringGroup');
    if (recurringGroup) recurringGroup.style.display = 'none';
    
    updateDashboard();
    displayTransactions();
    checkBudgetAlerts();
    
    showAlert('success', '✓ Saved');
}

function editTransaction(id) {
    const t = transactions.find(x => x.id === id);
    if (!t) return;
    editId = id;
    document.getElementById('type').value = t.type;
    updateCategories();
    document.getElementById('amount').value = t.amount;
    document.getElementById('category').value = t.category;
    document.getElementById('date').value = t.date;
    document.getElementById('description').value = t.description || '';
    document.getElementById('tags').value = (t.tags || []).join(', ');
    document.getElementById('account').value = t.account;
    const saveBtn = document.getElementById('saveTransactionBtn');
    if (saveBtn) saveBtn.textContent = 'Update Transaction';
    switchTab('add');
}

function deleteTransaction(id) {
    if (confirm('Delete this transaction?')) {
        transactions = transactions.filter(t => t.id !== id);
        saveData();
        updateDashboard();
        displayTransactions();
        checkBudgetAlerts();
    }
}


function displayTransactions() {
    const container = document.getElementById('transactionsList');
    
    let filtered = [...transactions];

    if (filterState.type === 'income' || filterState.type === 'expense') {
        filtered = filtered.filter(t => t.type === filterState.type);
    } else if (filterState.type === 'month') {
        const now = new Date();
        filtered = filtered.filter(t => {
            const tDate = new Date(t.date);
            return tDate.getMonth() === now.getMonth() && tDate.getFullYear() === now.getFullYear();
        });
    }

    if (filterState.search) {
        filtered = filtered.filter(t => 
            t.description.toLowerCase().includes(filterState.search.toLowerCase()) ||
            t.category.toLowerCase().includes(filterState.search.toLowerCase()) ||
            t.tags.some(tag => tag.toLowerCase().includes(filterState.search.toLowerCase()))
        );
    }

    if (filterState.startDate) {
        filtered = filtered.filter(t => new Date(t.date) >= new Date(filterState.startDate));
    }

    if (filterState.endDate) {
        filtered = filtered.filter(t => new Date(t.date) <= new Date(filterState.endDate));
    }

    if (filterState.category) {
        filtered = filtered.filter(t => t.category === filterState.category);
    }

    if (filterState.account) {
        filtered = filtered.filter(t => t.account === filterState.account);
    }

    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    if (filtered.length === 0) {
        container.innerHTML = '<div class="empty-state"><h3>No transactions found</h3><p>Adjust your filters or add a new transaction</p></div>';
        if (window.lucide && typeof lucide.createIcons === 'function') lucide.createIcons();
        return;
    }
    
    container.innerHTML = filtered.map(t => `
        <div class="transaction-item">
            <div class="transaction-avatar">
                <div class="avatar-icon"><i data-lucide="credit-card"></i></div>
            </div>
            <div class="transaction-info">
                <div class="transaction-header">
                    <span class="transaction-category"><i data-lucide="tag"></i><span class="cat-text">${t.category}</span></span>
                    ${t.tags && t.tags.length > 0 ? `<div class="transaction-tags">${t.tags.map(tag => `<span class="transaction-tag">#${tag}</span>`).join('')}</div>` : ''}
                </div>
                <strong>${t.description || 'No description'}</strong>
                <div class="transaction-meta">
                    <span class="meta-item"><i data-lucide="calendar"></i>${new Date(t.date).toLocaleDateString()}</span>
                    <span class="meta-item"><i data-lucide="bank"></i>${t.account}</span>
                </div>
            </div>
            <div class="transaction-actions">
                <div class="transaction-amount ${t.type}">${t.type === 'income' ? '+' : '-'}${formatMoney(t.amount)}</div>
                <button class="edit-btn" onclick="editTransaction(${t.id})" title="Edit" aria-label="Edit"><i data-lucide="edit-2"></i></button>
                <button class="delete-btn" onclick="deleteTransaction(${t.id})" title="Delete" aria-label="Delete"><i data-lucide="trash-2"></i></button>
            </div>
        </div>
    `).join('');
    initLucideIcons();
}

function filterTransactions() {
    filterState.search = document.getElementById('searchInput')?.value || '';
    filterState.startDate = document.getElementById('filterStartDate')?.value || '';
    filterState.endDate = document.getElementById('filterEndDate')?.value || '';
    filterState.category = document.getElementById('filterCategory')?.value || '';
    filterState.account = document.getElementById('filterAccount')?.value || '';
    displayTransactions();
}

function filterByType(type) {
    filterState.type = type;
    displayTransactions();
}

function resetFilters() {
    filterState = { type: 'all', search: '', startDate: '', endDate: '', category: '', account: '' };
    document.getElementById('searchInput').value = '';
    document.getElementById('filterStartDate').value = '';
    document.getElementById('filterEndDate').value = '';
    document.getElementById('filterCategory').value = '';
    document.getElementById('filterAccount').value = '';
    displayTransactions();
}

// ============================================
// RECURRING TRANSACTIONS
// ============================================

function addRecurring() {
    const desc = document.getElementById('recurDesc').value;
    const type = document.getElementById('recurType').value;
    const amount = parseFloat(document.getElementById('recurAmount').value);
    const category = document.getElementById('recurCategory').value;
    const frequency = document.getElementById('recurFrequency').value;
    const account = document.getElementById('recurAccount').value;

    if (!desc || !amount || amount <= 0) {
        alert('❌ Please fill all fields with valid amounts');
        return;
    }

    const recurring = {
        id: Date.now(),
        description: desc,
        type,
        amount,
        category,
        frequency,
        account,
        active: true,
        createdDate: new Date().toISOString()
    };

    recurringTransactions.push(recurring);
    saveData();
    displayRecurringTransactions();
    
    document.getElementById('recurDesc').value = '';
    document.getElementById('recurAmount').value = '';
    showAlert('success', '✓ Recurring transaction added!');
}

function deleteRecurring(id) {
    if (confirm('Delete this recurring transaction?')) {
        recurringTransactions = recurringTransactions.filter(t => t.id !== id);
        saveData();
        displayRecurringTransactions();
        updateDashboard();
    }
}

function toggleRecurring(id) {
    const recurring = recurringTransactions.find(t => t.id === id);
    if (recurring) {
        recurring.active = !recurring.active;
        saveData();
        displayRecurringTransactions();
        updateDashboard();
    }
}

function displayRecurringTransactions() {
    const container = document.getElementById('recurringList');
    
    if (recurringTransactions.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No recurring transactions yet</p></div>';
        return;
    }

    container.innerHTML = recurringTransactions.map(r => `
        <div class="card">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <h4 style="margin: 0 0 8px 0;">${r.description}</h4>
                    <p style="margin: 5px 0; opacity: 0.8; font-size: 13px;">
                        ${r.type === 'income' ? '+' : '-'}${formatMoney(r.amount)} • ${r.frequency} • ${r.account}
                    </p>
                    <p style="margin: 0; opacity: 0.7; font-size: 12px;">Category: ${r.category}</p>
                </div>
                <div style="display: flex; gap: 8px;">
                    <button class="btn ${r.active ? 'btn-success' : 'btn-secondary'} btn-small" onclick="toggleRecurring(${r.id})">
                        ${r.active ? '✓ Active' : 'Paused'}
                    </button>
                    <button class="btn btn-danger btn-small" onclick="deleteRecurring(${r.id})">🗑</button>
                </div>
            </div>
        </div>
    `).join('');
}

// ============================================
// SAVINGS GOALS
// ============================================

function addSavingsGoal() {
    const name = document.getElementById('goalName').value;
    const target = parseFloat(document.getElementById('goalTarget').value);
    const current = parseFloat(document.getElementById('goalCurrent').value) || 0;
    const date = document.getElementById('goalDate').value;

    if (!name || !target || target <= 0) {
        alert('❌ Please fill all fields correctly');
        return;
    }

    const goal = {
        id: Date.now(),
        name,
        target,
        current,
        targetDate: date,
        createdDate: new Date().toISOString()
    };

    savingsGoals.push(goal);
    saveData();
    displaySavingsGoals();
    
    document.getElementById('goalName').value = '';
    document.getElementById('goalTarget').value = '';
    document.getElementById('goalCurrent').value = '';
    document.getElementById('goalDate').value = '';
    showAlert('success', '✓ Savings goal created!');
}

function deleteSavingsGoal(id) {
    if (confirm('Delete this savings goal?')) {
        savingsGoals = savingsGoals.filter(g => g.id !== id);
        saveData();
        displaySavingsGoals();
    }
}

function updateGoalProgress(id, amount) {
    const goal = savingsGoals.find(g => g.id === id);
    if (goal) {
        goal.current = Math.max(0, goal.current + parseFloat(amount));
        saveData();
        displaySavingsGoals();
        updateDashboard();
    }
}

function displaySavingsGoals() {
    const container = document.getElementById('goalsList');
    
    if (savingsGoals.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>No savings goals yet. Create one to get started!</p></div>';
        return;
    }

    container.innerHTML = savingsGoals.map(goal => {
        const percentage = (goal.current / goal.target) * 100;
        const daysLeft = goal.targetDate ? Math.floor((new Date(goal.targetDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;
        
        return `
            <div class="card">
                <h4>${goal.name}</h4>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${Math.min(percentage, 100)}%">
                        ${percentage.toFixed(1)}%
                    </div>
                </div>
                <div style="display: flex; justify-content: space-between; margin-top: 12px; font-size: 13px;">
                    <span>${formatMoney(goal.current)} / ${formatMoney(goal.target)}</span>
                    ${goal.targetDate ? `<span>Target: ${new Date(goal.targetDate).toLocaleDateString()}</span>` : ''}
                </div>
                <div style="display: flex; gap: 8px; margin-top: 12px;">
                    <input type="number" placeholder="Add amount" step="100" class="form-group" style="flex: 1; padding: 8px; border: 1px solid var(--border-light); border-radius: 6px;" id="goalAmount${goal.id}">
                    <button class="btn btn-success btn-small" onclick="updateGoalProgress(${goal.id}, document.getElementById('goalAmount${goal.id}').value)">Add</button>
                    <button class="btn btn-danger btn-small" onclick="deleteSavingsGoal(${goal.id})">🗑</button>
                </div>
            </div>
        `;
    }).join('');
}

// ============================================
// BUDGET & CATEGORY LIMITS
// ============================================

function saveBudget() {
    const amount = parseFloat(document.getElementById('budgetAmount').value);
    const threshold = parseFloat(document.getElementById('alertThreshold').value);
    
    if (!amount || amount <= 0) {
        showAlert('danger', '❌ Please enter a valid budget amount');
        return;
    }
    
    budget = { amount, threshold };
    saveData();
    showAlert('success', '✓ Budget saved successfully!');
    updateBudgetDisplay();
    checkBudgetAlerts();
}

function addCategoryLimit() {
    const category = document.getElementById('limitCategory').value;
    const amount = parseFloat(document.getElementById('limitAmount').value);

    if (!category || !amount || amount <= 0) {
        alert('❌ Please select category and enter valid amount');
        return;
    }

    categoryLimits[category] = amount;
    saveData();
    displayCategoryLimits();
    document.getElementById('limitAmount').value = '';
    showAlert('success', '✓ Category limit set!');
}

function displayCategoryLimits() {
    const container = document.getElementById('categoryLimitsList');
    
    if (Object.keys(categoryLimits).length === 0) {
        container.innerHTML = '<p style="color: var(--text-light); opacity: 0.7;">No category limits set yet</p>';
        return;
    }

    container.innerHTML = '<div style="margin-bottom: 16px;">' +
        Object.entries(categoryLimits).map(([category, limit]) => `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 10px; background: var(--gray-100); border-radius: 6px; margin-bottom: 8px;">
                <span style="font-weight: 500;">${category}: ${formatMoney(limit)}</span>
                <button class="btn btn-danger btn-small" onclick="deleteCategoryLimit('${category}')">🗑</button>
            </div>
        `).join('') +
    '</div>';
}

function deleteCategoryLimit(category) {
    delete categoryLimits[category];
    saveData();
    displayCategoryLimits();
}

function updateBudgetDisplay() {
    const budgetAmountEl = document.getElementById('budgetAmount');
    const alertThresholdEl = document.getElementById('alertThreshold');
    
    if (budgetAmountEl) budgetAmountEl.value = budget.amount || '';
    if (alertThresholdEl) alertThresholdEl.value = budget.threshold || 80;
    
    const budgetStatus = document.getElementById('budgetStatus');
    if (!budget.amount) {
        if (budgetStatus) budgetStatus.innerHTML = '<div class="empty-state"><p>Set a budget to start tracking your spending limits</p></div>';
        return;
    }
    
    const now = new Date();
    const monthExpenses = transactions
        .filter(t => {
            const tDate = new Date(t.date);
            return t.type === 'expense' && 
                   tDate.getMonth() === now.getMonth() && 
                   tDate.getFullYear() === now.getFullYear();
        })
        .reduce((sum, t) => sum + t.amount, 0);
    
    const percentage = (monthExpenses / budget.amount) * 100;
    const remaining = budget.amount - monthExpenses;
    
    let fillClass = '';
    if (percentage >= 100) fillClass = 'danger';
    else if (percentage >= budget.threshold) fillClass = 'warning';
    
    if (budgetStatus) {
        budgetStatus.innerHTML = `
            <div class="card">
                <h3>This Month's Budget</h3>
                <div style="display: flex; justify-content: space-between; margin: 12px 0; font-size: 13px;">
                    <span>Spent: ${formatMoney(monthExpenses)}</span>
                    <span>Budget: ${formatMoney(budget.amount)}</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill ${fillClass}" style="width: ${Math.min(percentage, 100)}%">
                        ${percentage.toFixed(1)}%
                    </div>
                </div>
                <div style="text-align: center; margin-top: 12px; font-size: 16px; font-weight: 700;">
                    ${remaining >= 0 ? 
                        `${formatMoney(remaining)} remaining` : 
                        `<span style="color: var(--danger);">${formatMoney(Math.abs(remaining))} over budget!</span>`
                    }
                </div>
            </div>
        `;
    }

    displayCategoryLimitStatus();
}

function displayCategoryLimitStatus() {
    const now = new Date();
    const categorySpending = {};
    
    transactions
        .filter(t => {
            const tDate = new Date(t.date);
            return t.type === 'expense' &&
                   tDate.getMonth() === now.getMonth() && 
                   tDate.getFullYear() === now.getFullYear();
        })
        .forEach(t => {
            categorySpending[t.category] = (categorySpending[t.category] || 0) + t.amount;
        });

    const budgetDiv = document.getElementById('budgetStatus');
    if (!budgetDiv) return;

    let statusHTML = '<h3 style="margin-top: 24px;">Category Limits</h3>';

    Object.entries(categoryLimits).forEach(([category, limit]) => {
        const spent = categorySpending[category] || 0;
        const percentage = (spent / limit) * 100;
        let statusColor = 'var(--success)';
        let statusText = '✓ OK';

        if (percentage >= 100) {
            statusColor = 'var(--danger)';
            statusText = '⚠ Over';
        } else if (percentage >= 80) {
            statusColor = 'var(--warning)';
            statusText = '⚡ Warning';
        }

        statusHTML += `
            <div class="card" style="margin-top: 12px;">
                <div style="display: flex; justify-content: space-between;">
                    <strong>${category}</strong>
                    <span style="color: ${statusColor}; font-weight: 600;">${statusText}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin: 10px 0; font-size: 12px;">
                    <span>${formatMoney(spent)} / ${formatMoney(limit)}</span>
                    <span>${percentage.toFixed(1)}%</span>
                </div>
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${Math.min(percentage, 100)}%; background: ${statusColor};"></div>
                </div>
            </div>
        `;
    });

    if (Object.keys(categoryLimits).length > 0) {
        budgetDiv.innerHTML += statusHTML;
    }
}

function checkBudgetAlerts() {
    if (!budget.amount) return;
    
    const now = new Date();
    const monthExpenses = transactions
        .filter(t => {
            const tDate = new Date(t.date);
            return t.type === 'expense' && 
                   tDate.getMonth() === now.getMonth() && 
                   tDate.getFullYear() === now.getFullYear();
        })
        .reduce((sum, t) => sum + t.amount, 0);
    
    const percentage = (monthExpenses / budget.amount) * 100;
    const alertsDiv = document.getElementById('alerts');
    
    if (percentage >= 100) {
        showAlert('danger', `⚠️ Budget Exceeded! You've spent ${formatMoney(monthExpenses)}, which is ${percentage.toFixed(1)}% of your ${formatMoney(budget.amount)} budget.`);
    } else if (percentage >= budget.threshold) {
        showAlert('warning', `⚡ Budget Warning! You've used ${percentage.toFixed(1)}% of your budget. ${formatMoney(budget.amount - monthExpenses)} remaining.`);
    } else if (percentage >= 50) {
        showAlert('success', `✓ On Track! You've spent ${percentage.toFixed(1)}% of your budget.`);
    }
}

// ============================================
// ACCOUNTS
// ============================================

function addCustomAccount() {
    const name = document.getElementById('newAccountName').value;
    const balance = parseFloat(document.getElementById('newAccountBalance').value) || 0;

    if (!name) {
        alert('❌ Please enter account name');
        return;
    }

    customAccounts.push({ name, balance, createdDate: new Date().toISOString() });
    saveData();
    displayAccounts();
    document.getElementById('newAccountName').value = '';
    document.getElementById('newAccountBalance').value = '';
    showAlert('success', '✓ Account created!');
}

function displayAccounts() {
    const container = document.getElementById('accountsList');
    const allAccounts = ['Main', 'Savings', 'Investment', 'Credit Card', ...customAccounts.map(a => a.name)];
    
    const balances = {};
    allAccounts.forEach(acc => {
        balances[acc] = transactions
            .filter(t => t.account === acc)
            .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);
    });

    container.innerHTML = '<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">' +
        allAccounts.map(acc => `
            <div class="card" style="margin: 0;">
                <h4 style="margin: 0 0 12px 0;">${acc}</h4>
                <div style="font-size: 20px; font-weight: 700; color: var(--primary); margin: 12px 0;">
                    ${formatMoney(balances[acc] || 0)}
                </div>
                ${customAccounts.some(a => a.name === acc) ? 
                    `<button class="btn btn-danger btn-small" style="margin-top: 12px;" onclick="deleteCustomAccount('${acc}')">Remove</button>` : ''}
            </div>
        `).join('') +
    '</div>';
}

function deleteCustomAccount(name) {
    if (confirm(`Delete account ${name}?`)) {
        customAccounts = customAccounts.filter(a => a.name !== name);
        saveData();
        displayAccounts();
    }
}

// ============================================
// DASHBOARD
// ============================================

function updateDashboard() {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    let monthIncome = 0;
    let monthExpenses = 0;
    let totalIncome = 0;
    let totalExpenses = 0;
    
    transactions.forEach(t => {
        const tDate = new Date(t.date);
        const isCurrentMonth = tDate.getMonth() === currentMonth && tDate.getFullYear() === currentYear;
        
        if (t.type === 'income') {
            totalIncome += t.amount;
            if (isCurrentMonth) monthIncome += t.amount;
        } else {
            totalExpenses += t.amount;
            if (isCurrentMonth) monthExpenses += t.amount;
        }
    });
    
    const netWorth = totalIncome - totalExpenses;
    const savingsRate = monthIncome > 0 ? ((monthIncome - monthExpenses) / monthIncome * 100) : 0;
    
    const totalIncomeEl = document.getElementById('totalIncome');
    const totalExpensesEl = document.getElementById('totalExpenses');
    const netWorthEl = document.getElementById('netWorth');
    const savingsRateEl = document.getElementById('savingsRate');
    
    if (totalIncomeEl) totalIncomeEl.textContent = formatMoney(monthIncome);
    if (totalExpensesEl) totalExpensesEl.textContent = formatMoney(monthExpenses);
    if (netWorthEl) netWorthEl.textContent = formatMoney(netWorth);
    if (savingsRateEl) savingsRateEl.textContent = savingsRate.toFixed(1) + '%';
}

// ============================================
// CHARTS
// ============================================

function updateCharts() {
    updateTrendChart();
    updateCategoryChart();
    updateNetworthChart();
    updateIncomeChart();
}

function updateTrendChart() {
    const canvas = document.getElementById('trendChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const months = [];
    const incomeData = [];
    const expenseData = [];
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const month = date.toLocaleString('default', { month: 'short' });
        months.push(month);
        
        const monthIncome = transactions
            .filter(t => {
                const tDate = new Date(t.date);
                return t.type === 'income' && 
                       tDate.getMonth() === date.getMonth() && 
                       tDate.getFullYear() === date.getFullYear();
            })
            .reduce((sum, t) => sum + t.amount, 0);
        
        const monthExpense = transactions
            .filter(t => {
                const tDate = new Date(t.date);
                return t.type === 'expense' && 
                       tDate.getMonth() === date.getMonth() && 
                       tDate.getFullYear() === date.getFullYear();
            })
            .reduce((sum, t) => sum + t.amount, 0);
        
        incomeData.push(monthIncome);
        expenseData.push(monthExpense);
    }
    
    if (window.trendChartInstance) {
        window.trendChartInstance.destroy();
    }
    
    window.trendChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Income',
                data: incomeData,
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4,
                fill: true
            }, {
                label: 'Expenses',
                data: expenseData,
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'top',
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function updateCategoryChart() {
    const canvas = document.getElementById('categoryChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    const categoryTotals = {};
    transactions
        .filter(t => t.type === 'expense')
        .forEach(t => {
            categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
        });
    
    const labels = Object.keys(categoryTotals);
    const data = Object.values(categoryTotals);
    
    if (window.categoryChartInstance) {
        window.categoryChartInstance.destroy();
    }
    
    window.categoryChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: [
                    '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
                    '#ec4899', '#f43f5e', '#f97316', '#fb923c'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'right',
                }
            }
        }
    });
}

function updateNetworthChart() {
    const canvas = document.getElementById('networthChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    const months = [];
    const networthData = [];
    let runningTotal = 0;
    
    for (let i = 5; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const month = date.toLocaleString('default', { month: 'short' });
        months.push(month);
        
        const monthNet = transactions
            .filter(t => {
                const tDate = new Date(t.date);
                return tDate.getMonth() === date.getMonth() && 
                       tDate.getFullYear() === date.getFullYear();
            })
            .reduce((sum, t) => {
                return sum + (t.type === 'income' ? t.amount : -t.amount);
            }, 0);
        
        runningTotal += monthNet;
        networthData.push(runningTotal);
    }
    
    if (window.networthChartInstance) {
        window.networthChartInstance.destroy();
    }
    
    window.networthChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: months,
            datasets: [{
                label: 'Net Worth',
                data: networthData,
                backgroundColor: 'rgba(99, 102, 241, 0.8)',
                borderColor: '#6366f1',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function updateIncomeChart() {
    const canvas = document.getElementById('incomeChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    
    const incomeTotals = {};
    transactions
        .filter(t => t.type === 'income')
        .forEach(t => {
            incomeTotals[t.category] = (incomeTotals[t.category] || 0) + t.amount;
        });
    
    const labels = Object.keys(incomeTotals);
    const data = Object.values(incomeTotals);
    
    if (window.incomeChartInstance) {
        window.incomeChartInstance.destroy();
    }
    
    window.incomeChartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: [
                    '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
                    '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7'
                ]
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'right',
                }
            }
        }
    });
}

// ============================================
// TAB SWITCHING
// ============================================

function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    
    event.target.classList.add('active');
    const tabEl = document.getElementById(tabName + 'Tab');
    if (tabEl) tabEl.classList.add('active');
    
    if (tabName === 'trends') {
        updateCharts();
    } else if (tabName === 'budget') {
        updateBudgetDisplay();
        displayCategoryLimits();
    } else if (tabName === 'recurring') {
        displayRecurringTransactions();
    } else if (tabName === 'goals') {
        displaySavingsGoals();
    } else if (tabName === 'accounts') {
        displayAccounts();
    } else if (tabName === 'transactions') {
        displayTransactions();
    }
}

// ============================================
// ALERTS
// ============================================

function showAlert(type, message) {
    const alertsDiv = document.getElementById('alerts');
    if (!alertsDiv) return;

    const alertEl = document.createElement('div');
    alertEl.className = `alert alert-${type}`;
    alertEl.innerHTML = message;

    alertsDiv.innerHTML = '';
    alertsDiv.appendChild(alertEl);

    setTimeout(() => {
        alertEl.remove();
    }, 5000);
}

// ============================================
// SETTINGS & EXPORT
// ============================================

function saveSettings() {
    settings.currency = document.getElementById('defaultCurrency')?.value || settings.currency;
    settings.encryption = document.getElementById('enableEncryption')?.checked || false;
    saveData();
    showAlert('success', '✓ Settings saved!');
}

function exportData() {
    const backup = {
        transactions,
        recurringTransactions,
        savingsGoals,
        customAccounts,
        budget,
        categoryLimits,
        timestamp: new Date().toISOString()
    };

    const dataStr = JSON.stringify(backup, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `finance-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
}

function exportCSV() {
    const headers = ['Date', 'Type', 'Category', 'Amount', 'Description', 'Account', 'Tags'];
    const rows = transactions.map(t => [
        t.date,
        t.type,
        t.category,
        t.amount,
        t.description || '',
        t.account || 'Main',
        (t.tags || []).join(';')
    ]);
    
    let csv = headers.join(',') + '\n';
    rows.forEach(row => {
        csv += row.map(cell => `"${cell}"`).join(',') + '\n';
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `transactions-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
}

function importData() {
    const fileInput = document.getElementById('importFile');
    const file = fileInput.files[0];
    
    if (!file) {
        alert('❌ Please select a file first');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            if (confirm('This will merge the imported data with your existing data. Continue?')) {
                transactions = [...transactions, ...(data.transactions || [])];
                recurringTransactions = [...recurringTransactions, ...(data.recurringTransactions || [])];
                savingsGoals = [...savingsGoals, ...(data.savingsGoals || [])];
                customAccounts = [...customAccounts, ...(data.customAccounts || [])];
                
                if (data.budget) budget = data.budget;
                if (data.categoryLimits) categoryLimits = { ...categoryLimits, ...data.categoryLimits };
                
                saveData();
                
                updateDashboard();
                displayTransactions();
                displayRecurringTransactions();
                displaySavingsGoals();
                displayAccounts();
                checkBudgetAlerts();
                
                showAlert('success', '✓ Data imported successfully!');
            }
        } catch (error) {
            alert('❌ Error importing file. Please make sure it\'s a valid backup file.');
        }
    };
    reader.readAsText(file);
}

function clearAllData() {
    if (confirm('⚠️ Are you SURE? This will delete ALL data!')) {
        if (confirm('Final confirmation: Delete everything?')) {
            localStorage.removeItem('transactions');
            localStorage.removeItem('recurringTransactions');
            localStorage.removeItem('savingsGoals');
            localStorage.removeItem('customAccounts');
            localStorage.removeItem('budget');
            localStorage.removeItem('categoryLimits');
            
            transactions = [];
            recurringTransactions = [];
            savingsGoals = [];
            customAccounts = [];
            budget = { amount: 0, threshold: 80 };
            categoryLimits = {};
            
            updateDashboard();
            displayTransactions();
            const alertsDiv = document.getElementById('alerts');
            if (alertsDiv) alertsDiv.innerHTML = '';
            
            showAlert('success', '✓ All data cleared');
        }
    }
}

// ============================================
// KEYBOARD SHORTCUTS
// ============================================

document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
        if (e.key === 'n') {
            e.preventDefault();
            document.querySelector('[onclick="switchTab(\'add\')"]')?.click();
        } else if (e.key === 's') {
            e.preventDefault();
            saveBudget();
        } else if (e.key === 'e') {
            e.preventDefault();
            exportData();
        } else if (e.key === 'f') {
            e.preventDefault();
            document.getElementById('searchInput')?.focus();
        }
    }
});

// ============================================
// INITIALIZATION
// ============================================

function init() {
    loadData();
    loadDarkMode();
    updateCategories();
    const dateInput = document.getElementById('date');
    if (dateInput) dateInput.valueAsDate = new Date();
    
    updateDashboard();
    displayTransactions();
    displayRecurringTransactions();
    displaySavingsGoals();
    displayCategoryLimits();
    displayAccounts();
    checkBudgetAlerts();
    
    const form = document.getElementById('transactionForm');
    if (form) form.addEventListener('submit', addTransaction);

    const checkboxGroup = document.getElementById('isRecurring');
    if (checkboxGroup) {
        checkboxGroup.addEventListener('change', () => {
            const recurringGroup = document.getElementById('recurringGroup');
            if (recurringGroup) recurringGroup.style.display = checkboxGroup.checked ? 'block' : 'none';
        });
    }

    // Setup filter categories
    const filterCat = document.getElementById('filterCategory');
    if (filterCat) {
        const allCats = [...categories.income, ...categories.expense];
        filterCat.innerHTML = '<option value="">All Categories</option>' +
            allCats.map(cat => `<option value="${cat.name}">${cat.name}</option>`).join('');
    }

    const limitCat = document.getElementById('limitCategory');
    if (limitCat) {
        const allCats = [...categories.income, ...categories.expense];
        limitCat.innerHTML = '<option value="">Select Category</option>' +
            allCats.map(cat => `<option value="${cat.name}">${cat.name}</option>`).join('');
    }

    const recurCategory = document.getElementById('recurCategory');
    if (recurCategory) {
        recurCategory.innerHTML = categories.expense.map(cat => `<option value="${cat.name}">${cat.name}</option>`).join('');
    }

    if (document.getElementById('defaultCurrency')) {
        document.getElementById('defaultCurrency').value = settings.currency || '₦';
    }
    if (document.getElementById('lastBackup')) {
        document.getElementById('lastBackup').textContent = settings.lastBackup || 'Never';
    }
}

window.addEventListener('load', init);
