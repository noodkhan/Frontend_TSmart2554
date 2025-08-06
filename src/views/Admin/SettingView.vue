<script setup>
import { ref, onMounted , watch , computed} from 'vue';
import { User, Key, Camera, CheckCircle, XCircle as CloseCircle, Loader2, RefreshCw } from 'lucide-vue-next';
import axios from 'axios';
import { useRouter } from 'vue-router'; // Import useRouter for navigation
import Swal from 'sweetalert2'; // Import SweetAlert2

import PartnerNavbarLayouts from '../../layouts/PartnerNavbarLayouts.vue';
import AdminNavbarLayouts from '../../layouts/AdminNavbarLayouts.vue'; // Assuming this correctly imports your layout

// Reactive variable to store the user's role
const userRole = ref(null);
const theme = ref(localStorage.getItem("theme") || "light")

// Reactive state for the current language, read directly from localStorage.
const lang = ref(localStorage.getItem('lang') || 'en'); // 'en' for English, 'th' for Thai

// Computed property to check if current language is Thai
const isThai = computed(() => lang.value === 'th');


const router = useRouter(); // Initialize router

// Base URL for API requests. Ensure VITE_API_URL is set in your .env file
const API_BASE_URL = typeof import.meta.env.VITE_API_URL !== 'undefined'
  ? import.meta.env.VITE_API_URL
  : 'http://localhost:9999/api'; // Fallback for local development

// Reactive state for user data that can be edited
const userProfile = ref({
  _id: '', // Will be fetched from API
  username: '',
  title: '',
  fullName: '',
  personalPhone: '',
  personalEmail: '',
  personalAddress: '',
  personalProvince: '',
  personalDistrict: '',
  personalSubdistrict: '',
  personalPostalCode: '',
  profile_img: '',
  personalId: '', // Read-only, fetched from API
  role: '', // Read-only, fetched from API
  isActive: false, // Read-only, fetched from API
  createdAt: '', // Read-only, fetched from API
  updatedAt: '', // Read-only, fetched from API
});

const passwordFields = ref({
  currentPassword: '',
  newPassword: '',
  confirmNewPassword: ''
});

const loading = ref(true); // Initial loading state for fetching profile
const isSaving = ref(false); // Loading state for saving personal info
const isUpdatingPassword = ref(false); // Loading state for updating password

const errorMessage = ref('');
const successMessage = ref('');

/**
 * Displays a SweetAlert2 notification.
 * @param {string} icon - 'success', 'error', 'warning', 'info', 'question'
 * @param {string} title - The title of the alert.
 * @param {string} text - The body text of the alert.
 */
const showSwal = (icon, title, text) => {
  Swal.fire({
    icon: icon,
    title: title,
    text: text,
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    toast: true,
    position: 'top-end',
    didOpen: (toast) => {
      toast.addEventListener('mouseenter', Swal.stopTimer);
      toast.addEventListener('mouseleave', Swal.resumeTimer);
    }
  });
};

/**
 * Fetches user data from the API and populates userProfile.
 */
const fetchUserData = async () => {
  loading.value = true;
  errorMessage.value = '';
  successMessage.value = '';
  try {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      errorMessage.value = 'User not logged in or session expired. Please log in again.';
      loading.value = false;
      showSwal('error', 'Authentication Error', 'User not logged in or session expired. Please log in again.');
      return;
    }

    let user = JSON.parse(storedUser);
    if (!user || !user._id) {
      errorMessage.value = 'Invalid user data in local storage. Please log in again.';
      loading.value = false;
      showSwal('error', 'Authentication Error', 'Invalid user data. Please log in again.');
      return;
    }

    const response = await axios.get(`${API_BASE_URL}/members/profile/${user._id}`);
    const data = response.data;

    if (data.success && data.member) {
      const memberData = data.member;
      userProfile.value = {
        _id: memberData._id,
        username: memberData.username,
        title: memberData.title,
        fullName: memberData.fullName,
        personalPhone: memberData.personalPhone,
        personalEmail: memberData.personalEmail,
        personalAddress: memberData.personalAddress,
        personalProvince: memberData.personalProvince,
        personalDistrict: memberData.personalDistrict,
        personalSubdistrict: memberData.personalSubdistrict,
        personalPostalCode: memberData.personalPostalCode,
        profile_img: memberData.profile_img || '', // Ensure it's a string, not null
        personalId: memberData.personalId,
        role: memberData.role,
        isActive: memberData.isActive,
        createdAt: memberData.createdAt,
        updatedAt: memberData.updatedAt,
      };
      console.log('User profile fetched:', userProfile.value);
      showSwal('success', 'Profile Loaded', 'Your profile data has been loaded successfully.');
    } else {
      errorMessage.value = data.message || 'Failed to fetch user profile.';
      showSwal('error', 'Fetch Error', data.message || 'Failed to fetch user profile.');
    }
  } catch (error) {
    console.error('Error fetching user profile:', error);
    errorMessage.value = error.response?.data?.message || 'An error occurred while fetching profile data. Please try again.';
    showSwal('error', 'Network Error', errorMessage.value);
  } finally {
    loading.value = false;
  }
};

/**
 * Handles profile image selection and updates the preview.
 * In a real app, this would also involve uploading the file to a server.
 */
const handleProfileImageChange = async (event) => {
  const file = event.target.files[0];
  if (file) {
    const MAX_SIZE = 100 * 1024 * 1024; // 2MB
    if (file.size > MAX_SIZE) {
      errorMessage.value = 'Image file size exceeds 2MB limit.';
      showSwal('error', 'Image Too Large', 'Image file size exceeds 2MB limit.');
      setTimeout(() => errorMessage.value = '', 5000);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      userProfile.value.profile_img = e.target.result;
      successMessage.value = 'Profile image selected. Remember to save changes!';
      showSwal('info', 'Image Selected', 'Profile image preview updated. Remember to save changes!');
      errorMessage.value = ''; // Clear any previous error
      setTimeout(() => successMessage.value = '', 3000);
    };
    reader.readAsDataURL(file);

    // --- CONCEPTUAL: Upload image to server here ---
    // In a real application, you would send this file to your backend API
    // immediately or when the user clicks 'Save Personal Info'.
    // If you upload here, you'd update userProfile.value.profile_img with the URL from the server.

    const formData = new FormData();
    formData.append('profileImage', file);
    try {
       const uploadResponse = await axios.post(`${API_BASE_URL}/members/uploadprofile/${userProfile.value._id}`, formData, {
         headers: { 'Content-Type': 'multipart/form-data' }
       });
       if (uploadResponse.data.success) {
         userProfile.value.profile_img = uploadResponse.data.imageUrl; // Update with server URL
         showSwal('success', 'Image Uploaded', 'Profile image uploaded successfully!');
       } else {
         showSwal('error', 'Upload Failed', uploadResponse.data.message || 'Failed to upload image.');
       }
    } catch (uploadError) {
       showSwal('error', 'Upload Error', 'An error occurred during image upload.');
       console.error('Image upload error:', uploadError);
    }

  }
};

/**
 * Saves personal information changes to the API.
 */
const savePersonalInformation = async () => {
  // Confirm with SweetAlert2 before saving
  const result = await Swal.fire({
    title: 'Confirm Save',
    text: "Are you sure you want to save these changes to your personal information?",
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#4F46E5',
    cancelButtonColor: '#EF4444',
    confirmButtonText: 'Yes, save it!',
    cancelButtonText: 'No, cancel'
  });

  if (!result.isConfirmed) {
    showSwal('info', 'Save Cancelled', 'Personal information save cancelled.');
    return;
  }

  isSaving.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  // Basic client-side validation
  if (!userProfile.value.fullName || !userProfile.value.personalEmail || !userProfile.value.personalPhone) {
    errorMessage.value = 'Full Name, Email, and Phone are required.';
    showSwal('error', 'Validation Error', errorMessage.value);
    isSaving.value = false;
    setTimeout(() => errorMessage.value = '', 5000);
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userProfile.value.personalEmail)) {
    errorMessage.value = 'Please enter a valid email address.';
    showSwal('error', 'Validation Error', errorMessage.value);
    isSaving.value = false;
    setTimeout(() => errorMessage.value = '', 5000);
    return;
  }
  if (!/^\d+$/.test(userProfile.value.personalPhone)) {
    errorMessage.value = 'Phone number should contain only digits.';
    showSwal('error', 'Validation Error', errorMessage.value);
    isSaving.value = false;
    setTimeout(() => errorMessage.value = '', 5000);
    return;
  }

  try {
    console.log('Saving personal information...', userProfile.value);
    const response = await axios.put(
      `${API_BASE_URL}/members/profile/${userProfile.value._id}`,
      {
        title: userProfile.value.title,
        fullName: userProfile.value.fullName,
        personalPhone: userProfile.value.personalPhone,
        personalEmail: userProfile.value.personalEmail,
        personalAddress: userProfile.value.personalAddress,
        personalProvince: userProfile.value.personalProvince,
        personalDistrict: userProfile.value.personalDistrict,
        personalSubdistrict: userProfile.value.personalSubdistrict,
        personalPostalCode: userProfile.value.personalPostalCode,
        profile_img: userProfile.value.profile_img // Include profile_img if it's updated via this endpoint
      }
    );

    const data = response.data;

    if (data.success) {
      successMessage.value = data.message || 'Profile updated successfully!';
      showSwal('success', 'Profile Updated', successMessage.value);
      // It's generally better practice to update local storage only if the user profile includes the new image URL from the server.
      // If profile_img is just a data URL for preview, then it shouldn't be saved to local storage directly for future sessions.
      // For now, if the backend sends updated user data, you might refresh the local storage 'user' object.
      // Or, since you're routing, you might refetch data on the next page.
      router.push('/admin');
    } else {
      errorMessage.value = data.message || 'Failed to update profile.';
      showSwal('error', 'Update Failed', errorMessage.value);
    }
  } catch (error) {
    console.error('Error saving profile:', error);
    errorMessage.value = error.response?.data?.message || 'An error occurred while saving changes.';
    showSwal('error', 'Save Error', errorMessage.value);
  } finally {
    isSaving.value = false;
  }
};

/**
 * Updates the user's password via an API call.
 */
const updatePassword = async () => {
  // Confirm with SweetAlert2 before updating
  const result = await Swal.fire({
    title: 'Confirm Password Change',
    text: "Are you sure you want to change your password? You will need to log in again with the new password.",
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#DC2626',
    cancelButtonColor: '#6B7280',
    confirmButtonText: 'Yes, change it!',
    cancelButtonText: 'No, keep current'
  });

  if (!result.isConfirmed) {
    showSwal('info', 'Password Change Cancelled', 'Password update cancelled.');
    return;
  }

  isUpdatingPassword.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  // Client-side validation
  if (!passwordFields.value.currentPassword || !passwordFields.value.newPassword || !passwordFields.value.confirmNewPassword) {
    errorMessage.value = 'All password fields are required.';
    showSwal('error', 'Validation Error', errorMessage.value);
    isUpdatingPassword.value = false;
    setTimeout(() => errorMessage.value = '', 5000);
    return;
  }

  if (passwordFields.value.newPassword !== passwordFields.value.confirmNewPassword) {
    errorMessage.value = 'New password and confirm password do not match.';
    showSwal('error', 'Validation Error', errorMessage.value);
    isUpdatingPassword.value = false;
    setTimeout(() => errorMessage.value = '', 5000);
    return;
  }

  if (passwordFields.value.newPassword.length < 6) { // Enforce minimum password length
    errorMessage.value = 'New password must be at least 6 characters long.';
    showSwal('error', 'Validation Error', errorMessage.value);
    isUpdatingPassword.value = false;
    setTimeout(() => errorMessage.value = '', 5000);
    return;
  }

  try {
    console.log('Updating password...');
    const response = await axios.put(
      `${API_BASE_URL}/members/change-password/${userProfile.value._id}`,
      {
        currentPassword: passwordFields.value.currentPassword,
        newPassword: passwordFields.value.newPassword
      }
    );
    const data = response.data;

    if (data.success) {
      successMessage.value = data.message || 'Password updated successfully!';
      showSwal('success', 'Password Updated', successMessage.value);
      passwordFields.value = { currentPassword: '', newPassword: '', confirmNewPassword: '' }; // Clear fields
      // After successful password update, it's common to redirect to login or dashboard.
      // If your backend invalidates the session, redirecting to login is appropriate.
      router.push('/admin'); // Or '/login' if session is invalidated
    } else {
      errorMessage.value = data.message || 'Failed to update password. Please check your current password.';
      showSwal('error', 'Update Failed', errorMessage.value);
    }
  } catch (error) {
    console.error('Error updating password:', error);
    errorMessage.value = error.response?.data?.message || 'An error occurred while updating password. Please try again.';
    showSwal('error', 'Password Update Error', errorMessage.value);
  } finally {
    isUpdatingPassword.value = false;
  }
};

// Fetch user data when the component is mounted
onMounted(() => {

  fetchUserData();
  const handleStorageChange = (event) => {
    if (event.key === 'theme') {
      theme.value = event.newValue || 'light';
    }
  };
  window.addEventListener('storage', handleStorageChange);

  // Initial application of theme class to document element on mount
  document.documentElement.classList.toggle('dark', theme.value === 'dark');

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
    userRole.value = null; // Ensure role is null on error
  }

  watch(theme, (newTheme) => {
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  }, { immediate: true });

// Watch for changes in the 'lang' ref and update documentElement lang attribute accordingly
watch(lang, (newLang) => {
  document.documentElement.lang = newLang;
}, { immediate: true });


});

</script>

<template>
  <component :is="userRole === 'admin' ? AdminNavbarLayouts : PartnerNavbarLayouts">
    <div :class="['min-h-screen font-sans antialiased p-4 sm:p-8 md:p-10', theme === 'light' ? 'bg-gradient-to-br from-gray-50 to-indigo-100' : 'bg-gradient-to-br from-gray-900 to-gray-950']">
      <div class="max-w-7xl mx-auto py-8">
        <h2 :class="['text-4xl font-extrabold mb-6 text-center', theme === 'light' ? 'text-gray-900' : 'text-white']">
          {{ isThai ? 'การตั้งค่าบัญชี' : 'Account Settings' }}
        </h2>
        <p :class="['text-lg mb-10 text-center max-w-2xl mx-auto', theme === 'light' ? 'text-gray-600' : 'text-gray-400']">
          {{ isThai ? 'จัดการข้อมูลโปรไฟล์ของคุณและเปลี่ยนรหัสผ่านได้อย่างปลอดภัย' : 'Manage your profile information and change your password securely.' }}
        </p>

        <transition name="fade">
          <div v-if="successMessage" class="fixed top-20 left-1/2 -translate-x-1/2 bg-green-100 border border-green-200 text-green-800 p-4 rounded-lg shadow-md flex items-center gap-3 z-50 animate-fade-in-down w-auto max-w-md">
            <CheckCircle class="w-6 h-6 text-green-500" />
            <span class="font-medium">{{ successMessage }}</span>
          </div>
        </transition>
        <transition name="fade">
          <div v-if="errorMessage" class="fixed top-20 left-1/2 -translate-x-1/2 bg-red-100 border border-red-200 text-red-800 p-4 rounded-lg shadow-md flex items-center gap-3 z-50 animate-fade-in-down w-auto max-w-md">
            <CloseCircle class="w-6 h-6 text-red-500" />
            <span class="font-medium">{{ errorMessage }}</span>
          </div>
        </transition>

        <div v-if="loading" :class="['flex flex-col items-center justify-center min-h-[400px] rounded-xl shadow-lg p-8', theme === 'light' ? 'bg-white' : 'bg-gray-800']">
          <Loader2 class="animate-spin h-16 w-16 text-indigo-500 mb-6"></Loader2>
          <p :class="['text-xl font-medium', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
            {{ isThai ? 'กำลังโหลดข้อมูลโปรไฟล์ กรุณารอสักครู่...' : 'Loading profile data, please wait...' }}
          </p>
        </div>

        <div v-else-if="errorMessage && !userProfile._id" :class="['flex flex-col items-center justify-center min-h-[400px] rounded-xl shadow-lg p-8', theme === 'light' ? 'bg-white text-red-600' : 'bg-gray-800 text-red-400']">
          <p class="text-2xl font-semibold mb-4 text-center">{{ isThai ? 'ข้อผิดพลาดในการโหลดโปรไฟล์:' : 'Error Loading Profile:' }}</p>
          <p :class="['text-lg text-center mb-6', theme === 'light' ? 'text-gray-600' : 'text-gray-400']">{{ errorMessage }}</p>
          <button
            @click="fetchUserData"
            :class="['inline-flex items-center px-6 py-3 font-bold rounded-md shadow-lg transition duration-300 ease-in-out transform hover:scale-105', theme === 'light' ? 'bg-red-700 hover:bg-red-800 text-white' : 'bg-red-800 hover:bg-red-900 text-gray-100']"
          >
            <RefreshCw class="w-5 h-5 mr-2" /> {{ isThai ? 'ลองโหลดใหม่' : 'Retry Load' }}
          </button>
        </div>

        <div v-else-if="userProfile._id" class="space-y-8">
          <div :class="['rounded-xl shadow-lg p-6 flex flex-col sm:flex-row items-center sm:items-start gap-8 border', theme === 'light' ? 'bg-white border-gray-100' : 'bg-gray-800 border-gray-700']">
            <div class="flex-shrink-0 relative">
              <img
                class="w-32 h-32 rounded-full object-cover border-4 border-indigo-400 shadow-md transform transition-transform duration-300 hover:scale-105"
                :src="userProfile.profile_img || 'https://placehold.co/128x128/E0E7FF/4F46E5?text=Profile'"
                alt="Profile photo"
              />
              <label for="profile-image-upload" class="absolute bottom-0 right-0 bg-indigo-500 hover:bg-indigo-600 p-2 rounded-full cursor-pointer shadow-lg transition-colors duration-200">
                <Camera class="w-5 h-5 text-white" />
                <input
                  type="file"
                  id="profile-image-upload"
                  @change="handleProfileImageChange"
                  class="sr-only"
                  accept="image/*"
                />
              </label>
            </div>
            <div class="flex-grow text-center sm:text-left">
              <h3 :class="['text-2xl font-bold mb-2', theme === 'light' ? 'text-gray-800' : 'text-white']">
                {{ isThai ? 'จัดการรูปโปรไฟล์' : 'Manage Profile Photo' }}
              </h3>
              <p :class="['text-sm mb-4', theme === 'light' ? 'text-gray-500' : 'text-gray-400']">
                {{ isThai ? 'อัปโหลดรูปภาพใหม่สำหรับโปรไฟล์ของคุณ ขนาดที่แนะนำ: 150x150 พิกเซล ขนาดไฟล์สูงสุด: 2MB.' : 'Upload a new image for your profile. Recommended size: 150x150 pixels. Max file size: 2MB.' }}
              </p>
              <div :class="['text-sm space-y-1', theme === 'light' ? 'text-gray-500' : 'text-gray-400']">
                <p><strong :class="[theme === 'light' ? 'text-gray-700' : 'text-gray-200']">{{ isThai ? 'ชื่อผู้ใช้:' : 'Username:' }}</strong> {{ userProfile.username }}</p>
                <p><strong :class="[theme === 'light' ? 'text-gray-700' : 'text-gray-200']">{{ isThai ? 'บทบาท:' : 'Role:' }}</strong> {{ userProfile.role.charAt(0).toUpperCase() + userProfile.role.slice(1) }}</p>
                <p><strong :class="[theme === 'light' ? 'text-gray-700' : 'text-gray-200']">{{ isThai ? 'รหัสสมาชิก:' : 'Member ID:' }}</strong> {{ userProfile._id }}</p>
              </div>
            </div>
          </div>

          <div :class="['rounded-xl shadow-lg p-6 border', theme === 'light' ? 'bg-white border-gray-100' : 'bg-gray-800 border-gray-700']">
            <h3 :class="['text-2xl font-bold mb-6 flex items-center gap-2', theme === 'light' ? 'text-gray-800' : 'text-white']">
              <User class="w-6 h-6 text-indigo-500" />
              {{ isThai ? 'ข้อมูลส่วนตัว' : 'Personal Information' }}
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6">
              <div>
                <label for="fullName" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                  {{ isThai ? 'ชื่อ-นามสกุล' : 'Full Name' }}
                </label>
                <input
                  type="text"
                  id="fullName"
                  v-model="userProfile.fullName"
                  :placeholder="isThai ? 'เช่น สมชาย ใจดี' : 'e.g., John Doe'"
                  :class="['mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm',
                    theme === 'light' ? 'border-gray-300 text-black bg-white' : 'border-gray-600 text-white bg-gray-700']"
                />
              </div>
              <div>
                <label for="title" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                  {{ isThai ? 'คำนำหน้า' : 'Title' }}
                </label>
                <select
                  id="title"
                  v-model="userProfile.title"
                  :class="['mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm',
                    theme === 'light' ? 'border-gray-300 text-black bg-white' : 'border-gray-600 text-white bg-gray-700']"
                >
                  <option value="">{{ isThai ? 'เลือกคำนำหน้า' : 'Select Title' }}</option>
                  <option value="นาย">{{ isThai ? 'นาย (Mr.)' : 'Mr.' }}</option>
                  <option value="นาง">{{ isThai ? 'นาง (Mrs.)' : 'Mrs.' }}</option>
                  <option value="นางสาว">{{ isThai ? 'นางสาว (Ms.)' : 'Ms.' }}</option>
                  <option value="อื่นๆ">{{ isThai ? 'อื่นๆ (Other)' : 'Other' }}</option>
                </select>
              </div>
              <div>
                <label for="personalId" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                  <IdCard class="inline-block w-4 h-4 mr-2 text-gray-500" />{{ isThai ? 'เลขบัตรประชาชน' : 'Personal ID' }}
                </label>
                <input
                  type="text"
                  id="personalId"
                  :value="userProfile.personalId"
                  readonly
                  :class="['mt-1 block w-full px-3 py-2 border rounded-md shadow-sm sm:text-sm',
                    theme === 'light' ? 'border-gray-300 text-gray-600 bg-gray-100' : 'border-gray-600 text-gray-400 bg-gray-700']"
                />
              </div>
              <div>
                <label for="personalEmail" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                  <Mail class="inline-block w-4 h-4 mr-2 text-blue-500" />{{ isThai ? 'ที่อยู่อีเมล' : 'Email Address' }}
                </label>
                <input
                  type="email"
                  id="personalEmail"
                  v-model="userProfile.personalEmail"
                  :placeholder="isThai ? 'อีเมลของคุณ@ตัวอย่าง.com' : 'your.email@example.com'"
                  :class="['mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm',
                    theme === 'light' ? 'border-gray-300 text-black bg-white' : 'border-gray-600 text-white bg-gray-700']"
                />
              </div>
              <div>
                <label for="personalPhone" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                  <Phone class="inline-block w-4 h-4 mr-2 text-green-500" />{{ isThai ? 'เบอร์โทรศัพท์' : 'Phone Number' }}
                </label>
                <input
                  type="tel"
                  id="personalPhone"
                  v-model="userProfile.personalPhone"
                  :placeholder="isThai ? 'เช่น 0812345678' : 'e.g., 0812345678'"
                  :class="['mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm',
                    theme === 'light' ? 'border-gray-300 text-black bg-white' : 'border-gray-600 text-white bg-gray-700']"
                />
              </div>
              <div class="md:col-span-2 lg:col-span-3">
                <label for="personalAddress" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                  {{ isThai ? 'ที่อยู่' : 'Street Address' }}
                </label>
                <textarea
                  id="personalAddress"
                  v-model="userProfile.personalAddress"
                  rows="2"
                  :placeholder="isThai ? 'บ้านเลขที่, ถนน, หมู่บ้าน/อาคาร' : 'House No., Street Name, Village/Building'"
                  :class="['mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm',
                    theme === 'light' ? 'border-gray-300 text-black bg-white' : 'border-gray-600 text-white bg-gray-700']"
                ></textarea>
              </div>
              <div>
                <label for="province" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                  {{ isThai ? 'จังหวัด' : 'Province' }}
                </label>
                <input
                  type="text"
                  id="province"
                  v-model="userProfile.personalProvince"
                  :placeholder="isThai ? 'เช่น กรุงเทพมหานคร' : 'e.g., Bangkok'"
                  :class="['mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm',
                    theme === 'light' ? 'border-gray-300 text-black bg-white' : 'border-gray-600 text-white bg-gray-700']"
                />
              </div>
              <div>
                <label for="district" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                  {{ isThai ? 'อำเภอ/เขต' : 'District' }}
                </label>
                <input
                  type="text"
                  id="district"
                  v-model="userProfile.personalDistrict"
                  :placeholder="isThai ? 'เช่น พระนคร' : 'e.g., Phra Nakhon'"
                  :class="['mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm',
                    theme === 'light' ? 'border-gray-300 text-black bg-white' : 'border-gray-600 text-white bg-gray-700']"
                />
              </div>
              <div>
                <label for="subdistrict" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                  {{ isThai ? 'ตำบล/แขวง' : 'Subdistrict' }}
                </label>
                <input
                  type="text"
                  id="subdistrict"
                  v-model="userProfile.personalSubdistrict"
                  :placeholder="isThai ? 'เช่น พระบรมมหาราชวัง' : 'e.g., Phra Borom Maha Ratchawang'"
                  :class="['mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm',
                    theme === 'light' ? 'border-gray-300 text-black bg-white' : 'border-gray-600 text-white bg-gray-700']"
                />
              </div>
              <div>
                <label for="postalCode" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                  {{ isThai ? 'รหัสไปรษณีย์' : 'Postal Code' }}
                </label>
                <input
                  type="text"
                  id="postalCode"
                  v-model="userProfile.personalPostalCode"
                  :placeholder="isThai ? 'เช่น 10200' : 'e.g., 10200'"
                  :class="['mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm',
                    theme === 'light' ? 'border-gray-300 text-black bg-white' : 'border-gray-600 text-white bg-gray-700']"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  <Calendar class="inline-block w-4 h-4 mr-2 text-gray-500" />{{ isThai ? 'วันที่เข้าร่วม' : 'Joined Date' }}
                </label>
                <input
                  type="text"
                  :value="userProfile.createdAt ? new Date(userProfile.createdAt).toLocaleDateString(isThai ? 'th-TH' : 'en-GB') : (isThai ? 'ไม่มีข้อมูล' : 'N/A')"
                  readonly
                  :class="['mt-1 block w-full px-3 py-2 border rounded-md shadow-sm sm:text-sm',
                    theme === 'light' ? 'border-gray-300 text-gray-600 bg-gray-100' : 'border-gray-600 text-gray-400 bg-gray-700']"
                />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-1">
                  <Clock class="inline-block w-4 h-4 mr-2 text-gray-500" />{{ isThai ? 'อัปเดตล่าสุด' : 'Last Updated' }}
                </label>
                <input
                  type="text"
                  :value="userProfile.updatedAt ? new Date(userProfile.updatedAt).toLocaleString(isThai ? 'th-TH' : 'en-GB') : (isThai ? 'ไม่มีข้อมูล' : 'N/A')"
                  readonly
                  :class="['mt-1 block w-full px-3 py-2 border rounded-md shadow-sm sm:text-sm',
                    theme === 'light' ? 'border-gray-300 text-gray-600 bg-gray-100' : 'border-gray-600 text-gray-400 bg-gray-700']"
                />
              </div>
            </div>
            <div class="mt-8 text-right">
              <button
                @click="savePersonalInformation"
                :disabled="isSaving"
                :class="['px-8 py-3 font-semibold rounded-lg shadow-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
                  theme === 'light' ? 'bg-indigo-600 hover:bg-indigo-700 text-white focus:ring-indigo-500 focus:ring-offset-gray-50' : 'bg-indigo-700 hover:bg-indigo-800 text-white focus:ring-indigo-600 focus:ring-offset-gray-800']"
              >
                <span v-if="!isSaving" class="flex items-center justify-center">
                  <CheckCircle class="w-5 h-5 mr-2" /> {{ isThai ? 'บันทึกข้อมูลส่วนตัว' : 'Save Personal Info' }}
                </span>
                <span v-else class="flex items-center justify-center">
                  <Loader2 class="animate-spin -ml-1 mr-3 h-5 w-5" />
                  {{ isThai ? 'กำลังบันทึก...' : 'Saving...' }}
                </span>
              </button>
            </div>
          </div>

          <div :class="['rounded-xl shadow-lg p-6 mb-8 border', theme === 'light' ? 'bg-white border-gray-200' : 'bg-gray-800 border-gray-700']">
            <h3 :class="['text-2xl font-bold mb-6 flex items-center gap-2', theme === 'light' ? 'text-gray-800' : 'text-white']">
              <Key class="w-6 h-6 text-red-500" />
              {{ isThai ? 'เปลี่ยนรหัสผ่าน' : 'Change Password' }}
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <div>
                <label for="currentPassword" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                  {{ isThai ? 'รหัสผ่านปัจจุบัน' : 'Current Password' }}
                </label>
                <input
                  type="password"
                  id="currentPassword"
                  v-model="passwordFields.currentPassword"
                  :placeholder="isThai ? 'ป้อนรหัสผ่านปัจจุบันของคุณ' : 'Enter your current password'"
                  :class="['mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm',
                    theme === 'light' ? 'border-gray-300 text-black bg-white' : 'border-gray-600 text-white bg-gray-700']"
                />
              </div>
              <div></div> <div>
                <label for="newPassword" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                  {{ isThai ? 'รหัสผ่านใหม่' : 'New Password' }}
                </label>
                <input
                  type="password"
                  id="newPassword"
                  v-model="passwordFields.newPassword"
                  :placeholder="isThai ? 'ป้อนรหัสผ่านใหม่' : 'Enter new password'"
                  :class="['mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm',
                    theme === 'light' ? 'border-gray-300 text-black bg-white' : 'border-gray-600 text-white bg-gray-700']"
                />
                <p :class="['mt-1 text-xs', theme === 'light' ? 'text-gray-500' : 'text-gray-400']">
                  {{ isThai ? 'อย่างน้อย 6 ตัวอักษร รวมถึงตัวเลขและสัญลักษณ์ที่แนะนำ' : 'Minimum 6 characters, including numbers and symbols recommended.' }}
                </p>
              </div>
              <div>
                <label for="confirmNewPassword" :class="['block text-sm font-medium mb-1', theme === 'light' ? 'text-gray-700' : 'text-gray-300']">
                  {{ isThai ? 'ยืนยันรหัสผ่านใหม่' : 'Confirm New Password' }}
                </label>
                <input
                  type="password"
                  id="confirmNewPassword"
                  v-model="passwordFields.confirmNewPassword"
                  :placeholder="isThai ? 'ยืนยันรหัสผ่านใหม่' : 'Confirm new password'"
                  :class="['mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 sm:text-sm',
                    theme === 'light' ? 'border-gray-300 text-black bg-white' : 'border-gray-600 text-white bg-gray-700']"
                />
              </div>
            </div>
            <div class="mt-8 text-right">
              <button
                @click="updatePassword"
                :disabled="isUpdatingPassword"
                :class="['px-8 py-3 font-semibold rounded-lg shadow-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed',
                  theme === 'light' ? 'bg-red-600 hover:bg-red-700 text-white focus:ring-red-500 focus:ring-offset-gray-50' : 'bg-red-700 hover:bg-red-800 text-white focus:ring-red-600 focus:ring-offset-gray-800']"
              >
                <span v-if="!isUpdatingPassword" class="flex items-center justify-center">
                  <Key class="w-5 h-5 mr-2" /> {{ isThai ? 'อัปเดตรหัสผ่าน' : 'Update Password' }}
                </span>
                <span v-else class="flex items-center justify-center">
                  <Loader2 class="animate-spin -ml-1 mr-3 h-5 w-5" />
                  {{ isThai ? 'กำลังอัปเดต...' : 'Updating...' }}
                </span>
              </button>
            </div>
          </div>
        </div>
        <div v-else class="text-center py-10">
          <p :class="['text-xl font-medium', theme === 'light' ? 'text-gray-500' : 'text-gray-400']">
            {{ isThai ? 'ไม่มีข้อมูลโปรไฟล์' : 'No profile data available.' }}
          </p>
          <p :class="['text-md mt-2', theme === 'light' ? 'text-gray-600' : 'text-gray-300']">
            {{ isThai ? 'โปรดตรวจสอบให้แน่ใจว่าคุณเข้าสู่ระบบอย่างถูกต้อง' : 'Please ensure you are logged in correctly.' }}
          </p>
        </div>
      </div>
    </div>
  </component>
</template>

<style scoped>
/* Global notification transitions */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

@keyframes fade-in-down {
  from {
    opacity: 0;
    transform: translateY(-20px) translateX(-50%);
  }
  to {
    opacity: 1;
    transform: translateY(0) translateX(-50%);
  }
}

.animate-fade-in-down {
  animation: fade-in-down 0.5s forwards;
}
</style>