<template>
    <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div class="bg-white rounded-xl w-full max-w-xl">
            <div class="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                <h3 class="text-lg font-semibold">แก้ไขที่อยู่</h3>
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
                    <!-- Dropdown คำนำหน้า
                    <div>
                        <label class="block text-sm font-medium text-black mb-1">คำนำหน้า</label>
                        <select v-model="localAddressInfo.title"
                            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">
                            <option value="นาย">นาย</option>
                            <option value="นาง">นาง</option>
                            <option value="นางสาว">นางสาว</option>
                        </select>
                    </div> -->

                    <!-- ที่อยู่ -->
                    <div>
                        <label class="block text-sm font-medium text-black mb-1">ที่อยู่</label>
                        <textarea v-model="localAddressInfo.personalAddress" rows="3"
                            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            :class="{ 'border-red-500': errors.personalAddress }"></textarea>
                        <p v-if="errors.personalAddress" class="mt-1 text-sm text-red-600">{{ errors.personalAddress }}</p>
                    </div>

                    <!-- จังหวัด/อำเภอ/ตำบล -->
                    <div class="grid grid-cols-3 gap-4 mt-4">
                        <!-- จังหวัด -->
                        <div class="form-control">
                            <label class="block text-sm font-medium text-black mb-1">จังหวัด</label>
                            <select
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                v-model="localAddressInfo.personalProvince" @change="handleProvinceChange"
                                :class="{ 'border-red-500': errors.personalProvince }">
                                <option value="">เลือกจังหวัด</option>
                                <option v-for="province in provinces" :key="province.id" 
                                    :value="province.name_th"
                                    :selected="province.name_th === localAddressInfo.personalProvince">
                                    {{ province.name_th }}
                                </option>
                            </select>
                            <p v-if="errors.personalProvince" class="mt-1 text-sm text-red-600">{{ errors.personalProvince }}</p>
                        </div>

                        <!-- อำเภอ -->
                        <div class="form-control">
                            <label class="block text-sm font-medium text-black mb-1">อำเภอ</label>
                            <select
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                v-model="localAddressInfo.personalDistrict" @change="handleDistrictChange"
                                :disabled="!districts.length" :class="{ 'border-red-500': errors.personalDistrict }">
                                <option value="">เลือกอำเภอ</option>
                                <option v-for="district in districts" :key="district.id" 
                                    :value="district.name_th"
                                    :selected="district.name_th === localAddressInfo.personalDistrict">
                                    {{ district.name_th }}
                                </option>
                            </select>
                            <p v-if="errors.personalDistrict" class="mt-1 text-sm text-red-600">{{ errors.personalDistrict }}</p>
                        </div>

                        <!-- ตำบล -->
                        <div class="form-control">
                            <label class="block text-sm font-medium text-black mb-1">ตำบล</label>
                            <select
                                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                                v-model="localAddressInfo.personalSubdistrict" @change="handleSubdistrictChange"
                                :disabled="!subdistricts.length" :class="{ 'border-red-500': errors.personalSubdistrict }">
                                <option value="">เลือกตำบล</option>
                                <option v-for="subdistrict in subdistricts" :key="subdistrict.id"
                                    :value="subdistrict.name_th"
                                    :selected="subdistrict.name_th === localAddressInfo.personalSubdistrict">
                                    {{ subdistrict.name_th }}
                                </option>
                            </select>
                            <p v-if="errors.personalSubdistrict" class="mt-1 text-sm text-red-600">{{ errors.personalSubdistrict }}</p>
                        </div>
                    </div>

                    <!-- รหัสไปรษณีย์ -->
                    <div>
                        <label class="block text-sm font-medium text-black mb-1">รหัสไปรษณีย์</label>
                        <input type="text"
                            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            v-model="localAddressInfo.personalPostalCode" readonly
                            :class="{ 'border-red-500': errors.personalPostalCode }" />
                        <p v-if="errors.personalPostalCode" class="mt-1 text-sm text-red-600">{{ errors.personalPostalCode }}</p>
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
import { ref, onMounted, watch } from 'vue';
import axios from 'axios';
import Swal from 'sweetalert2';

const props = defineProps({
    addressInfo: {
        type: Object,
        required: true,
        default: () => ({
            title: 'นาย',
            personalAddress: '',
            personalProvince: '',
            personalDistrict: '',
            personalSubdistrict: '',
            personalPostalCode: ''
        })
    }
});

const emit = defineEmits(['save', 'close']);

const localAddressInfo = ref({
    title: props.addressInfo.title || 'นาย',
    personalAddress: props.addressInfo.personalAddress || '',
    personalProvince: props.addressInfo.personalProvince || '',
    personalDistrict: props.addressInfo.personalDistrict || '',
    personalSubdistrict: props.addressInfo.personalSubdistrict || '',
    personalPostalCode: props.addressInfo.personalPostalCode || ''
});

// ข้อมูลจังหวัด/อำเภอ/ตำบล
const provinces = ref([]);
const districts = ref([]);
const subdistricts = ref([]);

// ข้อผิดพลาดการตรวจสอบ
const errors = ref({
    personalAddress: '',
    personalProvince: '',
    personalDistrict: '',
    personalSubdistrict: '',
    personalPostalCode: ''
});

// โหลดข้อมูลจังหวัด
const fetchProvinces = async () => {
    try {
        const response = await axios.get(
            "https://raw.githubusercontent.com/kongvut/thai-province-data/master/api_province_with_amphure_tambon.json"
        );
        provinces.value = response.data;
        
        // หากมีข้อมูลจังหวัดเดิม ให้โหลดอำเภอและตำบลที่เกี่ยวข้อง
        if (localAddressInfo.value.personalProvince) {
            const province = provinces.value.find(p => p.name_th === localAddressInfo.value.personalProvince);
            if (province) {
                districts.value = province.amphure || [];
                
                if (localAddressInfo.value.personalDistrict) {
                    const district = districts.value.find(d => d.name_th === localAddressInfo.value.personalDistrict);
                    if (district) {
                        subdistricts.value = district.tambon || [];
                    }
                }
            }
        }
    } catch (error) {
        console.error("Error fetching provinces: ", error);
        Swal.fire({
            icon: 'error',
            title: 'เกิดข้อผิดพลาด',
            text: 'ไม่สามารถโหลดข้อมูลจังหวัดได้',
            confirmButtonText: 'ตกลง'
        });
    }
};

// เมื่อเลือกจังหวัด
const handleProvinceChange = () => {
    const provinceName = localAddressInfo.value.personalProvince;
    const selectedProvince = provinces.value.find((p) => p.name_th === provinceName);

    districts.value = selectedProvince?.amphure || [];
    subdistricts.value = [];
    localAddressInfo.value.personalDistrict = "";
    localAddressInfo.value.personalSubdistrict = "";
    localAddressInfo.value.personalPostalCode = "";
    errors.value.personalProvince = '';
};

// เมื่อเลือกอำเภอ
const handleDistrictChange = () => {
    const districtName = localAddressInfo.value.personalDistrict;
    const selectedDistrict = districts.value.find((d) => d.name_th === districtName);

    subdistricts.value = selectedDistrict?.tambon || [];
    localAddressInfo.value.personalSubdistrict = "";
    localAddressInfo.value.personalPostalCode = "";
    errors.value.personalDistrict = '';
};

// เมื่อเลือกตำบล
const handleSubdistrictChange = () => {
    const subdistrictName = localAddressInfo.value.personalSubdistrict;
    const selectedSubdistrict = subdistricts.value.find((s) => s.name_th === subdistrictName);

    localAddressInfo.value.personalPostalCode = selectedSubdistrict?.zip_code || "";
    errors.value.personalSubdistrict = '';
    errors.value.personalPostalCode = '';
};

// ตรวจสอบความถูกต้องของข้อมูล
const validate = () => {
    let isValid = true;
    errors.value = {
        personalAddress: '',
        personalProvince: '',
        personalDistrict: '',
        personalSubdistrict: '',
        personalPostalCode: ''
    };

    // ตรวจสอบที่อยู่
    if (!localAddressInfo.value.personalAddress.trim()) {
        errors.value.personalAddress = 'กรุณากรอกที่อยู่';
        isValid = false;
    }

    // ตรวจสอบจังหวัด/อำเภอ/ตำบล
    if (!localAddressInfo.value.personalProvince) {
        errors.value.personalProvince = 'กรุณาเลือกจังหวัด';
        isValid = false;
    }
    if (!localAddressInfo.value.personalDistrict) {
        errors.value.personalDistrict = 'กรุณาเลือกอำเภอ';
        isValid = false;
    }
    if (!localAddressInfo.value.personalSubdistrict) {
        errors.value.personalSubdistrict = 'กรุณาเลือกตำบล';
        isValid = false;
    }
    if (!localAddressInfo.value.personalPostalCode) {
        errors.value.personalPostalCode = 'กรุณาเลือกตำบลเพื่อให้ระบบกรอกรหัสไปรษณีย์';
        isValid = false;
    }

    return isValid;
};

const save = async () => {
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        if (!user || !user.memberId) {
            throw new Error('ไม่พบข้อมูลผู้ใช้');
        }

        // ส่งข้อมูลไปยัง API
        const response = await fetch(`${import.meta.env.VITE_API_URL}/members/update-address`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${user.token}`
            },
            body: JSON.stringify({
                memberId: user.memberId,
                personalAddress: localAddressInfo.value.personalAddress,
                personalProvince: localAddressInfo.value.personalProvince,
                personalDistrict: localAddressInfo.value.personalDistrict,
                personalSubdistrict: localAddressInfo.value.personalSubdistrict,
                personalPostalCode: localAddressInfo.value.personalPostalCode
            })
        });

        if (!response.ok) {
            throw new Error('ไม่สามารถอัปเดตที่อยู่ได้');
        }

        // ส่ง event ไปยัง parent component พร้อมข้อมูลที่อัพเดต
        emit('save', localAddressInfo.value);
        
        Swal.fire({
            icon: 'success',
            title: 'บันทึกข้อมูลสำเร็จ',
            text: 'ที่อยู่ของคุณได้รับการอัปเดตแล้ว',
            confirmButtonText: 'ตกลง',
            confirmButtonColor: '#3b82f6',
        }).then(() => {
            emit('close');
        });
    } catch (error) {
        console.error('Error saving address:', error);
        Swal.fire({
            icon: 'error',
            title: 'เกิดข้อผิดพลาด',
            text: 'ไม่สามารถบันทึกที่อยู่ได้: ' + error.message,
            confirmButtonText: 'ตกลง',
            confirmButtonColor: '#ef4444',
        });
    }
};


const validateAndSave = () => {
    if (validate()) {
        save();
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

// เมื่อ props เปลี่ยน ให้อัพเดต localAddressInfo
watch(() => props.addressInfo, (newVal) => {
    localAddressInfo.value = {
        title: newVal.title || 'นาย',
        personalAddress: newVal.personalAddress || '',
        personalProvince: newVal.personalProvince || '',
        personalDistrict: newVal.personalDistrict || '',
        personalSubdistrict: newVal.personalSubdistrict || '',
        personalPostalCode: newVal.personalPostalCode || ''
    };
    
    // โหลดข้อมูลจังหวัด/อำเภอ/ตำบลใหม่เมื่อข้อมูลเปลี่ยน
    fetchProvinces();
}, { deep: true, immediate: true });

onMounted(() => {
    fetchProvinces();
});
</script>