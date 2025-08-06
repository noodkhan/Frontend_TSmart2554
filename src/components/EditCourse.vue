<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';
import Swal from 'sweetalert2';
import { Save, XCircle, Loader2, Book, Tags, Calendar, Users, Image as ImageIcon } from 'lucide-vue-next';
import AdminNavbarLayouts from '../layouts/AdminNavbarLayouts.vue';

const route = useRoute();
const router = useRouter();

// Reactive state for the course data
const course = ref({
    courseTopic: '',
    courseDescription: '',
    status: 'private', // 'public' or 'private'
    maxPeople: 0, // Added for max participants
    courseImage: null, // For storing the selected image file
    courseImageUrl: '', // For displaying existing image preview
});

// State for loading, error, and theme
const loading = ref(true);
const submitting = ref(false);
const error = ref(null);
const theme = ref('light'); // Default theme

// Store the course ID from the route (for editing existing courses)
const courseId = route.params.id;
const isEditing = computed(() => !!courseId); // Determine if we are editing or creating

// Base URL for API requests
const API_BASE_URL = import.meta.env.VITE_API_URL;

// --- Theme Management ---
const getThemeFromLocalStorage = () => {
    const storedTheme = localStorage.getItem('theme');
    if (storedTheme && (storedTheme === 'light' || storedTheme === 'dark')) {
        theme.value = storedTheme;
    } else {
        theme.value = 'light';
        localStorage.setItem('theme', 'light');
    }
    document.documentElement.setAttribute('data-theme', theme.value);
};

// Watch for theme changes and update the document element
watch(theme, (newTheme) => {
    document.documentElement.setAttribute('data-theme', newTheme);
});

// --- Image Handling ---
const handleImageUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
        if (file.size > 10 * 1024 * 1024) { // 10MB limit
            Swal.fire('Error', 'Image size cannot exceed 10MB.', 'error');
            course.value.courseImage = null;
            course.value.courseImageUrl = '';
            event.target.value = ''; // Clear the input
            return;
        }
        course.value.courseImage = file;
        const reader = new FileReader();
        reader.onload = (e) => {
            course.value.courseImageUrl = e.target.result;
        };
        reader.readAsDataURL(file);
    } else {
        course.value.courseImage = null;
        course.value.courseImageUrl = '';
    }
};

const removeImage = () => {
    course.value.courseImage = null;
    course.value.courseImageUrl = '';
    const fileInput = document.getElementById('courseImage');
    if (fileInput) {
        fileInput.value = '';
    }
};

// --- Fetch Course Data for Editing ---
const fetchCourseData = async () => {
    if (!courseId) {
        error.value = 'Course ID is missing for editing.';
        loading.value = false;
        Swal.fire('Error', 'Course ID is missing for update.', 'error');
        return;
    }

    try {
        const response = await axios.get(`${API_BASE_URL}/admin/courses/${courseId}`);
        if (response.data && response.data.success) {
            const fetchedCourse = response.data.course;
            course.value.courseTopic = fetchedCourse.courseTopic || '';
            course.value.courseDescription = fetchedCourse.courseDescription || '';
            course.value.status = fetchedCourse.status || 'private';
            course.value.maxPeople = fetchedCourse.maxPeople || 0;
            course.value.courseImageUrl = fetchedCourse.courseImage || ''; // Use 'courseImage' from backend
            console.log('✅ Course data loaded for editing:', fetchedCourse);
        } else {
            error.value = response.data.message || 'Failed to load course data for editing.';
            Swal.fire('Error', error.value, 'error');
        }
    } catch (err) {
        console.error('❌ Error fetching course data:', err);
        error.value = err.response?.data?.message || 'Error fetching course data. Please check network.';
        Swal.fire('Error', error.value, 'error');
    } finally {
        loading.value = false;
    }
};

// --- Submit Course Data (Create/Update) ---
const handleSubmit = async () => {
    submitting.value = true;
    error.value = null;

    try {
        let response;
        if (isEditing.value) {
            // --- Step 1: Update existing course text data (topic, description, status, maxPeople) ---
            const updateData = {
                courseTopic: course.value.courseTopic, courseDescription: course.value.courseDescription,
                status: course.value.status,
                maxPeople: course.value.maxPeople,
            };
            response = await axios.put(`${API_BASE_URL}/admin/updatecourses/${courseId}`, updateData);

            if (!response.data || !response.data.success) {
                throw new Error(response.data.message || 'Failed to update course text details.');
            }

            // --- Step 2: Handle Image Upload if a new image is selected ---
            if (course.value.courseImage) {
                const imageFormData = new FormData();
                imageFormData.append('profile', course.value.courseImage);
                const imageUploadResponse = await axios.put(`${API_BASE_URL}/admin/courses/${courseId}/uploadImage`, imageFormData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });

                if (!imageUploadResponse.data || !imageUploadResponse.data.success) {
                    // Log the error but don't prevent the course update success if the text data updated
                    console.error("Warning: Failed to upload new course image after text update.", imageUploadResponse.data.message);
                    Swal.fire('Warning', 'Course details updated, but image upload failed. Please try uploading the image again.', 'warning');
                } else {
                     // Optionally update the displayed image URL if upload was successful
                    course.value.courseImageUrl = imageUploadResponse.data.imageUrl;
                }
            }

            Swal.fire('Success', 'Course updated successfully!', 'success');
            router.push(`/report`);

        } else {
            // --- For creating a new course, you'll need a separate backend endpoint that can handle both or similar two-step process ---
            // For now, let's assume create endpoint also handles simple data, and then image separately
            const createData = {
                courseTopic: course.value.courseTopic,
                courseDescription: course.value.courseDescription,
                status: course.value.status,
                maxPeople: course.value.maxPeople,
            };

            // Assuming your create course endpoint (POST /admin/createcourses) handles basic data first
            response = await axios.post(`${API_BASE_URL}/admin/createcourses`, createData);

            if (!response.data || !response.data.success) {
                throw new Error(response.data.message || 'Failed to create course.');
            }

            const newCourseId = response.data.course._id; // Get the ID of the newly created course

            // --- Step 2: Upload image for the newly created course ---
            if (course.value.courseImage) {
                const imageFormData = new FormData();
                imageFormData.append('courseImage', course.value.courseImage);
                const imageUploadResponse = await axios.put(`${API_BASE_URL}/admin/courses/${newCourseId}/uploadImage `, imageFormData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                });

                if (!imageUploadResponse.data || !imageUploadResponse.data.success) {
                    console.error("Warning: Failed to upload image for new course.", imageUploadResponse.data.message);
                    Swal.fire('Warning', 'New course created, but image upload failed. You can upload it later.', 'warning');
                }
            }

            Swal.fire('Success', 'Course created successfully!', 'success');
            router.push(`/admin/courses/${newCourseId}`); // Redirect to new course details
        }
    } catch (err) {
        console.error(`❌ Error ${isEditing.value ? 'updating' : 'creating'} course:`, err);
        error.value = err.response?.data?.message || `Error ${isEditing.value ? 'updating' : 'creating'} course. Please check network.`;
        Swal.fire('Error', error.value, 'error');
    } finally {
        submitting.value = false;
    }
};

// --- Lifecycle Hook ---
onMounted(() => {
    getThemeFromLocalStorage();
    if (isEditing.value) {
        fetchCourseData();
    } else {
        loading.value = false; // No data to fetch for new course creation
    }
});

// --- Navigation ---
const cancelAction = () => {
    router.push(`/admin/courses/`); // Go back to course listing
};
</script>

<template>
    <AdminNavbarLayouts>
        <div :class="['min-h-screen p-8 transition-colors duration-300', theme === 'dark' ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-800']">
            <div :class="['max-w-4xl mx-auto rounded-xl shadow-2xl overflow-hidden', theme === 'dark' ? 'bg-gray-800' : 'bg-white']">
                <div :class="['p-8 border-b', theme === 'dark' ? 'border-gray-700' : 'border-gray-200']">
                    <h2 :class="['text-3xl font-extrabold leading-tight', theme === 'dark' ? 'text-white' : 'text-gray-800']">
                        {{ isEditing ? 'Update Course' : 'Create New Course' }}: {{ course.courseTopic || (isEditing ? 'Loading...' : 'New Course') }}
                    </h2>
                    <p :class="['mt-2 text-lg', theme === 'dark' ? 'text-gray-300' : 'text-gray-600']">
                        {{ isEditing ? 'Modify the core details of this course.' : 'Fill in the details to create a new course.' }}
                    </p>
                </div>

                <div v-if="loading" class="p-8 text-center text-gray-600">
                    <Loader2 class="animate-spin inline-block mr-2" /> Loading course data...
                </div>

                <div v-else-if="error" :class="['p-8 text-center text-red-600 rounded-b-xl', theme === 'dark' ? 'bg-red-900/20' : 'bg-red-50']">
                    <p>{{ error }}</p>
                    <button @click="isEditing ? fetchCourseData() : router.push('/admin/courses')" class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200">
                        {{ isEditing ? 'Retry Loading' : 'Go to Courses' }}
                    </button>
                </div>

                <form v-else @submit.prevent="handleSubmit" class="p-8 space-y-7">
                    <div>
                        <label for="courseTopic" :class="['block text-sm font-semibold mb-1', theme === 'dark' ? 'text-gray-200' : 'text-gray-700']">
                            <Book class="inline-block w-4 h-4 mr-2 text-blue-500" />Course Topic
                        </label>
                        <input
                            type="text"
                            id="courseTopic"
                            v-model="course.courseTopic"
                            required
                            maxlength="100"
                            :class="['mt-1 block w-full px-4 py-2 border rounded-md shadow-sm sm:text-sm',
                                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500' : 'bg-white border-gray-300 text-gray-900 focus:ring-indigo-500 focus:border-indigo-500']"
                            placeholder="e.g., Advanced Vue.js Development"
                        />
                        <p :class="['mt-1 text-xs', theme === 'dark' ? 'text-gray-400' : 'text-gray-500']">Max 100 characters.</p>
                    </div>

                    <div>
                        <label for="courseDescription" :class="['block text-sm font-semibold mb-1', theme === 'dark' ? 'text-gray-200' : 'text-gray-700']">
                            <Tags class="inline-block w-4 h-4 mr-2 text-purple-500" />Course Description
                        </label>
                        <textarea
                            id="courseDescription"
                            v-model="course.courseDescription"
                            rows="6"
                            required
                            maxlength="1000"
                            :class="['mt-1 block w-full px-4 py-2 border rounded-md shadow-sm sm:text-sm resize-y',
                                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500' : 'bg-white border-gray-300 text-gray-900 focus:ring-indigo-500 focus:border-indigo-500']"
                            placeholder="Provide a detailed description of the course content and learning outcomes."
                        ></textarea>
                        <p :class="['mt-1 text-xs', theme === 'dark' ? 'text-gray-400' : 'text-gray-500']">Max 1000 characters.</p>
                    </div>

                    <div>
                        <label for="maxPeople" :class="['block text-sm font-semibold mb-1', theme === 'dark' ? 'text-gray-200' : 'text-gray-700']">
                            <Users class="inline-block w-4 h-4 mr-2 text-green-500" />Max Participants
                        </label>
                        <input
                            type="number"
                            id="maxPeople"
                            v-model.number="course.maxPeople"
                            min="0"
                            required
                            :class="['mt-1 block w-full px-4 py-2 border rounded-md shadow-sm sm:text-sm',
                                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500' : 'bg-white border-gray-300 text-gray-900 focus:ring-indigo-500 focus:border-indigo-500']"
                            placeholder="e.g., 50"
                        />
                        <p :class="['mt-1 text-xs', theme === 'dark' ? 'text-gray-400' : 'text-gray-500']">Set to 0 for unlimited participants.</p>
                    </div>

                    <div>
                        <label for="courseImage" :class="['block text-sm font-semibold mb-1', theme === 'dark' ? 'text-gray-200' : 'text-gray-700']">
                            <ImageIcon class="inline-block w-4 h-4 mr-2 text-orange-500" />Course Image
                        </label>
                        <input
                            type="file"
                            id="courseImage"
                            accept="image/*"
                            @change="handleImageUpload"
                            :class="['mt-1 block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:font-semibold',
                                theme === 'dark' ? 'text-gray-300 file:bg-blue-600 file:text-white hover:file:bg-blue-700' : 'text-gray-700 file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100']"
                        />
                        <p :class="['mt-1 text-xs', theme === 'dark' ? 'text-gray-400' : 'text-gray-500']">Recommended: JPG, PNG, GIF. Max 2MB.</p>

                        <div v-if="course.courseImageUrl" class="mt-4 flex items-center space-x-4">
                            <img :src="course.courseImageUrl" alt="Course Image Preview" class="w-32 h-32 object-cover rounded-md shadow-md border border-gray-200" />
                            <button
                                type="button"
                                @click="removeImage"
                                :class="['text-red-600 hover:text-red-800 transition-colors duration-200 flex items-center text-sm font-medium',
                                    theme === 'dark' ? 'text-red-400 hover:text-red-500' : '']"
                            >
                                <XCircle class="w-4 h-4 mr-1" /> Remove Image
                            </button>
                        </div>
                    </div>

                    <div>
                        <label for="status" :class="['block text-sm font-semibold mb-1', theme === 'dark' ? 'text-gray-200' : 'text-gray-700']">
                            <Calendar class="inline-block w-4 h-4 mr-2 text-teal-500" />Course Status
                        </label>
                        <select
                            id="status"
                            v-model="course.status"
                            :class="['mt-1 block w-full px-4 py-2 border rounded-md shadow-sm sm:text-sm',
                                theme === 'dark' ? 'bg-gray-700 border-gray-600 text-white focus:ring-blue-500 focus:border-blue-500' : 'bg-white border-gray-300 text-gray-900 focus:ring-indigo-500 focus:border-indigo-500']"
                        >
                            <option value="public">Public - Visible to everyone</option>
                            <option value="private">Private - Visible only to enrolled users/admins</option>
                        </select>
                    </div>

                    <div class="pt-6 border-t flex justify-end space-x-4" :class="[theme === 'dark' ? 'border-gray-700' : 'border-gray-200']">
                        <button
                            type="button"
                            @click="cancelAction"
                            :class="['inline-flex items-center px-5 py-2 border text-sm font-medium rounded-md shadow-sm transition-colors duration-200',
                                theme === 'dark' ? 'border-gray-600 bg-gray-700 text-gray-200 hover:bg-gray-600 focus:ring-gray-500' : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:ring-indigo-500']"
                        >
                            <XCircle class="w-4 h-4 mr-2" />
                            Cancel
                        </button>
                        <button
                            type="submit"
                            :disabled="submitting"
                            :class="['inline-flex items-center px-5 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white transition-colors duration-200',
                                submitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500']"
                        >
                            <Loader2 v-if="submitting" class="animate-spin w-4 h-4 mr-2" />
                            <Save v-else class="w-4 h-4 mr-2" />
                            {{ submitting ? (isEditing ? 'Updating...' : 'Creating...') : (isEditing ? 'Update Course' : 'Create Course') }}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </AdminNavbarLayouts>
</template>

<style scoped>
/*
    Tailwind CSS handles most styling.
    The `data-theme` attribute on `documentElement` is used for theme switching.
    Ensure your `AdminNavbarLayouts` also respects this `data-theme` or uses a global theme context.
*/
html[data-theme='light'] {
    /* You can add specific light theme CSS variables or overrides here if needed */
}

html[data-theme='dark'] {
    /* You can add specific dark theme CSS variables or overrides here if needed */
}
</style>