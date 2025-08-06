<template>
  <AdminNavbarLayouts>

  <div class="min-h-screen w-full bg-gradient-to-br relative overflow-hidden flex items-center justify-center">
    <!-- Background Elements -->
    <div class="stars absolute inset-0 z-0">
      <div v-for="star in stars" :key="`star-${star.id}`" class="star absolute rounded-full bg-white bg-opacity-70"
        :style="{
          width: `${star.width}px`,
          height: `${star.height}px`,
          left: `${star.left}%`,
          top: `${star.top}%`,
          animationDelay: `${star.delay}s`,
          animationDuration: `${star.duration}s`,
        }"></div>
    </div>

    <div class="floating-circles absolute inset-0 overflow-hidden z-0">
      <div v-for="circle in circles" :key="`circle-${circle.id}`"
        class="circle absolute rounded-full bg-white bg-opacity-10" :style="{
          width: `${circle.width}px`,
          height: `${circle.height}px`,
          left: `${circle.left}%`,
          top: `${circle.top}%`,
          animationDelay: `${circle.delay}s`,
          animationDuration: `${circle.duration}s`,
        }"></div>
    </div>

    <!-- Main Form -->
    <div class="relative z-10 max-w-4xl w-full p-4">
      <div class="bg-white bg-opacity-90 backdrop-blur-md rounded-2xl shadow-xl p-8 animate-fadeIn">
        <div class="flex justify-center">
          <div class="w-20 h-20 rounded-full overflow-hidden pulse-animation">
            <img src="../assets/logo3.png" alt="Logo-Chain" class="w-full h-full object-cover" />
          </div>
        </div>

        <div class="mt-6">
          <p class="font-bold text-center text-3xl text-gray-800">
            สมัครสมาชิก
          </p>
        </div>

        <div class="mt-6">
          <!-- Form Grid - 2 columns -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Column 1 -->
            <div class="space-y-4">
              <!-- Username -->
              <label class="form-control w-full">
                <div class="label">
                  <span class="label-text">Username (อย่างน้อย 6 ตัวอักษร)</span>
                </div>
                <input type="text" placeholder="กรุณากรอกรหัสเข้าใช้งานระบบ (อย่างน้อย 6 ตัวอักษร)"
                  class="input input-bordered w-full focus:border-yellow-400 focus:ring focus:ring-yellow-200 focus:ring-opacity-50"
                  v-model="form.username" @input="validateUsername" />
                <small v-if="usernameError" class="text-red-500 text-sm">
                  {{ usernameError }}
                </small>
              </label>

              <!-- Title -->
              <label class="form-control w-full">
                <div class="label">
                  <span class="label-text">คำนำหน้า</span>
                </div>
                <select
                  class="select select-bordered w-full focus:border-yellow-400 focus:ring focus:ring-yellow-200 focus:ring-opacity-50"
                  v-model="form.title">
                  <option disabled selected>เลือกคำนำหน้า</option>
                  <option>นาย</option>
                  <option>นาง</option>
                  <option>นางสาว</option>
                </select>
              </label>

              <!-- ที่อยู่ -->
              <label class="form-control w-full">
                <div class="label">
                  <span class="label-text">ที่อยู่ตามบัตรประชาชน</span>
                </div>
                <textarea placeholder="กรุณากรอกที่อยู่"
                  class="textarea textarea-bordered w-full focus:border-yellow-400 focus:ring focus:ring-yellow-200 focus:ring-opacity-50"
                  style="height: 5.7rem" v-model="form.personalAddress"></textarea>
              </label>

              <!-- รหัสไปรษณีย์ -->
              <div class="form-control w-full mt-4">
                <label class="label">
                  <span class="label-text">รหัสไปรษณีย์</span>
                </label>
                <input type="text" class="input input-bordered w-full" v-model="form.personalPostalCode" readonly />
              </div>

              <!-- เลขบัตรประชาชน -->
              <label class="form-control w-full">
                <div class="label">
                  <span class="label-text">เลขประจำตัวประชาชน 13 หลัก</span>
                </div>
                <input type="text" placeholder="กรุณากรอกบัตรประชาชน"
                  class="input input-bordered w-full focus:border-yellow-400 focus:ring focus:ring-yellow-200 focus:ring-opacity-50"
                  v-model="form.personalId" @input="validateIdCard" maxlength="13" />
                <small v-if="idCardError" class="text-red-500 text-sm">
                  {{ idCardError }}
                </small>
              </label>
            </div>

            <!-- Column 2 -->
            <div class="space-y-4">
              <!-- Password -->
              <label class="form-control w-full">
                <div class="label">
                  <span class="label-text">Password (อย่างน้อย 8 ตัวอักษร)</span>
                </div>
                <input type="password" placeholder="ตัวอักษรภาษาอังกฤษหรือตัวเลข 8 ตัวขึ้นไป"
                  class="input input-bordered w-full focus:border-yellow-400 focus:ring focus:ring-yellow-200 focus:ring-opacity-50"
                  v-model="form.password" @input="validatePassword" />
                <small v-if="passwordError" class="text-red-500 text-sm">
                  {{ passwordError }}
                </small>
              </label>

              <!-- Full Name -->
              <label class="form-control w-full">
                <div class="label">
                  <span class="label-text">ชื่อ-สกุล</span>
                </div>
                <input type="text" placeholder="ชื่อ-สกุล"
                  class="input input-bordered w-full focus:border-yellow-400 focus:ring focus:ring-yellow-200 focus:ring-opacity-50"
                  v-model="form.fullName" />
              </label>
              
              <!-- จังหวัด อำเภอ ตำบล -->
              <div class="grid grid-cols-3 gap-4 mt-4">
                <!-- จังหวัด -->
                <div class="form-control">
                  <label class="label">
                    <span class="label-text">จังหวัด</span>
                  </label>
                  <select class="select select-bordered" v-model="form.personalProvinceId"
                    @change="loadPersonalDistricts">
                    <option value="">เลือกจังหวัด</option>
                    <option v-for="province in provinces" :key="province.id" :value="province.id">
                      {{ province.name_th }}
                    </option>
                  </select>
                </div>

                <!-- อำเภอ -->
                <div class="form-control">
                  <label class="label">
                    <span class="label-text">อำเภอ</span>
                  </label>
                  <select class="select select-bordered" v-model="form.personalDistrictId"
                    @change="loadPersonalSubdistricts"
                    :disabled="!form.personalProvinceId || !personalDistricts.length">
                    <option value="">เลือกอำเภอ</option>
                    <option v-for="district in personalDistricts" :key="district.id" :value="district.id">
                      {{ district.name_th }}
                    </option>
                  </select>
                </div>

                <!-- ตำบล -->
                <div class="form-control">
                  <label class="label">
                    <span class="label-text">ตำบล</span>
                  </label>
                  <select class="select select-bordered" v-model="form.personalSubdistrictId"
                    @change="loadPersonalPostalCode"
                    :disabled="!form.personalDistrictId || !personalSubdistricts.length">
                    <option value="">เลือกตำบล</option>
                    <option v-for="subdistrict in personalSubdistricts" :key="subdistrict.id" :value="subdistrict.id">
                      {{ subdistrict.name_th }}
                    </option>
                  </select>
                </div>
              </div>

              <!-- เบอร์โทรศัพท์ -->
              <label class="form-control w-full mt-4">
                <div class="label">
                  <span class="label-text">เบอร์โทรศัพท์</span>
                </div>
                <input type="tel" placeholder="เบอร์โทรศัพท์"
                  class="input input-bordered w-full focus:border-yellow-400 focus:ring focus:ring-yellow-200 focus:ring-opacity-50"
                  v-model="form.personalPhone" @input="validatePhone" maxlength="10" />
                <small v-if="phoneError" class="text-red-500 text-sm">
                  {{ phoneError }}
                </small>
              </label>

              <!-- อีเมล์ -->
              <label class="form-control w-full">
                <div class="label">
                  <span class="label-text">อีเมล์</span>
                </div>
                <input type="email" placeholder="กรุณากรอกอีเมล์"
                  class="input input-bordered w-full focus:border-yellow-400 focus:ring focus:ring-yellow-200 focus:ring-opacity-50"
                  v-model="form.personalEmail" @input="validateEmail" />
                <small v-if="emailError" class="text-red-500 text-sm">
                  {{ emailError }}
                </small>
              </label>
            </div>
          </div>

          <!-- Terms and Conditions -->
          <div class="mt-4 flex items-start">
            <div class="flex items-center h-5">
              <input id="terms" type="checkbox" v-model="form.acceptTerms"
                class="w-4 h-4 border border-gray-300 rounded bg-gray-50 focus:ring-3 focus:ring-yellow-300" required />
            </div>
            <label for="terms" class="ms-2 text-sm text-black">
              ข้าพเจ้าได้อ่านและยอมรับ
              <a @click.prevent="showTermsModal = true" class="text-yellow-600 hover:underline cursor-pointer">
                ข้อตกลงการใช้บริการ
              </a>
              และ
              <a @click.prevent="showPrivacyModal = true" class="text-yellow-600 hover:underline cursor-pointer">
                นโยบายความเป็นส่วนตัว
              </a>
            </label>
          </div>
          <small v-if="termsError" class="text-red-500 text-sm block mt-1">
            {{ termsError }}
          </small>

          <!-- Modal ข้อตกลงการใช้บริการ -->
          <dialog ref="termsModal" class="modal">
            <div class="modal-box max-w-5xl">
              <form method="dialog">
                <button class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
                  ✕
                </button>
              </form>
              <p class="py-4">
                <TermsOfService />
              </p>
            </div>
          </dialog>

          <!-- Modal นโยบายความเป็นส่วนตัว -->
          <dialog ref="privacyModal" class="modal">
            <div class="modal-box max-w-5xl">
              <form method="dialog">
                <button class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">
                  ✕
                </button>
              </form>
              <p class="py-4">
                <PrivacyPolicy />
              </p>
            </div>
          </dialog>

          <!-- ปุ่ม Submit -->
          <button
            class="mt-6 btn w-full bg-yellow-400 hover:bg-yellow-500 border-none text-gray-800 font-bold hover:shadow-lg transform hover:-translate-y-1 transition-all duration-200"
            @click="submitForm" :disabled="isSubmitting">
            <span v-if="!isSubmitting">สมัครสมาชิก / Register</span>
            <span v-else class="loading loading-spinner"></span>
          </button>
          <div class="divider">หรือ</div>

          <button
            class="mt-2 btn w-full bg-white hover:bg-gray-100 border border-gray-200 text-black hover:shadow-md transform hover:-translate-y-1 transition-all duration-200"
            @click="goToLogin">
            <p>เข้าสู่ระบบ / Login</p>
          </button>
        </div>
      </div>
    </div>
  </div>


  </AdminNavbarLayouts>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import TermsOfService from "./TermsofService.vue";
import PrivacyPolicy from "./PrivacyPolicy.vue";
import Swal from 'sweetalert2';
import AdminNavbarLayouts from "../layouts/AdminNavbarLayouts.vue";

const router = useRouter();
const stars = ref([]);
const circles = ref([]);
const termsModal = ref(null);
const privacyModal = ref(null);
const showTermsModal = ref(false);
const showPrivacyModal = ref(false);

// Form data
const form = ref({
  username: "",
  password: "",
  title: "",
  fullName: "",
  personalId: "",
  personalPhone: "",
  personalEmail: "",
  personalAddress: "",
  personalProvinceId: "",
  personalProvince: "",
  personalDistrictId: "",
  personalDistrict: "",
  personalSubdistrictId: "",
  personalSubdistrict: "",
  personalPostalCode: "",
  acceptTerms: false,
});

// Error messages
const usernameError = ref("");
const idCardError = ref("");
const passwordError = ref("");
const phoneError = ref("");
const emailError = ref("");
const termsError = ref("");
const isSubmitting = ref(false);

// Location data
const provinces = ref([]);
const personalDistricts = ref([]);
const personalSubdistricts = ref([]);

// Watch for modal state changes
watch(showTermsModal, (newVal) => {
  if (newVal) {
    termsModal.value?.showModal();
  } else {
    termsModal.value?.close();
  }
});

watch(showPrivacyModal, (newVal) => {
  if (newVal) {
    privacyModal.value?.showModal();
  } else {
    privacyModal.value?.close();
  }
});

// Load provinces
const loadProvinces = async () => {
  try {
    const response = await axios.get(
      "https://raw.githubusercontent.com/kongvut/thai-province-data/master/api_province_with_amphure_tambon.json"
    );
    provinces.value = response.data;
  } catch (error) {
    console.error("Error loading provinces:", error);
    Swal.fire({
      icon: 'error',
      title: 'เกิดข้อผิดพลาด',
      text: 'ไม่สามารถโหลดข้อมูลจังหวัดได้'
    });
  }
};

// Load districts based on selected province
const loadPersonalDistricts = async () => {
  if (!form.value.personalProvinceId) {
    personalDistricts.value = [];
    return;
  }

  const province = provinces.value.find(p => p.id == form.value.personalProvinceId);
  if (province) {
    form.value.personalProvince = province.name_th;
    personalDistricts.value = province.amphure || [];
    
    // Reset dependent fields
    form.value.personalDistrictId = '';
    form.value.personalDistrict = '';
    form.value.personalSubdistrictId = '';
    form.value.personalSubdistrict = '';
    form.value.personalPostalCode = '';
    personalSubdistricts.value = [];
  }
};

// Load subdistricts based on selected district
const loadPersonalSubdistricts = async () => {
  if (!form.value.personalDistrictId) {
    personalSubdistricts.value = [];
    return;
  }

  const district = personalDistricts.value.find(d => d.id == form.value.personalDistrictId);
  if (district) {
    form.value.personalDistrict = district.name_th;
    personalSubdistricts.value = district.tambon || [];
    
    // Reset dependent fields
    form.value.personalSubdistrictId = '';
    form.value.personalSubdistrict = '';
    form.value.personalPostalCode = '';
  }
};

// Load postal code based on selected subdistrict
const loadPersonalPostalCode = async () => {
  if (!form.value.personalSubdistrictId) return;

  const subdistrict = personalSubdistricts.value.find(s => s.id == form.value.personalSubdistrictId);
  if (subdistrict) {
    form.value.personalSubdistrict = subdistrict.name_th;
    form.value.personalPostalCode = subdistrict.zip_code || '';
  }
};

// Validation functions
const validateUsername = () => {
  const username = form.value.username.trim();
  if (!username) {
    usernameError.value = "กรุณากรอกชื่อผู้ใช้";
    return;
  }
  if (username.length < 6) {
    usernameError.value = "ชื่อผู้ใช้ต้องมีอย่างน้อย 6 ตัวอักษร";
    return;
  }
  usernameError.value = "";
};

const validateIdCard = () => {
  const idCard = form.value.personalId.trim();
  if (!idCard) {
    idCardError.value = "กรุณากรอกเลขบัตรประชาชน";
    return;
  }
  if (idCard.length !== 13) {
    idCardError.value = "ต้องกรอกเลขบัตรประชาชน 13 หลัก";
    return;
  }
  if (!/^\d+$/.test(idCard)) {
    idCardError.value = "กรุณากรอกเฉพาะตัวเลขเท่านั้น";
    return;
  }
  idCardError.value = "";
};

const validatePassword = () => {
  const password = form.value.password;
  if (!password) {
    passwordError.value = "กรุณากรอกรหัสผ่าน";
    return;
  }
  if (password.length < 8) {
    passwordError.value = "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร";
    return;
  }
  if (/[ก-ฮ]/.test(password)) {
    passwordError.value = "รหัสผ่านไม่ควรมีตัวอักษรภาษาไทย";
    return;
  }
  passwordError.value = "";
};

const validatePhone = () => {
  const phone = form.value.personalPhone.trim();
  if (!phone) {
    phoneError.value = "กรุณากรอกเบอร์โทรศัพท์";
    return;
  }
  if (phone.length !== 10) {
    phoneError.value = "เบอร์โทรศัพท์ต้องมี 10 หลัก";
    return;
  }
  if (!/^\d+$/.test(phone)) {
    phoneError.value = "กรุณากรอกเฉพาะตัวเลขเท่านั้น";
    return;
  }
  phoneError.value = "";
};

const validateEmail = () => {
  const email = form.value.personalEmail.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    emailError.value = "กรุณากรอกอีเมล์";
    return;
  }
  if (!emailRegex.test(email)) {
    emailError.value = "กรุณากรอกอีเมล์ที่ถูกต้อง";
    return;
  }
  emailError.value = "";
};

// Form submission
const submitForm = async () => {
  // Validate terms acceptance
  if (!form.value.acceptTerms) {
    termsError.value = "กรุณายอมรับข้อตกลงและนโยบายความเป็นส่วนตัว";
    return;
  } else {
    termsError.value = "";
  }

  // Run all validations
  validateUsername();
  validateIdCard();
  validatePassword();
  validatePhone();
  validateEmail();

  // Check for any errors
  if (
    usernameError.value ||
    idCardError.value ||
    passwordError.value ||
    phoneError.value ||
    emailError.value ||
    termsError.value
  ) {
    return;
  }

  isSubmitting.value = true;

  try {
    // Prepare data for API
    const memberData = {
      username: form.value.username,
      password: form.value.password,
      title: form.value.title,
      fullName: form.value.fullName,
      personalId: form.value.personalId,
      personalPhone: form.value.personalPhone,
      personalEmail: form.value.personalEmail.toLowerCase(),
      personalAddress: form.value.personalAddress,
      personalProvince: form.value.personalProvince,
      personalDistrict: form.value.personalDistrict,
      personalSubdistrict: form.value.personalSubdistrict,
      personalPostalCode: form.value.personalPostalCode
    };

    // Show loading
    Swal.fire({
      title: 'กำลังดำเนินการ...',
      text: 'กำลังส่งข้อมูล กรุณารอสักครู่',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    // Submit to API
    const response = await axios.post(`${import.meta.env.VITE_API_URL}/members/register`, memberData);

    // Close loading
    Swal.close();

    // Show success message
    await Swal.fire({
      icon: 'success',
      title: 'สมัครสมาชิกสำเร็จ!',
      confirmButtonText: 'ตกลง'
    });

    // Redirect to home page
    router.push("/");
  } catch (error) {
    Swal.close();
    console.error("Registration failed:", error);

    if (error.response) {
      const { data } = error.response;
      if (data.error === 'ข้อมูลซ้ำกับในระบบ') {
        // Handle duplicate data errors
        if (data.fields.username) {
          usernameError.value = "ชื่อผู้ใช้นี้ถูกใช้งานแล้ว";
        }
        if (data.fields.personalId) {
          idCardError.value = "เลขบัตรประชาชนนี้ถูกใช้งานแล้ว";
        }
        if (data.fields.personalPhone) {
          phoneError.value = "เบอร์โทรศัพท์นี้ถูกใช้งานแล้ว";
        }
        if (data.fields.personalEmail) {
          emailError.value = "อีเมลนี้ถูกใช้งานแล้ว";
        }
      } else {
        Swal.fire({
          icon: 'error',
          title: 'สมัครสมาชิกไม่สำเร็จ',
          text: data.message || error.message
        });
      }
    } else {
      Swal.fire({
        icon: 'error',
        title: 'เกิดข้อผิดพลาด',
        text: error.message || 'ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์'
      });
    }
  } finally {
    isSubmitting.value = false;
  }
};

// Navigate to login page
const goToLogin = () => {
  router.push("/login");
};

// Generate random background elements
const generateBackgroundElements = () => {
  const usedStarPositions = [];
  const usedCirclePositions = [];

  function getRandomPosition(existing, minDistance = 5) {
    let left, top;
    let tries = 0;
    do {
      left = Math.random() * 100;
      top = Math.random() * 100;
      tries++;
    } while (
      existing.some(p => Math.abs(p.left - left) < minDistance && Math.abs(p.top - top) < minDistance) &&
      tries < 100
    );
    return { left, top };
  }

  // Create stars
  for (let i = 0; i < 100; i++) {
    const { left, top } = getRandomPosition(usedStarPositions, 3);
    usedStarPositions.push({ left, top });
    stars.value.push({
      id: i,
      width: Math.random() * 2 + 1,
      height: Math.random() * 2 + 1,
      left,
      top,
      delay: Math.random() * 8,
      duration: 5 + Math.random() * 5,
    });
  }

  // Create circles
  for (let i = 0; i < 15; i++) {
    const size = 50 + Math.random() * 100;
    circles.value.push({
      id: i,
      width: size,
      height: size,
      left: Math.random() * 100,
      top: 100 + Math.random() * 50,
      delay: Math.random() * 10,
      duration: 40 + Math.random() * 25,
    });
  }
};

// Initialize component
onMounted(() => {
  generateBackgroundElements();
  loadProvinces();

});
</script>

<style scoped>
@keyframes twinkle {
  0% {
    opacity: 0.2;
  }

  50% {
    opacity: 1;
  }

  100% {
    opacity: 0.2;
  }
}

.star {
  animation: twinkle 5s infinite;
}

@keyframes float {
  0% {
    transform: translateY(0vh) translateX(0);
  }

  100% {
    transform: translateY(-200vh) translateX(0);
  }
}

.circle {
  animation: float 60s infinite linear;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fadeIn {
  animation: fadeIn 1s ease-in-out;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(255, 204, 0, 0.7);
  }

  70% {
    transform: scale(1.05);
    box-shadow: 0 0 0 10px rgba(255, 204, 0, 0);
  }

  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(255, 204, 0, 0);
  }
}

.pulse-animation {
  animation: pulse 3s infinite;
}

.label {
  padding: 0.5rem 0;
}

.label-text {
  font-weight: 600;
  color: #4b5563;
}

.input,
.select,
.textarea {
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  padding: 0.75rem 1rem;
  width: 100%;
}

.input:focus,
.select:focus,
.textarea:focus {
  outline: none;
  border-color: #f59e0b;
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.2);
}

.btn {
  transition: all 0.2s ease-in-out;
  padding: 0.75rem 1.5rem;
  border-radius: 0.5rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.divider {
  display: flex;
  align-items: center;
  margin: 1rem 0;
  color: #9ca3af;
}

.divider::before,
.divider::after {
  content: "";
  flex: 1;
  border-bottom: 1px solid #e5e7eb;
}

.divider::before {
  margin-right: 1rem;
}

.divider::after {
  margin-left: 1rem;
}

.form-control {
  margin-bottom: 1.5rem;
  position: relative;
  min-height: 5.5rem;
}

.label {
  padding: 0.25rem 0;
  display: block;
}

.input,
.select,
.textarea {
  margin-top: 0.25rem;
  transition: all 0.2s ease;
  min-height: 2.5rem;
}

.grid-cols-3 {
  gap: 0.5rem;
}

.text-red-500 {
  position: absolute;
  bottom: -1.25rem;
  left: 0;
  font-size: 0.75rem;
  line-height: 1rem;
  margin-top: 0.25rem;
  width: 100%;
}

.has-error {
  border-color: #ef4444;
}

.grid-cols-3 .form-control {
  margin-bottom: 2rem;
  min-height: 6rem;
}

.checkbox-container {
  display: flex;
  align-items: flex-start;
  margin-top: 2rem;
}

.checkbox-label {
  margin-left: 0.5rem;
  font-size: 0.875rem;
  line-height: 1.25rem;
  color: #374151;
}

.checkbox-link {
  color: #ef4444;
  text-decoration: underline;
  cursor: pointer;
}

.error-message {
  display: block;
  margin-top: 0.25rem;
  color: #ef4444;
  font-size: 0.75rem;
}
</style>
