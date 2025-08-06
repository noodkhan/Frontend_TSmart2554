<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
// Import Lucide icons directly for better control and bundling
import { Facebook, Twitter, Github, Linkedin, Mail, Sun, Moon } from 'lucide-vue-next'; // Added Sun/Moon for potential theme indicator/toggle if needed within footer (though Header handles it)

const router = useRouter()

// Reactive state for the current theme, read directly from localStorage.
// This allows the footer to react to changes triggered by the Header's toggleTheme function.
const theme = ref(localStorage.getItem('theme') || 'light');

/**
 * Handles storage changes to update the theme reactively.
 * This listener catches changes to 'theme' in localStorage, including those
 * initiated by the Header component's toggleTheme function.
 */
const handleStorageChange = (event) => {
  if (event.key === 'theme') {
    theme.value = event.newValue || 'light';
  }
};

onMounted(() => {
  window.addEventListener('storage', handleStorageChange);
});

onUnmounted(() => {
  window.removeEventListener('storage', handleStorageChange);
});

// No need for separate functions for navigation, router-link handles it directly.
</script>

<template>
  <footer
    :class="['py-10 sm:py-12 shadow-inner-lg transition-colors duration-300',
      theme === 'light' ? 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800' : 'bg-gradient-to-r from-gray-900 to-gray-800 text-gray-200']"
  >
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-12 pb-8 border-b"
           :class="theme === 'light' ? 'border-gray-200' : 'border-gray-800'">

        <!-- Brand Info & Social Media -->
        <div class="col-span-1 md:col-span-2 lg:col-span-1">
          <h2
            :class="['text-4xl font-extrabold mb-4 tracking-wider leading-tight',
              theme === 'light' ? 'text-blue-700' : 'text-blue-400']"
          >
            PCElemac
          </h2>
          <p
            :class="['text-sm leading-relaxed max-w-xs',
              theme === 'light' ? 'text-gray-600' : 'text-gray-400']"
          >
            Empowering your learning journey with cutting-edge courses and intuitive tools for seamless growth.
          </p>
          <div class="flex space-x-5 mt-6">
            <a href="#" :class="['transform hover:scale-110 transition-all duration-200',
              theme === 'light' ? 'text-gray-600 hover:text-blue-600' : 'text-gray-400 hover:text-blue-300']" aria-label="Facebook">
              <Facebook class="w-6 h-6" />
            </a>
            <a href="#" :class="['transform hover:scale-110 transition-all duration-200',
              theme === 'light' ? 'text-gray-600 hover:text-blue-600' : 'text-gray-400 hover:text-blue-300']" aria-label="Twitter">
              <Twitter class="w-6 h-6" />
            </a>
            <a href="#" :class="['transform hover:scale-110 transition-all duration-200',
              theme === 'light' ? 'text-gray-600 hover:text-blue-600' : 'text-gray-400 hover:text-blue-300']" aria-label="GitHub">
              <Github class="w-6 h-6" />
            </a>
            <a href="#" :class="['transform hover:scale-110 transition-all duration-200',
              theme === 'light' ? 'text-gray-600 hover:text-blue-600' : 'text-gray-400 hover:text-blue-300']" aria-label="LinkedIn">
              <Linkedin class="w-6 h-6" />
            </a>
          </div>
        </div>

        <!-- Company Links -->
        <div>
          <h3 :class="['text-xl font-bold mb-5', theme === 'light' ? 'text-gray-900' : 'text-gray-100']">Company</h3>
          <ul :class="['space-y-3 text-base', theme === 'light' ? 'text-black' : 'text-white']">
            <li><router-link to="/about" :class="['hover:text-blue-600 transition-colors duration-200', theme === 'dark' ? 'hover:text-blue-300' : '']">About Us</router-link></li>
            <li><router-link to="/contact" :class="['hover:text-blue-600 transition-colors duration-200', theme === 'dark' ? 'hover:text-blue-300' : '']">Contact</router-link></li>
            <li><router-link to="/careers" :class="['hover:text-blue-600 transition-colors duration-200', theme === 'dark' ? 'hover:text-blue-300' : '']">Careers</router-link></li>
            <li><router-link to="/blogs" :class="['hover:text-blue-600 transition-colors duration-200', theme === 'dark' ? 'hover:text-blue-300' : '']">Our Blog</router-link></li>
          </ul>
        </div>

        <!-- Support Links -->
        <div>
          <h3 :class="['text-xl font-bold mb-5', theme === 'light' ? 'text-gray-900' : 'text-gray-100']">Support</h3>
          <ul :class="['space-y-3 text-base', theme === 'light' ? 'text-black' : 'text-white']">
            <li><router-link to="/helpcenter" :class="['hover:text-blue-600 transition-colors duration-200', theme === 'dark' ? 'hover:text-blue-300' : '']">Help Center</router-link></li>
            <li><router-link to="/faq" :class="['hover:text-blue-600 transition-colors duration-200', theme === 'dark' ? 'hover:text-blue-300' : '']">FAQs</router-link></li>
            <li><router-link to="/community" :class="['hover:text-blue-600 transition-colors duration-200', theme === 'dark' ? 'hover:text-blue-300' : '']">Community Forum</router-link></li>
          </ul>
        </div>

        <!-- Stay Updated / Newsletter -->
        <div>
          <h3 :class="['text-xl font-bold mb-5', theme === 'light' ? 'text-gray-900' : 'text-gray-100']">Stay Updated</h3>
          <p :class="['text-sm mb-4 leading-relaxed', theme === 'light' ? 'text-gray-600' : 'text-gray-400']">
            Join our newsletter to get the latest updates, special offers, and insights directly to your inbox.
          </p>
          <form @submit.prevent class="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              placeholder="Your email address"
              :class="['flex-1 px-4 py-2.5 rounded-lg border text-sm shadow-sm focus:outline-none focus:ring-2 transition-colors duration-200',
                theme === 'light' ? 'bg-white border-gray-300 text-gray-800 placeholder-gray-500 focus:ring-purple-500' : 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-400 focus:ring-purple-400']"
              aria-label="Email for newsletter subscription"
            />
            <button
              type="submit"
              :class="['px-6 py-2.5 rounded-lg text-sm font-semibold text-white shadow-md transform hover:scale-[1.01] active:scale-95 focus:outline-none focus:ring-2',
                theme === 'light' ? 'bg-purple-600 hover:bg-purple-700 focus:ring-purple-500' : 'bg-purple-800 hover:bg-purple-700 focus:ring-purple-400']"
            >
              Subscribe
            </button>
          </form>
        </div>
      </div>

      <div class="mt-8 pt-6 text-sm flex justify-between items-center flex-col md:flex-row gap-4"
           :class="theme === 'light' ? 'text-gray-600' : 'text-gray-400'">
        <p>&copy; {{ new Date().getFullYear() }} PCElemac. All rights reserved.</p>
        <div class="flex space-x-6">
          <router-link to="/policy" :class="['hover:text-blue-600 transition-colors duration-200', theme === 'dark' ? 'hover:text-blue-300' : '']">Privacy Policy</router-link>
          <router-link to="/terms" :class="['hover:text-blue-600 transition-colors duration-200', theme === 'dark' ? 'hover:text-blue-300' : '']">Terms of Service</router-link>
          <router-link to="/cookie" :class="['hover:text-blue-600 transition-colors duration-200', theme === 'dark' ? 'hover:text-blue-300' : '']">Cookie Policy</router-link>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
/* No specific custom styles needed as Tailwind utilities are sufficient */
</style>
