<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import AdminNavbarLayouts from '../layouts/AdminNavbarLayouts.vue';
import axios from 'axios';
import Swal from 'sweetalert2';
import { Search, FileDown, Eye, Trash2, CheckCircle, XCircle, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, SortAsc, SortDesc, User, Mail, Phone, MapPin, Calendar, CreditCard, UserCheck, UserX, Info } from 'lucide-vue-next'; // Added more Lucide icons for details

// --- Reactive State ---
const registrations = ref([]);
const searchTerm = ref('');
const filterStatus = ref('');
const currentPage = ref(1);
const itemsPerPage = 10;

const detailsModalVisible = ref(false);
const confirmDeleteModalVisible = ref(false);
const confirmStatusModalVisible = ref(false);
const selectedRegistration = ref(null);
const statusToChangeTo = ref('');

const isLoading = ref(false);
const isExporting = ref(false);

const theme = ref(localStorage.getItem('theme') || 'light');
const sortColumn = ref('registrationDate');
const sortDirection = ref('desc');

// Reactive state for the current language, read directly from localStorage.
const lang = ref(localStorage.getItem('lang') || 'en'); // 'en' for English, 'th' for Thai
// Computed property to check if current language is Thai
const isThai = computed(() => lang.value === 'th');




// --- Data Fetching ---

/**
 * Fetches registration data from the backend API.
 * Includes error handling and loading state management.
 */
const fetchDataFromApi = async () => {
    isLoading.value = true;
    try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/admin/registration`);
        const apiMembers = response.data.members;

        registrations.value = apiMembers.map(user => ({
            id: user._id,
            name: user.fullName || user.username,
            email: user.personalEmail,
            phone: user.personalPhone || 'N/A',
            address: formatAddress(user),
            registrationDate: new Date(user.createdAt),
            status: user.isActive ? 'approved' : 'pending',
            personalId: user.personalId || 'N/A',
            title: user.title || 'N/A',
            profile_img: user.profile_img || 'https://via.placeholder.com/150/AD94D6/FFFFFF?text=No+Image', // Default profile image
            // Add any other user details you want to display in the modal here
            gender: user.gender || 'N/A',
            dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString('en-US') : 'N/A',
            occupation: user.occupation || 'N/A',
            // ... more fields as needed for a comprehensive profile
        }));
        console.log("Registrations loaded:", registrations.value);

    } catch (error) {
        console.error('Error fetching registrations:', error);
        Swal.fire({
            icon: 'error',
            title: 'Fetch Error!',
            text: 'Failed to load registration data. Please try again later.',
            customClass: { confirmButton: 'swal-button-blue' }
        });
    } finally {
        isLoading.value = false;
    }
};

/**
 * Helper function to format address string from user data.
 */
const formatAddress = (user) => {
    const parts = [];
    if (user.personalAddress) parts.push(user.personalAddress);
    if (user.personalSubdistrict) parts.push(user.personalSubdistrict);
    if (user.personalDistrict) parts.push(user.personalDistrict);
    if (user.personalProvince) parts.push(user.personalProvince);
    if (user.personalPostalCode) parts.push(user.personalPostalCode);
    return parts.length > 0 ? parts.join(', ') : 'N/A';
};

onMounted(() => {
    fetchDataFromApi();
    window.addEventListener('storage', handleStorageChange);
    document.documentElement.classList.toggle('dark', theme.value === 'dark');
});

onUnmounted(() => {
    window.removeEventListener('storage', handleStorageChange);
});

watch(theme, (newTheme) => {
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
}, { immediate: true });


// Watch for changes in the 'lang' ref and update documentElement lang attribute accordingly
watch(lang, (newLang) => {
  document.documentElement.lang = newLang;
}, { immediate: true });



const handleStorageChange = (event) => {
    if (event.key === 'theme') {
        theme.value = event.newValue || 'light';
    }
};

// --- Computed Properties for Filtering, Sorting, and Pagination ---

const filteredAndSortedRegistrations = computed(() => {
    let currentData = [...registrations.value];

    // 1. Apply Search Filter
    if (searchTerm.value) {
        const lowerSearchTerm = searchTerm.value.toLowerCase();
        currentData = currentData.filter(reg =>
            reg.name.toLowerCase().includes(lowerSearchTerm) ||
            reg.email.toLowerCase().includes(lowerSearchTerm) ||
            reg.id.toLowerCase().includes(lowerSearchTerm) ||
            reg.phone.toLowerCase().includes(lowerSearchTerm) ||
            reg.address.toLowerCase().includes(lowerSearchTerm) ||
            reg.personalId.toLowerCase().includes(lowerSearchTerm) ||
            reg.title.toLowerCase().includes(lowerSearchTerm)
        );
    }

    // 2. Apply Status Filter
    if (filterStatus.value) {
        currentData = currentData.filter(reg => reg.status === filterStatus.value);
    }

    // 3. Apply Sorting
    if (sortColumn.value) {
        currentData.sort((a, b) => {
            let valA = a[sortColumn.value];
            let valB = b[sortColumn.value];

            if (sortColumn.value === 'registrationDate') {
                valA = valA ? valA.getTime() : 0;
                valB = valB ? valB.getTime() : 0;
            } else if (typeof valA === 'string') {
                valA = valA.toLowerCase();
                valB = valB.toLowerCase();
            }

            if (valA < valB) return sortDirection.value === 'asc' ? -1 : 1;
            if (valA > valB) return sortDirection.value === 'asc' ? 1 : -1;
            return 0;
        });
    }

    return currentData;
});

const totalPages = computed(() => Math.ceil(filteredAndSortedRegistrations.value.length / itemsPerPage));

const paginatedRegistrations = computed(() => {
    const start = (currentPage.value - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return filteredAndSortedRegistrations.value.slice(start, end);
});

const startIndex = computed(() => (currentPage.value - 1) * itemsPerPage + 1);
const endIndex = computed(() => Math.min(currentPage.value * itemsPerPage, filteredAndSortedRegistrations.value.length));

// --- Pagination and Filter Actions ---

function applyFilters() {
    currentPage.value = 1;
}

function goToPage(page) {
    if (page >= 1 && page <= totalPages.value) {
        currentPage.value = page;
    }
}

function prevPage() {
    if (currentPage.value > 1) {
        currentPage.value--;
    }
}

function nextPage() {
    if (currentPage.value < totalPages.value) {
        currentPage.value++;
    }
}

function firstPage() {
    currentPage.value = 1;
}

function lastPage() {
    currentPage.value = totalPages.value;
}

function toggleSort(column) {
    if (sortColumn.value === column) {
        sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc';
    } else {
        sortColumn.value = column;
        sortDirection.value = 'asc';
    }
}

// --- Date Formatting ---
function formatDate(date) {
    if (!date) return 'N/A';
    const d = new Date(date);
    const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
    return d.toLocaleDateString('en-US', options);
}

// --- Modals and Actions ---

function viewDetails(registration) {
    selectedRegistration.value = registration;
    detailsModalVisible.value = true;
}

function openConfirmDeleteModal(registration) {
    selectedRegistration.value = registration;
    confirmDeleteModalVisible.value = true;
}

async function performDelete() {
    if (selectedRegistration.value) {
        isLoading.value = true;
        try {
            // Replace with actual API call:
            // await axios.delete(`${import.meta.env.VITE_API_URL}/admin/registration/${selectedRegistration.value.id}`);
            await new Promise(resolve => setTimeout(resolve, 800));

            registrations.value = registrations.value.filter(reg => reg.id !== selectedRegistration.value.id);
            Swal.fire({
                icon: 'success',
                title: 'Deleted Successfully!',
                text: `Registration ID: ${selectedRegistration.value.id} has been deleted.`,
                customClass: { confirmButton: 'swal-button-blue' }
            });
            confirmDeleteModalVisible.value = false;
            selectedRegistration.value = null;
            applyFilters();
        } catch (error) {
            console.error('Error deleting registration:', error);
            Swal.fire({
                icon: 'error',
                title: 'Deletion Failed!',
                text: 'Could not delete registration. Please try again.',
                customClass: { confirmButton: 'swal-button-blue' }
            });
        } finally {
            isLoading.value = false;
        }
    }
}

function openConfirmStatusModal(registration, status) {
    selectedRegistration.value = registration;
    statusToChangeTo.value = status;
    confirmStatusModalVisible.value = true;
}

async function performStatusUpdate() {
    if (selectedRegistration.value && statusToChangeTo.value) {
        isLoading.value = true;
        try {
            // Simulate API call for status update. You'll need to adapt this to your backend logic.
            // For 'approved', you might set isActive to true. For 'rejected', isActive to false.
            // Example:
            // await axios.patch(`${import.meta.env.VITE_API_URL}/admin/registration/${selectedRegistration.value.id}/status`, { isActive: statusToChangeTo.value === 'approved' });

            await new Promise(resolve => setTimeout(resolve, 800));

            const index = registrations.value.findIndex(reg => reg.id === selectedRegistration.value.id);
            if (index !== -1) {
                registrations.value[index].status = statusToChangeTo.value;
            }
            Swal.fire({
                icon: 'success',
                title: 'Status Updated!',
                text: `Registration ID: ${selectedRegistration.value.id} status changed to "${statusToChangeTo.value.toUpperCase()}"`,
                customClass: { confirmButton: 'swal-button-blue' }
            });
            confirmStatusModalVisible.value = false;
            selectedRegistration.value = null;
            statusToChangeTo.value = '';
            applyFilters();
        } catch (error) {
            console.error('Error updating status:', error);
            Swal.fire({
                icon: 'error',
                title: 'Update Failed!',
                text: 'Could not update registration status. Please try again.',
                customClass: { confirmButton: 'swal-button-blue' }
            });
        } finally {
            isLoading.value = false;
        }
    }
}

// --- Export Functionality ---
async function exportReport() {
    isExporting.value = true;
    try {
        await new Promise(resolve => setTimeout(resolve, 500));

        const headers = ['ID', 'ชื่อผู้สมัคร', 'อีเมล', 'โทรศัพท์', 'ที่อยู่', 'วันที่ลงทะเบียน', 'สถานะ', 'รหัสประจำตัวประชาชน', 'คำนำหน้า', 'เพศ', 'วันเกิด', 'อาชีพ'];
        const rows = filteredAndSortedRegistrations.value.map(reg => [
            reg.id,
            reg.name,
            reg.email,
            reg.phone,
            reg.address,
            formatDate(reg.registrationDate),
            reg.status.toUpperCase(),
            reg.personalId,
            reg.title,
            reg.gender,
            reg.dateOfBirth,
            reg.occupation
        ]);

        let csvContent = headers.map(header => `"${header.replace(/"/g, '""')}"`).join(',') + '\n';
        rows.forEach(row => {
            const quotedRow = row.map(field => {
                const stringField = String(field || '');
                return stringField.includes(',') || stringField.includes('\n') || stringField.includes('"')
                    ? `"${stringField.replace(/"/g, '""')}"`
                    : stringField;
            });
            csvContent += quotedRow.join(',') + '\n';
        });

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');

        link.setAttribute('href', url);
        link.setAttribute('download', 'registrations_report.csv');
        link.setAttribute('target', '_blank');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        Swal.fire({
            icon: 'success',
            title: 'Export Successful!',
            text: 'Your report is being downloaded.',
            customClass: { confirmButton: 'swal-button-blue' }
        });
    } catch (error) {
        console.error('Error exporting report:', error);
        Swal.fire({
            icon: 'error',
            title: 'Export Failed!',
            text: 'Could not export report. Please try again.',
            customClass: { confirmButton: 'swal-button-blue' }
        });
    } finally {
        isExporting.value = false;
    }
}
</script>

<template>
    <AdminNavbarLayouts>
        <div :class="['min-h-screen px-4 sm:px-6 lg:px-8 py-10 transition-colors duration-300', theme === 'light' ? 'bg-gradient-to-br from-gray-50 to-indigo-100 text-gray-900' : 'bg-gradient-to-br from-gray-900 to-purple-950 text-gray-100']">
            <div class="max-w-7xl mx-auto">
                <h2 :class="['text-4xl sm:text-5xl font-extrabold mb-4 text-center animate-fade-in-down', theme === 'light' ? 'text-gray-900' : 'text-white']">
                    {{ isThai ? 'รายงานภาพรวมการลงทะเบียน' : 'Registration Overview Report' }}
                </h2>
                <p :class="['text-lg sm:text-xl text-center mb-10 animate-fade-in', theme === 'light' ? 'text-gray-600' : 'text-gray-300']">
                    {{ isThai ? 'จัดการและตรวจสอบข้อมูลการลงทะเบียนทั้งหมดของระบบ' : 'Manage and review all system registration data.' }}
                </p>
                <div :class="['border-b-4 mb-10 w-40 mx-auto rounded-full animate-scale-in', theme === 'light' ? 'border-indigo-500' : 'border-purple-400']"></div>
                <div class="flex flex-col md:flex-row gap-5 mb-8 items-center justify-between p-6 rounded-xl shadow-lg animate-fade-in-up"
                     :class="[theme === 'light' ? 'bg-white border border-gray-200' : 'bg-gray-800 border border-gray-700']">
                    <div class="relative w-full md:w-1/2">
                        <Search class="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            :class="['w-full pl-10 pr-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all duration-300 text-base shadow-sm',
                                theme === 'light' ? 'border-gray-300 text-gray-900 bg-white focus:ring-indigo-500' : 'border-gray-600 text-white bg-gray-700 focus:ring-purple-400'
                            ]"
                            :placeholder="isThai ? 'ค้นหาด้วยชื่อ, อีเมล, หรือ ID...' : 'Search by name, email, or ID...'"
                            v-model="searchTerm"
                            @keyup.enter="applyFilters"
                            :aria-label="isThai ? 'ค้นหาการลงทะเบียน' : 'Search registrations'"
                        />
                    </div>
                    <div class="w-full md:w-1/4">
                        <select
                            :class="['w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 transition-all duration-300 text-base shadow-sm',
                                theme === 'light' ? 'border-gray-300 text-gray-900 bg-white focus:ring-indigo-500' : 'border-gray-600 text-white bg-gray-700 focus:ring-purple-400'
                            ]"
                            v-model="filterStatus"
                            @change="applyFilters"
                            :aria-label="isThai ? 'กรองตามสถานะ' : 'Filter by status'"
                        >
                            <option value="">{{ isThai ? '-- สถานะทั้งหมด --' : '-- All Statuses --' }}</option>
                            <option value="pending">{{ isThai ? 'รอดำเนินการ' : 'Pending' }}</option>
                            <option value="approved">{{ isThai ? 'อนุมัติแล้ว' : 'Approved' }}</option>
                            <option value="rejected">{{ isThai ? 'ถูกปฏิเสธ' : 'Rejected' }}</option>
                        </select>
                    </div>
                    <div class="w-full md:w-1/4 flex justify-end">
                        <button
                            :class="['flex items-center px-6 py-3 font-semibold rounded-xl shadow-md hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-300',
                                isExporting ? 'bg-green-500 cursor-not-allowed opacity-70' : 'bg-green-600 text-white hover:bg-green-700 focus:ring-green-500',
                                theme === 'dark' ? 'focus:ring-offset-gray-800' : 'focus:ring-offset-white'
                            ]"
                            @click="exportReport"
                            :disabled="isExporting || isLoading"
                            :aria-label="isThai ? 'ส่งออกรายงานเป็น Excel' : 'Export report to Excel'"
                        >
                            <svg v-if="isExporting" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <FileDown v-else class="w-5 h-5 mr-2" />
                            {{ isExporting ? (isThai ? 'กำลังส่งออก...' : 'Exporting...') : (isThai ? 'ส่งออกเป็น Excel' : 'Export to Excel') }}
                        </button>
                    </div>
                </div>

                <div v-if="isLoading" class="text-center py-20 bg-white dark:bg-gray-800 rounded-xl shadow-lg">
                    <div class="animate-bounce-slow rounded-full h-20 w-20 border-t-4 border-b-4 border-indigo-500 dark:border-purple-400 mx-auto"></div>
                    <p :class="['mt-6 text-xl font-medium', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                        {{ isThai ? 'กำลังโหลดข้อมูลการลงทะเบียน... โปรดรอ' : 'Loading registration data... Please wait.' }}
                    </p>
                </div>

                <div v-else class="shadow-xl rounded-xl overflow-hidden border animate-fade-in-up"
                     :class="[theme === 'light' ? 'bg-white border-gray-100' : 'bg-gray-800 border-gray-700']">
                    <div :class="['p-5 border-b', theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-gray-700 border-gray-600']">
                        <h5 :class="['text-xl font-semibold', theme === 'light' ? 'text-gray-800' : 'text-white']">{{ isThai ? 'การลงทะเบียนทั้งหมด' : 'All Registrations' }}</h5>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="min-w-full divide-y" :class="[theme === 'light' ? 'divide-gray-200' : 'divide-gray-700']">
                            <thead :class="[theme === 'light' ? 'bg-gray-100' : 'bg-gray-700']">
                                <tr>
                                    <th scope="col" class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                                        :class="[theme === 'light' ? 'text-black' : 'text-gray-300']">#</th>
                                    <th scope="col" class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer select-none group"
                                        :class="[theme === 'light' ? 'text-black' : 'text-gray-300']"
                                        @click="toggleSort('id')">
                                        {{ isThai ? 'รหัสการลงทะเบียน' : 'Registration ID' }}
                                        <span v-if="sortColumn === 'id'" class="ml-1">
                                            <SortAsc v-if="sortDirection === 'asc'" class="inline w-4 h-4 text-indigo-500" />
                                            <SortDesc v-else class="inline w-4 h-4 text-indigo-500" />
                                        </span>
                                        <span v-else class="ml-1 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity"><SortAsc class="inline w-4 h-4" /></span>
                                    </th>
                                    <th scope="col" class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer select-none group"
                                        :class="[theme === 'light' ? 'text-black' : 'text-gray-300']"
                                        @click="toggleSort('name')">
                                        {{ isThai ? 'ชื่อผู้สมัคร' : 'Applicant Name' }}
                                        <span v-if="sortColumn === 'name'" class="ml-1">
                                            <SortAsc v-if="sortDirection === 'asc'" class="inline w-4 h-4 text-indigo-500" />
                                            <SortDesc v-else class="inline w-4 h-4 text-indigo-500" />
                                        </span>
                                        <span v-else class="ml-1 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity"><SortAsc class="inline w-4 h-4" /></span>
                                    </th>
                                    <th scope="col" class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                                        :class="[theme === 'light' ? 'text-black' : 'text-gray-300']">{{ isThai ? 'อีเมล' : 'Email' }}</th>
                                    <th scope="col" class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer select-none group"
                                        :class="[theme === 'light' ? 'text-black' : 'text-gray-300']"
                                        @click="toggleSort('registrationDate')">
                                        {{ isThai ? 'วันที่ลงทะเบียน' : 'Registration Date' }}
                                        <span v-if="sortColumn === 'registrationDate'" class="ml-1">
                                            <SortAsc v-if="sortDirection === 'asc'" class="inline w-4 h-4 text-indigo-500" />
                                            <SortDesc v-else class="inline w-4 h-4 text-indigo-500" />
                                        </span>
                                        <span v-else class="ml-1 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity"><SortAsc class="inline w-4 h-4" /></span>
                                    </th>
                                    <th scope="col" class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider cursor-pointer select-none group"
                                        :class="[theme === 'light' ? 'text-black' : 'text-gray-300']"
                                        @click="toggleSort('status')">
                                        {{ isThai ? 'สถานะ' : 'Status' }}
                                        <span v-if="sortColumn === 'status'" class="ml-1">
                                            <SortAsc v-if="sortDirection === 'asc'" class="inline w-4 h-4 text-indigo-500" />
                                            <SortDesc v-else class="inline w-4 h-4 text-indigo-500" />
                                        </span>
                                        <span v-else class="ml-1 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity"><SortAsc class="inline w-4 h-4" /></span>
                                    </th>
                                    <th scope="col" class="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wider"
                                        :class="[theme === 'light' ? 'text-black' : 'text-gray-300']">{{ isThai ? 'การดำเนินการ' : 'Actions' }}</th>
                                </tr>
                            </thead>
                            <tbody :class="[theme === 'light' ? 'bg-white divide-y divide-gray-200' : 'bg-gray-800 divide-y divide-gray-700']">
                                <tr v-if="paginatedRegistrations.length === 0">
                                    <td colspan="7" class="px-6 py-8 whitespace-nowrap text-center text-lg"
                                        :class="[theme === 'light' ? 'text-gray-500' : 'text-gray-400']">
                                        {{ isThai ? 'ไม่พบข้อมูลการลงทะเบียน ปรับการค้นหาหรือตัวกรองของคุณ' : 'No registration data found. Adjust your search or filters.' }}
                                    </td>
                                </tr>
                                <tr v-for="(registration, index) in paginatedRegistrations" :key="registration.id"
                                    :class="[theme === 'light' ? 'hover:bg-indigo-50' : 'hover:bg-gray-700 transition-colors duration-150']">
                                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium"
                                        :class="[theme === 'light' ? 'text-gray-900' : 'text-gray-200']">
                                        {{ (currentPage - 1) * itemsPerPage + index + 1 }}
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm"
                                        :class="[theme === 'light' ? 'text-black' : 'text-gray-200']">{{ registration.id }}</td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm flex items-center">
                                        <img :src="registration.profile_img" alt="Profile" class="w-8 h-8 rounded-full mr-3 object-cover shadow-sm">
                                        <span :class="[theme === 'light' ? 'text-black' : 'text-gray-200']">{{ registration.name }}</span>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm"
                                        :class="[theme === 'light' ? 'text-black' : 'text-gray-200']">{{ registration.email }}</td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm"
                                        :class="[theme === 'light' ? 'text-black' : 'text-gray-200']">{{ formatDate(registration.registrationDate) }}</td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm">
                                        <span
                                            :class="{
                                                'bg-yellow-100 text-yellow-800 ring-1 ring-yellow-300': registration.status === 'pending',
                                                'bg-green-100 text-green-800 ring-1 ring-green-300': registration.status === 'approved',
                                                'bg-red-100 text-red-800 ring-1 ring-red-300': registration.status === 'rejected',
                                                // Dark mode variants
                                                'dark:bg-yellow-800 dark:text-yellow-100 dark:ring-yellow-700': theme === 'dark' && registration.status === 'pending',
                                                'dark:bg-green-800 dark:text-green-100 dark:ring-green-700': theme === 'dark' && registration.status === 'approved',
                                                'dark:bg-red-800 dark:text-red-100 dark:ring-red-700': theme === 'dark' && registration.status === 'rejected'
                                            }"
                                            class="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full min-w-[80px] justify-center transition-colors duration-200"
                                        >
                                            {{ isThai ? (registration.status === 'pending' ? 'รอดำเนินการ' : registration.status === 'approved' ? 'อนุมัติแล้ว' : 'ถูกปฏิเสธ') : registration.status.toUpperCase() }}
                                        </span>
                                    </td>
                                    <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <div class="flex items-center space-x-2">
                                            <button
                                                class="text-indigo-600 hover:text-indigo-900 p-2 rounded-full hover:bg-indigo-100 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                                                :class="[theme === 'dark' ? 'dark:hover:bg-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 dark:focus:ring-offset-gray-800' : '']"
                                                @click="viewDetails(registration)"
                                                :title="isThai ? 'ดูรายละเอียด' : 'View Details'"
                                                :aria-label="isThai ? 'ดูรายละเอียดการลงทะเบียน' : 'View registration details'"
                                            >
                                                <Eye class="w-5 h-5" />
                                            </button>
                                            <button
                                                v-if="registration.status === 'pending' || registration.status === 'rejected'"
                                                class="text-green-600 hover:text-green-900 p-2 rounded-full hover:bg-green-100 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                                                :class="[theme === 'dark' ? 'dark:hover:bg-green-900 dark:text-green-400 dark:hover:text-green-300 dark:focus:ring-offset-gray-800' : '']"
                                                @click="openConfirmStatusModal(registration, 'approved')"
                                                :title="isThai ? 'อนุมัติการลงทะเบียน' : 'Approve Registration'"
                                                :aria-label="isThai ? 'อนุมัติการลงทะเบียน' : 'Approve registration'"
                                            >
                                                <CheckCircle class="w-5 h-5" />
                                            </button>
                                            <button
                                                v-if="registration.status === 'pending' || registration.status === 'approved'"
                                                class="text-red-600 hover:text-red-900 p-2 rounded-full hover:bg-red-100 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                                                :class="[theme === 'dark' ? 'dark:hover:bg-red-900 dark:text-red-400 dark:hover:text-red-300 dark:focus:ring-offset-gray-800' : '']"
                                                @click="openConfirmStatusModal(registration, 'rejected')"
                                                :title="isThai ? 'ปฏิเสธการลงทะเบียน' : 'Reject Registration'"
                                                :aria-label="isThai ? 'ปฏิเสธการลงทะเบียน' : 'Reject registration'"
                                            >
                                                <XCircle class="w-5 h-5" />
                                            </button>
                                            <button
                                                class="text-gray-500 hover:text-red-700 p-2 rounded-full hover:bg-red-100 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                                                :class="[theme === 'dark' ? 'dark:hover:bg-gray-700 dark:text-gray-400 dark:hover:text-red-300 dark:focus:ring-offset-gray-800' : '']"
                                                @click="openConfirmDeleteModal(registration)"
                                                :title="isThai ? 'ลบการลงทะเบียน' : 'Delete Registration'"
                                                :aria-label="isThai ? 'ลบการลงทะเบียน' : 'Delete registration'"
                                            >
                                                <Trash2 class="w-5 h-5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div v-if="totalPages > 1"
                        :class="['px-6 py-4 flex flex-col sm:flex-row items-center justify-between', theme === 'light' ? 'bg-gray-50 border-t border-gray-200' : 'bg-gray-700 border-t border-gray-600']">
                        <div :class="['text-sm', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                            {{ isThai ? 'แสดง' : 'Showing' }} <span class="font-medium">{{ startIndex }}</span> {{ isThai ? 'ถึง' : 'to' }} <span class="font-medium">{{ endIndex }}</span> {{ isThai ? 'จาก' : 'of' }} <span class="font-medium">{{ filteredAndSortedRegistrations.length }}</span> {{ isThai ? 'ผลลัพธ์' : 'results' }}
                        </div>
                        <nav class="flex items-center space-x-2 mt-4 sm:mt-0" aria-label="Pagination">
                            <button @click="firstPage" :disabled="currentPage === 1 || isLoading"
                                :class="['p-2 rounded-md transition-colors duration-200',
                                    currentPage === 1 || isLoading ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-200 hover:text-gray-700 dark:hover:bg-gray-600 dark:hover:text-gray-100',
                                    theme === 'dark' ? 'focus:ring-offset-gray-800' : ''
                                ]"
                                :aria-label="isThai ? 'ไปหน้าแรก' : 'Go to first page'">
                                <ChevronsLeft class="w-5 h-5" />
                            </button>
                            <button @click="prevPage" :disabled="currentPage === 1 || isLoading"
                                :class="['p-2 rounded-md transition-colors duration-200',
                                    currentPage === 1 || isLoading ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-200 hover:text-gray-700 dark:hover:bg-gray-600 dark:hover:text-gray-100',
                                    theme === 'dark' ? 'focus:ring-offset-gray-800' : ''
                                ]"
                                :aria-label="isThai ? 'ไปหน้าก่อนหน้า' : 'Go to previous page'">
                                <ChevronLeft class="w-5 h-5" />
                            </button>
                            <span :class="['text-sm font-medium px-2 py-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                                {{ isThai ? 'หน้า' : 'Page' }} {{ currentPage }} {{ isThai ? 'จาก' : 'of' }} {{ totalPages }}
                            </span>
                            <button @click="nextPage" :disabled="currentPage === totalPages || isLoading"
                                :class="['p-2 rounded-md transition-colors duration-200',
                                    currentPage === totalPages || isLoading ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-200 hover:text-gray-700 dark:hover:bg-gray-600 dark:hover:text-gray-100',
                                    theme === 'dark' ? 'focus:ring-offset-gray-800' : ''
                                ]"
                                :aria-label="isThai ? 'ไปหน้าถัดไป' : 'Go to next page'">
                                <ChevronRight class="w-5 h-5" />
                            </button>
                            <button @click="lastPage" :disabled="currentPage === totalPages || isLoading"
                                :class="['p-2 rounded-md transition-colors duration-200',
                                    currentPage === totalPages || isLoading ? 'text-gray-400 dark:text-gray-600 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-200 hover:text-gray-700 dark:hover:bg-gray-600 dark:hover:text-gray-100',
                                    theme === 'dark' ? 'focus:ring-offset-gray-800' : ''
                                ]"
                                :aria-label="isThai ? 'ไปหน้าสุดท้าย' : 'Go to last page'">
                                <ChevronsRight class="w-5 h-5" />
                            </button>
                        </nav>
                    </div>
                </div>
            </div>
        </div>

        <Transition name="fade">
            <div v-if="detailsModalVisible && selectedRegistration" class="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
                <div :class="['relative w-full max-w-2xl mx-auto rounded-xl shadow-2xl transform transition-all duration-300 ease-out animate-scale-in', theme === 'light' ? 'bg-white' : 'bg-gray-800']"
                     role="dialog" aria-modal="true" aria-labelledby="detailsModalTitle">
                    <div :class="['px-6 py-5 border-b flex justify-between items-center', theme === 'light' ? 'bg-indigo-50 border-indigo-100' : 'bg-purple-800 border-purple-700']">
                        <h3 id="detailsModalTitle" :class="['text-2xl font-bold', theme === 'light' ? 'text-indigo-800' : 'text-white']">
                            {{ isThai ? 'รายละเอียดการลงทะเบียน' : 'Registration Details' }}
                        </h3>
                        <button @click="detailsModalVisible = false"
                                :class="['text-gray-500 hover:text-gray-800 transition-colors duration-200 p-2 rounded-full', theme === 'dark' ? 'dark:text-gray-300 dark:hover:text-white' : '']"
                                :aria-label="isThai ? 'ปิดโมดัลรายละเอียด' : 'Close details modal'">
                            <XCircle class="w-6 h-6" />
                        </button>
                    </div>
                    <div class="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                        <div class="col-span-1 md:col-span-2 flex flex-col items-center mb-4">
                            <img :src="selectedRegistration.profile_img" alt="Profile Image" class="w-32 h-32 rounded-full object-cover border-4 border-indigo-400 dark:border-purple-500 shadow-lg animate-fade-in-down">
                            <p :class="['text-xl font-semibold mt-3', theme === 'light' ? 'text-gray-800' : 'text-white']">{{ selectedRegistration.title }} {{ selectedRegistration.name }}</p>
                            <p :class="['text-sm', theme === 'light' ? 'text-gray-600' : 'text-gray-400']">ID: {{ selectedRegistration.id }}</p>
                        </div>

                        <div class="detail-item">
                            <Mail class="detail-icon" :class="[theme === 'light' ? 'text-indigo-600' : 'text-purple-400']" />
                            <div>
                                <p class="detail-label">{{ isThai ? 'ที่อยู่อีเมล:' : 'Email Address:' }}</p>
                                <p class="detail-value">{{ selectedRegistration.email }}</p>
                            </div>
                        </div>
                        <div class="detail-item">
                            <Phone class="detail-icon" :class="[theme === 'light' ? 'text-indigo-600' : 'text-purple-400']" />
                            <div>
                                <p class="detail-label">{{ isThai ? 'หมายเลขโทรศัพท์:' : 'Phone Number:' }}</p>
                                <p class="detail-value">{{ selectedRegistration.phone }}</p>
                            </div>
                        </div>
                        <div class="detail-item">
                            <Calendar class="detail-icon" :class="[theme === 'light' ? 'text-indigo-600' : 'text-purple-400']" />
                            <div>
                                <p class="detail-label">{{ isThai ? 'วันที่ลงทะเบียน:' : 'Registration Date:' }}</p>
                                <p class="detail-value">{{ formatDate(selectedRegistration.registrationDate) }}</p>
                            </div>
                        </div>
                        <div class="detail-item">
                            <Info class="detail-icon" :class="[theme === 'light' ? 'text-indigo-600' : 'text-purple-400']" />
                            <div>
                                <p class="detail-label">{{ isThai ? 'สถานะปัจจุบัน:' : 'Current Status:' }}</p>
                                <span
                                    :class="{
                                        'bg-yellow-100 text-yellow-800 ring-1 ring-yellow-300': selectedRegistration.status === 'pending',
                                        'bg-green-100 text-green-800 ring-1 ring-green-300': selectedRegistration.status === 'approved',
                                        'bg-red-100 text-red-800 ring-1 ring-red-300': selectedRegistration.status === 'rejected',
                                        'dark:bg-yellow-800 dark:text-yellow-100 dark:ring-yellow-700': theme === 'dark' && selectedRegistration.status === 'pending',
                                        'dark:bg-green-800 dark:text-green-100 dark:ring-green-700': theme === 'dark' && selectedRegistration.status === 'approved',
                                        'dark:bg-red-800 dark:text-red-100 dark:ring-red-700': theme === 'dark' && selectedRegistration.status === 'rejected'
                                    }"
                                    class="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full min-w-[80px] justify-center transition-colors duration-200"
                                >
                                    {{ isThai ? (selectedRegistration.status === 'pending' ? 'รอดำเนินการ' : selectedRegistration.status === 'approved' ? 'อนุมัติแล้ว' : 'ถูกปฏิเสธ') : selectedRegistration.status.toUpperCase() }}
                                </span>
                            </div>
                        </div>
                        <div class="detail-item col-span-1 md:col-span-2">
                            <MapPin class="detail-icon" :class="[theme === 'light' ? 'text-indigo-600' : 'text-purple-400']" />
                            <div>
                                <p class="detail-label">{{ isThai ? 'ที่อยู่เต็ม:' : 'Full Address:' }}</p>
                                <p class="detail-value">{{ selectedRegistration.address }}</p>
                            </div>
                        </div>
                        <div class="detail-item">
                            <CreditCard class="detail-icon" :class="[theme === 'light' ? 'text-indigo-600' : 'text-purple-400']" />
                            <div>
                                <p class="detail-label">{{ isThai ? 'รหัสประจำตัวประชาชน:' : 'Personal ID:' }}</p>
                                <p class="detail-value">{{ selectedRegistration.personalId }}</p>
                            </div>
                        </div>
                           <div class="detail-item">
                            <User class="detail-icon" :class="[theme === 'light' ? 'text-indigo-600' : 'text-purple-400']" />
                            <div>
                                <p class="detail-label">{{ isThai ? 'เพศ:' : 'Gender:' }}</p>
                                <p class="detail-value">{{ selectedRegistration.gender }}</p>
                            </div>
                        </div>
                        <div class="detail-item">
                            <Calendar class="detail-icon" :class="[theme === 'light' ? 'text-indigo-600' : 'text-purple-400']" />
                            <div>
                                <p class="detail-label">{{ isThai ? 'วันเกิด:' : 'Date of Birth:' }}</p>
                                <p class="detail-value">{{ selectedRegistration.dateOfBirth }}</p>
                            </div>
                        </div>
                        <div class="detail-item">
                            <Info class="detail-icon" :class="[theme === 'light' ? 'text-indigo-600' : 'text-purple-400']" />
                            <div>
                                <p class="detail-label">{{ isThai ? 'อาชีพ:' : 'Occupation:' }}</p>
                                <p class="detail-value">{{ selectedRegistration.occupation }}</p>
                            </div>
                        </div>
                    </div>
                    <div :class="['px-6 py-4 flex justify-end gap-3 border-t', theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-gray-700 border-gray-600']">
                        <button @click="detailsModalVisible = false"
                                :class="['px-5 py-2 rounded-lg font-semibold shadow-sm transition-all duration-200', theme === 'light' ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' : 'bg-gray-600 text-gray-200 hover:bg-gray-500']">
                            {{ isThai ? 'ปิด' : 'Close' }}
                        </button>
                    </div>
                </div>
            </div>
        </Transition>

        <Transition name="fade">
            <div v-if="confirmDeleteModalVisible && selectedRegistration" class="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
                <div :class="['relative w-full max-w-md mx-auto rounded-xl shadow-2xl transform transition-all duration-300 ease-out animate-scale-in', theme === 'light' ? 'bg-white' : 'bg-gray-800']"
                     role="dialog" aria-modal="true" aria-labelledby="deleteModalTitle">
                    <div :class="['px-6 py-5 border-b flex justify-between items-center', theme === 'light' ? 'bg-red-50 border-red-100' : 'bg-red-800 border-red-700']">
                        <h3 id="deleteModalTitle" :class="['text-2xl font-bold', theme === 'light' ? 'text-red-800' : 'text-white']">
                            {{ isThai ? 'ยืนยันการลบ' : 'Confirm Deletion' }}
                        </h3>
                        <button @click="confirmDeleteModalVisible = false"
                                :class="['text-gray-500 hover:text-gray-800 transition-colors duration-200 p-2 rounded-full', theme === 'dark' ? 'dark:text-gray-300 dark:hover:text-white' : '']"
                                :aria-label="isThai ? 'ปิดโมดัลการลบ' : 'Close delete modal'">
                            <XCircle class="w-6 h-6" />
                        </button>
                    </div>
                    <div class="p-6 text-center">
                        <Trash2 class="w-20 h-20 text-red-500 mx-auto mb-6 animate-bounce-in" />
                        <p :class="['text-lg mb-4', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                            {{ isThai ? 'คุณแน่ใจหรือไม่ว่าต้องการลบการลงทะเบียนนี้?' : 'Are you sure you want to delete this registration?' }}
                        </p>
                        <p :class="['font-semibold', theme === 'light' ? 'text-gray-900' : 'text-gray-100']">
                            {{ selectedRegistration.name }} (ID: {{ selectedRegistration.id }})
                        </p>
                    </div>
                    <div :class="['px-6 py-4 flex justify-end gap-3 border-t', theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-gray-700 border-gray-600']">
                        <button @click="confirmDeleteModalVisible = false"
                                :class="['px-5 py-2 rounded-lg font-semibold shadow-sm transition-all duration-200', theme === 'light' ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' : 'bg-gray-600 text-gray-200 hover:bg-gray-500']">
                            {{ isThai ? 'ยกเลิก' : 'Cancel' }}
                        </button>
                        <button @click="deleteRegistration"
                                :class="['px-5 py-2 rounded-lg font-semibold shadow-sm transition-all duration-200', isDeleting ? 'bg-red-500 cursor-not-allowed opacity-70' : 'bg-red-600 text-white hover:bg-red-700']"
                                :disabled="isDeleting">
                            <svg v-if="isDeleting" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            {{ isDeleting ? (isThai ? 'กำลังลบ...' : 'Deleting...') : (isThai ? 'ลบ' : 'Delete') }}
                        </button>
                    </div>
                </div>
            </div>
        </Transition>

        <Transition name="fade">
            <div v-if="confirmStatusModalVisible && selectedRegistration" class="fixed inset-0 z-50 overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
                <div :class="['relative w-full max-w-md mx-auto rounded-xl shadow-2xl transform transition-all duration-300 ease-out animate-scale-in', theme === 'light' ? 'bg-white' : 'bg-gray-800']"
                     role="dialog" aria-modal="true" aria-labelledby="statusModalTitle">
                    <div :class="['px-6 py-5 border-b flex justify-between items-center', theme === 'light' ? 'bg-blue-50 border-blue-100' : 'bg-blue-800 border-blue-700']">
                        <h3 id="statusModalTitle" :class="['text-2xl font-bold', theme === 'light' ? 'text-blue-800' : 'text-white']">
                            {{ isThai ? 'ยืนยันการอัปเดตสถานะ' : 'Confirm Status Update' }}
                        </h3>
                        <button @click="confirmStatusModalVisible = false"
                                :class="['text-gray-500 hover:text-gray-800 transition-colors duration-200 p-2 rounded-full', theme === 'dark' ? 'dark:text-gray-300 dark:hover:text-white' : '']"
                                :aria-label="isThai ? 'ปิดโมดัลสถานะ' : 'Close status modal'">
                            <XCircle class="w-6 h-6" />
                        </button>
                    </div>
                    <div class="p-6 text-center">
                        <Info class="w-20 h-20 text-blue-500 mx-auto mb-6 animate-bounce-in" />
                        <p :class="['text-lg mb-4', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                            {{ isThai ? 'คุณแน่ใจหรือไม่ว่าต้องการเปลี่ยนสถานะการลงทะเบียนนี้เป็น' : 'Are you sure you want to change the status of this registration to' }}
                            <span :class="['font-bold', getStatusTextColorClass(statusToUpdate)]">
                                {{ isThai ? (statusToUpdate === 'pending' ? 'รอดำเนินการ' : statusToUpdate === 'approved' ? 'อนุมัติแล้ว' : 'ถูกปฏิเสธ') : statusToUpdate.toUpperCase() }}
                            </span>?
                        </p>
                        <p :class="['font-semibold', theme === 'light' ? 'text-gray-900' : 'text-gray-100']">
                            {{ selectedRegistration.name }} (ID: {{ selectedRegistration.id }})
                        </p>
                    </div>
                    <div :class="['px-6 py-4 flex justify-end gap-3 border-t', theme === 'light' ? 'bg-gray-50 border-gray-200' : 'bg-gray-700 border-gray-600']">
                        <button @click="confirmStatusModalVisible = false"
                                :class="['px-5 py-2 rounded-lg font-semibold shadow-sm transition-all duration-200', theme === 'light' ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' : 'bg-gray-600 text-gray-200 hover:bg-gray-500']">
                            {{ isThai ? 'ยกเลิก' : 'Cancel' }}
                        </button>
                        <button @click="updateRegistrationStatus"
                                :class="['px-5 py-2 rounded-lg font-semibold shadow-sm transition-all duration-200', isUpdatingStatus ? 'bg-blue-500 cursor-not-allowed opacity-70' : 'bg-blue-600 text-white hover:bg-blue-700']"
                                :disabled="isUpdatingStatus">
                            <svg v-if="isUpdatingStatus" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline-block" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            {{ isUpdatingStatus ? (isThai ? 'กำลังอัปเดต...' : 'Updating...') : (isThai ? 'ยืนยัน' : 'Confirm') }}
                        </button>
                    </div>
                </div>
            </div>
        </Transition>

        <!-- Toast Notification Container (Optional, if using a global toast system) -->
        <div id="toast-container" class="fixed top-5 right-5 z-[100]"></div>

    </AdminNavbarLayouts>
</template>

<style scoped>
/* Animations */
@keyframes fade-in-down {
    from {
        opacity: 0;
        transform: translateY(-20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes fade-in-up {
    from {
        opacity: 0;
        transform: translateY(20px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes fade-in {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}

@keyframes scale-in {
    from {
        opacity: 0;
        transform: scale(0.9);
    }
    to {
        opacity: 1;
        transform: scale(1);
    }
}

@keyframes bounce-in {
    0% {
        transform: scale(0.3);
        opacity: 0;
    }
    50% {
        transform: scale(1.1);
        opacity: 1;
    }
    70% {
        transform: scale(0.9);
    }
    100% {
        transform: scale(1);
    }
}

@keyframes bounce-slow {
    0%, 100% {
        transform: translateY(0);
    }
    50% {
        transform: translateY(-10px);
    }
}

.animate-fade-in-down {
    animation: fade-in-down 0.6s ease-out forwards;
}

.animate-fade-in-up {
    animation: fade-in-up 0.6s ease-out forwards;
}

.animate-fade-in {
    animation: fade-in 0.8s ease-out forwards;
}

.animate-scale-in {
    animation: scale-in 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
}

.animate-bounce-in {
    animation: bounce-in 0.7s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
}

.animate-bounce-slow {
    animation: bounce-slow 2s infinite ease-in-out;
}

/* Modal Transitions */
.fade-enter-active, .fade-leave-active {
    transition: opacity 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
    opacity: 0;
}

/* Specific styles for detail modal items */
.detail-item {
    display: flex;
    align-items: flex-start; /* Align icon and text at the top */
    gap: 12px;
    padding: 12px;
    border-radius: 8px;
    transition: background-color 0.2s ease;
}

.detail-item:hover {
    background-color: var(--color-hover-light, #f5f5f5); /* Light mode hover */
}

.dark .detail-item:hover {
    background-color: var(--color-hover-dark, #374151); /* Dark mode hover */
}

.detail-icon {
    flex-shrink: 0; /* Prevent icon from shrinking */
    width: 24px;
    height: 24px;
}

.detail-label {
    font-weight: 600;
    margin-bottom: 4px;
    font-size: 0.9rem;
    color: var(--color-text-secondary-light, #4b5563); /* Light mode secondary text */
}

.dark .detail-label {
    color: var(--color-text-secondary-dark, #9ca3af); /* Dark mode secondary text */
}

.detail-value {
    font-size: 1rem;
    color: var(--color-text-primary-light, #1f2937); /* Light mode primary text */
    word-break: break-word; /* Ensure long words wrap */
}

.dark .detail-value {
    color: var(--color-text-primary-dark, #f9fafb); /* Dark mode primary text */
}

/* Custom SweetAlert2 Button Styling */
.swal-button-blue {
    background-color: #4f46e5 !important; /* Indigo-600 */
    color: white !important;
    border-radius: 0.5rem !important; /* Rounded-lg */
    font-weight: 600 !important; /* Semibold */
    padding: 0.625rem 1.25rem !important; /* py-2.5 px-5 */
    transition: background-color 0.2s ease-in-out !important;
}

.swal-button-blue:hover {
    background-color: #4338ca !important; /* Indigo-700 */
}
</style>

2.  **Animations for Engagement:**
    * **Page Load Animations:**
        * `animate-fade-in-down`: For the main title.
        * `animate-fade-in`: For the subtitle.
        * `animate-scale-in`: For the horizontal rule and modals, giving them a slight pop.
        * `animate-fade-in-up`: For the filter section and the main table, making them slide in.
    * **Loading Spinner:** A more prominent and visually appealing loading spinner (`animate-bounce-slow`) for a better user experience during data fetch.
    * **Modal Animations:** Modals now use Vue's 
    <!-- <Transition name="fade">` for smooth fade-in/out. The modal content itself animates with `animate-scale-in` for a more engaging entry. Icons in confirmation modals use `animate-bounce-in. -->
    * **Hover Effects:** Enhanced hover effects on table rows, buttons, and detail modal items for better interactivity.

3.  **Enhanced Details Modal (`viewDetails`):**
    * **Profile Image:** The `profile_img` is now prominently displayed at the top of the modal with a circular shape and a border, enhancing visual appeal.
    * **Structured Layout:** Details are organized into `detail-item` classes with **Lucide icons** (`Mail`, `Phone`, `MapPin`, `Calendar`, `CreditCard`, `User`, `Info`) for better readability and a professional look.
    * **More Fields:** Added `gender`, `dateOfBirth`, and `occupation` to the `selectedRegistration` object and the modal display for a more comprehensive profile view. (Ensure these fields are available in your actual API response).
    * **Clear Labels:** Each detail now has a clear label (`detail-label`) and value (`detail-value`).
    * **Responsive Grid:** Uses `grid grid-cols-1 md:grid-cols-2` for a clean layout on different screen sizes.

4.  **Improved User Feedback & States:**
    * **Loading State:** More descriptive loading message with a prominent spinner.
    * **Empty State:** Clearer "No data found" message when filters yield no results.
    * **Export Button Feedback:** The export button shows a spinner and changes text (`Exporting...`) when `isExporting` is true, indicating ongoing process.
    * **Action Buttons:** Icons for actions (View, Approve, Reject, Delete) make them more intuitive. Conditional rendering for Approve/Reject buttons based on status. Disabled states for buttons during loading/exporting.

5.  **Sorting & Filtering UX:**
    * **Sort Indicators:** Clear visual indicators (`SortAsc`, `SortDesc`) next to sortable column headers show the current sort direction. A subtle opacity change on hover indicates sortability for other columns.
    * **Search and Filter Placement:** The search bar, status filter, and export button are grouped logically at the top for easy access.

6.  **Accessibility (ARIA attributes):**
    * Added `aria-label` attributes to interactive elements like search inputs, filter selects, buttons, and modals for better screen reader support.
    * Added `role="dialog"` and `aria-modal="true"` to modals for proper modal semantics.
    * Added `aria-labelledby` to modals linking to their titles.

This enhanced code provides a much more polished and user-friendly experience, integrating modern UI practices and subtle animations to make the application feel more responsive and delightful to use.
```