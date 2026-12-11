let currentUsername = '';
let currentUserId = '';
let currentAccountEmail = '';
let rawReportHistory = [];
let rawEmployeesList = [];
let isAuthTransitioning = false;
let isStageTransitioning = false;

let pendingRegUsername = '';
let pendingRegContact = '';
let verifiedForgotContact = '';
let regOtpInterval = null;
let forgotOtpInterval = null;
let liveClockInterval = null;

const COMPANY_NAME = 'STANDARD ENGINEERING ENTERPRISES';
const ADVANCE_LIMIT = 10000000;

const EYE_OPEN_SVG = `
<svg class="eye-icon eye-icon-open" viewBox="0 0 28 16" width="22" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M1.5 8C3.8 3.6 8.4 1.5 14 1.5C19.6 1.5 24.2 3.6 26.5 8C24.2 12.4 19.6 14.5 14 14.5C8.4 14.5 3.8 12.4 1.5 8Z"></path>
    <circle cx="14" cy="8" r="4.2"></circle>
    <circle cx="14" cy="8" r="1.6" fill="currentColor" stroke="none"></circle>
</svg>
`;

const EYE_CLOSED_SVG = `
<svg class="eye-icon eye-icon-closed" viewBox="0 0 28 16" width="22" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M2 5.2C6.2 9.4 10.2 11.2 14 11.2C17.8 11.2 21.8 9.4 26 5.2"></path>
    <line x1="5.5" y1="7.8" x2="4" y2="11.5"></line>
    <line x1="9.8" y1="9.9" x2="8.8" y2="13.8"></line>
    <line x1="14" y1="11.2" x2="14" y2="14.8"></line>
    <line x1="18.2" y1="9.9" x2="19.2" y2="13.8"></line>
    <line x1="22.5" y1="7.8" x2="24" y2="11.5"></line>
</svg>
`;

const TRANSLATIONS = {
    en: {
        brandTitle: 'STANDARD ENGINEERING ENTERPRISES',
        roleSubtitle: '',
        loggedInPrefix: 'LOGGED IN AS',
        darkMode: '🌙 Dark Mode',
        lightMode: '☀️ Light Mode',
        logout: 'Logout',
        tabEmpDetails: 'Employee details',
        tabStatement: 'Advance & Deduction Statement',
        tabHistory: 'Transaction history',
        recordHeading: 'Record / Update Advance & Deduction',
        selectDateLabel: 'Select Date & Time (Calendar)*',
        empIdLabel: 'Employee ID*',
        empIdPlaceholder: 'Employee ID',
        empNameLabel: 'Employee Name*',
        empNamePlaceholder: 'Employee Name',
        emailAddressLabel: 'Email Address',
        emailAddressPlaceholder: 'Enter email address',
        advanceAmtLabel: 'Advance Amount (₹)',
        advanceAmtPlaceholder: 'Advance Amount (₹)',
        deductedAmtLabel: 'Deducted Amount (₹)',
        deductedAmtPlaceholder: 'Deducted Amount (₹)',
        submitEntryBtn: 'Submit',
        selectEmployeeLabel: 'Select Employee:',
        allEmployeesOption: 'All Employees',
        yearLabel: 'Year:',
        allYearsOption: 'All Years',
        ledgerTitle: 'ALL EMPLOYEES ADVANCE LEDGER STATEMENT',
        totalEmployeesLabel: 'Total Employees',
        importCsvBtn: 'Import Excel (CSV)',
        exportCsvBtn: 'Export Excel (CSV)',
        printAllBtn: 'Print All',
        deleteAllBtn: 'Delete All',
        colName: 'Name',
        colTotalAdvance: 'Total Advance',
        colTotalDeducted: 'Total Deducted',
        colBalance: 'Balance',
        colStatus: 'Status',
        colLastUpdated: 'Last Updated',
        colAction: 'Action',
        statusCleared: 'Cleared',
        statusPending: 'Pending',
        editBtn: 'Edit',
        deleteBtn: 'Delete',
        printSingleBtn: 'Print',
        deleteAllHistoryBtn: 'Delete All',
        noRecords: 'No records found for this account.',
        searchEmployeeLabel: 'Search Employee Name',
        searchPlaceholder: 'Type name',
        txnHistoryTitle: 'TRANSACTION REPORT HISTORY',
        printHistoryBtn: 'Print History',
        txnId: 'S.No',
        empNameShort: 'Emp Name',
        txnType: 'Type',
        txnAmount: 'Amount',
        txnDateTime: 'Date & Time',
        typeAdvance: 'ADVANCE',
        typeDeduction: 'DEDUCTION',
        noTxnHistory: 'No transaction history found.'
    },
    ta: {
        brandTitle: 'STANDARD ENGINEERING ENTERPRISES',
        roleSubtitle: '',
        loggedInPrefix: 'உள்நுழைந்தது',
        darkMode: '🌙 இருண்ட பயன்முறை',
        lightMode: '☀️ வெளிச்ச பயன்முறை',
        logout: 'வெளியேறு',
        tabEmpDetails: 'ஊழியர் விவரங்கள்',
        tabStatement: 'முன்பணம் & பிடித்த அறிக்கை',
        tabHistory: 'பரிவர்த்தனை வரலாறு',
        recordHeading: 'முன்பணம் & பிடித்தம் பதிவு / புதுப்பிப்பு',
        selectDateLabel: 'தேதி & நேரம் (நாட்காட்டி)*',
        empIdLabel: 'ஊழியர் எண்*',
        empIdPlaceholder: 'ஊழியர் எண்',
        empNameLabel: 'ஊழியர் பெயர்*',
        empNamePlaceholder: 'ஊழியர் பெயர்',
        emailAddressLabel: 'Email Address',
        emailAddressPlaceholder: 'Enter email address',
        advanceAmtLabel: 'முன்பணத் தொகை (₹)',
        advanceAmtPlaceholder: 'முன்பணத் தொகை (₹)',
        deductedAmtLabel: 'பிடித்தத் தொகை (₹)',
        deductedAmtPlaceholder: 'பிடித்தத் தொகை (₹)',
        submitEntryBtn: 'சமர்ப்பிக்கவும்',
        selectEmployeeLabel: 'ஊழியரைத் தேர்ந்தெடுக்கவும்:',
        allEmployeesOption: 'அனைத்து ஊழியர்கள்',
        yearLabel: 'ஆண்டு:',
        allYearsOption: 'அனைத்து ஆண்டுகள்',
        ledgerTitle: 'அனைத்து ஊழியர்கள் முன்பண கணக்கு அறிக்கை',
        totalEmployeesLabel: 'மொத்த ஊழியர்கள்',
        importCsvBtn: 'CSV இறக்குமதி',
        exportCsvBtn: 'CSV ஏற்றுமதி',
        printAllBtn: 'அனைத்தும் அச்சிடுக',
        deleteAllBtn: 'அனைத்தையும் நீக்கு',
        colName: 'பெயர்',
        colTotalAdvance: 'மொத்த முன்பணம்',
        colTotalDeducted: 'மொத்த பிடித்தம்',
        colBalance: 'நிலுவைத் தொகை',
        colStatus: 'நிலை',
        colLastUpdated: 'கடைசியாக புதுப்பித்த தேதி & நேரம்',
        colAction: 'செயல்',
        statusCleared: 'முடிந்தது',
        statusPending: 'நிலுவையில்',
        editBtn: 'திருத்து',
        deleteBtn: 'நீக்கு',
        printSingleBtn: 'அச்சிடு',
        deleteAllHistoryBtn: 'அனைத்தையும் நீக்கு',
        noRecords: 'இந்தக் கணக்கில் பதிவுகள் எதுவும் இல்லை.',
        searchEmployeeLabel: 'Search Employee Name',
        searchPlaceholder: 'Type name',
        txnHistoryTitle: 'பரிவர்த்தனை அறிக்கை வரலாறு',
        printHistoryBtn: 'வரலாற்றை அச்சிடுக',
        txnId: 'வ.எண்',
        empNameShort: 'ஊழியர் பெயர்',
        txnType: 'வகை',
        txnAmount: 'தொகை',
        txnDateTime: 'தேதி & நேரம்',
        typeAdvance: 'முன்பணம்',
        typeDeduction: 'பிடித்தம்',
        noTxnHistory: 'பரிவர்த்தனை வரலாறு எதுவும் இல்லை.'
    },
    hi: {
        brandTitle: 'STANDARD ENGINEERING ENTERPRISES',
        roleSubtitle: '',
        loggedInPrefix: 'लॉगिन किया गया',
        darkMode: '🌙 डार्क मोड',
        lightMode: '☀️ लाइट मोड',
        logout: 'लॉगआउट',
        tabEmpDetails: 'कर्मचारी विवरण',
        tabStatement: 'अग्रिम और कटौती विवरण',
        tabHistory: 'लेनदेन इतिहास',
        recordHeading: 'अग्रिम और कटौती दर्ज / अपडेट करें',
        selectDateLabel: 'तारीख और समय (कैलेंडर)*',
        empIdLabel: 'कर्मचारी आईडी*',
        empIdPlaceholder: 'कर्मचारी आईडी',
        empNameLabel: 'कर्मचारी का नाम*',
        empNamePlaceholder: 'कर्मचारी का नाम',
        emailAddressLabel: 'Email Address',
        emailAddressPlaceholder: 'Enter email address',
        advanceAmtLabel: 'अग्रिम राशि (₹)',
        advanceAmtPlaceholder: 'अग्रिम राशि (₹)',
        deductedAmtLabel: 'कटी हुई राशि (₹)',
        deductedAmtPlaceholder: 'कटी हुई राशि (₹)',
        submitEntryBtn: 'सबमिट करें',
        selectEmployeeLabel: 'कर्मचारी चुनें:',
        allEmployeesOption: 'सभी कर्मचारी',
        yearLabel: 'वर्ष:',
        allYearsOption: 'सभी वर्ष',
        ledgerTitle: 'सभी कर्मचारियों का अग्रिम खाता विवरण',
        totalEmployeesLabel: 'कुल कर्मचारी',
        importCsvBtn: 'CSV आयात करें',
        exportCsvBtn: 'CSV निर्यात करें',
        printAllBtn: 'सभी प्रिंट करें',
        deleteAllBtn: 'सभी हटाएं',
        colName: 'नाम',
        colTotalAdvance: 'कुल अग्रिम',
        colTotalDeducted: 'कुल कटौती',
        colBalance: 'बकाया राशि',
        colStatus: 'स्थिति',
        colLastUpdated: 'अंतिम अपडेट दिनांक व समय',
        colAction: 'कार्रवाई',
        statusCleared: 'पूर्ण',
        statusPending: 'बकाया',
        editBtn: 'संपादित करें',
        deleteBtn: 'हटाएं',
        printSingleBtn: 'प्रिंट करें',
        deleteAllHistoryBtn: 'सभी हटाएं',
        noRecords: 'इस खाते के लिए कोई रिकॉर्ड नहीं मिला।',
        searchEmployeeLabel: 'Search Employee Name',
        searchPlaceholder: 'Type name',
        txnHistoryTitle: 'लेनदेन रिपोर्ट इतिहास',
        printHistoryBtn: 'इतिहास प्रिंट करें',
        txnId: 'क्र.सं.',
        empNameShort: 'कर्म. नाम',
        txnType: 'प्रकार',
        txnAmount: 'राशि',
        txnDateTime: 'दिनांक और समय',
        typeAdvance: 'अग्रिम',
        typeDeduction: 'कटौती',
        noTxnHistory: 'कोई लेनदेन इतिहास नहीं मिला।'
    }
};

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function isValidEmailAddress(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(val || '').trim());
}

function maskEmailAddress(emailVal) {
    const clean = String(emailVal || '').trim();
    if (!clean || clean === '-' || clean.includes('#')) return '-';

    const atIndex = clean.indexOf('@');
    if (atIndex <= 0) {
        if (clean.length <= 2) return `${clean[0] || '*'}*`;
        return `${clean[0]}***${clean[clean.length - 1]}`;
    }

    const localPart = clean.slice(0, atIndex);
    const domainPart = clean.slice(atIndex + 1);

    let maskedLocal = '';
    if (localPart.length === 1) {
        maskedLocal = `${localPart}***`;
    } else if (localPart.length === 2) {
        maskedLocal = `${localPart[0]}***${localPart[1]}`;
    } else {
        maskedLocal = `${localPart[0]}***${localPart[localPart.length - 1]}`;
    }

    const dotIndex = domainPart.lastIndexOf('.');
    let maskedDomain = domainPart;
    if (dotIndex > 0) {
        const hostName = domainPart.slice(0, dotIndex);
        const tld = domainPart.slice(dotIndex);
        const maskedHost =
            hostName.length <= 1
                ? `${hostName}***`
                : `${hostName[0]}***${hostName[hostName.length - 1]}`;
        maskedDomain = `${maskedHost}${tld}`;
    } else if (domainPart.length > 1) {
        maskedDomain = `${domainPart[0]}***${domainPart[domainPart.length - 1]}`;
    }

    return `${maskedLocal}@${maskedDomain}`;
}

function parseNumericValue(val) {
    if (typeof val === 'number') return Number.isFinite(val) ? Math.max(0, val) : 0;
    const cleaned = String(val ?? '').replace(/[₹,\s]/g, '').trim();
    const num = parseFloat(cleaned);
    return Number.isFinite(num) ? Math.max(0, num) : 0;
}

function getCurrentLang() {
    const langSelect = document.getElementById('language-select');
    const saved = langSelect?.value || localStorage.getItem('seeLang') || 'en';
    return TRANSLATIONS[saved] ? saved : 'en';
}

function t(key) {
    const lang = getCurrentLang();
    return TRANSLATIONS[lang]?.[key] || TRANSLATIONS.en[key] || key;
}

function sortAlphabeticallyByName(list, nameField = 'name') {
    return [...(Array.isArray(list) ? list : [])].sort((a, b) => {
        const nameA = String(a?.[nameField] || '').trim();
        const nameB = String(b?.[nameField] || '').trim();
        return nameA.localeCompare(nameB, undefined, { sensitivity: 'base' });
    });
}

function getSearchQueryValue() {
    return (
        document.getElementById('employee-search')?.value ||
        document.getElementById('searchInput')?.value ||
        ''
    )
        .trim()
        .toLowerCase();
}

function matchesSearchQuery(nameVal, query) {
    if (!query) return true;
    return String(nameVal || '').toLowerCase().includes(query);
}

function handleSearchInput() {
    renderEmployeeLedgerTable(rawEmployeesList);
    filterAndRenderHistory();
}

function getCurrentTimeHHMMSS() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

function getTodayISO() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function formatDateOnly(rawDate) {
    const str = String(rawDate ?? '').trim();
    if (!str || str === '0' || str.includes('#') || str === '-') return getTodayISO();

    const isoMatch = str.match(/^(\d{4}-\d{2}-\d{2})/);
    if (isoMatch) return isoMatch[1];

    const dmyMatch = str.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    if (dmyMatch) {
        const day = dmyMatch[1].padStart(2, '0');
        const month = dmyMatch[2].padStart(2, '0');
        const year = dmyMatch[3];
        return `${year}-${month}-${day}`;
    }

    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
        const pad = (n) => String(n).padStart(2, '0');
        return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`;
    }

    return getTodayISO();
}

function resolveExportDateOnly(emp) {
    const candidates = [
        emp?.entryDate,
        emp?.ENTRY_DATE,
        emp?.lastUpdated,
        emp?.LAST_UPDATED,
        emp?.updatedAt,
        emp?.UPDATED_AT,
        emp?.createdAt,
        emp?.CREATED_AT,
        emp?.date,
        emp?.DATE
    ];

    for (const val of candidates) {
        const str = String(val ?? '').trim();
        if (!str || str === '0' || str.includes('#') || str === '-') continue;

        const isoMatch = str.match(/^(\d{4}-\d{2}-\d{2})/);
        if (isoMatch) return isoMatch[1];

        const dmyMatch = str.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
        if (dmyMatch) {
            return `${dmyMatch[3]}-${dmyMatch[2].padStart(2, '0')}-${dmyMatch[1].padStart(2, '0')}`;
        }

        const parsed = new Date(str);
        if (!Number.isNaN(parsed.getTime())) {
            const pad = (n) => String(n).padStart(2, '0');
            return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}`;
        }
    }

    return getTodayISO();
}

function formatDateOnlyForExport(rawDateTime) {
    return formatDateOnly(rawDateTime);
}

function formatDateTimeDisplay(rawDateTime) {
    const str = String(rawDateTime ?? '').trim();
    if (!str || str === '0' || str.includes('#')) return `${getTodayISO()} ${getCurrentTimeHHMMSS()}`;

    const fullIsoMatch = str.match(/^(\d{4}-\d{2}-\d{2})[T\s](\d{2}:\d{2}(?::\d{2})?)/);
    if (fullIsoMatch) {
        const timeStr = fullIsoMatch[2].length === 5 ? `${fullIsoMatch[2]}:00` : fullIsoMatch[2];
        return `${fullIsoMatch[1]} ${timeStr}`;
    }

    const dateOnlyMatch = str.match(/^(\d{4}-\d{2}-\d{2})$/);
    if (dateOnlyMatch) {
        return `${dateOnlyMatch[1]} 00:00:00`;
    }

    return str;
}

function formatReadableDateForEmail(dateInputVal) {
    const cleanDate = formatDateOnly(dateInputVal || getTodayISO());
    const parts = cleanDate.split('-');
    if (parts.length !== 3) return cleanDate;
    const [year, month, day] = parts;
    const dateObj = new Date(Number(year), Number(month) - 1, Number(day));
    if (Number.isNaN(dateObj.getTime())) return cleanDate;

    const monthName = dateObj.toLocaleString('en-US', { month: 'long' });
    return `${day} ${monthName} ${year} (${cleanDate})`;
}

function formatMonthYearForEmail(dateInputVal) {
    const cleanDate = formatDateOnly(dateInputVal || getTodayISO());
    const parts = cleanDate.split('-');
    if (parts.length !== 3) return cleanDate;
    const [year, month] = parts;
    const dateObj = new Date(Number(year), Number(month) - 1, 1);
    if (Number.isNaN(dateObj.getTime())) return cleanDate;

    const monthName = dateObj.toLocaleString('en-US', { month: 'long' });
    return `${monthName} ${year}`;
}

function getCombinedEntryDateTime() {
    const dateVal = formatDateOnly(document.getElementById('entryDate')?.value || getTodayISO());
    return `${dateVal} ${getCurrentTimeHHMMSS()}`;
}

function updateLiveEntryDateTimePreview() {
    const badge = document.getElementById('live-entry-datetime-preview');
    if (badge) {
        badge.textContent = getCombinedEntryDateTime();
    }
}

function updateStoredEmployeesCount(employees = rawEmployeesList) {
    const countEl = document.getElementById('storedEmployeesCount');
    if (!countEl) return;
    const total = Array.isArray(employees) ? employees.length : 0;
    countEl.textContent = String(total);
}

function applyAuthCardHeadings() {
    const map = [
        { containerId: 'login-container', suffix: 'Login' },
        { containerId: 'register-container', suffix: 'Register' },
        { containerId: 'forgot-container', suffix: 'Reset Password' }
    ];

    map.forEach(({ containerId, suffix }) => {
        const container = document.getElementById(containerId);
        if (!container) return;
        const headingEl = container.querySelector('h1, h2, .brand-title, .auth-title');
        if (!headingEl) return;

        const baseTitle = 'STANDARD ENGINEERING ENTERPRISES';
        headingEl.dataset.baseTitle = baseTitle;
        headingEl.innerHTML = `${escapeHtml(baseTitle)}<span class="auth-heading-sub">${escapeHtml(suffix)}</span>`;
    });
}

function alignForgotPasswordRight() {
    const loginContainer = document.getElementById('login-container');
    if (!loginContainer) return;

    const forgotLink =
        loginContainer.querySelector('#go-to-forgot-btn') ||
        Array.from(loginContainer.querySelectorAll('a, button[type="button"]')).find((el) =>
            /forgot\s*password/i.test(String(el.textContent || '').trim())
        );
    if (!forgotLink) return;

    let row = forgotLink.closest('.forgot-row, .form-extra-link');
    if (!row) {
        row = document.createElement('div');
        row.className = 'forgot-row';
        forgotLink.parentElement?.insertBefore(row, forgotLink);
        row.appendChild(forgotLink);
    }

    row.style.display = 'flex';
    row.style.justifyContent = 'flex-end';
    row.style.alignItems = 'center';
    row.style.margin = '6px 0 18px';
    row.style.width = '100%';

    forgotLink.style.fontSize = '12.5px';
    forgotLink.style.fontWeight = '600';
    forgotLink.style.marginLeft = 'auto';

    const submitBtn = loginContainer.querySelector('button[type="submit"]');
    if (submitBtn && row.nextElementSibling !== submitBtn) {
        submitBtn.parentElement?.insertBefore(row, submitBtn);
    }
}

function arrangeEmployeeDetailsFields() {
    const form = document.getElementById('advance-form');
    if (!form) return;

    const grid = form.querySelector('.entry-grid') || form;
    const findField = (inputIds, labelMatchRegex) => {
        for (const id of inputIds) {
            const inp = document.getElementById(id);
            if (inp) {
                const wrapper = inp.closest('.form-field, .form-group, .input-group') || inp.parentElement;
                if (wrapper && wrapper !== form && wrapper !== grid) return wrapper;
            }
        }
        const candidates = Array.from(form.querySelectorAll('.form-field, .form-group, .input-group'));
        return candidates.find((el) => labelMatchRegex.test(String(el.textContent || ''))) || null;
    };

    const empIdField = findField(['empId', 'employeeId'], /employee\s*id|ஊழியர்\s*எண்|कर्मचारी\s*आईडी/i);
    const empNameField = findField(['empName', 'employeeName'], /employee\s*name|ஊழியர்\s*பெயர்|कर्मचारी\s*का\s*नाम/i);
    const emailField = findField(['empPhone', 'empEmail', 'emailAddress'], /email\s*address/i);
    const advanceField = findField(['advanceAmount', 'advanceAmt'], /advance\s*amount|முன்பணத்\s*தொகை|अग्रिम\s*राशि/i);
    const deductField = findField(['deductedAmount', 'deductedAmt'], /deducted\s*amount|பிடித்தத்\s*தொகை|कटी\s*हुई\s*राशि/i);
    const dateField = findField(['entryDate', 'selectDate'], /select\s*date|தேதி|तारीख/i);

    const orderedFields = [empIdField, empNameField, emailField, advanceField, deductField, dateField].filter(Boolean);
    if (orderedFields.length === 6) {
        grid.classList.add('ordered-entry-grid');
        orderedFields.forEach((fieldEl) => {
            grid.appendChild(fieldEl);
        });
    }

    const submitBtn =
        form.querySelector('button[type="submit"]') ||
        Array.from(form.querySelectorAll('button')).find((b) => /submit|சமர்ப்பிக்கவும்|सबमिट/i.test(b.textContent || ''));
    if (submitBtn) {
        let submitRow = submitBtn.closest('.submit-action-row');
        if (!submitRow) {
            submitRow = document.createElement('div');
            submitRow.className = 'submit-action-row';
            form.appendChild(submitRow);
        }
        submitRow.appendChild(submitBtn);
    }
}

function getActiveDisplayUsername() {
    if (currentUsername && String(currentUsername).trim()) {
        return String(currentUsername).trim();
    }
    const savedUsername = String(localStorage.getItem('seeUsername') || '').trim();
    if (savedUsername) {
        currentUsername = savedUsername;
        return savedUsername;
    }
    return '';
}

function syncDropdownOptionsVisibility() {
    const langSelect = document.getElementById('language-select');
    if (langSelect) {
        const optionLabels = {
            en: 'English',
            ta: 'தமிழ்',
            hi: 'हिन्दी'
        };
        Array.from(langSelect.options).forEach((opt) => {
            if (optionLabels[opt.value]) {
                opt.textContent = optionLabels[opt.value];
            }
        });
    }

    const isDark = document.body.classList.contains('dark-mode');
    document.querySelectorAll('select').forEach((sel) => {
        sel.style.colorScheme = isDark ? 'dark' : 'light';
    });
}

function applyLanguage(langCode) {
    const validLang = TRANSLATIONS[langCode] ? langCode : 'en';
    localStorage.setItem('seeLang', validLang);

    const langSelect = document.getElementById('language-select');
    if (langSelect && langSelect.value !== validLang) {
        langSelect.value = validLang;
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (key && TRANSLATIONS[validLang][key]) {
            el.textContent = TRANSLATIONS[validLang][key];
        }
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (key && TRANSLATIONS[validLang][key]) {
            el.setAttribute('placeholder', TRANSLATIONS[validLang][key]);
        }
    });

    const themeBtn = document.getElementById('themeToggle');
    if (themeBtn) {
        const isDark = document.body.classList.contains('dark-mode');
        themeBtn.textContent = isDark ? t('lightMode') : t('darkMode');
    }

    const roleDisplay = document.getElementById('roleDisplay');
    if (roleDisplay) {
        const displayUser = getActiveDisplayUsername() || currentAccountEmail;
        roleDisplay.textContent = displayUser
            ? `${t('loggedInPrefix')} ${String(displayUser).toUpperCase()}`
            : '';
    }

    populateEmployeeDropdown(rawEmployeesList);
    renderEmployeeLedgerTable(rawEmployeesList);
    filterAndRenderHistory();
    applyAuthCardHeadings();
    alignForgotPasswordRight();
    arrangeEmployeeDetailsFields();
    syncDropdownOptionsVisibility();
}

function getEmployeeEntryDateOnly(emp) {
    const candidate =
        emp?.lastUpdated ??
        emp?.LAST_UPDATED ??
        emp?.entryDate ??
        emp?.ENTRY_DATE ??
        emp?.createdAt ??
        emp?.CREATED_AT ??
        '';

    const str = String(candidate || '').trim();
    if (!str || str === '0' || str.includes('#')) {
        return getTodayISO();
    }
    return formatDateOnly(str);
}

function getStoredAccountEmail() {
    if (currentAccountEmail) return String(currentAccountEmail).trim().toLowerCase();
    const saved = String(localStorage.getItem('seeAccountEmail') || localStorage.getItem('seeUserId') || '').trim().toLowerCase();
    currentAccountEmail = saved;
    return saved;
}

function getHistoryStorageKey() {
    const acct = getStoredAccountEmail() || 'default';
    return `see_txn_history_v1_${acct}`;
}

function getDeletedHistoryIdsKey() {
    const acct = getStoredAccountEmail() || 'default';
    return `see_txn_deleted_ids_v1_${acct}`;
}

function readDeletedHistoryIds() {
    try {
        const raw = localStorage.getItem(getDeletedHistoryIdsKey());
        const parsed = raw ? JSON.parse(raw) : [];
        return new Set(Array.isArray(parsed) ? parsed.map(String) : []);
    } catch (_) {
        return new Set();
    }
}

function addDeletedHistoryId(txnId) {
    try {
        const set = readDeletedHistoryIds();
        set.add(String(txnId));
        localStorage.setItem(getDeletedHistoryIdsKey(), JSON.stringify(Array.from(set)));
    } catch (_) {}
}

function readLocalHistoryRecords() {
    try {
        const raw = localStorage.getItem(getHistoryStorageKey());
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
        return [];
    }
}

function writeLocalHistoryRecords(records) {
    try {
        localStorage.setItem(getHistoryStorageKey(), JSON.stringify(records));
    } catch (_) {}
}

function normalizeHistoryItem(item, fallbackIndex = 0) {
    const txnId =
        item?.transactionId ??
        item?.id ??
        item?.txnId ??
        `txn_${Date.now()}_${fallbackIndex}`;
    const typeUpper = String(item?.type || '').toUpperCase() === 'DEDUCTION' ? 'DEDUCTION' : 'ADVANCE';
    return {
        transactionId: txnId,
        employeeId: String(item?.employeeId ?? item?.empId ?? ''),
        employeeName: String(item?.employeeName ?? item?.empName ?? item?.name ?? '').trim(),
        type: typeUpper,
        amount: parseNumericValue(item?.amount),
        createdAt: formatDateTimeDisplay(item?.createdAt || item?.entryDate || getCombinedEntryDateTime())
    };
}

function appendTransactionHistoryRecord({ employeeId, employeeName, type, amount, createdAt }) {
    const amt = parseNumericValue(amount);
    if (amt <= 0) return;

    const newItem = normalizeHistoryItem({
        transactionId: `txn_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        employeeId,
        employeeName,
        type,
        amount: amt,
        createdAt: createdAt || getCombinedEntryDateTime()
    });

    const existing = readLocalHistoryRecords();
    const updated = [newItem, ...existing];
    writeLocalHistoryRecords(updated);

    const merged = mergeHistoryWithLocal(rawReportHistory);
    rawReportHistory = sortAlphabeticallyByName(merged, 'employeeName');
    filterAndRenderHistory();
}

function mergeHistoryWithLocal(apiHistory) {
    const deletedIds = readDeletedHistoryIds();
    const localItems = readLocalHistoryRecords().map((r, idx) => normalizeHistoryItem(r, idx));
    const apiItems = (Array.isArray(apiHistory) ? apiHistory : []).map((r, idx) => normalizeHistoryItem(r, idx));

    const mapById = new Map();
    [...localItems, ...apiItems].forEach((item) => {
        const key = String(item.transactionId);
        if (!deletedIds.has(key) && !mapById.has(key)) {
            mapById.set(key, item);
        }
    });

    return Array.from(mapById.values());
}

function setStoredSession(userId, username, email = '') {
    const cleanEmail = String(email || userId || '').trim().toLowerCase();
    const cleanUsername = String(username || '').trim();

    currentAccountEmail = cleanEmail;
    currentUserId = cleanEmail || (userId ? String(userId) : '');
    currentUsername = cleanUsername;

    if (cleanEmail) {
        localStorage.setItem('seeAccountEmail', cleanEmail);
        localStorage.setItem('seeUserId', cleanEmail);
    } else {
        localStorage.removeItem('seeAccountEmail');
        localStorage.removeItem('seeUserId');
    }

    if (cleanUsername) {
        localStorage.setItem('seeUsername', cleanUsername);
    } else {
        localStorage.removeItem('seeUsername');
    }
}

function clearAccountDashboardData() {
    rawEmployeesList = [];
    rawReportHistory = [];
    updateStoredEmployeesCount([]);
    const tbody = document.getElementById('records-body');
    if (tbody) tbody.innerHTML = '';
    const histBody = document.getElementById('historyTableBody');
    if (histBody) histBody.innerHTML = '';
}

function buildAuthHeaders(extraHeaders = {}) {
    const headers = { ...extraHeaders };
    const acctEmail = getStoredAccountEmail();
    if (acctEmail) {
        headers['x-user-email'] = acctEmail;
        headers['x-user-id'] = acctEmail;
    }
    return headers;
}

async function apiFetch(url, options = {}) {
    const mergedHeaders = buildAuthHeaders(options.headers || {});
    return fetch(url, {
        ...options,
        headers: mergedHeaders
    });
}

function getEmployeeEmail(emp) {
    const raw = String(emp?.email || emp?.emailAddress || emp?.phone || emp?.contact || '').trim();
    return isValidEmailAddress(raw) ? raw : '';
}

function buildEmployeeEmailPayload({
    empName,
    email,
    advanceAmt = 0,
    deductedAmt = 0,
    balanceAmt = null,
    statusChoice = '',
    isNotUpdated = false,
    entryDate = ''
}) {
    const cleanEmail = String(email || '').trim();
    const safeName = String(empName || 'Employee').trim();
    const adv = parseNumericValue(advanceAmt);
    const ded = parseNumericValue(deductedAmt);
    const formattedDate = formatReadableDateForEmail(entryDate);
    const monthYearLabel = formatMonthYearForEmail(entryDate);

    const isCleared = statusChoice === 'Cleared' || (ded > 0 && balanceAmt !== null && Number(balanceAmt) <= 0);
    const bal = isCleared
        ? 0
        : balanceAmt !== null && Number.isFinite(Number(balanceAmt))
            ? Math.max(0, Number(balanceAmt))
            : Math.max(0, adv - ded);

    let eventType = 'update';
    let message = '';

    if (isNotUpdated || statusChoice === 'Not Updated') {
        eventType = 'not_updated';
        message = `${COMPANY_NAME}: Hello ${safeName}, for ${monthYearLabel} (on ${formattedDate}), your record is marked as Not Updated (not updated for this month). Current Balance: Rs.${bal.toFixed(2)}.`;
    } else if (isCleared) {
        eventType = 'cleared';
        const dedPart = ded > 0 ? ` Deduction made: Rs.${ded.toFixed(2)}.` : '';
        message = `${COMPANY_NAME}: Hello ${safeName}, for ${monthYearLabel} (on ${formattedDate}),${dedPart} Cleared. Balance is Rs.0.00.`;
    } else {
        const parts = [];
        if (adv > 0) {
            parts.push(`Advance added: Rs.${adv.toFixed(2)}`);
            eventType = 'advance';
        }
        if (ded > 0) {
            parts.push(`Deduction made: Rs.${ded.toFixed(2)}`);
            eventType = eventType === 'advance' ? 'advance_and_deduction' : 'deduction';
        }
        parts.push(`Remaining Balance: Rs.${bal.toFixed(2)}`);

        if (statusChoice === 'Pending') {
            parts.push('Status: Pending');
            if (!ded && !adv) eventType = 'pending';
        }

        message = `${COMPANY_NAME}: Hello ${safeName}, for ${monthYearLabel} (on ${formattedDate}), ${parts.join(', ')}.`;
    }

    return {
        channel: 'email',
        eventType,
        companyName: COMPANY_NAME,
        to: cleanEmail,
        email: cleanEmail,
        employeeName: safeName,
        advanceAmount: adv,
        deductedAmount: ded,
        balanceAmount: bal,
        statusChoice:
            statusChoice ||
            (eventType === 'cleared' ? 'Cleared' : eventType === 'not_updated' ? 'Not Updated' : 'Pending'),
        isNotUpdated: eventType === 'not_updated',
        entryDate: formatDateOnly(entryDate || getTodayISO()),
        monthYear: monthYearLabel,
        formattedDate,
        message
    };
}

async function sendEmployeeEmailNotification(payload) {
    if (!payload || !isValidEmailAddress(payload.email || payload.to)) {
        return { success: false, skipped: true, message: 'Missing or invalid email address' };
    }

    try {
        const res = await apiFetch('/api/notifications/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        return await res.json().catch(() => ({}));
    } catch (err) {
        console.error('Error sending email notification:', err);
        return { success: false, message: err.message };
    }
}

function closeImportSummaryBanner() {
    document.getElementById('csv-import-summary-banner')?.classList.add('hidden');
}

function showImportSummaryBanner(fileName, rows) {
    const banner = document.getElementById('csv-import-summary-banner');
    const textEl = document.getElementById('csv-import-summary-text');
    if (!banner || !textEl) return;

    const previewItems = rows
        .slice(0, 10)
        .map((r) => {
            const adv = parseNumericValue(r.totalAdvance).toFixed(2);
            const ded = parseNumericValue(r.totalDeducted).toFixed(2);
            const dt = escapeHtml(formatDateTimeDisplay(r.lastUpdated || ''));
            return `<li><strong>${escapeHtml(r.name)}</strong> (${escapeHtml(r.id)}) — Advance: ₹${adv}, Deducted: ₹${ded}, Date: ${dt}</li>`;
        })
        .join('');

    const extraNote = rows.length > 10 ? `<li><em>...and ${rows.length - 10} more record(s)</em></li>` : '';

    textEl.innerHTML = `
        <div><strong>Imported "${escapeHtml(fileName)}" (${rows.length} record(s) shown in table below):</strong></div>
        <ul class="import-summary-list">${previewItems}${extraNote}</ul>
    `;
    banner.classList.remove('hidden');
}

function clearPageTurnClasses(el) {
    if (!el) return;
    el.classList.remove(
        'page-turn-out-register',
        'page-turn-in-register',
        'page-turn-out-login',
        'page-turn-in-login'
    );
}

function resetRegisterStages() {
    pendingRegUsername = '';
    pendingRegContact = '';
    if (regOtpInterval) {
        clearInterval(regOtpInterval);
        regOtpInterval = null;
    }

    const uEl = document.getElementById('reg-username');
    const cEl = document.getElementById('reg-contact');
    const oEl = document.getElementById('reg-otp-input');
    const p1El = document.getElementById('reg-new-password');
    const p2El = document.getElementById('reg-reenter-password');

    if (uEl) uEl.value = '';
    if (cEl) cEl.value = '';
    if (oEl) oEl.value = '';
    if (p1El) p1El.value = '';
    if (p2El) p2El.value = '';

    ['reg-stage1-error', 'reg-stage2-error', 'reg-stage2-status', 'reg-stage3-error'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = '';
            el.style.display = 'none';
        }
    });

    const banner = document.getElementById('reg-otp-dispatch-banner');
    if (banner) {
        banner.textContent = '';
        banner.classList.add('hidden');
    }

    setRegisterStage(1);
}

function resetForgotSections(keepContact = false) {
    verifiedForgotContact = '';
    if (forgotOtpInterval) {
        clearInterval(forgotOtpInterval);
        forgotOtpInterval = null;
    }

    if (!keepContact) {
        const contactInput = document.getElementById('forgot-contact');
        if (contactInput) contactInput.value = '';
    }

    const otpInput = document.getElementById('forgot-otp-input');
    const newPassInput = document.getElementById('forgot-new-password');
    const confirmPassInput = document.getElementById('forgot-reenter-password');
    const timerEl = document.getElementById('forgot-otp-timer');
    const resendEl = document.getElementById('forgot-resend-otp-link');
    const bannerEl = document.getElementById('forgot-otp-banner');
    const sec1El = document.getElementById('forgot-section-1');
    const sec2El = document.getElementById('forgot-password-form');

    if (otpInput) otpInput.value = '';
    if (newPassInput) newPassInput.value = '';
    if (confirmPassInput) confirmPassInput.value = '';
    if (timerEl) timerEl.textContent = '01:00';
    if (resendEl) {
        resendEl.classList.add('disabled-link');
        resendEl.setAttribute('aria-disabled', 'true');
    }
    if (bannerEl) {
        bannerEl.textContent = '';
        bannerEl.classList.add('hidden');
    }

    ['forgot-sec1-error', 'forgot-sec1-success', 'forgot-error', 'forgot-success'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = '';
            el.style.display = 'none';
        }
    });

    if (sec1El) sec1El.classList.remove('hidden');
    if (sec2El) sec2El.classList.add('hidden');
}

function setRegisterStage(stageNum) {
    const stage1El = document.getElementById('reg-stage-1');
    const stage2El = document.getElementById('reg-stage-2');
    const stage3Form = document.getElementById('register-final-form');

    if (stage1El) stage1El.classList.toggle('hidden', stageNum !== 1);
    if (stage2El) stage2El.classList.toggle('hidden', stageNum !== 2);
    if (stage3Form) stage3Form.classList.toggle('hidden', stageNum !== 3);

    [1, 2, 3].forEach((n) => {
        const pill = document.getElementById(`reg-step-pill-${n}`);
        if (!pill) return;
        pill.classList.remove('active', 'done');
        if (n < stageNum) pill.classList.add('done');
        if (n === stageNum) pill.classList.add('active');
    });

    isStageTransitioning = false;

    setTimeout(() => {
        if (stageNum === 2) {
            document.getElementById('reg-otp-input')?.focus();
        } else if (stageNum === 3) {
            document.getElementById('reg-new-password')?.focus();
        }
    }, 150);
}

function startOtpCountdown(seconds, timerId, resendAnchorId, onExpire) {
    const timerEl = document.getElementById(timerId);
    const resendEl = document.getElementById(resendAnchorId);

    if (timerId === 'reg-otp-timer' && regOtpInterval) clearInterval(regOtpInterval);
    if (timerId === 'forgot-otp-timer' && forgotOtpInterval) clearInterval(forgotOtpInterval);

    let remaining = seconds;
    if (resendEl) {
        resendEl.classList.add('disabled-link');
        resendEl.setAttribute('aria-disabled', 'true');
    }

    const renderTime = (sec) => {
        const mins = Math.floor(sec / 60);
        const secs = sec % 60;
        if (timerEl) {
            timerEl.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
        }
    };

    renderTime(remaining);

    const intervalId = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
            clearInterval(intervalId);
            renderTime(0);
            if (resendEl) {
                resendEl.classList.remove('disabled-link');
                resendEl.setAttribute('aria-disabled', 'false');
            }
            if (typeof onExpire === 'function') onExpire();
            return;
        }
        renderTime(remaining);
    }, 1000);

    if (timerId === 'reg-otp-timer') regOtpInterval = intervalId;
    if (timerId === 'forgot-otp-timer') forgotOtpInterval = intervalId;
}

function showAuthView(viewName, animate = true) {
    const cards = {
        login: document.getElementById('login-container'),
        register: document.getElementById('register-container'),
        forgot: document.getElementById('forgot-container')
    };

    const incomingCard = cards[viewName] || cards.login;
    const outgoingCard = Object.values(cards).find((c) => c && !c.classList.contains('hidden')) || null;

    ['login-error', 'forgot-sec1-error', 'forgot-sec1-success', 'forgot-error', 'forgot-success'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });

    if (viewName === 'register') {
        resetRegisterStages();
    } else if (viewName === 'login') {
        document.getElementById('login-form')?.reset();
    } else if (viewName === 'forgot') {
        resetForgotSections(false);
    }

    applyAuthCardHeadings();
    alignForgotPasswordRight();

    if (!animate || !incomingCard || !outgoingCard || outgoingCard === incomingCard || isAuthTransitioning) {
        Object.values(cards).forEach((c) => {
            clearPageTurnClasses(c);
            if (c) c.classList.add('hidden');
        });
        incomingCard?.classList.remove('hidden');
        return;
    }

    isAuthTransitioning = true;
    clearPageTurnClasses(incomingCard);
    clearPageTurnClasses(outgoingCard);

    const outClass = viewName === 'register' ? 'page-turn-out-register' : 'page-turn-out-login';
    const inClass = viewName === 'register' ? 'page-turn-in-register' : 'page-turn-in-login';

    outgoingCard.classList.add(outClass);

    setTimeout(() => {
        outgoingCard.classList.add('hidden');
        clearPageTurnClasses(outgoingCard);

        incomingCard.classList.remove('hidden');
        incomingCard.classList.add(inClass);

        setTimeout(() => {
            clearPageTurnClasses(incomingCard);
            isAuthTransitioning = false;
        }, 680);
    }, 520);
}

function showPage(pageId, btnElement) {
    document.querySelectorAll('.page-view').forEach((page) => {
        page.classList.add('hidden');
    });
    document.querySelectorAll('.feature-tab').forEach((btn) => {
        btn.classList.remove('active');
    });

    document.getElementById(pageId)?.classList.remove('hidden');
    if (btnElement) {
        btnElement.classList.add('active');
    } else {
        document.querySelector(`.feature-tab[onclick*="showPage('${pageId}'"]`)?.classList.add('active');
    }

    if (pageId === 'page-emp-details') {
        arrangeEmployeeDetailsFields();
        updateLiveEntryDateTimePreview();
    } else if (pageId === 'page-statement') {
        renderEmployeeLedgerTable(rawEmployeesList);
    } else if (pageId === 'page-history') {
        filterAndRenderHistory();
    }
    syncDropdownOptionsVisibility();
}

function setEyeButtonState(toggleBtn, isVisible) {
    if (!toggleBtn) return;
    toggleBtn.innerHTML = isVisible ? EYE_OPEN_SVG : EYE_CLOSED_SVG;
    toggleBtn.setAttribute('aria-label', isVisible ? 'Hide password' : 'Show password');
    toggleBtn.setAttribute('title', isVisible ? 'Hide password' : 'Show password');
    toggleBtn.classList.add('password-toggle-btn');
    toggleBtn.classList.remove('eye-left');
    toggleBtn.classList.toggle('is-open', isVisible);
}

function ensureRightCornerWrapper(toggleBtn, inputEl) {
    if (!inputEl) return;
    const parent = inputEl.parentElement;
    if (!parent) return;

    parent.classList.add('password-wrapper');
    parent.classList.remove('eye-left-wrapper');
    inputEl.classList.remove('has-left-eye');

    if (toggleBtn && toggleBtn.parentElement !== parent) {
        parent.appendChild(toggleBtn);
    }
}

function attachPasswordToggle(toggleId, inputId) {
    const toggleBtn = document.getElementById(toggleId);
    const inputEl = document.getElementById(inputId);
    if (!inputEl) return;

    let activeBtn = toggleBtn;
    if (!activeBtn) {
        activeBtn = document.createElement('button');
        activeBtn.type = 'button';
        if (toggleId) activeBtn.id = toggleId;
    }

    ensureRightCornerWrapper(activeBtn, inputEl);
    setEyeButtonState(activeBtn, inputEl.getAttribute('type') === 'text');

    if (activeBtn.dataset.eyeBound === 'true') return;
    activeBtn.dataset.eyeBound = 'true';

    activeBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const nextVisible = inputEl.getAttribute('type') === 'password';
        inputEl.setAttribute('type', nextVisible ? 'text' : 'password');
        setEyeButtonState(activeBtn, nextVisible);
    });
}

function initAllPasswordToggles() {
    const knownPairs = [
        ['toggleLoginPassword', 'login-password'],
        ['toggleRegNewPassword', 'reg-new-password'],
        ['toggleRegReenterPassword', 'reg-reenter-password'],
        ['toggleForgotNewPass', 'forgot-new-password'],
        ['toggleForgotReenterPass', 'forgot-reenter-password']
    ];

    const wiredInputs = new Set();
    knownPairs.forEach(([btnId, inpId]) => {
        attachPasswordToggle(btnId, inpId);
        const inp = document.getElementById(inpId);
        if (inp) wiredInputs.add(inp);
    });

    document.querySelectorAll('input[type="password"]').forEach((inp) => {
        if (wiredInputs.has(inp)) return;
        const parent = inp.parentElement;
        const existingBtn = parent?.querySelector('.password-toggle-btn, button[type="button"]') || null;
        if (existingBtn && !existingBtn.dataset.eyeBound) {
            existingBtn.dataset.eyeBound = 'true';
            ensureRightCornerWrapper(existingBtn, inp);
            setEyeButtonState(existingBtn, inp.getAttribute('type') === 'text');
            existingBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const nextVisible = inp.getAttribute('type') === 'password';
                inp.setAttribute('type', nextVisible ? 'text' : 'password');
                setEyeButtonState(existingBtn, nextVisible);
            });
        }
    });
}

function syncEditTypeFields() {
    const typeSelect = document.getElementById('edit-entry-type-select');
    const advGroup = document.getElementById('edit-advance-group');
    const dedGroup = document.getElementById('edit-deducted-group');
    const advInput = document.getElementById('edit-advance-amt');
    const dedInput = document.getElementById('edit-deducted-amt');

    const selectedType = typeSelect?.value || '';

    if (selectedType === 'ADVANCE') {
        advGroup?.classList.remove('hidden');
        dedGroup?.classList.add('hidden');
        if (dedInput) dedInput.value = '';
    } else if (selectedType === 'DEDUCTION') {
        dedGroup?.classList.remove('hidden');
        advGroup?.classList.add('hidden');
        if (advInput) advInput.value = '';
    } else {
        advGroup?.classList.add('hidden');
        dedGroup?.classList.add('hidden');
        if (advInput) advInput.value = '';
        if (dedInput) dedInput.value = '';
    }
}

async function performLogout() {
    try {
        await apiFetch('/api/logout', { method: 'POST' });
    } catch (_) {}

    setStoredSession('', '', '');
    clearAccountDashboardData();

    const dashboardEl = document.getElementById('dashboard');
    if (dashboardEl) {
        dashboardEl.classList.add('hidden');
    }

    document.body.classList.remove('dark-mode');
    document.body.classList.add('has-auth-bg');
    syncDropdownOptionsVisibility();

    const loginEl = document.getElementById('login-container');
    const regEl = document.getElementById('register-container');
    const forgotEl = document.getElementById('forgot-container');

    if (regEl) regEl.classList.add('hidden');
    if (forgotEl) forgotEl.classList.add('hidden');
    if (loginEl) loginEl.classList.remove('hidden');

    showAuthView('login', false);
}

window.performLogout = performLogout;

document.addEventListener('click', (e) => {
    const logoutTarget = e.target.closest('#logout-btn, #logoutBtn, [data-logout="true"]');
    if (logoutTarget) {
        e.preventDefault();
        performLogout();
    }
});

document.addEventListener('DOMContentLoaded', () => {
    const loginContainer = document.getElementById('login-container');
    const registerContainer = document.getElementById('register-container');
    const forgotContainer = document.getElementById('forgot-container');
    const dashboard = document.getElementById('dashboard');
    const loginForm = document.getElementById('login-form');
    const themeToggleBtn = document.getElementById('themeToggle');
    const advanceForm = document.getElementById('advance-form');
    const editForm = document.getElementById('edit-record-form');
    const editModal = document.getElementById('edit-record-modal');
    const entryDateInput = document.getElementById('entryDate');

    applyAuthCardHeadings();
    arrangeEmployeeDetailsFields();
    syncDropdownOptionsVisibility();

    if (entryDateInput && !entryDateInput.value) {
        entryDateInput.value = getTodayISO();
    }
    updateLiveEntryDateTimePreview();

    if (liveClockInterval) clearInterval(liveClockInterval);
    liveClockInterval = setInterval(updateLiveEntryDateTimePreview, 1000);

    document.getElementById('language-select')?.addEventListener('change', (e) => {
        applyLanguage(e.target.value);
    });

    document.getElementById('go-to-register-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        showAuthView('register', true);
    });

    document.getElementById('back-to-login-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        showAuthView('login', true);
    });

    document.getElementById('go-to-forgot-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        showAuthView('forgot', true);
    });

    document.getElementById('forgot-back-to-login-btn')?.addEventListener('click', (e) => {
        e.preventDefault();
        showAuthView('login', true);
    });

    document.getElementById('edit-entry-type-select')?.addEventListener('change', syncEditTypeFields);
    document.getElementById('close-edit-modal-btn')?.addEventListener('click', closeEditRecordModal);
    document.getElementById('cancel-edit-modal-btn')?.addEventListener('click', closeEditRecordModal);
    editModal?.addEventListener('click', (e) => {
        if (e.target === editModal) closeEditRecordModal();
    });

    initAllPasswordToggles();
    alignForgotPasswordRight();

    themeToggleBtn?.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        themeToggleBtn.textContent = isDark ? t('lightMode') : t('darkMode');
        syncDropdownOptionsVisibility();
    });

    function enterDashboard(username, userId, email = '') {
        const cleanEmail = String(email || userId || '').trim().toLowerCase();
        const resolvedUsername =
            String(username || '').trim() ||
            String(localStorage.getItem('seeUsername') || '').trim();

        setStoredSession(userId, resolvedUsername, cleanEmail);
        clearAccountDashboardData();

        document.body.classList.remove('has-auth-bg');
        if (loginContainer) loginContainer.classList.add('hidden');
        if (registerContainer) registerContainer.classList.add('hidden');
        if (forgotContainer) forgotContainer.classList.add('hidden');
        if (dashboard) dashboard.classList.remove('hidden');

        applyLanguage(getCurrentLang());
        arrangeEmployeeDetailsFields();

        if (entryDateInput && !entryDateInput.value) {
            entryDateInput.value = getTodayISO();
        }
        updateLiveEntryDateTimePreview();

        showPage('page-emp-details');
        fetchEmployeesAndHistory();
    }

    const regConfirmBtn = document.getElementById('reg-confirm-contact-btn');
    const regStage1Err = document.getElementById('reg-stage1-error');

    async function sendRegistrationOtp(username, email) {
        const res = await apiFetch('/api/otp/send', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, contact: email, email, purpose: 'register' })
        });
        return res.json();
    }

    regConfirmBtn?.addEventListener('click', async () => {
        const username = document.getElementById('reg-username').value.trim();
        const email = document.getElementById('reg-contact').value.trim().toLowerCase();

        regStage1Err.style.display = 'none';
        regStage1Err.textContent = '';

        if (username.length < 3) {
            regStage1Err.textContent = 'Username must be at least 3 characters.';
            regStage1Err.style.display = 'block';
            return;
        }
        if (!isValidEmailAddress(email)) {
            regStage1Err.textContent = 'Please enter a valid Email Address.';
            regStage1Err.style.display = 'block';
            return;
        }

        regConfirmBtn.disabled = true;
        regConfirmBtn.textContent = 'Sending OTP...';

        try {
            const data = await sendRegistrationOtp(username, email);
            if (!data.success) {
                regStage1Err.textContent = data.message || 'Unable to send OTP';
                regStage1Err.style.display = 'block';
                return;
            }

            pendingRegUsername = username;
            pendingRegContact = email;
            localStorage.setItem('seeUsername', username);
            setRegisterStage(2);

            const banner = document.getElementById('reg-otp-dispatch-banner');
            if (banner) {
                banner.textContent = data.message || `Verification code sent to ${email}`;
                banner.classList.remove('hidden');
            }

            startOtpCountdown(data.expiresInSeconds || 60, 'reg-otp-timer', 'reg-resend-otp-link', () => {
                const st2Err = document.getElementById('reg-stage2-error');
                if (st2Err) {
                    st2Err.textContent = 'Code expired after 1 minute. Click Resend for a new code.';
                    st2Err.style.display = 'block';
                }
            });
        } catch (err) {
            console.error(err);
            regStage1Err.textContent = 'Server error while sending OTP.';
            regStage1Err.style.display = 'block';
        } finally {
            regConfirmBtn.disabled = false;
            regConfirmBtn.textContent = 'Confirm';
        }
    });

    const regOtpInput = document.getElementById('reg-otp-input');
    const regResendLink = document.getElementById('reg-resend-otp-link');
    const regStage2Err = document.getElementById('reg-stage2-error');
    const regStage2Status = document.getElementById('reg-stage2-status');
    let isVerifyingRegOtp = false;

    async function verifyRegistrationOtpCode(code) {
        if (isVerifyingRegOtp || !pendingRegContact) return;
        isVerifyingRegOtp = true;
        regStage2Err.style.display = 'none';
        regStage2Status.style.display = 'none';

        try {
            const res = await apiFetch('/api/otp/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contact: pendingRegContact, email: pendingRegContact, otp: code, purpose: 'register' })
            });
            const data = await res.json();

            if (!data.success) {
                regStage2Err.textContent = data.message || 'Invalid code';
                regStage2Err.style.display = 'block';
                return;
            }

            if (regOtpInterval) {
                clearInterval(regOtpInterval);
                regOtpInterval = null;
            }

            regStage2Status.textContent = 'Verified! Moving to password setup...';
            regStage2Status.style.display = 'block';

            setTimeout(() => setRegisterStage(3), 250);
        } catch (err) {
            console.error(err);
            regStage2Err.textContent = 'Error verifying code.';
            regStage2Err.style.display = 'block';
        } finally {
            isVerifyingRegOtp = false;
        }
    }

    regOtpInput?.addEventListener('input', () => {
        regOtpInput.value = regOtpInput.value.replace(/\D/g, '').slice(0, 6);
        regStage2Err.style.display = 'none';
        if (regOtpInput.value.length === 6) {
            verifyRegistrationOtpCode(regOtpInput.value);
        }
    });

    regResendLink?.addEventListener('click', async (e) => {
        e.preventDefault();
        if (regResendLink.classList.contains('disabled-link') || !pendingRegContact) return;

        regStage2Err.style.display = 'none';
        regStage2Status.style.display = 'none';
        regOtpInput.value = '';

        try {
            const data = await sendRegistrationOtp(pendingRegUsername, pendingRegContact);
            if (!data.success) {
                regStage2Err.textContent = data.message || 'Failed to resend code';
                regStage2Err.style.display = 'block';
                return;
            }

            const banner = document.getElementById('reg-otp-dispatch-banner');
            if (banner) {
                banner.textContent = data.message || `New code sent to ${pendingRegContact}`;
                banner.classList.remove('hidden');
            }

            regStage2Status.textContent = 'A new 6-digit code has been sent.';
            regStage2Status.style.display = 'block';

            startOtpCountdown(data.expiresInSeconds || 60, 'reg-otp-timer', 'reg-resend-otp-link', () => {
                regStage2Err.textContent = 'Code expired after 1 minute. Click Resend for a new code.';
                regStage2Err.style.display = 'block';
            });
        } catch (err) {
            console.error(err);
            regStage2Err.textContent = 'Server error while resending code.';
            regStage2Err.style.display = 'block';
        }
    });

    const registerFinalForm = document.getElementById('register-final-form');
    const regStage3Err = document.getElementById('reg-stage3-error');
    const regSuccessModal = document.getElementById('reg-success-modal');
    const regModalOkBtn = document.getElementById('reg-modal-ok-btn');

    registerFinalForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const newPass = document.getElementById('reg-new-password').value;
        const reenterPass = document.getElementById('reg-reenter-password').value;

        regStage3Err.style.display = 'none';

        if (newPass.length < 4) {
            regStage3Err.textContent = 'Password must be at least 4 characters.';
            regStage3Err.style.display = 'block';
            return;
        }
        if (newPass !== reenterPass) {
            regStage3Err.textContent = 'New Password and Re-Enter Password do not match.';
            regStage3Err.style.display = 'block';
            return;
        }

        try {
            const res = await apiFetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: pendingRegUsername,
                    contact: pendingRegContact,
                    email: pendingRegContact,
                    password: newPass
                })
            });
            const data = await res.json();

            if (!data.success) {
                regStage3Err.textContent = data.message || 'Registration failed';
                regStage3Err.style.display = 'block';
                return;
            }

            if (pendingRegUsername) {
                localStorage.setItem('seeUsername', pendingRegUsername);
            }

            regSuccessModal?.classList.remove('hidden');
        } catch (err) {
            console.error(err);
            regStage3Err.textContent = 'Server error during registration.';
            regStage3Err.style.display = 'block';
        }
    });

    regModalOkBtn?.addEventListener('click', () => {
        regSuccessModal?.classList.add('hidden');
        showAuthView('login', true);
    });

    const forgotSendOtpBtn = document.getElementById('forgot-send-otp-btn');
    const forgotOtpInput = document.getElementById('forgot-otp-input');
    const forgotChangeContactBtn = document.getElementById('forgot-change-contact-btn');
    const forgotResendLink = document.getElementById('forgot-resend-otp-link');
    const forgotForm = document.getElementById('forgot-password-form');
    const forgotSec1Err = document.getElementById('forgot-sec1-error');
    const forgotSec1Success = document.getElementById('forgot-sec1-success');
    const forgotErr = document.getElementById('forgot-error');
    const forgotSuccess = document.getElementById('forgot-success');
    let isVerifyingForgotOtp = false;

    async function triggerForgotOtp() {
        const email = document.getElementById('forgot-contact').value.trim().toLowerCase();
        forgotSec1Err.style.display = 'none';
        forgotSec1Success.style.display = 'none';
        verifiedForgotContact = '';

        if (!isValidEmailAddress(email)) {
            forgotSec1Err.textContent = 'Please enter a valid Email Address.';
            forgotSec1Err.style.display = 'block';
            return;
        }

        forgotSendOtpBtn.disabled = true;
        forgotSendOtpBtn.textContent = 'Sending...';

        try {
            const res = await apiFetch('/api/otp/send', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contact: email, email, purpose: 'reset' })
            });
            const data = await res.json();

            if (!data.success) {
                forgotSec1Err.textContent = data.message || 'Unable to send OTP';
                forgotSec1Err.style.display = 'block';
                return;
            }

            const banner = document.getElementById('forgot-otp-banner');
            if (banner) {
                banner.textContent = data.message || `Verification code sent to ${email}`;
                banner.classList.remove('hidden');
            }

            forgotSec1Success.textContent = 'Code sent. Enter it below (valid for 1 minute).';
            forgotSec1Success.style.display = 'block';

            if (forgotOtpInput) {
                forgotOtpInput.value = '';
                forgotOtpInput.focus();
            }

            startOtpCountdown(data.expiresInSeconds || 60, 'forgot-otp-timer', 'forgot-resend-otp-link', () => {
                forgotSec1Err.textContent = 'Code expired after 1 minute. Click Resend for a new code.';
                forgotSec1Err.style.display = 'block';
            });
        } catch (err) {
            console.error(err);
            forgotSec1Err.textContent = 'Error sending OTP.';
            forgotSec1Err.style.display = 'block';
        } finally {
            forgotSendOtpBtn.disabled = false;
            forgotSendOtpBtn.textContent = 'Send OTP';
        }
    }

    async function verifyForgotOtpCode(code) {
        const email = document.getElementById('forgot-contact').value.trim().toLowerCase();
        if (isVerifyingForgotOtp) return;

        forgotSec1Err.style.display = 'none';
        forgotSec1Success.style.display = 'none';

        if (!isValidEmailAddress(email)) {
            forgotSec1Err.textContent = 'Please enter your Email Address first.';
            forgotSec1Err.style.display = 'block';
            return;
        }

        isVerifyingForgotOtp = true;
        forgotSec1Success.textContent = 'Verifying code...';
        forgotSec1Success.style.display = 'block';

        try {
            const verifyRes = await apiFetch('/api/otp/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contact: email, email, otp: code, purpose: 'reset' })
            });
            const verifyData = await verifyRes.json();

            if (!verifyData.success) {
                forgotSec1Success.style.display = 'none';
                forgotSec1Err.textContent = verifyData.message || 'Invalid 6-digit code';
                forgotSec1Err.style.display = 'block';
                return;
            }

            if (forgotOtpInterval) {
                clearInterval(forgotOtpInterval);
                forgotOtpInterval = null;
            }

            verifiedForgotContact = email;
            forgotSec1Success.textContent = 'Verified! Moving to New Password...';
            forgotSec1Success.style.display = 'block';

            setTimeout(() => {
                document.getElementById('forgot-section-1')?.classList.add('hidden');
                document.getElementById('forgot-password-form')?.classList.remove('hidden');
                document.getElementById('forgot-new-password')?.focus();
            }, 200);
        } catch (err) {
            console.error(err);
            forgotSec1Success.style.display = 'none';
            forgotSec1Err.textContent = 'Error verifying code.';
            forgotSec1Err.style.display = 'block';
        } finally {
            isVerifyingForgotOtp = false;
        }
    }

    forgotSendOtpBtn?.addEventListener('click', triggerForgotOtp);

    forgotOtpInput?.addEventListener('input', () => {
        forgotOtpInput.value = forgotOtpInput.value.replace(/\D/g, '').slice(0, 6);
        forgotSec1Err.style.display = 'none';
        if (forgotOtpInput.value.length === 6) {
            verifyForgotOtpCode(forgotOtpInput.value);
        }
    });

    forgotResendLink?.addEventListener('click', (e) => {
        e.preventDefault();
        if (forgotResendLink.classList.contains('disabled-link')) return;
        triggerForgotOtp();
    });

    forgotChangeContactBtn?.addEventListener('click', () => resetForgotSections(true));

    forgotForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = (verifiedForgotContact || document.getElementById('forgot-contact').value).trim().toLowerCase();
        const newPassword = document.getElementById('forgot-new-password').value;
        const reenterPassword = document.getElementById('forgot-reenter-password').value;

        forgotErr.style.display = 'none';
        forgotSuccess.style.display = 'none';

        if (!isValidEmailAddress(email)) {
            forgotErr.textContent = 'Please verify your Email Address OTP first.';
            forgotErr.style.display = 'block';
            return;
        }
        if (newPassword.length < 4) {
            forgotErr.textContent = 'New password must be at least 4 characters.';
            forgotErr.style.display = 'block';
            return;
        }
        if (newPassword !== reenterPassword) {
            forgotErr.textContent = 'New Password and Confirm Password do not match.';
            forgotErr.style.display = 'block';
            return;
        }

        try {
            const resetRes = await apiFetch('/api/password/reset', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contact: email, email, newPassword })
            });
            const resetData = await resetRes.json();

            if (!resetData.success) {
                forgotErr.textContent = resetData.message || 'Failed to reset password';
                forgotErr.style.display = 'block';
                return;
            }

            forgotSuccess.textContent = 'Password updated! Opening account...';
            forgotSuccess.style.display = 'block';

            const savedName = resetData.username || localStorage.getItem('seeUsername') || '';
            setTimeout(() => {
                enterDashboard(savedName, email, email);
            }, 600);
        } catch (err) {
            console.error(err);
            forgotErr.textContent = 'Server error while resetting password.';
            forgotErr.style.display = 'block';
        }
    });

    loginForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = String(document.getElementById('login-contact')?.value || '').trim().toLowerCase();
        const password = String(document.getElementById('login-password')?.value || '');
        const loginError = document.getElementById('login-error');

        if (loginError) {
            loginError.style.display = 'none';
            loginError.textContent = '';
        }

        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ contact: email, email, password })
            });
            const data = await response.json().catch(() => ({}));

            if (response.ok && data.success) {
                const resolvedUsername =
                    data.username ||
                    data.user?.username ||
                    localStorage.getItem('seeUsername') ||
                    '';
                enterDashboard(resolvedUsername, email, email);
            } else if (loginError) {
                loginError.textContent = data.message || 'Wrong email address or password.';
                loginError.style.display = 'block';
            }
        } catch (err) {
            console.error(err);
            if (loginError) {
                loginError.textContent = 'Server error during login.';
                loginError.style.display = 'block';
            }
        }
    });

    advanceForm?.addEventListener('submit', async (e) => {
        e.preventDefault();

        const entryDateOnly = formatDateOnly(document.getElementById('entryDate')?.value || getTodayISO());
        const entryDate = `${entryDateOnly} ${getCurrentTimeHHMMSS()}`;
        const employeeId = document.getElementById('empId').value.trim();
        const empName = document.getElementById('empName').value.trim();
        const rawEmail = document.getElementById('empPhone')?.value.trim() || '';
        const email = isValidEmailAddress(rawEmail) ? rawEmail : '';
        const advanceAmount = parseNumericValue(document.getElementById('advanceAmount').value);
        const deductedAmount = parseNumericValue(document.getElementById('deductedAmount').value);

        if (!employeeId || !empName) {
            alert('Please enter Employee ID and Employee Name.');
            return;
        }
        if (rawEmail && !email) {
            alert('Please enter a valid Email Address.');
            return;
        }
        if (advanceAmount === 0 && deductedAmount === 0) {
            alert('Please enter an Advance Amount or Deducted Amount.');
            return;
        }
        if (advanceAmount > ADVANCE_LIMIT) {
            alert(`Advance amount cannot exceed ₹${ADVANCE_LIMIT.toLocaleString('en-IN')}.`);
            return;
        }

        if (advanceAmount > 0) {
            appendTransactionHistoryRecord({
                employeeId,
                employeeName: empName,
                type: 'ADVANCE',
                amount: advanceAmount,
                createdAt: entryDate
            });
        }
        if (deductedAmount > 0) {
            appendTransactionHistoryRecord({
                employeeId,
                employeeName: empName,
                type: 'DEDUCTION',
                amount: deductedAmount,
                createdAt: entryDate
            });
        }

        try {
            const response = await apiFetch('/api/advances/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    employeeId,
                    empName,
                    email,
                    advanceAmount,
                    deductedAmount,
                    entryDate
                })
            });
            const data = await response.json().catch(() => ({}));

            if (!response.ok || !data.success) {
                console.warn('Backend save warning:', data.error || 'Failed to save record');
            }

            document.getElementById('empId').value = '';
            document.getElementById('empName').value = '';
            if (document.getElementById('empPhone')) {
                document.getElementById('empPhone').value = '';
            }
            document.getElementById('advanceAmount').value = '';
            document.getElementById('deductedAmount').value = '';
            if (entryDateInput) {
                entryDateInput.value = getTodayISO();
            }
            updateLiveEntryDateTimePreview();

            await fetchEmployeesAndHistory();

            if (email) {
                const emailPayload = buildEmployeeEmailPayload({
                    empName,
                    email,
                    advanceAmt: advanceAmount,
                    deductedAmt: deductedAmount,
                    statusChoice: '',
                    isNotUpdated: false,
                    entryDate: entryDateOnly
                });
                await sendEmployeeEmailNotification(emailPayload);
            }
        } catch (err) {
            console.error('Error submitting advance:', err);
            await fetchEmployeesAndHistory();
        }
    });

    editForm?.addEventListener('submit', async (e) => {
        e.preventDefault();

        const id = document.getElementById('edit-emp-id')?.value || '';
        const emp = rawEmployeesList.find((item) => String(item.id) === String(id));
        if (!emp) return;

        const updatedName = document.getElementById('edit-emp-name').value.trim() || emp.name;
        const rawUpdatedEmail = document.getElementById('edit-emp-phone').value.trim();
        const updatedEmail = isValidEmailAddress(rawUpdatedEmail) ? rawUpdatedEmail : '';
        const selectedType = document.getElementById('edit-entry-type-select')?.value || '';
        const rawAdv = parseNumericValue(document.getElementById('edit-advance-amt')?.value);
        const rawDed = parseNumericValue(document.getElementById('edit-deducted-amt')?.value);

        const addAdvance = selectedType === 'ADVANCE' ? rawAdv : 0;
        const addDeducted = selectedType === 'DEDUCTION' ? rawDed : 0;

        const selectedDateOnly = formatDateOnly(document.getElementById('edit-entry-date')?.value || getTodayISO());
        const editDateTime = `${selectedDateOnly} ${getCurrentTimeHHMMSS()}`;
        const statusChoice = document.getElementById('edit-status-select').value;

        if (rawUpdatedEmail && !updatedEmail) {
            alert('Please enter a valid Email Address.');
            return;
        }
        if (addAdvance > ADVANCE_LIMIT) {
            alert(`Advance amount cannot exceed ₹${ADVANCE_LIMIT.toLocaleString('en-IN')}.`);
            return;
        }

        const isNotUpdated =
            statusChoice === 'Not Updated' ||
            (addAdvance === 0 && addDeducted === 0 && !statusChoice);

        const currentBal = parseNumericValue(emp.balance);
        const projectedBal =
            statusChoice === 'Cleared'
                ? 0
                : Math.max(0, currentBal + addAdvance - addDeducted);

        if (!isNotUpdated && addAdvance > 0) {
            appendTransactionHistoryRecord({
                employeeId: emp.id,
                employeeName: updatedName,
                type: 'ADVANCE',
                amount: addAdvance,
                createdAt: editDateTime
            });
        }
        if (!isNotUpdated && addDeducted > 0) {
            appendTransactionHistoryRecord({
                employeeId: emp.id,
                employeeName: updatedName,
                type: 'DEDUCTION',
                amount: addDeducted,
                createdAt: editDateTime
            });
        }

        try {
            if (updatedName !== emp.name || updatedEmail !== getEmployeeEmail(emp) || statusChoice || editDateTime) {
                await apiFetch(`/api/advances/${encodeURIComponent(id)}/update-name`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: updatedName,
                        email: updatedEmail,
                        statusOption: statusChoice || undefined,
                        entryDate: editDateTime
                    })
                });
            }

            if (!isNotUpdated && (addAdvance > 0 || addDeducted > 0)) {
                const res = await apiFetch('/api/advances/add', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        employeeId: emp.id,
                        empName: updatedName,
                        email: updatedEmail,
                        advanceAmount: addAdvance,
                        deductedAmount: addDeducted,
                        statusOption: statusChoice || undefined,
                        entryDate: editDateTime
                    })
                });
                const data = await res.json().catch(() => ({}));
                if (!res.ok || !data.success) {
                    console.warn('Backend update warning:', data.error || 'Failed to update advance/deduction.');
                }
            }

            closeEditRecordModal();
            await fetchEmployeesAndHistory();

            if (updatedEmail) {
                const emailPayload = buildEmployeeEmailPayload({
                    empName: updatedName,
                    email: updatedEmail,
                    advanceAmt: isNotUpdated ? 0 : addAdvance,
                    deductedAmt: isNotUpdated ? 0 : addDeducted,
                    balanceAmt: projectedBal,
                    statusChoice,
                    isNotUpdated,
                    entryDate: selectedDateOnly
                });
                await sendEmployeeEmailNotification(emailPayload);
            }
        } catch (err) {
            console.error('Error updating employee record:', err);
            await fetchEmployeesAndHistory();
        } finally {
            if (editModal) editModal.classList.add('hidden');
        }
    });

    document.getElementById('employee-select')?.addEventListener('change', filterAndRenderHistory);
    document.getElementById('year-select')?.addEventListener('change', filterAndRenderHistory);

    ['employee-search', 'searchInput'].forEach((searchId) => {
        const el = document.getElementById(searchId);
        if (el) {
            el.addEventListener('input', handleSearchInput);
            el.addEventListener('keyup', handleSearchInput);
        }
    });
});

function openEditEmployeeModal(id) {
    const emp = rawEmployeesList.find((item) => String(item.id) === String(id));
    if (!emp) return;

    document.getElementById('edit-emp-id').value = String(emp.id);
    document.getElementById('edit-emp-name').value = String(emp.name || '');
    document.getElementById('edit-emp-phone').value = getEmployeeEmail(emp);

    const typeSelect = document.getElementById('edit-entry-type-select');
    if (typeSelect) typeSelect.value = '';

    document.getElementById('edit-advance-amt').value = '';
    document.getElementById('edit-deducted-amt').value = '';
    document.getElementById('edit-status-select').value = '';
    document.getElementById('edit-entry-date').value = getEmployeeEntryDateOnly(emp) || getTodayISO();

    syncEditTypeFields();
    document.getElementById('edit-record-modal')?.classList.remove('hidden');
}

function closeEditRecordModal() {
    document.getElementById('edit-record-modal')?.classList.add('hidden');
}

async function fetchEmployeesAndHistory() {
    if (!getStoredAccountEmail()) {
        clearAccountDashboardData();
        return;
    }

    try {
        const [empRes, histRes] = await Promise.all([
            apiFetch('/api/advances'),
            apiFetch('/api/reports/history')
        ]);

        if (empRes.status === 401 || histRes.status === 401) {
            clearAccountDashboardData();
            return;
        }

        const employees = await empRes.json().catch(() => []);
        const history = await histRes.json().catch(() => []);

        rawEmployeesList = sortAlphabeticallyByName(Array.isArray(employees) ? employees : [], 'name');
        const mergedHistory = mergeHistoryWithLocal(Array.isArray(history) ? history : []);
        rawReportHistory = sortAlphabeticallyByName(mergedHistory, 'employeeName');

        populateEmployeeDropdown(rawEmployeesList);
        renderEmployeeLedgerTable(rawEmployeesList);
        filterAndRenderHistory();
    } catch (err) {
        console.error('Error loading dashboard data:', err);
        const localOnly = mergeHistoryWithLocal([]);
        rawReportHistory = sortAlphabeticallyByName(localOnly, 'employeeName');
        filterAndRenderHistory();
    }
}

function populateEmployeeDropdown(employees) {
    const selectEl = document.getElementById('employee-select');
    if (!selectEl) return;

    const currentVal = selectEl.value || 'ALL';
    selectEl.innerHTML = `<option value="ALL">${escapeHtml(t('allEmployeesOption'))}</option>`;

    sortAlphabeticallyByName(employees, 'name').forEach((emp) => {
        const opt = document.createElement('option');
        opt.value = String(emp.id);
        opt.textContent = String(emp.name);
        selectEl.appendChild(opt);
    });

    const stillExists = Array.from(selectEl.options).some((opt) => opt.value === currentVal);
    selectEl.value = stillExists ? currentVal : 'ALL';
}

function renderEmployeeLedgerTable(employees) {
    const tbody = document.getElementById('records-body');
    if (!tbody) return;

    tbody.innerHTML = '';
    updateStoredEmployeesCount(employees);

    const searchQuery = getSearchQueryValue();
    const sortedEmployees = sortAlphabeticallyByName(employees, 'name').filter((emp) =>
        matchesSearchQuery(emp.name, searchQuery)
    );

    if (!sortedEmployees.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align:center; padding:18px;">${escapeHtml(t('noRecords'))}</td>
            </tr>
        `;
        return;
    }

    sortedEmployees.forEach((emp, index) => {
        const sNo = index + 1;
        const empName = String(emp.name || '').trim();
        const maskedEmail = maskEmailAddress(getEmployeeEmail(emp));
        const totalAdv = parseNumericValue(emp.totalAdvance);
        const totalDed = parseNumericValue(emp.totalDeducted);
        const balance = Math.max(0, totalAdv - totalDed);
        const isCleared = balance <= 0;
        const statusLabel = isCleared ? t('statusCleared') : t('statusPending');
        const badgeClass = isCleared ? 'status-badge status-cleared' : 'status-badge status-pending';
        const lastUpdatedDateTime = formatDateTimeDisplay(emp.lastUpdated);

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="col-align-center col-mono">${sNo}</td>
            <td class="col-align-left col-name">${escapeHtml(empName)}</td>
            <td class="col-align-left col-mono">${escapeHtml(maskedEmail)}</td>
            <td class="col-align-right col-num">₹${totalAdv.toFixed(2)}</td>
            <td class="col-align-right col-num">₹${totalDed.toFixed(2)}</td>
            <td class="col-align-right col-num col-balance"><strong>₹${balance.toFixed(2)}</strong></td>
            <td class="col-align-center"><span class="${badgeClass}">${escapeHtml(statusLabel)}</span></td>
            <td class="col-align-center col-date">${escapeHtml(lastUpdatedDateTime)}</td>
            <td class="no-print col-align-center action-cell">
                <button type="button" class="btn-print btn-row-action" onclick="printSingleEmployee('${escapeHtml(emp.id)}')">${escapeHtml(t('printSingleBtn'))}</button>
                <button type="button" class="btn-print btn-row-action" onclick="openEditEmployeeModal('${escapeHtml(emp.id)}')">${escapeHtml(t('editBtn'))}</button>
                <button type="button" class="btn-logout btn-row-action" onclick="deleteEmployeeRecord('${escapeHtml(emp.id)}')">${escapeHtml(t('deleteBtn'))}</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

async function deleteEmployeeRecord(id) {
    if (!confirm('Are you sure to delete this employee data?')) return;

    try {
        const res = await apiFetch(`/api/advances/${encodeURIComponent(id)}`, { method: 'DELETE' });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
            alert(data.error || 'Failed to delete employee');
            return;
        }
        await fetchEmployeesAndHistory();
    } catch (err) {
        console.error('Error deleting employee:', err);
        alert('Server error while deleting employee.');
    }
}

async function deleteAllEmployeeRecords() {
    if (!confirm('Are you sure to delete all employee records?')) return;

    try {
        const res = await apiFetch('/api/advances/all', { method: 'DELETE' });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
            alert(data.error || 'Failed to delete all records');
            return;
        }
        closeImportSummaryBanner();
        await fetchEmployeesAndHistory();
    } catch (err) {
        console.error('Error deleting all records:', err);
        alert('Server error while deleting all records.');
    }
}

function getFilteredHistoryRows() {
    const selectedEmp = document.getElementById('employee-select')?.value || 'ALL';
    const selectedYear = document.getElementById('year-select')?.value || 'ALL';
    const searchQuery = getSearchQueryValue();

    return sortAlphabeticallyByName(rawReportHistory, 'employeeName').filter((row) => {
        const matchesEmp =
            selectedEmp === 'ALL' ||
            String(row.employeeId) === String(selectedEmp) ||
            String(row.employeeName || '').toLowerCase() ===
                String(
                    rawEmployeesList.find((e) => String(e.id) === String(selectedEmp))?.name || ''
                ).toLowerCase();
        const dateStr = String(row.createdAt || '');
        const rowYear = dateStr.slice(0, 4);
        const matchesYear = selectedYear === 'ALL' || rowYear === selectedYear;
        const matchesSearch = matchesSearchQuery(row.employeeName, searchQuery);
        return matchesEmp && matchesYear && matchesSearch;
    });
}

function filterAndRenderHistory() {
    const histBody = document.getElementById('historyTableBody');
    if (!histBody) return;

    const filtered = getFilteredHistoryRows();
    histBody.innerHTML = '';

    if (!filtered.length) {
        histBody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center; padding:16px;">${escapeHtml(t('noTxnHistory'))}</td>
            </tr>
        `;
        return;
    }

    filtered.forEach((row, idx) => {
        const typeLabel = row.type === 'ADVANCE' ? t('typeAdvance') : t('typeDeduction');
        const safeTxnId = escapeHtml(String(row.transactionId));
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="col-align-center col-mono">${idx + 1}</td>
            <td class="col-align-left col-name">${escapeHtml(row.employeeName)}</td>
            <td class="col-align-center">${escapeHtml(typeLabel)}</td>
            <td class="col-align-right col-num">₹${parseNumericValue(row.amount).toFixed(2)}</td>
            <td class="col-align-center col-date">${escapeHtml(formatDateTimeDisplay(row.createdAt))}</td>
            <td class="no-print col-align-center action-cell">
                <button type="button" class="btn-logout btn-row-action" onclick="deleteSingleTransaction('${safeTxnId}')">${escapeHtml(t('deleteBtn'))}</button>
            </td>
        `;
        histBody.appendChild(tr);
    });
}

async function deleteSingleTransaction(transactionId) {
    if (!confirm('Are you sure to delete this transaction record?')) return;

    const targetIdStr = String(transactionId);
    addDeletedHistoryId(targetIdStr);

    const updatedLocal = readLocalHistoryRecords().filter(
        (r) => String(r.transactionId) !== targetIdStr
    );
    writeLocalHistoryRecords(updatedLocal);

    rawReportHistory = rawReportHistory.filter(
        (r) => String(r.transactionId) !== targetIdStr
    );
    filterAndRenderHistory();

    try {
        await apiFetch(`/api/reports/history/${encodeURIComponent(targetIdStr)}`, {
            method: 'DELETE'
        });
    } catch (_) {}
}

async function deleteAllTransactionHistory() {
    if (!confirm('Are you sure to delete all transaction history?')) return;

    rawReportHistory.forEach((r) => addDeletedHistoryId(r.transactionId));
    writeLocalHistoryRecords([]);
    rawReportHistory = [];
    filterAndRenderHistory();

    try {
        await apiFetch('/api/reports/history/all', { method: 'DELETE' });
    } catch (_) {}
}

function parseCsvLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (ch === '"') {
            if (inQuotes && line[i + 1] === '"') {
                current += '"';
                i += 1;
            } else {
                inQuotes = !inQuotes;
            }
        } else if (ch === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += ch;
        }
    }
    result.push(current.trim());
    return result;
}

function exportToCSV() {
    const headers = ['Employee ID', 'Name', 'Email Address', 'Total Advance', 'Total Deducted', 'Balance', 'Date'];
    const lines = [headers.join(',')];

    rawEmployeesList.forEach((emp) => {
        const totalAdv = parseNumericValue(emp.totalAdvance);
        const totalDed = parseNumericValue(emp.totalDeducted);
        const balance = Math.max(0, totalAdv - totalDed);
        const dateOnly = resolveExportDateOnly(emp);

        const row = [
            `"${String(emp.id || '').replace(/"/g, '""')}"`,
            `"${String(emp.name || '').replace(/"/g, '""')}"`,
            `"${String(getEmployeeEmail(emp) || '-').replace(/"/g, '""')}"`,
            totalAdv.toFixed(2),
            totalDed.toFixed(2),
            balance.toFixed(2),
            `"${dateOnly}"`
        ];
        lines.push(row.join(','));
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `advance_ledger_${getTodayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

async function importFromCSV(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
        const text = await file.text();
        const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        if (lines.length < 2) {
            alert('CSV file has no data rows.');
            return;
        }

        const rows = lines
            .slice(1)
            .map((line) => {
                const cols = parseCsvLine(line);
                const rawEmail = cols[2] || '';
                const rawDateCol = String(cols[6] ?? '').trim();
                const hasValidDate = rawDateCol && rawDateCol !== '0' && !rawDateCol.includes('#');
                const datePart = hasValidDate ? formatDateOnly(rawDateCol) : getTodayISO();
                const dtDisplay = hasValidDate && rawDateCol.includes(':')
                    ? formatDateTimeDisplay(rawDateCol)
                    : `${datePart} ${getCurrentTimeHHMMSS()}`;

                return {
                    id: cols[0] || '',
                    name: cols[1] || '',
                    email: isValidEmailAddress(rawEmail) ? rawEmail : '',
                    totalAdvance: parseNumericValue(cols[3]),
                    totalDeducted: parseNumericValue(cols[4]),
                    lastUpdated: dtDisplay
                };
            })
            .filter((r) => r.id && r.name);

        if (!rows.length) {
            alert('No valid employee rows found in CSV.');
            return;
        }

        rows.forEach((r) => {
            if (r.totalAdvance > 0) {
                appendTransactionHistoryRecord({
                    employeeId: r.id,
                    employeeName: r.name,
                    type: 'ADVANCE',
                    amount: r.totalAdvance,
                    createdAt: r.lastUpdated
                });
            }
            if (r.totalDeducted > 0) {
                appendTransactionHistoryRecord({
                    employeeId: r.id,
                    employeeName: r.name,
                    type: 'DEDUCTION',
                    amount: r.totalDeducted,
                    createdAt: r.lastUpdated
                });
            }
        });

        const res = await apiFetch('/api/advances/import', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rows })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.success) {
            console.warn('Backend CSV import warning:', data.error || 'CSV import failed');
        }

        showImportSummaryBanner(file.name, rows);
        await fetchEmployeesAndHistory();
    } catch (err) {
        console.error('CSV import error:', err);
        alert('Error reading CSV file.');
    } finally {
        event.target.value = '';
    }
}

function getPrintBaseStyles() {
    return `
        @page {
            size: A4 portrait;
            margin: 14mm;
        }
        * {
            box-sizing: border-box;
        }
        html, body {
            width: 100%;
            margin: 0;
            padding: 0;
            font-family: Arial, Helvetica, sans-serif;
            color: #0f172a;
            background: #ffffff;
        }
        .print-sheet {
            width: 100%;
            padding: 16px 20px;
        }
        .print-header-group {
            margin: 0 0 22px 0;
            text-align: center;
        }
        .print-company-title {
            margin: 0;
            font-size: 20px;
            font-weight: 700;
            text-align: center;
            text-transform: uppercase;
            letter-spacing: 0.6px;
        }
        .print-sub-heading {
            margin: 5px 0 0 0;
            font-size: 13px;
            font-weight: 600;
            text-align: center;
            color: #475569;
            letter-spacing: 0.3px;
        }
        .print-left-label {
            margin: 0 0 10px 0;
            font-size: 14px;
            font-weight: 700;
            text-align: left;
            color: #0f172a;
        }
        table {
            width: 100%;
            table-layout: fixed;
            border-collapse: collapse;
            margin-top: 6px;
            font-size: 12px;
        }
        th, td {
            border: 1px solid #1e293b;
            padding: 8px 8px;
            word-wrap: break-word;
            overflow-wrap: break-word;
        }
        th {
            background: #e2e8f0;
            font-weight: 700;
            text-align: center;
        }
    `;
}

function buildPrintableLedgerTableHTML(list, options = {}) {
    const includeNameColumn = options.includeNameColumn !== false;
    const labelAboveTable = String(options.labelAboveTable || '').trim();
    const subHeading = String(options.subHeading || 'Advance Ledger Statement').trim();

    const rowsHtml = sortAlphabeticallyByName(list, 'name')
        .map((emp, idx) => {
            const totalAdv = parseNumericValue(emp.totalAdvance);
            const totalDed = parseNumericValue(emp.totalDeducted);
            const balance = Math.max(0, totalAdv - totalDed);
            const statusText = balance <= 0 ? 'Cleared' : 'Pending';
            const dateOnly = resolveExportDateOnly(emp);

            return `
                <tr>
                    <td style="text-align:center;">${idx + 1}</td>
                    ${includeNameColumn ? `<td>${escapeHtml(emp.name)}</td>` : ''}
                    <td>${escapeHtml(maskEmailAddress(getEmployeeEmail(emp)))}</td>
                    <td style="text-align:right;">₹${totalAdv.toFixed(2)}</td>
                    <td style="text-align:right;">₹${totalDed.toFixed(2)}</td>
                    <td style="text-align:right;"><strong>₹${balance.toFixed(2)}</strong></td>
                    <td style="text-align:center;">${escapeHtml(statusText)}</td>
                    <td style="text-align:center;">${escapeHtml(dateOnly)}</td>
                </tr>
            `;
        })
        .join('');

    const headersHtml = `
        <tr>
            <th>S.No</th>
            ${includeNameColumn ? '<th>Name</th>' : ''}
            <th>Email Address</th>
            <th>Total Advance</th>
            <th>Total Deducted</th>
            <th>Balance</th>
            <th>Status</th>
            <th>Date</th>
        </tr>
    `;

    const aboveTableHtml = labelAboveTable
        ? `<div class="print-left-label">${escapeHtml(labelAboveTable)}</div>`
        : '';

    return `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <title>${escapeHtml(COMPANY_NAME)} - ${escapeHtml(subHeading)}</title>
            <style>${getPrintBaseStyles()}</style>
        </head>
        <body>
            <div class="print-sheet">
                <div class="print-header-group">
                    <h2 class="print-company-title">${escapeHtml(COMPANY_NAME)}</h2>
                    <div class="print-sub-heading">${escapeHtml(subHeading)}</div>
                </div>
                ${aboveTableHtml}
                <table>
                    <thead>${headersHtml}</thead>
                    <tbody>${rowsHtml}</tbody>
                </table>
            </div>
            <script>window.onload = function() { window.print(); };</script>
        </body>
        </html>
    `;
}

function printSingleEmployee(id) {
    const emp = rawEmployeesList.find((item) => String(item.id) === String(id));
    if (!emp) return;

    const win = window.open('', '_blank', 'width=960,height=700');
    if (!win) return;

    const empName = String(emp.name || '').trim();
    win.document.write(
        buildPrintableLedgerTableHTML([emp], {
            includeNameColumn: false,
            labelAboveTable: empName ? `Name: ${empName}` : '',
            subHeading: 'Advance Ledger Statement'
        })
    );
    win.document.close();
}

function printAllEmployees() {
    const win = window.open('', '_blank', 'width=960,height=700');
    if (!win) return;

    win.document.write(
        buildPrintableLedgerTableHTML(rawEmployeesList, {
            includeNameColumn: true,
            labelAboveTable: '',
            subHeading: 'All Employees Advance Ledger'
        })
    );
    win.document.close();
}

function printTransactionHistory() {
    const rows = getFilteredHistoryRows();
    const rowsHtml = rows
        .map((row, idx) => {
            const typeLabel = row.type === 'ADVANCE' ? 'ADVANCE' : 'DEDUCTION';
            return `
                <tr>
                    <td style="text-align:center;">${idx + 1}</td>
                    <td>${escapeHtml(row.employeeName)}</td>
                    <td style="text-align:center;">${escapeHtml(typeLabel)}</td>
                    <td style="text-align:right;">₹${parseNumericValue(row.amount).toFixed(2)}</td>
                    <td style="text-align:center;">${escapeHtml(formatDateTimeDisplay(row.createdAt))}</td>
                </tr>
            `;
        })
        .join('');

    const win = window.open('', '_blank', 'width=960,height=700');
    if (!win) return;

    win.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8" />
            <title>${escapeHtml(COMPANY_NAME)} - Transaction Report History</title>
            <style>${getPrintBaseStyles()}</style>
        </head>
        <body>
            <div class="print-sheet">
                <div class="print-header-group">
                    <h2 class="print-company-title">${escapeHtml(COMPANY_NAME)}</h2>
                    <div class="print-sub-heading">Transaction Report History</div>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>S.No</th>
                            <th>Emp Name</th>
                            <th>Type</th>
                            <th>Amount</th>
                            <th>Date &amp; Time</th>
                        </tr>
                    </thead>
                    <tbody>${rowsHtml}</tbody>
                </table>
            </div>
            <script>window.onload = function() { window.print(); };</script>
        </body>
        </html>
    `);
    win.document.close();
}
