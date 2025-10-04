import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@school.com' },
    update: {},
    create: {
      email: 'admin@school.com',
      name: 'Admin User',
      password: await bcrypt.hash('admin123', 10),
      role: 'ADMIN',
    },
  });

  // Create teacher user
  const teacher = await prisma.user.upsert({
    where: { email: 'teacher@school.com' },
    update: {},
    create: {
      email: 'teacher@school.com',
      name: 'Mr. Sharma',
      password: await bcrypt.hash('teacher123', 10),
      role: 'TEACHER',
    },
  });

  console.log('✅ Users created:', { admin: admin.email, teacher: teacher.email });

  // Create classes
  const class10A = await prisma.class.upsert({
    where: { grade_section: { grade: '10', section: 'A' } },
    update: {},
    create: {
      name: 'Class 10-A',
      grade: '10',
      section: 'A',
      teacher: 'Mr. Sharma',
      subject: 'Mathematics',
    },
  });

  const class10B = await prisma.class.upsert({
    where: { grade_section: { grade: '10', section: 'B' } },
    update: {},
    create: {
      name: 'Class 10-B',
      grade: '10',
      section: 'B',
      teacher: 'Mrs. Patel',
      subject: 'Science',
    },
  });

  const class11A = await prisma.class.upsert({
    where: { grade_section: { grade: '11', section: 'A' } },
    update: {},
    create: {
      name: 'Class 11-A',
      grade: '11',
      section: 'A',
      teacher: 'Mr. Kumar',
      subject: 'Physics',
    },
  });

  console.log('✅ Classes created:', { 
    class10A: class10A.name, 
    class10B: class10B.name,
    class11A: class11A.name 
  });

  // Sample student data
  const studentsData = [
    // Class 10-A students
    {
      name: 'Rahul Kumar',
      rollNumber: '10A001',
      classId: class10A.id,
      email: 'rahul@school.com',
      parentName: 'Mr. Kumar',
      parentPhone: '+919876543210',
      parentWhatsApp: '+919876543210',
    },
    {
      name: 'Priya Singh',
      rollNumber: '10A002',
      classId: class10A.id,
      email: 'priya@school.com',
      parentName: 'Mrs. Singh',
      parentPhone: '+919876543211',
      parentWhatsApp: '+919876543211',
    },
    // Class 10-B students
    {
      name: 'Amit Verma',
      rollNumber: '10B001',
      classId: class10B.id,
      email: 'amit@school.com',
      parentName: 'Mr. Verma',
      parentPhone: '+919876543212',
      parentWhatsApp: '+919876543212',
    },
    {
      name: 'Sneha Patel',
      rollNumber: '10B002',
      classId: class10B.id,
      email: 'sneha@school.com',
      parentName: 'Mrs. Patel',
      parentPhone: '+919876543213',
      parentWhatsApp: '+919876543213',
    },
    // Class 11-A students
    {
      name: 'Rohan Sharma',
      rollNumber: '11A001',
      classId: class11A.id,
      email: 'rohan@school.com',
      parentName: 'Mr. Sharma',
      parentPhone: '+919876543214',
      parentWhatsApp: '+919876543214',
    },
  ];

  // Create students
  const students = [];
  for (const studentData of studentsData) {
    const student = await prisma.student.upsert({
      where: { rollNumber: studentData.rollNumber },
      update: {},
      create: studentData,
    });
    students.push(student);
  }

  console.log(`✅ Created ${students.length} students`);

  // Create sample attendance for today
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Mark first 3 students as present
  for (const student of students.slice(0, 3)) {
    await prisma.attendance.upsert({
      where: {
        studentId_date: {
          studentId: student.id,
          date: today,
        },
      },
      update: {},
      create: {
        studentId: student.id,
        classId: student.classId,
        date: today,
        status: 'PRESENT',
        markedBy: teacher.id,
      },
    });
  }

  // Mark last 2 students as absent with notifications
  for (const student of students.slice(3, 5)) {
    const attendance = await prisma.attendance.upsert({
      where: {
        studentId_date: {
          studentId: student.id,
          date: today,
        },
      },
      update: {},
      create: {
        studentId: student.id,
        classId: student.classId,
        date: today,
        status: 'ABSENT',
        markedBy: teacher.id,
        notificationSent: true,
        notificationSentAt: new Date(),
      },
    });

    // Create notification log
    await prisma.notificationLog.create({
      data: {
        studentId: student.id,
        attendanceId: attendance.id,
        phoneNumber: student.parentWhatsApp,
        message: `Dear ${student.parentName}, your child ${student.name} (Roll No: ${student.rollNumber}) was marked ABSENT on ${today.toLocaleDateString()}.`,
        status: 'SENT',
        provider: 'MOCK',
        sentAt: new Date(),
      },
    });
  }

  console.log('✅ Sample attendance created for today');

  // Create attendance for yesterday (all present)
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  for (const student of students) {
    await prisma.attendance.upsert({
      where: {
        studentId_date: {
          studentId: student.id,
          date: yesterday,
        },
      },
      update: {},
      create: {
        studentId: student.id,
        classId: student.classId,
        date: yesterday,
        status: 'PRESENT',
        markedBy: teacher.id,
      },
    });
  }

  console.log('✅ Sample attendance created for yesterday');

  console.log('\n🎉 Seeding completed!');
  console.log('\n📧 Login credentials:');
  console.log('Admin: admin@school.com / admin123');
  console.log('Teacher: teacher@school.com / teacher123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
