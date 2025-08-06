<script setup>
import { ref, watch, onMounted , computed} from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import Swal from 'sweetalert2' // For user feedback
import { ArrowLeftCircle, Loader2, BookOpen, Info, Users, CheckCircle2, XCircle, Clock } from 'lucide-vue-next' // Added relevant icons
import PartnerNavbarLayouts from '../layouts/PartnerNavbarLayouts.vue'
import AdminNavbarLayouts from '../layouts/AdminNavbarLayouts.vue'

const route = useRoute()
const router = useRouter()
const userRole = ref(null)
const theme = ref(localStorage.getItem('theme') || 'light')

// Reactive variables
const course = ref(null)
const participants = ref(0);
const attendances = ref(0);
const loading = ref(true)
const error = ref(null)
const roundDetailsMap = ref({});

const API_BASE_URL = import.meta.env.VITE_API_URL


// Reactive state for the current language, read directly from localStorage.
const lang = ref(localStorage.getItem('lang') || 'en'); // 'en' for English, 'th' for Thai

// Computed property to check if current language is Thai
const isThai = computed(() => lang.value === 'th');

/**
 * Fetches course and associated round details from the API.
 */
const fetchCourseDetails = async () => {
  const courseId = route.params.id
  loading.value = true
  error.value = null
  roundDetailsMap.value = {};

  if (!courseId) {
    error.value = 'Course ID is missing from the URL.'
    loading.value = false
    Swal.fire('Error', error.value, 'error')
    return
  }

  try {
    // Fetch main course details
    const courseResponse = await axios.get(`${API_BASE_URL}/admin/courses/${courseId}`)
    if (courseResponse.data && courseResponse.data.success) {
      course.value = courseResponse.data.course
    } else {
      throw new Error(courseResponse.data.message || 'Failed to load course details.')
    }

    const roundIds = course.value?.rounds || [];
    const set = new Set();
    let currentAttendances = 0;

    // Fetch details for each round concurrently
    await Promise.all(roundIds.map(async (roundId) => {
      try {
        const roundResponse = await axios.get(`${API_BASE_URL}/admin/rounds/${roundId}`)
        if (roundResponse.data && roundResponse.data.success) {
          const fetchedRound = roundResponse.data.round;
          roundDetailsMap.value[roundId] = fetchedRound;
          fetchedRound.scanned?.forEach(scan => {
            set.add(scan.user);
            currentAttendances++;
          });
        } else {
          console.warn(`Failed to load details for round ${roundId}.`);
        }
      } catch (err) {
        console.error(`Error fetching round details for ${roundId}:`, err);
      }
    }));

    participants.value = set.size;
    attendances.value = currentAttendances;

    // Update course stats
    await axios.put(`${API_BASE_URL}/admin/updatecourses/${courseId}`, {
      participate: participants.value,
      totalAttend: attendances.value,
    });

  } catch (err) {
    console.error('❌ Error in fetchCourseDetails:', err)
    error.value = err.response?.data?.message || err.message || 'An unexpected error occurred.'
    Swal.fire('Error', error.value, 'error')
  } finally {
    loading.value = false
  }
}

/**
 * Checks if a round is currently active.
 * @param {object} round - The round object with round start time and endTime.
 * @returns {boolean} True if the round is active.
 */
const isRoundActive = (round) => {
  if (!round?.roundStartTime || !round?.roundEndTime) return false;
  const now = new Date();
  const start = new Date(round.roundStartTime) ; 
  const end = new Date(round.roundEndTime); 
  return now >= start && now <= end ; 
};

/**
 * Navigates to a round if it's active; otherwise, shows a warning.
 * @param {string} courseId - The ID of the course.
 * @param {string} roundId - The ID of the round being clicked.
 */
const handleRoundClick = (courseId, roundId) => {
  const round = roundDetailsMap.value[roundId];
  console.log(round._id)
  if (isRoundActive(round)) {
    router.push(`/courses/${courseId}/rounds/${roundId}`);
  } else {
    Swal.fire({
      icon: 'warning',
      title: 'Round Not Active',
      text: 'This course round can only be accessed during its scheduled time.',
      confirmButtonColor: '#F97316', // Using an orange shade to match theme elements
    });
  }
};

/**
 * Formats a date string for display.
 * @param {string} dateString - The date string to format.
 */
const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true
  }).format(new Date(dateString));
};

onMounted(() => {
  fetchCourseDetails();

  // Theme setup
  const storedTheme = localStorage.getItem('theme') || 'light';
  theme.value = storedTheme;
  document.documentElement.classList.toggle('dark', storedTheme === 'dark');

  // User role setup
  try {
    const storedUser = localStorage.getItem('user');
    userRole.value = storedUser ? JSON.parse(storedUser)?.role : null;
  } catch (e) {
    console.error('Error parsing user data from localStorage:', e);
    userRole.value = null;
  }
});

// Watch for theme changes
watch(theme, (newTheme) => {
  localStorage.setItem('theme', newTheme);
  document.documentElement.classList.toggle('dark', newTheme === 'dark');
});

// Watch for changes in the 'lang' ref and update documentElement lang attribute accordingly
watch(lang, (newLang) => {
  document.documentElement.lang = newLang;
}, { immediate: true });


const goBackToCourses = () => {
  router.push('/courses');
}

const coursePlaceholderImage = "https://placehold.co/600x300/1f2937/d1d5db?text=No+Course+Image";
</script>

<template>
    <AdminNavbarLayouts v-if="userRole === 'admin'">
        <div class="min-h-screen bg-gray-100 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
            <div class="max-w-5xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden dark:bg-gray-900">
                <div class="bg-gradient-to-r from-orange-500 to-indigo-600 p-6 sm:p-8 text-white text-center rounded-t-3xl relative">
                    <button @click="goBackToCourses" class="absolute top-4 left-4 inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg text-white bg-white/10 hover:bg-white/20 transition-all duration-300">
                        <ArrowLeftCircle class="w-5 h-5 mr-2" />
                        {{ isThai ? 'ย้อนกลับ' : 'Back' }}
                    </button>
                    <h1 class="text-3xl sm:text-4xl font-extrabold">{{ isThai ? 'รายละเอียดคอร์ส' : 'Course Details' }}</h1>
                    <p class="text-orange-200 text-lg">{{ isThai ? 'ภาพรวมที่ครอบคลุมของคอร์สของคุณ' : 'Comprehensive overview of your course.' }}</p>
                </div>

                <div v-if="loading" class="flex flex-col items-center justify-center min-h-[400px]">
                    <Loader2 class="animate-spin h-16 w-16 border-t-2 border-b-2 border-orange-500 mb-4"></Loader2>
                    <p class="text-lg font-semibold text-gray-600 dark:text-gray-400">{{ isThai ? 'กำลังโหลดรายละเอียดคอร์ส...': 'Loading course details...' }}</p>
                </div>

                <div v-else-if="error" class="flex flex-col items-center justify-center min-h-[400px] text-red-600 p-8">
                    <p class="text-xl font-semibold mb-4 text-center">{{ isThai ? 'โอ๊ะโอ! เกิดข้อผิดพลาดบางอย่าง' : 'Oops! Something went wrong.' }}</p>
                    <p class="text-lg">{{ error }}</p>
                    <button @click="fetchCourseDetails" class="mt-4 inline-flex items-center px-6 py-3 bg-red-700 hover:bg-red-800 text-white font-bold rounded-md">
                        <Loader2 class="w-5 h-5 mr-2" :class="{ 'animate-spin': loading }" /> {{ isThai ? 'ลองอีกครั้ง' : 'Retry' }}
                    </button>
                </div>

                <div v-else-if="course">
                    <div class="p-6 sm:p-8">
                        <div class="flex flex-col md:flex-row gap-8 items-start">
                            <img :src="course.courseImage || coursePlaceholderImage" :alt="isThai ? 'รูปภาพคอร์ส' : 'Course Image'" class="rounded-xl shadow-lg w-full md:w-1/3 object-cover" />
                            <div class="flex-grow">
                                <h2 class="text-3xl font-extrabold mb-3 dark:text-gray-100">{{ course.courseTopic }}</h2>
                                <p class="mb-4 text-gray-700 dark:text-gray-300">{{ course.courseDescription || (isThai ? 'ไม่มีคำอธิบาย' : 'No description provided.') }}</p>
                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-sm">
                                    <div class="flex items-center">
                                        <Info class="w-4 h-4 mr-2 text-orange-500" />
                                        <span class="font-medium text-gray-600 dark:text-gray-400">{{ isThai ? 'สถานะ:' : 'Status:' }}</span>
                                        <span class="ml-2 px-2.5 py-0.5 rounded-full text-xs font-semibold" :class="course.status === 'public' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'">
                                            {{ isThai ? (course.status === 'public' ? 'สาธารณะ' : 'ส่วนตัว') : course.status }}
                                        </span>
                                    </div>
                                    <div class="flex items-center">
                                        <Clock class="w-4 h-4 mr-2 text-purple-600" />
                                        <span class="font-medium text-gray-600 dark:text-gray-400">{{ isThai ? 'สร้างเมื่อ:' : 'Created:' }}</span>
                                        <span class="ml-2 dark:text-gray-200">{{ formatDate(course.createdAt) }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-3 gap-6 bg-gray-100 dark:bg-gray-900">
                        <div class="bg-gray-200 p-4 rounded-xl shadow-md text-center dark:bg-gray-800">
                            <Users class="w-8 h-8 text-orange-500 mx-auto mb-2" />
                            <p class="text-sm text-gray-600 dark:text-gray-400">{{ isThai ? 'ผู้เข้าร่วม' : 'Participants' }}</p>
                            <p class="text-2xl font-bold dark:text-gray-200">{{ participants || 0 }}</p>
                        </div>
                        <div class="bg-gray-200 p-4 rounded-xl shadow-md text-center dark:bg-gray-800">
                            <CheckCircle2 class="w-8 h-8 text-green-600 mx-auto mb-2" />
                            <p class="text-sm text-gray-600 dark:text-gray-400">{{ isThai ? 'เข้าร่วมแล้ว' : 'Attended' }}</p>
                            <p class="text-2xl font-bold dark:text-gray-200">{{ attendances || 0 }}</p>
                        </div>
                        <div class="bg-gray-200 p-4 rounded-xl shadow-md text-center dark:bg-gray-800">
                            <XCircle class="w-8 h-8 text-red-600 mx-auto mb-2" />
                            <p class="text-sm text-gray-600 dark:text-gray-400">{{ isThai ? 'ขาดเรียน' : 'Absent' }}</p>
                            <p class="text-2xl font-bold dark:text-gray-200">{{ course.totalAbsent || 0 }}</p>
                        </div>
                    </div>
                    
                    <div class="p-6 sm:p-8 bg-gray-100 dark:bg-gray-900">
                        <h3 class="text-2xl font-bold text-gray-900 mb-4 flex items-center dark:text-gray-100">
                            <BookOpen class="w-7 h-7 mr-3 text-indigo-600" /> {{ isThai ? 'รอบคอร์ส' : 'Course Rounds' }}
                            <span class="ml-3 px-3 py-1 bg-indigo-600 text-white text-base rounded-full shadow-sm">
                                {{ course.rounds?.length || 0 }}
                            </span>
                        </h3>
                        <div v-if="course.rounds && course.rounds.length > 0">
                            <ul class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <li v-for="roundIdItem in course.rounds" :key="roundIdItem"
                                    @click="handleRoundClick(course._id, roundIdItem)"
                                    class="p-4 rounded-lg shadow-md transition-all duration-300"
                                    :class="{
                                        'bg-green-100 hover:bg-green-200 dark:bg-green-900 dark:hover:bg-green-800 cursor-pointer': isRoundActive(roundDetailsMap[roundIdItem]),
                                        'bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700 cursor-not-allowed': !isRoundActive(roundDetailsMap[roundIdItem]),
                                    }">
                                    <div class="block text-lg font-medium break-all"
                                        :class="{
                                            'text-green-800 dark:text-green-300': isRoundActive(roundDetailsMap[roundIdItem]),
                                            'text-indigo-600 dark:text-indigo-400': !isRoundActive(roundDetailsMap[roundIdItem]),
                                        }">
                                        {{ isThai ? 'รหัสรอบ:' : 'Round ID:' }} <span class="font-semibold text-gray-800 dark:text-gray-200">{{ roundIdItem }}</span>
                                    </div>
                                    <p class="text-sm mt-2" :class="{
                                            'text-green-700 dark:text-green-400': isRoundActive(roundDetailsMap[roundIdItem]),
                                            'text-gray-600 dark:text-gray-400': !isRoundActive(roundDetailsMap[roundIdItem]),
                                        }">
                                        <span v-if="roundDetailsMap[roundIdItem]">
                                            {{ isThai ? 'เริ่มต้น:' : 'Start:' }} {{ formatDate(roundDetailsMap[roundIdItem].roundStartTime) }} <br>
                                            {{ isThai ? 'สิ้นสุด:' : 'End:' }} &nbsp; {{ formatDate(roundDetailsMap[roundIdItem].roundEndTime) }} <br>
                                            {{ isThai ? 'สถานะ:' : 'Status:' }} <span class="font-bold" :class="{
                                                'text-green-700 dark:text-green-300': isRoundActive(roundDetailsMap[roundIdItem]),
                                                'text-red-700 dark:text-red-400': !isRoundActive(roundDetailsMap[roundIdItem]),
                                            }">
                                                {{ isThai ? (isRoundActive(roundDetailsMap[roundIdItem]) ? 'ใช้งานอยู่' : 'ไม่ใช้งาน') : (isRoundActive(roundDetailsMap[roundIdItem]) ? 'Active' : 'Inactive') }}
                                            </span>
                                        </span>
                                        <span v-else class="text-yellow-600 dark:text-yellow-400">
                                            {{ isThai ? 'กำลังโหลดรายละเอียด...' : 'Loading details...' }}
                                        </span>
                                    </p>
                                </li>
                            </ul>
                        </div>
                        <p v-else class="text-gray-500 italic p-4 bg-gray-200 rounded-xl dark:bg-gray-800">
                            {{ isThai ? 'ยังไม่มีการสร้างรอบสำหรับคอร์สนี้' : 'No rounds have been created for this course yet.' }}
                        </p>
                    </div>
                </div>

                <div v-else class="flex items-center justify-center min-h-[400px]">
                    <p class="text-xl font-semibold text-gray-400">{{ isThai ? 'ไม่พบข้อมูลคอร์ส' : 'No course data found.' }}</p>
                </div>

                <div class="p-6 bg-gray-100 rounded-b-3xl dark:bg-gray-900">
                    <button @click="goBackToCourses" class="inline-flex items-center px-8 py-3 text-base font-medium rounded-lg shadow-md text-white bg-gray-700 hover:bg-gray-600">
                        {{ isThai ? 'ย้อนกลับ' : 'Go Back' }}
                    </button>
                </div>
            </div>
        </div>
    </AdminNavbarLayouts>
    
    <PartnerNavbarLayouts v-else-if="userRole === 'partner'">
        <div class="min-h-screen bg-gray-100 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
            <div class="max-w-5xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden dark:bg-gray-900">
                <div class="bg-gradient-to-r from-orange-500 to-indigo-600 p-6 sm:p-8 text-white text-center rounded-t-3xl relative">
                    <button @click="goBackToCourses" class="absolute top-4 left-4 inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg text-white bg-white/10 hover:bg-white/20 transition-all duration-300">
                        <ArrowLeftCircle class="w-5 h-5 mr-2" />
                        {{ isThai ? 'ย้อนกลับ' : 'Back' }}
                    </button>
                    <h1 class="text-3xl sm:text-4xl font-extrabold">{{ isThai ? 'รายละเอียดคอร์ส' : 'Course Details' }}</h1>
                    <p class="text-orange-200 text-lg">{{ isThai ? 'ภาพรวมที่ครอบคลุมของคอร์สของคุณ' : 'Comprehensive overview of your course.' }}</p>
                </div>

                <div v-if="loading" class="flex flex-col items-center justify-center min-h-[400px]">
                    <Loader2 class="animate-spin h-16 w-16 border-t-2 border-b-2 border-orange-500 mb-4"></Loader2>
                    <p class="text-lg font-semibold text-gray-600 dark:text-gray-400">{{ isThai ? 'กำลังโหลดรายละเอียดคอร์ส...' : 'Loading course details...' }}</p>
                </div>

                <div v-else-if="error" class="flex flex-col items-center justify-center min-h-[400px] text-red-600 p-8">
                    <p class="text-xl font-semibold mb-4 text-center">{{ isThai ? 'โอ๊ะโอ! เกิดข้อผิดพลาดบางอย่าง' : 'Oops! Something went wrong.' }}</p>
                    <p class="text-lg">{{ error }}</p>
                    <button @click="fetchCourseDetails" class="mt-4 inline-flex items-center px-6 py-3 bg-red-700 hover:bg-red-800 text-white font-bold rounded-md">
                        <Loader2 class="w-5 h-5 mr-2" :class="{ 'animate-spin': loading }" /> {{ isThai ? 'ลองอีกครั้ง' : 'Retry' }}
                    </button>
                </div>

                <div v-else-if="course">
                    <div class="p-6 sm:p-8">
                        <div class="flex flex-col md:flex-row gap-8 items-start">
                            <img :src="course.courseImage || coursePlaceholderImage" :alt="isThai ? 'รูปภาพคอร์ส' : 'Course Image'" class="rounded-xl shadow-lg w-full md:w-1/3 object-cover" />
                            <div class="flex-grow">
                                <h2 class="text-3xl font-extrabold mb-3 dark:text-gray-100">{{ course.courseTopic }}</h2>
                                <p class="mb-4 text-gray-700 dark:text-gray-300">{{ course.courseDescription || (isThai ? 'ไม่มีคำอธิบาย' : 'No description provided.') }}</p>
                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6 text-sm">
                                    <div class="flex items-center">
                                        <Info class="w-4 h-4 mr-2 text-orange-500" />
                                        <span class="font-medium text-gray-600 dark:text-gray-400">{{ isThai ? 'สถานะ:' : 'Status:' }}</span>
                                        <span class="ml-2 px-2.5 py-0.5 rounded-full text-xs font-semibold" :class="course.status === 'public' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'">
                                            {{ isThai ? (course.status === 'public' ? 'สาธารณะ' : 'ส่วนตัว') : course.status }}
                                        </span>
                                    </div>
                                    <div class="flex items-center">
                                        <Clock class="w-4 h-4 mr-2 text-purple-600" />
                                        <span class="font-medium text-gray-600 dark:text-gray-400">{{ isThai ? 'สร้างเมื่อ:' : 'Created:' }}</span>
                                        <span class="ml-2 dark:text-gray-200">{{ formatDate(course.createdAt) }}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-3 gap-6 bg-gray-100 dark:bg-gray-900">
                        <div class="bg-gray-200 p-4 rounded-xl shadow-md text-center dark:bg-gray-800">
                            <Users class="w-8 h-8 text-orange-500 mx-auto mb-2" />
                            <p class="text-sm text-gray-600 dark:text-gray-400">{{ isThai ? 'ผู้เข้าร่วม' : 'Participants' }}</p>
                            <p class="text-2xl font-bold dark:text-gray-200">{{ course.participate || 0 }}</p>
                        </div>
                        <div class="bg-gray-200 p-4 rounded-xl shadow-md text-center dark:bg-gray-800">
                            <CheckCircle2 class="w-8 h-8 text-green-600 mx-auto mb-2" />
                            <p class="text-sm text-gray-600 dark:text-gray-400">{{ isThai ? 'เข้าร่วมแล้ว' : 'Attended' }}</p>
                            <p class="text-2xl font-bold dark:text-gray-200">{{ course.totalAttend || 0 }}</p>
                        </div>
                        <div class="bg-gray-200 p-4 rounded-xl shadow-md text-center dark:bg-gray-800">
                            <XCircle class="w-8 h-8 text-red-600 mx-auto mb-2" />
                            <p class="text-sm text-gray-600 dark:text-gray-400">{{ isThai ? 'ขาดเรียน' : 'Absent' }}</p>
                            <p class="text-2xl font-bold dark:text-gray-200">{{ course.totalAbsent || 0 }}</p>
                        </div>
                    </div>
                    
                    <div class="p-6 sm:p-8 bg-gray-100 dark:bg-gray-900">
                        <h3 class="text-2xl font-bold text-gray-900 mb-4 flex items-center dark:text-gray-100">
                            <BookOpen class="w-7 h-7 mr-3 text-indigo-600" /> {{ isThai ? 'รอบคอร์ส' : 'Course Rounds' }}
                            <span class="ml-3 px-3 py-1 bg-indigo-600 text-white text-base rounded-full shadow-sm">
                                {{ course.rounds?.length || 0 }}
                            </span>
                        </h3>
                        <div v-if="course.rounds && course.rounds.length > 0">
                            <ul class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <li v-for="roundIdItem in course.rounds" :key="roundIdItem"
                                    @click="handleRoundClick(course._id, roundIdItem)"
                                    class="p-4 rounded-lg shadow-md transition-all duration-300"
                                    :class="{
                                        'bg-green-100 hover:bg-green-200 dark:bg-green-900 dark:hover:bg-green-800 cursor-pointer': isRoundActive(roundDetailsMap[roundIdItem]),
                                        'bg-gray-200 hover:bg-gray-300 dark:bg-gray-800 dark:hover:bg-gray-700 cursor-not-allowed': !isRoundActive(roundDetailsMap[roundIdItem]),
                                    }">
                                    <div class="block text-lg font-medium break-all"
                                        :class="{
                                            'text-green-800 dark:text-green-300': isRoundActive(roundDetailsMap[roundIdItem]),
                                            'text-indigo-600 dark:text-indigo-400': !isRoundActive(roundDetailsMap[roundIdItem]),
                                        }">
                                        {{ isThai ? 'รหัสรอบ:' : 'Round ID:' }} <span class="font-semibold text-gray-800 dark:text-gray-200">{{ roundIdItem }}</span>
                                    </div>
                                    <p class="text-sm mt-2" :class="{
                                            'text-green-700 dark:text-green-400': isRoundActive(roundDetailsMap[roundIdItem]),
                                            'text-gray-600 dark:text-gray-400': !isRoundActive(roundDetailsMap[roundIdItem]),
                                        }">
                                        <span v-if="roundDetailsMap[roundIdItem]">
                                            {{ isThai ? 'เริ่มต้น:' : 'Start:' }} {{ formatDate(roundDetailsMap[roundIdItem].roundStartTime) }} <br>
                                            {{ isThai ? 'สิ้นสุด:' : 'End:' }} &nbsp; {{ formatDate(roundDetailsMap[roundIdItem].roundEndTime) }} <br>
                                            {{ isThai ? 'สถานะ:' : 'Status:' }} <span class="font-bold" :class="{
                                                'text-green-700 dark:text-green-300': isRoundActive(roundDetailsMap[roundIdItem]),
                                                'text-red-700 dark:text-red-400': !isRoundActive(roundDetailsMap[roundIdItem]),
                                            }">
                                                {{ isThai ? (isRoundActive(roundDetailsMap[roundIdItem]) ? 'ใช้งานอยู่' : 'ไม่ใช้งาน') : (isRoundActive(roundDetailsMap[roundIdItem]) ? 'Active' : 'Inactive') }}
                                            </span>
                                        </span>
                                        <span v-else class="text-yellow-600 dark:text-yellow-400">
                                            {{ isThai ? 'กำลังโหลดรายละเอียด...' : 'Loading details...' }}
                                        </span>
                                    </p>
                                </li>
                            </ul>
                        </div>
                        <p v-else class="text-gray-500 italic p-4 bg-gray-200 rounded-xl dark:bg-gray-800">
                            {{ isThai ? 'ยังไม่มีการสร้างรอบสำหรับคอร์สนี้' : 'No rounds have been created for this course yet.' }}
                        </p>
                    </div>
                </div>

                <div v-else class="flex items-center justify-center min-h-[400px]">
                    <p class="text-xl font-semibold text-gray-400">{{ isThai ? 'ไม่พบข้อมูลคอร์ส' : 'No course data found.' }}</p>
                </div>

                <div class="p-6 bg-gray-100 rounded-b-3xl dark:bg-gray-900">
                    <button @click="goBackToCourses" class="inline-flex items-center px-8 py-3 text-base font-medium rounded-lg shadow-md text-white bg-gray-700 hover:bg-gray-600">
                        {{ isThai ? 'ย้อนกลับ' : 'Go Back' }}
                    </button>
                </div>
            </div>
        </div>
    </PartnerNavbarLayouts>
</template>

<style scoped>
/* All styling is handled by TailwindCSS utility classes in the template. */
</style>
```