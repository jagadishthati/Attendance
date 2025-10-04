# School Attendance Management System - Project Documentation

## 📚 Table of Contents
1. [Project Overview](#project-overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Features](#features)
5. [Data Models](#data-models)
6. [API Endpoints](#api-endpoints)
7. [Components](#components)
8. [Services & Utilities](#services--utilities)
9. [Setup & Installation](#setup--installation)
10. [Configuration](#configuration)
11. [Usage Guide](#usage-guide)
12. [WhatsApp Integration](#whatsapp-integration)
13. [Development Workflow](#development-workflow)

---

## 📖 Project Overview

A comprehensive **School Attendance Management System** built with Next.js 15, TypeScript, and Tailwind CSS. The system allows teachers to mark student attendance, automatically notify parents via WhatsApp, and track attendance statistics.

### Key Objectives
- ✅ Mark daily attendance for multiple classes
- ✅ Automatically notify parents of absent students via WhatsApp
- ✅ Track attendance history and statistics
- ✅ Mobile-first responsive design
- ✅ JSON-based data storage (no database required)

### Target Users
- **Teachers**: Mark attendance, view statistics
- **School Administrators**: Monitor overall attendance
- **Parents**: Receive WhatsApp notifications when child is absent

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 15.5.4 (App Router)
- **Language**: TypeScript 5+ (strict mode)
- **Styling**: Tailwind CSS 3.4.17
- **UI Components**: shadcn/ui
  - Button, Card, Input, Badge, Dialog, Table
  - Toast notifications (Sonner)
- **Icons**: Lucide React
- **Form Handling**: React Hook Form + Zod validation
- **Date Handling**: date-fns

### Backend
- **Runtime**: Node.js (Next.js API Routes)
- **Data Storage**: JSON files (fs/promises)
- **Validation**: Zod schemas
- **API**: RESTful endpoints

### External Services
- **Twilio**: WhatsApp Business API integration

### Build Tools
- **Bundler**: Turbopack (Next.js built-in)
- **Package Manager**: npm

---

## 📁 Project Structure

```
school-attendance/
├── src/
│   ├── app/                          # Next.js App Router
│   │   ├── api/                      # API routes
│   │   │   ├── attendance/          # Attendance operations
│   │   │   │   └── route.ts         # POST: Submit attendance
│   │   │   ├── classes/             # Class operations
│   │   │   │   ├── route.ts         # GET: Fetch all classes
│   │   │   │   └── [id]/
│   │   │   │       └── students/
│   │   │   │           └── route.ts # GET: Fetch students by class
│   │   │   └── notifications/       # Notification operations
│   │   │       ├── logs/
│   │   │       │   └── route.ts     # GET: Fetch notification logs
│   │   │       └── retry/
│   │   │           └── route.ts     # POST: Retry failed notification
│   │   ├── dashboard/               # Main application pages
│   │   │   ├── page.tsx            # Dashboard (all classes)
│   │   │   └── class/
│   │   │       └── [id]/
│   │   │           └── page.tsx    # Attendance marking page
│   │   ├── globals.css             # Global styles + Tailwind
│   │   ├── layout.tsx              # Root layout
│   │   └── page.tsx                # Home (redirects to dashboard)
│   ├── components/                  # React components
│   │   ├── ClassCard.tsx           # Class display card
│   │   ├── StudentAttendanceRow.tsx # Student row for marking
│   │   └── NotificationBadge.tsx   # Notification status badge
│   ├── lib/                         # Utility libraries
│   │   ├── fileSystem.ts           # JSON file operations
│   │   ├── notifications.ts        # Notification orchestration
│   │   └── utils.ts                # Helper functions (cn)
│   ├── schemas/                     # Zod validation schemas
│   │   └── validation.ts           # Data validation schemas
│   ├── services/                    # External services
│   │   └── whatsapp/               # WhatsApp service
│   │       ├── index.ts            # Main WhatsApp service
│   │       ├── console.ts          # Console logging mode
│   │       ├── mock.ts             # Mock mode (testing)
│   │       └── templates.ts        # Message templates
│   └── types/                       # TypeScript types
│       └── index.ts                # Global type definitions
├── data/                            # JSON data storage
│   ├── classes.json                # Class data
│   ├── students.json               # Student data
│   ├── attendance.json             # Attendance records
│   └── notification-logs.json      # Notification history
├── components.json                  # shadcn/ui configuration
├── tailwind.config.ts              # Tailwind CSS configuration
├── tsconfig.json                   # TypeScript configuration
├── .env.local                      # Environment variables
├── package.json                    # Dependencies
├── README.md                       # Project README
├── MOBILE_RESPONSIVE.md            # Mobile design guide
├── MOBILE_FIRST_AUDIT.md           # Mobile-first audit
└── PROJECT_DOCUMENTATION.md        # This file
```

---

## ✨ Features

### 1. Dashboard
- View all classes with live statistics
- Search classes by name or teacher
- Quick access to attendance marking
- Real-time attendance percentages

### 2. Attendance Marking
- Mark attendance for entire class
- Three statuses: Present, Absent, Not Marked
- Date picker for historical attendance
- Bulk actions (Mark All Present/Absent)
- Live statistics (Present/Absent/Not Marked counts)
- Filter students (All/Present/Absent/Not Marked)

### 3. WhatsApp Notifications
- Automatic notifications to parents of absent students
- Multiple modes: Console, Mock, Twilio
- Retry mechanism for failed notifications
- Notification history tracking
- Status badges (Sent/Failed/Pending)

### 4. Statistics & Analytics
- Total students per class
- Present/Absent counts
- Attendance percentage
- Date-wise attendance tracking

### 5. Mobile-First Design
- Fully responsive on all devices
- Touch-optimized interactions
- Progressive enhancement (mobile → tablet → desktop)
- Optimized for slow networks

---

## 🗂️ Data Models

### Class
```typescript
interface Class {
  id: string;              // Unique class identifier
  name: string;            // Class name (e.g., "Class 10-A")
  teacher: string;         // Teacher name
  subject: string;         // Subject name
  totalStudents: number;   // Number of students
}
```

**Sample Data**:
```json
{
  "id": "class-1",
  "name": "Class 10-A",
  "teacher": "Mr. Sharma",
  "subject": "Mathematics",
  "totalStudents": 2
}
```

---

### Student
```typescript
interface Student {
  id: string;              // Unique student identifier
  classId: string;         // Reference to class
  name: string;            // Student full name
  rollNumber: string;      // Roll number
  parentName: string;      // Parent/Guardian name
  parentWhatsApp: string;  // WhatsApp number (E.164 format)
}
```

**Sample Data**:
```json
{
  "id": "student-1",
  "classId": "class-1",
  "name": "Rahul Kumar",
  "rollNumber": "001",
  "parentName": "Mr. Kumar",
  "parentWhatsApp": "+919876543210"
}
```

---

### Attendance Record
```typescript
interface AttendanceRecord {
  id: string;                    // Unique record identifier
  studentId: string;             // Reference to student
  classId: string;               // Reference to class
  date: string;                  // ISO date (YYYY-MM-DD)
  status: AttendanceStatus;      // PRESENT | ABSENT
  markedAt: string;              // ISO timestamp
  markedBy: string;              // Teacher identifier
  notificationSent: boolean;     // WhatsApp sent status
  notificationSentAt?: string;   // ISO timestamp (optional)
}

type AttendanceStatus = 'PRESENT' | 'ABSENT';
```

**Sample Data**:
```json
{
  "id": "att-1",
  "studentId": "student-1",
  "classId": "class-1",
  "date": "2025-10-03",
  "status": "PRESENT",
  "markedAt": "2025-10-03T09:30:00.000Z",
  "markedBy": "teacher-1",
  "notificationSent": false
}
```

---

### Notification Log
```typescript
interface NotificationLog {
  id: string;              // Unique log identifier
  attendanceId: string;    // Reference to attendance record
  studentId: string;       // Reference to student
  studentName: string;     // Student name (denormalized)
  parentWhatsApp: string;  // WhatsApp number
  message: string;         // Message content
  status: NotificationStatus;  // sent | failed | pending
  sentAt?: string;         // ISO timestamp (optional)
  error?: string;          // Error message (if failed)
  retryCount: number;      // Number of retry attempts
}

type NotificationStatus = 'sent' | 'failed' | 'pending';
```

**Sample Data**:
```json
{
  "id": "notif-1",
  "attendanceId": "att-2",
  "studentId": "student-2",
  "studentName": "Priya Singh",
  "parentWhatsApp": "+919876543211",
  "message": "Dear Mr. Singh, your child Priya Singh was marked ABSENT...",
  "status": "sent",
  "sentAt": "2025-10-03T09:35:00.000Z",
  "retryCount": 0
}
```

---

## 🔌 API Endpoints

### 1. Get All Classes
```http
GET /api/classes
```

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "class-1",
      "name": "Class 10-A",
      "teacher": "Mr. Sharma",
      "subject": "Mathematics",
      "totalStudents": 2
    }
  ]
}
```

---

### 2. Get Students by Class
```http
GET /api/classes/[classId]/students?date=2025-10-03
```

**Query Parameters**:
- `date` (optional): ISO date string (defaults to today)

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "student-1",
      "name": "Rahul Kumar",
      "rollNumber": "001",
      "parentName": "Mr. Kumar",
      "parentWhatsApp": "+919876543210",
      "attendanceStatus": "PRESENT",
      "notificationSent": false,
      "notificationSentAt": null
    }
  ],
  "meta": {
    "classId": "class-1",
    "date": "2025-10-03",
    "totalStudents": 2,
    "presentCount": 1,
    "absentCount": 1,
    "notMarkedCount": 0
  }
}
```

---

### 3. Submit Attendance
```http
POST /api/attendance
Content-Type: application/json
```

**Request Body**:
```json
{
  "classId": "class-1",
  "date": "2025-10-03",
  "attendance": [
    {
      "studentId": "student-1",
      "status": "PRESENT"
    },
    {
      "studentId": "student-2",
      "status": "ABSENT"
    }
  ],
  "markedBy": "teacher-1"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Attendance submitted successfully",
  "notificationsSent": 1,
  "notificationsFailed": 0
}
```

---

### 4. Get Notification Logs
```http
GET /api/notifications/logs?classId=class-1&date=2025-10-03
```

**Query Parameters**:
- `classId` (optional): Filter by class
- `date` (optional): Filter by date

**Response**:
```json
{
  "success": true,
  "data": [
    {
      "id": "notif-1",
      "studentName": "Priya Singh",
      "parentWhatsApp": "+919876543211",
      "status": "sent",
      "sentAt": "2025-10-03T09:35:00.000Z",
      "retryCount": 0
    }
  ]
}
```

---

### 5. Retry Failed Notification
```http
POST /api/notifications/retry
Content-Type: application/json
```

**Request Body**:
```json
{
  "notificationId": "notif-1"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Notification retry successful"
}
```

---

## 🧩 Components

### 1. ClassCard
**Purpose**: Display class information with attendance statistics

**Props**:
```typescript
interface ClassCardProps {
  classData: Class;
}
```

**Features**:
- Class name, teacher, subject display
- Total students count
- "Mark Attendance" button
- Responsive design (mobile-first)
- Hover effects

**Location**: `src/components/ClassCard.tsx`

---

### 2. StudentAttendanceRow
**Purpose**: Individual student row for marking attendance

**Props**:
```typescript
interface StudentAttendanceRowProps {
  student: {
    id: string;
    name: string;
    rollNumber: string;
    parentName: string;
    parentWhatsApp: string;
    attendanceStatus: AttendanceStatus | null;
  };
  onStatusChange: (studentId: string, status: AttendanceStatus) => void;
}
```

**Features**:
- Student avatar with initials
- Name, roll number, parent info
- Three status buttons (Present/Absent/Clear)
- Notification badge
- Mobile-optimized layout (vertical stacking)
- Hidden phone number on mobile

**Location**: `src/components/StudentAttendanceRow.tsx`

---

### 3. NotificationBadge
**Purpose**: Display WhatsApp notification status

**Props**:
```typescript
interface NotificationBadgeProps {
  sent: boolean;
  sentAt?: string | null;
}
```

**Features**:
- Status indicator (Sent/Not Sent)
- Timestamp display
- Icon-based visual feedback
- Compact design

**Location**: `src/components/NotificationBadge.tsx`

---

## 🔧 Services & Utilities

### 1. File System (`src/lib/fileSystem.ts`)

**Purpose**: JSON file operations

**Functions**:

```typescript
// Read entire JSON file
readJSONFile<T>(filename: string): Promise<T[]>

// Write entire JSON file
writeJSONFile<T>(filename: string, data: T[]): Promise<void>

// Filter records
filterJSONFile<T>(
  filename: string, 
  predicate: (item: T) => boolean
): Promise<T[]>

// Update single record
updateJSONFile<T>(
  filename: string,
  id: string,
  updates: Partial<T>
): Promise<void>

// Delete record
deleteJSONFile(filename: string, id: string): Promise<void>
```

**Usage Example**:
```typescript
// Read all students
const students = await readJSONFile<Student>('students.json');

// Filter students by class
const classStudents = await filterJSONFile<Student>(
  'students.json',
  (s) => s.classId === 'class-1'
);
```

---

### 2. Notifications (`src/lib/notifications.ts`)

**Purpose**: Orchestrate WhatsApp notifications

**Functions**:

```typescript
// Send notifications for absent students
sendAttendanceNotifications(
  attendanceRecords: AttendanceRecord[],
  students: Student[]
): Promise<{ sent: number; failed: number }>

// Retry single notification
retryNotification(notificationId: string): Promise<boolean>
```

**Features**:
- Automatic parent notification
- Only notifies for ABSENT status
- Retry mechanism for failures
- Logs all notification attempts

---

### 3. WhatsApp Service (`src/services/whatsapp/`)

**Purpose**: Abstract WhatsApp integration

**Modes**:
1. **Console Mode** (`console.ts`): Logs to console (development)
2. **Mock Mode** (`mock.ts`): Simulates API calls (testing)
3. **Twilio Mode** (`index.ts`): Real Twilio integration (production)

**Interface**:
```typescript
interface WhatsAppService {
  sendMessage(
    to: string,
    message: string
  ): Promise<{ success: boolean; messageId?: string; error?: string }>
}
```

**Message Template** (`templates.ts`):
```typescript
function createAbsenceNotification(
  studentName: string,
  className: string,
  date: string
): string
```

**Usage**:
```typescript
import { whatsappService } from '@/services/whatsapp';

const result = await whatsappService.sendMessage(
  '+919876543210',
  'Your child was absent today'
);
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Text editor (VS Code recommended)

### Step 1: Clone Repository
```bash
git clone https://github.com/jagadishthati/Attendance.git
cd school-attendance
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Configure Environment
Create `.env.local` file:
```env
# WhatsApp Mode: CONSOLE | MOCK | TWILIO
WHATSAPP_MODE=MOCK

# Twilio Configuration (only needed if WHATSAPP_MODE=TWILIO)
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
```

### Step 4: Start Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## ⚙️ Configuration

### Environment Variables

| Variable | Values | Description |
|----------|--------|-------------|
| `WHATSAPP_MODE` | `CONSOLE` \| `MOCK` \| `TWILIO` | WhatsApp service mode |
| `TWILIO_ACCOUNT_SID` | String | Twilio account SID (if TWILIO mode) |
| `TWILIO_AUTH_TOKEN` | String | Twilio auth token (if TWILIO mode) |
| `TWILIO_WHATSAPP_FROM` | String | Twilio WhatsApp number (E.164 format) |

### WhatsApp Modes

**1. Console Mode** (Development)
- Logs messages to console
- No external API calls
- Instant feedback

**2. Mock Mode** (Testing)
- Simulates API delays
- Random success/failure
- No real messages sent

**3. Twilio Mode** (Production)
- Real WhatsApp messages
- Requires Twilio account
- Costs money per message

### Tailwind Breakpoints

```javascript
{
  sm: '640px',   // Tablets
  md: '768px',   // Small laptops
  lg: '1024px',  // Desktops
  xl: '1280px',  // Large desktops
}
```

---

## 📖 Usage Guide

### For Teachers

#### 1. View Dashboard
- Navigate to `/dashboard`
- See all your classes
- View live attendance statistics
- Search for specific classes

#### 2. Mark Attendance
1. Click "Mark Attendance" on any class card
2. Select date (defaults to today)
3. Mark each student as Present or Absent
4. Use bulk actions if needed (Mark All Present)
5. Click "Submit Attendance & Send Notifications"
6. Parents of absent students are notified automatically

#### 3. View Statistics
- Dashboard shows:
  - Total students per class
  - Present/Absent counts today
  - Attendance percentage
- Class page shows:
  - Present count
  - Absent count
  - Not marked count
  - Notification status per student

### For Developers

#### Add New Class
Edit `data/classes.json`:
```json
{
  "id": "class-4",
  "name": "Class 11-B",
  "teacher": "Mrs. Patel",
  "subject": "Physics",
  "totalStudents": 0
}
```

#### Add New Student
Edit `data/students.json`:
```json
{
  "id": "student-6",
  "classId": "class-4",
  "name": "Amit Verma",
  "rollNumber": "001",
  "parentName": "Mr. Verma",
  "parentWhatsApp": "+919876543215"
}
```

Update class `totalStudents` count accordingly.

---

## 📱 WhatsApp Integration

### Setup Twilio (Production)

#### 1. Create Twilio Account
- Go to [twilio.com](https://www.twilio.com)
- Sign up for free trial
- Get $15 credit

#### 2. Enable WhatsApp Sandbox
- Go to Messaging → Try it out → WhatsApp
- Follow sandbox setup instructions
- Note your sandbox number

#### 3. Configure Environment
```env
WHATSAPP_MODE=TWILIO
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
```

#### 4. Test Integration
- Parents must join sandbox first
- Send test message from dashboard
- Check Twilio logs

### Message Template

**Absent Student Notification**:
```
Dear [Parent Name],

Your child [Student Name] was marked ABSENT in [Class Name] on [Date].

If you have any questions, please contact the school.

Thank you,
School Administration
```

**Variables**:
- `[Parent Name]`: From student record
- `[Student Name]`: From student record
- `[Class Name]`: From class record
- `[Date]`: Selected attendance date

---

## 🔄 Development Workflow

### Local Development
```bash
# Start dev server with hot reload
npm run dev

# Open in browser
open http://localhost:3000
```

### Build for Production
```bash
# Create optimized build
npm run build

# Test production build locally
npm run start
```

### Code Quality
```bash
# Type checking
npm run type-check

# Lint code
npm run lint

# Format code
npm run format
```

### Git Workflow
```bash
# Create feature branch
git checkout -b feature/new-feature

# Commit changes
git add .
git commit -m "Add new feature"

# Push to GitHub
git push origin feature/new-feature

# Create pull request on GitHub
```

---

## 📚 Additional Resources

- **Next.js Docs**: [nextjs.org/docs](https://nextjs.org/docs)
- **Tailwind CSS**: [tailwindcss.com/docs](https://tailwindcss.com/docs)
- **shadcn/ui**: [ui.shadcn.com](https://ui.shadcn.com)
- **Twilio WhatsApp**: [twilio.com/whatsapp](https://www.twilio.com/whatsapp)
- **TypeScript**: [typescriptlang.org](https://www.typescriptlang.org)

---

## 🐛 Common Issues

### Issue: Port Already in Use
**Solution**:
```bash
# Kill process on port 3000
npx kill-port 3000

# Or use different port
npm run dev -- -p 3001
```

### Issue: JSON File Not Found
**Solution**:
- Ensure `data/` folder exists
- Check file paths are correct
- Run from project root directory

### Issue: WhatsApp Not Sending
**Solution**:
- Check `WHATSAPP_MODE` in `.env.local`
- Verify Twilio credentials
- Check parent WhatsApp number format (+91xxxxxxxxxx)
- Ensure parent joined Twilio sandbox

### Issue: TypeScript Errors
**Solution**:
```bash
# Delete cache and reinstall
rm -rf .next node_modules
npm install
npm run dev
```

---

## 🎯 Future Enhancements

- [ ] User authentication (teacher login)
- [ ] Role-based access control
- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] Excel export for reports
- [ ] Parent portal (view attendance history)
- [ ] SMS notifications (fallback)
- [ ] Email notifications
- [ ] Attendance reports (weekly/monthly)
- [ ] Student profiles with photos
- [ ] Leave application system
- [ ] Multi-language support
- [ ] Dark mode
- [ ] PWA support (offline mode)

---

## 📄 License

MIT License - Free to use and modify

---

## 👤 Author

**Jagadish Thati**
- GitHub: [@jagadishthati](https://github.com/jagadishthati)
- Repository: [Attendance](https://github.com/jagadishthati/Attendance)

---

## 🙏 Acknowledgments

- Next.js team for amazing framework
- Vercel for hosting platform
- shadcn for beautiful UI components
- Twilio for WhatsApp API
- Open source community

---

**Last Updated**: October 3, 2025

For questions or support, please open an issue on GitHub.
