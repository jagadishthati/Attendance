import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

// GET all classes with student count
export async function GET() {
  try {
    const classes = await prisma.class.findMany({
      include: {
        _count: {
          select: {
            students: { where: { isActive: true } },
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    // Transform to match existing API response format
    const transformedClasses = classes.map((cls) => ({
      id: cls.id,
      name: cls.name,
      teacher: cls.teacher,
      subject: cls.subject,
      totalStudents: cls._count.students,
    }));

    return NextResponse.json({
      success: true,
      data: transformedClasses,
    });
  } catch (error) {
    console.error('Error fetching classes:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch classes',
      },
      { status: 500 }
    );
  }
}

// POST create a new class
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const newClass = await prisma.class.create({
      data: {
        name: body.name,
        grade: body.grade,
        section: body.section,
        teacher: body.teacher,
        subject: body.subject,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: newClass,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating class:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to create class',
      },
      { status: 500 }
    );
  }
}
