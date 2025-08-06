<script setup>
import { Frown, Home } from 'lucide-vue-next'; // Import Lucide icons
import { useRouter } from 'vue-router';
import AdminNavbarLayouts from '../layouts/AdminNavbarLayouts.vue'; // Assuming this layout exists
import { ref , onMounted } from 'vue';
import PartnerNavbarLayouts from '../layouts/PartnerNavbarLayouts.vue';

const router = useRouter();
let userData = null;
const userRole = ref(null) ; 



onMounted(() => {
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


/**
 * Determines the appropriate homepage route based on user role.
 * Redirects to '/partner' for 'partner' role, otherwise defaults to '/admin'.
 * This function is called by the button click.
 */


const goToHomePage = () => {
  if (userRole === 'partner') {
    router.push('/partner');
  } else {
    // Default to admin or a generic landing if no role or non-partner
    router.push('/admin');
  }
};
</script>

<template>
  <AdminNavbarLayouts v-if="userRole == 'admin'">

    <div class="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-indigo-100 text-gray-800 p-4 sm:p-8">
      <div class="text-center bg-white rounded-2xl shadow-2xl p-8 sm:p-12 max-w-xl w-full transform transition-all duration-500 hover:scale-[1.01] hover:shadow-3xl border border-gray-100">
        <div class="flex flex-col items-center justify-center mb-10">
          <!-- Large, stylized 404 with enhanced animation -->
          <h1 class="text-8xl sm:text-9xl font-extrabold text-indigo-700 mb-6 animate-shimmer-bounce">404</h1>
          <!-- Lucide Icon for a broken link or sad face with subtle animation -->
          <Frown class="w-20 h-20 text-gray-500 animate-fade-in-out" />
        </div>

        <h2 class="text-4xl sm:text-5xl font-bold text-gray-900 mb-5 leading-tight">Oops! Page Not Found.</h2>
        <p class="text-lg text-gray-600 mb-10 leading-relaxed max-w-md mx-auto">
          It looks like the page you're trying to reach doesn't exist or has been moved. We apologize for the inconvenience!
        </p>

        <button 
            @click='goToHomePage()' 
            class="inline-flex items-center justify-center px-10 py-4 bg-indigo-600 text-white font-semibold rounded-full shadow-xl hover:bg-indigo-700 transition-all duration-300 transform hover:-translate-y-1 focus:outline-none focus:ring-5 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-white text-lg tracking-wide"
        >
            <Home class="w-6 h-6 mr-3" />
            Go Back to Homepage
        </button>
      </div>
    </div>

  </AdminNavbarLayouts>
  <PartnerNavbarLayouts v-else-if="userRole == 'partner'">

    <div class="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-indigo-100 text-gray-800 p-4 sm:p-8">
      <div class="text-center bg-white rounded-2xl shadow-2xl p-8 sm:p-12 max-w-xl w-full transform transition-all duration-500 hover:scale-[1.01] hover:shadow-3xl border border-gray-100">
        <div class="flex flex-col items-center justify-center mb-10">
          <!-- Large, stylized 404 with enhanced animation -->
          <h1 class="text-8xl sm:text-9xl font-extrabold text-indigo-700 mb-6 animate-shimmer-bounce">404</h1>
          <!-- Lucide Icon for a broken link or sad face with subtle animation -->
          <Frown class="w-20 h-20 text-gray-500 animate-fade-in-out" />
        </div>

        <h2 class="text-4xl sm:text-5xl font-bold text-gray-900 mb-5 leading-tight">Oops! Page Not Found.</h2>
        <p class="text-lg text-gray-600 mb-10 leading-relaxed max-w-md mx-auto">
          It looks like the page you're trying to reach doesn't exist or has been moved. We apologize for the inconvenience!
        </p>

        <button 
            @click='goToHomePage()' 
            class="inline-flex items-center justify-center px-10 py-4 bg-indigo-600 text-white font-semibold rounded-full shadow-xl hover:bg-indigo-700 transition-all duration-300 transform hover:-translate-y-1 focus:outline-none focus:ring-5 focus:ring-indigo-400 focus:ring-offset-2 focus:ring-offset-white text-lg tracking-wide"
        >
            <Home class="w-6 h-6 mr-3" />
            Go Back to Homepage
        </button>
      </div>
    </div>


  </PartnerNavbarLayouts>
</template>

<style scoped>
/* Custom animations for a subtle effect */
@keyframes shimmer-bounce {
    0%, 100% {
        transform: translateY(0);
        text-shadow: 0 0 10px rgba(79, 70, 229, 0.4);
    }
    50% {
        transform: translateY(-8px);
        text-shadow: 0 0 20px rgba(79, 70, 229, 0.7);
    }
}
.animate-shimmer-bounce {
    animation: shimmer-bounce 2.5s infinite ease-in-out;
}

@keyframes fade-in-out {
    0%, 100% {
        opacity: 1;
        transform: scale(1);
    }
    50% {
        opacity: 0.7;
        transform: scale(0.98);
    }
}
.animate-fade-in-out {
    animation: fade-in-out 3s infinite ease-in-out;
}

/* Ensure font-family from global styles or Tailwind config */
body {
    font-family: 'Inter', sans-serif; /* Assuming Inter is loaded globally or via Tailwind config */
}
</style>
