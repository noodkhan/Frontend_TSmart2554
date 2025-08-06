<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';
import Swal from 'sweetalert2';
import {SquarePen, Trash2} from 'lucide-vue-next'

const showModalConsignorType = ref(false);
const ConsignorName = ref('');
const isEditing = ref(false);
const editId = ref('');
const typeConsignor = ref([]);
const isLoading = ref(false);

const user = JSON.parse(localStorage.getItem('user'))

const currentPage = ref(1);
const itemsPerPage = 5;
const totalItems = ref(0);

const openModalTypeConsignor = (type = null) => {
    if (type) {
        ConsignorName.value = type.name;
        editId.value = type._id;
        isEditing.value = true;
    } else {
        ConsignorName.value = '';
        editId.value = '';
        isEditing.value = false;
    }
    showModalConsignorType.value = true;
};

const closeModalTypeConsignor = () => {
    showModalConsignorType.value = false;
};

const paginatedData = computed(() => {
    const start = (currentPage.value - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    return typeConsignor.value.slice(start, end);
});

// เปลี่ยนหน้า
const changePage = (page) => {
    currentPage.value = page;
};

// คำนวณจำนวนหน้า
const totalPages = computed(() => {
    return Math.ceil(totalItems.value / itemsPerPage);
});

const fetchTypeConsignor = async () => {
    try {
        isLoading.value = true;
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/dataset/consignor`);
        typeConsignor.value = res.data;
        totalItems.value = res.data.length;
    } catch (err) {
        console.error(err);
        Swal.fire('ผิดพลาด', 'ไม่สามารถโหลดข้อมูลได้', 'error');
    } finally {
        isLoading.value = false;
    }
};

const saveTypeConsignor = async () => {
    if (!ConsignorName.value.trim()) {
        Swal.fire('ผิดพลาด', 'กรุณากรอกชื่อประเภทผู้ฝากขาย', 'warning');
        return;
    }

    try {
        if (isEditing.value) {
            await axios.put(`${import.meta.env.VITE_API_URL}/dataset/consignor/${editId.value}`, {
                name: ConsignorName.value
            });
            Swal.fire({
                title: 'สำเร็จ!',
                text: 'แก้ไขประเภทผู้ฝากขายแล้ว',
                icon: 'success',
                confirmButtonText: 'ตกลง',
                confirmButtonColor: '#4CAF50'
            });
        } else {
            await axios.post(`${import.meta.env.VITE_API_URL}/dataset/consignor`, {
                name: ConsignorName.value,
                createId: user.partnerId
            });
            Swal.fire({
                title: 'สำเร็จ!',
                text: 'เพิ่มประเภทผู้ฝากขายแล้ว',
                icon: 'success',
                confirmButtonText: 'ตกลง',
                confirmButtonColor: '#4CAF50'
            });
        }
        await fetchTypeConsignor();
        closeModalTypeConsignor();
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

const deleteTypeConsignor = async (id) => {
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
            await axios.delete(`${import.meta.env.VITE_API_URL}/dataset/consignor/${id}`);
            await Swal.fire({
                title: 'ลบแล้ว!',
                text: 'ประเภทผู้ฝากขายถูกลบเรียบร้อย',
                icon: 'success',
                confirmButtonText: 'ตกลง',
                confirmButtonColor: '#4CAF50'
            });
            fetchTypeConsignor();
        } catch (err) {
            console.error(err);
            Swal.fire('ผิดพลาด', 'ไม่สามารถลบข้อมูลได้', 'error');
        }
    }
};

onMounted(async () => {
    await fetchTypeConsignor();
});
</script>

<template>
    <div class="container mx-auto px-4 py-8 max-w-4xl">
        <div class="flex flex-col md:flex-row justify-between items-center mb-8">
            <h1 class="text-3xl font-bold text-gray-800">
                <i class="fas fa-tags mr-2 text-blue-500"></i>
                ประเภทผู้ฝากขาย
            </h1>
            <button @click="openModalTypeConsignor()"
                class="mt-4 md:mt-0 px-6 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow-md hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center">
                <i class="fas fa-plus-circle mr-2"></i>
                เพิ่มประเภทผู้ฝากขาย
            </button>
        </div>
        
        <div v-if="isLoading" class="flex justify-center items-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>

        <!-- Table TypeProduct -->
        <div v-else class="bg-white rounded-xl shadow-md overflow-hidden">
            <!-- Table -->
            <div class="overflow-x-auto">
                <table class="w-full">
                    <thead class="bg-gray-50">
                        <tr>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                ลำดับ</th>
                            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                ชื่อหมวดหมู่</th>
                            <th
                                class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                การจัดการ</th>
                        </tr>
                    </thead>
                    <tbody class="bg-white divide-y divide-gray-200">
                        <tr v-for="(type, index) in paginatedData" :key="type._id"
                            class="hover:bg-gray-50 transition-colors">
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {{ (currentPage - 1) * itemsPerPage + index + 1 }}
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm">
                                <div class="flex items-center">
                                    <div class="ml-4">
                                        <div class="text-sm text-gray-900">{{ type.name }}</div>
                                    </div>
                                </div>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                <button @click="openModalTypeConsignor(type)"
                                    class="text-blue-600 hover:text-blue-900 mr-4 transition-colors" title="แก้ไข">
                                    <SquarePen />
                                </button>
                                <button @click="deleteTypeConsignor(type._id)"
                                    class="text-red-600 hover:text-red-900 transition-colors" title="ลบ">
                                    <Trash2 />
                                </button>
                            </td>
                        </tr>
                        <tr v-if="typeConsignor.length === 0">
                            <td colspan="3" class="px-6 py-4 text-center text-sm text-gray-500">
                                <div class="flex flex-col items-center justify-center py-8">
                                    <i class="fas fa-inbox text-4xl text-black mb-2"></i>
                                    <p>ไม่มีข้อมูลหมวดหมู่Course</p>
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

        <!-- Modal -->
        <div v-if="showModalConsignorType"
            class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 transition-opacity duration-300">
            <div class="bg-white rounded-xl shadow-xl w-full max-w-md transform transition-all duration-300">
                <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                    <h3 class="text-lg font-semibold text-gray-800">
                        <i class="fas fa-tag mr-2 text-blue-500"></i>
                        {{ isEditing ? 'แก้ไข' : 'เพิ่ม' }}ประเภทผู้ฝากขาย
                    </h3>
                    <button @click="closeModalTypeConsignor" class="text-gray-400 hover:text-gray-500">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div class="px-6 py-4">
                    <div class="mb-4">
                        <label class="block text-black text-sm font-bold mb-2" for="typeName">
                            ชื่อประเภทผู้ฝากขาย <span class="text-red-500">*</span>
                        </label>
                        <input id="typeName" v-model="ConsignorName" type="text"
                            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="กรอกชื่อประเภทผู้ฝากขาย" />
                    </div>
                </div>

                <div class="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                    <button @click="closeModalTypeConsignor"
                        class="px-4 py-2 bg-gray-200 text-black rounded-md hover:bg-gray-300 transition-colors">
                        ยกเลิก
                    </button>
                    <button @click="saveTypeConsignor"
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
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s;
}

.fade-enter,
.fade-leave-to {
    opacity: 0;
}

tr {
    transition: all 0.2s ease;
}

.backdrop-blur {
    backdrop-filter: blur(5px);
}
</style>