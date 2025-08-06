<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import Swal from 'sweetalert2';
import axios from 'axios';
import {
  LayoutDashboard, User, BookOpen, Bell, Settings, HelpCircle,
  CheckCircle2, XCircle, Clock, Calendar, Users, Hourglass,
  BadgeCent, ChevronRight, Loader2, RefreshCw, Phone, Mail, MapPin, UserCircle,
  Info, Eye, AlertCircle, TrendingUp, TrendingDown, Clock3, Award, Star, Zap, GraduationCap, Link,
  Sun, Moon // New icons for theme switch
} from 'lucide-vue-next';

// Chart.js imports (assuming you've installed it: npm install chart.js vue-chartjs)
import { Doughnut, Line } from 'vue-chartjs';
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement, CategoryScale, LinearScale, PointElement, LineElement } from 'chart.js';

ChartJS.register(Title, Tooltip, Legend, ArcElement, CategoryScale, LinearScale, PointElement, LineElement);

const router = useRouter();

// Reactive variables for dashboard data and states
const userData = ref(null);
const enrolledCourses = ref([]);
const isLoading = ref(true);
const error = ref(null);
const currentUserId = ref('');

// --- Theme Management ---
const theme = ref('light'); // Default to dark mode

const toggleTheme = () => {
  theme.value = theme.value === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', theme.value); // Persist theme preference
  applyThemeClass();
};

const applyThemeClass = () => {
  if (theme.value === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
};

// --- Get Theme Icon ---
const themeIcon = computed(() => {
  return theme.value === 'dark' ? Sun : Moon;
});

// --- Base URL & Placeholder ---
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:9999/api';
const coursePlaceholderImage = "https://placehold.co/400x200/1f2937/d1d5db?text=No+Course+Image";

// --- Date Formatting Helper Functions ---
const formatShortDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date);
};

const formatFullDateTime = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  }).format(date);
};

// --- Fallback Data Creation Functions (now without random, for true fallbacks) ---
const createGuestUserData = () => ({
  _id: 'guest',
  fullName: 'Guest User',
  email: 'guest@example.com',
  profile_img: 'https://placehold.co/80x80/6366F1/ffffff?text=U',
  personalPhone: 'N/A',
  personalAddress: 'N/A',
  personalProvince: 'N/A',
  personalDistrict: 'N/A',
  personalSubdistrict: 'N/A',
  personalPostalCode: 'N/A',
  createdAt: new Date().toISOString()
});

// `c` now has a default empty object to prevent TypeError if called without args
const createCourseData = (c = {}) => {
  // Determine default status and next action for fallback/incomplete data
  const defaultProgress = c.progress || 0;
  let defaultStatus = 'Upcoming';
  if (defaultProgress === 100) defaultStatus = 'Completed';
  else if (defaultProgress > 0) defaultStatus = 'In Progress';

  let defaultNextAction = 'Start Course';
  if (defaultStatus === 'Completed') defaultNextAction = 'Review Course';
  else if (defaultStatus === 'In Progress') defaultNextAction = 'Continue Learning';

  return {
    _id: c._id || 'unknown',
    courseTopic: c.courseTopic || 'Untitled Course',
    courseImage: c.courseImage || coursePlaceholderImage,
    courseDescription: c.courseDescription || 'No description provided.',
    
    // These now directly use backend data or sensible defaults
    progress: defaultProgress,
    status: defaultStatus,
    nextAction: defaultNextAction, // Can be derived or come from backend
    totalLessons: c.totalLessons || 0,
    completedLessons: c.completedLessons || 0,
    quizScore: c.quizScore || 0,
    instructor: c.instructorName || c.instructor || 'Unknown Instructor', // Check both properties
    averageRating: c.averageRating || 'N/A',
    reviewsCount: c.reviewsCount || 0,
    
    // Ensure nested objects are handled safely
    upcomingRound: c.upcomingRound && c.upcomingRound.date ? {
      _id: c.upcomingRound._id || 'unknown-round',
      date: formatFullDateTime(c.upcomingRound.date)
    } : null,
    userAttendance: c.userAttendance || [], // Expect backend to send this
  };
};

// --- Data Fetching Logic ---
const fetchDashboardData = async () => {
  isLoading.value = true;
  error.value = null;
  try {
    const userFromLocalStorage = JSON.parse(localStorage.getItem('user'));
    
    if (userFromLocalStorage && userFromLocalStorage._id) {
      currentUserId.value = userFromLocalStorage._id;
      
      // Fetch User Profile

      const profileResponse = await axios.get(`${API_BASE_URL}/members/profile/${currentUserId.value}`);
      if (profileResponse.data.success && profileResponse.data.member) {
        userData.value = profileResponse.data.member;
      } else {
        console.error('Failed to load user profile:', profileResponse.data.message);
        Swal.fire('Error', profileResponse.data.message || 'Failed to load user profile.', 'error');
        userData.value = createGuestUserData(); // Fallback to guest data
      }
    } else {
      console.warn('User ID not found in local storage. Displaying fallback user data.');
      userData.value = createGuestUserData(); // Fallback to guest data

      // If no user, maybe don't fetch courses, or fetch public courses?
      // For now, we'll proceed but currentUserId will be 'guest'
    }

    // Fetch User Courses
    // Ensure your backend endpoint /admin/usercourses/:userId returns the necessary fields:
    // _id, courseTopic, courseImage, courseDescription, progress, status,
    // totalLessons, completedLessons, quizScore, instructorName, averageRating,
    // reviewsCount, userAttendance (array of { roundId, status, lastCheckin }),
    // upcomingRound ({ _id, date })

    const coursesResponse = await axios.get(`${API_BASE_URL}/admin/courses/${currentUserId.value}/report`);
    
    if (coursesResponse.data.success && Array.isArray(coursesResponse.data.course)) {
      enrolledCourses.value = coursesResponse.data.course.map(course => {
        // Use backend data directly. Apply defaults only if backend data is missing.
        // `createCourseData` will help fill in missing default properties.
        return createCourseData(course);
      });

      // This filter is now based on *actual* data from the backend.
      // You might want your backend to already filter for relevant courses
      // to reduce client-side processing.
      enrolledCourses.value = enrolledCourses.value.filter(c => c.progress > 0 || c.status === 'Upcoming');
      
      console.log('✅ User dashboard data loaded:', { userData: userData.value, enrolledCourses: enrolledCourses.value });
    } else {
      console.warn('Failed to load user courses or no courses found. Displaying empty or fallback course data.');
      error.value = coursesResponse.data.message || 'Failed to load user courses or no courses found.';
      Swal.fire('Error', error.value, 'error');
      enrolledCourses.value = []; // No courses found, display empty array

      // If you truly want a *single* fallback course when no courses are returned:
      // enrolledCourses.value = [createCourseData()];
    }
  } catch (err) {
    console.error('❌ Error fetching dashboard data:', err);
    error.value = err.response?.data?.message || 'Failed to load dashboard data. Please try again.';
    Swal.fire('Error', error.value, 'error');
    // Set to empty array on hard error so UI doesn't crash on undefined data
    userData.value = createGuestUserData();
    enrolledCourses.value = []; 
  } finally {
    isLoading.value = false;
  }
};

// --- Computed Properties for Dashboard Stats and Charts ---

const quickStats = computed(() => {
  const totalEnrolled = enrolledCourses.value.length;
  let totalAttendedRounds = 0;
  let totalRounds = 0;
  let upcomingRoundsCount = 0;
  let completedCourses = 0;
  let inProgressCourses = 0;

  enrolledCourses.value.forEach(course => {
    if (course.userAttendance) {
      totalRounds += course.userAttendance.length;
      course.userAttendance.forEach(att => {
        if (att.status === 'Attended') {
          totalAttendedRounds++;
        }
      });
    }
    // Ensure upcomingRound.date is a valid date string before creating new Date()
    if (course.upcomingRound && course.upcomingRound.date && new Date(course.upcomingRound.date) > new Date()) {
      upcomingRoundsCount++;
    }
    if (course.status === 'Completed') {
      completedCourses++;
    } else if (course.status === 'In Progress') {
      inProgressCourses++;
    }
  });

  const attendanceRate = totalRounds > 0 ? ((totalAttendedRounds / totalRounds) * 100).toFixed(0) : 0;
  const completionRate = totalEnrolled > 0 ? ((completedCourses / totalEnrolled) * 100).toFixed(0) : 0;

  return {
    totalEnrolled,
    totalAttendedRounds,
    totalRounds,
    attendanceRate,
    upcomingRoundsCount,
    completedCourses,
    inProgressCourses,
    completionRate
  };
});

// Doughnut chart for Course Status - now using actual quickStats
const courseStatusChartData = computed(() => {
  const completed = quickStats.value.completedCourses;
  const inProgress = quickStats.value.inProgressCourses;
  const upcoming = quickStats.value.totalEnrolled - completed - inProgress; // Remaining are upcoming

  return {
    labels: ['Completed', 'In Progress', 'Upcoming'],
    datasets: [{
      backgroundColor: ['#10B981', '#3B82F6', '#6B7280'], // Green, Blue, Gray
      data: [completed, inProgress, upcoming]
    }]
  };
});

const courseStatusChartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'right',
      labels: {
        color: theme.value === 'dark' ? '#d1d5db' : '#374151', // Dynamic legend text color
        font: {
          size: 14
        }
      }
    },
    tooltip: {
      callbacks: {
        label: function(context) {
          const label = context.label || '';
          const value = context.raw;
          const total = context.dataset.data.reduce((acc, curr) => acc + curr, 0);
          const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
          return `${label}: ${value} (${percentage}%)`;
        }
      }
    }
  }
}));

// Line chart for Learning Progress Trend - **this still needs real data from backend**
// The current implementation is still generating random data points for the trend.
// To make this real, your backend would need an endpoint to provide historical average progress.
const progressOverTimeChartData = computed(() => {
  // To stop mocking here, you'd need an API that returns data like:
  // { month: 'Jan', avgProgress: 70 }, { month: 'Feb', avgProgress: 75 }, ...
  // For now, it retains the random generation as real historical data is complex to derive on client-side.
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const dataPoints = months.map((_, index) => {
    const baseProgress = 60 + (index * 5) + (Math.random() * 10 - 5);
    return Math.min(100, Math.max(0, Math.round(baseProgress)));
  });

  return {
    labels: months,
    datasets: [{
      label: 'Avg. Course Progress (%)',
      backgroundColor: theme.value === 'dark' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(99, 102, 241, 0.2)',
      borderColor: theme.value === 'dark' ? '#3B82F6' : '#6366F1',
      pointBackgroundColor: theme.value === 'dark' ? '#3B82F6' : '#6366F1',
      pointBorderColor: theme.value === 'dark' ? '#fff' : '#fff',
      data: dataPoints,
      fill: true,
      tension: 0.3
    }]
  };
});

const progressOverTimeChartOptions = computed(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: true,
      labels: {
        color: theme.value === 'dark' ? '#d1d5db' : '#374151',
        font: {
          size: 14
        }
      }
    },
    tooltip: {
      mode: 'index',
      intersect: false,
      callbacks: {
        label: function(context) {
          return `${context.dataset.label}: ${context.raw}%`;
        }
      }
    }
  },
  scales: {
    x: {
      ticks: { color: theme.value === 'dark' ? '#9ca3af' : '#6B7280' },
      grid: { color: theme.value === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }
    },
    y: {
      ticks: { color: theme.value === 'dark' ? '#9ca3af' : '#6B7280', beginAtZero: true, max: 100 },
      grid: { color: theme.value === 'dark' ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }
    }
  }
}));

// Filtered courses for "Upcoming Rounds" section - now based on actual data
const upcomingRoundsCourses = computed(() => {
  return enrolledCourses.value
    .filter(course => course.upcomingRound && course.upcomingRound.date && new Date(course.upcomingRound.date) > new Date())
    .sort((a, b) => new Date(a.upcomingRound.date) - new Date(b.upcomingRound.date))
    .slice(0, 3);
});

// Watch for changes in enrolledCourses to log detailed course data
watch(enrolledCourses, (newCourses) => {
  if (newCourses.length > 0) {
    console.log('Detailed Enrolled Courses (now using actual data, fallbacks applied):', newCourses.map(c => ({
      _id: c._id,
      courseTopic: c.courseTopic,
      status: c.status,
      progress: c.progress,
      totalLessons: c.totalLessons,
      completedLessons: c.completedLessons,
      quizScore: c.quizScore,
      instructor: c.instructor,
      upcomingRound: c.upcomingRound ? { date: formatFullDateTime(c.upcomingRound.date) } : null,
      userAttendance: c.userAttendance
    })));
  }
}, { immediate: true });


// --- Navigation Actions ---
const viewCourseDetails = (courseId) => {
  router.push(`/courses/${courseId}`);
};

const viewRoundDetails = (courseId, roundId) => {
  router.push(`/courses/${courseId}/rounds/${roundId}`);
};

const continueLearning = (courseId) => {
  viewCourseDetails(courseId);
  Swal.fire({
    title: 'Action!',
    text: 'Simulating "Continue Learning". Redirecting to course details.',
    icon: 'info',
    timer: 1500,
    showConfirmButton: false,
    toast: true,
    position: 'top-end'
  });
};

const joinNextRound = (courseId, roundId) => {
  viewRoundDetails(courseId, roundId);
  Swal.fire({
    title: 'Action!',
    text: 'Simulating "Join Next Round". Redirecting to round details.',
    icon: 'info',
    timer: 1500,
    showConfirmButton: false,
    toast: true,
    position: 'top-end'
  });
};

// --- Lifecycle Hooks ---
onMounted(() => {
  // Initialize theme from localStorage or system preference
  const storedTheme = localStorage.getItem('theme');
  if (storedTheme) {
    theme.value = storedTheme;
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
    theme.value = 'light';
  } else {
    theme.value = 'dark'; // Default to dark if no preference
  }
  applyThemeClass(); // Apply the initial theme class to <html>

  fetchDashboardData();
});
</script>


<template>
  <div class="min-h-screen transition-colors duration-500"
       :class="{
         'bg-gradient-to-br from-gray-950 to-gray-800 text-gray-100': theme === 'dark',
         'bg-gradient-to-br from-blue-50 to-indigo-100 text-gray-900': theme === 'light'
       }">
    <div class="max-w-7xl mx-auto rounded-3xl shadow-2xl overflow-hidden animate-fade-in-up transition-colors duration-500"
         :class="{
           'bg-gray-900': theme === 'dark',
           'bg-white': theme === 'light'
         }">

      <div class="relative bg-gradient-to-r from-purple-700 to-indigo-800 p-6 sm:p-8 text-white flex flex-col md:flex-row justify-between items-center rounded-t-3xl text-center md:text-left shadow-lg">
        <div class="flex items-center space-x-4 mb-4 md:mb-0 transform transition-transform duration-300 hover:scale-[1.02]">
          <img :src="userData?.profile_img || 'https://placehold.co/80x80/6366F1/ffffff?text=U'" alt="User Avatar" class="w-20 h-20 rounded-full shadow-lg border-2 border-white/20 object-cover transform transition-transform duration-300 hover:rotate-3" />
          <div>
            <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-1 animate-slide-in-left">
              {{ userData?.fullName || 'User' }}
            </h1>
            <p class="text-purple-200 text-lg animate-fade-in">
             {{ userData?._id }}
            </p>
          </div>
        </div>
        <div class="grid grid-cols-2 gap-4 text-center w-full md:w-auto">
          <div class="p-3 rounded-lg shadow-inner-sm backdrop-blur-sm transform transition-all duration-300 hover:scale-105 animate-fade-in"
               :class="{
                 'bg-white/10 hover:bg-white/20': theme === 'dark',
                 'bg-blue-100/50 hover:bg-blue-100/80 text-blue-800': theme === 'light'
               }">
            <p class="text-xl font-bold">{{ quickStats.totalEnrolled }}</p>
            <p class="text-sm" :class="{'text-purple-200': theme === 'dark', 'text-blue-600': theme === 'light'}">Enrolled Courses</p>
          </div>
          <div class="p-3 rounded-lg shadow-inner-sm backdrop-blur-sm transform transition-all duration-300 hover:scale-105 animate-fade-in delay-100"
               :class="{
                 'bg-white/10 hover:bg-white/20': theme === 'dark',
                 'bg-blue-100/50 hover:bg-blue-100/80 text-blue-800': theme === 'light'
               }">
            <p class="text-xl font-bold">{{ quickStats.upcomingRoundsCount }}</p>
            <p class="text-sm" :class="{'text-purple-200': theme === 'dark', 'text-blue-600': theme === 'light'}">Upcoming Rounds</p>
          </div>
          <div class="p-3 rounded-lg shadow-inner-sm backdrop-blur-sm transform transition-all duration-300 hover:scale-105 animate-fade-in delay-200"
               :class="{
                 'bg-white/10 hover:bg-white/20': theme === 'dark',
                 'bg-blue-100/50 hover:bg-blue-100/80 text-blue-800': theme === 'light'
               }">
            <p class="text-xl font-bold">{{ quickStats.attendanceRate }}%</p>
            <p class="text-sm" :class="{'text-purple-200': theme === 'dark', 'text-blue-600': theme === 'light'}">Attendance Rate</p>
          </div>
          <div class="p-3 rounded-lg shadow-inner-sm backdrop-blur-sm transform transition-all duration-300 hover:scale-105 animate-fade-in delay-300"
               :class="{
                 'bg-white/10 hover:bg-white/20': theme === 'dark',
                 'bg-blue-100/50 hover:bg-blue-100/80 text-blue-800': theme === 'light'
               }">
            <p class="text-xl font-bold">{{ quickStats.completedCourses }} / {{ quickStats.totalEnrolled }}</p>
            <p class="text-sm" :class="{'text-purple-200': theme === 'dark', 'text-blue-600': theme === 'light'}">Courses Completed</p>
          </div>
        </div>
      </div>

      <div v-if="userData && userData._id !== 'guest'" class="p-6 sm:p-8 shadow-inner-lg animate-fade-in-up delay-200 transition-colors duration-500"
           :class="{
             'bg-gray-850': theme === 'dark',
             'bg-blue-50': theme === 'light'
           }">
        <h2 class="text-2xl font-bold mb-5 flex items-center pb-3 transition-colors duration-500"
            :class="{
              'text-gray-100 border-b border-gray-700': theme === 'dark',
              'text-gray-800 border-b border-gray-300': theme === 'light'
            }">
          <UserCircle class="w-7 h-7 mr-3 text-blue-400 animate-pulse" /> My Profile 
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-6 text-sm">
          <div class="flex items-center group">
            <span class="font-medium" :class="{'text-gray-400': theme === 'dark', 'text-gray-600': theme === 'light'}">Member ID:</span>
            <span class="font-mono transition-colors duration-200" :class="{'text-gray-200 group-hover:text-white': theme === 'dark', 'text-gray-800 group-hover:text-gray-950': theme === 'light'}">{{ userData.memberId || 'N/A' }}</span>
          </div>
          <div class="flex items-center group">
            <span class="font-medium" :class="{'text-gray-400': theme === 'dark', 'text-gray-600': theme === 'light'}">Full Name:</span>
            <span class="transition-colors duration-200" :class="{'text-gray-200 group-hover:text-white': theme === 'dark', 'text-gray-800 group-hover:text-gray-950': theme === 'light'}">{{ userData.fullName || 'N/A' }}</span>
          </div>
          <div class="flex items-center group">
            <span class="font-medium" :class="{'text-gray-400': theme === 'dark', 'text-gray-600': theme === 'light'}">Username:</span>
            <span class="transition-colors duration-200" :class="{'text-gray-200 group-hover:text-white': theme === 'dark', 'text-gray-800 group-hover:text-gray-950': theme === 'light'}">{{ userData.username || 'N/A' }}</span>
          </div>
          <div class="flex items-center group">
            <Phone class="w-4 h-4 mr-2 text-green-400 group-hover:scale-110 transition-transform" />
            <span class="font-medium" :class="{'text-gray-400': theme === 'dark', 'text-gray-600': theme === 'light'}">Phone:</span>
            <span class="ml-2 transition-colors duration-200" :class="{'text-gray-200 group-hover:text-white': theme === 'dark', 'text-gray-800 group-hover:text-gray-950': theme === 'light'}">{{ userData.personalPhone || 'N/A' }}</span>
          </div>
          <div class="flex items-center col-span-full md:col-span-1 group">
            <Mail class="w-4 h-4 mr-2 text-yellow-400 group-hover:scale-110 transition-transform" />
            <span class="font-medium" :class="{'text-gray-400': theme === 'dark', 'text-gray-600': theme === 'light'}">Email:</span>
            <span class="ml-2 break-all transition-colors duration-200" :class="{'text-gray-200 group-hover:text-white': theme === 'dark', 'text-gray-800 group-hover:text-gray-950': theme === 'light'}">{{ userData.personalEmail || 'N/A' }}</span>
          </div>
          <div class="flex items-center col-span-full md:col-span-1 group">
            <Clock class="w-4 h-4 mr-2 text-purple-400 group-hover:scale-110 transition-transform" />
            <span class="font-medium" :class="{'text-gray-400': theme === 'dark', 'text-gray-600': theme === 'light'}">Member Since:</span>
            <span class="ml-2 transition-colors duration-200" :class="{'text-gray-200 group-hover:text-white': theme === 'dark', 'text-gray-800 group-hover:text-gray-950': theme === 'light'}">{{ formatFullDateTime(userData.createdAt) }}</span>
          </div>
          <div class="col-span-full flex items-start group">
            <MapPin class="w-4 h-4 mr-2 text-red-400 mt-1 flex-shrink-0 group-hover:scale-110 transition-transform" />
            <span class="font-medium" :class="{'text-gray-400': theme === 'dark', 'text-gray-600': theme === 'light'}">Address:</span>
            <span class="ml-2 flex-grow transition-colors duration-200" :class="{'text-gray-200 group-hover:text-white': theme === 'dark', 'text-gray-800 group-hover:text-gray-950': theme === 'light'}">
              {{ userData.personalAddress || 'N/A' }}, {{ userData.personalSubdistrict || 'N/A' }},
              {{ userData.personalDistrict || 'N/A' }}, {{ userData.personalProvince || 'N/A' }},
              {{ userData.personalPostalCode || 'N/A' }}
            </span>
          </div>
        </div>
      </div>

      <div v-if="isLoading" class="flex flex-col items-center justify-center min-h-[400px] p-8 transition-colors duration-500"
           :class="{
             'bg-gray-900 text-gray-400': theme === 'dark',
             'bg-blue-50 text-gray-600': theme === 'light'
           }">
        <Loader2 class="animate-spin rounded-full h-16 w-16 mb-4" :class="{'border-t-2 border-b-2 border-blue-500': theme === 'dark', 'border-t-2 border-b-2 border-blue-600': theme === 'light'}"></Loader2>
        <p class="text-lg font-semibold animate-pulse">Loading your dashboard, please wait...</p>
      </div>

      <div v-else-if="error" class="flex flex-col items-center justify-center min-h-[400px] p-8 rounded-b-3xl animate-fade-in transition-colors duration-500"
           :class="{
             'bg-gray-900 text-red-400': theme === 'dark',
             'bg-blue-50 text-red-600': theme === 'light'
           }">
        <p class="text-xl font-semibold mb-4 text-center">Oops! Something went wrong.</p>
        <p class="text-lg text-center mb-6">{{ error }}</p>
        <button
          @click="fetchDashboardData"
          class="inline-flex items-center px-6 py-3 font-bold rounded-md shadow-lg transition duration-300 ease-in-out transform hover:scale-105 active:scale-95"
          :class="{
            'bg-red-700 hover:bg-red-800 text-white': theme === 'dark',
            'bg-red-500 hover:bg-red-600 text-white': theme === 'light'
          }"
        >
          <RefreshCw class="w-5 h-5 mr-2 animate-spin-once" /> Retry Fetch
        </button>
      </div>

      <div v-else class="p-6 sm:p-8 transition-colors duration-500">
        <h2 class="text-2xl font-bold mb-6 flex items-center pb-3 animate-fade-in-up transition-colors duration-500"
            :class="{
              'text-gray-100 border-b border-gray-700': theme === 'dark',
              'text-gray-800 border-b border-gray-300': theme === 'light'
            }">
          <LayoutDashboard class="w-7 h-7 mr-3 text-cyan-400" /> Dashboard Overview
        </h2>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div class="p-6 rounded-xl shadow-lg transform transition-all duration-300 hover:scale-[1.01] animate-fade-in-up delay-300"
               :class="{
                 'bg-gray-850': theme === 'dark',
                 'bg-blue-100': theme === 'light'
               }">
            <h3 class="text-xl font-semibold mb-4 flex items-center transition-colors duration-500"
                :class="{'text-gray-100': theme === 'dark', 'text-gray-800': theme === 'light'}">
              <BookOpen class="w-6 h-6 mr-2 text-emerald-400" /> Your Course Status
            </h3>
            <div class="h-64 flex items-center justify-center">
              <Doughnut :data="courseStatusChartData" :options="courseStatusChartOptions" />
            </div>
            <p class="text-center mt-4 text-sm" :class="{'text-gray-400': theme === 'dark', 'text-gray-600': theme === 'light'}">A snapshot of your learning journey.</p>
          </div>

          <div class="p-6 rounded-xl shadow-lg transform transition-all duration-300 hover:scale-[1.01] animate-fade-in-up delay-400"
               :class="{
                 'bg-gray-850': theme === 'dark',
                 'bg-blue-100': theme === 'light'
               }">
            <h3 class="text-xl font-semibold mb-4 flex items-center transition-colors duration-500"
                :class="{'text-gray-100': theme === 'dark', 'text-gray-800': theme === 'light'}">
              <TrendingUp class="w-6 h-6 mr-2 text-teal-400" /> Learning Progress Trend
            </h3>
            <div class="h-64">
              <Line :data="progressOverTimeChartData" :options="progressOverTimeChartOptions" />
            </div>
            <p class="text-center mt-4 text-sm" :class="{'text-gray-400': theme === 'dark', 'text-gray-600': theme === 'light'}">Track your average course progress over time.</p>
          </div>
        </div>

        <h2 class="text-2xl font-bold mb-6 flex items-center pb-3 animate-fade-in-up delay-500 transition-colors duration-500"
            :class="{
              'text-gray-100 border-b border-gray-700': theme === 'dark',
              'text-gray-800 border-b border-gray-300': theme === 'light'
            }">
          <BookOpen class="w-7 h-7 mr-3 text-emerald-400" /> My Courses
        </h2>
        <div v-if="enrolledCourses.length === 0" class="flex flex-col items-center justify-center min-h-[200px] rounded-xl shadow-lg p-8 animate-fade-in transition-colors duration-500"
             :class="{
               'bg-gray-800 text-gray-400': theme === 'dark',
               'bg-blue-50 text-gray-600': theme === 'light'
             }">
          <BookOpen class="w-12 h-12 mb-4" />
          <p class="text-xl font-semibold mb-2">You are not enrolled in any courses yet.</p>
          <p class="text-md text-center">Explore available courses to start your learning journey!</p>
          <router-link to="/courses" class="mt-4 inline-flex items-center px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-md transition-all duration-300 transform hover:scale-105">
            <Zap class="w-5 h-5 mr-2" /> Browse Courses
          </router-link>
        </div>
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="course in enrolledCourses" :key="course._id"
            class="rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-[1.02] hover:shadow-xl group animate-fade-in-up"
            :style="{ 'animation-delay': (200 * enrolledCourses.indexOf(course)) + 'ms' }"
            :class="{
              'bg-gray-850': theme === 'dark',
              'bg-white': theme === 'light'
            }"
          >
            <div class="relative overflow-hidden rounded-t-xl">
              <img
                :src="course.courseImage || coursePlaceholderImage"
                :alt="course.courseTopic + ' Image'"
                class="w-full h-40 object-cover transition-transform duration-300 group-hover:scale-105"
                onerror="this.onerror=null; this.src='https://placehold.co/400x200/1f2937/d1d5db?text=No+Course+Image';"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end p-4">
                <h3 class="text-xl font-bold text-white leading-tight">{{ course.courseTopic }}</h3>
              </div>
            </div>

            <div class="p-4">
              <p class="text-sm mb-3 line-clamp-2 h-10"
                 :class="{'text-gray-300': theme === 'dark', 'text-gray-700': theme === 'light'}">
                {{ course.courseDescription || 'No description provided.' }}
              </p>

              <div class="mb-3">
                <div class="flex justify-between text-xs font-semibold mb-1"
                     :class="{'text-gray-400': theme === 'dark', 'text-gray-600': theme === 'light'}">
                  <span>Progress</span>
                  <span>{{ course.progress }}%</span>
                </div>
                <div class="w-full rounded-full h-2.5"
                     :class="{'bg-gray-700': theme === 'dark', 'bg-gray-300': theme === 'light'}">
                  <div class="bg-blue-500 h-2.5 rounded-full transition-all duration-500 ease-out" :style="{ width: course.progress + '%' }"></div>
                </div>
              </div>

              <div class="flex items-center justify-between text-sm mb-4 flex-wrap gap-2">
                <div class="flex items-center">
                  <Info class="w-4 h-4 mr-2 text-blue-400" />
                  <span class="font-medium" :class="{'text-gray-400': theme === 'dark', 'text-gray-600': theme === 'light'}">Status:</span>
                  <span :class="{
                    'ml-2 px-2 py-0.5 rounded-full text-xs font-semibold': true,
                    'bg-green-600 text-white': course.status === 'Completed',
                    'bg-blue-600 text-white': course.status === 'In Progress',
                    'bg-gray-600 text-white': course.status === 'Upcoming',
                  }">
                    {{ course.status }}
                  </span>
                </div>
                <div class="flex items-center text-yellow-400" v-if="course.averageRating">
                  <Star class="w-4 h-4 mr-1" />
                  <span class="text-xs font-medium">{{ course.averageRating }} ({{ course.reviewsCount }} reviews)</span>
                </div>
              </div>

              <div class="text-sm mb-4" :class="{'text-gray-400': theme === 'dark', 'text-gray-600': theme === 'light'}">
                <div class="flex items-center mb-1">
                  <GraduationCap class="w-4 h-4 mr-2 text-purple-400" />
                  <span>Instructor: <span :class="{'text-gray-200': theme === 'dark', 'text-gray-800': theme === 'light'}">{{ course.instructor || 'N/A' }}</span></span>
                </div>
                <div class="flex items-center">
                  <BookOpen class="w-4 h-4 mr-2 text-indigo-400" />
                  <span>Lessons: <span :class="{'text-gray-200': theme === 'dark', 'text-gray-800': theme === 'light'}">{{ course.completedLessons || 0 }} / {{ course.totalLessons || 0 }}</span></span>
                </div>
              </div>

              <button
                @click="continueLearning(course._id)"
                class="w-full inline-flex items-center justify-center px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-bold rounded-lg shadow-md hover:from-blue-700 hover:to-indigo-800 transition-all duration-300 ease-in-out transform hover:scale-[1.01] active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <Eye class="w-5 h-5 mr-2" /> {{ course.nextAction }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <hr :class="{'border-gray-800': theme === 'dark', 'border-gray-300': theme === 'light'}" class="my-8 transition-colors duration-500">

      <div class="p-6 sm:p-8 animate-fade-in-up delay-600 transition-colors duration-500">
        <h2 class="text-2xl font-bold mb-6 flex items-center pb-3 transition-colors duration-500"
            :class="{
              'text-gray-100 border-b border-gray-700': theme === 'dark',
              'text-gray-800 border-b border-gray-300': theme === 'light'
            }">
          <Calendar class="w-7 h-7 mr-3 text-red-400" /> Upcoming Rounds
          <span v-if="upcomingRoundsCourses.length > 0" class="ml-auto text-sm"
                :class="{'text-gray-400': theme === 'dark', 'text-gray-600': theme === 'light'}">
            View All <ChevronRight class="w-4 h-4 inline-block ml-1" />
          </span>
        </h2>
        <div v-if="upcomingRoundsCourses.length === 0" class="flex flex-col items-center justify-center min-h-[200px] rounded-xl shadow-lg p-8 animate-fade-in transition-colors duration-500"
             :class="{
               'bg-gray-800 text-gray-400': theme === 'dark',
               'bg-blue-50 text-gray-600': theme === 'light'
             }">
          <Calendar class="w-12 h-12 mx-auto mb-4" />
          <p class="text-lg font-semibold">No upcoming rounds found.</p>
          <p class="text-md mt-2">Check back later or enroll in new courses!</p>
        </div>
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="course in upcomingRoundsCourses" :key="course._id + '-upcoming'"
            class="p-5 rounded-xl shadow-lg flex items-start space-x-4 transform transition-all duration-300 hover:scale-[1.02] hover:shadow-xl animate-fade-in-up"
            :style="{ 'animation-delay': (200 * upcomingRoundsCourses.indexOf(course)) + 'ms' }"
            :class="{
              'bg-gray-850': theme === 'dark',
              'bg-white': theme === 'light'
            }"
          >
            <div class="flex-shrink-0">
              <Calendar class="w-8 h-8 text-indigo-400 mt-1" />
            </div>
            <div class="flex-grow">
              <h3 class="text-lg font-bold mb-1" :class="{'text-gray-100': theme === 'dark', 'text-gray-800': theme === 'light'}">{{ course.courseTopic }}</h3>
              <p class="text-sm mb-2" :class="{'text-gray-300': theme === 'dark', 'text-gray-700': theme === 'light'}">Round: <span class="font-semibold">{{ course.upcomingRound._id.substring(course.upcomingRound._id.length - 4) }}</span></p>
              <p class="text-xs flex items-center" :class="{'text-gray-400': theme === 'dark', 'text-gray-600': theme === 'light'}">
                <Clock3 class="w-3 h-3 mr-1" /> {{ formatFullDateTime(course.upcomingRound.date) }}
              </p>
              <button @click="joinNextRound(course._id, course.upcomingRound._id)"
                class="mt-3 inline-flex items-center px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-md transition-all duration-300 transform hover:scale-[1.02] active:scale-95">
                <Link class="w-4 h-4 mr-1" /> Join Round
              </button>
            </div>
          </div>
        </div>
      </div>

      <hr :class="{'border-gray-800': theme === 'dark', 'border-gray-300': theme === 'light'}" class="my-8 transition-colors duration-500">

      <div class="p-6 sm:p-8 animate-fade-in-up delay-700 transition-colors duration-500">
        <h2 class="text-2xl font-bold mb-6 flex items-center pb-3 transition-colors duration-500"
            :class="{
              'text-gray-100 border-b border-gray-700': theme === 'dark',
              'text-gray-800 border-b border-gray-300': theme === 'light'
            }">
          <Calendar class="w-7 h-7 mr-3 text-red-400" /> My Attendance History
        </h2>
        <div class="flex flex-col items-center justify-center min-h-[200px] rounded-xl shadow-lg p-8 transform transition-all duration-300 hover:scale-[1.01] animate-fade-in transition-colors duration-500"
             :class="{
               'bg-gray-800 text-gray-400': theme === 'dark',
               'bg-blue-50 text-gray-600': theme === 'light'
             }">
          <Hourglass class="w-12 h-12 mx-auto mb-4 text-gray-500 animate-bounce-slow" />
          <p class="text-lg font-semibold">Detailed attendance logs are coming soon!</p>
          <p class="text-md mt-2">We're working to bring you comprehensive insights into your participation.</p>
          <button class="mt-4 text-blue-400 hover:text-blue-300 transition-colors duration-200 inline-flex items-center">
            View Full History <ChevronRight class="w-4 h-4 ml-1" />
          </button>
        </div>
      </div>

      <hr :class="{'border-gray-800': theme === 'dark', 'border-gray-300': theme === 'light'}" class="my-8 transition-colors duration-500">

      <div class="p-6 sm:p-8 animate-fade-in-up delay-800 transition-colors duration-500">
        <h2 class="text-2xl font-bold mb-6 flex items-center pb-3 transition-colors duration-500"
            :class="{
              'text-gray-100 border-b border-gray-700': theme === 'dark',
              'text-gray-800 border-b border-gray-300': theme === 'light'
            }">
          <Bell class="w-7 h-7 mr-3 text-yellow-400 animate-shake" /> Notifications & Alerts
        </h2>
        <div class="flex flex-col items-center justify-center min-h-[200px] rounded-xl shadow-lg p-8 transform transition-all duration-300 hover:scale-[1.01] animate-fade-in transition-colors duration-500"
             :class="{
               'bg-gray-800 text-gray-400': theme === 'dark',
               'bg-blue-50 text-gray-600': theme === 'light'
             }">
          <AlertCircle class="w-12 h-12 mx-auto mb-4 text-orange-400" />
          <p class="text-lg font-semibold">Stay updated with reminders, new content, and announcements.</p>
          <p class="text-md mt-2">Notifications will appear here as they come in.</p>
          <button class="mt-4 text-blue-400 hover:text-blue-300 transition-colors duration-200 inline-flex items-center">
            View All Notifications <ChevronRight class="w-4 h-4 ml-1" />
          </button>
        </div>
      </div>

      <hr :class="{'border-gray-800': theme === 'dark', 'border-gray-300': theme === 'light'}" class="my-8 transition-colors duration-500">

      <div class="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 rounded-b-3xl"
           :class="{
             'border-t border-gray-800': theme === 'dark',
             'border-t border-gray-300': theme === 'light'
           }">
        <div class="p-6 rounded-xl shadow-lg text-center transform transition-all duration-300 hover:scale-[1.02] animate-fade-in-up delay-900 transition-colors duration-500"
             :class="{
               'bg-gray-800 text-gray-400 hover:bg-gray-750': theme === 'dark',
               'bg-blue-50 text-gray-600 hover:bg-blue-100': theme === 'light'
             }">
          <Settings class="w-12 h-12 mx-auto mb-4 text-cyan-400 animate-spin-slow" />
          <h3 class="text-xl font-semibold mb-2 transition-colors duration-500"
              :class="{'text-gray-100': theme === 'dark', 'text-gray-800': theme === 'light'}">Account Settings</h3>
          <p class="text-md">Manage your profile, password, and preferences securely.</p>
          <router-link to="/setting" class="mt-4 text-blue-400 hover:text-blue-300 transition-colors duration-200 inline-flex items-center">
            Go to Settings <ChevronRight class="w-4 h-4 ml-1" />
          </router-link>
        </div>
        <div class="p-6 rounded-xl shadow-lg text-center transform transition-all duration-300 hover:scale-[1.02] animate-fade-in-up delay-1000 transition-colors duration-500"
             :class="{
               'bg-gray-800 text-gray-400 hover:bg-gray-750': theme === 'dark',
               'bg-blue-50 text-gray-600 hover:bg-blue-100': theme === 'light'
             }">
          <HelpCircle class="w-12 h-12 mx-auto mb-4 text-orange-400 animate-pulse-slow" />
          <h3 class="text-xl font-semibold mb-2 transition-colors duration-500"
              :class="{'text-gray-100': theme === 'dark', 'text-gray-800': theme === 'light'}">Help & Support</h3>
          <p class="text-md">Find answers to your questions or contact our dedicated support team.</p>
          <router-link to="/contact" class="mt-4 text-blue-400 hover:text-blue-300 transition-colors duration-200 inline-flex items-center">
            Get Support <ChevronRight class="w-4 h-4 ml-1" />
          </router-link>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
/* Base styles */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Apply animations with delays for staggered effect */
.animate-fade-in-up {
  animation-fill-mode: both;
}
.animate-fade-in-up.delay-100 { animation-delay: 0.1s; }
.animate-fade-in-up.delay-200 { animation-delay: 0.2s; }
.animate-fade-in-up.delay-300 { animation-delay: 0.3s; }
.animate-fade-in-up.delay-400 { animation-delay: 0.4s; }
.animate-fade-in-up.delay-500 { animation-delay: 0.5s; }
.animate-fade-in-up.delay-600 { animation-delay: 0.6s; }
.animate-fade-in-up.delay-700 { animation-delay: 0.7s; }
.animate-fade-in-up.delay-800 { animation-delay: 0.8s; }
.animate-fade-in-up.delay-900 { animation-delay: 0.9s; }
.animate-fade-in-up.delay-1000 { animation-delay: 1.0s; }

.animate-fade-in {
  animation-fill-mode: both;
}
.animate-fade-in.delay-100 { animation-delay: 0.1s; }
.animate-fade-in.delay-200 { animation-delay: 0.2s; }
.animate-fade-in.delay-300 { animation-delay: 0.3s; }
</style>
