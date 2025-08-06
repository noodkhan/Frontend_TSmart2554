<script setup>
import { ref, onMounted, watch } from 'vue'
import AdminNavbarLayouts from '../layouts/AdminNavbarLayouts.vue'
import PartnerNavbarLayouts from '../layouts/PartnerNavbarLayouts.vue'
import Swal from 'sweetalert2'
import axios from 'axios'
import { Send, Mail, MessageSquare, User } from 'lucide-vue-next'

// Reactive variables for form fields
const to = ref('')
const subject = ref('')
const message = ref('')
const isLoading = ref(false)

// Reactive variables for user role, theme, and user data
const userRole = ref(null)
const theme = ref('light')
const userData = ref(null) // New reactive variable for user data

// --- Theme Management ---
const applyThemeClass = () => {
  if (theme.value === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
};

// Function to handle sending the email
async function handleSend() {
  isLoading.value = true

  if (!to.value || !subject.value || !message.value) {
    isLoading.value = false
    Swal.fire({
      icon: 'error',
      title: 'ข้อมูลไม่ครบถ้วน!',
      text: 'กรุณากรอกข้อมูลในช่องที่จำเป็นให้ครบถ้วน',
      imageUrl: '/logo2.jpg',
      imageWidth: 100,
      imageHeight: 100,
      imageAlt: 'Error logo',
      customClass: {
        confirmButton: 'swal-button-blue',
        popup: theme.value === 'dark' ? 'swal-dark-mode-popup' : ''
      }
    })
    return
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to.value)) {
    isLoading.value = false
    Swal.fire({
      icon: 'error',
      title: 'รูปแบบอีเมลไม่ถูกต้อง!',
      text: 'กรุณาตรวจสอบรูปแบบอีเมลผู้รับ',
      imageUrl: '/logo2.jpg',
      imageWidth: 100,
      imageHeight: 100,
      imageAlt: 'Error logo',
      customClass: {
        confirmButton: 'swal-button-blue',
        popup: theme.value === 'dark' ? 'swal-dark-mode-popup' : ''
      }
    })
    return
  }

  try {
    // IMPORTANT: Replace this with your actual backend API endpoint for sending emails
    // Example: const response = await axios.post(`${API_BASE_URL}/emails/send`, { to: to.value, subject: subject.value, message: message.value });
    
    // CURRENTLY SIMULATING API CALL - REMOVE THIS BLOCK FOR PRODUCTION
    const response = await new Promise(resolve => setTimeout(() => {
      const isSuccess = Math.random() > 0.1;
      if (isSuccess) {
        resolve({ data: { success: true, message: 'อีเมลถูกส่งเรียบร้อยแล้ว!' } });
      } else {
        throw new Error('เกิดข้อผิดพลาดในการส่งอีเมลจากเซิร์ฟเวอร์');
      }
    }, 1500));
    // END SIMULATION BLOCK

    if (response.data.success) {
      Swal.fire({
        icon: 'success',
        title: 'ส่งอีเมลสำเร็จ!',
        text: response.data.message,
        imageUrl: '/logo1.jpg',
        imageWidth: 100,
        imageHeight: 100,
        imageAlt: 'Success logo',
        customClass: {
          confirmButton: 'swal-button-blue',
          popup: theme.value === 'dark' ? 'swal-dark-mode-popup' : ''
        }
      })

      to.value = ''
      subject.value = ''
      message.value = ''
    }
  } catch (error) {
    console.error('Error sending email:', error)
    let errorMessage = 'เกิดข้อผิดพลาดในการส่งอีเมล';
    if (error.message) {
      errorMessage = error.message;
    } else if (error.response && error.response.data && error.response.data.message) {
      errorMessage = error.response.data.message;
    }

    Swal.fire({
      icon: 'error',
      title: 'ส่งอีเมลไม่สำเร็จ!',
      text: errorMessage,
      imageUrl: '/logo2.jpg',
      imageWidth: 100,
      imageHeight: 100,
      imageAlt: 'Error logo',
      customClass: {
        confirmButton: 'swal-button-blue',
        popup: theme.value === 'dark' ? 'swal-dark-mode-popup' : ''
      }
    })
  } finally {
    isLoading.value = false
  }
}

// Lifecycle hook to get user role, theme, and user data from localStorage
onMounted(() => {
  // 1. Get Theme from localStorage
  const storedTheme = localStorage.getItem('theme');
  if (storedTheme) {
    theme.value = storedTheme;
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) { // Check for system dark mode preference
    theme.value = 'dark';
  } else {
    theme.value = 'light'; // Default to light if no preference
  }
  applyThemeClass();

  // 2. Get User Role and Data from localStorage
  try {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser)
      if (parsedUser && parsedUser.role) {
        userRole.value = parsedUser.role
      } else {
        console.warn('User data found in localStorage but no role property.')
      }


      // get user image with GET method /user/profileImage


      // Populate userData
      userData.value = {
        ...parsedUser, // Keep all parsed user properties
      };
    } else {
      console.warn('No user data found in localStorage.')
      userRole.value = null // Ensure role is null if no user
      // Default userData for guests/unauthenticated
      userData.value = {
        fullName: 'ผู้ใช้ทั่วไป', // General user
      };
    }
  } catch (error) {
    console.error('Error parsing user data from localStorage:', error)
    userRole.value = null
    userData.value = {
      fullName: 'เกิดข้อผิดพลาด',
    };
  }
})

// Watch theme changes to apply class
watch(theme, applyThemeClass);
</script>

<template>
  <component :is="userRole === 'admin' ? AdminNavbarLayouts : PartnerNavbarLayouts">
    <div class="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 
                bg-gradient-to-br from-blue-100 via-purple-100 to-pink-100 
                dark:from-gray-900 dark:via-gray-800 dark:to-gray-700 
                transition-colors duration-300">
      <div class="max-w-2xl w-full rounded-3xl shadow-2xl overflow-hidden 
                  transform transition-all duration-300 hover:scale-[1.01] 
                  bg-white dark:bg-gray-800 
                  border border-gray-200 dark:border-gray-700">
        <div class="p-6 sm:p-8 md:p-10">
          <div class="flex flex-col items-center mb-8">
            <h2 class="text-4xl font-extrabold text-gray-900 dark:text-gray-50 text-center leading-tight tracking-tight">
              ส่งอีเมล
            </h2>
            <p class="text-gray-600 dark:text-gray-400 mt-2 text-center mb-6">
              กรอกรายละเอียดเพื่อส่งอีเมลถึงผู้รับ
            </p>

            <div v-if="userData" class="flex flex-col items-center mb-8 p-4 bg-gray-50 dark:bg-gray-700 rounded-xl shadow-inner w-full max-w-sm">
              <p class="mt-4 text-xl font-semibold text-gray-800 dark:text-gray-100">{{ userData.fullName || 'กำลังโหลด...' }}</p>
              <p class="text-sm text-gray-500 dark:text-gray-400">ผู้ส่งอีเมล</p>
            </div>
            </div>

          <form @submit.prevent="handleSend" class="space-y-6">
            <div>
              <label for="to" class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                <User class="inline-block w-4 h-4 mr-2 text-blue-500" />ถึง (อีเมลผู้รับ) <span class="text-red-500">*</span>
              </label>
              <input id="to" v-model="to" type="email" placeholder="recipient@example.com" required
                class="mt-1 w-full rounded-xl border px-4 py-2.5 shadow-sm 
                       focus:ring-blue-500 focus:border-blue-500 transition duration-150 ease-in-out
                       bg-gray-50 dark:bg-gray-700 dark:text-gray-50 dark:border-gray-600 
                       dark:focus:ring-blue-400 dark:focus:border-blue-400" />
            </div>

            <div>
              <label for="subject" class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                <Mail class="inline-block w-4 h-4 mr-2 text-purple-500" />หัวข้อ <span class="text-red-500">*</span>
              </label>
              <input id="subject" v-model="subject" type="text" placeholder="หัวข้อของอีเมล" required
                class="mt-1 w-full rounded-xl border px-4 py-2.5 shadow-sm 
                       focus:ring-purple-500 focus:border-purple-500 transition duration-150 ease-in-out
                       bg-gray-50 dark:bg-gray-700 dark:text-gray-50 dark:border-gray-600 
                       dark:focus:ring-purple-400 dark:focus:border-purple-400" />
            </div>

            <div>
              <label for="message" class="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                <MessageSquare class="inline-block w-4 h-4 mr-2 text-green-500" />ข้อความ <span class="text-red-500">*</span>
              </label>
              <textarea id="message" v-model="message" rows="8" placeholder="เขียนข้อความของคุณที่นี่..." required
                class="mt-1 w-full rounded-xl border px-4 py-2.5 shadow-sm 
                       focus:ring-green-500 focus:border-green-500 resize-y min-h-[120px] 
                       transition duration-150 ease-in-out
                       bg-gray-50 dark:bg-gray-700 dark:text-gray-50 dark:border-gray-600 
                       dark:focus:ring-green-400 dark:focus:border-green-400"></textarea>
            </div>

            <div class="text-center pt-4">
              <button type="submit" :disabled="isLoading"
                class="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 
                       text-white font-semibold rounded-full shadow-lg transition-all duration-200 
                       transform hover:scale-105 active:scale-95 
                       disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center mx-auto
                       dark:from-blue-700 dark:to-purple-700 dark:hover:from-blue-800 dark:hover:to-purple-800">
                <svg v-if="isLoading" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <Send v-else class="w-5 h-5 mr-2" />
                {{ isLoading ? 'กำลังส่ง...' : 'ส่งอีเมล' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </component>
</template>

<style>
/* Global styles for SweetAlert2 dark mode */
/* Apply this if you want SweetAlert2 to respect the theme consistently */
/* You might need to add these to your main CSS file (e.g., index.css or main.css)
   if you want them to apply globally to SweetAlert2 modals. */

.swal-dark-mode-popup {
  background-color: #1f2937 !important; /* Tailwind gray-800 */
  color: #d1d5db !important; /* Tailwind gray-300 */
}

.swal-dark-mode-popup .swal2-title {
  color: #e5e7eb !important; /* Tailwind gray-200 */
}

.swal-dark-mode-popup .swal2-html-container {
  color: #9ca3af !important; /* Tailwind gray-400 */
}

.swal-dark-mode-popup .swal2-confirm.swal-button-blue {
  background-color: #4f46e5 !important; /* Ensure blue button still vibrant in dark mode */
  color: white !important;
}

/* Custom SweetAlert2 button style */
.swal-button-blue {
  background-color: #4f46e5 !important; /* Tailwind indigo-600 */
  color: white !important;
  border-radius: 0.75rem !important; /* rounded-xl */
  padding: 0.75rem 1.5rem !important; /* py-3 px-6 */
  font-weight: 600 !important; /* font-semibold */
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1) !important; /* shadow-lg */
  transition: all 0.2s ease-in-out !important;
}
.swal-button-blue:hover {
  background-color: #4338ca !important; /* Tailwind indigo-700 */
  transform: scale(1.05);
}

/* Animation for the email icon */
@keyframes float {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0px); }
}

.animate-float {
  animation: float 3s ease-in-out infinite;
}
</style>
