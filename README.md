# 🧾 Smart Expense Tracker

> An event-driven expense tracking system with OCR-powered receipt processing, built with TypeScript, React, and LocalStack.

![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC?logo=tailwindcss)
![LocalStack](https://img.shields.io/badge/LocalStack-AWS_Emulation-orange)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=node.js)

---

## ✨ Features

- 📤 **Upload Receipts** — Drag & drop receipt images for processing
- 🔍 **Automatic OCR** — Extracts amount, merchant, and date using Tesseract.js
- 🏷️ **Smart Categorization** — Auto-categorizes expenses (food, transport, shopping, utilities)
- ✏️ **Manual Correction** — Edit OCR results when needed
- 📊 **Spending Summary** — Track totals by category
- 🗑️ **Delete Expenses** — Remove unwanted entries
- ⚡ **Event-Driven** — Async processing with SQS message queue

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     FRONTEND (React + Vite)                     │
│         Upload Zone  │  Expense List  │  Summary Cards          │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     EXPRESS API (TypeScript)                     │
│    POST /upload  │  GET /expenses  │  PUT /expenses  │  DELETE  │
└─────────────────────────────────────────────────────────────────┘
         │                                      ▲
         ▼                                      │
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│     S3       │───▶│     SQS      │───▶│  OCR Worker  │
│  (receipts)  │    │   (queue)    │    │ (Tesseract)  │
└──────────────┘    └──────────────┘    └──────┬───────┘
                                               │
                                               ▼
                                       ┌──────────────┐
                                       │  DynamoDB    │
                                       │  (expenses)  │
                                       └──────────────┘
                    
         ▲▲▲ ALL RUNNING IN LOCALSTACK (Zero Cloud Cost) ▲▲▲
```

### Data Flow

1. User uploads receipt image → Frontend sends to API
2. API stores image in **S3** and creates pending expense in **DynamoDB**
3. API queues message to **SQS**
4. **Worker** polls SQS, downloads image from S3
5. **Tesseract.js** performs OCR, extracts text
6. Parser extracts amount, date, merchant from text
7. Categorizer assigns category based on keywords
8. Worker updates expense in DynamoDB with extracted data
9. Frontend fetches and displays the processed expense

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| **Node.js 22** | Runtime |
| **TypeScript** | Type safety |
| **Express.js** | REST API |
| **AWS SDK v3** | S3, SQS, DynamoDB clients |
| **Tesseract.js** | OCR processing |
| **Multer** | File upload handling |

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 19** | UI framework |
| **Vite 7** | Build tool & dev server |
| **TypeScript** | Type safety |
| **Tailwind CSS 4** | Styling |

### Infrastructure
| Service | Purpose |
|---------|---------|
| **LocalStack** | AWS service emulation |
| **S3** | Receipt image storage |
| **SQS** | Message queue for async processing |
| **DynamoDB** | Expense data storage |
| **pnpm** | Fast, disk-efficient package manager |

---

## 🚀 Quick Start

### Prerequisites

- **Node.js 18+** (recommended: 22.x)
- **pnpm** (`npm install -g pnpm`)
- **LocalStack CLI** ([Install Guide](https://docs.localstack.cloud/getting-started/installation/))
- **Docker** (optional, for LocalStack via docker-compose)

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/smart-expense-tracker.git
cd smart-expense-tracker

# Install dependencies
pnpm install
```

### Running the Application

**Terminal 1 — Start LocalStack:**
```bash
localstack start
# Wait for "Ready." message
```

**Terminal 2 — Initialize AWS Resources:**
```bash
pnpm init-aws
```

**Terminal 3 — Start Backend API:**
```bash
pnpm dev:backend
# Runs on http://localhost:3001
```

**Terminal 4 — Start OCR Worker:**
```bash
pnpm worker
```

**Terminal 5 — Start Frontend:**
```bash
cd frontend
pnpm dev
# Runs on http://localhost:5173
```

### Access the Application

- **Frontend**: http://localhost:5173
- **API Health Check**: http://localhost:3001/health

---

## 📁 Project Structure

```
smart-expense-tracker/
├── backend/                 # Express API + OCR Worker
│   └── src/
│       ├── routes/          # API endpoints
│       ├── services/        # AWS service clients (S3, SQS, DynamoDB)
│       ├── worker/          # SQS consumer + OCR processing
│       └── types/           # TypeScript type definitions
├── frontend/                # React application
│   └── src/
│       ├── components/      # UI components
│       ├── hooks/           # Custom React hooks
│       ├── api/             # API client functions
│       └── types/           # TypeScript type definitions
├── scripts/                 # Initialization scripts
├── PROJECT.md               # Detailed project documentation
├── docker-compose.yml       # LocalStack via Docker (alternative)
└── pnpm-workspace.yaml      # Monorepo configuration
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/expenses/upload` | Upload receipt image |
| `GET` | `/api/expenses` | List all expenses |
| `GET` | `/api/expenses/:id` | Get single expense |
| `PUT` | `/api/expenses/:id` | Update expense |
| `DELETE` | `/api/expenses/:id` | Delete expense |
| `GET` | `/api/expenses/stats/summary` | Get spending summary |
| `GET` | `/health` | Health check |

---

## 🏷️ Expense Categories

The system automatically categorizes expenses based on keywords found in the receipt:

| Category | Keywords |
|----------|----------|
| 🍔 **Food & Dining** | restaurant, cafe, starbucks, swiggy, zomato, pizza, etc. |
| 🚗 **Transport** | uber, ola, petrol, metro, parking, toll, etc. |
| 🛍️ **Shopping** | amazon, flipkart, myntra, mall, store, etc. |
| 💡 **Utilities** | electricity, water, internet, recharge, bill, etc. |
| 📦 **Other** | Anything not matching above categories |

---

## ⚠️ Assumptions & Limitations

### OCR Accuracy
- Tesseract.js works best with **clear, well-lit receipt photos**
- **Thermal receipts** may fade and produce poor results
- **Handwritten text** is not supported
- OCR accuracy is approximately **70-80%** on typical receipts
- **Manual editing** is available to correct any OCR mistakes

### Currency
- Currently supports **Indian Rupee (₹)** only
- Parses patterns like: `₹450`, `Rs. 450`, `INR 450`, `Total: 450`

### Data Persistence
- LocalStack **does not persist data** by default when restarted
- Run `pnpm init-aws` after each LocalStack restart
- For persistence, use the docker-compose setup with volumes

### Single User
- No authentication implemented (demo/portfolio project)
- All expenses belong to a single implicit user

---

## 📈 Future Improvements

- [ ] **User Authentication** — JWT-based login system
- [ ] **Data Persistence** — LocalStack with persistent volumes
- [ ] **Multiple Currencies** — Support for USD, EUR, etc.
- [ ] **Charts & Analytics** — Spending trends over time (Recharts)
- [ ] **Date Range Filters** — View expenses by date range
- [ ] **Receipt Image Preview** — View original receipt in UI
- [ ] **Export to CSV/Excel** — Download expense reports
- [ ] **Monthly Budgets** — Set and track budget limits
- [ ] **Real AWS Deployment** — Deploy to actual AWS services
- [ ] **User Correction Learning** — Remember manual corrections for future categorization

---

## 🧪 Testing

### Manual Testing

```bash
# Test API health
curl http://localhost:3001/health

# Upload a receipt
curl -X POST http://localhost:3001/api/expenses/upload \
  -F "receipt=@/path/to/receipt.jpg"

# List expenses
curl http://localhost:3001/api/expenses

# Get summary
curl http://localhost:3001/api/expenses/stats/summary
```

---

## 🐳 Alternative: Docker Setup

If you prefer using Docker instead of the LocalStack CLI:

```bash
# Start LocalStack via Docker
docker-compose up -d

# Initialize resources
pnpm init-aws

# Continue with backend, worker, and frontend...
```

---

## 📝 Environment Variables

Create a `.env` file in the root (optional — defaults work for local development):

```env
# Backend
PORT=3001
AWS_ENDPOINT=http://127.0.0.1:4566
AWS_REGION=us-east-1
S3_BUCKET=receipts
SQS_QUEUE_NAME=receipt-processing
DYNAMO_TABLE_NAME=expenses

# Frontend
VITE_API_URL=http://localhost:3001
```

---

## 🎓 Learning Outcomes

This project demonstrates proficiency in:

- **Event-Driven Architecture** — Decoupled processing with SQS
- **Cloud-Native Patterns** — AWS services (S3, SQS, DynamoDB)
- **Full-Stack TypeScript** — End-to-end type safety
- **React Hooks** — Custom hooks for state management
- **Modern CSS** — Tailwind CSS v4 with dark theme
- **Monorepo Setup** — pnpm workspaces
- **OCR Integration** — Tesseract.js text extraction
- **RESTful API Design** — Express.js with proper routing

---

## 📄 License

MIT License — feel free to use this project as a reference or starting point!

---

## 🙏 Acknowledgments

- [LocalStack](https://localstack.cloud/) — AWS emulation
- [Tesseract.js](https://tesseract.projectnaptha.com/) — OCR library
- [Tailwind CSS](https://tailwindcss.com/) — Styling framework
- [Vite](https://vitejs.dev/) — Build tool

---

**Built as a portfolio project to demonstrate event-driven architecture, cloud-native patterns, and full-stack TypeScript development.**
