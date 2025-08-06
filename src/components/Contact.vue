<script setup>
import { ref, onMounted, onUnmounted, watch, computed } from 'vue';
import AdminNavbarLayouts from '../layouts/AdminNavbarLayouts.vue';
import PartnerNavbarLayouts from '../layouts/PartnerNavbarLayouts.vue';
import Swal from 'sweetalert2'; // Import SweetAlert2 for professional alerts
import axios from 'axios'; // For simulating API calls
import { Mail, Phone, MapPin, Send, Facebook, Twitter, Linkedin, User, MessageSquare, Tag, Globe } from 'lucide-vue-next'; // Lucide icons

// --- Reactive Variables ---
const name = ref('');
const email = ref('');
const subject = ref('');
const message = ref('');
const isLoading = ref(false); // To show loading state on button
const userRole = ref(null); // Stores the user's role from localStorage

// Reactive state for the current theme, read directly from localStorage.
const theme = ref(localStorage.getItem('theme') || 'light');

// Validation states (for demonstrating inline validation)
const nameError = ref('');
const emailError = ref('');
const subjectError = ref('');
const messageError = ref('');

// --- Helper Functions ---

/**
 * Validates the form fields.
 * In a real application, consider using a dedicated validation library like VeeValidate.
 * @returns {boolean} - True if form is valid, false otherwise.
 */
const validateForm = () => {
    let isValid = true;

    // Validate Name
    if (!name.value.trim()) {
        nameError.value = 'ชื่อผู้ติดต่อจำเป็นต้องกรอก';
        isValid = false;
    } else {
        nameError.value = '';
    }

    // Validate Email
    if (!email.value.trim()) {
        emailError.value = 'อีเมลจำเป็นต้องกรอก';
        isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        emailError.value = 'รูปแบบอีเมลไม่ถูกต้อง';
        isValid = false;
    } else {
        emailError.value = '';
    }

    // Validate Subject (optional, but checking length if provided)
    if (subject.value.length > 100) { // Example max length
        subjectError.value = 'หัวข้อต้องไม่เกิน 100 ตัวอักษร';
        isValid = false;
    } else {
        subjectError.value = '';
    }

    // Validate Message
    if (!message.value.trim()) {
        messageError.value = 'ข้อความจำเป็นต้องกรอก';
        isValid = false;
    } else if (message.value.length < 10) { // Example min length
        messageError.value = 'ข้อความต้องมีอย่างน้อย 10 ตัวอักษร';
        isValid = false;
    } else {
        messageError.value = '';
    }

    return isValid;
};

// --- Form Submission Handler ---
const submitForm = async () => {
    // Clear previous errors
    nameError.value = '';
    emailError.value = '';
    subjectError.value = '';
    messageError.value = '';

    if (!validateForm()) {
        Swal.fire({
            icon: 'error',
            title: 'ข้อมูลไม่ครบถ้วนหรือไม่ถูกต้อง!',
            text: 'กรุณาตรวจสอบข้อมูลที่กรอกให้ถูกต้องและครบถ้วน',
            imageUrl: '/logo2.jpg', // Error image
            imageWidth: 100,
            imageHeight: 100,
            imageAlt: 'Error logo',
            customClass: {
                confirmButton: 'swal-button-blue'
            }
        });
        return;
    }

    isLoading.value = true;
    try {
        // Simulate API call to send contact form data
        // In a real application, replace this with your actual backend API endpoint
        // Example with Axios:
        // const response = await axios.post(`${import.meta.env.VITE_API_URL}/contact`, {
        //   name: name.value,
        //   email: email.value,
        //   subject: subject.value,
        //   message: message.value,
        // });

        const response = await new Promise(resolve => setTimeout(() => {
            const isSuccess = Math.random() > 0.1; // 90% success rate for demo
            if (isSuccess) {
                resolve({ data: { success: true, message: 'ขอบคุณสำหรับข้อความของคุณ! เราจะติดต่อกลับไปโดยเร็วที่สุด' } });
            } else {
                throw new Error('ไม่สามารถส่งข้อความได้ กรุณาลองอีกครั้งในภายหลัง');
            }
        }, 1500));

        if (response.data.success) {
            Swal.fire({
                icon: 'success',
                title: 'ส่งข้อความเรียบร้อยแล้ว!',
                text: response.data.message,
                imageUrl: '/logo1.jpg', // Success image
                imageWidth: 100,
                imageHeight: 100,
                imageAlt: 'Success logo',
                customClass: {
                    confirmButton: 'swal-button-blue'
                }
            });
            // Clear form fields after successful submission
            name.value = '';
            email.value = '';
            subject.value = '';
            message.value = '';
        }
    } catch (error) {
        console.error('Form submission error:', error);
        let errorMessage = error.message || 'เกิดข้อผิดพลาดที่ไม่คาดคิด';
        if (axios.isAxiosError(error) && error.response && error.response.data && error.response.data.message) {
            errorMessage = error.response.data.message;
        }

        Swal.fire({
            icon: 'error',
            title: 'การส่งข้อความล้มเหลว!',
            text: errorMessage,
            imageUrl: '/logo2.jpg', // Error image
            imageWidth: 100,
            imageHeight: 100,
            imageAlt: 'Error logo',
            customClass: {
                confirmButton: 'swal-button-blue'
            }
        });
    } finally {
        isLoading.value = false;
    }
};

// --- Theme and User Role Handling ---

// Function to handle storage changes, specifically for 'theme'
const handleStorageChange = (event) => {
    if (event.key === 'theme') {
        theme.value = event.newValue || 'light';
    }
};

onMounted(() => {
    // Add event listener for localStorage changes
    window.addEventListener('storage', handleStorageChange);

    // Initial application of theme class
    document.documentElement.classList.toggle('dark', theme.value === 'dark');

    // Attempt to load user role from localStorage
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
        userRole.value = null; // Reset role if parsing fails
    }
});

onUnmounted(() => {
    // Clean up the event listener when the component is unmounted
    window.removeEventListener('storage', handleStorageChange);
});

// Watch for changes in the theme ref and apply/remove 'dark' class to document.documentElement
watch(theme, (newTheme) => {
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
}, { immediate: true }); // 'immediate: true' ensures it runs once on component mount as well

// Dynamically select layout component based on userRole
const CurrentLayout = computed(() => {
    return userRole.value === 'admin' ? AdminNavbarLayouts : PartnerNavbarLayouts;
});

</script>

<template>
    <component :is="CurrentLayout">
        <div :class="[
            'min-h-screen font-sans antialiased flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8',
            theme === 'light' ? 'bg-gradient-to-br from-blue-50 to-purple-100' : 'bg-gradient-to-br from-gray-950 to-gray-800'
        ]">
            <div :class="[
                'max-w-5xl w-full rounded-3xl shadow-2xl overflow-hidden md:flex transform transition-all duration-300 hover:scale-[1.01]',
                theme === 'light' ? 'bg-white' : 'bg-gray-700'
            ]">

                <div :class="[
                    'md:w-1/2 p-8 md:p-12 flex flex-col justify-between',
                    theme === 'light' ? 'bg-gradient-to-br from-indigo-700 to-purple-800 text-white' : 'bg-gradient-to-br from-indigo-900 to-purple-950 text-gray-200'
                ]">
                    <div>
                        <h2 class="text-4xl font-extrabold mb-6 animate-fade-in-down">ติดต่อเรา</h2>
                        <p class="text-lg opacity-90 mb-8 animate-fade-in">
                            มีคำถาม, ต้องการความช่วยเหลือ, หรือต้องการสำรวจโอกาสความร่วมมือ? เราพร้อมให้ความช่วยเหลือ!
                        </p>

                        <div class="space-y-6">
                            <div class="flex items-start animate-fade-in-left">
                                <MapPin class="flex-shrink-0 w-7 h-7 text-indigo-200 mt-1" />
                                <div class="ml-4 text-base">
                                    <p class="font-semibold">ที่อยู่สำนักงาน:</p>
                                    <p>เลขที่ 123 ถนนนวัตกรรม, เมืองเทคโนโลยี, กรุงเทพมหานคร 56789, ประเทศไทย</p>
                                </div>
                            </div>
                            <div class="flex items-start animate-fade-in-left animation-delay-100">
                                <Mail class="flex-shrink-0 w-7 h-7 text-indigo-200 mt-1" />
                                <div class="ml-4 text-base">
                                    <p class="font-semibold">อีเมล:</p>
                                    <a href="mailto:info@pcelemac.com" class="hover:underline">info@pcelemac.com</a>
                                </div>
                            </div>
                            <div class="flex items-start animate-fade-in-left animation-delay-200">
                                <Phone class="flex-shrink-0 w-7 h-7 text-indigo-200 mt-1" />
                                <div class="ml-4 text-base">
                                    <p class="font-semibold">โทรศัพท์:</p>
                                    <a href="tel:+12345678900" class="hover:underline">+1 (234) 567-8900</a>
                                </div>
                            </div>
                             <div class="flex items-start animate-fade-in-left animation-delay-300">
                                <Globe class="flex-shrink-0 w-7 h-7 text-indigo-200 mt-1" />
                                <div class="ml-4 text-base">
                                    <p class="font-semibold">เว็บไซต์:</p>
                                    <a href="https://www.yourwebsite.com" target="_blank" rel="noopener noreferrer" class="hover:underline">www.yourwebsite.com</a>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="mt-12 flex space-x-6 justify-center md:justify-start animate-fade-in-up">
                        <a href="#" :class="['hover:text-white transition-colors duration-200 transform hover:scale-110', theme === 'light' ? 'text-indigo-200' : 'text-indigo-300']" title="Facebook">
                            <Facebook class="w-8 h-8" />
                        </a>
                        <a href="#" :class="['hover:text-white transition-colors duration-200 transform hover:scale-110', theme === 'light' ? 'text-indigo-200' : 'text-indigo-300']" title="Twitter">
                            <Twitter class="w-8 h-8" />
                        </a>
                        <a href="#" :class="['hover:text-white transition-colors duration-200 transform hover:scale-110', theme === 'light' ? 'text-indigo-200' : 'text-indigo-300']" title="LinkedIn">
                            <Linkedin class="w-8 h-8" />
                        </a>
                    </div>

                     <div class="mt-12 w-full h-64 rounded-xl overflow-hidden shadow-lg animate-fade-in">
                        <iframe
                            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3780.2073994323145!2d98.9837943148679!3d18.790695487103444!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x30da2718f6c2f3b9%3A0xc3f6d2f3b9f3b9f3!2z4Lih4Lir4Liy4Lio4LmE4Lih4Liy4Lij4Lix4LiZ4LmA4LiB4LmJ4Liy4LiV4LmM4Lih4Li04Lil4LiH4LmA4LiK4Li14LmA4LiV4LmM4Lir4LiB4Liy4Lij4Liw!5e0!3m2!1sth!2sth!4v1678888888888!5m2!1sth!2sth"
                            width="100%"
                            height="100%"
                            style="border:0;"
                            allowfullscreen=""
                            loading="lazy"
                            referrerpolicy="no-referrer-when-downgrade"
                            title="Our Location on Google Maps"
                        ></iframe>
                    </div>
                </div>

                <div :class="[
                    'md:w-1/2 p-8 md:p-12',
                    theme === 'light' ? 'text-gray-800 bg-white' : 'text-gray-200 bg-gray-800'
                ]">
                    <h2 :class="[
                        'text-3xl font-bold mb-8 border-b-4 pb-3',
                        theme === 'light' ? 'text-gray-800 border-indigo-500' : 'text-white border-indigo-400'
                    ]">ส่งข้อความถึงเรา</h2>
                    <form @submit.prevent="submitForm" class="space-y-6">
                        <div>
                            <label for="name" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                                <User class="inline-block w-4 h-4 mr-2 text-blue-500" />ชื่อของคุณ <span class="text-red-500">*</span>
                            </label>
                            <input type="text" id="name" v-model="name"
                                :class="[
                                    'mt-1 block w-full px-4 py-2.5 border rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-base transition-all duration-200',
                                    theme === 'light' ? 'border-gray-300 text-gray-900 bg-white' : 'border-gray-600 text-white bg-gray-700',
                                    nameError ? 'border-red-500' : '' // Error border
                                ]"
                                placeholder="เช่น สมชาย ใจดี"
                                autocomplete="name"
                                aria-invalid="true" :aria-describedby="nameError ? 'name-error' : null"
                            >
                            <p v-if="nameError" id="name-error" class="mt-1 text-sm text-red-500">{{ nameError }}</p>
                        </div>
                        <div>
                            <label for="email" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                                <Mail class="inline-block w-4 h-4 mr-2 text-purple-500" />อีเมลของคุณ <span class="text-red-500">*</span>
                            </label>
                            <input type="email" id="email" v-model="email"
                                :class="[
                                    'mt-1 block w-full px-4 py-2.5 border rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-base transition-all duration-200',
                                    theme === 'light' ? 'border-gray-300 text-gray-900 bg-white' : 'border-gray-600 text-white bg-gray-700',
                                    emailError ? 'border-red-500' : ''
                                ]"
                                placeholder="เช่น somchai.jaidee@example.com"
                                autocomplete="email"
                                aria-invalid="true" :aria-describedby="emailError ? 'email-error' : null"
                            >
                            <p v-if="emailError" id="email-error" class="mt-1 text-sm text-red-500">{{ emailError }}</p>
                        </div>
                        <div>
                            <label for="subject" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                                <Tag class="inline-block w-4 h-4 mr-2 text-green-500" />หัวข้อ
                            </label>
                            <input type="text" id="subject" v-model="subject"
                                :class="[
                                    'mt-1 block w-full px-4 py-2.5 border rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-base transition-all duration-200',
                                    theme === 'light' ? 'border-gray-300 text-gray-900 bg-white' : 'border-gray-600 text-white bg-gray-700',
                                    subjectError ? 'border-red-500' : ''
                                ]"
                                placeholder="สอบถามเกี่ยวกับ..."
                                autocomplete="off"
                                aria-invalid="true" :aria-describedby="subjectError ? 'subject-error' : null"
                            >
                            <p v-if="subjectError" id="subject-error" class="mt-1 text-sm text-red-500">{{ subjectError }}</p>
                        </div>
                        <div>
                            <label for="message" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                                <MessageSquare class="inline-block w-4 h-4 mr-2 text-red-500" />ข้อความของคุณ <span class="text-red-500">*</span>
                            </label>
                            <textarea id="message" v-model="message" rows="5"
                                :class="[
                                    'mt-1 block w-full px-4 py-2.5 border rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-base transition-all duration-200 resize-y min-h-[120px]',
                                    theme === 'light' ? 'border-gray-300 text-gray-900 bg-white' : 'border-gray-600 text-white bg-gray-700',
                                    messageError ? 'border-red-500' : ''
                                ]"
                                placeholder="โปรดอธิบายคำถามหรือข้อสงสัยของคุณที่นี่..."
                                aria-invalid="true" :aria-describedby="messageError ? 'message-error' : null"
                            ></textarea>
                            <p v-if="messageError" id="message-error" class="mt-1 text-sm text-red-500">{{ messageError }}</p>
                        </div>
                        <button type="submit" :disabled="isLoading"
                                class="w-full inline-flex justify-center items-center px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-md text-white bg-gradient-to-r from-purple-600 to-indigo-700 hover:from-purple-700 hover:to-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed">
                            <svg v-if="isLoading" class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <Send v-else class="w-5 h-5 mr-2" />
                            {{ isLoading ? 'กำลังส่ง...' : 'ส่งข้อความ' }}
                        </button>
                    </form>
                </div>
            </div>
             <div :class="['absolute bottom-4 text-center text-sm', theme === 'light' ? 'text-gray-600' : 'text-gray-400']">
                &copy; {{ new Date().getFullYear() }} PCELEMAC. All rights reserved.
            </div>
        </div>
    </component>
</template>

<style scoped>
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

/* Custom animations for enhanced professionalism */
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

@keyframes fade-in {
    from {
        opacity: 0;
    }
    to {
        opacity: 1;
    }
}

@keyframes fade-in-left {
    from {
        opacity: 0;
        transform: translateX(-20px);
    }
    to {
        opacity: 1;
        transform: translateX(0);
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

.animate-fade-in-down {
    animation: fade-in-down 0.6s ease-out forwards;
}

.animate-fade-in {
    animation: fade-in 0.6s ease-out forwards;
}

.animate-fade-in-left {
    animation: fade-in-left 0.6s ease-out forwards;
}

.animate-fade-in-up {
    animation: fade-in-up 0.6s ease-out forwards;
}

/* Add delays for staggered animation if desired */
.animation-delay-100 { animation-delay: 0.1s; }
.animation-delay-200 { animation-delay: 0.2s; }
.animation-delay-300 { animation-delay: 0.3s; }
.animation-delay-400 { animation-delay: 0.4s; }

/* Focus styles for inputs */
input:focus, textarea:focus {
    outline: none;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.5); /* indigo-500 with opacity */
    border-color: #6366f1; /* indigo-500 */
}
</style>