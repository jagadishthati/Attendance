# 🚀 Neon Database Migration Guide - Complete Implementation

## 📋 Current Status

✅ **Completed Steps:**
1. ✅ Installed Prisma dependencies (`prisma`, `@prisma/client`, `bcryptjs`)
2. ✅ Initialized Prisma in the project
3. ✅ Created comprehensive Prisma schema with all models
4. ✅ Created Prisma client singleton (`src/lib/prisma.ts`)
5. ✅ Created database utilities (`src/lib/db-utils.ts`)
6. ✅ Created seed file with sample data (`prisma/seed.ts`)
7. ✅ Created student query utilities (`src/lib/queries/students.ts`)
8. ✅ Updated environment variables

⚠️ **Pending Steps:**
- Run database migration (connection issue detected)
- Seed database with sample data
- Update API routes to use Prisma
- Test database connections

---

## 🔧 Troubleshooting: Database Connection Issue

### Problem
```
Error: P1001: Can't reach database server
```

### Possible Causes & Solutions

#### 1. **Neon Database is Suspended (Most Likely)**
Neon automatically suspends databases after 5 minutes of inactivity.

**Solution:**
```bash
# Open Neon Console
# Go to: https://console.neon.tech

# Click on your project "school-attendance"
# Wait 10-15 seconds for it to wake up
# You should see status change from "Suspended" to "Active"

# Then retry migration:
npx prisma migrate dev --name init
```

#### 2. **Firewall/Network Blocking PostgreSQL Port**

**Solution:**
```powershell
# Test connection with psql (if installed)
psql "postgresql://neondb_owner:npg_aGoNSQU4c7Ry@ep-wispy-hill-a1aegope-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require"

# Or test with Node.js
node -e "require('net').createConnection(5432, 'ep-wispy-hill-a1aegope-pooler.ap-southeast-1.aws.neon.tech').on('connect', () => console.log('Connected!')).on('error', (e) => console.error('Error:', e))"
```

#### 3. **Incorrect Connection String**

**Verify your connection string in Neon Console:**
1. Go to https://console.neon.tech
2. Click your project
3. Go to "Dashboard" → "Connection Details"
4. Copy the **Connection String** (make sure it's the pooler URL ending in `-pooler`)
5. Update `.env` file with correct URL

#### 4. **VPN or Corporate Network**

If you're behind a VPN or corporate firewall:
```powershell
# Try disabling VPN temporarily
# Or add exception for Neon's IP ranges
```

---

## ✅ Step-by-Step: Complete Migration

### Step 1: Verify Neon Database is Active

1. **Open Neon Console:**
   ```
   https://console.neon.tech
   ```

2. **Check Project Status:**
   - Look for your project "school-attendance"
   - Status should show "Active" (green)
   - If it says "Suspended", click on it to wake it up

3. **Get Fresh Connection String:**
   - Click on "Connection Details"
   - Toggle "Pooled connection" ON
   - Copy the new connection string
   - Update `.env` file

### Step 2: Update Environment Files

**Update `.env`:**
```env
# Replace with YOUR actual connection string from Neon Console
DATABASE_URL='postgresql://user:pass@host-pooler.region.aws.neon.tech/neondb?sslmode=require'
DIRECT_URL='postgresql://user:pass@host-pooler.region.aws.neon.tech/neondb?sslmode=require'
```

**Update `.env.local`:** (same URLs)

### Step 3: Run Migration

```bash
# Generate and apply migration
npx prisma migrate dev --name init

# Expected output:
# ✓ Migrations applied successfully
# ✓ Generated Prisma Client
```

### Step 4: Seed Database

```bash
# Run seed script
npx prisma db seed

# Expected output:
# 🌱 Seeding database...
# ✅ Users created
# ✅ Classes created
# ✅ Created 5 students
# ✅ Sample attendance created
# 🎉 Seeding completed!
```

### Step 5: Verify Data in Prisma Studio

```bash
# Open Prisma Studio (Visual DB Editor)
npx prisma studio

# Opens at: http://localhost:5555
# You should see:
# - 2 Users (admin, teacher)
# - 3 Classes (10-A, 10-B, 11-A)
# - 5 Students
# - ~10 Attendance records
# - ~2 Notification logs
```

---

## 🔄 Update API Routes to Use Prisma

### Example: Update Classes API

**Before (JSON file):**
```typescript
// src/app/api/classes/route.ts
import { readJSONFile } from '@/lib/fileSystem';

export async function GET() {
  const classes = await readJSONFile('classes.json');
  return NextResponse.json({ success: true, data: classes });
}
```

**After (Prisma):**
```typescript
// src/app/api/classes/route.ts
import prisma from '@/lib/prisma';

export async function GET() {
  const classes = await prisma.class.findMany({
    include: {
      _count: {
        select: {
          students: true,
          attendance: true,
        },
      },
    },
    orderBy: { name: 'asc' },
  });
  
  return NextResponse.json({ success: true, data: classes });
}
```

---

## 📝 Quick Reference: Prisma Commands

```bash
# Database Operations
npx prisma migrate dev --name <migration_name>  # Create & apply migration
npx prisma migrate deploy                       # Apply migrations (production)
npx prisma migrate reset                        # Reset database (deletes all data!)
npx prisma db push                              # Push schema without migration
npx prisma db seed                              # Run seed script

# Prisma Client
npx prisma generate                             # Generate Prisma Client
npx prisma studio                               # Open visual editor

# Schema Operations
npx prisma format                               # Format schema file
npx prisma validate                             # Validate schema

# Utilities
npx prisma version                              # Check Prisma version
npx prisma -h                                   # Help
```

---

## 🎯 Migration Checklist

### Phase 1: Setup ✅
- [x] Install dependencies
- [x] Initialize Prisma
- [x] Create schema
- [x] Create Prisma client
- [x] Create utilities
- [x] Create seed file

### Phase 2: Database (⏳ In Progress)
- [ ] Verify Neon database is active
- [ ] Run migration successfully
- [ ] Seed database with sample data
- [ ] Verify data in Prisma Studio

### Phase 3: API Migration (Pending)
- [ ] Update `/api/classes` route
- [ ] Update `/api/classes/[id]/students` route
- [ ] Update `/api/attendance` route
- [ ] Update `/api/notifications/logs` route
- [ ] Update `/api/notifications/retry` route

### Phase 4: Testing (Pending)
- [ ] Test all API endpoints
- [ ] Test attendance marking
- [ ] Test notifications
- [ ] Test statistics
- [ ] Test edge cases

### Phase 5: Cleanup (Pending)
- [ ] Remove JSON file dependencies
- [ ] Remove `src/lib/fileSystem.ts` (no longer needed)
- [ ] Update documentation
- [ ] Update README.md

---

## 🆘 Still Having Issues?

### Option 1: Use Neon Console SQL Editor

1. Go to https://console.neon.tech
2. Click your project
3. Go to "SQL Editor"
4. Run this to test:
```sql
SELECT version();
```

If this works, your database is fine - it's a Prisma connection issue.

### Option 2: Try Prisma db push (Alternative to migrate)

```bash
# This pushes schema directly without migration files
npx prisma db push

# Then seed
npx prisma db seed
```

### Option 3: Check Prisma Version

```bash
npx prisma version

# If outdated, update:
npm install prisma@latest @prisma/client@latest
```

### Option 4: Verbose Logging

```bash
# Run with debug output
DEBUG=* npx prisma migrate dev --name init
```

---

## 📊 Expected Database Schema

After successful migration, you'll have:

### Tables Created:
1. **users** - Teacher/Admin accounts
2. **classes** - Class information
3. **students** - Student records
4. **attendance** - Daily attendance records
5. **notification_logs** - WhatsApp notification history

### Indexes Created (for performance):
- User email, role
- Class name, grade+section
- Student classId, rollNumber, name
- Attendance studentId+date, classId+date, status
- NotificationLog studentId, status, createdAt

### Sample Data (after seed):
- 2 users (admin, teacher)
- 3 classes (10-A, 10-B, 11-A)
- 5 students across classes
- ~10 attendance records (today + yesterday)
- 2 notification logs

---

## 🎉 Next Steps After Successful Migration

1. **Test Prisma Client:**
```bash
# Create test script: test-db.js
node -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.user.findMany().then(users => {
  console.log('Users:', users);
  prisma.$disconnect();
});
"
```

2. **Update API Routes:**
   - Start with `/api/classes`
   - Then `/api/students`
   - Then `/api/attendance`

3. **Test Frontend:**
   - Run `npm run dev`
   - Check dashboard loads
   - Try marking attendance

4. **Monitor Performance:**
   - Check Neon Console for query stats
   - Verify connection pooling works
   - Monitor response times

---

## 💡 Pro Tips

1. **Development Workflow:**
   ```bash
   # Keep Prisma Studio open in browser
   npx prisma studio
   
   # In another terminal, run your app
   npm run dev
   
   # You can see data changes in real-time
   ```

2. **Database Inspection:**
   ```bash
   # View all tables
   npx prisma db execute --file ./prisma/migrations/xxx/migration.sql
   ```

3. **Type Safety:**
   - Prisma generates TypeScript types automatically
   - Use them instead of manual interfaces
   ```typescript
   import { Student, Attendance, Prisma } from '@prisma/client';
   ```

4. **Performance Optimization:**
   - Use `include` for relations
   - Use `select` to fetch only needed fields
   - Use `_count` for counting relations
   - Add indexes for frequently queried fields (already done in schema)

---

## 📞 Need Help?

If migration still fails:
1. Share the exact error message
2. Share output of `npx prisma version`
3. Verify Neon Console shows "Active" status
4. Try creating a NEW Neon project and test with that

**Current Connection String Pattern:**
```
postgresql://neondb_owner:npg_xxx@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require
```

Make sure your URL follows this exact pattern!

---

**Status**: Ready for migration once database connectivity is resolved! 🚀
