<template>
  <AdminNavbarLayouts v-if="userRole === 'admin' || userRole === 'partner'">
    <div class="min-h-screen p-4 sm:p-8 bg-gray-50 text-gray-900">
      <div class="max-w-7xl mx-auto rounded-3xl shadow-2xl overflow-hidden bg-white">

        <div
          class="relative p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-center rounded-t-3xl shadow-lg bg-gradient-to-r from-emerald-500 to-blue-600 text-white">
          <div class="text-center sm:text-left mb-4 sm:mb-0">
            <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 animate-fade-in">
              {{ isThai ? 'ภาพรวมการเข้าเรียนของหลักสูตร' : 'Course Attendance Overview' }}
            </h1>
            <p class="text-lg animate-fade-in delay-100 text-emerald-100">
              {{ isThai ? 'ข้อมูลการเข้าเรียนสรุปสำหรับทุกหลักสูตร' : 'Summarized attendance data for all courses.' }}
            </p>
          </div>

          <router-link to="/createcourse"
            class="mt-4 sm:mt-0 px-6 py-3 bg-white/30 hover:bg-white/40 text-white font-semibold rounded-full shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95 flex items-center justify-center animate-slide-in-right">
            <PlusCircle class="w-5 h-5 mr-2" /> {{ isThai ? 'เพิ่มหลักสูตรใหม่' : 'Add New Course' }}
          </router-link>
        </div>

        <div class="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-center bg-white">
          <div class="md:col-span-1 relative animate-slide-in-left">
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input type="text" v-model="searchTerm" :placeholder="isThai ? 'ค้นหาตามหัวข้อหรือคำอธิบายหลักสูตร...' : 'Search by course topic or description...'"
              class="w-full pl-10 pr-4 py-2.5 rounded-lg shadow-md focus:outline-none focus:ring-2 bg-gray-100 text-gray-900 placeholder-gray-500 focus:ring-emerald-500 focus:bg-gray-200 transition duration-200" />
          </div>

          <div class="relative animate-slide-in-right">
            <ListFilter class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 transform rotate-90" />
            <select v-model="sortBy"
              class="w-full pl-10 pr-4 py-2.5 rounded-lg shadow-md focus:outline-none focus:ring-2 appearance-none bg-gray-100 text-gray-900 focus:ring-emerald-500 focus:bg-gray-200 transition duration-200">
              <option value="createdAt">{{ isThai ? 'เรียงตามวันที่สร้าง' : 'Sort by Creation Date' }}</option>
              <option value="courseTopic">{{ isThai ? 'เรียงตามหัวข้อ' : 'Sort by Topic' }}</option>
              <option value="participate">{{ isThai ? 'เรียงตามผู้เข้าร่วม' : 'Sort by Participants' }}</option>
              <option value="totalAttend">{{ isThai ? 'เรียงตามจำนวนผู้เข้าเรียนทั้งหมด' : 'Sort by Total Attended' }}</option>
              <option value="totalAbsent">{{ isThai ? 'เรียงตามจำนวนผู้ขาดเรียนทั้งหมด' : 'Sort by Total Absent' }}</option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
              <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"
                aria-hidden="true">
                <path fill-rule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clip-rule="evenodd" />
              </svg>
            </div>
          </div>
          <div class="relative animate-slide-in-right">
            <ListFilter class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 transform rotate-180" />
            <select v-model="sortOrder"
              class="w-full pl-10 pr-4 py-2.5 rounded-lg shadow-md focus:outline-none focus:ring-2 appearance-none bg-gray-100 text-gray-900 focus:ring-emerald-500 focus:bg-gray-200 transition duration-200">
              <option value="desc">{{ isThai ? 'จากมากไปน้อย' : 'Descending' }}</option>
              <option value="asc">{{ isThai ? 'จากน้อยไปมาก' : 'Ascending' }}</option>
            </select>
            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
              <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"
                aria-hidden="true">
                <path fill-rule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clip-rule="evenodd" />
              </svg>
            </div>
          </div>
          <div class="md:col-span-full lg:col-span-1 flex gap-4 animate-fade-in-up">
            <button @click="resetFilters"
              class="flex-1 inline-flex items-center justify-center px-6 py-3 font-bold rounded-lg shadow-md transition-all duration-300 ease-in-out transform hover:scale-[1.01] active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 bg-gray-300 text-gray-800 hover:bg-gray-400 focus:ring-gray-500">
              <RefreshCw class="w-5 h-5 mr-2" /> {{ isThai ? 'รีเซ็ตตัวกรอง' : 'Reset Filters' }}
            </button>
          </div>
        </div>

        <hr class="my-6 border-gray-300">

        <div v-if="isLoading" class="flex flex-col items-center justify-center min-h-[400px] p-8 bg-white text-gray-500">
          <Loader2 class="animate-spin rounded-full h-16 w-16 mb-4 border-t-2 border-b-2 border-emerald-500">
          </Loader2>
          <p class="text-lg font-semibold">{{ isThai ? 'กำลังโหลดข้อมูลหลักสูตร โปรดรอสักครู่...' : 'Loading course data, please wait...' }}</p>
        </div>

        <div v-else-if="error"
          class="flex flex-col items-center justify-center min-h-[400px] p-8 bg-white text-red-600">
          <p class="text-xl font-semibold mb-4 text-center">{{ isThai ? 'โอ้! เกิดข้อผิดพลาดบางอย่าง' : 'Oops! Something went wrong.' }}</p>
          <p class="text-lg text-center mb-6">{{ error }}</p>
          <button @click="fetchCoursesOverviewData"
            class="inline-flex items-center px-6 py-3 font-bold rounded-md shadow-lg transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 bg-red-500 hover:bg-red-600 text-white">
            <RefreshCw class="w-5 h-5 mr-2" /> {{ isThai ? 'ลองโหลดใหม่' : 'Retry Fetch' }}
          </button>
        </div>

        <div v-else-if="paginatedCoursesOverview.length === 0 && !isLoading && !error"
          class="flex flex-col items-center justify-center min-h-[400px] p-8 bg-white text-gray-600">
          <Info class="w-16 h-16 mb-6 text-gray-400" />
          <p class="text-2xl font-semibold mb-4">{{ isThai ? 'ไม่พบหลักสูตรที่ตรงกับเงื่อนไขของคุณ' : 'No courses found matching your criteria.' }}</p>
          <p class="text-lg text-center max-w-md">{{ isThai ? 'ลองปรับตัวกรองหรือตรวจสอบว่ามีหลักสูตรอยู่หรือไม่' : 'Try adjusting your filters or ensure courses exist.' }}</p>
        </div>

        <div v-else class="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="course in paginatedCoursesOverview" :key="course._id"
            class="rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-[1.02] hover:shadow-xl group animate-fade-in bg-white ring-1 ring-gray-200">
            <div class="relative overflow-hidden rounded-t-xl">
              <img :src="course.courseImage || coursePlaceholderImage" alt="Course Image"
                class="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                onerror="this.onerror=null; this.src='https://placehold.co/400x200/1f2937/d1d5db?text=No+Course+Image';" />
              <div class="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-4">
                <h3 class="text-xl font-bold text-white leading-tight">{{ course.courseTopic }}</h3>
              </div>
            </div>

            <div class="p-4">
              <p class="text-sm mb-4 line-clamp-3 h-16 text-gray-700">
                {{ course.courseDescription || (isThai ? 'ไม่มีคำอธิบาย' : 'No description provided.') }}
              </p>

              <div class="grid grid-cols-2 gap-y-2 gap-x-4 mb-4 text-sm">
                <div class="flex items-center text-gray-600">
                  <Users class="w-4 h-4 mr-2 text-indigo-400" />
                  <span>{{ isThai ? 'ผู้เข้าร่วม' : 'Participants' }}: <span class="font-semibold text-gray-800">{{
                    course.participate || 0 }}</span></span>
                </div>

                <div class="flex items-center text-gray-600">
                  <CheckCircle2 class="w-4 h-4 mr-2 text-green-500" />
                  <span>{{ isThai ? 'ผู้เข้าเรียน' : 'Attended' }}: <span class="font-semibold text-gray-800">{{ course.totalAttend || 0 }}</span></span>
                </div>

                <div class="flex items-center text-gray-600">
                  <XCircle class="w-4 h-4 mr-2 text-red-500" />
                  <span>{{ isThai ? 'ผู้ขาดเรียน' : 'Absent' }}: <span class="font-semibold text-gray-800">{{ course.totalAbsent || 0 }}</span></span>
                </div>

                <div class="flex items-center text-gray-600">
                  <Clock class="w-4 h-4 mr-2 text-blue-500" />
                  <span>{{ isThai ? 'สร้างเมื่อ' : 'Created' }}: <span class="font-semibold text-gray-800">{{ formatDate(course.createdAt) }}</span></span>
                </div>

                <div class="flex items-center text-gray-600">
                  <component :is="getCourseStatusIcon(course.status)" class="w-4 h-4 mr-2"
                    :class="{ 'text-green-500': course.status === 'public', 'text-red-500': course.status === 'private' }" />
                  <span>{{ isThai ? 'สถานะ' : 'Status' }}: <span class="font-semibold text-gray-800">{{ course.status }}</span></span>
                </div>
              </div>

              <div class="flex space-x-2 mt-4">
                <button @click="viewCourseDetails(course._id)"
                  class="flex-1 flex items-center justify-center px-3 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors duration-200 text-sm font-medium shadow-md">
                  <BookOpen class="w-4 h-4 mr-2" /> {{ isThai ? 'ดู' : 'View' }}
                </button>
                <button @click="handleEditCourse(course._id)"
                  class="flex-1 flex items-center justify-center px-3 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition-colors duration-200 text-sm font-medium shadow-md">
                  <Edit class="w-4 h-4 mr-2" /> {{ isThai ? 'แก้ไข' : 'Edit' }}
                </button>
                <button @click="handleDeleteCourse(course._id)"
                  class="flex-1 flex items-center justify-center px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors duration-200 text-sm font-medium shadow-md">
                  <Trash2 class="w-4 h-4 mr-2" /> {{ isThai ? 'ลบ' : 'Delete' }}
                </button>
              </div>

              <button @click="toggleCourseStatus(course)"
                class="mt-3 w-full flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200"
                :class="[
                  course.status === 'public'
                    ? 'bg-red-100 text-red-700 hover:bg-red-200'
                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                ]">
                <component :is="course.status === 'public' ? ShieldOff : ShieldCheck" class="w-4 h-4 mr-2" />
                {{ course.status === 'public' ? (isThai ? 'ทำให้เป็นส่วนตัว' : 'Make Private') : (isThai ? 'ทำให้เป็นสาธารณะ' : 'Make Public') }}
              </button>

              <button @click="viewCourseParticipants(course)"
                class="mt-3 w-full flex items-center justify-center px-4 py-2 bg-indigo-100 text-indigo-700 hover:bg-indigo-200 text-sm font-medium rounded-md transition-colors duration-200">
                <Users class="w-4 h-4 mr-2" /> {{ isThai ? 'ดูผู้เข้าร่วมทั้งหมด' : 'View All Participants' }}
              </button>
            </div>
          </div>
        </div>

        <div v-if="totalPages > 1 && !isLoading && !error"
          class="flex justify-center items-center p-6 sm:p-8 space-x-3 bg-white border-t border-gray-200">
          <button @click="changePage(currentPage - 1)" :disabled="currentPage === 1"
            class="p-2 rounded-full bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200">
            <ChevronLeft class="w-5 h-5" />
          </button>
          <span class="text-gray-700 font-medium">{{ isThai ? 'หน้า' : 'Page' }} {{ currentPage }} {{ isThai ? 'จาก' : 'of' }} {{ totalPages }}</span>
          <button @click="changePage(currentPage + 1)" :disabled="currentPage === totalPages"
            class="p-2 rounded-full bg-gray-200 text-gray-700 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200">
            <ChevronRight class="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>

    <div v-if="showParticipantsModal"
      class="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div
        class="bg-white rounded-xl shadow-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto transform scale-95 animate-scale-in">
        <div class="flex justify-between items-center mb-6 border-b pb-4">
          <h3 class="text-2xl font-bold text-gray-800">{{ isThai ? 'ผู้เข้าร่วมสำหรับ "' : 'Participants for "' }}{{ selectedCourseForParticipants?.courseTopic
            }}"</h3>
          <button @click="closeParticipantsModal"
            class="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors">
            <X class="w-6 h-6" />
          </button>
        </div>

        <div v-if="isParticipantsLoading" class="flex flex-col items-center justify-center py-10">
          <Loader2 class="animate-spin rounded-full h-12 w-12 mb-4 text-emerald-500" />
          <p class="text-lg text-gray-600">{{ isThai ? 'กำลังโหลดผู้เข้าร่วม...' : 'Loading participants...' }}</p>
        </div>

        <div v-else-if="participantsError" class="text-center py-10">
          <p class="text-red-500 text-lg mb-2">{{ participantsError }}</p>
          <p class="text-gray-600">{{ isThai ? 'โปรดลองอีกครั้งหรือตรวจสอบส่วนหลังบ้าน' : 'Please try again or check the backend.' }}</p>
        </div>

        <ul v-else-if="participantsList.length > 0" class="space-y-4">
          <li v-for="participant in participantsList" :key="participant._id"
            class="flex items-center p-3 bg-gray-50 rounded-lg shadow-sm">
            <img :src="participant.avatarUrl || userPlaceholderImage" alt="User Avatar"
              class="w-10 h-10 rounded-full object-cover mr-4 border-2 border-gray-200" />
            <div>
              <p class="font-semibold text-gray-800">{{ participant.fullName || participant.username || 'N/A' }}</p>
              <p class="text-sm text-gray-500">{{ participant.email || (isThai ? 'ไม่มีอีเมล' : 'No email') }}</p>
            </div>
          </li>
        </ul>

        <div v-else class="text-center py-10 text-gray-600">
          <p class="text-lg">{{ isThai ? 'ยังไม่มีผู้เข้าร่วมสำหรับหลักสูตรนี้' : 'No participants recorded for this course yet.' }}</p>
        </div>

        <div class="mt-6 pt-4 border-t text-right">
          <button @click="closeParticipantsModal"
            class="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors shadow-md">
            {{ isThai ? 'ปิด' : 'Close' }}
          </button>
        </div>
      </div>
    </div>
  </AdminNavbarLayouts>

  <div v-else class="min-h-screen flex items-center justify-center bg-gray-100">
    <p class="text-lg text-red-500 font-semibold">{{ isThai ? 'คุณไม่มีสิทธิ์เข้าถึงหน้านี้' : 'You do not have permission to view this page.' }}</p>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import {
  Eye, PlusCircle, Loader2, BookOpen, Info, Users, CheckCircle2, XCircle, Clock,
  Search, ListFilter, ChevronLeft, ChevronRight, RefreshCw,
  Edit, Trash2, ShieldCheck, ShieldOff, User // Added User icon for participants
} from 'lucide-vue-next';
import { useRouter } from 'vue-router';
import Swal from 'sweetalert2';
import axios from 'axios';

import AdminNavbarLayouts from '../layouts/AdminNavbarLayouts.vue'; // Or PartnerNavbarLayouts

const router = useRouter(); // Initialize router for navigation

// --- Reactive Variables ---
// Renamed from attendanceRecords to coursesOverview to reflect the API response
const coursesOverview = ref([]);
// coursesList will be populated from coursesOverview for the course filter dropdown
// (Though not used for a dropdown in this version, kept for consistency if needed later)
const coursesList = ref([]);
const isLoading = ref(true);
const error = ref(null);

// --- Participant Modal State ---
const showParticipantsModal = ref(false);
const selectedCourseForParticipants = ref(null);
const participantsList = ref([]); // To store fetched participants for the selected course
const isParticipantsLoading = ref(false);
const participantsError = ref(null);

// --- Filters State (Adjusted for course-level data) ---
const searchTerm = ref(''); // For searching courseTopic or courseDescription
const sortBy = ref('createdAt'); // Default sort by creation date
const sortOrder = ref('desc'); // Default sort order

// --- Pagination ---
const currentPage = ref(1);
const itemsPerPage = ref(10); // Adjust as needed

// Theme is now always light
const theme = ref('light'); // Hardcoded to 'light'
const userRole = ref(null);
const currentUserId = ref(null); // This is crucial for the API URL and creator checks

// Reactive state for the current language, read directly from localStorage.
const lang = ref(localStorage.getItem('lang') || 'en'); // 'en' for English, 'th' for Thai

// Computed property to check if current language is Thai
const isThai = computed(() => lang.value === 'th');

const API_BASE_URL = import.meta.env.VITE_API_URL;

// Placeholder image for courses without a provided image URL
const coursePlaceholderImage = "https://placehold.co/400x200/1f2937/d1d5db?text=No+Course+Image";
// Placeholder image for user avatars
const userPlaceholderImage = "https://placehold.co/50x50/cccccc/333333?text=User";

// --- Computed Properties ---

const filteredCoursesOverview = computed(() => {
  let data = [...coursesOverview.value];

  // 1. Filter by Search Term (courseTopic or courseDescription)
  if (searchTerm.value) {
    const lowerCaseSearch = searchTerm.value.toLowerCase();
    data = data.filter(course =>
      course.courseTopic.toLowerCase().includes(lowerCaseSearch) ||
      course.courseDescription.toLowerCase().includes(lowerCaseSearch)
    );
  }

  // 2. Sort
  data.sort((a, b) => {
    let valA, valB;
    switch (sortBy.value) {
      case 'courseTopic':
        valA = a.courseTopic.toLowerCase();
        valB = b.courseTopic.toLowerCase();
        break;
      case 'participate':
        valA = a.participate || 0;
        valB = b.participate || 0;
        break;
      case 'totalAttend':
        valA = a.totalAttend || 0;
        valB = b.totalAttend || 0;
        break;
      case 'totalAbsent':
        valA = a.totalAbsent || 0;
        valB = b.totalAbsent || 0;
        break;
      case 'createdAt':
      default:
        valA = new Date(a.createdAt).getTime();
        valB = new Date(b.createdAt).getTime();
    }

    if (valA < valB) return sortOrder.value === 'asc' ? -1 : 1;
    if (valA > valB) return sortOrder.value === 'asc' ? 1 : -1;
    return 0;
  });

  return data;
});

const paginatedCoursesOverview = computed(() => {
  const start = (currentPage.value - 1) * itemsPerPage.value;
  const end = start + itemsPerPage.value;
  return filteredCoursesOverview.value.slice(start, end);
});

const totalPages = computed(() => {
  return Math.ceil(filteredCoursesOverview.value.length / itemsPerPage.value);
});

// --- Functions ---

// Removed toggleTheme and applyThemeClass as theme is always light.
// Removed themeIcon computed property.

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

// Returns the correct Lucide icon for course status
const getCourseStatusIcon = (status) => {
  switch (status) {
    case 'public':
      return ShieldCheck; // Use ShieldCheck for public
    case 'private':
      return ShieldOff; // Use ShieldOff for private
    default:
      return Info;
  }
};


const fetchCoursesOverviewData = async () => {
  isLoading.value = true;
  error.value = null;
  try {
    // KEEPING THE URL EXACTLY AS PROVIDED AND NOT CHANGING IT
    const response = await axios.get(`${API_BASE_URL}/admin/courses/${currentUserId.value}/report`);

    if (response.data && response.data.success && Array.isArray(response.data.course)) {
      // Populate coursesOverview with the array from 'response.data.course'
      coursesOverview.value = response.data.course;
      // Populate coursesList for the filter dropdown from the same data
      coursesList.value = response.data.course; // This is not currently used for a dropdown, but kept for consistency
      // console.log('✅ Course overview data loaded:', coursesOverview.value);
    } else {
      error.value = response.data.message || 'Failed to load course overview data. Invalid response structure.';
      Swal.fire({ title: 'Error', text: error.value, icon: 'error' }); // Removed theme conditions
    }
  } catch (err) {
    console.error('❌ Error fetching course overview data:', err);
    error.value = err.response?.data?.message || 'Failed to load course overview data. Please ensure the backend is running and accessible.';
    Swal.fire({ title: 'Error', text: error.value, icon: 'error' }); // Removed theme conditions
  } finally {
    isLoading.value = false;
  }
};

const resetFilters = () => {
  searchTerm.value = '';
  sortBy.value = 'createdAt';
  sortOrder.value = 'desc';
  currentPage.value = 1;
  // Since filtering is client-side, no need to re-fetch on reset, computed props will react
  // If you move to server-side filtering, uncomment fetchCoursesOverviewData() here
  // fetchCoursesOverviewData();
};

const changePage = (page) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page;
  }
};

/**
 * Handles the deletion of a course.
 * @param {string} courseId - The ID of the course to delete.
 */
const handleDeleteCourse = async (courseId) => {
  Swal.fire({
    title: 'Are you sure?',
    text: 'You will not be able to recover this course!',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#dc2626', // Red
    cancelButtonColor: '#6b7280', // Gray
    confirmButtonText: 'Yes, delete it!',
    cancelButtonText: 'Cancel',
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        // Optimistically remove the course from the UI
        const originalCourses = [...coursesOverview.value];
        coursesOverview.value = coursesOverview.value.filter(course => course._id !== courseId);

        const response = await axios.delete(`${API_BASE_URL}/admin/deletecourse/${courseId}`);
        if (response.data.success) {
          Swal.fire({
            title: 'Deleted!',
            text: 'The course has been deleted.',
            icon: 'success',
          }); // Removed theme conditions
        } else {
          coursesOverview.value = originalCourses; // Revert if API call fails
          Swal.fire({
            title: 'Error!',
            text: response.data.message || 'Failed to delete the course.',
            icon: 'error',
          }); // Removed theme conditions
        }
      } catch (err) {
        coursesOverview.value = originalCourses; // Revert if network error
        console.error('Error deleting course:', err);
        Swal.fire({
          title: 'Error!',
          text: err.response?.data?.message || 'There was an error deleting the course.',
          icon: 'error',
        }); // Removed theme conditions
      }
    }
  });
};

/**
 * Navigates to the course edit page.
 * @param {string} courseId - The ID of the course to edit.
 */
const handleEditCourse = (courseId) => {
  router.push(`/courses/edit/${courseId}`);
};

/**
 * Navigates to the course details page.
 * @param {string} courseId - The ID of the course to view.
 */
const viewCourseDetails = (courseId) => {
  router.push(`/courses/${courseId}`);
};

/**
 * Toggles the status of a course (public/private).
 * @param {object} course - The course object to update.
 */
const toggleCourseStatus = async (course) => {
  const newStatus = course.status === 'public' ? 'private' : 'public';
  try {
    const response = await axios.put(`${API_BASE_URL}/admin/updatecourses/${course._id}`, { status: newStatus });
    if (response.data.success) {
      course.status = newStatus; // Update local state

      Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: `Course status updated to ${newStatus.toUpperCase()}`,
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true,
      }); // Removed theme conditions

    } else {
      Swal.fire({
        title: 'Error!',
        text: response.data.message || 'Failed to update course status.',
        icon: 'error',
      }); // Removed theme conditions
    }
  } catch (err) {
    console.error('Error updating course status:', err);
    Swal.fire({
      title: 'Error!',
      text: err.response?.data?.message || 'There was an error updating the course status.',
      icon: 'error',
    }); // Removed theme conditions
  }
};

/**
 * Opens the participants modal and attempts to fetch participant data.
 * @param {object} course - The course object for which to view participants.
 */
const viewCourseParticipants = async (course) => {
  selectedCourseForParticipants.value = course;
  showParticipantsModal.value = true;
  isParticipantsLoading.value = true;
  participantsList.value = []; // Clear previous list
  participantsError.value = null;

  try {
    // 1. Fetch course details to get all round IDs
    const courseResponse = await axios.get(`${API_BASE_URL}/admin/courses/${course._id}`);
    const rounds = courseResponse.data.course.rounds || [];


    // Use a Map to store unique users, keyed by their _id
    const uniqueParticipantsMap = new Map();

    // 2. Iterate through each round to collect scanned participant objects
    for (const roundId of rounds) {
      try {
        const roundResponse = await axios.get(`${API_BASE_URL}/admin/rounds/${roundId}`);
        const scannedData = roundResponse.data.round.scanned || [];

        scannedData.forEach(scannedParticipant => {
          // Assuming scannedParticipant.user is the full user object or just the _id
          if (scannedParticipant && scannedParticipant.user) {
            // Check if scannedParticipant.user is an object with an _id, or just the _id string
            if (typeof scannedParticipant.user === 'object' && scannedParticipant.user._id) {
              // If it's a full user object, add it to the map
              uniqueParticipantsMap.set(scannedParticipant.user._id, scannedParticipant.user);
            } else if (typeof scannedParticipant.user === 'string') {
              // If it's just the user ID string, we'll need to fetch details later
              // For now, just store the ID (or a placeholder) if not already present
              if (!uniqueParticipantsMap.has(scannedParticipant.user)) {
                uniqueParticipantsMap.set(scannedParticipant.user, { _id: scannedParticipant.user });
              }
            }
          }
        });
      } catch (error) {
        console.error(`❌ Error fetching round ${roundId}:`, error.message);
        // Continue to next round even if one fails
      }
    }

    // 3. Now, fetch full user profiles for any participants whose full data we don't already have
    const userIdsToFetch = Array.from(uniqueParticipantsMap.values())
      .filter(p => !p.fullName) // Check if fullName (or another key indicating full data) is missing
      .map(p => p._id);

    // Use Promise.allSettled for robust handling of multiple profile fetches
    if (userIdsToFetch.length > 0) {
      const profilePromises = userIdsToFetch.map(userid =>
        axios.get(`${API_BASE_URL}/members/profile/${userid}`)
          .then(response => response.data.member) // Assuming the member data is directly under .member
          .catch(profileError => {
            console.error(`❌ Error fetching profile for user ID ${userid}:`, profileError.message);
            return null; // Return null for failed fetches
          })
      );

      const profiles = await Promise.allSettled(profilePromises);

      profiles.forEach(result => {
        if (result.status === 'fulfilled' && result.value) {
          // Update the map with the full participant data
          uniqueParticipantsMap.set(result.value._id, result.value);
        }
      });
    }

    // Convert the map values to an array for your participantsList
    participantsList.value = Array.from(uniqueParticipantsMap.values());
    console.log('✅ Participants loaded:', participantsList.value);

    if (participantsList.value.length === 0) {
      participantsError.value = 'No participants found for this course across all rounds.';
    }

  } catch (err) {
    console.error('❌ Error fetching participants:', err);
    participantsError.value = err.response?.data?.message || 'Failed to load participants. (Network error or backend endpoint not found).';
    // Fallback to dummy data if any API call fails
    participantsList.value = generateDummyParticipants(selectedCourseForParticipants.value.participate || 0);
    console.warn('Using dummy participant data due to error. Ensure /admin/courses/:courseId and /admin/rounds/:roundId return correct data, including user objects in scanned arrays.');
  } finally {
    isParticipantsLoading.value = false;
  }
};

const closeParticipantsModal = () => {
  showParticipantsModal.value = false;
  selectedCourseForParticipants.value = null;
  participantsList.value = [];
  participantsError.value = null;
};

// Dummy data generator for participants (remove once real API is available)
const generateDummyParticipants = (count) => {
  const dummyNames = ["Alice Smith", "Bob Johnson", "Charlie Brown", "Diana Prince", "Eve Adams", "Frank White", "Grace Lee", "Henry King"];
  const dummyParticipants = [];
  for (let i = 0; i < count; i++) {
    dummyParticipants.push({
      _id: `user-${i}-${Math.random().toString(36).substr(2, 9)}`,
      name: dummyNames[i % dummyNames.length] + (i >= dummyNames.length ? ` ${Math.floor(i / dummyNames.length) + 1}` : ''),
      email: `user${i}@example.com`,
      avatarUrl: userPlaceholderImage, // Using placeholder for now
      // Add other relevant user details if your backend provides them
    });
  }
  return dummyParticipants;
};


// Watchers for filters to reset page and trigger re-computation
watch([searchTerm, sortBy, sortOrder], () => {
  currentPage.value = 1; // Reset page on filter/sort change
});

// Watch for changes in the 'lang' ref and update documentElement lang attribute accordingly
watch(lang, (newLang) => {
  document.documentElement.lang = newLang;
}, { immediate: true });


// Initial data fetch and theme application
onMounted(() => {
  // Removed applyThemeClass() since theme is always light.


  try {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      if (parsedUser && parsedUser.role) {
        userRole.value = parsedUser.role;
        currentUserId.value = parsedUser._id; // Ensure current user ID is available
      }
    }
  } catch (error) {
    console.error('Error parsing user data from localStorage:', error);
  }


  // Fetch data after currentUserId is potentially set
  fetchCoursesOverviewData();
});
</script>

<style scoped>
/* Add any custom animations or transitions here */
@keyframes fade-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@keyframes slide-in-left {
  from {
    transform: translateX(-20px);
    opacity: 0;
  }

  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes slide-in-right {
  from {
    transform: translateX(20px);
    opacity: 0;
  }

  to {
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes fade-in-up {
  from {
    transform: translateY(20px);
    opacity: 0;
  }

  to {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes pop-in {
  from {
    transform: scale(0.9);
    opacity: 0;
  }

  to {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes scale-in {
  from {
    transform: scale(0.95);
    opacity: 0;
  }

  to {
    transform: scale(1);
    opacity: 1;
  }
}

.animate-fade-in {
  animation: fade-in 0.5s ease-out forwards;
}

.animate-slide-in-left {
  animation: slide-in-left 0.5s ease-out forwards;
}

.animate-slide-in-right {
  animation: slide-in-right 0.5s ease-out forwards;
}

.animate-fade-in-up {
  animation: fade-in-up 0.5s ease-out forwards;
}

.animate-pop-in {
  animation: pop-in 0.3s ease-out forwards;
}

.animate-scale-in {
  animation: scale-in 0.3s ease-out forwards;
}

/* Delay for staggered animations */
.delay-100 {
  animation-delay: 0.1s;
}

.delay-200 {
  animation-delay: 0.2s;
}

/* Custom button hover effects */
button:hover {
  filter: brightness(1.1);
}
</style>