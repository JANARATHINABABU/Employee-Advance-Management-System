const express = require('express');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;
const COMPANY_NAME = 'STANDARD ENGINEERING ENTERPRISES';
const DATA_FILE = path.join(__dirname, 'data.json');
const ENV_FILE = path.join(__dirname, '.env');

function loadEnvFile(envPath) {
    try {
        if (!fs.existsSync(envPath)) return;
        const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
        for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || trimmed.startsWith('#')) continue;
            const eqIndex = trimmed.indexOf('=');
            if (eqIndex === -1) continue;
            const key = trimmed.slice(0, eqIndex).trim();
            let value = trimmed.slice(eqIndex + 1).trim();
            if (
                (value.startsWith('"') && value.endsWith('"')) ||
                (value.startsWith("'") && value.endsWith("'"))
            ) {
                value = value.slice(1, -1);
            }
            if (!process.env[key]) {
                process.env[key] = value;
            }
        }
    } catch (err) {
        console.error('Error loading .env file:', err);
    }
}

loadEnvFile(ENV_FILE);

const ACTIVE_PORT = process.env.PORT || PORT;

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

function getNowDateTime() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const yyyy = now.getFullYear();
    const mm = pad(now.getMonth() + 1);
    const dd = pad(now.getDate());
    const hh = pad(now.getHours());
    const min = pad(now.getMinutes());
    const ss = pad(now.getSeconds());
    return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

function normalizeEmail(raw) {
    return String(raw || '').trim().toLowerCase();
}

function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(val || '').trim());
}

function sanitizeEmployeeEmail(raw) {
    const str = String(raw || '').trim();
    return isValidEmail(str) ? str : '';
}

function parseAmount(val) {
    if (typeof val === 'number') return Number.isFinite(val) ? Math.max(0, val) : 0;
    const cleaned = String(val ?? '').replace(/[₹,\s]/g, '').trim();
    const num = parseFloat(cleaned);
    return Number.isFinite(num) ? Math.max(0, num) : 0;
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
    const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
    return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
    if (!storedHash || !storedHash.includes(':')) return false;
    const [salt, originalHash] = storedHash.split(':');
    const derived = crypto.scryptSync(String(password), salt, 64);
    const original = Buffer.from(originalHash, 'hex');
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
}

function createInitialStore() {
    return {
        users: [],
        employees: [],
        transactions: [],
        nextTxnId: 1
    };
}

function loadStore() {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            const initial = createInitialStore();
            fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf8');
            return initial;
        }
        const raw = fs.readFileSync(DATA_FILE, 'utf8').trim();
        if (!raw) {
            const initial = createInitialStore();
            fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf8');
            return initial;
        }
        const parsed = JSON.parse(raw);
        return {
            users: Array.isArray(parsed.users) ? parsed.users : [],
            employees: Array.isArray(parsed.employees) ? parsed.employees : [],
            transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
            nextTxnId: Number(parsed.nextTxnId) > 0 ? Number(parsed.nextTxnId) : 1
        };
    } catch (err) {
        console.error('Error loading data store, resetting cleanly:', err);
        const initial = createInitialStore();
        try {
            fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf8');
        } catch (_) {}
        return initial;
    }
}

let store = loadStore();

function saveStore() {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), 'utf8');
    } catch (err) {
        console.error('Error saving data store:', err);
    }
}

function resolveAccountEmail(req) {
    const headerEmail = normalizeEmail(req.headers['x-user-email']);
    if (headerEmail && isValidEmail(headerEmail)) return headerEmail;

    const rawId = normalizeEmail(req.headers['x-user-id'] || req.body?.userId || req.query?.userId || req.body?.email || '');
    if (rawId && isValidEmail(rawId)) return rawId;

    const foundUser = store.users.find((u) => String(u.id) === String(req.headers['x-user-id'] || ''));
    if (foundUser?.email) return normalizeEmail(foundUser.email);

    return '';
}

function requireAccount(req, res, next) {
    const accountEmail = resolveAccountEmail(req);
    if (!accountEmail) {
        return res.status(401).json({ success: false, error: 'Please login with an email address.' });
    }
    req.accountEmail = accountEmail;
    next();
}

const otpStore = new Map();

function createMailTransporter() {
    const timeouts = {
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000
    };

    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (host && user && pass) {
        return nodemailer.createTransport({
            host,
            port,
            secure: port === 465,
            auth: { user, pass },
            ...timeouts
        });
    }

    const gmailUser = process.env.GMAIL_USER || process.env.EMAIL_USER;
    const gmailPass = (process.env.GMAIL_APP_PASSWORD || process.env.EMAIL_PASS || '').replace(/\s+/g, '');

    if (gmailUser && gmailPass) {
        return nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: gmailUser,
                pass: gmailPass
            },
            ...timeouts
        });
    }

    return null;
}

const mailTransporter = createMailTransporter();
const RESEND_API_KEY = String(process.env.EMAIL_API_KEY || process.env.RESEND_API_KEY || '').trim();
const FROM_ADDRESS =
    String(
        process.env.FROM_EMAIL ||
        process.env.MAIL_FROM ||
        process.env.GMAIL_USER ||
        process.env.SMTP_USER ||
        process.env.EMAIL_USER ||
        'onboarding@resend.dev'
    ).trim();

async function sendViaResendApi({ to, subject, text, html }) {
    if (!RESEND_API_KEY) {
        return { handled: false };
    }

    const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            from: FROM_ADDRESS.includes('<') ? FROM_ADDRESS : `${COMPANY_NAME} <${FROM_ADDRESS}>`,
            to: [to],
            subject,
            text,
            html
        }),
        signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Resend API error (${response.status}): ${errText}`);
    }

    return {
        handled: true,
        result: {
            success: true,
            simulated: false,
            message: `6-digit OTP sent to ${to}.`
        }
    };
}

async function dispatchEmail({ to, subject, text, html }) {
    const recipient = String(to || '').trim();
    if (!isValidEmail(recipient)) {
        return { success: false, message: 'Invalid email address.' };
    }

    if (RESEND_API_KEY) {
        try {
            const resendResp = await sendViaResendApi({ to: recipient, subject, text, html });
            if (resendResp.handled) {
                return resendResp.result;
            }
        } catch (apiErr) {
            console.error('Resend API send failed:', apiErr.message);
            return {
                success: false,
                simulated: false,
                message: 'Unable to deliver OTP email right now. Please check EMAIL_API_KEY / FROM_EMAIL settings and try again.'
            };
        }
    }

    if (!mailTransporter) {
        return {
            success: false,
            simulated: false,
            message: 'Mail service is not configured. Set EMAIL_API_KEY and FROM_EMAIL in Render Environment Variables.'
        };
    }

    try {
        await mailTransporter.sendMail({
            from: `"${COMPANY_NAME}" <${FROM_ADDRESS}>`,
            to: recipient,
            subject,
            text,
            html
        });
        return {
            success: true,
            simulated: false,
            message: `6-digit OTP sent to ${recipient}.`
        };
    } catch (mailErr) {
        console.error('SMTP send failed:', mailErr.message);
        return {
            success: false,
            simulated: false,
            message: 'Unable to deliver OTP email right now. Please check Gmail App Password / network settings and try again.'
        };
    }
}

function buildUpdateEmailContent({
    employeeName,
    advanceAmount = 0,
    deductedAmount = 0,
    balanceAmount = null,
    statusChoice = '',
    isNotUpdated = false,
    entryDate = '',
    formattedDate = '',
    message
}) {
    const safeName = String(employeeName || 'Employee').trim();
    const adv = parseAmount(advanceAmount);
    const ded = parseAmount(deductedAmount);
    const bal =
        balanceAmount !== null && Number.isFinite(Number(balanceAmount))
            ? Math.max(0, Number(balanceAmount))
            : Math.max(0, adv - ded);

    const displayDate = String(formattedDate || entryDate || getNowDateTime().split(' ')[0]).trim();

    let summaryLine = '';
    if (message && String(message).trim()) {
        summaryLine = String(message).trim();
    } else if (isNotUpdated || statusChoice === 'Not Updated' || (adv === 0 && ded === 0 && !statusChoice)) {
        summaryLine = `Hello ${safeName}, your advance/deduction record for ${displayDate} is marked as Not Updated.`;
    } else if (statusChoice === 'Cleared' || (ded > 0 && bal <= 0)) {
        const dedPart = ded > 0 ? ` Deduction: Rs.${ded.toFixed(2)}.` : '';
        summaryLine = `Hello ${safeName}, on ${displayDate}, your advance balance is CLEARED (Balance: Rs.0.00).${dedPart}`;
    } else {
        const parts = [];
        if (adv > 0) parts.push(`Advance: Rs.${adv.toFixed(2)}`);
        if (ded > 0) parts.push(`Deduction: Rs.${ded.toFixed(2)}`);
        if (statusChoice === 'Pending') {
            parts.push(`Status: Pending (Balance: Rs.${bal.toFixed(2)})`);
        } else {
            parts.push(`Balance: Rs.${bal.toFixed(2)}`);
        }
        summaryLine = `Hello ${safeName}, on ${displayDate}, ${parts.join(' | ')}.`;
    }

    const subject = `${COMPANY_NAME} - Record Update (${displayDate}) - ${safeName}`;
    const text = [
        COMPANY_NAME,
        `Date: ${displayDate}`,
        '',
        summaryLine,
        `Sent At: ${getNowDateTime()}`,
        '',
        'Regards,',
        COMPANY_NAME
    ].join('\n');

    const html = `
        <div style="font-family: Arial, Helvetica, sans-serif; max-width: 540px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; color: #1e293b;">
            <p style="margin: 0 0 6px; font-size: 13px; font-weight: 700; color: #0f172a;">${COMPANY_NAME}</p>
            <p style="margin: 0 0 12px; font-size: 12px; color: #475569;"><strong>Date:</strong> ${displayDate}</p>
            <p style="margin: 0 0 14px; font-size: 14px; line-height: 1.5;">${summaryLine}</p>
            <p style="margin: 14px 0 0; font-size: 12px; color: #64748b;">Sent at: ${getNowDateTime()}</p>
        </div>
    `;

    return { subject, text, html, summaryLine };
}

// AUTH & OTP ROUTES
app.post('/api/otp/send', async (req, res) => {
    try {
        const email = normalizeEmail(req.body?.email || req.body?.contact);
        const purpose = String(req.body?.purpose || 'register').trim().toLowerCase();

        if (!isValidEmail(email)) {
            return res.json({ success: false, message: 'Please enter a valid Email Address.' });
        }

        const otp = String(crypto.randomInt(100000, 999999));
        const expiresInSeconds = 60;
        const expiresAt = Date.now() + expiresInSeconds * 1000;
        const cacheKey = `${purpose}:${email}`;

        otpStore.set(cacheKey, {
            otp,
            expiresAt,
            verified: false
        });

        const purposeLabel = purpose === 'reset' ? 'Password Reset' : 'Account Registration';
        const mailResult = await dispatchEmail({
            to: email,
            subject: `${COMPANY_NAME} - ${purposeLabel} OTP`,
            text: `Your 6-digit OTP for ${purposeLabel} is ${otp}. Valid for 1 minute.`,
            html: `
                <div style="font-family: Arial, sans-serif; padding: 16px;">
                    <h3>${COMPANY_NAME}</h3>
                    <p>Your 6-digit OTP for <strong>${purposeLabel}</strong> is:</p>
                    <p style="font-size: 24px; font-weight: bold; letter-spacing: 4px;">${otp}</p>
                    <p style="color: #64748b; font-size: 12px;">This OTP expires in 1 minute.</p>
                </div>
            `
        });

        if (!mailResult.success) {
            otpStore.delete(cacheKey);
            return res.json({
                success: false,
                message: mailResult.message || 'Failed to send OTP email.'
            });
        }

        return res.json({
            success: true,
            expiresInSeconds,
            message: mailResult.message || `6-digit OTP sent to ${email}.`
        });
    } catch (err) {
        console.error('OTP send error:', err);
        return res.status(500).json({ success: false, message: 'Failed to send OTP.' });
    }
});

app.post('/api/otp/verify', (req, res) => {
    const email = normalizeEmail(req.body?.email || req.body?.contact);
    const purpose = String(req.body?.purpose || 'register').trim().toLowerCase();
    const otp = String(req.body?.otp || '').trim();

    const record = otpStore.get(`${purpose}:${email}`);
    if (!record) {
        return res.json({ success: false, message: 'OTP not found. Please request a new OTP.' });
    }
    if (Date.now() > record.expiresAt) {
        otpStore.delete(`${purpose}:${email}`);
        return res.json({ success: false, message: 'OTP has expired. Please click Resend.' });
    }
    if (record.otp !== otp) {
        return res.json({ success: false, message: 'Invalid 6-digit OTP.' });
    }

    record.verified = true;
    otpStore.set(`${purpose}:${email}`, record);

    return res.json({ success: true, message: 'OTP verified successfully.' });
});

app.post('/api/register', (req, res) => {
    const username = String(req.body?.username || '').trim();
    const email = normalizeEmail(req.body?.email || req.body?.contact);
    const password = String(req.body?.password || '');

    if (username.length < 3) {
        return res.json({ success: false, message: 'Username must be at least 3 characters.' });
    }
    if (!isValidEmail(email)) {
        return res.json({ success: false, message: 'Valid email address is required.' });
    }
    if (password.length < 4) {
        return res.json({ success: false, message: 'Password must be at least 4 characters.' });
    }

    const existingIndex = store.users.findIndex((u) => normalizeEmail(u.email) === email);
    const userRecord = {
        id: existingIndex >= 0 ? store.users[existingIndex].id : email,
        username,
        email,
        passwordHash: hashPassword(password),
        updatedAt: getNowDateTime()
    };

    if (existingIndex >= 0) {
        store.users[existingIndex] = userRecord;
    } else {
        store.users.push({ ...userRecord, createdAt: getNowDateTime() });
    }

    otpStore.delete(`register:${email}`);
    saveStore();

    return res.json({ success: true, message: 'Registration successful.' });
});

app.post('/api/login', (req, res) => {
    const email = normalizeEmail(req.body?.email || req.body?.contact);
    const password = String(req.body?.password || '');

    if (!isValidEmail(email) || !password) {
        return res.json({ success: false, message: 'Please enter valid email address and password.' });
    }

    const user = store.users.find((u) => normalizeEmail(u.email) === email);
    if (user && user.passwordHash) {
        if (!verifyPassword(password, user.passwordHash)) {
            return res.json({ success: false, message: 'Invalid email address or password.' });
        }
        const derivedName = user.username || email.split('@')[0];
        return res.json({
            success: true,
            userId: email,
            email,
            username: derivedName
        });
    }

    const derivedName = email.split('@')[0];
    store.users.push({
        id: email,
        username: derivedName,
        email,
        passwordHash: hashPassword(password),
        createdAt: getNowDateTime()
    });
    saveStore();

    return res.json({
        success: true,
        userId: email,
        email,
        username: derivedName
    });
});

app.post('/api/password/reset', (req, res) => {
    const email = normalizeEmail(req.body?.email || req.body?.contact);
    const newPassword = String(req.body?.newPassword || '');

    if (!isValidEmail(email)) {
        return res.json({ success: false, message: 'Invalid email address.' });
    }
    if (newPassword.length < 4) {
        return res.json({ success: false, message: 'Password must be at least 4 characters.' });
    }

    const existingIndex = store.users.findIndex((u) => normalizeEmail(u.email) === email);
    if (existingIndex >= 0) {
        store.users[existingIndex].passwordHash = hashPassword(newPassword);
        store.users[existingIndex].updatedAt = getNowDateTime();
    } else {
        store.users.push({
            id: email,
            username: email.split('@')[0],
            email,
            passwordHash: hashPassword(newPassword),
            createdAt: getNowDateTime()
        });
    }

    otpStore.delete(`reset:${email}`);
    saveStore();

    return res.json({ success: true, message: 'Password updated successfully.' });
});

app.post('/api/logout', (req, res) => {
    return res.json({ success: true, message: 'Logged out.' });
});

// PER-EMAIL EMPLOYEE ADVANCE & LEDGER ROUTES
app.get('/api/advances', requireAccount, (req, res) => {
    const accountEmail = req.accountEmail;
    const list = store.employees
        .filter((e) => normalizeEmail(e.ownerEmail || e.userId) === accountEmail)
        .map((e) => {
            const totalAdvance = parseAmount(e.totalAdvance);
            const totalDeducted = parseAmount(e.totalDeducted);
            const balance =
                e.status === 'Cleared' && totalDeducted >= totalAdvance
                    ? 0
                    : Math.max(0, totalAdvance - totalDeducted);
            return {
                ...e,
                email: sanitizeEmployeeEmail(e.email),
                totalAdvance,
                totalDeducted,
                balance,
                status: balance <= 0 ? 'Cleared' : 'Pending',
                lastUpdated: String(e.lastUpdated || getNowDateTime()).trim()
            };
        });
    return res.json(list);
});

app.post('/api/advances/add', requireAccount, (req, res) => {
    const accountEmail = req.accountEmail;
    const employeeId = String(req.body?.employeeId || '').trim();
    const empName = String(req.body?.empName || '').trim();
    const empEmail = sanitizeEmployeeEmail(req.body?.email);
    const advanceAmount = parseAmount(req.body?.advanceAmount);
    const deductedAmount = parseAmount(req.body?.deductedAmount);
    const statusOption = String(req.body?.statusOption || '').trim();
    const entryDate = String(req.body?.entryDate || getNowDateTime()).trim();

    if (!employeeId || !empName) {
        return res.status(400).json({ success: false, error: 'Employee ID and Employee Name are required.' });
    }

    let emp = store.employees.find(
        (e) =>
            normalizeEmail(e.ownerEmail || e.userId) === accountEmail &&
            String(e.id).toLowerCase() === employeeId.toLowerCase()
    );

    if (!emp) {
        emp = {
            id: employeeId,
            ownerEmail: accountEmail,
            userId: accountEmail,
            name: empName,
            email: empEmail,
            totalAdvance: 0,
            totalDeducted: 0,
            balance: 0,
            status: 'Pending',
            lastUpdated: entryDate
        };
        store.employees.push(emp);
    } else {
        emp.ownerEmail = accountEmail;
        emp.userId = accountEmail;
        emp.name = empName;
        emp.email = empEmail || sanitizeEmployeeEmail(emp.email);
        emp.totalAdvance = parseAmount(emp.totalAdvance);
        emp.totalDeducted = parseAmount(emp.totalDeducted);
        emp.lastUpdated = entryDate;
    }

    if (advanceAmount > 0) {
        emp.totalAdvance = parseAmount(emp.totalAdvance + advanceAmount);
        store.transactions.push({
            transactionId: store.nextTxnId++,
            ownerEmail: accountEmail,
            userId: accountEmail,
            employeeId: emp.id,
            employeeName: emp.name,
            type: 'ADVANCE',
            amount: advanceAmount,
            createdAt: entryDate
        });
    }

    if (deductedAmount > 0) {
        emp.totalDeducted = parseAmount(emp.totalDeducted + deductedAmount);
        store.transactions.push({
            transactionId: store.nextTxnId++,
            ownerEmail: accountEmail,
            userId: accountEmail,
            employeeId: emp.id,
            employeeName: emp.name,
            type: 'DEDUCTION',
            amount: deductedAmount,
            createdAt: entryDate
        });
    }

    if (statusOption === 'Cleared') {
        emp.balance = 0;
        emp.status = 'Cleared';
    } else {
        emp.balance = Math.max(0, parseAmount(emp.totalAdvance) - parseAmount(emp.totalDeducted));
        emp.status = statusOption || (emp.balance <= 0 ? 'Cleared' : 'Pending');
    }

    saveStore();
    return res.json({ success: true, employee: emp });
});

app.put('/api/advances/:id/update-name', requireAccount, (req, res) => {
    const accountEmail = req.accountEmail;
    const empId = String(req.params.id || '').trim();
    const emp = store.employees.find(
        (e) => normalizeEmail(e.ownerEmail || e.userId) === accountEmail && String(e.id) === empId
    );

    if (!emp) {
        return res.status(404).json({ success: false, error: 'Employee not found.' });
    }

    const nextName = String(req.body?.name || '').trim();
    const nextEmail =
        req.body?.email !== undefined ? sanitizeEmployeeEmail(req.body.email) : sanitizeEmployeeEmail(emp.email);
    const statusOption = String(req.body?.statusOption || '').trim();
    const entryDate = String(req.body?.entryDate || getNowDateTime()).trim();

    if (nextName) {
        emp.name = nextName;
        store.transactions.forEach((tx) => {
            if (normalizeEmail(tx.ownerEmail || tx.userId) === accountEmail && String(tx.employeeId) === empId) {
                tx.employeeName = nextName;
            }
        });
    }

    emp.email = nextEmail;
    emp.totalAdvance = parseAmount(emp.totalAdvance);
    emp.totalDeducted = parseAmount(emp.totalDeducted);
    emp.lastUpdated = entryDate;

    if (statusOption === 'Cleared') {
        emp.balance = 0;
        emp.status = 'Cleared';
    } else {
        emp.balance = Math.max(0, emp.totalAdvance - emp.totalDeducted);
        emp.status = statusOption || (emp.balance <= 0 ? 'Cleared' : 'Pending');
    }

    saveStore();
    return res.json({ success: true, employee: emp });
});

app.post('/api/advances/import', requireAccount, (req, res) => {
    const accountEmail = req.accountEmail;
    const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];

    if (!rows.length) {
        return res.status(400).json({ success: false, error: 'No rows provided for import.' });
    }

    let importedCount = 0;
    rows.forEach((r) => {
        const id = String(r.id || '').trim();
        const name = String(r.name || '').trim();
        if (!id || !name) return;

        const empEmail = sanitizeEmployeeEmail(r.email);
        const totalAdvance = parseAmount(r.totalAdvance);
        const totalDeducted = parseAmount(r.totalDeducted);
        const balance = Math.max(0, totalAdvance - totalDeducted);
        const lastUpdated = String(r.lastUpdated || getNowDateTime()).trim();

        const existingIndex = store.employees.findIndex(
            (e) =>
                normalizeEmail(e.ownerEmail || e.userId) === accountEmail &&
                String(e.id).toLowerCase() === id.toLowerCase()
        );

        const record = {
            id,
            ownerEmail: accountEmail,
            userId: accountEmail,
            name,
            email: empEmail,
            totalAdvance,
            totalDeducted,
            balance,
            status: balance <= 0 ? 'Cleared' : 'Pending',
            lastUpdated
        };

        if (existingIndex >= 0) {
            store.employees[existingIndex] = record;
        } else {
            store.employees.push(record);
        }
        importedCount += 1;
    });

    saveStore();
    return res.json({ success: true, importedCount });
});

app.delete('/api/advances/all', requireAccount, (req, res) => {
    const accountEmail = req.accountEmail;
    store.employees = store.employees.filter((e) => normalizeEmail(e.ownerEmail || e.userId) !== accountEmail);
    saveStore();
    return res.json({ success: true, message: 'All employee records deleted.' });
});

app.delete('/api/advances/:id', requireAccount, (req, res) => {
    const accountEmail = req.accountEmail;
    const empId = String(req.params.id || '').trim();
    const beforeLen = store.employees.length;

    store.employees = store.employees.filter(
        (e) => !(normalizeEmail(e.ownerEmail || e.userId) === accountEmail && String(e.id) === empId)
    );

    if (store.employees.length === beforeLen) {
        return res.status(404).json({ success: false, error: 'Employee record not found.' });
    }

    saveStore();
    return res.json({ success: true, message: 'Employee record deleted.' });
});

// PER-EMAIL TRANSACTION HISTORY ROUTES
app.get('/api/reports/history', requireAccount, (req, res) => {
    const accountEmail = req.accountEmail;
    const txns = store.transactions.filter((t) => normalizeEmail(t.ownerEmail || t.userId) === accountEmail);
    return res.json(txns);
});

app.delete('/api/reports/history/all', requireAccount, (req, res) => {
    const accountEmail = req.accountEmail;
    store.transactions = store.transactions.filter((t) => normalizeEmail(t.ownerEmail || t.userId) !== accountEmail);
    saveStore();
    return res.json({ success: true, message: 'All transaction history deleted.' });
});

app.delete('/api/reports/history/:transactionId', requireAccount, (req, res) => {
    const accountEmail = req.accountEmail;
    const txnId = Number(req.params.transactionId);
    const beforeLen = store.transactions.length;

    store.transactions = store.transactions.filter(
        (t) => !(normalizeEmail(t.ownerEmail || t.userId) === accountEmail && Number(t.transactionId) === txnId)
    );

    if (store.transactions.length === beforeLen) {
        return res.status(404).json({ success: false, error: 'Transaction not found.' });
    }

    saveStore();
    return res.json({ success: true, message: 'Transaction deleted.' });
});

// EMAIL NOTIFICATION ROUTE WITH DATE
app.post('/api/notifications/send', requireAccount, async (req, res) => {
    try {
        const {
            to,
            email,
            employeeName,
            advanceAmount = 0,
            deductedAmount = 0,
            balanceAmount = null,
            statusChoice = '',
            isNotUpdated = false,
            entryDate = '',
            formattedDate = '',
            message
        } = req.body || {};

        const recipient = sanitizeEmployeeEmail(email || to);
        if (!recipient) {
            return res.status(400).json({ success: false, message: 'Valid employee email is required.' });
        }

        const content = buildUpdateEmailContent({
            employeeName,
            advanceAmount,
            deductedAmount,
            balanceAmount,
            statusChoice,
            isNotUpdated,
            entryDate,
            formattedDate,
            message
        });

        const result = await dispatchEmail({
            to: recipient,
            subject: content.subject,
            text: content.text,
            html: content.html
        });

        return res.json({
            success: result.success,
            simulated: Boolean(result.simulated),
            message: result.message,
            summaryLine: content.summaryLine
        });
    } catch (err) {
        console.error('Error sending notification email:', err);
        return res.status(500).json({ success: false, message: 'Failed to send email notification.' });
    }
});

app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(ACTIVE_PORT, () => {
    console.log(`${COMPANY_NAME} server running at http://localhost:${ACTIVE_PORT}`);
});
