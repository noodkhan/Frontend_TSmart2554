<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import Swal from 'sweetalert2';
import { SquarePen, Trash2 } from 'lucide-vue-next';

const showModalSizeBox = ref(false);
const user = JSON.parse(localStorage.getItem('user'));

const boxSize = ref({
    createId: user.parnerId,
    width: '',
    length: '',
    height: ''
});

const isEditing = ref(false);
const editId = ref('');
const isLoading = ref(false);
const sizeBox = ref([]);

// เพิ่มตัวแปร pagination
const currentPage = ref(1);
const itemsPerPage = 5;
const totalItems = ref(0);

// เปิด Modal
const openModalSizeBox = (size = null) => {
    if (size) {
        boxSize.value = {
            width: size.width,
            length: size.length,
            height: size.height
        };
        editId.value = size._id;
        isEditing.value = true;
    } else {
        boxSize.value = {
            createId: user.partnerId,
            width: '',
            length: '',
            height: ''
        };
        editId.value = '';
        isEditing.value = false;
    }
    showModalSizeBox.value = true;
};

const closeModalSizeBox = () => {
    showModalSizeBox.value = false;
};

// ดึงข้อมูลขนาดกล่อง
const fetchBoxSizes = async () => {
    try {
        isLoading.value = true;
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/dataset/sizebox`);
        sizeBox.value = res.data;
        totalItems.value = res.data.length;
    } catch (err) {
        console.error(err);
        Swal.fire('ผิดพลาด', 'ไม่สามารถโหลดข้อมูลได้', 'error');
    } finally {
        isLoading.value = false;
    }
};

// คำนวณข้อมูลที่แสดงในหน้าปัจจุบัน
const paginatedData = computed(() => {
    const start = (currentPage.value - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return sizeBox.value.slice(start, end);
});

// เปลี่ยนหน้า
const changePage = (page) => {
    currentPage.value = page;
};

// คำนวณจำนวนหน้า
const totalPages = computed(() => {
    return Math.ceil(totalItems.value / itemsPerPage);
});

// บันทึกข้อมูล
const saveBoxSize = async () => {
    if (!boxSize.value.width || !boxSize.value.length || !boxSize.value.height) {
        Swal.fire('ผิดพลาด', 'กรุณากรอกขนาดทั้งหมด (กว้าง x ยาว x สูง)', 'warning');
        return;
    }

    try {
        if (isEditing.value) {
            await axios.put(`${import.meta.env.VITE_API_URL}/dataset/sizebox/${editId.value}`, boxSize.value);
            Swal.fire({
                title: 'สำเร็จ!',
                text: 'แก้ไขขนาดกล่องแล้ว',
                icon: 'success',
                confirmButtonText: 'ตกลง',
                confirmButtonColor: '#4CAF50'
            });
        } else {
            await axios.post(`${import.meta.env.VITE_API_URL}/dataset/sizebox`, boxSize.value);
            Swal.fire({
                title: 'สำเร็จ!',
                text: 'เพิ่มขนาดกล่องแล้ว',
                icon: 'success',
                confirmButtonText: 'ตกลง',
                confirmButtonColor: '#4CAF50'
            });
        }
        await fetchBoxSizes();
        closeModalSizeBox();
    } catch (err) {
        console.error(err);
        Swal.fire({
            title: 'ผิดพลาด',
            text: err.response?.data?.message || 'เกิดข้อผิดพลาด',
            icon: 'error',
            confirmButtonText: 'ตกลง'
        });
    }
};

// ลบข้อมูล
const deleteBoxSize = async (id) => {
    const confirm = await Swal.fire({
        title: 'คุณแน่ใจหรือไม่?',
        text: 'เมื่อลบแล้วจะไม่สามารถกู้คืนได้!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'ใช่, ลบเลย!',
        cancelButtonText: 'ยกเลิก',
    });

    if (confirm.isConfirmed) {
        try {
            await axios.delete(`${import.meta.env.VITE_API_URL}/dataset/sizebox/${id}`);
            await Swal.fire({
                title: 'ลบแล้ว!',
                text: 'ขนาดกล่องถูกลบเรียบร้อย',
                icon: 'success',
                confirmButtonText: 'ตกลง',
                confirmButtonColor: '#4CAF50'
            });
            fetchBoxSizes();
        } catch (err) {
            console.error(err);
            Swal.fire('ผิดพลาด', 'ไม่สามารถลบข้อมูลได้', 'error');
        }
    }
};

onMounted(async () => {
    await fetchBoxSizes();
});
</script>

<template>
    <div class="container mx-auto px-4 py-8 max-w-4xl">
        <!-- Header Section -->
        <div class="flex flex-col md:flex-row justify-between items-center mb-8">
            <h1 class="text-3xl font-bold text-gray-800">
                <i class="fas fa-box mr-2 text-blue-500"></i>
                ขนาดกล่องCourse
            </h1>
            <button @click="openModalSizeBox()"
                class="mt-4 md:mt-0 px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow-md hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center">
                <i class="fas fa-plus-circle mr-2"></i>
                เพิ่มขนาดกล่องCourse
            </button>
        </div>

        <!-- Loading State -->
        <div v-if="isLoading" class="flex justify-center items-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>

        <!-- Table Sizebox -->
        <div v-else class="bg-white rounded-xl shadow-md overflow-hidden">
            <!-- Table -->
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead class="bg-gray-50">
                        <tr>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                ลำดับ</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                ขนาด (กว้าง x ยาว x สูง)</th>
                            <th
                                class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                การจัดการ</th>
                        </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                        <tr v-for="(size, index) in paginatedData" :key="size._id" class="hover:bg-gray-50 transition-colors">
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {{ (currentPage - 1) * itemsPerPage + index + 1 }}
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <div class="flex items-center">
                                    <div class="ml-4">
                                        <div class="text-sm text-gray-900">{{ size.width }} x {{ size.length }} x {{ size.height }} ซม.</div>
                                    </div>
                                </div>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                <button @click="openModalSizeBox(size)"
                                    class="text-blue-600 hover:text-blue-900 mr-4 transition-colors" title="แก้ไข">
                                    <SquarePen class="inline-block" />
                                </button>
                                <button @click="deleteBoxSize(size._id)"
                                    class="text-red-600 hover:text-red-900 transition-colors" title="ลบ">
                                    <Trash2 class="inline-block" />
                                </button>
                            </td>
                        </tr>
                        <tr v-if="sizeBox.length === 0">
                            <td colspan="3" class="px-6 py-4 text-center text-sm text-gray-500">
                                <div class="flex flex-col items-center justify-center py-8">
                                    <i class="fas fa-inbox text-4xl text-black mb-2"></i>
                                    <p>ไม่มีข้อมูลขนาดกล่องCourse</p>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Pagination -->
            <div v-if="totalPages > 1" class="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <div class="text-sm text-gray-500">
                    แสดง <span class="font-medium">{{ (currentPage - 1) * itemsPerPage + 1 }}</span> ถึง 
                    <span class="font-medium">{{ Math.min(currentPage * itemsPerPage, totalItems) }}</span> จาก 
                    <span class="font-medium">{{ totalItems }}</span> รายการ
                </div>
                <div class="flex space-x-2">
                    <button 
                        @click="changePage(currentPage - 1)" 
                        :disabled="currentPage === 1"
                        class="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-black hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                        ก่อนหน้า
                    </button>
                    
                    <button 
                        v-for="page in totalPages" 
                        :key="page"
                        @click="changePage(page)"
                        :class="{'bg-blue-500 text-white': currentPage === page, 'text-black hover:bg-gray-50': currentPage !== page}"
                        class="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium">
                        {{ page }}
                    </button>
                    
                    <button 
                        @click="changePage(currentPage + 1)" 
                        :disabled="currentPage === totalPages"
                        class="px-3 py-1 border border-gray-300 rounded-md text-sm font-medium text-black hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
                        ถัดไป
                    </button>
                </div>
            </div>
        </div>

        <!-- Modal สำหรับเพิ่ม/แก้ไขขนาดกล่อง -->
        <div v-if="showModalSizeBox"
            class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 transition-opacity duration-300">
            <div class="bg-white rounded-xl shadow-xl w-full max-w-md transform transition-all duration-300">
                <!-- Modal Header -->
                <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h3 class="text-lg font-semibold text-gray-800">
                        <i class="fas fa-box-open mr-2 text-blue-500"></i>
                        {{ isEditing ? 'แก้ไข' : 'เพิ่ม' }}ขนาดกล่องCourse
                    </h3>
                    <button @click="closeModalSizeBox" class="text-gray-400 hover:text-gray-500">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <!-- Modal Body -->
                <div class="px-6 py-4">
                    <div class="grid grid-cols-3 gap-4 mb-4">
                        <div>
                            <label class="block text-black text-sm font-bold mb-2" for="boxWidth">
                                ความกว้าง (ซม.) <span class="text-red-500">*</span>
                            </label>
                            <input id="boxWidth" v-model.number="boxSize.width" type="number" min="1"
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="กว้าง" />
                        </div>
                        <div>
                            <label class="block text-black text-sm font-bold mb-2" for="boxLength">
                                ความยาว (ซม.) <span class="text-red-500">*</span>
                            </label>
                            <input id="boxLength" v-model.number="boxSize.length" type="number" min="1"
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="ยาว" />
                        </div>
                        <div>
                            <label class="block text-black text-sm font-bold mb-2" for="boxHeight">
                                ความสูง (ซม.) <span class="text-red-500">*</span>
                            </label>
                            <input id="boxHeight" v-model.number="boxSize.height" type="number" min="1"
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="สูง" />
                        </div>
                    </div>
                </div>

                <!-- Modal Footer -->
                <div class="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                    <button @click="closeModalSizeBox"
                        class="px-4 py-2 bg-gray-200 text-black rounded-md hover:bg-gray-300 transition-colors">
                        ยกเลิก
                    </button>
                    <button @click="saveBoxSize"
                        class="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors flex items-center">
                        <i class="fas fa-save mr-2"></i>
                        บันทึก
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
/* Custom animations */
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s;
}

.fade-enter,
.fade-leave-to {
    opacity: 0;
}

/* Table row hover effect */
tr {
    transition: all 0.2s ease;
}

/* Modal backdrop blur */
.backdrop-blur {
    backdrop-filter: blur(5px);
}
</style>