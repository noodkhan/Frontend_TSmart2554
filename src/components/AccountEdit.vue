<template>
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-xl w-full max-w-md">
            <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h3 class="text-lg font-semibold">แก้ไขข้อมูลบัญชี</h3>
                <button @click="$emit('close')" class="text-gray-500 hover:text-black">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24"
                        stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            <div class="p-6">
                <div class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-black mb-1">คำนำหน้า</label>
                        <select v-model="localUserInfo.title"
                            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
                            <option value="นาย">นาย</option>
                            <option value="นาง">นาง</option>
                            <option value="นางสาว">นางสาว</option>
                        </select>
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-black mb-1">ชื่อ</label>
                        <input v-model="localUserInfo.fullName" type="text"
                            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            :class="{ 'border-red-500': errors.fullName }">
                        <p v-if="errors.fullName" class="mt-1 text-sm text-red-600">{{ errors.fullName }}</p>
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-black mb-1">อีเมล</label>
                        <input v-model="localUserInfo.personalEmail" type="email"
                            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            :class="{ 'border-red-500': errors.personalEmail }">
                        <p v-if="errors.personalEmail" class="mt-1 text-sm text-red-600">{{ errors.personalEmail }}</p>
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-black mb-1">บัตรประชาชน</label>
                        <input v-model="localUserInfo.personalId" type="text"
                            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            :class="{ 'border-red-500': errors.personalId }" @input="formatIdCard">
                        <p v-if="errors.personalId" class="mt-1 text-sm text-red-600">{{ errors.personalId }}</p>
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-black mb-1">เบอร์โทร</label>
                        <input v-model="localUserInfo.personalPhone" type="tel"
                            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            :class="{ 'border-red-500': errors.personalPhone }" @input="formatPhone">
                        <p v-if="errors.personalPhone" class="mt-1 text-sm text-red-600">{{ errors.personalPhone }}</p>
                    </div>
                </div>
            </div>
            <div class="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
                <button @click="$emit('close')"
                    class="px-4 py-2 border border-gray-300 rounded-md text-black hover:bg-gray-50">
                    ยกเลิก
                </button>
                <button @click="validateAndSave" class="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600">
                    บันทึก
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch } from 'vue';
import Swal from 'sweetalert2';

const props = defineProps({
    userInfo: {
        type: Object,
        required: true,
        default: () => ({
            title: 'นาย',
            fullName: '',
            personalEmail: '',
            personalId: '',
            personalPhone: ''
        })
    }
});

const emit = defineEmits(['save', 'close']);

const localUserInfo = ref({
    title: props.userInfo.title || 'นาย',
    fullName: props.userInfo.fullName || '',
    personalEmail: props.userInfo.personalEmail || '',
    personalId: props.userInfo.personalId || '',
    personalPhone: props.userInfo.personalPhone || ''
});

const errors = ref({
    fullName: '',
    personalEmail: '',
    personalId: '',
    personalPhone: ''
});

// ตรวจสอบความถูกต้องของข้อมูล
const validate = () => {
    let isValid = true;
    errors.value = { 
        fullName: '', 
        personalEmail: '', 
        personalId: '', 
        personalPhone: '' 
    };

    // ตรวจสอบชื่อ
    if (!localUserInfo.value.fullName.trim()) {
        errors.value.fullName = 'กรุณากรอกชื่อ';
        isValid = false;
    }

    // ตรวจสอบอีเมล
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (localUserInfo.value.personalEmail && !emailRegex.test(localUserInfo.value.personalEmail)) {
        errors.value.personalEmail = 'รูปแบบอีเมลไม่ถูกต้อง';
        isValid = false;
    }

    // ตรวจสอบบัตรประชาชน (13 หลัก ตัวเลขเท่านั้น)
    const idCardRegex = /^\d{13}$/;
    if (localUserInfo.value.personalId && !idCardRegex.test(localUserInfo.value.personalId)) {
        errors.value.personalId = 'บัตรประชาชนต้องเป็นตัวเลข 13 หลัก';
        isValid = false;
    }

    // ตรวจสอบเบอร์โทร (10 หลัก ขึ้นต้นด้วย 0)
    const phoneRegex = /^\d{10}$/;
    if (localUserInfo.value.personalPhone && !phoneRegex.test(localUserInfo.value.personalPhone)) {
        errors.value.personalPhone = 'เบอร์โทรต้องขึ้นต้นด้วย 0 และมี 10 หลัก';
        isValid = false;
    }

    return isValid;
};

// จัดรูปแบบบัตรประชาชน (ให้ใส่ - อัตโนมัติ)
const formatIdCard = () => {
    // ลบอักขระที่ไม่ใช่ตัวเลข
    localUserInfo.value.personalId = localUserInfo.value.personalId.replace(/\D/g, '');
    // จำกัดความยาวไม่เกิน 13 ตัว
    if (localUserInfo.value.personalId.length > 13) {
        localUserInfo.value.personalId = localUserInfo.value.personalId.slice(0, 13);
    }
};

// จัดรูปแบบเบอร์โทร
const formatPhone = () => {
    // ลบอักขระที่ไม่ใช่ตัวเลข
    localUserInfo.value.personalPhone = localUserInfo.value.personalPhone.replace(/\D/g, '');
    // จำกัดความยาวไม่เกิน 10 ตัว
    if (localUserInfo.value.personalPhone.length > 10) {
        localUserInfo.value.personalPhone = localUserInfo.value.personalPhone.slice(0, 10);
    }
};

const validateAndSave = () => {
    if (validate()) {
        // ส่งข้อมูลที่แก้ไขแล้วไปให้ Parent Component จัดการ
        emit('save', localUserInfo.value);
        
        // ปิด Modal
        emit('close');
    } else {
        Swal.fire({
            icon: 'error',
            title: 'กรุณาตรวจสอบข้อมูล',
            text: 'มีข้อมูลบางอย่างไม่ถูกต้อง กรุณาตรวจสอบและลองอีกครั้ง',
            confirmButtonText: 'ตกลง',
            confirmButtonColor: '#ef4444',
        });
    }
};

watch(() => props.userInfo, (newVal) => {
    localUserInfo.value = {
        title: newVal.title || 'นาย',
        fullName: newVal.fullName || '',
        personalEmail: newVal.personalEmail || '',
        personalId: newVal.personalId || '',
        personalPhone: newVal.personalPhone || ''
    };
}, { deep: true });
</script>