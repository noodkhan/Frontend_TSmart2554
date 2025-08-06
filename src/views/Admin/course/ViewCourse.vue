<script setup>
import { ref, onMounted, watch ,computed } from 'vue';
import {
    Eye, PlusCircle, Loader2, BookOpen, Info, Users, CheckCircle2, XCircle, Clock, Bird ,
    Search, ListFilter, ChevronLeft, ChevronRight, RefreshCw,
    Edit, Trash2, ShieldCheck, ShieldOff
} from 'lucide-vue-next';
import { useRouter } from 'vue-router';
import Swal from 'sweetalert2';
import axios from 'axios';
import AdminNavbarLayouts from '../../../layouts/AdminNavbarLayouts.vue'; // Assuming PartnerNavbarLayouts is not needed for admin role

const router = useRouter();

// Reactive variables for courses, loading, and errors
const round = ref([])
const courses = ref([]);
const isLoading = ref(true);
const error = ref(null);

// Search, Sort, and Pagination states
const searchTerm = ref('');
const sortBy = ref('participants');
const sortOrder = ref('desc');
const currentPage = ref(1);
const itemsPerPage = ref(9);
const currentUserId = ref(null)
const coursesIDWithCreatorID = ref({})
const attendances = ref(0);
const participants = ref(0);

// Base URL for API requests
const API_BASE_URL = import.meta.env.VITE_API_URL;

// Placeholder image for courses without a provided image URL
const coursePlaceholderImage = "https://placehold.co/400x200/e0e7ff/6366f1?text=No+Course+Image"; // Updated for light theme

// Reactive state for the current language, read directly from localStorage.
const lang = ref(localStorage.getItem('lang') || 'en'); // 'en' for English, 'th' for Thai

// Computed property to check if current language is Thai
const isThai = computed(() => lang.value === 'th');


/**
 * Helper function to format dates.
 * @param {string} dateString - The date string to format.
 * @returns {string} Formatted date.
 */
const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    }).format(date);
};

/**
 * Fetches courses from the API.
 */
const fetchCourses = async () => {
    isLoading.value = true;
    error.value = null;
    try {
        const response = await axios.get(`${API_BASE_URL}/admin/courses`);
        if (response.data && response.data.success) {
            courses.value = response.data.courses;

            let data = response.data.courses;
            for(let i = 0 ; i < data.length ; ++i){
                coursesIDWithCreatorID.value[data[i].creator] = [] ;
            }

            for(let i = 0 ; i < data.length ; ++i){
                coursesIDWithCreatorID.value[data[i].creator].push(data[i]._id) ;
            }

        } else {
            error.value = response.data.message || 'Failed to load courses.';
            console.error('API response indicates failure:', error.value);
            Swal.fire({
                title: 'Error',
                text: error.value,
                icon: 'error',
                background: '#fff', // Light theme background
                color: '#333' // Light theme text color
            });
        }
    } catch (err) {
        console.error('❌ Error fetching courses:', err);
        error.value = err.response?.data?.message || 'Failed to load courses. Please ensure the backend is running and accessible.';
        Swal.fire({
            title: 'Error',
            text: error.value,
            icon: 'error',
            background: '#fff', // Light theme background
            color: '#333' // Light theme text color
        });
    } finally {
        isLoading.value = false;
    }
};

// Computed property for filtered courses based on search term
const filteredCourses = computed(() => {
    if (!searchTerm.value) {
        return courses.value;
    }
    const lowerCaseSearchTerm = searchTerm.value.toLowerCase();
    return courses.value.filter(course =>
        course.courseTopic.toLowerCase().includes(lowerCaseSearchTerm) ||
        course.courseDescription.toLowerCase().includes(lowerCaseSearchTerm)
    );
});

// Computed property for sorted courses
const sortedCourses = computed(() => {
    const sorted = [...filteredCourses.value].sort((a, b) => {
        let valA, valB;

        switch (sortBy.value) {
            case 'courseTopic':
                valA = a.courseTopic.toLowerCase();
                valB = b.courseTopic.toLowerCase();
                break;
            case 'createdAt':
                valA = new Date(a.createdAt).getTime();
                valB = new Date(b.createdAt).getTime();
                break;
            case 'participants':
                valA = a.participate || 0;
                valB = b.participate || 0;
                break;
            default:
                valA = a.createdAt;
                valB = b.createdAt;
        }

        if (valA < valB) {
            return sortOrder.value === 'asc' ? -1 : 1;
        }
        if (valA > valB) {
            return sortOrder.value === 'asc' ? 1 : -1;
        }
        return 0;
    });
    return sorted;
});

// Computed property for total number of pages
const totalPages = computed(() => {
    return Math.ceil(sortedCourses.value.length / itemsPerPage.value);
});

// Computed property for courses displayed on the current page
const paginatedCourses = computed(() => {
    const start = (currentPage.value - 1) * itemsPerPage.value;
    const end = start + itemsPerPage.value;
    return sortedCourses.value.slice(start, end);
});

/**
 * Changes the current page for pagination.
 * @param {number} page - The new page number.
 */
const changePage = (page) => {
    if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page;
    }
};

// Reactive variable to store the user's role
const userRole = ref(null);

// --- Course Actions (Edit, Delete) ---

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
        confirmButtonColor: '#ef4444', // Tailwind red-500
        cancelButtonColor: '#6b7280', // Tailwind gray-500
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel',
        background: '#fff', // Light theme background
        color: '#333' // Light theme text color
    }).then(async (result) => {
        if (result.isConfirmed) {
            try {
                // Optimistically remove the course from the UI
                const originalCourses = [...courses.value];
                courses.value = courses.value.filter(course => course._id !== courseId);
                const response = await axios.delete(`${API_BASE_URL}/admin/deletecourse/${courseId}`);
                if (response.data.success) {
                    Swal.fire({
                        title: 'Deleted!',
                        text: 'The course has been deleted.',
                        icon: 'success',
                        background: '#fff', // Light theme background
                        color: '#333' // Light theme text color
                    });
                } else {
                    courses.value = originalCourses; // Revert if API call fails
                    Swal.fire({
                        title: 'Error!',
                        text: response.data.message || 'Failed to delete the course.',
                        icon: 'error',
                        background: '#fff', // Light theme background
                        color: '#333' // Light theme text color
                    });
                }
            } catch (err) {
                courses.value = originalCourses; // Revert if network error
                console.error('Error deleting course:', err);
                Swal.fire({
                    title: 'Error!',
                    text: err.response?.data?.message || 'There was an error deleting the course.',
                    icon: 'error',
                    background: '#fff', // Light theme background
                    color: '#333' // Light theme text color
                });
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
        const response = await axios.put(`${API_BASE_URL}/admin/course/${course._id}/status`, { status: newStatus });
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
                background: '#fff', // Light theme background
                color: '#333' // Light theme text color
            });

        } else {

            Swal.fire({
                title: 'Error!',
                text: response.data.message || 'Failed to update course status.',
                icon: 'error',
                background: '#fff', // Light theme background
                color: '#333' // Light theme text color
            });

        }
    } catch (err) {

        console.error('Error updating course status:', err);
        Swal.fire({
            title: 'Error!',
            text: err.response?.data?.message || 'There was an error updating the course status.',
            icon: 'error',
            background: '#fff', // Light theme background
            color: '#333' // Light theme text color
        });

    }
};

// Watch for changes in the 'lang' ref and update documentElement lang attribute accordingly
watch(lang, (newLang) => {
  document.documentElement.lang = newLang;
}, { immediate: true });


// Fetch courses and initialize theme on component mount
onMounted(() => {
    // fetch api everytime use onMounted 
    fetchCourses();
    try {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {

            const parsedUser = JSON.parse(storedUser);

            if (parsedUser && parsedUser.role) {
                userRole.value = parsedUser.role;
            } else {
                console.warn('User data found in localStorage but no role property.');
            }

            if (parsedUser && parsedUser._id) {
                currentUserId.value = parsedUser._id;
                console.log('Current User ID:', currentUserId.value);
            } else {
                console.warn('User data found in localStorage but no _id property.');
            }
        } else {
            console.warn('No user data found in localStorage.');
        }
    } catch (error) {
        console.error('Error parsing user data from localStorage:', error);
        userRole.value = null;
        currentUserId.value = null;
    }
});

</script>

<template>
    <AdminNavbarLayouts v-if="userRole === 'admin'">
        <div class="min-h-screen p-4 sm:p-8 bg-gray-50 text-gray-800 transition-colors duration-500">
            <div class="max-w-7xl mx-auto rounded-3xl shadow-xl overflow-hidden bg-white transition-colors duration-500">

                <div class="relative p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-center rounded-t-3xl shadow-lg bg-gradient-to-r from-blue-600 to-purple-700 text-white">
                    <div class="text-center sm:text-left mb-4 sm:mb-0">
                        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 animate-fade-in">
                            {{ isThai ? 'การจัดการคอร์สเรียน' : 'Course Management' }}
                        </h1>
                        <p class="text-lg text-blue-100 animate-fade-in delay-100">
                            {{ isThai ? 'ดูแลและจัดการเนื้อหาการศึกษาทั้งหมด' : 'Administer and oversee all educational content.' }}
                        </p>
                    </div>

                    <router-link to="/createcourse"
                        class="mt-4 sm:mt-0 px-6 py-3 bg-white/30 hover:bg-white/40 text-white font-semibold rounded-full shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95 flex items-center justify-center animate-slide-in-right">
                        <PlusCircle class="w-5 h-5 mr-2" /> {{ isThai ? 'เพิ่มคอร์สเรียนใหม่' : 'Add New Course' }}
                    </router-link>
                </div>

                <div class="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-center bg-gray-50">
                    <div class="md:col-span-1 relative animate-slide-in-left">
                        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            v-model="searchTerm"
                            :placeholder="isThai ? 'ค้นหาคอร์สเรียนตามหัวข้อหรือคำอธิบาย...' : 'Search courses by topic or description...'"
                            class="w-full pl-10 pr-4 py-2.5 rounded-lg shadow-sm border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 bg-white text-gray-800 placeholder-gray-500"
                        />
                    </div>

                    <div class="md:col-span-2 flex flex-col sm:flex-row gap-4 animate-slide-in-right">
                        <div class="flex-1 relative">
                            <ListFilter class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <select v-model="sortBy" class="w-full pl-10 pr-4 py-2.5 rounded-lg shadow-sm border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none transition duration-200 bg-white text-gray-800">
                                <option value="createdAt">{{ isThai ? 'เรียงตามวันที่สร้าง' : 'Sort by Creation Date' }}</option>
                                <option value="courseTopic">{{ isThai ? 'เรียงตามหัวข้อ' : 'Sort by Topic' }}</option>
                                <option value="participants">{{ isThai ? 'เรียงตามจำนวนผู้เข้าร่วม' : 'Sort by Participants' }}</option>
                            </select>
                            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                    <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                                </svg>
                            </div>
                        </div>

                        <div class="flex-1 relative">
                            <ListFilter class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 transform rotate-90" />
                            <select v-model="sortOrder" class="w-full pl-10 pr-4 py-2.5 rounded-lg shadow-sm border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none transition duration-200 bg-white text-gray-800">
                                <option value="desc">{{ isThai ? 'จากมากไปน้อย' : 'Descending' }}</option>
                                <option value="asc">{{ isThai ? 'จากน้อยไปมาก' : 'Ascending' }}</option>
                            </select>
                            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                    <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="isLoading" class="flex flex-col items-center justify-center min-h-[400px] p-8 bg-white text-gray-600">
                    <Loader2 class="animate-spin rounded-full h-16 w-16 mb-4 border-t-2 border-b-2 border-blue-500"></Loader2>
                    <p class="text-lg font-semibold">{{ isThai ? 'กำลังโหลดคอร์สเรียน โปรดรอสักครู่...' : 'Loading courses, please wait...' }}</p>
                </div>

                <div v-else-if="error" class="flex flex-col items-center justify-center min-h-[400px] p-8 bg-white text-red-600">
                    <p class="text-xl font-semibold mb-4 text-center">{{ isThai ? 'เกิดข้อผิดพลาด! กรุณาลองอีกครั้ง.' : 'Oops! Something went wrong.' }}</p>
                    <p class="text-lg text-center mb-6">{{ error }}</p>
                    <button
                        @click="fetchCourses"
                        class="inline-flex items-center px-6 py-3 font-bold rounded-md shadow-lg transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 bg-red-500 hover:bg-red-600 text-white"
                    >
                        <RefreshCw class="w-5 h-5 mr-2" /> {{ isThai ? 'ลองอีกครั้ง' : 'Retry Fetch' }}
                    </button>
                </div>

                <div v-else-if="paginatedCourses.length === 0 && !isLoading && !error" class="flex flex-col items-center justify-center min-h-[400px] p-8 bg-white text-gray-600">
                    <BookOpen class="w-16 h-16 mb-6 text-gray-400" />
                    <p class="text-2xl font-semibold mb-4">{{ isThai ? 'ไม่พบคอร์สเรียนที่ตรงกับเงื่อนไขของคุณ' : 'No courses found matching your criteria.' }}</p>
                    <p class="text-lg text-center max-w-md">{{ isThai ? 'ลองปรับคำค้นหาหรือตัวกรอง หรือสร้างคอร์สเรียนใหม่ได้เลย!' : 'Try adjusting your search term or filter options, or create a new course!' }}</p>
                </div>

                <div v-else class="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div v-for="course in paginatedCourses" :key="course._id"
                        class="rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-[1.02] hover:shadow-xl group animate-fade-in bg-white ring-1 ring-gray-200"
                    >
                        <div class="relative overflow-hidden rounded-t-xl">
                            <img
                                :src="course.courseImage || coursePlaceholderImage"
                                alt="Course Image"
                                class="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                                onerror="this.onerror=null; this.src='https://placehold.co/400x200/e0e7ff/6366f1?text=No+Course+Image';"
                            />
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
                                    <Users class="w-4 h-4 mr-2 text-indigo-500" />
                                </div>
                                <span>{{ isThai ? 'ผู้เข้าร่วม' : 'Participants' }}: <span class="font-semibold text-gray-800">{{ course.participate || 0 }}</span></span>
                                <div class="flex items-center text-gray-600">
                                    <BookOpen class="w-4 h-4 mr-2 text-emerald-500" />
                                    <span>{{ isThai ? 'รอบเรียน' : 'Rounds' }}: <span class="font-semibold text-gray-800">{{ course.rounds ? course.rounds.length : 0 }}</span></span>
                                </div>
                                <div class="flex items-center text-gray-600">
                                    <CheckCircle2 class="w-4 h-4 mr-2 text-green-600" />
                                    <span>{{ isThai ? 'เข้าเรียนแล้ว' : 'Attended' }}: <span class="font-semibold text-gray-800">{{ course.totalAttend || 0 }}</span></span>
                                </div>
                                <div class="flex items-center text-gray-600">
                                    <XCircle class="w-4 h-4 mr-2 text-red-600" />
                                    <span>{{ isThai ? 'ขาดเรียน' : 'Absent' }}: <span class="font-semibold text-gray-800">{{ course.totalAbsent || 0 }}</span></span>
                                </div>
                            </div>

                            <div class="flex items-center justify-between text-sm mb-4">
                                <div class="flex items-center">
                                    <Clock class="w-4 h-4 mr-2 text-purple-500" />
                                    <span class="font-medium text-gray-600">{{ isThai ? 'สร้างเมื่อ:' : 'Created:' }}</span>
                                    <span class="ml-2 text-gray-800">{{ formatDate(course.createdAt) }}</span>
                                </div>
                                <button @click="toggleCourseStatus(course)"
                                    class="flex items-center px-2.5 py-1 rounded-full text-xs font-semibold transition-colors duration-300 transform hover:scale-105 active:scale-95"
                                    :class="{
                                        'bg-green-500 text-white hover:bg-green-600': course.status === 'public',
                                        'bg-red-500 text-white hover:bg-red-600': course.status === 'private',
                                    }"
                                    :title="course.status === 'public' ? (isThai ? 'คลิกเพื่อตั้งค่าเป็นส่วนตัว' : 'Click to make private') : (isThai ? 'คลิกเพื่อตั้งค่าเป็นสาธารณะ' : 'Click to make public')">
                                    <ShieldCheck v-if="course.status === 'public'" class="w-3.5 h-3.5 mr-1" />
                                    <ShieldOff v-else class="w-3.5 h-3.5 mr-1" />
                                    {{ isThai ? (course.status === 'public' ? 'สาธารณะ' : 'ส่วนตัว') : (course.status.charAt(0).toUpperCase() + course.status.slice(1)) }}
                                </button>
                            </div>

                            <div class="flex gap-3 mt-4" >
                                <button
                                v-if="course.creator == currentUserId"
                                    @click="handleEditCourse(course._id)"
                                    class="flex-1 inline-flex items-center justify-center px-4 py-2.5 font-bold rounded-lg shadow-md transition-all duration-300 ease-in-out transform hover:scale-[1.01] active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700"
                                >
                                    <Edit class="w-5 h-5 mr-2" /> {{ isThai ? 'แก้ไข' : 'Edit' }}
                                </button>
                                <button
                                    v-if="course.creator == currentUserId"
                                    @click="handleDeleteCourse(course._id)"
                                    class="flex-1 inline-flex items-center justify-center px-4 py-2.5 font-bold rounded-lg shadow-md transition-all duration-300 ease-in-out transform hover:scale-[1.01] active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 bg-gradient-to-r from-red-500 to-orange-600 text-white hover:from-red-600 hover:to-orange-700"
                                >
                                    <Trash2 class="w-5 h-5 mr-2" /> {{ isThai ? 'ลบ' : 'Delete' }}
                                </button>
                            </div>
                            <div class="flex mt-2">

                            <button
                                @click="viewCourseDetails(course._id)"
                                class="w-full inline-flex items-center justify-center px-4 py-2.5 font-bold rounded-lg shadow-md transition-all duration-300 ease-in-out transform hover:scale-[1.01] active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 bg-gradient-to-r from-purple-600 to-indigo-700 text-white hover:from-purple-700 hover:to-indigo-800"
                            >
                                <Eye class="w-5 h-5 mr-2" /> {{ isThai ? 'ดูรายละเอียด' : 'View Details' }}
                            </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="totalPages > 1 && !isLoading && !error" class="p-6 sm:p-8 flex justify-center items-center space-x-2 bg-white">
                    <button
                        @click="changePage(currentPage - 1)"
                        :disabled="currentPage === 1"
                        class="p-2 rounded-full shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 animate-slide-in-left bg-gray-200 text-gray-700 hover:bg-gray-300"
                    >
                        <ChevronLeft class="w-5 h-5" />
                    </button>
                    <span class="text-gray-700 font-semibold">{{ currentPage }} / {{ totalPages }}</span>
                    <button
                        @click="changePage(currentPage + 1)"
                        :disabled="currentPage === totalPages"
                        class="p-2 rounded-full shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 animate-slide-in-right bg-gray-200 text-gray-700 hover:bg-gray-300"
                    >
                        <ChevronRight class="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    </AdminNavbarLayouts>
    <PartnerNavbarLayouts v-else-if="userRole === 'partner'">
        <div class="min-h-screen p-4 sm:p-8 bg-gray-50 text-gray-800 transition-colors duration-500">
            <div class="max-w-7xl mx-auto rounded-3xl shadow-xl overflow-hidden bg-white transition-colors duration-500">

                <div class="relative p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-center rounded-t-3xl shadow-lg bg-gradient-to-r from-blue-600 to-purple-700 text-white">
                    <div class="text-center sm:text-left mb-4 sm:mb-0">
                        <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 animate-fade-in">
                            {{ isThai ? 'การจัดการคอร์สเรียน' : 'Course Management' }}
                        </h1>
                        <p class="text-lg text-blue-100 animate-fade-in delay-100">
                            {{ isThai ? 'ดูแลและจัดการเนื้อหาการศึกษาทั้งหมด' : 'Administer and oversee all educational content.' }}
                        </p>
                    </div>

                    <router-link to="/createcourse"
                        class="mt-4 sm:mt-0 px-6 py-3 bg-white/30 hover:bg-white/40 text-white font-semibold rounded-full shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95 flex items-center justify-center animate-slide-in-right">
                        <PlusCircle class="w-5 h-5 mr-2" /> {{ isThai ? 'เพิ่มคอร์สเรียนใหม่' : 'Add New Course' }}
                    </router-link>
                </div>

                <div class="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 items-center bg-gray-50">
                    <div class="md:col-span-1 relative animate-slide-in-left">
                        <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            v-model="searchTerm"
                            :placeholder="isThai ? 'ค้นหาคอร์สเรียนตามหัวข้อหรือคำอธิบาย...' : 'Search courses by topic or description...'"
                            class="w-full pl-10 pr-4 py-2.5 rounded-lg shadow-sm border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition duration-200 bg-white text-gray-800 placeholder-gray-500"
                        />
                    </div>

                    <div class="md:col-span-2 flex flex-col sm:flex-row gap-4 animate-slide-in-right">
                        <div class="flex-1 relative">
                            <ListFilter class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <select v-model="sortBy" class="w-full pl-10 pr-4 py-2.5 rounded-lg shadow-sm border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none transition duration-200 bg-white text-gray-800">
                                <option value="createdAt">{{ isThai ? 'เรียงตามวันที่สร้าง' : 'Sort by Creation Date' }}</option>
                                <option value="courseTopic">{{ isThai ? 'เรียงตามหัวข้อ' : 'Sort by Topic' }}</option>
                                <option value="participants">{{ isThai ? 'เรียงตามจำนวนผู้เข้าร่วม' : 'Sort by Participants' }}</option>
                            </select>
                            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                    <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                                </svg>
                            </div>
                        </div>

                        <div class="flex-1 relative">
                            <ListFilter class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 transform rotate-90" />
                            <select v-model="sortOrder" class="w-full pl-10 pr-4 py-2.5 rounded-lg shadow-sm border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none transition duration-200 bg-white text-gray-800">
                                <option value="desc">{{ isThai ? 'จากมากไปน้อย' : 'Descending' }}</option>
                                <option value="asc">{{ isThai ? 'จากน้อยไปมาก' : 'Ascending' }}</option>
                            </select>
                            <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                                <svg class="h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                    <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                                </svg>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="isLoading" class="flex flex-col items-center justify-center min-h-[400px] p-8 bg-white text-gray-600">
                    <Loader2 class="animate-spin rounded-full h-16 w-16 mb-4 border-t-2 border-b-2 border-blue-500"></Loader2>
                    <p class="text-lg font-semibold">{{ isThai ? 'กำลังโหลดคอร์สเรียน โปรดรอสักครู่...' : 'Loading courses, please wait...' }}</p>
                </div>

                <div v-else-if="error" class="flex flex-col items-center justify-center min-h-[400px] p-8 bg-white text-red-600">
                    <p class="text-xl font-semibold mb-4 text-center">{{ isThai ? 'เกิดข้อผิดพลาด! กรุณาลองอีกครั้ง.' : 'Oops! Something went wrong.' }}</p>
                    <p class="text-lg text-center mb-6">{{ error }}</p>
                    <button
                        @click="fetchCourses"
                        class="inline-flex items-center px-6 py-3 font-bold rounded-md shadow-lg transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 bg-red-500 hover:bg-red-600 text-white"
                    >
                        <RefreshCw class="w-5 h-5 mr-2" /> {{ isThai ? 'ลองอีกครั้ง' : 'Retry Fetch' }}
                    </button>
                </div>

                <div v-else-if="paginatedCourses.length === 0 && !isLoading && !error" class="flex flex-col items-center justify-center min-h-[400px] p-8 bg-white text-gray-600">
                    <BookOpen class="w-16 h-16 mb-6 text-gray-400" />
                    <p class="text-2xl font-semibold mb-4">{{ isThai ? 'ไม่พบคอร์สเรียนที่ตรงกับเงื่อนไขของคุณ' : 'No courses found matching your criteria.' }}</p>
                    <p class="text-lg text-center max-w-md">{{ isThai ? 'ลองปรับคำค้นหาหรือตัวกรอง หรือสร้างคอร์สเรียนใหม่ได้เลย!' : 'Try adjusting your search term or filter options, or create a new course!' }}</p>
                </div>

                <div v-else class="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div v-for="course in paginatedCourses" :key="course._id"
                        class="rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-[1.02] hover:shadow-xl group animate-fade-in bg-white ring-1 ring-gray-200"
                    >
                        <div class="relative overflow-hidden rounded-t-xl">
                            <img
                                :src="course.courseImage || coursePlaceholderImage"
                                alt="Course Image"
                                class="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
                                onerror="this.onerror=null; this.src='https://placehold.co/400x200/e0e7ff/6366f1?text=No+Course+Image';"
                            />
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
                                    <Users class="w-4 h-4 mr-2 text-indigo-500" />
                                    <span>{{ isThai ? 'ผู้เข้าร่วม' : 'Participants' }}: <span class="font-semibold text-gray-800">{{ course.participate || 0 }}</span></span>
                                </div>
                                <div class="flex items-center text-gray-600">
                                    <BookOpen class="w-4 h-4 mr-2 text-emerald-500" />
                                    <span>{{ isThai ? 'รอบเรียน' : 'Rounds' }}: <span class="font-semibold text-gray-800">{{ course.rounds ? course.rounds.length : 0 }}</span></span>
                                </div>
                                <div class="flex items-center text-gray-600">
                                    <CheckCircle2 class="w-4 h-4 mr-2 text-green-600" />
                                    <span>{{ isThai ? 'เข้าเรียนแล้ว' : 'Attended' }}: <span class="font-semibold text-gray-800">{{ course.totalAttend || 0 }}</span></span>
                                </div>
                                <div class="flex items-center text-gray-600">
                                    <XCircle class="w-4 h-4 mr-2 text-red-600" />
                                    <span>{{ isThai ? 'ขาดเรียน' : 'Absent' }}: <span class="font-semibold text-gray-800">{{ course.totalAbsent || 0 }}</span></span>
                                </div>
                            </div>

                            <div class="flex items-center justify-between text-sm mb-4">
                                <div class="flex items-center">
                                    <Clock class="w-4 h-4 mr-2 text-purple-500" />
                                    <span class="font-medium text-gray-600">{{ isThai ? 'สร้างเมื่อ:' : 'Created:' }}</span>
                                    <span class="ml-2 text-gray-800">{{ formatDate(course.createdAt) }}</span>
                                </div>
                                <button @click="toggleCourseStatus(course)"
                                    class="flex items-center px-2.5 py-1 rounded-full text-xs font-semibold transition-colors duration-300 transform hover:scale-105 active:scale-95"
                                    :class="{
                                        'bg-green-500 text-white hover:bg-green-600': course.status === 'public',
                                        'bg-red-500 text-white hover:bg-red-600': course.status === 'private',
                                    }"
                                    :title="course.status === 'public' ? (isThai ? 'คลิกเพื่อตั้งค่าเป็นส่วนตัว' : 'Click to make private') : (isThai ? 'คลิกเพื่อตั้งค่าเป็นสาธารณะ' : 'Click to make public')">
                                    <ShieldCheck v-if="course.status === 'public'" class="w-3.5 h-3.5 mr-1" />
                                    <ShieldOff v-else class="w-3.5 h-3.5 mr-1" />
                                    {{ isThai ? (course.status === 'public' ? 'สาธารณะ' : 'ส่วนตัว') : (course.status.charAt(0).toUpperCase() + course.status.slice(1)) }}
                                </button>
                            </div>

                            <div class="flex gap-3 mt-4" >
                                <button
                                v-if="course.creator == currentUserId"
                                    @click="handleEditCourse(course._id)"
                                    class="flex-1 inline-flex items-center justify-center px-4 py-2.5 font-bold rounded-lg shadow-md transition-all duration-300 ease-in-out transform hover:scale-[1.01] active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 bg-gradient-to-r from-blue-500 to-indigo-600 text-white hover:from-blue-600 hover:to-indigo-700"
                                >
                                    <Edit class="w-5 h-5 mr-2" /> {{ isThai ? 'แก้ไข' : 'Edit' }}
                                </button>
                                <button
                                    v-if="course.creator == currentUserId"
                                    @click="handleDeleteCourse(course._id)"
                                    class="flex-1 inline-flex items-center justify-center px-4 py-2.5 font-bold rounded-lg shadow-md transition-all duration-300 ease-in-out transform hover:scale-[1.01] active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 bg-gradient-to-r from-red-500 to-orange-600 text-white hover:from-red-600 hover:to-orange-700"
                                >
                                    <Trash2 class="w-5 h-5 mr-2" /> {{ isThai ? 'ลบ' : 'Delete' }}
                                </button>
                            </div>
                            <div class="flex mt-2">

                            <button
                                @click="viewCourseDetails(course._id)"
                                class="w-full inline-flex items-center justify-center px-4 py-2.5 font-bold rounded-lg shadow-md transition-all duration-300 ease-in-out transform hover:scale-[1.01] active:scale-95 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 bg-gradient-to-r from-purple-600 to-indigo-700 text-white hover:from-purple-700 hover:to-indigo-800"
                            >
                                <Eye class="w-5 h-5 mr-2" /> {{ isThai ? 'ดูรายละเอียด' : 'View Details' }}
                            </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="totalPages > 1 && !isLoading && !error" class="p-6 sm:p-8 flex justify-center items-center space-x-2 bg-white">
                    <button
                        @click="changePage(currentPage - 1)"
                        :disabled="currentPage === 1"
                        class="p-2 rounded-full shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 animate-slide-in-left bg-gray-200 text-gray-700 hover:bg-gray-300"
                    >
                        <ChevronLeft class="w-5 h-5" />
                    </button>
                    <span class="text-gray-700 font-semibold">{{ currentPage }} / {{ totalPages }}</span>
                    <button
                        @click="changePage(currentPage + 1)"
                        :disabled="currentPage === totalPages"
                        class="p-2 rounded-full shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 animate-slide-in-right bg-gray-200 text-gray-700 hover:bg-gray-300"
                    >
                        <ChevronRight class="w-5 h-5" />
                    </button>
                </div>
            </div>
        </div>
    </PartnerNavbarLayouts>

    <div v-else class="flex flex-col items-center justify-center min-h-screen bg-gray-100 text-gray-700 p-4">
        <Bird class="w-24 h-24 text-blue-400 mb-6 animate-bounce" />
        <h2 class="text-3xl font-bold mb-4">{{ isThai ? 'การเข้าถึงถูกปฏิเสธ' : 'Access Denied' }}</h2>
        <p class="text-lg text-center mb-6">{{ isThai ? 'คุณไม่มีสิทธิ์ในการเข้าถึงหน้านี้ กรุณาเข้าสู่ระบบด้วยบัญชีผู้ดูแลระบบ' : 'You do not have the necessary permissions to view this page. Please log in with an administrator account.' }}</p>
        <button @click="router.push('/login')" class="px-8 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition duration-300 transform hover:scale-105">
            {{ isThai ? 'ไปที่หน้าเข้าสู่ระบบ' : 'Go to Login' }}
        </button>
    </div>
</template>

<style scoped>
/* Define some basic light theme colors for consistency if not using a full CSS framework with custom properties */
/* These are mostly for reference if you were to define them outside of Tailwind utility classes */
/* :root {
    --light-bg-from: #f0f4f8;
    --light-bg-to: #e2e8f0;
    --light-text-primary: #333;
    --light-text-secondary: #666;
    --light-surface: #ffffff;
    --light-input-bg: #f8fafc;
} */

/* Basic animations */
@keyframes fade-in {
    from { opacity: 0; transform: translateY(10px); }
    to { opacity: 1; transform: translateY(0); }
}

@keyframes slide-in-left {
    from { opacity: 0; transform: translateX(-20px); }
    to { opacity: 1; transform: translateX(0); }
}

@keyframes slide-in-right {
    from { opacity: 0; transform: translateX(20px); }
    to { opacity: 1; transform: translateX(0); }
}

.animate-fade-in { animation: fade-in 0.5s ease-out forwards; }
.animate-fade-in.delay-100 { animation-delay: 0.1s; }
.animate-slide-in-left { animation: slide-in-left 0.5s ease-out forwards; }
.animate-slide-in-right { animation: slide-in-right 0.5s ease-out forwards; }
/* Removed animate-pop-in as theme toggle is removed */

/* You can add more specific styling here if needed */
/* Example: Custom scrollbar, etc. */
</style>