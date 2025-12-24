/**
 * OCR Processing - Tesseract.js integration and text parsing
 */

import Tesseract from 'tesseract.js';
import type { ExpenseCategory } from '../types/expense.js';

/**
 * Category keywords for auto-classification
 */
const CATEGORY_KEYWORDS: Record<ExpenseCategory, string[]> = {
    food: [
        'restaurant', 'food', 'cafe', 'coffee', 'pizza', 'burger',
        'swiggy', 'zomato', 'starbucks', 'dominos', 'mcdonalds',
        'kfc', 'subway', 'dining', 'kitchen', 'biryani', 'thali',
        'bakery', 'tea', 'juice', 'snacks', 'meals', 'lunch', 'dinner',
        'breakfast', 'hotel', 'dhaba'
    ],
    transport: [
        'uber', 'ola', 'rapido', 'petrol', 'fuel', 'metro',
        'parking', 'toll', 'diesel', 'cab', 'auto', 'rickshaw',
        'railway', 'train', 'bus', 'flight', 'airways', 'indigo',
        'spicejet', 'ticket', 'fare'
    ],
    shopping: [
        'amazon', 'flipkart', 'myntra', 'mall', 'store', 'mart',
        'reliance', 'dmart', 'big bazaar', 'lifestyle', 'shoppers',
        'retail', 'fashion', 'clothes', 'shoes', 'electronics',
        'mobile', 'laptop', 'appliance'
    ],
    utilities: [
        'electric', 'electricity', 'water', 'gas', 'internet',
        'phone', 'recharge', 'airtel', 'jio', 'vodafone', 'bill',
        'broadband', 'wifi', 'bsnl', 'act fibernet', 'rent',
        'maintenance', 'society'
    ],
    other: []
};

/**
 * Amount patterns to match INR currency
 */
const AMOUNT_PATTERNS = [
    /₹\s*([\d,]+(?:\.\d{1,2})?)/,                    // ₹450 or ₹1,450.00
    /Rs\.?\s*([\d,]+(?:\.\d{1,2})?)/i,               // Rs. 450 or Rs 450
    /INR\s*([\d,]+(?:\.\d{1,2})?)/i,                 // INR 450
    /Total[:\s]*([\d,]+(?:\.\d{1,2})?)/i,            // Total: 450
    /Amount[:\s]*([\d,]+(?:\.\d{1,2})?)/i,           // Amount: 450
    /Grand\s*Total[:\s]*([\d,]+(?:\.\d{1,2})?)/i,    // Grand Total: 450
    /Net\s*Amount[:\s]*([\d,]+(?:\.\d{1,2})?)/i,     // Net Amount: 450
    /Payable[:\s]*([\d,]+(?:\.\d{1,2})?)/i,          // Payable: 450
];

/**
 * Date patterns to match common formats
 */
const DATE_PATTERNS = [
    /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/,       // DD/MM/YYYY or DD-MM-YY
    /(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\s+(\d{2,4})/i,  // 23 Dec 2025
];

/**
 * Extract text from image using Tesseract.js
 */
export async function extractText(imageBuffer: Buffer): Promise<string> {
    console.log('📷 Starting OCR processing...');

    const result = await Tesseract.recognize(imageBuffer, 'eng', {
        logger: (m) => {
            if (m.status === 'recognizing text') {
                process.stdout.write(`\r🔍 OCR Progress: ${Math.round(m.progress * 100)}%`);
            }
        }
    });

    console.log('\n✅ OCR complete');

    return result.data.text;
}

/**
 * Parse amount from OCR text
 */
export function parseAmount(text: string): number {
    // Try each pattern and collect all matches
    const amounts: number[] = [];

    for (const pattern of AMOUNT_PATTERNS) {
        const matches = text.matchAll(new RegExp(pattern, 'gi'));
        for (const match of matches) {
            if (match[1]) {
                // Remove commas and parse
                const amount = parseFloat(match[1].replace(/,/g, ''));
                if (!isNaN(amount) && amount > 0) {
                    amounts.push(amount);
                }
            }
        }
    }

    if (amounts.length === 0) {
        // Fallback: look for any number that could be a price
        const fallbackMatch = text.match(/\b(\d{2,6}(?:\.\d{1,2})?)\b/);
        if (fallbackMatch) {
            return parseFloat(fallbackMatch[1]);
        }
        return 0;
    }

    // Return the largest amount (likely the total)
    return Math.max(...amounts);
}

/**
 * Parse date from OCR text
 */
export function parseDate(text: string): string {
    for (const pattern of DATE_PATTERNS) {
        const match = text.match(pattern);
        if (match) {
            try {
                let day: number, month: number, year: number;

                if (typeof match[2] === 'string' && isNaN(parseInt(match[2]))) {
                    // Month name format: 23 Dec 2025
                    day = parseInt(match[1]);
                    month = getMonthNumber(match[2]);
                    year = parseInt(match[3]);
                } else {
                    // Numeric format: DD/MM/YYYY
                    day = parseInt(match[1]);
                    month = parseInt(match[2]);
                    year = parseInt(match[3]);
                }

                // Handle 2-digit year
                if (year < 100) {
                    year += 2000;
                }

                // Validate
                if (day >= 1 && day <= 31 && month >= 1 && month <= 12 && year >= 2020) {
                    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                }
            } catch {
                continue;
            }
        }
    }

    // Default to today
    return new Date().toISOString().split('T')[0];
}

/**
 * Convert month name to number
 */
function getMonthNumber(monthName: string): number {
    const months: Record<string, number> = {
        'jan': 1, 'feb': 2, 'mar': 3, 'apr': 4,
        'may': 5, 'jun': 6, 'jul': 7, 'aug': 8,
        'sep': 9, 'oct': 10, 'nov': 11, 'dec': 12
    };
    return months[monthName.toLowerCase().slice(0, 3)] || 1;
}

/**
 * Extract merchant name from OCR text
 */
export function parseMerchant(text: string): string {
    const lines = text.split('\n').filter(line => line.trim().length > 2);

    // First non-empty line is often the merchant name
    if (lines.length > 0) {
        // Clean up the first line
        let merchant = lines[0]
            .replace(/[^a-zA-Z0-9\s&'-]/g, '') // Remove special chars
            .trim();

        // Limit length
        if (merchant.length > 50) {
            merchant = merchant.slice(0, 50);
        }

        if (merchant.length >= 2) {
            return merchant;
        }
    }

    return 'Unknown Merchant';
}

/**
 * Categorize expense based on OCR text
 */
export function categorize(text: string): ExpenseCategory {
    const lowerText = text.toLowerCase();

    // Check each category's keywords
    for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
        for (const keyword of keywords) {
            if (lowerText.includes(keyword)) {
                return category as ExpenseCategory;
            }
        }
    }

    return 'other';
}

/**
 * Full OCR processing pipeline
 */
export interface ParsedReceipt {
    amount: number;
    merchant: string;
    category: ExpenseCategory;
    date: string;
    rawText: string;
}

export async function processReceipt(imageBuffer: Buffer): Promise<ParsedReceipt> {
    const rawText = await extractText(imageBuffer);

    console.log('📝 Parsing extracted text...');
    console.log('--- Raw Text Preview ---');
    console.log(rawText.slice(0, 500));
    console.log('------------------------');

    const amount = parseAmount(rawText);
    const merchant = parseMerchant(rawText);
    const category = categorize(rawText);
    const date = parseDate(rawText);

    console.log(`💰 Amount: ₹${amount}`);
    console.log(`🏪 Merchant: ${merchant}`);
    console.log(`🏷️ Category: ${category}`);
    console.log(`📅 Date: ${date}`);

    return {
        amount,
        merchant,
        category,
        date,
        rawText,
    };
}
