<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth' // Assuming useAuthStore exists
import {
  Sun, Moon, Bell, Search, UserCircle, ChevronDown, ChevronUp, LogOut, Settings, Menu, Languages
} from 'lucide-vue-next'

const router = useRouter()
const authStore = useAuthStore()
const user = ref(JSON.parse(localStorage.getItem('user')) || {});

// Reactive state for the current theme
const theme = ref(localStorage.getItem('theme') || 'light');
// Reactive state for the current language
const lang = ref(localStorage.getItem('lang') || 'en'); // 'en' for English, 'th' for Thai

const currentTime = ref('');
const isUserDropdownOpen = ref(false);
const searchTerm = ref('');

// Props for mobile menu toggle (emitted from layout)
const emit = defineEmits(['toggleMobileAside']);

/**
 * Toggles the theme between 'light' and 'dark'.
 * Stores the preference in localStorage and applies it to the document element.
 */
const toggleTheme = () => {
  theme.value = theme.value === 'light' ? 'dark' : 'light';
  localStorage.setItem('theme', theme.value);
  document.documentElement.classList.toggle('dark', theme.value === 'dark');
  // window.location.reload() // Reloading here might not be necessary if CSS variables are used
};

/**
 * Toggles the language between 'en' (English) and 'th' (Thai).
 * Stores the preference in localStorage and updates the document element's lang attribute.
 */
const toggleThaiLang = () => {
  lang.value = lang.value === 'en' ? 'th' : 'en';
  localStorage.setItem('lang', lang.value);
  document.documentElement.lang = lang.value;
  updateTime(); // Update time immediately to reflect language change
  window.location.reload()
};

// Computed property to check if current language is Thai
const isThai = computed(() => lang.value === 'th');

/**
 * Updates the current time every second, formatted based on current language.
 */
let timerInterval = null;
const updateTime = () => {
  const options = { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true };
  currentTime.value = new Date().toLocaleTimeString(isThai.value ? 'th-TH' : 'en-US', options);
};

// Computed property for localized date string
const localizedDate = computed(() => {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  return new Date().toLocaleDateString(isThai.value ? 'th-TH' : 'en-US', options);
});

// Computed property for localized search placeholder
const searchPlaceholder = computed(() => {
  return isThai.value ? 'ค้นหาอะไรก็ได้...' : 'Search anything...';
});


/**
 * Toggles the visibility of the user dropdown menu.
 */
const toggleUserDropdown = () => {
  isUserDropdownOpen.value = !isUserDropdownOpen.value;
};

/**
 * Handles the search functionality.
 */
const performSearch = () => {
  if (searchTerm.value.trim()) {
    console.log('Searching for:', searchTerm.value.trim());
    // In a real application, you'd trigger a search API call or filter data here
    // router.push({ path: '/search', query: { q: searchTerm.value.trim() } })
  }
};

/**
 * Navigates to user settings based on role.
 */
const goToSettings = () => {
  router.push('/setting');
  isUserDropdownOpen.value = false;
};

/**
 * Navigates to notification page based on role.
 */
const goToNotification = () => {
  router.push('/notification');
  isUserDropdownOpen.value = false;
};

/**
 * Handles user logout.
 */
const handleLogout = () => {
  authStore.logout();
  isUserDropdownOpen.value = false;
};

// Lifecycle hooks
onMounted(() => {
  // Initialize theme on mount
  document.documentElement.classList.toggle('dark', theme.value === 'dark');

  // Initialize language on mount
  document.documentElement.lang = lang.value;

  // Start updating time
  updateTime();
  timerInterval = setInterval(updateTime, 1000);
});

onUnmounted(() => {
  // Clear time interval on unmount to prevent memory leaks
  clearInterval(timerInterval);
});
</script>

<template>
  <header
    :class="['h-20 border-b flex items-center px-8 justify-between shadow-sm sticky top-0 z-40 transition-colors duration-300',
      theme === 'light' ? 'bg-white border-gray-200' : 'bg-gray-900 border-gray-700']"
  >
    <div class="flex items-center gap-4">
      <button @click="emit('toggleMobileAside')"
        :class="['md:hidden p-2 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2',
          theme === 'light' ? 'text-gray-600 hover:bg-gray-100 focus:ring-blue-500' : 'text-black hover:bg-gray-700 focus:ring-blue-400']"
        aria-label="Toggle mobile menu">
        <Menu class="w-7 h-7" />
      </button>
      <div
        :class="['ml-4 text-sm font-medium transition-colors duration-300',
          theme === 'light' ? 'text-gray-600' : 'text-white']"
      >
        {{ localizedDate }}
        | {{ currentTime }}
      </div>
    </div>
    <div class="flex items-center gap-6">
      <button @click="toggleThaiLang"
        :class="['p-2 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 flex items-center gap-2',
          theme === 'light' ? 'text-gray-600 hover:bg-gray-100 focus:ring-blue-500' : 'text-white hover:bg-gray-700 focus:ring-blue-400']"
        aria-label="Toggle language">
        <Languages class="w-6 h-6" />
        <span class="text-sm font-medium">{{ isThai ? 'TH' : 'EN' }}</span>
      </button>
      <div class="relative">
        <button @click="toggleUserDropdown"
          :class="['flex items-center gap-2 cursor-pointer group p-2 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2',
            theme === 'light' ? 'hover:bg-gray-100 focus:ring-blue-500' : 'hover:bg-gray-700 focus:ring-blue-400']"
          aria-haspopup="true" :aria-expanded="isUserDropdownOpen">
          <UserCircle :class="['w-9 h-9', theme === 'light' ? 'text-purple-600' : 'text-gray-400']" />
          <span
            :class="['text-lg font-medium hidden lg:block transition-colors duration-200',
              theme === 'light' ? 'text-black group-hover:text-purple-700' : 'text-gray-100 group-hover:text-purple-400']"
          >
            {{ user.username }}!
          </span>
          <component :is="isUserDropdownOpen ? ChevronUp : ChevronDown"
            :class="['w-4 h-4 ml-1 hidden lg:block transition-transform duration-200',
              theme === 'light' ? 'text-gray-500 group-hover:text-purple-700' : 'text-gray-400 group-hover:text-purple-400']"
          />
        </button>

        <transition name="slide-fade-down">
          <div v-if="isUserDropdownOpen"
            :class="['absolute right-0 mt-2 w-48 rounded-md shadow-lg py-1 ring-1 ring-opacity-5 focus:outline-none z-50 transform origin-top-right',
              theme === 'light' ? 'bg-white ring-black' : 'bg-gray-700 ring-gray-600']"
          >
            <a @click="goToSettings"
              :class="['flex items-center px-4 py-2 text-sm cursor-pointer transition-colors duration-200',
                theme === 'light' ? 'text-black hover:bg-gray-100 hover:text-purple-700' : 'text-gray-100 hover:bg-gray-600 hover:text-purple-400']"
            >
              <Settings :class="['w-4 h-4 mr-3', theme === 'light' ? 'text-gray-500' : 'text-white']" />
              Settings
            </a>

            <div :class="['my-1', theme === 'light' ? 'border-t border-gray-100' : 'border-t border-gray-600']"></div>

            <a @click="handleLogout"
              :class="['flex items-center px-4 py-2 text-sm cursor-pointer transition-colors duration-200',
                theme === 'light' ? 'text-red-700 hover:bg-red-50 hover:text-red-800' : 'text-red-400 hover:bg-red-900 hover:text-red-300']"
            >
              <LogOut :class="['w-4 h-4 mr-3', theme === 'light' ? 'text-red-500' : 'text-red-400']" />
              Logout
            </a>
          </div>
        </transition>
      </div>
    </div>
  </header>
</template>

<style scoped>
/* Transition for dropdown menu */
.slide-fade-down-enter-active,
.slide-fade-down-leave-active {
  transition: all 0.2s ease-out;
}

.slide-fade-down-enter-from,
.slide-fade-down-leave-to {
  transform: translateY(-10px);
  opacity: 0;
}
</style>
