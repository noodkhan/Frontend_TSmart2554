<script setup>
import { ref, onMounted } from 'vue';
import AdminNavbarLayouts from '../../layouts/AdminNavbarLayouts.vue';
import Dashboard from '../../components/Dashboard.vue'; // Assuming Dashboard component exists

// Reactive variable to store the user's role
const userRole = ref(null);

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

</script>

<template>
  <div>
    <!-- Conditional rendering of Navbar Layout based on userRole -->
    <AdminNavbarLayouts v-if="userRole === 'admin'">
      <Dashboard/>
    </AdminNavbarLayouts>
    <div v-else class="min-h-screen flex items-center justify-center bg-gray-100 text-gray-700">
      <div class="text-center p-8 bg-white rounded-lg shadow-lg">
        <h2 class="text-2xl font-bold mb-4">Access Denied or Role Not Found</h2>
        <p>Please log in with appropriate credentials or check your user role.</p>
        <!-- Optionally, add a login button or redirect -->
      </div>
    </div>

  </div>
</template>

<style scoped>
/* Add padding-bottom to body to prevent floating chat from obscuring content */
body {
    padding-bottom: 80px;
}
</style>
