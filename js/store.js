// js/store.js - State Management & Accounting Engine

import * as db from './db.js?v=3';

// Default Chart of Accounts matching Thai Accounting Standards with Express Hierarchy
export const DEFAULT_ACCOUNTS = [
    // 1. Assets (สินทรัพย์)
    { code: '1000-00', name: 'สินทรัพย์', category: 'asset', type: 'control', level: 1, parentCode: '' },
    { code: '1100-00', name: 'สินทรัพย์หมุนเวียน', category: 'asset', type: 'control', level: 2, parentCode: '1000-00' },
    { code: '1110-00', name: 'เงินสดและเงินฝากธนาคาร', category: 'asset', type: 'control', level: 3, parentCode: '1100-00' },
    { code: '1111-00', name: 'เงินสด', category: 'asset', type: 'posting', level: 4, parentCode: '1110-00' },
    { code: '1112-00', name: 'เงินฝากธนาคาร', category: 'asset', type: 'posting', level: 4, parentCode: '1110-00' },
    { code: '1120-00', name: 'ลูกหนี้การค้าและลูกหนี้อื่น', category: 'asset', type: 'control', level: 3, parentCode: '1100-00' },
    { code: '1121-00', name: 'ลูกหนี้การค้า', category: 'asset', type: 'posting', level: 4, parentCode: '1120-00' },
    { code: '1150-00', name: 'ภาษีซื้อและภาษีรอเรียกคืน', category: 'asset', type: 'control', level: 3, parentCode: '1100-00' },
    { code: '1151-00', name: 'ภาษีซื้อ', category: 'asset', type: 'posting', level: 4, parentCode: '1150-00' },
    { code: '1152-00', name: 'ภาษีเงินได้ถูกหัก ณ ที่จ่าย (WHT สินทรัพย์)', category: 'asset', type: 'posting', level: 4, parentCode: '1150-00' },
    { code: '1200-00', name: 'ลูกหนี้เงินให้กู้ยืมแก่กรรมการและลูกจ้าง', category: 'asset', type: 'control', level: 2, parentCode: '1000-00' },
    { code: '1300-00', name: 'เงินลงทุนในบริษัทในเครือ', category: 'asset', type: 'control', level: 2, parentCode: '1000-00' },
    { code: '1400-00', name: 'ที่ดิน อาคารและอุปกรณ์สุทธิ', category: 'asset', type: 'control', level: 2, parentCode: '1000-00' },
    { code: '1410-00', name: 'ที่ดิน อาคาร และอุปกรณ์', category: 'asset', type: 'posting', level: 3, parentCode: '1400-00' },
    { code: '1500-00', name: 'สินทรัพย์อื่น ๆ', category: 'asset', type: 'control', level: 2, parentCode: '1000-00' },
    { code: '1500-01', name: 'กรมธรรม์ประกันอัคคีภัย-สินค้าและอาคาร', category: 'asset', type: 'posting', level: 3, parentCode: '1500-00' },
    { code: '1500-02', name: 'กรมธรรม์ประกันอัคคีภัย-ยานพาหนะ', category: 'asset', type: 'posting', level: 3, parentCode: '1500-00' },
    { code: '1500-03', name: 'กรมธรรม์ประกันอุบัติเหตุพนักงาน', category: 'asset', type: 'posting', level: 3, parentCode: '1500-00' },
    { code: '1500-04', name: 'พันธบัตรโทรศัพท์', category: 'asset', type: 'posting', level: 3, parentCode: '1500-00' },
    { code: '1500-05', name: 'ดอกเบี้ยรอตัดบัญชี', category: 'asset', type: 'posting', level: 3, parentCode: '1500-00' },
    
    // 2. Liabilities (หนี้สิน)
    { code: '2000-00', name: 'หนี้สิน', category: 'liability', type: 'control', level: 1, parentCode: '' },
    { code: '2100-00', name: 'หนี้สินหมุนเวียน', category: 'liability', type: 'control', level: 2, parentCode: '2000-00' },
    { code: '2110-00', name: 'เจ้าหนี้การค้าและเจ้าหนี้อื่น', category: 'liability', type: 'control', level: 3, parentCode: '2100-00' },
    { code: '2111-00', name: 'เจ้าหนี้การค้า', category: 'liability', type: 'posting', level: 4, parentCode: '2110-00' },
    { code: '2150-00', name: 'ภาษีค้างจ่าย', category: 'liability', type: 'control', level: 3, parentCode: '2100-00' },
    { code: '2151-00', name: 'ภาษีขาย', category: 'liability', type: 'posting', level: 4, parentCode: '2150-00' },
    { code: '2161-00', name: 'ภาษีเงินได้หัก ณ ที่จ่ายค้างจ่าย (WHT หนี้สิน)', category: 'liability', type: 'posting', level: 4, parentCode: '2150-00' },
    { code: '2200-00', name: 'เงินกู้ยืมระยะยาว', category: 'liability', type: 'control', level: 2, parentCode: '2000-00' },
    { code: '2210-00', name: 'เงินกู้ยืมระยะยาว', category: 'liability', type: 'posting', level: 3, parentCode: '2200-00' },
    { code: '2300-00', name: 'หนี้สินอื่น ๆ', category: 'liability', type: 'control', level: 2, parentCode: '2000-00' },
    
    // 3. Equity (ส่วนของผู้ถือหุ้น)
    { code: '3000-00', name: 'ส่วนของผู้ถือหุ้น', category: 'equity', type: 'control', level: 1, parentCode: '' },
    { code: '3100-00', name: 'ทุนเรือนหุ้น', category: 'equity', type: 'control', level: 2, parentCode: '3000-00' },
    { code: '3110-00', name: 'ทุนจดทะเบียน', category: 'equity', type: 'posting', level: 3, parentCode: '3100-00' },
    { code: '3200-00', name: 'กำไรสะสม', category: 'equity', type: 'control', level: 2, parentCode: '3000-00' },
    { code: '3210-00', name: 'กำไรสะสม', category: 'equity', type: 'posting', level: 3, parentCode: '3200-00' },
    
    // 4. Revenues (รายได้)
    { code: '4000-00', name: 'รายได้', category: 'revenue', type: 'control', level: 1, parentCode: '' },
    { code: '4100-00', name: 'รายได้หลัก', category: 'revenue', type: 'control', level: 2, parentCode: '4000-00' },
    { code: '4111-00', name: 'รายได้จากการขายสินค้า', category: 'revenue', type: 'posting', level: 3, parentCode: '4100-00' },
    { code: '4112-00', name: 'รายได้จากการบริการ', category: 'revenue', type: 'posting', level: 3, parentCode: '4100-00' },
    { code: '4190-00', name: 'รายได้อื่น', category: 'revenue', type: 'posting', level: 2, parentCode: '4000-00' },
    
    // 5. Expenses (ค่าใช้จ่าย)
    { code: '5000-00', name: 'ค่าใช้จ่าย', category: 'expense', type: 'control', level: 1, parentCode: '' },
    { code: '5100-00', name: 'ต้นทุนขายและบริการ', category: 'expense', type: 'control', level: 2, parentCode: '5000-00' },
    { code: '5111-00', name: 'ต้นทุนสินค้าที่ขาย', category: 'expense', type: 'posting', level: 3, parentCode: '5100-00' },
    { code: '5200-00', name: 'ค่าใช้จ่ายในการบริหาร', category: 'expense', type: 'control', level: 2, parentCode: '5000-00' },
    { code: '5210-00', name: 'เงินเดือนและโบนัสพนักงาน', category: 'expense', type: 'posting', level: 3, parentCode: '5200-00' },
    { code: '5220-00', name: 'ค่าเช่าสถานที่', category: 'expense', type: 'posting', level: 3, parentCode: '5200-00' },
    { code: '5230-00', name: 'ค่าน้ำ ค่าไฟ ค่าโทรศัพท์', category: 'expense', type: 'posting', level: 3, parentCode: '5200-00' },
    { code: '5240-00', name: 'ค่าบริการขนส่ง', category: 'expense', type: 'posting', level: 3, parentCode: '5200-00' },
    { code: '5250-00', name: 'ค่าใช้จ่ายเบ็ดเตล็ด', category: 'expense', type: 'posting', level: 3, parentCode: '5200-00' },
    
    // Other accounts
    { code: '6000-00', name: 'ภาษีเงินได้นิติบุคคล', category: 'expense', type: 'posting', level: 1, parentCode: '' },
    { code: '9999-99', name: 'บัญชีพัก', category: 'equity', type: 'posting', level: 1, parentCode: '' }
];

// Migration Mapper for legacy codes
const CODE_MIGRATION_MAP = {
    '111100': '1111-00', '111200': '1112-00', '112100': '1121-00',
    '115100': '1151-00', '115200': '1152-00', '141000': '1410-00',
    '211100': '2111-00', '215100': '2151-00', '216100': '2161-00',
    '221000': '2210-00', '311000': '3110-00', '321000': '3210-00',
    '411000': '4111-00', '412000': '4112-00', '419000': '4190-00',
    '511000': '5111-00', '521000': '5210-00', '522000': '5220-00',
    '523000': '5230-00', '524000': '5240-00', '525000': '5250-00'
};

/**
 * Initialize default settings and seed accounts if empty
 */
export async function initializeStore() {
    await db.openDB();
    const existingAccounts = await db.getAll('accounts');
    
    const hasTreeStructure = existingAccounts.some(a => a.code === '1000-00');
    
    if (existingAccounts.length === 0) {
        console.log('Seeding default chart of accounts...');
        await db.bulkPut('accounts', DEFAULT_ACCOUNTS);
    } else if (!hasTreeStructure) {
        console.log('Migrating old flat accounts to new hierarchical accounts...');
        // 1. Re-seed accounts
        await db.clearStore('accounts');
        await db.bulkPut('accounts', DEFAULT_ACCOUNTS);
        
        // 2. Migrate existing journal entries
        const allJournals = await db.getAll('journalEntries');
        for (const entry of allJournals) {
            let modified = false;
            for (const line of entry.lines) {
                if (CODE_MIGRATION_MAP[line.accountCode]) {
                    line.accountCode = CODE_MIGRATION_MAP[line.accountCode];
                    modified = true;
                }
            }
            if (modified) {
                await db.putItem('journalEntries', entry);
            }
        }
        console.log('Migration completed successfully.');
    }

    // Seed default customers (Debtors)
    const existingCustomers = await db.getAll('customers');
    if (existingCustomers.length === 0) {
        console.log('Seeding default customers...');
        const defaultCustomers = [
            { name: 'บริษัท บิ๊กเทรดดิ้ง จำกัด', taxId: '0105561001234', address: '88/8 อาคารสุขุมวิททาวเวอร์ ชั้น 15 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพมหานคร 10110', phone: '02-1234567', email: 'info@bigtrading.co.th', contactPerson: 'คุณสมชาย', creditTerm: 30 },
            { name: 'ห้างหุ้นส่วนจำกัด สมาร์ทเซอร์วิส', taxId: '0103559005678', address: '456 ซอยลาดพร้าว 101 แขวงคลองจั่น เขตบางกะปิ กรุงเทพมหานคร 10240', phone: '02-7654321', email: 'contact@smartservice.com', contactPerson: 'คุณวิภา', creditTerm: 15 },
            { name: 'บริษัท กรุงเทพพัฒนา จำกัด', taxId: '0105557009999', address: '99 ถนนสาทรใต้ แขวงทุ่งมหาเมฆ เขตสาทร กรุงเทพมหานคร 10120', phone: '02-9999999', email: 'billing@bkkdev.co.th', contactPerson: 'คุณประพันธ์', creditTerm: 45 }
        ];
        await db.bulkPut('customers', defaultCustomers);
    }

    // Seed default suppliers (Creditors)
    const existingSuppliers = await db.getAll('suppliers');
    if (existingSuppliers.length === 0) {
        console.log('Seeding default suppliers...');
        const defaultSuppliers = [
            { name: 'บริษัท ซัพพลายคอร์ปอเรชั่น จำกัด', taxId: '0105552002345', address: '111/1 ถนนวิภาวดีรังสิต แขวงตลาดบางเขน เขตหลักสี่ กรุงเทพมหานคร 10210', phone: '02-5555555', email: 'orders@supplycorp.co.th', contactPerson: 'คุณอุดม', creditTerm: 30, bankAccount: 'ธนาคารกสิกรไทย 012-3-45678-9' },
            { name: 'บจก. การไฟฟ้าส่วนภูมิภาค (จำลอง)', taxId: '0105531002222', address: '200 ถนนงามวงศ์วาน แขวงลาดยาว เขตจตุจักร กรุงเทพมหานคร 10900', phone: '02-5890100', email: 'billing@pea.co.th', contactPerson: 'ฝ่ายการเงิน', creditTerm: 7, bankAccount: 'ธนาคารกรุงไทย 111-2-33333-4' },
            { name: 'บริษัท ดิจิทัล โซลูชั่นส์ จำกัด', taxId: '0105562008888', address: '55 อาคารเทคโนโลยีทาวเวอร์ ถนนรัชดาภิเษก แขวงห้วยขวาง เขตห้วยขวาง กรุงเทพมหานคร 10310', phone: '02-8888888', email: 'support@digitalsol.co.th', contactPerson: 'คุณนลิน', creditTerm: 30, bankAccount: 'ธนาคารไทยพาณิชย์ 222-3-44444-5' }
        ];
        await db.bulkPut('suppliers', defaultSuppliers);
    }

    const companyProfile = await db.getByKey('settings', 'company_profile');
    if (!companyProfile) {
        const activeCode = db.getActiveCompanyCode();
        let companyName = 'บริษัท บัญชีรุ่งเรือง จำกัด (มหาชน)';
        try {
            const companies = await db.getCompanies();
            const currentComp = companies.find(c => c.code === activeCode);
            if (currentComp) {
                companyName = currentComp.name;
            }
        } catch (err) {
            console.error('Error fetching company name for seeding:', err);
        }
        await db.putItem('settings', {
            key: 'company_profile',
            name: companyName,
            taxId: '0105500000000',
            address: 'กรุงเทพมหานคร',
            currency: 'THB',
            shares: 100000,
            par: 10,
            paid: 1000000
        });
    }

    // Seed default expense catalog templates if empty
    const existingCatalog = await db.getAll('expenseCatalog');
    if (existingCatalog.length === 0) {
        console.log('Seeding default expense catalog templates...');
        const defaultTemplates = [
            { code: 'ค่าขนส่ง', name: 'ค่าขนส่งและเดินทาง', nameEn: 'Transportation & Travel', category: '01', unit: 'ครั้ง', vatType: 'none', amount: 0.00, remarks: '', accountCode: '5240-00' },
            { code: 'ค่าเช่า', name: 'ค่าเช่าสถานที่', nameEn: 'Rent Expense', category: '01', unit: 'ครั้ง', vatType: 'none', amount: 0.00, remarks: '', accountCode: '5220-00' },
            { code: 'ค่าไฟ', name: 'ค่าน้ำ ค่าไฟ ค่าโทรศัพท์', nameEn: 'Water, Electricity & Telephone', category: '01', unit: 'ครั้ง', vatType: 'none', amount: 0.00, remarks: '', accountCode: '5230-00' },
            { code: 'เงินเดือน', name: 'เงินเดือนและโบนัสพนักงาน', nameEn: 'Salaries & Bonuses', category: '01', unit: 'ครั้ง', vatType: 'none', amount: 0.00, remarks: '', accountCode: '5210-00' },
            { code: 'เบ็ดเตล็ด', name: 'ค่าใช้จ่ายเบ็ดเตล็ด', nameEn: 'Miscellaneous Expense', category: '01', unit: 'ครั้ง', vatType: 'none', amount: 0.00, remarks: '', accountCode: '5250-00' },
            { code: 'วัตถุดิบ', name: 'ต้นทุนสินค้า/วัตถุดิบ', nameEn: 'Cost of Goods Sold', category: '01', unit: 'ครั้ง', vatType: 'none', amount: 0.00, remarks: '', accountCode: '5111-00' },
            { code: 'ภงด.53', name: 'ภาษีหัก ณ ที่จ่ายค้างจ่าย ภ.ง.ด.53', nameEn: 'Withholding Tax Payable PND53', category: '01', unit: 'ครั้ง', vatType: 'none', amount: 0.00, remarks: '', accountCode: '2161-00' }
        ];
        await db.bulkPut('expenseCatalog', defaultTemplates);
    }

    // Seed default payment/receipt methods if empty
    const existingMethods = await db.getAll('paymentMethods');
    if (existingMethods.length === 0) {
        console.log('Seeding default payment/receipt methods...');
        const defaultMethods = [
            // Receipt methods
            { code: 'CH', name: 'รับเช็ค', nameEn: 'Cheque Received', isCheque: true, bankCode: 'B2', accountCode: '1140-02', type: 'receipt' },
            { code: 'CH_CASH', name: 'รับเงินสด', nameEn: 'Cash Received', isCheque: false, bankCode: '', accountCode: '1111-00', type: 'receipt' },
            { code: 'TR_IN', name: 'เงินโอนเข้าบัญชี (ธนาคาร)', nameEn: 'Bank Transfer In', isCheque: false, bankCode: 'S1', accountCode: '1112-00', type: 'receipt' },
            { code: 'TX_WHT', name: 'ภาษีถูกหัก ณ ที่จ่าย (WHT สินทรัพย์)', nameEn: 'Tax Withholding Receivable', isCheque: false, bankCode: '', accountCode: '1152-00', type: 'receipt' },
            { code: 'DC_DISC', name: 'ส่วนลดเงินสด (จ่าย)', nameEn: 'Cash Discount Expense', isCheque: false, bankCode: '', accountCode: '5250-00', type: 'receipt' },
            
            // Payment methods
            { code: 'QP', name: 'เช็คจ่ายล่วงหน้า', nameEn: 'Post Date Cheque Pay', isCheque: true, bankCode: 'C1', accountCode: '1112-00', type: 'payment' },
            { code: 'CS_PAY', name: 'จ่ายเงินสด', nameEn: 'Cash Paid', isCheque: false, bankCode: '', accountCode: '1111-00', type: 'payment' },
            { code: 'TR_OUT', name: 'เงินโอนออกจากบัญชี (ธนาคาร)', nameEn: 'Bank Transfer Out', isCheque: false, bankCode: 'S2', accountCode: '1112-00', type: 'payment' },
            { code: 'TS_WHT', name: 'ภาษีหัก ณ ที่จ่ายค้างจ่าย (WHT หนี้สิน)', nameEn: 'Tax Withholding Payable', isCheque: false, bankCode: '', accountCode: '2161-00', type: 'payment' },
            { code: 'DC_EARN', name: 'ส่วนลดเงินสด (รับ)', nameEn: 'Cash Discount Earned', isCheque: false, bankCode: '', accountCode: '4190-00', type: 'payment' }
        ];
        await db.bulkPut('paymentMethods', defaultMethods);
    }
}

/**
 * Get all accounts ordered by code
 */
export async function getAccounts() {
    const accounts = await db.getAll('accounts');
    return accounts.sort((a, b) => a.code.localeCompare(b.code));
}

/**
 * Get all journal entries sorted by date descending, or paginated
 */
export async function getJournalEntries(limit = 100, offset = 0) {
    const entries = await db.getAll('journalEntries');
    // Sort descending by date, then by id
    entries.sort((a, b) => {
        const dateCompare = b.date.localeCompare(a.date);
        return dateCompare !== 0 ? dateCompare : b.id - a.id;
    });
    return entries.slice(offset, offset + limit);
}

/**
 * Auto-Post Invoice to General Journal
 */
export async function postInvoiceToJournal(invoice) {
    const subtotal = invoice.subtotal;
    const vat = invoice.vatAmount || 0;
    const wht = invoice.whtAmount || 0;
    const isPaid = invoice.status === 'paid';
    
    const lines = [];

    if (isPaid) {
        // Cash Sale / Paid Invoice:
        // Debit: Cash/Bank (1112-00) = Subtotal + VAT - WHT
        // Debit: WHT Receivable (1152-00) = WHT (if any)
        // Credit: Sales Income (4111-00) = Subtotal (or Service Income 4112-00 if services)
        // Credit: Sales VAT (2151-00) = VAT (if any)
        const netCash = subtotal + vat - wht;
        lines.push({ accountCode: '1112-00', debit: netCash, credit: 0 });
        
        if (wht > 0) {
            lines.push({ accountCode: '1152-00', debit: wht, credit: 0 });
        }
    } else {
        // Unpaid Invoice (On Credit):
        // Debit: Accounts Receivable (1121-00) = Subtotal + VAT
        // Credit: Sales Income (4111-00) = Subtotal
        // Credit: Sales VAT (2151-00) = VAT (if any)
        lines.push({ accountCode: '1121-00', debit: subtotal + vat, credit: 0 });
    }

    // Determine Revenue Account based on service or products
    const revenueAccount = invoice.items.some(i => i.description.includes('บริการ') || i.description.includes('ค่าจ้าง')) ? '4112-00' : '4111-00';
    lines.push({ accountCode: revenueAccount, debit: 0, credit: subtotal });

    if (vat > 0) {
        lines.push({ accountCode: '2151-00', debit: 0, credit: vat });
    }

    const journalEntry = {
        date: invoice.date,
        description: `บันทึกรายการขายตามใบแจ้งหนี้เลขที่ ${invoice.id} (${invoice.customerName})`,
        reference: invoice.id,
        lines: lines,
        vatType: vat > 0 ? 'sales' : 'none',
        vatAmount: vat,
        whtType: wht > 0 ? `${invoice.whtRate}` : 'none',
        whtAmount: wht,
        partyName: invoice.customerName,
        taxId: invoice.taxId || ''
    };

    const entryId = await db.putItem('journalEntries', journalEntry);
    invoice.journalId = entryId;
    await db.putItem('invoices', invoice);
    return entryId;
}

/**
 * Auto-Post Bill (Expense) to General Journal
 */
export async function postBillToJournal(bill) {
    const subtotal = bill.subtotal;
    const vat = bill.vatAmount || 0;
    const wht = bill.whtAmount || 0;
    const isPaid = bill.status === 'paid';
    
    const lines = [];

    // Debit: Expense Account (Use bill's mapped expenseAccount, or fallback to description matching)
    let expenseAccount = bill.expenseAccount || '5250-00';
    if (!bill.expenseAccount) {
        const desc = bill.items[0]?.description || '';
        if (desc.includes('เงินเดือน')) expenseAccount = '5210-00';
        else if (desc.includes('เช่า')) expenseAccount = '5220-00';
        else if (desc.includes('น้ำ') || desc.includes('ไฟ') || desc.includes('โทรศัพท์') || desc.includes('อินเทอร์เน็ต')) expenseAccount = '5230-00';
        else if (desc.includes('ขนส่ง')) expenseAccount = '5240-00';
        else if (desc.includes('ซื้อสินค้า') || desc.includes('วัตถุดิบ')) expenseAccount = '5111-00'; // ต้นทุนสินค้า
    }

    lines.push({ accountCode: expenseAccount, debit: subtotal, credit: 0 });

    if (vat > 0) {
        lines.push({ accountCode: '1151-00', debit: vat, credit: 0 });
    }

    if (isPaid) {
        // Paid instantly:
        // Credit: Cash/Bank (1112-00) = Subtotal + VAT - WHT
        // Credit: WHT Payable (2161-00) = WHT (if any)
        const netCash = subtotal + vat - wht;
        lines.push({ accountCode: '1112-00', debit: 0, credit: netCash });
        
        if (wht > 0) {
            lines.push({ accountCode: '2161-00', debit: 0, credit: wht });
        }
    } else {
        // Accrued Payable:
        // Credit: Accounts Payable (2111-00) = Subtotal + VAT
        lines.push({ accountCode: '2111-00', debit: 0, credit: subtotal + vat });
    }

    const journalEntry = {
        date: bill.date,
        description: `บันทึกค่าใช้จ่ายตามใบเสร็จ/บิลเลขที่ ${bill.id} (${bill.vendorName})`,
        reference: bill.id,
        lines: lines,
        vatType: vat > 0 ? 'purchase' : 'none',
        vatAmount: vat,
        whtType: wht > 0 ? `${bill.whtRate}` : 'none',
        whtAmount: wht,
        partyName: bill.vendorName,
        taxId: bill.taxId || ''
    };

    const entryId = await db.putItem('journalEntries', journalEntry);
    bill.journalId = entryId;
    await db.putItem('bills', bill);
    return entryId;
}

/**
 * Calculate Trial Balance with hierarchical Roll-up
 * Returns list of accounts with their current accumulated Debit and Credit balances
 */
export async function getTrialBalance(startDate, endDate) {
    const accounts = await getAccounts();
    const entries = await db.getJournalEntriesRange(startDate, endDate);
    
    // Create map for rapid calculations
    const balances = {};
    for (const acc of accounts) {
        balances[acc.code] = { 
            code: acc.code, 
            name: acc.name, 
            category: acc.category, 
            type: acc.type || 'posting', 
            level: acc.level || 1, 
            parentCode: acc.parentCode || '', 
            debit: 0, 
            credit: 0 
        };
    }

    // Process all entries (posted to posting accounts)
    for (const entry of entries) {
        for (const line of entry.lines) {
            if (balances[line.accountCode]) {
                balances[line.accountCode].debit += line.debit;
                balances[line.accountCode].credit += line.credit;
            }
        }
    }

    // Roll up balances bottom-up (from level 5 down to level 1)
    const sortedByLevelDesc = [...accounts].sort((a, b) => (b.level || 1) - (a.level || 1));
    for (const acc of sortedByLevelDesc) {
        if (acc.parentCode && balances[acc.parentCode]) {
            balances[acc.parentCode].debit += balances[acc.code].debit;
            balances[acc.parentCode].credit += balances[acc.code].credit;
        }
    }

    return Object.values(balances);
}

/**
 * Calculate General Ledger for a specific account with running balance
 */
export async function getGeneralLedger(accountCode, startDate, endDate) {
    const account = await db.getByKey('accounts', accountCode);
    if (!account) throw new Error('Account not found');

    const entries = await db.getJournalEntriesRange(startDate, endDate);
    const ledgerLines = [];
    let runningBalance = 0;

    // Accounts increase on Debit if Asset/Expense, on Credit if Liability/Equity/Revenue
    const increaseOnDebit = ['asset', 'expense'].includes(account.category);

    for (const entry of entries) {
        for (const line of entry.lines) {
            if (line.accountCode === accountCode) {
                const debit = line.debit;
                const credit = line.credit;
                
                if (increaseOnDebit) {
                    runningBalance += (debit - credit);
                } else {
                    runningBalance += (credit - debit);
                }

                ledgerLines.push({
                    date: entry.date,
                    id: entry.id,
                    reference: entry.reference,
                    description: entry.description,
                    debit: debit,
                    credit: credit,
                    balance: runningBalance
                });
            }
        }
    }

    return {
        account: account,
        lines: ledgerLines,
        endingBalance: runningBalance
    };
}

/**
 * Generate Profit & Loss Statement (งบกำไรขาดทุน) with hierarchical support
 */
export async function getProfitAndLoss(startDate, endDate) {
    const trialBalance = await getTrialBalance(startDate, endDate);
    
    const revenues = [];
    const expenses = [];
    let totalRevenue = 0;
    let totalExpense = 0;

    for (const acc of trialBalance) {
        if (acc.category === 'revenue') {
            const balance = acc.credit - acc.debit; // Revenues normal balance is Credit
            if (balance !== 0) {
                revenues.push({ code: acc.code, name: acc.name, amount: balance, type: acc.type, level: acc.level });
                // Only add to total revenue if it's a top-level account (level 1)
                if (acc.level === 1 || !acc.parentCode) {
                    totalRevenue += balance;
                }
            }
        } else if (acc.category === 'expense') {
            const balance = acc.debit - acc.credit; // Expenses normal balance is Debit
            if (balance !== 0) {
                expenses.push({ code: acc.code, name: acc.name, amount: balance, type: acc.type, level: acc.level });
                // Only add to total expense if it's a top-level account (level 1)
                if (acc.level === 1 || !acc.parentCode) {
                    totalExpense += balance;
                }
            }
        }
    }

    return {
        revenues: revenues.sort((a,b) => a.code.localeCompare(b.code)),
        expenses: expenses.sort((a,b) => a.code.localeCompare(b.code)),
        totalRevenue,
        totalExpense,
        netProfit: totalRevenue - totalExpense
    };
}

/**
 * Generate Balance Sheet (งบแสดงฐานะการเงิน) with hierarchical support
 */
export async function getBalanceSheet(endDate) {
    // Cumulative from start, so we pass null as startDate
    const trialBalance = await getTrialBalance(null, endDate);
    
    // We need net profit up to this point to add to Retained Earnings
    const pl = await getProfitAndLoss(null, endDate);
    const netProfit = pl.netProfit;

    const assets = [];
    const liabilities = [];
    const equities = [];
    
    let totalAssets = 0;
    let totalLiabilities = 0;
    let totalEquity = 0;

    for (const acc of trialBalance) {
        if (acc.category === 'asset') {
            const balance = acc.debit - acc.credit; // Assets normal balance is Debit
            if (balance !== 0) {
                assets.push({ code: acc.code, name: acc.name, amount: balance, type: acc.type, level: acc.level });
                if (acc.level === 1 || !acc.parentCode) {
                    totalAssets += balance;
                }
            }
        } else if (acc.category === 'liability') {
            const balance = acc.credit - acc.debit; // Liabilities normal balance is Credit
            if (balance !== 0) {
                liabilities.push({ code: acc.code, name: acc.name, amount: balance, type: acc.type, level: acc.level });
                if (acc.level === 1 || !acc.parentCode) {
                    totalLiabilities += balance;
                }
            }
        } else if (acc.category === 'equity') {
            let balance = acc.credit - acc.debit; // Equity normal balance is Credit
            
            // Adjust Retained Earnings (3210-00) to include current period's net profit
            if (acc.code === '3210-00') {
                balance += netProfit;
            }
            
            if (balance !== 0) {
                equities.push({ code: acc.code, name: acc.name, amount: balance, type: acc.type, level: acc.level });
            }
        }
    }

    // Add netProfit to parent and grandparent equity accounts
    const eq3210 = equities.find(e => e.code === '3210-00');
    if (!eq3210 && netProfit !== 0) {
        equities.push({ code: '3210-00', name: 'กำไรสะสม', amount: netProfit, type: 'posting', level: 3, parentCode: '3200-00' });
    }
    
    const eq3200 = equities.find(e => e.code === '3200-00');
    if (eq3200) {
        eq3200.amount += netProfit;
    } else if (netProfit !== 0) {
        equities.push({ code: '3200-00', name: 'กำไรสะสม', amount: netProfit, type: 'control', level: 2, parentCode: '3000-00' });
    }

    const eq3000 = equities.find(e => e.code === '3000-00');
    if (eq3000) {
        eq3000.amount += netProfit;
    } else if (netProfit !== 0) {
        equities.push({ code: '3000-00', name: 'ส่วนของผู้ถือหุ้น', amount: netProfit, type: 'control', level: 1, parentCode: '' });
    }

    // Calculate totalEquity using level 1 accounts (or parentCode === "")
    for (const eq of equities) {
        if (eq.level === 1 || !eq.parentCode) {
            totalEquity += eq.amount;
        }
    }

    return {
        assets: assets.sort((a,b) => a.code.localeCompare(b.code)),
        liabilities: liabilities.sort((a,b) => a.code.localeCompare(b.code)),
        equities: equities.sort((a,b) => a.code.localeCompare(b.code)),
        totalAssets,
        totalLiabilities,
        totalEquity,
        equityAndLiabilities: totalLiabilities + totalEquity
    };
}

/**
 * Generate 100,000 journal entries in memory and write to IndexedDB in batches.
 * Highly optimized to run under ~10-15 seconds.
 */
export async function seedMassiveTransactions(count = 100000, onProgress) {
    console.log(`Starting generation of ${count} transactions...`);
    const batchSize = 10000;
    const batches = Math.ceil(count / batchSize);

    // Seed base starting balance or capital
    await db.clearStore('journalEntries');
    
    // Seed initial Capital Investment
    await db.putItem('journalEntries', {
        date: '2025-01-01',
        description: 'ผู้ถือหุ้นนำเงินมาลงทุนในบริษัท (ทุนจดทะเบียน)',
        reference: 'CAP-001',
        lines: [
            { accountCode: '1112-00', debit: 500000000, credit: 0 }, // 500M cash
            { accountCode: '3110-00', debit: 0, credit: 500000000 }
        ],
        vatType: 'none',
        vatAmount: 0,
        whtType: 'none',
        whtAmount: 0,
        partyName: 'ผู้ถือหุ้นทั้งหมด',
        taxId: ''
    });

    const categories = ['sales', 'service', 'rental', 'utility', 'supplies'];

    for (let b = 0; b < batches; b++) {
        const batchEntries = [];
        const startIdx = b * batchSize + 2; // +2 since CAP-001 is ID 1
        const endIdx = Math.min(count + 1, (b + 1) * batchSize + 1);

        for (let i = startIdx; i <= endIdx; i++) {
            // Random date in 2025
            const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
            const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
            const date = `2025-${month}-${day}`;
            
            // Random category
            const cat = categories[Math.floor(Math.random() * categories.length)];
            let lines = [];
            let desc = '';
            let vatType = 'none';
            let vatAmount = 0;
            let whtType = 'none';
            let whtAmount = 0;

            const amount = Math.floor(Math.random() * 15000) + 500; // 500 to 15500 baht

            switch (cat) {
                case 'sales':
                    // Debit Bank, Credit Sales, Credit Sales VAT (7%)
                    desc = 'ขายสินค้าพร้อมใบกำกับภาษี';
                    vatType = 'sales';
                    vatAmount = Math.round(amount * 0.07 * 100) / 100;
                    lines = [
                        { accountCode: '1112-00', debit: amount + vatAmount, credit: 0 },
                        { accountCode: '4111-00', debit: 0, credit: amount },
                        { accountCode: '2151-00', debit: 0, credit: vatAmount }
                    ];
                    break;
                case 'service':
                    // Service revenue, 7% VAT, 3% Withholding Tax
                    desc = 'รับจ้างบริการที่ปรึกษาหักภาษี ณ ที่จ่าย';
                    vatType = 'sales';
                    vatAmount = Math.round(amount * 0.07 * 100) / 100;
                    whtType = '3';
                    whtAmount = Math.round(amount * 0.03 * 100) / 100;
                    lines = [
                        { accountCode: '1112-00', debit: amount + vatAmount - whtAmount, credit: 0 },
                        { accountCode: '1152-00', debit: whtAmount, credit: 0 },
                        { accountCode: '4112-00', debit: 0, credit: amount },
                        { accountCode: '2151-00', debit: 0, credit: vatAmount }
                    ];
                    break;
                case 'rental':
                    // Rent Expense, 5% Withholding Tax
                    desc = 'จ่ายค่าเช่าสำนักงานรายเดือน หัก ณ ที่จ่าย 5%';
                    whtType = '5';
                    whtAmount = Math.round(amount * 0.05 * 100) / 100;
                    lines = [
                        { accountCode: '5220-00', debit: amount, credit: 0 },
                        { accountCode: '1112-00', debit: 0, credit: amount - whtAmount },
                        { accountCode: '2161-00', debit: 0, credit: whtAmount }
                    ];
                    break;
                case 'utility':
                    // Utility Expense (electricity/water), 7% VAT
                    desc = 'จ่ายค่าไฟฟ้าและน้ำประปาสำนักงาน';
                    vatType = 'purchase';
                    vatAmount = Math.round(amount * 0.07 * 100) / 100;
                    lines = [
                        { accountCode: '5230-00', debit: amount, credit: 0 },
                        { accountCode: '1151-00', debit: vatAmount, credit: 0 },
                        { accountCode: '1112-00', debit: 0, credit: amount + vatAmount }
                    ];
                    break;
                case 'supplies':
                default:
                    // Misc Expense, Cash
                    desc = 'จ่ายค่าใช้จ่ายเบ็ดเตล็ดประจำวัน';
                    lines = [
                        { accountCode: '5250-00', debit: amount, credit: 0 },
                        { accountCode: '1111-00', debit: 0, credit: amount }
                    ];
                    break;
            }

            let partyName = '';
            let taxId = '';
            if (vatType === 'sales' || whtType === '3') {
                partyName = 'ลูกค้าทั่วไป (รายการจำลอง)';
                taxId = '0105560000001';
            } else if (vatType === 'purchase' || whtType === '5') {
                partyName = 'คู่ค้า/เจ้าหนี้ทั่วไป (รายการจำลอง)';
                taxId = '0105560000002';
            } else {
                partyName = 'ร้านค้าทั่วไป (จำลอง)';
                taxId = '';
            }

            batchEntries.push({
                date,
                description: `${desc} (รายการทดลองประสิทธิภาพ #${i})`,
                reference: `SIM-${String(i).padStart(6, '0')}`,
                lines,
                vatType,
                vatAmount,
                whtType,
                whtAmount,
                partyName,
                taxId
            });
        }

        // Perform batch save in IndexedDB
        await db.bulkPut('journalEntries', batchEntries);

        if (onProgress) {
            onProgress(Math.round(((b + 1) / batches) * 100));
        }
    }
    console.log(`Massive seed completed successfully.`);
}

/**
 * Get Sales VAT Report
 */
export async function getSalesVatReport(startDate, endDate) {
    const entries = await db.getJournalEntriesRange(startDate, endDate);
    const report = [];

    entries.forEach(entry => {
        if (entry.vatType === 'sales' && entry.vatAmount > 0) {
            let baseAmount = 0;
            entry.lines.forEach(l => {
                if (l.credit > 0 && l.accountCode !== '2151-00') {
                    baseAmount += l.credit;
                }
            });
            if (baseAmount === 0) {
                baseAmount = Math.round((entry.vatAmount / 0.07) * 100) / 100;
            }

            report.push({
                date: entry.date,
                reference: entry.reference,
                partyName: entry.partyName || 'ลูกค้าทั่วไป',
                taxId: entry.taxId || '-',
                baseAmount,
                vatAmount: entry.vatAmount
            });
        }
    });

    return report.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Get Purchase VAT Report
 */
export async function getPurchaseVatReport(startDate, endDate) {
    const entries = await db.getJournalEntriesRange(startDate, endDate);
    const report = [];

    entries.forEach(entry => {
        if (entry.vatType === 'purchase' && entry.vatAmount > 0) {
            let baseAmount = 0;
            entry.lines.forEach(l => {
                if (l.debit > 0 && l.accountCode !== '1151-00') {
                    baseAmount += l.debit;
                }
            });
            if (baseAmount === 0) {
                baseAmount = Math.round((entry.vatAmount / 0.07) * 100) / 100;
            }

            report.push({
                date: entry.date,
                reference: entry.reference,
                partyName: entry.partyName || 'คู่ค้าทั่วไป',
                taxId: entry.taxId || '-',
                baseAmount,
                vatAmount: entry.vatAmount
            });
        }
    });

    return report.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Get Withholding Tax Report
 */
export async function getWithholdingTaxReport(startDate, endDate) {
    const entries = await db.getJournalEntriesRange(startDate, endDate);
    const report = [];

    entries.forEach(entry => {
        if (entry.whtAmount > 0) {
            const isPayable = entry.lines.some(l => l.accountCode === '2161-00');
            const rate = parseFloat(entry.whtType) || 0;
            let baseAmount = 0;
            
            if (rate > 0) {
                baseAmount = Math.round((entry.whtAmount * 100 / rate) * 100) / 100;
            } else {
                entry.lines.forEach(l => {
                    if (l.debit > 0 && !['1111-00', '1112-00', '1151-00', '1152-00'].includes(l.accountCode)) {
                        baseAmount += l.debit;
                    } else if (l.credit > 0 && !['1111-00', '1112-00', '2151-00', '2161-00'].includes(l.accountCode)) {
                        baseAmount += l.credit;
                    }
                });
            }

            report.push({
                date: entry.date,
                reference: entry.reference,
                partyName: entry.partyName || (isPayable ? 'ผู้ให้บริการ' : 'ผู้รับบริการ'),
                taxId: entry.taxId || '-',
                description: entry.description,
                whtRate: rate,
                baseAmount,
                whtAmount: entry.whtAmount,
                isPayable
            });
        }
    });

    return report.sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Auto-Post Receipt (AR Settlement) to General Journal
 */
export async function postReceiptToJournal(receipt) {
    const lines = [];
    
    // 1. Credit: Accounts Receivable (1121-00)
    lines.push({ accountCode: '1121-00', debit: 0, credit: receipt.grandTotal });
    
    // 2. Debits
    if (receipt.cashAmount > 0) {
        lines.push({ accountCode: '1111-00', debit: receipt.cashAmount, credit: 0 });
    }
    if (receipt.whtAmount > 0) {
        lines.push({ accountCode: '1152-00', debit: receipt.whtAmount, credit: 0 });
    }
    if (receipt.discountAmount > 0) {
        lines.push({ accountCode: '5250-00', debit: receipt.discountAmount, credit: 0 });
    }
    
    // Other payments (e.g., bank transfer, cheque)
    if (receipt.paymentLines && receipt.paymentLines.length > 0) {
        receipt.paymentLines.forEach(line => {
            if (line.amount > 0) {
                lines.push({ accountCode: line.accountCode, debit: line.amount, credit: 0 });
            }
        });
    }
    
    const jv = {
        date: receipt.date,
        description: `รับชำระหนี้จากลูกหนี้การค้าตามใบรับชำระเลขที่ ${receipt.id} (${receipt.customerName})`,
        reference: receipt.id,
        lines: lines,
        vatType: 'none',
        vatAmount: 0,
        whtType: receipt.whtAmount > 0 ? '3' : 'none',
        whtAmount: receipt.whtAmount,
        partyName: receipt.customerName,
        taxId: ''
    };
    
    const journalId = await db.putItem('journalEntries', jv);
    receipt.journalId = journalId;
    await db.putItem('arReceipts', receipt);
    return journalId;
}

/**
 * Auto-Post Payment (AP Settlement) to General Journal
 */
export async function postPaymentToJournal(payment) {
    const lines = [];
    
    // 1. Debit: Accounts Payable (2111-00)
    lines.push({ accountCode: '2111-00', debit: payment.grandTotal, credit: 0 });
    
    // 2. Credits
    if (payment.cashAmount > 0) {
        lines.push({ accountCode: '1111-00', debit: 0, credit: payment.cashAmount });
    }
    if (payment.whtAmount > 0) {
        lines.push({ accountCode: '2161-00', debit: 0, credit: payment.whtAmount });
    }
    if (payment.discountAmount > 0) {
        lines.push({ accountCode: '4190-00', debit: 0, credit: payment.discountAmount });
    }
    
    // Other payments (e.g. cheque, bank transfer)
    if (payment.paymentLines && payment.paymentLines.length > 0) {
        payment.paymentLines.forEach(line => {
            if (line.amount > 0) {
                lines.push({ accountCode: line.accountCode, debit: 0, credit: line.amount });
            }
        });
    }
    
    const jv = {
        date: payment.date,
        description: `จ่ายชำระหนี้ให้เจ้าหนี้การค้าตามใบสำคัญจ่ายเลขที่ ${payment.id} (${payment.supplierName})`,
        reference: payment.id,
        lines: lines,
        vatType: 'none',
        vatAmount: 0,
        whtType: payment.whtAmount > 0 ? '3' : 'none',
        whtAmount: payment.whtAmount,
        partyName: payment.supplierName,
        taxId: ''
    };
    
    const journalId = await db.putItem('journalEntries', jv);
    payment.journalId = journalId;
    await db.putItem('apPayments', payment);
    return journalId;
}

/**
 * Get the opening journal entry (isOpening === true) if it exists
 */
export async function getOpeningJournalEntry() {
    const entries = await db.getAll('journalEntries');
    return entries.find(e => e.isOpening === true || e.reference === 'ยอดยกมา');
}

/**
 * Save opening balances into a single balanced Journal Entry.
 * If total debits and credits do not match, the difference will be balanced using '9999-99' (Suspense Account).
 */
export async function saveOpeningBalances(date, linesList) {
    let activeLines = linesList.filter(l => (l.debit > 0 || l.credit > 0) && l.accountCode !== '9999-99');
    
    let totalDebit = activeLines.reduce((sum, l) => sum + l.debit, 0);
    let totalCredit = activeLines.reduce((sum, l) => sum + l.credit, 0);
    let diff = totalDebit - totalCredit;
    
    if (Math.abs(diff) >= 0.01) {
        const suspenseCode = '9999-99';
        const existingSuspenseIdx = activeLines.findIndex(l => l.accountCode === suspenseCode);
        
        let suspenseDebit = diff < 0 ? Math.abs(diff) : 0;
        let suspenseCredit = diff > 0 ? diff : 0;
        
        if (existingSuspenseIdx !== -1) {
            activeLines[existingSuspenseIdx].debit += suspenseDebit;
            activeLines[existingSuspenseIdx].credit += suspenseCredit;
        } else {
            activeLines.push({
                accountCode: suspenseCode,
                debit: suspenseDebit,
                credit: suspenseCredit
            });
        }
    }
    
    const existingEntry = await getOpeningJournalEntry();
    
    const jv = {
        date: date || '2026-01-01',
        description: 'บันทึกยอดยกมาเริ่มต้นงวดบัญชี',
        reference: 'ยอดยกมา',
        lines: activeLines.map(l => ({
            accountCode: l.accountCode,
            debit: parseFloat(l.debit.toFixed(2)),
            credit: parseFloat(l.credit.toFixed(2))
        })),
        vatType: 'none',
        vatAmount: 0,
        whtType: 'none',
        whtAmount: 0,
        partyName: 'ยอดยกมาเริ่มต้น',
        taxId: '',
        isOpening: true
    };
    
    if (existingEntry && existingEntry.id) {
        jv.id = existingEntry.id;
    }
    
    const entryId = await db.putItem('journalEntries', jv);
    return entryId;
}

/**
 * Post Petty Cash Reimbursement (VR) to General Journal
 */
export async function postPettyCashReimbursementToJournal(vr) {
    const lines = [];
    
    vr.lines.forEach(line => {
        if (line.amount > 0) {
            lines.push({
                accountCode: line.accountCode,
                debit: line.amount,
                credit: 0
            });
        }
    });
    
    lines.push({
        accountCode: vr.reimburseAccount,
        debit: 0,
        credit: vr.totalAmount
    });
    
    const jv = {
        date: vr.date,
        description: `เบิกชดเชยเงินสดย่อยตามใบเบิกเลขที่ ${vr.id}: ${vr.explanation}`,
        reference: vr.id,
        lines: lines,
        vatType: 'none',
        vatAmount: 0,
        whtType: 'none',
        whtAmount: 0,
        partyName: 'Custodian (เงินสดย่อย)',
        taxId: ''
    };
    
    const journalId = await db.putItem('journalEntries', jv);
    vr.journalId = journalId;
    
    await db.putItem('pettyCashReimbursements', vr);
    return journalId;
}
