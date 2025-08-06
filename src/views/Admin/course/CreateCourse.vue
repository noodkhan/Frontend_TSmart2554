<script setup>
import { ref, watch , computed} from 'vue'
import { Plus, XCircle, Sun, Moon } from 'lucide-vue-next'
import AdminNavbarLayouts from '../../../layouts/AdminNavbarLayouts.vue'
import Swal from 'sweetalert2'
import axios from "axios"

// 🔥 Theme
const theme = ref(localStorage.getItem('theme') || 'light')

// Reactive state for the current language, read directly from localStorage.
const lang = ref(localStorage.getItem('lang') || 'en'); // 'en' for English, 'th' for Thai

// Computed property to check if current language is Thai
const isThai = computed(() => lang.value === 'th');


// Watch for changes in the 'lang' ref and update documentElement lang attribute accordingly
watch(lang, (newLang) => {
  document.documentElement.lang = newLang;
}, { immediate: true });


watch(theme, (newTheme) => {
  localStorage.setItem('theme', newTheme)
  document.documentElement.classList.toggle('dark', newTheme === 'dark')
})

// 🔥 User ID (Example)
const id = JSON.parse(localStorage.getItem('user'))._id

// 🔥 Form Data
const courseTopic = ref('')
const courseDescription = ref('')
const courseImage = ref(null)
const courseImageUrl = ref(null)
const courseStatus = ref('private')
const isSubmitting = ref(false)

// 🔥 Image Upload
const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    courseImage.value = file
    const reader = new FileReader()
    reader.onload = (e) => {
      courseImageUrl.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const removeImage = () => {
  courseImage.value = null
  courseImageUrl.value = null
  const fileInput = document.getElementById('courseImageUpload')
  if (fileInput) fileInput.value = ''
}

// 🔥 Status Toggle
const toggleCourseStatus = () => {
  courseStatus.value = courseStatus.value === 'private' ? 'public' : 'private'
}

// 🔥 Toast Notification
const toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 2500,
  timerProgressBar: true
})

// 🔥 Create Course
const handleCreateClick = () => {
  Swal.fire({
    title: 'Are you sure?',
    text: "Do you want to create this course?",
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#10b981',
    cancelButtonColor: '#ef4444',
    confirmButtonText: 'Yes, create it!'
  }).then((result) => {
    if (result.isConfirmed) {
      isSubmitting.value = true
      createCourse().finally(() => {
        isSubmitting.value = false
      })
    }
  })
}

const createCourse = async () => {
  const payload = {
    courseTopic: courseTopic.value,
    courseDescription: courseDescription.value,
    status: courseStatus.value,
    creator: id
  }

  try {
    const response = await axios.post(`${import.meta.env.VITE_API_URL}/admin/createcourse`, payload, {
      headers: { 'Content-Type': 'application/json' }
    })

    toast.fire({ icon: 'success', title: 'Course created' })

    Swal.fire('Created!', 'Your course has been created successfully.', 'success')
    resetForm()
  } catch (error) {
    console.error('Error creating course:', error.response?.data || error.message)
    Swal.fire('Error!', 'Failed to create course. Please try again.', 'error')
  }
}

// 🔥 Reset Form
const resetForm = () => {
  courseTopic.value = ''
  courseDescription.value = ''
  courseStatus.value = 'private'
  removeImage()
}

</script>


<template>
  <!-- The outermost div now dynamically sets the 'lang' attribute based on 'isThai' -->
  <div :lang="isThai ? 'th' : 'en'">
    <AdminNavbarLayouts>
      <!-- 🔥 Progress Bar -->
      <div v-if="isSubmitting" class="w-full h-1 bg-gradient-to-r from-purple-500 to-indigo-600 animate-pulse"></div>

      <div :class="theme === 'dark' ? 'dark' : ''">
        <div class="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-8">
          <div class="max-w-4xl mx-auto bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden">
            <!-- Header -->
            <div class="p-8 border-b border-gray-200 dark:border-gray-700">
              <h2 class="text-4xl font-extrabold text-gray-800 dark:text-white text-center">
                {{ isThai ? 'สร้างคอร์สใหม่ของคุณ' : 'Craft Your New Course' }}
              </h2>
              <p class="mt-2 text-lg text-gray-600 dark:text-gray-300 text-center">
                {{ isThai ? 'กรอกรายละเอียดเพื่อสร้างเนื้อหาการศึกษาของคุณให้มีชีวิตชีวา' : 'Fill in the details to bring your educational content to life.' }}
              </p>

              <!-- Access Denied message -->
              <p class="mt-4 text-center text-red-500 font-bold">
                {{ isThai ? 'การเข้าถึงถูกปฏิเสธ' : 'Access Denied' }}
              </p>

              <!-- Status Toggle -->
              <div class="mt-6 flex justify-center">
                <button @click="toggleCourseStatus"
                  :class="[
                    'px-6 py-3 rounded-full text-white font-semibold transition-all transform hover:scale-105 shadow-lg',
                    courseStatus === 'private'
                      ? 'bg-red-600 hover:bg-red-700'
                      : 'bg-green-600 hover:bg-green-700'
                  ]">
                  {{ isThai ? (courseStatus === 'private' ? 'ตั้งเป็นสาธารณะ' : 'ตั้งเป็นส่วนตัว') : (courseStatus === 'private' ? 'Set to Public' : 'Set to Private') }}
                </button>
              </div>
              <p class="mt-2 text-sm text-gray-500 dark:text-gray-400 text-center">
                {{ isThai ? 'สถานะปัจจุบัน:' : 'Current Status:' }}
                <span :class="{
                  'font-bold': true,
                  'text-red-600': courseStatus === 'private',
                  'text-green-600': courseStatus === 'public'
                }">
                  {{ courseStatus.toUpperCase() }}
                </span>
              </p>
            </div>

            <!-- Form -->
            <form @submit.prevent="handleCreateClick" class="p-8 space-y-8">
              <!-- Topic -->
              <div>
                <label for="courseTopic" class="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                  {{ isThai ? 'หัวข้อคอร์ส' : 'Course Topic' }}
                </label>
                <input id="courseTopic" v-model="courseTopic" required
                  class="mt-1 block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 text-lg bg-white dark:bg-gray-800 dark:text-white"
                  :placeholder="isThai ? 'เช่น การแนะนำการพัฒนาเว็บ' : 'e.g., Introduction to Web Development'" />
              </div>

              <!-- Description -->
              <div>
                <label for="courseDescription" class="block text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">
                  {{ isThai ? 'คำอธิบายคอร์ส' : 'Course Description' }}
                </label>
                <textarea id="courseDescription" v-model="courseDescription" rows="5"
                  class="mt-1 block w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm focus:ring-purple-500 focus:border-purple-500 transition-all duration-200 text-base bg-white dark:bg-gray-800 dark:text-white"
                  :placeholder="isThai ? 'ให้ภาพรวมโดยละเอียดของคอร์สของคุณ สิ่งที่นักเรียนจะได้เรียนรู้ ฯลฯ' : 'Provide a detailed overview of your course, what students will learn, etc.'"></textarea>
              </div>

              <!-- Submit -->
              <div class="pt-6">
                <button type="submit"
                  class="w-full flex justify-center py-3 px-6 border border-transparent rounded-xl shadow-lg text-lg font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-700 hover:from-purple-700 hover:to-indigo-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-all duration-300 transform hover:-translate-y-0.5">
                  {{ isThai ? 'สร้างคอร์ส' : 'Create Course' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </AdminNavbarLayouts>
  </div>
</template>



<style scoped>
</style>
