# 🚀 Quick Start: Neon + Prisma Migration

## ⚡ One-Time Setup (After Connection is Fixed)

```bash
# 1. Wake up Neon database (in browser)
https://console.neon.tech

# 2. Run migration (creates tables)
npx prisma migrate dev --name init

# 3. Seed database (adds sample data)
npx prisma db seed

# 4. Open Prisma Studio (visual editor)
npx prisma studio

# 5. Start your app
npm run dev
```

---

## 📋 Most Common Commands

### Database Operations
```bash
# Apply migrations to database
npx prisma migrate dev

# Reset database (WARNING: Deletes all data!)
npx prisma migrate reset

# Push schema without migration files
npx prisma db push

# Run seed script
npx prisma db seed

# Open Prisma Studio (http://localhost:5555)
npx prisma studio
```

### Prisma Client
```bash
# Generate Prisma Client after schema changes
npx prisma generate

# Format schema file
npx prisma format

# Validate schema
npx prisma validate
```

### Development Workflow
```bash
# 1. Make schema changes in prisma/schema.prisma
# 2. Create migration
npx prisma migrate dev --name your_change_name

# 3. Prisma Client auto-regenerates
# 4. Use new types in your code immediately!
```

---

## 🔍 Quick Tests

### Test Database Connection
```bash
node -e "const {PrismaClient} = require('@prisma/client'); const p = new PrismaClient(); p.\$connect().then(() => console.log('✅ Connected!')).catch(e => console.error('❌ Failed:', e))"
```

### Count Records
```bash
node -e "const {PrismaClient} = require('@prisma/client'); const p = new PrismaClient(); p.student.count().then(c => {console.log('Students:', c); p.\$disconnect()})"
```

### View All Classes
```bash
node -e "const {PrismaClient} = require('@prisma/client'); const p = new PrismaClient(); p.class.findMany().then(classes => {console.table(classes); p.\$disconnect()})"
```

---

## 🎯 After Migration: Swap API Routes

```bash
# Backup old routes
mv src/app/api/classes/route.ts src/app/api/classes/route.json.ts

# Rename Prisma version
mv src/app/api/classes/route.prisma.ts src/app/api/classes/route.ts

# Test
curl http://localhost:3000/api/classes
```

---

## 📊 Sample Queries in Code

### Get All Students
```typescript
import prisma from '@/lib/prisma';

const students = await prisma.student.findMany({
  include: { class: true },
  orderBy: { rollNumber: 'asc' }
});
```

### Mark Attendance
```typescript
await prisma.attendance.create({
  data: {
    studentId: 'student-id',
    classId: 'class-id',
    date: new Date(),
    status: 'PRESENT',
    markedBy: 'teacher-id'
  }
});
```

### Get Attendance Stats
```typescript
const stats = await prisma.attendance.groupBy({
  by: ['status'],
  where: { classId: 'class-id', date: new Date() },
  _count: true
});
```

---

## 🆘 Troubleshooting

### Connection Failed?
```bash
# 1. Check Neon Console - is database active?
# 2. Verify .env file has correct DATABASE_URL
# 3. Try db push instead of migrate:
npx prisma db push
```

### Types Not Working?
```bash
# Regenerate Prisma Client
npx prisma generate

# Restart TypeScript server in VS Code
# Ctrl+Shift+P → "TypeScript: Restart TS Server"
```

### Schema Changes Not Applying?
```bash
# Create new migration
npx prisma migrate dev --name fix_schema

# Or push directly (development only)
npx prisma db push
```

---

## 📦 What You Have Now

✅ **5 Database Tables**
- users (auth)
- classes (class info)
- students (student records)
- attendance (daily attendance)
- notification_logs (WhatsApp history)

✅ **Sample Data** (after seed)
- 2 users (admin, teacher)
- 3 classes
- 5 students
- 10+ attendance records
- 2 notification logs

✅ **3 New API Routes** (.prisma.ts versions)
- GET /api/classes
- GET /api/classes/[id]/students
- POST /api/attendance

✅ **Type-Safe Queries**
- Auto-complete everywhere
- Compile-time error checking
- Generated TypeScript types

---

## 🎉 Success Criteria

After migration succeeds, you should see:

```bash
npx prisma studio
# Opens at http://localhost:5555
# Shows 5 tables with data

npm run dev
# App starts normally
# Dashboard loads
# Can mark attendance
# Notifications work
```

---

## 💡 Pro Tips

1. **Keep Prisma Studio Open**: Run `npx prisma studio` in separate terminal - visual feedback while developing

2. **Use Prisma Types**: 
   ```typescript
   import { Student, Prisma } from '@prisma/client';
   ```

3. **Include Relations**: 
   ```typescript
   include: { class: true, attendance: true }
   ```

4. **Use Select for Performance**: 
   ```typescript
   select: { id: true, name: true } // Only fetch needed fields
   ```

5. **Transaction for Related Operations**:
   ```typescript
   await prisma.$transaction([
     prisma.attendance.create({ ... }),
     prisma.notificationLog.create({ ... })
   ]);
   ```

---

## 📞 Next Steps

1. **Fix Connection** → Open Neon Console, wake database
2. **Run Migration** → `npx prisma migrate dev --name init`
3. **Seed Data** → `npx prisma db seed`
4. **Verify** → `npx prisma studio`
5. **Test** → Update one API route, test it
6. **Deploy** → Gradually migrate all routes

---

**Current Status**: ⏳ Waiting for Neon database connection

**Once Connected**: 🚀 5 minutes to full migration!

**Documentation**: See `NEON_MIGRATION_GUIDE.md` for detailed instructions
