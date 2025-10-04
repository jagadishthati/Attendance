'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ClassCard } from '@/components/ClassCard';
import { Input } from '@/components/ui/input';
import { ClassWithStats } from '@/types';
import { Search, School, Calendar } from 'lucide-react';
import { toast } from 'sonner';

export default function Dashboard() {
  const [classes, setClasses] = useState<ClassWithStats[]>([]);
  const [filteredClasses, setFilteredClasses] = useState<ClassWithStats[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    // Filter classes based on search query
    if (searchQuery.trim() === '') {
      setFilteredClasses(classes);
    } else {
      const filtered = classes.filter(cls =>
        cls.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cls.grade.toLowerCase().includes(searchQuery.toLowerCase()) ||
        cls.section.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredClasses(filtered);
    }
  }, [searchQuery, classes]);

  const fetchClasses = async () => {
    try {
      const response = await fetch('/api/classes');
      const result = await response.json();

      if (result.success) {
        setClasses(result.data);
        setFilteredClasses(result.data);
      } else {
        toast.error('Failed to fetch classes');
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
      toast.error('Error loading classes');
    } finally {
      setLoading(false);
    }
  };

  const handleClassClick = (classId: string) => {
    router.push(`/dashboard/class/${classId}`);
  };

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-300 rounded w-2/3 sm:w-1/3"></div>
            <div className="h-4 bg-gray-300 rounded w-1/2 sm:w-1/4"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="h-64 bg-gray-300 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 sm:gap-3">
                <School className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
                <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">
                  Attendance Dashboard
                </h1>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <Calendar className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                <p className="text-xs sm:text-sm text-gray-600">{today}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* Search Bar */}
        <div className="mb-6 sm:mb-8">
          <div className="relative max-w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input
              placeholder="Search classes by name, grade, or section..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 text-sm"
            />
          </div>
        </div>

        {/* Classes Grid */}
        {filteredClasses.length === 0 ? (
          <div className="text-center py-12 px-4">
            <School className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">
              {searchQuery ? 'No classes found' : 'No classes available'}
            </h3>
            <p className="text-sm sm:text-base text-gray-600">
              {searchQuery 
                ? 'Try adjusting your search terms' 
                : 'Add some classes to get started'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredClasses.map((classData) => (
              <ClassCard
                key={classData.id}
                classData={classData}
                onClick={() => handleClassClick(classData.id)}
              />
            ))}
          </div>
        )}

        {/* Summary Stats */}
        {classes.length > 0 && (
          <div className="mt-8 sm:mt-12 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border">
              <h3 className="text-xs sm:text-sm font-medium text-gray-500">Total Classes</h3>
              <p className="text-xl sm:text-2xl font-bold text-blue-600 mt-1">{classes.length}</p>
            </div>
            
            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border">
              <h3 className="text-xs sm:text-sm font-medium text-gray-500">Total Students</h3>
              <p className="text-xl sm:text-2xl font-bold text-purple-600 mt-1">
                {classes.reduce((sum, cls) => sum + cls.studentCount, 0)}
              </p>
            </div>
            
            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border">
              <h3 className="text-xs sm:text-sm font-medium text-gray-500">Present Today</h3>
              <p className="text-xl sm:text-2xl font-bold text-green-600 mt-1">
                {classes.reduce((sum, cls) => sum + cls.presentToday, 0)}
              </p>
            </div>
            
            <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border">
              <h3 className="text-xs sm:text-sm font-medium text-gray-500">Absent Today</h3>
              <p className="text-xl sm:text-2xl font-bold text-red-600 mt-1">
                {classes.reduce((sum, cls) => sum + cls.absentToday, 0)}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}