<template>
  <div>
    <Header @toggleMobileAside="toggleMobileAside" />

    <div class="flex min-h-screen bg-gray-100">
      <div v-if="isMobileAsideOpen" @click="toggleMobileAside" class="fixed inset-0 duration-300"></div>

      <aside
        :class="{
          'fixed inset-y-0 left-0 z-30 flex flex-col w-72 p-6 shadow-xl border-r transform transition-transform duration-300 ease-in-out': true,
          'translate-x-0': isMobileAsideOpen,
          '-translate-x-full': !isMobileAsideOpen && !isDesktop, // Hide on mobile if closed
          'md:translate-x-0 md:static md:shadow-lg': true, // Always visible on desktop, no fixed positioning
          'bg-white border-gray-100': true, // Fixed to light theme
          'top-20': true, // Add top padding equal to header height (h-20 is 80px)
        }"
      >
        <button
          @click="toggleMobileAside"
          :class="['md:hidden absolute top-4 right-4 p-2 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2',
            'bg-gray-100 text-gray-600 hover:bg-gray-200']"
          >
          <X class="w-6 h-6" />
        </button>

        <div class="flex flex-col items-center px-4">
          <router-link to="/admin" @click="isMobileAsideOpen = false">
            <img src='./../assets/logo3.png' alt="logo"
              class="w-24 h-24 rounded-full object-cover border-4 border-purple-200 shadow-md transform hover:scale-105 transition-transform duration-200" />
          </router-link>

          <h1
            class="uppercase mt-4 text-3xl font-extrabold bg-gradient-to-r from-purple-700 to-indigo-900 bg-clip-text text-transparent tracking-wide text-center">
            {{ user.role}}
          </h1>
          <p class="text-sm mt-1 text-black"> <p class="text-black">{{ user._id|| 'N/A' }}</p> </p>
        </div>

        <div class="my-6 border-b border-gray-200"></div> <nav class="flex-grow w-full text-base space-y-3 overflow-y-auto pb-4">
          <p class="font-semibold text-xs uppercase tracking-wider mb-2 text-gray-500"> {{ isThai ? 'แดชบอร์ด' : 'Dashboard' }}
          </p>

          <router-link to="/report" :class="['flex items-center gap-3 p-3.5 font-medium rounded-xl transition-colors duration-200 shadow-sm hover:shadow-md',
            'text-black hover:bg-purple-50', // Fixed to light theme hover
            { '!bg-purple-100 !text-purple-700 font-semibold shadow-md': router.currentRoute.value.path === '/report' }]"
          >
            <BadgeDollarSign class="w-5 h-5 text-yellow-600" />
            {{ isThai ? 'รายงานการเข้างาน' : 'Attendance Report' }}
          </router-link>


          <router-link to="/registrations" :class="['flex items-center gap-3 p-3.5 font-medium rounded-xl transition-colors duration-200 shadow-sm hover:shadow-md',
            'text-black hover:bg-purple-50', // Fixed to light theme hover
            { '!bg-purple-100 !text-purple-700 font-semibold shadow-md': router.currentRoute.value.path === '/registrations' }]"
          >
            <Bird class="w-5 h-5 text-pink-600" />
            {{ isThai ? 'รายงานการลงทะเบียน' : 'Registration Report' }}
          </router-link>

          <div class="my-6 border-b border-gray-200"></div> <p class="font-semibold text-xs uppercase tracking-wider mb-2 text-gray-500"> {{ isThai ? 'การจัดการ' : 'Management' }}
          </p>

          <div :class="['rounded-xl transition-all duration-100',
            isCourseSubmenuOpen ? 'bg-gray-100 shadow-md' : 'hover:bg-gray-50']"> <div @click="isCourseSubmenuOpen = !isCourseSubmenuOpen"
              :class="['flex justify-between items-center p-3.5 cursor-pointer font-medium rounded-xl transition-colors duration-200',
                'text-black hover:text-purple-700']"> <div class="flex items-center gap-3">
                <Package class="w-5 h-5 text-orange-600" />
                {{ isThai ? 'จัดการคอร์ส' : 'Course Management' }}
              </div>
              <component :is="isCourseSubmenuOpen ? ChevronUp : ChevronDown" class="w-4 h-4 text-gray-500" /> </div>

            <transition name="slide-fade">
              <div v-if="isCourseSubmenuOpen" class="pb-2 space-y-2 text-sm">
                <router-link to="/courses" :class="['flex items-center gap-3 ml-10 p-2 rounded-lg transition-colors duration-200',
                  'text-gray-600 hover:text-indigo-700 hover:bg-indigo-50', // Fixed to light theme hover
                  { '!text-indigo-700 font-semibold bg-indigo-100': router.currentRoute.value.path === '/courses' }]"
                >
                  <CheckCircle class="w-4 h-4 text-yellow-500" />
                  {{ isThai ? 'รายการคอร์ส' : 'Course List' }}
                </router-link>
                <router-link to="/createcourse" :class="['flex items-center gap-3 ml-10 p-2 rounded-lg transition-colors duration-200',
                  'text-gray-600 hover:text-indigo-700 hover:bg-indigo-50', // Fixed to light theme hover
                  { '!text-indigo-700 font-semibold bg-indigo-100': router.currentRoute.value.path === '/createcourse' }]"
                >
                  <PlusCircle class="w-4 h-4 text-green-500" />
                  {{ isThai ? 'สร้างคอร์ส' : 'Create Course' }}
                </router-link>
              </div>
            </transition>
          </div>

          <router-link to="/addEmployee" :class="['flex items-center gap-3 p-3.5 font-medium rounded-xl transition-colors duration-200 shadow-sm hover:shadow-md',
            'text-black hover:bg-purple-50', // Fixed to light theme hover
            { '!bg-purple-100 !text-purple-700 font-semibold shadow-md': router.currentRoute.value.path === '/addEmployee' }]"
          >
            <UserRoundCog class="w-5 h-5 text-purple-600" />
            {{ isThai ? 'จัดการพนักงาน' : 'Manage Employee' }}
          </router-link>

          <div class="my-6 border-b border-gray-200"></div> <p class="font-semibold text-xs uppercase tracking-wider mb-2 text-gray-500"> {{ isThai ? 'การตั้งค่าและเครื่องมือ' : 'Settings & Tools' }}
          </p>

          <router-link to="/sendemail" :class="['flex items-center gap-3 p-3.5 font-medium rounded-xl transition-colors duration-200 shadow-sm hover:shadow-md',
            'text-black hover:bg-purple-50', // Fixed to light theme hover
            { '!bg-purple-100 !text-purple-700 font-semibold shadow-md': router.currentRoute.value.path === '/sendemail' }]"
          >
            <Mail class="w-5 h-5 text-orange-500" />
            {{ isThai ? 'ส่งอีเมล' : 'Send Email' }}
          </router-link>

          <router-link to="/setting" :class="['flex items-center gap-3 p-3.5 font-medium rounded-xl transition-colors duration-200 shadow-sm hover:shadow-md',
            'text-black hover:bg-purple-50', // Fixed to light theme hover
            { '!bg-purple-100 !text-purple-700 font-semibold shadow-md': router.currentRoute.value.path === '/setting' }]"
          >
            <Settings class="w-5 h-5 text-cyan-500" />
            {{ isThai ? 'ตั้งค่าผู้ใช้' : 'User Settings' }}
          </router-link>

          <div class="my-6 border-b border-gray-200"></div> <p class="font-semibold text-xs uppercase tracking-wider mb-2 text-gray-500"> {{ isThai ? 'ข้อมูล' : 'Informations' }}
          </p>

          <router-link to="/helpcenter" :class="['flex items-center gap-3 p-3.5 font-medium rounded-xl transition-colors duration-200 shadow-sm hover:shadow-md',
            'text-black hover:bg-purple-50', // Fixed to light theme hover
            { '!bg-purple-100 !text-purple-700 font-semibold shadow-md': router.currentRoute.value.path === '/helpcenter' }]"
          >

            <BadgeDollarSign class="w-5 h-5 text-orange-500" />
            {{ isThai ? 'ศูนย์ช่วยเหลือ' : 'Help Center' }}

          </router-link>

          <div class="mt-auto pt-6">
            <button @click="authStore.logout()" class="flex items-center justify-center gap-3 w-full p-3.5 rounded-xl text-white font-bold bg-red-500 shadow-lg hover:bg-red-600 transition-colors duration-200 transform hover:scale-[1.01] active:scale-95">
              <LogOut class="w-5 h-5" />
              {{ isThai ? 'ออกจากระบบ' : 'Logout' }}
            </button>
          </div>

        </nav>
      </aside>

      <button
        @click="toggleMobileAside"
        class="fixed top-4 left-4 z-50 md:hidden p-3 rounded-full bg-blue-600 text-white shadow-lg hover:bg-blue-700 focus:outline-none transition-colors duration-200"
      >
        <Menu class="w-6 h-6" />
      </button>

      <div class="flex flex-col flex-1">
        <main :class="['flex-1 overflow-y-auto pt-20 ', 'bg-gray-50']"> <slot />
        </main>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, computed } from "vue";
import { Home, Bird, UserRoundCog, Package, ChevronDown, ChevronUp, LogOut, CheckCircle, PlusCircle, Mail, Settings, Menu, X , BadgeDollarSign } from 'lucide-vue-next'
import { useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth'
import Header from "../components/Header.vue";

const router = useRouter();
const authStore = useAuthStore();
const isMobileAsideOpen = ref(false);

const storedUserString= localStorage.getItem('user');
let initialUserData = {};
if (storedUserString) {
    try {
        initialUserData = JSON.parse(storedUserString);
    } catch (e) {
        console.error("Error parsing user data from localStorage:", e);
        localStorage.removeItem('user');
        router.push('/');
    }
} else {
    // Optionally set an error message or redirect if no user data is found
}
const user = ref(initialUserData);

const isCourseSubmenuOpen = ref(false);

// Reactive state for the current language, read directly from localStorage.
const lang = ref(localStorage.getItem('lang') || 'en'); // 'en' for English, 'th' for Thai

// Computed property to check if current language is Thai
const isThai = computed(() => lang.value === 'th');


// Listen for changes in localStorage 'lang' to reactively update in this component
onMounted(() => {
  const handleStorageChange = (event) => {
    // Listen for changes to the 'lang' key
    if (event.key === 'lang') {
      lang.value = event.newValue || 'en';
      document.documentElement.lang = lang.value; // Update document lang attribute
    }
  };
  window.addEventListener('storage', handleStorageChange);

  // Initial application of lang attribute to document element on mount
  document.documentElement.lang = lang.value;

  onUnmounted(() => {
    window.removeEventListener('storage', handleStorageChange);
  });
});

// Watch for changes in the 'lang' ref and update documentElement lang attribute accordingly
watch(lang, (newLang) => {
  document.documentElement.lang = newLang;
}, { immediate: true });

// Track desktop/mobile state for sidebar behavior
const isDesktop = ref(window.innerWidth >= 768); // Tailwind's 'md' breakpoint

const updateIsDesktop = () => {
  isDesktop.value = window.innerWidth >= 768;
  // If we transition from mobile to desktop, ensure the mobile sidebar is closed
  if (isDesktop.value && isMobileAsideOpen.value) {
    isMobileAsideOpen.value = false;
  }
};

onMounted(() => {
  window.addEventListener('resize', updateIsDesktop);


  // Initialize language on mount
  document.documentElement.lang = lang.value;


});

onUnmounted(() => {
  window.removeEventListener('resize', updateIsDesktop);
});

function toggleMobileAside() {
  isMobileAsideOpen.value = !isMobileAsideOpen.value;
}
</script>

<style scoped>
/* Specific animation for mobile sidebar */
.fixed.transform {
  transition-property: transform;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 300ms;
}

/* Base styles for router-link active state to ensure consistent padding and hover */

.router-link-active:not(.no-active-style) {
  /* These will be overridden by conditional classes if defined */
}

/* Specific active link styles for light theme (kept these as the default now) */
.router-link-active.bg-purple-100 {
  background-color: #f3e8ff; /* bg-purple-100 equivalent */
  color: #6d28d9; /* text-purple-700 equivalent */
  font-weight: 600; /* semi-bold */
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* shadow-sm equivalent */
}

.router-link-active.bg-indigo-100 {
  background-color: #e0e7ff; /* bg-indigo-100 equivalent */
  color: #4338ca; /* text-indigo-700 equivalent */
  font-weight: 600; /* semi-bold */
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* shadow-sm equivalent */
}


/* Removed all dark theme-specific active link styles */


/* Transition for submenu */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease-out;
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(-10px);
  opacity: 0;
}
</style>