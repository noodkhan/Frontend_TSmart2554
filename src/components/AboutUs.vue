<script setup>
import { onMounted, ref, onUnmounted, watch } from 'vue' // Added onUnmounted and watch
import AdminNavbarLayouts from '../layouts/AdminNavbarLayouts.vue'
import PartnerNavbarLayouts from '../layouts/PartnerNavbarLayouts.vue'

const companyName = ref('PCElemac')
const foundedYear = ref(2020)
const userRole = ref(null)

// Reactive state for the current theme, read directly from localStorage.
const theme = ref(localStorage.getItem('theme') || 'light');

// Listen for changes in localStorage 'theme' to reactively update background in this component
onMounted(() => {
  const handleStorageChange = (event) => {
    if (event.key === 'theme') {
      theme.value = event.newValue || 'light';
    }
  };
  window.addEventListener('storage', handleStorageChange);

  // Initial application of theme class to document element on mount
  document.documentElement.classList.toggle('dark', theme.value === 'dark');

  // Get user role from localStorage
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
});

// Watch for changes in the 'theme' ref and update documentElement class accordingly
watch(theme, (newTheme) => {
  document.documentElement.classList.toggle('dark', newTheme === 'dark');
}, { immediate: true }); // 'immediate: true' ensures it runs on initial load
</script>

<template>
  <component :is="userRole === 'admin' ? AdminNavbarLayouts : PartnerNavbarLayouts">
    <div :class="['min-h-screen font-sans antialiased', theme === 'light' ? 'bg-gray-50' : 'bg-gray-900']">
      <div class="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">

        <header class="text-center mb-16 pt-8">
          <p :class="['text-lg font-semibold mb-3', theme === 'light' ? 'text-indigo-600' : 'text-indigo-300']">Who We Are</p>
          <h1 :class="['text-5xl sm:text-6xl font-extrabold leading-tight tracking-tight', theme === 'light' ? 'text-gray-900' : 'text-white']">
            Innovating for a Brighter Future
          </h1>
          <p :class="['mt-6 text-xl max-w-3xl mx-auto', theme === 'light' ? 'text-gray-600' : 'text-gray-400']">
            At {{ companyName }}, we are committed to transforming ideas into reality through passion, dedication, and cutting-edge solutions.
          </p>
        </header>

        <section :class="['shadow-xl rounded-2xl p-8 md:p-12 mb-16', theme === 'light' ? 'bg-white' : 'bg-gray-800']">
          <div class="flex flex-col md:flex-row items-center md:space-x-12">
            <div class="md:w-1/2 mb-8 md:mb-0">
              <img src="https://images.unsplash.com/photo-1726137570741-ed4306ce2904?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDF8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Our Mission" class="rounded-xl shadow-lg transform hover:scale-105 transition duration-300 ease-in-out" />
            </div>
            <div class="md:w-1/2">
              <h2 :class="['text-4xl font-bold mb-6 border-b-4 pb-3', theme === 'light' ? 'text-gray-800 border-indigo-500' : 'text-white border-indigo-400']">
                Our Mission
              </h2>
              <p :class="['text-lg leading-relaxed mb-4', theme === 'light' ? 'text-black' : 'text-gray-300']">
                Our mission is to empower individuals and businesses with accessible, high-quality resources and innovative solutions. We believe in fostering growth, sparking creativity, and enabling success for all our stakeholders.
              </p>
              <p :class="['text-lg leading-relaxed', theme === 'light' ? 'text-black' : 'text-gray-300']">
                We strive to build a community where learning and collaboration thrive, driving positive change and a lasting impact in the digital world.
              </p>
            </div>
          </div>
        </section>

        <section :class="['bg-gradient-to-br text-white shadow-xl rounded-2xl p-8 md:p-12 mb-16', theme === 'light' ? 'from-indigo-700 to-purple-800' : 'from-indigo-900 to-purple-950']">
          <h2 class="text-4xl font-bold text-center mb-12 border-b-4 border-white pb-3">
            Our Core Values
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div :class="['flex flex-col items-center text-center backdrop-blur-sm p-6 rounded-lg transition duration-300 hover:scale-105', theme === 'light' ? 'bg-white bg-opacity-10 hover:bg-opacity-20' : 'bg-gray-700 bg-opacity-30 hover:bg-opacity-40']">
              <svg class="w-16 h-16 mb-4 text-indigo-200" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15l-5-5 1.41-1.41L11 14.17l7.59-7.59L20 8l-9 9z"/>
              </svg>
              <h3 class="text-2xl font-semibold mb-2">Integrity</h3>
              <p class="text-base opacity-90">
                We act with honesty and transparency, building trust with our community.
              </p>
            </div>
            <div :class="['flex flex-col items-center text-center backdrop-blur-sm p-6 rounded-lg transition duration-300 hover:scale-105', theme === 'light' ? 'bg-white bg-opacity-10 hover:bg-opacity-20' : 'bg-gray-700 bg-opacity-30 hover:bg-opacity-40']">
              <svg class="w-16 h-16 mb-4 text-indigo-200" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 5.69l5 4.5V18h-2v-6H9v6H7v-7.81l5-4.5M12 3L2 12h3v8h6v-6h2v6h6v-8h3L12 3z"/>
              </svg>
              <h3 class="text-2xl font-semibold mb-2">Innovation</h3>
              <p class="text-base opacity-90">
                We embrace creativity and continuously seek new ways to improve.
              </p>
            </div>
            <div :class="['flex flex-col items-center text-center backdrop-blur-sm p-6 rounded-lg transition duration-300 hover:scale-105', theme === 'light' ? 'bg-white bg-opacity-10 hover:bg-opacity-20' : 'bg-gray-700 bg-opacity-30 hover:bg-opacity-40']">
              <svg class="w-16 h-16 mb-4 text-indigo-200" fill="currentColor" viewBox="0 0 24 24">
                <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-4 0c1.66 0 2.99-1.34 2.99-3S13.66 5 12 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-4 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm-1 9c0 1.1-.9 2-2 2H5c-1.1 0-2-.9-2-2v-1c0-.55-.45-1-1-1s-1 .45-1 1v1c0 2.21 1.79 4 4 4h2c2.21 0 4-1.79 4-4v-1c0-.55-.45-1-1-1s-1 .45-1 1v1zm10 0c0 1.1-.9 2-2 2h-2c-1.1 0-2-.9-2-2v-1c0-.55-.45-1-1-1s-1 .45-1 1v1c0 2.21 1.79 4 4 4h2c2.21 0 4-1.79 4-4v-1c0-.55-.45-1-1-1s-1 .45-1 1v1zm-5 0c0 1.1-.9 2-2 2h-2c-1.1 0-2-.9-2-2v-1c0-.55-.45-1-1-1s-1 .45-1 1v1c0 2.21 1.79 4 4 4h2c2.21 0 4-1.79 4-4v-1c0-.55-.45-1-1-1s-1 .45-1 1v1z"/>
              </svg>
              <h3 class="text-2xl font-semibold mb-2">Collaboration</h3>
              <p class="text-base opacity-90">
                We believe in the power of working together to achieve shared goals.
              </p>
            </div>
            <div :class="['flex flex-col items-center text-center backdrop-blur-sm p-6 rounded-lg transition duration-300 hover:scale-105', theme === 'light' ? 'bg-white bg-opacity-10 hover:bg-opacity-20' : 'bg-gray-700 bg-opacity-30 hover:bg-opacity-40']">
              <svg class="w-16 h-16 mb-4 text-indigo-200" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
              </svg>
              <h3 class="text-2xl font-semibold mb-2">Excellence</h3>
              <p class="text-base opacity-90">
                We are dedicated to delivering the highest quality in everything we do.
              </p>
            </div>
          </div>
        </section>

        <section :class="['shadow-xl rounded-2xl p-8 md:p-12 mb-16', theme === 'light' ? 'bg-white' : 'bg-gray-800']">
          <div class="flex flex-col-reverse md:flex-row items-center md:space-x-12">
            <div class="md:w-1/2">
              <h2 :class="['text-4xl font-bold mb-6 border-b-4 pb-3', theme === 'light' ? 'text-gray-800 border-indigo-500' : 'text-white border-indigo-400']">
                Our Story
              </h2>
              <p :class="['text-lg leading-relaxed mb-4', theme === 'light' ? 'text-black' : 'text-gray-300']">
                Founded in {{ foundedYear.value }} by a small group of visionary technologists, {{ companyName }} began with a simple idea: to make complex concepts understandable and accessible to everyone. What started as a passion project quickly grew into a thriving platform.
              </p>
              <p :class="['text-lg leading-relaxed', theme === 'light' ? 'text-black' : 'text-gray-300']">
                Over the years, we've expanded our reach, refined our offerings, and built a global community, all while staying true to our core belief that education and innovation should be for all.
              </p>
            </div>
            <div class="md:w-1/2 mb-8 md:mb-0">
              <img src="https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&q=80&w=1770&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D" alt="Our Story" class="rounded-xl shadow-lg transform hover:scale-105 transition duration-300 ease-in-out" />
            </div>
          </div>
        </section>

        <section :class="['shadow-inner rounded-2xl p-8 md:p-12 text-center mb-16', theme === 'light' ? 'bg-gray-100' : 'bg-gray-700']">
          <h2 :class="['text-4xl font-bold mb-12 border-b-4 pb-3 inline-block', theme === 'light' ? 'text-gray-800 border-indigo-500' : 'text-white border-indigo-400']">
            Meet Our Team
          </h2>
          <p :class="['text-lg mb-10 max-w-2xl mx-auto', theme === 'light' ? 'text-black' : 'text-gray-300']">
            We are a diverse group of passionate individuals dedicated to our mission. Get to know the people behind {{ companyName }}.
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            <div :class="['rounded-xl shadow-lg p-6 flex flex-col items-center transform hover:scale-105 transition duration-300 ease-in-out', theme === 'light' ? 'bg-white' : 'bg-gray-800']">
              <img class="w-32 h-32 rounded-full object-cover mb-4 ring-4 ring-indigo-300" src="https://placehold.co/128x128/6366F1/FFFFFF?text=JD" alt="Jane Doe" />
              <h4 :class="['text-xl font-semibold mb-2', theme === 'light' ? 'text-gray-900' : 'text-white']">Jane Doe</h4>
              <p class="text-md text-indigo-600 mb-2">CEO & Co-Founder</p>
              <p :class="['text-sm', theme === 'light' ? 'text-gray-600' : 'text-gray-400']">Visionary leader driving our company's strategic direction.</p>
            </div>
            <div :class="['rounded-xl shadow-lg p-6 flex flex-col items-center transform hover:scale-105 transition duration-300 ease-in-out', theme === 'light' ? 'bg-white' : 'bg-gray-800']">
              <img class="w-32 h-32 rounded-full object-cover mb-4 ring-4 ring-indigo-300" src="https://placehold.co/128x128/6366F1/FFFFFF?text=JS" alt="John Smith" />
              <h4 :class="['text-xl font-semibold mb-2', theme === 'light' ? 'text-gray-900' : 'text-white']">John Smith</h4>
              <p class="text-md text-indigo-600 mb-2">Chief Technology Officer</p>
              <p :class="['text-sm', theme === 'light' ? 'text-gray-600' : 'text-gray-400']">Architect of our robust and scalable technological infrastructure.</p>
            </div>
            <div :class="['rounded-xl shadow-lg p-6 flex flex-col items-center transform hover:scale-105 transition duration-300 ease-in-out', theme === 'light' ? 'bg-white' : 'bg-gray-800']">
              <img class="w-32 h-32 rounded-full object-cover mb-4 ring-4 ring-indigo-300" src="https://placehold.co/128x128/6366F1/FFFFFF?text=EA" alt="Emily Adams" />
              <h4 :class="['text-xl font-semibold mb-2', theme === 'light' ? 'text-gray-900' : 'text-white']">Emily Adams</h4>
              <p class="text-md text-indigo-600 mb-2">Head of Marketing</p>
              <p :class="['text-sm', theme === 'light' ? 'text-gray-600' : 'text-gray-400']">Expert in connecting our solutions with the global audience.</p>
            </div>
            <div :class="['rounded-xl shadow-lg p-6 flex flex-col items-center transform hover:scale-105 transition duration-300 ease-in-out', theme === 'light' ? 'bg-white' : 'bg-gray-800']">
              <img class="w-32 h-32 rounded-full object-cover mb-4 ring-4 ring-indigo-300" src="https://placehold.co/128x128/6366F1/FFFFFF?text=MR" alt="Michael Ray" />
              <h4 :class="['text-xl font-semibold mb-2', theme === 'light' ? 'text-gray-900' : 'text-white']">Michael Ray</h4>
              <p class="text-md text-indigo-600 mb-2">Product Manager</p>
              <p :class="['text-sm', theme === 'light' ? 'text-gray-600' : 'text-gray-400']">Ensuring our products meet user needs and exceed expectations.</p>
            </div>
          </div>
        </section>

        <section :class="['text-center rounded-2xl p-10 md:p-16 shadow-xl', theme === 'light' ? 'bg-indigo-600 text-white' : 'bg-indigo-900 text-gray-200']">
          <h2 class="text-4xl font-bold mb-6">
            Join Our Journey
          </h2>
          <p class="text-xl max-w-3xl mx-auto mb-8">
            We're always looking for talented individuals to join our growing team. If you're passionate about innovation and making a difference, we'd love to hear from you.
          </p>
          <a href="/contact" :class="['inline-flex items-center px-8 py-4 border border-transparent text-lg font-medium rounded-full shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-300 transform hover:-translate-y-1', theme === 'light' ? 'text-indigo-700 bg-white hover:bg-gray-100 focus:ring-offset-indigo-600 focus:ring-white' : 'text-indigo-200 bg-gray-700 hover:bg-gray-600 focus:ring-offset-indigo-900 focus:ring-gray-400']">
            Learn More & Contact Us
            <svg class="ml-3 w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
          </a>
        </section>

      </div>
    </div>
  </component>
</template>

<style scoped>
/*
  Tailwind CSS handles most styling. Use this for specific overrides or custom animations.
*/
</style>
