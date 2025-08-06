<template>
  <AdminNavbarLayouts v-if="userRole == 'admin'" :theme="currentTheme">
    <div class="min-h-screen p-6 sm:p-8 md:p-10" :class="[currentTheme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gradient-to-br from-gray-50 to-gray-200 text-gray-900']">
      <div class="max-w-4xl mx-auto rounded-2xl shadow-xl overflow-hidden" :class="[currentTheme === 'dark' ? 'bg-gray-800' : 'bg-white']">
        <div class="p-6 sm:p-8 bg-red-600 text-white flex justify-between items-center">
          <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight">Notifications</h1>
          <button @click="markAllAsRead"
            class="px-4 py-2 bg-white text-red-700 rounded-lg shadow-md hover:bg-red-50 transition-colors duration-200 flex items-center gap-2 text-sm sm:text-base">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24"
              stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Mark All as Read
          </button>
        </div>

        <div class="p-4 sm:p-6 border-b flex gap-3 overflow-x-auto" :class="[currentTheme === 'dark' ? 'border-gray-700' : 'border-gray-100']">
          <button @click="filterNotifications('all')"
            :class="[filter === 'all' ? (currentTheme === 'dark' ? 'bg-red-700 text-white' : 'bg-red-100 text-red-800') : (currentTheme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-black hover:bg-gray-200')]"
            class="px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 whitespace-nowrap">
            All ({{ allNotificationsCount }})
          </button>
          <button @click="filterNotifications('unread')"
            :class="[filter === 'unread' ? (currentTheme === 'dark' ? 'bg-red-700 text-white' : 'bg-red-100 text-red-800') : (currentTheme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-black hover:bg-gray-200')]"
            class="px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 whitespace-nowrap">
            Unread ({{ unreadNotificationsCount }})
          </button>
          <button @click="filterNotifications('system')"
            :class="[filter === 'system' ? (currentTheme === 'dark' ? 'bg-red-700 text-white' : 'bg-red-100 text-red-800') : (currentTheme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-black hover:bg-gray-200')]"
            class="px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 whitespace-nowrap">
            System Alerts ({{ systemAlertsCount }})
          </button>
          <button @click="filterNotifications('course')"
            :class="[filter === 'course' ? (currentTheme === 'dark' ? 'bg-red-700 text-white' : 'bg-red-100 text-red-800') : (currentTheme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-black hover:bg-gray-200')]"
            class="px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 whitespace-nowrap">
            Course Updates ({{ courseNotificationsCount }})
          </button>
        </div>

        <div class="p-6 sm:p-8 space-y-4">
          <div v-if="filteredNotifications.length === 0" class="text-center py-8" :class="currentTheme === 'dark' ? 'text-gray-400' : 'text-gray-500'">
            No notifications to display.
          </div>
          <div v-for="notification in filteredNotifications" :key="notification.id"
            :class="[notification.isRead ? (currentTheme === 'dark' ? 'opacity-70 bg-gray-700 border-gray-600' : 'opacity-70 bg-white border-gray-200') : getNotificationBg(notification.type) + ' border-' + getNotificationBorder(notification.type)]"
            class="flex items-start p-4 rounded-lg shadow-sm transition-all duration-200 hover:shadow-md">
            <div class="flex-shrink-0 mr-4 mt-1">
              <svg v-if="notification.type === 'new_feature'" xmlns="http://www.w3.org/2000/svg"
                class="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <svg v-else-if="notification.type === 'system_maintenance'" xmlns="http://www.w3.org/2000/svg"
                class="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <svg v-else-if="notification.type === 'course_confirmed'" xmlns="http://www.w3.org/2000/svg"
                class="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <svg v-else-if="['course_created', 'course_updated', 'course_deleted'].includes(notification.type)"
                xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-purple-500" fill="none" viewBox="0 0 24 24"
                stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5s3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18s-3.332.477-4.5 1.253" />
              </svg>
              <svg v-else-if="notification.type === 'new_enrollment'" xmlns="http://www.w3.org/2000/svg"
                class="h-6 w-6 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM12 14c-1.472 0-2.868.324-4 1.111V21h8v-5.889c-1.132-.787-2.528-1.111-4-1.111z" />
              </svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-gray-500" fill="none"
                viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <div class="flex-1">
              <h3 :class="[notification.isRead ? (currentTheme === 'dark' ? 'text-gray-300' : 'text-gray-900') : getNotificationText(notification.type)]"
                class="font-bold text-lg mb-1">{{ notification.title }}</h3>
              <p :class="[notification.isRead ? (currentTheme === 'dark' ? 'text-gray-400' : 'text-gray-600') : (currentTheme === 'dark' ? 'text-gray-200' : 'text-black')]" class="leading-snug">{{
                notification.message }}</p>
              <div class="mt-2 text-sm text-gray-500 flex justify-between items-center">
                <span>{{ formatTimeAgo(notification.timestamp) }}</span>
                <button @click="viewNotification(notification)"
                  :class="[notification.isRead ? (currentTheme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-800') : getNotificationLink(notification.type)]"
                  class="font-medium">
                  {{ notification.actionText || 'View Details' }} &rarr;
                </button>
              </div>
            </div>
            <div class="ml-4 flex-shrink-0">
              <button v-if="!notification.isRead" @click="markAsRead(notification.id)"
                class="text-gray-400 hover:text-green-500 transition-colors duration-200" title="Mark as read">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clip-rule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AdminNavbarLayouts>

  <PartnerNavbarLayouts v-else-if="userRole == 'partner'" :theme="currentTheme">
    <div class="min-h-screen p-6 sm:p-8 md:p-10" :class="[currentTheme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gradient-to-br from-gray-50 to-gray-200 text-gray-900']">
      <div class="max-w-4xl mx-auto rounded-2xl shadow-xl overflow-hidden" :class="[currentTheme === 'dark' ? 'bg-gray-800' : 'bg-white']">
        <div class="p-6 sm:p-8 bg-red-600 text-white flex justify-between items-center">
          <h1 class="text-3xl sm:text-4xl font-extrabold tracking-tight">Notifications</h1>
          <button @click="markAllAsRead"
            class="px-4 py-2 bg-white text-red-700 rounded-lg shadow-md hover:bg-red-50 transition-colors duration-200 flex items-center gap-2 text-sm sm:text-base">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24"
              stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Mark All as Read
          </button>
        </div>

        <div class="p-4 sm:p-6 border-b flex gap-3 overflow-x-auto" :class="[currentTheme === 'dark' ? 'border-gray-700' : 'border-gray-100']">
          <button @click="filterNotifications('all')"
            :class="[filter === 'all' ? (currentTheme === 'dark' ? 'bg-red-700 text-white' : 'bg-red-100 text-red-800') : (currentTheme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-black hover:bg-gray-200')]"
            class="px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 whitespace-nowrap">
            All ({{ allNotificationsCount }})
          </button>
          <button @click="filterNotifications('unread')"
            :class="[filter === 'unread' ? (currentTheme === 'dark' ? 'bg-red-700 text-white' : 'bg-red-100 text-red-800') : (currentTheme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-black hover:bg-gray-200')]"
            class="px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 whitespace-nowrap">
            Unread ({{ unreadNotificationsCount }})
          </button>
          <button @click="filterNotifications('system')"
            :class="[filter === 'system' ? (currentTheme === 'dark' ? 'bg-red-700 text-white' : 'bg-red-100 text-red-800') : (currentTheme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-black hover:bg-gray-200')]"
            class="px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 whitespace-nowrap">
            System Alerts ({{ systemAlertsCount }})
          </button>
          <button @click="filterNotifications('course')"
            :class="[filter === 'course' ? (currentTheme === 'dark' ? 'bg-red-700 text-white' : 'bg-red-100 text-red-800') : (currentTheme === 'dark' ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-black hover:bg-gray-200')]"
            class="px-4 py-2 rounded-full text-sm font-semibold transition-colors duration-200 whitespace-nowrap">
            Course Updates ({{ courseNotificationsCount }})
          </button>
        </div>

        <div class="p-6 sm:p-8 space-y-4">
          <div v-if="filteredNotifications.length === 0" class="text-center py-8" :class="currentTheme === 'dark' ? 'text-gray-400' : 'text-gray-500'">
            No notifications to display.
          </div>
          <div v-for="notification in filteredNotifications" :key="notification.id"
            :class="[notification.isRead ? (currentTheme === 'dark' ? 'opacity-70 bg-gray-700 border-gray-600' : 'opacity-70 bg-white border-gray-200') : getNotificationBg(notification.type) + ' border-' + getNotificationBorder(notification.type)]"
            class="flex items-start p-4 rounded-lg shadow-sm transition-all duration-200 hover:shadow-md">
            <div class="flex-shrink-0 mr-4 mt-1">
              <svg v-if="notification.type === 'new_feature'" xmlns="http://www.w3.org/2000/svg"
                class="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              <svg v-else-if="notification.type === 'system_maintenance'" xmlns="http://www.w3.org/2000/svg"
                class="h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <svg v-else-if="notification.type === 'course_confirmed'" xmlns="http://www.w3.org/2000/svg"
                class="h-6 w-6 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <svg v-else-if="['course_created', 'course_updated', 'course_deleted'].includes(notification.type)"
                xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-purple-500" fill="none" viewBox="0 0 24 24"
                stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5s3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18s-3.332.477-4.5 1.253" />
              </svg>
              <svg v-else-if="notification.type === 'new_enrollment'" xmlns="http://www.w3.org/2000/svg"
                class="h-6 w-6 text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM12 14c-1.472 0-2.868.324-4 1.111V21h8v-5.889c-1.132-.787-2.528-1.111-4-1.111z" />
              </svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-gray-500" fill="none"
                viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round"
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <div class="flex-1">
              <h3 :class="[notification.isRead ? (currentTheme === 'dark' ? 'text-gray-300' : 'text-gray-900') : getNotificationText(notification.type)]"
                class="font-bold text-lg mb-1">{{ notification.title }}</h3>
              <p :class="[notification.isRead ? (currentTheme === 'dark' ? 'text-gray-400' : 'text-gray-600') : (currentTheme === 'dark' ? 'text-gray-200' : 'text-black')]" class="leading-snug">{{
                notification.message }}</p>
              <div class="mt-2 text-sm text-gray-500 flex justify-between items-center">
                <span>{{ formatTimeAgo(notification.timestamp) }}</span>
                <button @click="viewNotification(notification)"
                  :class="[notification.isRead ? (currentTheme === 'dark' ? 'text-gray-400 hover:text-gray-300' : 'text-gray-600 hover:text-gray-800') : getNotificationLink(notification.type)]"
                  class="font-medium">
                  {{ notification.actionText || 'View Details' }} &rarr;
                </button>
              </div>
            </div>
            <div class="ml-4 flex-shrink-0">
              <button v-if="!notification.isRead" @click="markAsRead(notification.id)"
                class="text-gray-400 hover:text-green-500 transition-colors duration-200" title="Mark as read">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clip-rule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </PartnerNavbarLayouts>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import AdminNavbarLayouts from '../layouts/AdminNavbarLayouts.vue';
import PartnerNavbarLayouts from '../layouts/PartnerNavbarLayouts.vue'; // Assuming you have this layout

const userRole = ref(null);
const currentTheme = ref('light'); // Default theme
const notifications = ref([]);
const filter = ref('all'); // 'all', 'unread', 'system', 'course'

onMounted(() => {
  // Read user role from localStorage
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
    userRole.value = null;
  }

  // Read theme from localStorage
  const storedTheme = localStorage.getItem('theme');
  if (storedTheme && (storedTheme === 'light' || storedTheme === 'dark')) {
    currentTheme.value = storedTheme;
  } else {
    // Optionally, set a default theme or detect system preference
    currentTheme.value = 'light';
  }

  // Simulate fetching notifications (replace with actual API call)
  fetchNotifications();
});

const fetchNotifications = () => {
  // Provided course data for demonstration
  const courseData = {
    "_id": "685ab2587357ad28d501462e",
    "courseTopic": "Advanced Web Development 101",
    "courseDescription": "Course Description With Bugs !",
    "participate": 0,
    "totalAttend": 0,
    "totalAbsent": 0,
    "rounds": [
      "685ab2587357ad28d501462f",
      "685ab2587357ad28d5014631",
      "685ab2587357ad28d5014633",
      "685ab2587357ad28d5014635"
    ],
    "status": "public",
    "creator": "685aafaa7357ad28d5014612", // This would ideally be a user ID, linking to a user object for name
    "createdAt": "2025-06-24T14:12:40.385Z",
    "__v": 0
  };

  notifications.value = [
    {
      id: 1,
      type: 'new_feature',
      title: 'New Feature Alert! 🎉',
      message: "We've launched a brand new dashboard view with enhanced analytics. Check it out now!",
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      isRead: false,
      actionText: 'View Details',
      actionLink: '/dashboard',
    },
    {
      id: 2,
      type: 'system_maintenance',
      title: 'System Maintenance Scheduled',
      message: 'Our servers will undergo scheduled maintenance on Friday at 3 AM PST. Services may be briefly interrupted.',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000 - 3 * 60 * 60 * 1000), // Yesterday at 10 AM (approx)
      isRead: false,
      actionText: 'Learn More',
      actionLink: '/maintenance-info',
    },
    {
      id: 3,
      type: 'course_confirmed',
      title: 'Your Course "Vue.js Masterclass" is Confirmed!',
      message: 'Thank you for your purchase! You can now access your course materials.',
      timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      isRead: true,
      actionText: 'Go to Course',
      actionLink: '/my-courses/vue-masterclass',
    },
    {
      id: 4,
      type: 'course_created',
      title: `New Course Added: "${courseData.courseTopic}"`,
      message: `A new course titled "${courseData.courseTopic}" with the description "${courseData.courseDescription}" has been created. It is currently "${courseData.status}".`,
      timestamp: new Date(courseData.createdAt),
      isRead: false,
      actionText: 'View Course',
      actionLink: `/courses/${courseData._id}`, // Link to the specific course
      courseData: courseData, // Include the full course data if needed for more actions
    },
    {
      id: 5,
      type: 'new_enrollment',
      title: 'New Enrollment in "Node.js Fundamentals"',
      message: 'Sarah Johnson has enrolled in your "Node.js Fundamentals" course.',
      timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
      isRead: false,
      actionText: 'View Enrollments',
      actionLink: '/admin/enrollments',
    },
    {
      id: 6,
      type: 'course_updated',
      title: 'Important Update: "Python for Data Science"',
      message: 'Module 3 of "Python for Data Science" has been updated with new content and exercises.',
      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000), // 12 hours ago
      isRead: true,
      actionText: 'Check Updates',
      actionLink: '/my-courses/python-data-science',
    },
    {
      id: 7,
      type: 'course_deleted',
      title: 'Course Removed: "Old Legacy Tech"',
      message: 'The course "Old Legacy Tech" has been removed from the platform.',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      isRead: true,
      actionText: 'Dismiss',
      actionLink: '#',
    },
  ];
};

// --- Computed Properties for Filtering and Counts ---
const filteredNotifications = computed(() => {
  if (filter.value === 'unread') {
    return notifications.value.filter(n => !n.isRead);
  } else if (filter.value === 'system') {
    return notifications.value.filter(n => ['new_feature', 'system_maintenance'].includes(n.type));
  } else if (filter.value === 'course') {
    return notifications.value.filter(n => ['course_confirmed', 'course_created', 'course_updated', 'new_enrollment', 'course_deleted'].includes(n.type));
  }
  return notifications.value;
});

const allNotificationsCount = computed(() => notifications.value.length);
const unreadNotificationsCount = computed(() => notifications.value.filter(n => !n.isRead).length);
const systemAlertsCount = computed(() => notifications.value.filter(n => ['new_feature', 'system_maintenance'].includes(n.type)).length);
const courseNotificationsCount = computed(() => notifications.value.filter(n => ['course_confirmed', 'course_created', 'course_updated', 'new_enrollment', 'course_deleted'].includes(n.type)).length);

// --- Methods ---

const formatTimeAgo = (timestamp) => {
  const now = new Date();
  const past = new Date(timestamp);
  const seconds = Math.floor((now - past) / 1000);

  if (seconds < 60) return `${seconds} seconds ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minutes ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks} weeks ago`;
  const months = Math.floor(days / 30); // Approximate
  if (months < 12) return `${months} months ago`;
  const years = Math.floor(days / 365);
  return `${years} years ago`;
};

const markAsRead = (id) => {
  const notification = notifications.value.find(n => n.id === id);
  if (notification) {
    notification.isRead = true;
    // In a real app, you'd send an API request to mark as read on the backend
  }
};

const markAllAsRead = () => {
  notifications.value.forEach(n => n.isRead = true);
  // In a real app, you'd send an API request to mark all as read on the backend
};

const filterNotifications = (type) => {
  filter.value = type;
};

const viewNotification = (notification) => {
  markAsRead(notification.id);
  // Implement navigation based on notification.actionLink
  // Example with Vue Router:
  // import { useRouter } from 'vue-router';
  // const router = useRouter();
  // router.push(notification.actionLink);
  console.log(`Navigating to: ${notification.actionLink}`);
  alert(`Viewing: ${notification.title}\nMessage: ${notification.message}\nAction: ${notification.actionLink}`);
};

// --- Theme-aware Styling Functions ---
const getNotificationBg = (type) => {
  if (currentTheme.value === 'dark') {
    switch (type) {
      case 'new_feature': return 'bg-red-900';
      case 'system_maintenance': return 'bg-blue-900';
      case 'course_confirmed': return 'bg-green-900';
      case 'course_created':
      case 'course_updated':
      case 'course_deleted': return 'bg-purple-900';
      case 'new_enrollment': return 'bg-indigo-900';
      default: return 'bg-gray-700';
    }
  } else {
    switch (type) {
      case 'new_feature': return 'bg-red-50';
      case 'system_maintenance': return 'bg-blue-50';
      case 'course_confirmed': return 'bg-green-50';
      case 'course_created':
      case 'course_updated':
      case 'course_deleted': return 'bg-purple-50';
      case 'new_enrollment': return 'bg-indigo-50';
      default: return 'bg-gray-50';
    }
  }
};

const getNotificationBorder = (type) => {
  if (currentTheme.value === 'dark') {
    switch (type) {
      case 'new_feature': return 'red-700';
      case 'system_maintenance': return 'blue-700';
      case 'course_confirmed': return 'green-700';
      case 'course_created':
      case 'course_updated':
      case 'course_deleted': return 'purple-700';
      case 'new_enrollment': return 'indigo-700';
      default: return 'gray-600';
    }
  } else {
    switch (type) {
      case 'new_feature': return 'red-200';
      case 'system_maintenance': return 'blue-200';
      case 'course_confirmed': return 'green-200';
      case 'course_created':
      case 'course_updated':
      case 'course_deleted': return 'purple-200';
      case 'new_enrollment': return 'indigo-200';
      default: return 'gray-200';
    }
  }
};

const getNotificationText = (type) => {
  if (currentTheme.value === 'dark') {
    switch (type) {
      case 'new_feature': return 'text-red-300';
      case 'system_maintenance': return 'text-blue-300';
      case 'course_confirmed': return 'text-green-300';
      case 'course_created':
      case 'course_updated':
      case 'course_deleted': return 'text-purple-300';
      case 'new_enrollment': return 'text-indigo-300';
      default: return 'text-gray-100';
    }
  } else {
    switch (type) {
      case 'new_feature': return 'text-red-800';
      case 'system_maintenance': return 'text-blue-800';
      case 'course_confirmed': return 'text-green-800';
      case 'course_created':
      case 'course_updated':
      case 'course_deleted': return 'text-purple-800';
      case 'new_enrollment': return 'text-indigo-800';
      default: return 'text-gray-900';
    }
  }
};

const getNotificationLink = (type) => {
  if (currentTheme.value === 'dark') {
    switch (type) {
      case 'new_feature': return 'text-red-400 hover:text-red-300';
      case 'system_maintenance': return 'text-blue-400 hover:text-blue-300';
      case 'course_confirmed': return 'text-green-400 hover:text-green-300';
      case 'course_created':
      case 'course_updated':
      case 'course_deleted': return 'text-purple-400 hover:text-purple-300';
      case 'new_enrollment': return 'text-indigo-400 hover:text-indigo-300';
      default: return 'text-gray-400 hover:text-gray-300';
    }
  } else {
    switch (type) {
      case 'new_feature': return 'text-red-600 hover:text-red-800';
      case 'system_maintenance': return 'text-blue-600 hover:text-blue-800';
      case 'course_confirmed': return 'text-green-600 hover:text-green-800';
      case 'course_created':
      case 'course_updated':
      case 'course_deleted': return 'text-purple-600 hover:text-purple-800';
      case 'new_enrollment': return 'text-indigo-600 hover:text-indigo-800';
      default: return 'text-gray-600 hover:text-gray-800';
    }
  }
};
</script>

<style scoped>
/* No specific scoped styles needed as Tailwind handles most of it */
</style>