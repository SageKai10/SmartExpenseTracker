/**
 * DynamoDB Service - Expense data storage
 */

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
    DynamoDBDocumentClient,
    PutCommand,
    GetCommand,
    ScanCommand,
    UpdateCommand,
    DeleteCommand
} from '@aws-sdk/lib-dynamodb';
import { config } from '../config.js';
import type { Expense, UpdateExpenseInput, ExpenseSummary, ExpenseCategory } from '../types/expense.js';

// Create DynamoDB client configured for LocalStack
const dynamoClient = new DynamoDBClient({
    endpoint: config.awsEndpoint,
    region: config.awsRegion,
    credentials: config.awsCredentials,
});

// Document client for easier operations (auto marshalling)
const docClient = DynamoDBDocumentClient.from(dynamoClient);

/**
 * Create a new expense (initially pending)
 */
export async function createExpense(expense: Expense): Promise<Expense> {
    const command = new PutCommand({
        TableName: config.dynamoTableName,
        Item: expense,
    });

    await docClient.send(command);

    return expense;
}

/**
 * Get an expense by ID
 */
export async function getExpense(expenseId: string): Promise<Expense | null> {
    const command = new GetCommand({
        TableName: config.dynamoTableName,
        Key: { expenseId },
    });

    const response = await docClient.send(command);

    return (response.Item as Expense) || null;
}

/**
 * Get all expenses (scan - fine for demo purposes)
 */
export async function getAllExpenses(): Promise<Expense[]> {
    const command = new ScanCommand({
        TableName: config.dynamoTableName,
    });

    const response = await docClient.send(command);

    // Sort by createdAt descending (newest first)
    const expenses = (response.Items as Expense[]) || [];
    return expenses.sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

/**
 * Update an expense
 */
export async function updateExpense(
    expenseId: string,
    updates: UpdateExpenseInput
): Promise<Expense | null> {
    // Build update expression dynamically
    const updateExpressions: string[] = [];
    const expressionAttributeNames: Record<string, string> = {};
    const expressionAttributeValues: Record<string, unknown> = {};

    if (updates.amount !== undefined) {
        updateExpressions.push('#amount = :amount');
        expressionAttributeNames['#amount'] = 'amount';
        expressionAttributeValues[':amount'] = updates.amount;
    }

    if (updates.merchant !== undefined) {
        updateExpressions.push('#merchant = :merchant');
        expressionAttributeNames['#merchant'] = 'merchant';
        expressionAttributeValues[':merchant'] = updates.merchant;
    }

    if (updates.category !== undefined) {
        updateExpressions.push('#category = :category');
        expressionAttributeNames['#category'] = 'category';
        expressionAttributeValues[':category'] = updates.category;
    }

    if (updates.date !== undefined) {
        updateExpressions.push('#date = :date');
        expressionAttributeNames['#date'] = 'date';
        expressionAttributeValues[':date'] = updates.date;
    }

    if (updateExpressions.length === 0) {
        return getExpense(expenseId);
    }

    const command = new UpdateCommand({
        TableName: config.dynamoTableName,
        Key: { expenseId },
        UpdateExpression: `SET ${updateExpressions.join(', ')}`,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ReturnValues: 'ALL_NEW',
    });

    const response = await docClient.send(command);

    return (response.Attributes as Expense) || null;
}

/**
 * Update expense after OCR processing
 */
export async function updateExpenseAfterProcessing(
    expenseId: string,
    amount: number,
    merchant: string,
    category: ExpenseCategory,
    date: string,
    rawText: string,
    status: 'completed' | 'failed'
): Promise<Expense | null> {
    const command = new UpdateCommand({
        TableName: config.dynamoTableName,
        Key: { expenseId },
        UpdateExpression:
            'SET #amount = :amount, #merchant = :merchant, #category = :category, ' +
            '#date = :date, #rawText = :rawText, #status = :status',
        ExpressionAttributeNames: {
            '#amount': 'amount',
            '#merchant': 'merchant',
            '#category': 'category',
            '#date': 'date',
            '#rawText': 'rawText',
            '#status': 'status',
        },
        ExpressionAttributeValues: {
            ':amount': amount,
            ':merchant': merchant,
            ':category': category,
            ':date': date,
            ':rawText': rawText,
            ':status': status,
        },
        ReturnValues: 'ALL_NEW',
    });

    const response = await docClient.send(command);

    return (response.Attributes as Expense) || null;
}

/**
 * Delete an expense
 */
export async function deleteExpense(expenseId: string): Promise<void> {
    const command = new DeleteCommand({
        TableName: config.dynamoTableName,
        Key: { expenseId },
    });

    await docClient.send(command);
}

/**
 * Get expense summary (total and by category)
 */
export async function getExpenseSummary(): Promise<ExpenseSummary> {
    const expenses = await getAllExpenses();

    const completedExpenses = expenses.filter(e => e.status === 'completed');

    const summary: ExpenseSummary = {
        total: 0,
        count: completedExpenses.length,
        byCategory: {
            food: 0,
            transport: 0,
            shopping: 0,
            utilities: 0,
            other: 0,
        },
    };

    for (const expense of completedExpenses) {
        summary.total += expense.amount;
        summary.byCategory[expense.category] += expense.amount;
    }

    return summary;
}

export { docClient };
