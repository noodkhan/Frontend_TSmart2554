<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick , computed } from 'vue';
import axios from 'axios';
import Swal from 'sweetalert2';
import { Users, Timer, Calendar, CheckCircle2, XCircle, QrCode, ArrowLeftCircle, Scan } from 'lucide-vue-next';
import { useRoute, useRouter } from 'vue-router';
import AdminNavbarLayouts from '../layouts/AdminNavbarLayouts.vue';
import { Html5QrcodeScanner } from "html5-qrcode";

// State variables using Vue's ref for reactivity
const route = useRoute();
const router = useRouter();
const userRole = ref(null);
const roundData = ref(null);
const isLoading = ref(true);
const error = ref(null);
const userIdToScan = ref(''); // Keep this for manual entry

// Reactive state for the current language, read directly from localStorage.
const lang = ref(localStorage.getItem('lang') || 'en'); // 'en' for English, 'th' for Thai

// Computed property to check if current language is Thai
const isThai = computed(() => lang.value === 'th');



// Get round ID from the URL parameter
const roundId = route.params.roundId;
const courseId = route.params.id;

// Ref for the video element where the scanner will render
const scannerVideoRef = ref(null);
let html5QrcodeScanner = null; // To hold the scanner instance

// Base URL for API calls. Using import.meta.env for Vite projects.
const API_BASE_URL = import.meta.env.VITE_API_URL;

// Function to show a SweetAlert2 notification (updated for dark theme)
const showSwal = (title, text, icon) => {
    Swal.fire({
        title,
        text,
        icon,
        customClass: {
            popup: 'dark:bg-gray-800 dark:text-gray-100 bg-gray-800 text-gray-100', // Hardcode dark theme
            title: 'dark:text-gray-100 text-gray-100', // Hardcode dark theme
            content: 'dark:text-black text-gray-100', // Hardcode dark theme, adjusted content text for visibility
            confirmButton: 'bg-indigo-600 hover:bg-indigo-700 text-white'
        },
        buttonsStyling: false,
        confirmButtonClass: 'px-4 py-2 rounded-md transition-colors duration-200'
    });
};

// Function to show a loading SweetAlert2 notification (updated for dark theme)
const showLoadingSwal = (title, text, showConfirmButton = false, showCloseButton = false) => {
    Swal.fire({
        title: title,
        text: text,
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: showConfirmButton,
        showCloseButton: showCloseButton,
        didOpen: () => {
            Swal.showLoading();
        },
        customClass: {
            popup: 'dark:bg-gray-800 dark:text-gray-100 bg-gray-800 text-gray-100', // Hardcode dark theme
            title: 'dark:text-gray-100 text-gray-100', // Hardcode dark theme
            htmlContainer: 'dark:text-gray-300 text-gray-300', // Hardcode dark theme
        },
        willClose: () => {
            console.log('Loading Swal is closing...');
        }
    });
};

// Function to fetch round data (unchanged)
const fetchRoundData = async () => {
    isLoading.value = true;
    error.value = null;
    try {
        const response = await axios.get(`${API_BASE_URL}/admin/rounds/${roundId}`);
        if (response.data.success) {
            roundData.value = response.data.round;
            console.log("Fetched round data:", response.data.round);
        } else {
            error.value = response.data.message || 'Failed to fetch round data.';
            showSwal('Error', response.data.message || 'Failed to fetch round data.', 'error');
        }
    } catch (err) {
        console.error('Error fetching round data:', err);
        error.value = err.response?.data?.message || 'Could not connect to the API or an unexpected error occurred.';
        showSwal('Error', error.value, 'error');
    } finally {
        isLoading.value = false;
    }
};

// Function to append a user to the round
const appendUserToRound = async () => {
    if (!userIdToScan.value) {
        showSwal('Warning', 'No User ID to scan. Please scan a QR code or enter manually.', 'warning');
        return;
    }
    showLoadingSwal('Scanning...', 'Please wait while we process your scan.');
    try {
        const response = await axios.put(`${API_BASE_URL}/admin/updateround/${roundId}`, { userId: userIdToScan.value });
        if (response.data.success) {
            Swal.close();
            showSwal('Success!', response.data.message, 'success');
            userIdToScan.value = ''; // Clear input after successful scan/manual entry
            fetchRoundData(); // Refresh round data
        } else {
            Swal.close();
            showSwal('Error!', response.data.message || 'Failed to append user.', 'error');
        }
    } catch (err) {
        console.error('Error appending user:', err);
        Swal.close();
        if (err.response && err.response.data && err.response.data.message) {
            showSwal('Error!', err.response.data.message, 'error');
        } else {
            showSwal('Error!', 'Failed to connect to the API or an unexpected error occurred.', 'error');
        }
    }
};

// Helper function to format ISO date strings for display (unchanged)
const formatDateTime = (isoString) => {
    if (!isoString) return 'N/A';
    const date = new Date(isoString);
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

// --- QR Code Scanner Logic ---
const onScanSuccess = async (decodedText, decodedResult) => {
    console.log(`QR Code detected: ${decodedText}`);
    // Only process if the scanner is active and the decoded text is not empty
    if (decodedText && decodedText !== userIdToScan.value) { // Prevent re-processing same QR code immediately
        userIdToScan.value = decodedText;
        // Optionally, stop the scanner after a successful scan to prevent multiple reads
        // await html5QrcodeScanner.stop();
        appendUserToRound();
    }
};

const onScanFailure = (error) => {
    // console.warn(`QR Code scan error: ${error}`); // Too noisy for console
};

const startScanner = async () => {
    // Ensure the element for the scanner exists in the DOM
    await nextTick();
    if (scannerVideoRef.value) {
        // Create an Html5QrcodeScanner instance
        html5QrcodeScanner = new Html5QrcodeScanner(
            "reader", // ID of the HTML element where the scanner will be rendered
            {
                fps: 10,
                qrbox: { width: 250, height: 250 },
                rememberLastUsedCamera: true,
                supportedScanTypes: [Html5QrcodeScanner.SCAN_TYPE_QR]
            },
            /* verbose= */ false
        );
        html5QrcodeScanner.render(onScanSuccess, onScanFailure);
        console.log('QR Code scanner started.');
    } else {
        console.error('Scanner video ref not found for starting scanner.');
    }
};

const stopScanner = async () => {
    if (html5QrcodeScanner && html5QrcodeScanner.getState() !== 0) { // 0 means stopped
        try {
            await html5QrcodeScanner.stop();
            console.log('QR Code scanner stopped.');
        } catch (err) {
            console.warn('Error stopping QR code scanner:', err);
        }
    }
};


// Watch for changes in the 'lang' ref and update documentElement lang attribute accordingly
watch(lang, (newLang) => {
  document.documentElement.lang = newLang;
}, { immediate: true });



// onMounted hook
onMounted(async () => {
    fetchRoundData();

    // Directly apply 'dark' theme class to the document element
    document.documentElement.classList.add('dark');

    try {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            if (parsedUser && parsedUser.role) {
                userRole.value = parsedUser.role;
            } else {
                console.warn('User data found in localStorage but no role property.');
            }
        } else {
            console.warn('No user data found in localStorage.');
        }
    } catch (error) {
        console.error('Error parsing user data from localStorage:', error);
        userRole.value = null;
    }

    // Start scanner only if admin
    if (userRole.value === 'admin') {
        await startScanner();
    }
});

// onUnmounted hook to stop the scanner when the component is unmounted
onUnmounted(() => {
    stopScanner();
});

// Function to navigate back to the parent course details page
const goBackToCourseDetails = () => {
    window.history.back()
};
</script>

<template>
    <div class="min-h-screen font-inter bg-gray-100 text-gray-900">

        <AdminNavbarLayouts v-if="userRole == 'admin'">
            <div class="max-w-4xl mx-auto rounded-3xl shadow-2xl overflow-hidden ring-1 bg-white ring-gray-200">
                <div class="bg-gradient-to-r from-purple-600 to-orange-700 p-6 sm:p-8 text-white text-center rounded-t-3xl relative">

                    <button
                        @click="goBackToCourseDetails"
                        class="absolute top-4 left-4 inline-flex items-center px-4 py-2 border border-white text-sm font-medium rounded-lg text-white bg-transparent hover:bg-white hover:text-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-white transition-all duration-300 transform hover:-translate-y-0.5"
                    >
                        <ArrowLeftCircle class="w-5 h-5 mr-2" />
                        {{ isThai ? 'กลับ' : 'Back' }}
                    </button>
                    <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">{{ isThai ? 'รายละเอียดรอบที่' : 'Round' }} {{ roundData?.roundNumber || 'Loading...' }} {{ isThai ? '' : 'Details' }}</h1>
                    <p class="text-orange-100 text-lg">{{ isThai ? 'จัดการผู้เข้าร่วมและการเข้าเรียนสำหรับรอบนี้' : 'Manage participants and attendance for this round.' }}</p>
                </div>

                <div v-if="isLoading" class="flex flex-col items-center justify-center min-h-[400px] p-4 bg-white text-gray-600">
                    <p class="ml-4 text-lg font-semibold">{{ isThai ? 'กำลังโหลดข้อมูลรอบ...' : 'Loading round data...' }}</p>
                </div>

                <div v-else-if="error" class="flex flex-col items-center justify-center min-h-[400px] p-8 rounded-b-3xl bg-white text-red-500">
                    <p class="text-xl font-semibold mb-4 text-center">{{ isThai ? 'ข้อผิดพลาด:' : 'Error:' }} {{ error }}</p>
                    <button
                        @click="fetchRoundData"
                        class="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-md shadow-lg transition duration-300 ease-in-out transform hover:scale-105"
                    >
                        <ArrowLeftCircle class="w-5 h-5 mr-2 transform rotate-180" /> {{ isThai ? 'ลองดึงข้อมูลอีกครั้ง' : 'Retry Fetch' }}
                    </button>
                </div>

                <div v-else-if="!roundData" class="flex items-center justify-center min-h-[400px] p-4 bg-white text-gray-600">
                    <p class="text-xl font-semibold">{{ isThai ? 'ไม่พบข้อมูลรอบ' : 'No round data found.' }}</p>
                </div>

                <div v-else>
                    <div class="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-gray-200">
                        <div class="flex items-center p-4 rounded-xl shadow-sm border bg-gray-50 border-gray-200">
                            <Calendar class="text-orange-500 w-8 h-8 mr-4" />
                            <div>
                                <p class="text-sm font-medium text-gray-500">{{ isThai ? 'เวลาเริ่มต้น' : 'Start Time' }}</p>
                                <p class="text-lg font-semibold text-gray-800">{{ formatDateTime(roundData.roundStartTime) }}</p>
                            </div>
                        </div>
                        <div class="flex items-center p-4 rounded-xl shadow-sm border bg-gray-50 border-gray-200">
                            <Timer class="text-orange-500 w-8 h-8 mr-4" />
                            <div>
                                <p class="text-sm font-medium text-gray-500">{{ isThai ? 'เวลาสิ้นสุด' : 'End Time' }}</p>
                                <p class="text-lg font-semibold text-gray-800">{{ formatDateTime(roundData.roundEndTime) }}</p>
                            </div>
                        </div>
                        <div class="flex items-center p-4 rounded-xl shadow-sm border bg-gray-50 border-gray-200">
                            <CheckCircle2 class="text-green-500 w-8 h-8 mr-4" />
                            <div>
                                <p class="text-sm font-medium text-gray-500">{{ isThai ? 'ผู้เข้าร่วม' : 'Attendees' }}</p>
                                <p class="text-lg font-semibold text-gray-800">{{roundData.scanned.length}}</p>
                            </div>
                        </div>
                        <div class="flex items-center p-4 rounded-xl shadow-sm border bg-gray-50 border-gray-200">
                            <XCircle class="text-red-500 w-8 h-8 mr-4" />
                            <div>
                                <p class="text-sm font-medium text-gray-500">{{ isThai ? 'ผู้ขาดเรียน' : 'Absentees' }}</p>
                                <p class="text-lg font-semibold text-gray-800">{{ roundData.absent }}</p>
                            </div>
                        </div>

                        <div class="w-full max-w-sm p-4 rounded-xl shadow-lg border flex flex-col items-center justify-center bg-gray-50 border-gray-200">
                            <h3 class="text-lg font-bold mb-3 flex items-center text-gray-800">
                                <Scan class="w-6 h-6 mr-2 text-purple-600" /> {{ isThai ? 'สแกนคิวอาร์โค้ด' : 'Scan QR Code' }}
                            </h3>
                            <div id="reader" ref="scannerVideoRef" class="w-full max-w-[300px] h-auto aspect-video bg-gray-200 rounded-lg overflow-hidden flex items-center justify-center text-gray-500">
                                <p v-if="userRole === 'admin'">{{ isThai ? 'กำลังโหลดเครื่องสแกน...' : 'Loading scanner...' }}</p>
                                <p v-else>{{ isThai ? 'เครื่องสแกนใช้งานได้สำหรับผู้ดูแลระบบเท่านั้น' : 'Scanner only available for admins.' }}</p>
                            </div>
                            <p class="text-sm mt-2 font-mono break-all text-center text-gray-500">
                                {{ isThai ? 'วางรหัส QR ภายในพื้นที่สแกน' : 'Position the QR code within the scanning area.' }}</p>
                        </div>
                        <div class="mt-10 w-full max-w-sm p-4 rounded-xl shadow-lg border bg-gray-50 border-gray-200">
                            <label for="userIdInput" class="block text-sm font-medium mb-2 text-gray-800">
                                {{ isThai ? 'การลงทะเบียนเข้าเรียนด้วยตนเอง (ป้อนรหัสผู้ใช้)' : 'Manual Attendance (Enter User ID)' }}
                            </label>
                            <input
                                type="text"
                                id="userIdInput"
                                v-model="userIdToScan"
                                :placeholder="isThai ? 'ป้อนรหัสผู้ใช้ (เช่น 683415987f39440dc5ff75ff)' : 'Enter user ID (e.g., 683415987f39440dc5ff75ff)'"
                                class="w-full px-4 py-2 border rounded-lg shadow-sm focus:ring-orange-500 focus:border-blue-500 transition duration-200 border-gray-300 bg-white text-gray-900 placeholder-gray-400"
                            />
                            <button
                                @click="appendUserToRound"
                                class="mt-4 w-full bg-gradient-to-r from-green-500 to-teal-600 hover:from-green-600 hover:to-teal-700 text-white font-bold py-3 px-6 rounded-xl shadow-md transition duration-300 ease-in-out transform hover:scale-105 active:scale-95 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50"
                            >
                                <CheckCircle2 class="w-5 h-5 mr-2" /> {{ isThai ? 'ทำเครื่องหมายการเข้าเรียน' : 'Mark Attendance' }}
                            </button>
                        </div>
                    </div>

                    <div class="p-6 sm:p-8">
                        <h2 class="text-2xl font-bold mb-4 flex items-center text-gray-800">
                            <Users class="w-7 h-7 mr-3 text-indigo-500" /> {{ isThai ? 'ผู้ใช้ที่สแกนแล้ว' : 'Scanned Users' }} ({{ roundData.scanned.length }})
                        </h2>
                        <div v-if="roundData.scanned.length === 0" class="text-center py-4 italic text-gray-500">
                            {{ isThai ? 'ยังไม่มีผู้ใช้ถูกสแกนสำหรับรอบนี้' : 'No users have been scanned yet for this round.' }}
                        </div>
                        <div v-else class="max-h-80 overflow-y-auto custom-scrollbar rounded-xl border border-gray-200 bg-white">
                            <ul class="divide-y divide-gray-200">
                                <li v-for="scan in roundData.scanned" :key="scan._id" class="p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center transition-colors duration-200 hover:bg-gray-100">
                                    <div class="font-mono text-sm break-all mb-1 sm:mb-0 text-orange-600">
                                        {{ isThai ? 'รหัสผู้ใช้:' : 'User ID:' }} <span class="font-semibold text-gray-800">{{ scan.user }}</span>
                                    </div>
                                    <div class="text-xs text-gray-500">
                                        {{ isThai ? 'สแกนเมื่อ:' : 'Scanned At:' }} {{ formatDateTime(scan.scannedAt) }}
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </AdminNavbarLayouts>
    </div>
</template>

<style scoped>
/* Custom scrollbar for better aesthetics in dark mode */
.custom-scrollbar::-webkit-scrollbar {
    width: 8px;
}

/* Updated scrollbar track color for light and dark modes */
.custom-scrollbar::-webkit-scrollbar-track {
    background: var(--scrollbar-track-bg, #374151); /* Default to gray-700 for dark */
    border-radius: 10px;
}

/* Updated scrollbar thumb color for light and dark modes */
.custom-scrollbar::-webkit-scrollbar-thumb {
    background: var(--scrollbar-thumb-bg, #60a5fa); /* Default to orange-400 for dark */
    border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: var(--scrollbar-thumb-hover-bg, #3b82f6); /* Default to orange-500 for dark */
}

/* Define CSS variables for scrollbar in different themes */
.dark .custom-scrollbar::-webkit-scrollbar-track {
    --scrollbar-track-bg: #374151; /* gray-700 */
}
.dark .custom-scrollbar::-webkit-scrollbar-thumb {
    --scrollbar-thumb-bg: #60a5fa; /* blue-400 */
}
.dark .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    --scrollbar-thumb-hover-bg: #3b82f6; /* blue-500 */
}

.light .custom-scrollbar::-webkit-scrollbar-track {
    --scrollbar-track-bg: #e5e7eb; /* gray-200 */
}
.light .custom-scrollbar::-webkit-scrollbar-thumb {
    --scrollbar-thumb-bg: #93c5fd; /* blue-300 */
}
.light .custom-scrollbar::-webkit-scrollbar-thumb:hover {
    --scrollbar-thumb-hover-bg: #60a5fa; /* blue-400 */
}
</style>